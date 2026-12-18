<?php
// Only CLI or temporary password-protected HTTPS directory. Delete after use.
require __DIR__.'/../web/src/core.php';require __DIR__.'/../web/src/fares.php';require __DIR__.'/../web/src/service.php';require __DIR__.'/../web/src/occupancy.php';
if(PHP_SAPI!=='cli'){header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');if(($_GET['run']??'')!=='1'){http_response_code(400);exit('{"error":"Usare ?run=1 solo in area privata"}');}}
$out=['version'=>APP_VERSION,'date'=>gmdate('c'),'checks'=>[]];
function probe15(string $name,callable $fn):void{global $out;try{$out['checks'][$name]=['ok'=>true,'result'=>$fn()];}catch(Throwable $e){$out['checks'][$name]=['ok'=>false,'error'=>$e instanceof Failure?$e->getMessage():'Errore parser o ambiente'];}}
probe15('tariffe',function(){$r=farePrices('900','910');guard($r['status']==='ok','Tariffa non completa');return ['zones'=>$r['zones'],'products'=>count($r['products'])];});
probe15('archivio',function(){$r=rideHistory('forli-cesena','2026-12-16',null);return ['date'=>$r['date'],'rows'=>count($r['rows'])];});
probe15('capienza',function(){$r=parseOccupancy(getHttp(RT.'/CapienzaAutobusTempoReale/',null,false,2097152));return ['state'=>$r['state'],'records'=>count($r['data'])];});
echo json_encode($out,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
