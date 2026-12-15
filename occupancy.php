<?php
declare(strict_types=1);
// The public HTML is an observation list, not a GPS or trip feed.
function occupancyTime(string $raw): ?int {
    $zone = new DateTimeZone('Europe/Rome');
    $d = DateTimeImmutable::createFromFormat('!d/m/Y H:i:s', $raw, $zone);
    if (!$d || $d->format('d/m/Y H:i:s') !== $raw) return null;
    // The source has no UTC offset. Reject ambiguous autumn clock readings.
    $ts = $d->getTimestamp();
    foreach ([-3600, 3600] as $delta) {
        if ((new DateTimeImmutable('@'.($ts+$delta)))->setTimezone($zone)->format('d/m/Y H:i:s') === $raw) return null;
    }
    return $ts;
}
function occupancyLevel(string $src): string {
    // Match only the three known image filenames, independently of URL form.
    $path = parse_url(trim($src), PHP_URL_PATH);
    return match (is_string($path) ? strtolower(basename($path)) : '') {
        'stopcompleto.png' => 'full',
        'checkednormale.png' => 'normal',
        'cerchionondisp.png' => 'unavailable',
        default => 'unknown',
    };
}
function parseOccupancy(string $html): array {
    $x = dom($html);
    $table = $x->query('//table[@id="GridView1"]');
    guard($table->length === 1, 'Tabella capienza non riconosciuta');
    $t = $table->item(0);
    guard($x->query('./thead/tr', $t)->length === 1 && $x->query('./tbody', $t)->length === 1, 'Tabella capienza non riconosciuta');
    $headers = [];
    foreach ($x->query('./thead/tr/th', $t) as $h) $headers[] = text($h->textContent);
    guard($headers === ['Area','Linea','Fermata','Codice Fermata','Veicolo','Livello','Data'], 'Colonne capienza non riconosciute');
    $areas = ['Rimini'=>'rimini','Ravenna'=>'ravenna','Forlì-Cesena'=>'forli-cesena'];
    $data = []; $bad = 0; $unknown = 0; $missing = 0; $multiple = 0;
    foreach ($x->query('./tbody/tr', $t) as $row) {
        $cells = $x->query('./td', $row);
        if ($cells->length !== 7) { $bad++; continue; }
        $v = []; foreach ($cells as $c) $v[] = text($c->textContent);
        $basin = $areas[$v[0]] ?? null;
        $at = occupancyTime($v[6]);
        if (!$basin || !$v[1] || !$v[2] || $at === null) { $bad++; continue; }
        try { $stop = ident($v[3]); $vehicle = ident($v[4]); } catch (Failure) { $bad++; continue; }
        // Descendants, including wrapped images and namespaced HTML.
        $imgs = $x->query('.//*[local-name()="img"]', $cells->item(5));
        $level = 'unknown';
        if ($imgs->length === 1) {
            $img = $imgs->item(0);
            $level = occupancyLevel($img->getAttribute('src'));
        } elseif ($imgs->length === 0) {
            $missing++;
        } else {
            $multiple++;
        }
        // Missing/ambiguous occupancy does not invalidate a valid observation.
        if ($level === 'unknown') $unknown++;
        $data[] = ['basin'=>$basin,'line'=>$v[1],'stopName'=>$v[2],'stopId'=>$stop,'vehicleId'=>$vehicle,'level'=>$level,'observedAt'=>$at,'sourceTime'=>$v[6]];
    }
    guard($data || !$bad, 'Rilevazioni capienza non riconosciute');
    usort($data, fn($a,$b)=>$b['observedAt'] <=> $a['observedAt']);
    $warnings = [];
    if ($bad) $warnings[] = "Rilevazioni scartate: $bad";
    if ($unknown) $warnings[] = "Capienza sconosciuta: $unknown (immagine assente: $missing; immagini multiple: $multiple)";
    return ['data'=>$data,'state'=>($bad || $unknown)?'partial':($data?'ok':'empty'),'warnings'=>$warnings];
}
function occupancy(): array {
    return parseOccupancy(getHttp(RT.'/CapienzaAutobusTempoReale/'));
}
