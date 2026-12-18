<?php
declare(strict_types=1);
require_once __DIR__.'/version.php';
const RT='https://infobus.startromagna.it';
const SRO='https://www.startromagna.it';
const OPEN_DATA='https://servizi.startromagna.it/opendata/Opendata.asmx';
const DATA=SRO.'/wp-content/uploads/start-romagna-orari-data/';
const CATALOG=SRO.'/wp-content/plugins/start-romagna-orari/data/';
const BASINS=['rimini'=>'rn','ravenna'=>'ra','forli-cesena'=>'fc'];
const METRO=['Rimini Station'=>'Rimini','Kennedy'=>'Kennedy','Pascoli'=>'Pascoli','Lagomaggio'=>'Lagomaggio','Toscanini'=>'Toscanini','Bellariva'=>'Bellariva','Marebello'=>'Marebello','Rivazzurra'=>'Rivazzurra','Fiabilandia'=>'Fiabilandia','Miramare Station'=>'Miramare%Station','Miramare Airport'=>'Miramare%Airport','Marano'=>'Marano',"D'Annunzio Nord"=>'%ANNUNZIO','Alba'=>'Alba','Dante'=>'Dante','Porto'=>'Porto','Ceccarini Riccione Station'=>'Riccione'];
class Failure extends RuntimeException { public function __construct(public int $status,string $message,public ?string $retryAfter=null){parent::__construct($message);} }
function guard(bool $ok,string $message='Schema sorgente non riconosciuto',int $status=502):void{if(!$ok)throw new Failure($status,$message);}
function ident(mixed $v):string {guard(is_string($v)||is_int($v));$v=trim((string)$v);guard(preg_match('/^[A-Za-z0-9_.-]{1,100}$/D',$v)===1 && $v!=='.' && $v!=='..','Identificativo non valido');return $v;}
function text(mixed $s):string{guard(is_string($s)||is_int($s));return trim(preg_replace('/\s+/u',' ',(string)$s)??'');}
function jsonData(string $s):array{try{$x=json_decode($s,true,64,JSON_THROW_ON_ERROR|JSON_BIGINT_AS_STRING);}catch(JsonException){throw new Failure(502,'JSON non valido');}guard(is_array($x));return $x;}
function asmxDecode(string $s):array{$x=jsonData($s);$d=$x['d']??null;if(is_string($d))$d=jsonData($d);guard(is_array($d)&&array_is_list($d));return $d;}
function validRetryAfter(?string $value):?string {
    if($value===null)return null;
    if(preg_match('/^[0-9]{1,9}$/D',$value))return $value;
    if(!preg_match('/^[A-Za-z]{3}, [0-9]{2} [A-Za-z]{3} [0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2} GMT$/D',$value))return null;
    $date=DateTimeImmutable::createFromFormat('!D, d M Y H:i:s T',$value,new DateTimeZone('GMT'));
    return $date&&$date->format('D, d M Y H:i:s').' GMT'===$value?$value:null;
}
/** Expected MIME family by source endpoint, not by untrusted response content. */
function responseFamily(string $url,?array $payload=null):string {
    $path=parse_url($url,PHP_URL_PATH)??'';
    if(str_ends_with($path,'/stops.txt'))return 'csv';
    if(str_ends_with($path,'/feed/'))return 'xml';
    if(str_contains($path,'.asmx/')||str_ends_with($path,'.json')||str_ends_with($path,'Data.ashx'))return 'json';
    if(str_ends_with($path,'/admin-ajax.php')){
        parse_str(parse_url($url,PHP_URL_QUERY)??'', $query);
        return in_array($payload['action']??$query['action']??'', ['get_infobus_linea','get_zone_prezzi'],true)?'html':'json';
    }
    return 'html';
}
function validResponseType(string $family,?string $header):bool {
    $mime=strtolower(trim(explode(';',$header??'',2)[0]));
    return match($family){
        'json'=>in_array($mime,['application/json','text/json','text/plain'],true),
        'html'=>in_array($mime,['text/html','application/xhtml+xml'],true),
        'xml'=>in_array($mime,['application/rss+xml','application/xml','text/xml'],true),
        'csv'=>in_array($mime,['text/csv','text/plain','application/octet-stream'],true),
        default=>false
    };
}
function getHttp(string $url,?array $payload=null,bool $form=false,int $max=8388608):string{
    guard(str_starts_with($url,RT.'/')||str_starts_with($url,SRO.'/')||preg_match('~^'.preg_quote(OPEN_DATA,'~').'/(?:FERMATE|LINEE|LOCALITA|RIVENDITE|ZONE_TARIFFARIE)_(?:RN|RA|FC)_JSON$~D',$url)===1||$url===OPEN_DATA.'/MATRICE_ZONALE_JSON'||preg_match('~^https://servizi\.startromagna\.it/corsesoppresse/(?:CorseData\.ashx|CorseHistoryData\.ashx|corsesopp)\?~D',$url)===1,'Origine non ammessa');guard(function_exists('curl_init'),'Estensione cURL necessaria',503);
    $body='';$headers=['Accept: */*'];$ch=curl_init($url);$location='';$retryAfter=null;
    $opts=[CURLOPT_RETURNTRANSFER=>false,CURLOPT_FOLLOWLOCATION=>false,CURLOPT_CONNECTTIMEOUT=>5,CURLOPT_TIMEOUT=>15,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,CURLOPT_ENCODING=>'',CURLOPT_USERAGENT=>'RomagnaLive/'.APP_VERSION,CURLOPT_WRITEFUNCTION=>function($ch,$s)use(&$body,$max){if(strlen($body)+strlen($s)>$max)return 0;$body.=$s;return strlen($s);},CURLOPT_HEADERFUNCTION=>function($ch,$s)use(&$location,&$retryAfter){if(stripos($s,'Location:')===0)$location=trim(substr($s,9));if(stripos($s,'Retry-After:')===0)$retryAfter=trim(substr($s,12));return strlen($s);}];
    if($payload!==null){$opts[CURLOPT_POST]=true;$opts[CURLOPT_POSTFIELDS]=$form?http_build_query($payload):json_encode($payload,JSON_THROW_ON_ERROR);$headers[]='Content-Type: '.($form?'application/x-www-form-urlencoded':'application/json').'; charset=utf-8';}$opts[CURLOPT_HTTPHEADER]=$headers;curl_setopt_array($ch,$opts);$ok=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_RESPONSE_CODE);$type=curl_getinfo($ch,CURLINFO_CONTENT_TYPE);curl_close($ch);
    if($ok&&in_array($status,[301,302,307,308],true)&&$payload===null&&str_starts_with($url,RT.'/InfoFermata.aspx?')){ $expected=str_replace('/InfoFermata.aspx?','/InfoFermata?',$url);guard($location===$expected||$location===substr($expected,strlen(RT)),'Redirect inatteso');return getHttp($expected,null,false,$max); }
    if($status===429)throw new Failure(429,'Limite richieste della fonte: riprovare più tardi',validRetryAfter($retryAfter));guard($status!==403,'Accesso alla fonte negato',403);guard($ok!==false&&$status===200,'Fonte non disponibile (HTTP '.$status.')',502);guard(validResponseType(responseFamily($url,$payload),is_string($type)?$type:null),'Tipo di risposta della fonte inatteso');return $body;
}
function asmx(string $method,array $p):array{return asmxDecode(getHttp(RT.'/'.$method,$p));}
function query(string $s,array $p):string{return $s.'?'.http_build_query($p,'','&',PHP_QUERY_RFC3986);}
function configData():array{
 $html=getHttp(SRO.'/orari-e-percorsi-vers-2-0/');guard(preg_match('~<script\b[^>]*\bid=[\"\']sro-app-js-extra[\"\'][^>]*>(.*?)</script>~is',$html,$m)===1);guard(preg_match('/^\s*(?:var|let|const)\s+SRO_CONFIG\s*=\s*(\{[\s\S]*\})\s*;\s*(?:\/\/[^\n]*(?:\n|$)\s*)*$/D',$m[1],$j)===1);$c=jsonData($j[1]);guard(($c['dataBase']??null)===DATA&&is_array($c['areas']??null));$c['dataVersion']=ident($c['version']).'-'.ident($c['assetVersion']);return $c;
}
function configuration():array{static $c=null;return $c??=configData();}
function dataset(string $b,string $file,array $c):array{guard(isset(BASINS[$b]));return jsonData(getHttp(query(DATA.$b.'/'.rawurlencode(ident($file)).'.json',['v'=>$c['dataVersion']])));}
function coordinate(mixed $v,float $max):?float{return is_numeric($v)&&is_finite((float)$v)&&abs((float)$v)<=$max?(float)$v:null;}
function joinStops(string $b,array $rt,array $gt):array{
 guard(array_is_list($rt)&&array_is_list($gt)&&count($rt)>0&&count($gt)>0&&count($rt)<30000&&count($gt)<30000);$map=[];$seen=[];
 foreach($rt as $s){$id=ident($s['palina']);guard(!isset($map[$id]),'Palina duplicata');$map[$id]=['stopId'=>$id,'basin'=>$b,'targetId'=>ident($s['targetID']),'name'=>text($s['nome']),'lat'=>null,'lon'=>null,'routes'=>[]];}
 foreach($gt as $s){$id=ident($s['id']);guard(!isset($seen[$id]),'Palina GTFS duplicata');$seen[$id]=true;$r=$map[$id]??['stopId'=>$id,'basin'=>$b,'targetId'=>null];$r['name']=text($s['name']);$r['lat']=coordinate($s['lat']??null,90);$r['lon']=coordinate($s['lon']??null,180);if($r['lat']===null||$r['lon']===null||(!$r['lat']&&!$r['lon']))$r['lat']=$r['lon']=null;guard(is_array($s['routes']??null));$r['routes']=array_values(array_unique(array_map('ident',$s['routes'])));$map[$id]=$r;}
 return array_values($map);
}
function catalog(string $b):array{static $catalogs=[];if(isset($catalogs[$b]))return $catalogs[$b];$c=configuration();return $catalogs[$b]=['version'=>$c['dataVersion'],'fetchedAt'=>gmdate('c'),'stops'=>joinStops($b,asmx('FermateService.asmx/GetFermateByBacino',['bacino'=>BASINS[$b]]),dataset($b,'search',$c))];}
function stop(string $b,string $id):array{foreach(catalog($b)['stops'] as $s)if($s['stopId']===$id)return $s;throw new Failure(404,'Fermata non trovata');}
function minutes(string $t):?int{if(!preg_match('/^(\d{1,2}):([0-5]\d)$/D',$t,$m)||intval($m[1])>47)return null;return intval($m[1])*60+intval($m[2]);}
function normalize(string $scheduled,string $raw,string $classes,?int $now):array {
    $scheduledMinutes=minutes($scheduled);
    $raw=trim($raw);
    $predicted=null; $delay=null; $state='unknown';
    $tokens=preg_split('/\s+/',trim($classes));
    if(in_array('sopp',$tokens,true)||strcasecmp($raw,'Soppressa')===0) {
        $state='cancelled';
    } elseif(strcasecmp($raw,'In Arrivo')===0) {
        $state='arriving';
    } elseif(strcasecmp($raw,'No Info')===0) {
        $state='no_info';
    } elseif(strcasecmp($raw,'In Orario')===0) {
        $state='on_time'; // No timing inferred from a textual label.
    } elseif(preg_match('/^([+\-−])\s*(\d{1,3})\s*minut[io]$/iu',$raw,$m)&&$scheduledMinutes!==null) {
        $delay=(int)$m[2]*($m[1]==='+'?1:-1);
        $predicted=$scheduledMinutes+$delay;
        $state=$delay>0?'delayed':($delay<0?'early':'on_time');
    } elseif(($p=minutes($raw))!==null&&$scheduledMinutes!==null) {
        $predicted=$p;
        $delay=$p-$scheduledMinutes;
        if(abs($delay)>720){$predicted=null;$delay=null;}
        else $state=$delay>0?'delayed':($delay<0?'early':'on_time');
    }
    if($predicted!==null&&($predicted<0||$predicted>=1440||$now===null||abs($predicted-$now)>720))$predicted=null;
    return [
        'scheduledTime'=>$scheduled,'rawStatus'=>$raw,'status'=>$state,'delayMinutes'=>$delay,
        'predictedTime'=>$predicted===null?null:sprintf('%02d:%02d',intdiv($predicted,60),$predicted%60),
        'waitMinutes'=>$predicted!==null&&$predicted>=$now?$predicted-$now:null
    ];
}
function dom(string $html):DOMXPath{guard(class_exists('DOMDocument'),'Estensione DOM necessaria',503);$d=new DOMDocument();$prev=libxml_use_internal_errors(true);try{guard($d->loadHTML('<?xml encoding="UTF-8">'.$html,LIBXML_NONET));}finally{libxml_clear_errors();libxml_use_internal_errors($prev);}return new DOMXPath($d);}
function cls(string $c):string{return "contains(concat(' ',normalize-space(@class),' '),' $c ')";}
function nodeText(DOMXPath $x,string $q,?DOMNode $n=null):string{return text($x->query($q,$n)->item(0)?->textContent??'');}
function parseArrivals(string $html,string $id):array{
 $x=dom($html);guard($x->evaluate('string(//*[@id="lbl_palina"]/@value)')===$id,'Fermata risposta non corrispondente');$clock=nodeText($x,'//*['.cls('current-time').']');$now=preg_match('/\b(\d{1,2}:\d{2})\b/',$clock,$m)?minutes($m[1]):null;guard($now!==null&&$now<1440,'Orario pagina assente');$out=[];$bad=0;
 foreach($x->query('//*['.cls('bus-card').']') as $card){$line=nodeText($x,'.//*['.cls('bus-header').']/span[1]',$card);$line=trim(preg_replace('/^(?:directions_bus\s*)?(?:Linea\s+)?/i','',$line));$destination=nodeText($x,'.//*['.cls('bus-destination').']',$card);$scheduled=nodeText($x,'.//*['.cls('bus-times').']/span[1]',$card);$status=$x->query('.//*['.cls('bus-status').']',$card)->item(0);$link=$x->query('.//*['.cls('dettaglio-btn').']',$card)->item(0);if($line===''||minutes($scheduled)===null||!$status||($link&&$link->getAttribute('data-palina')!==''&&$link->getAttribute('data-palina')!==$id)){$bad++;continue;}$out[]=array_merge(['line'=>$line,'destination'=>$destination,'tripId'=>$link?->getAttribute('data-trip')?:null,'vehicleId'=>$link?->getAttribute('data-vehicle')?:null],normalize($scheduled,text($status->textContent),$status->getAttribute('class'),$now));}
 guard(count($out)>0||$bad===0,'Schede non leggibili');guard(count($out)>0||$x->query('//*['.cls('mb-50').']')->length>0,'Lista arrivi assente');return ['data'=>$out,'sourceTime'=>$clock,'state'=>$bad?'partial':($out?'ok':'empty'),'warnings'=>$bad?['Schede non leggibili: '.$bad]:[]];
}
function arrivals(string $b,string $id,?string $target=null):array{if($target===null)$target=stop($b,$id)['targetId'];guard($target!==null,'Realtime non disponibile',404);return checkClock(parseArrivals(getHttp(query(RT.'/InfoFermata.aspx',['param'=>$target,'param2'=>BASINS[$b],'palina'=>$id]),null,false,1048576),$id));}
function metro(string $station):array{guard(isset(METRO[$station]),'Stazione non valida',400);$rows=asmx('ArriviService.asmx/GetArrivi',['station'=>METRO[$station]]);$out=[];foreach($rows as $r){$raw=text($r['arrivo']);$w=preg_match('/^(\d{1,3})\s*min$/iD',$raw,$m)?(int)$m[1]:null;$out[]=['line'=>'Metromare','destination'=>text($r['destinazione']),'rawStatus'=>$raw,'status'=>$w===null?'unknown':'estimate','waitMinutes'=>$w,'scheduledTime'=>null,'predictedTime'=>null,'delayMinutes'=>null,'tripId'=>null,'vehicleId'=>null];}return $out;}
function trip(string $id,string $trip):array{$r=asmx('PercorsoService.asmx/GetPercorso',['trip_id'=>$trip,'palina'=>$id]);$out=[];$seen=[];foreach($r as $s){$seq=filter_var($s['stop_sequence']??null,FILTER_VALIDATE_INT);guard($seq!==false&&$seq>0&&!isset($seen[$seq]));$seen[$seq]=true;$out[]=['stopId'=>ident($s['stop_id']),'name'=>text($s['stop_name']),'sequence'=>$seq,'scheduledArrival'=>text($s['arrival_time']),'scheduledDeparture'=>text($s['departure_time']),'selected'=>($s['rowClass']??'')==='current-stop'&&(string)$s['stop_id']===$id];}usort($out,fn($a,$b)=>$a['sequence']<=>$b['sequence']);return $out;}
function routeAllowed(string $b,string $r,array $c):bool{foreach($c['areas'] as $area=>$rows){$basin=in_array($area,['rimini','ravenna'],true)?$area:'forli-cesena';if($b!==$basin)continue;foreach($rows as $row)if(($row['route']??'')===$r)return true;}return false;}
function lineData(string $b,string $r):array{$c=configuration();guard(routeAllowed($b,$r,$c),'Linea non presente nel catalogo',404);$d=dataset($b,$r,$c);guard(isset($d['variants'],$d['services'],$d['calendar']));return ['version'=>$c['dataVersion'],'dataset'=>$d];}
function runs(array $ids,array $cal,string $day):bool {
    if(!preg_match('/^[0-9]{8}$/D',$day))return false;
    $date=DateTimeImmutable::createFromFormat('!Ymd',$day,new DateTimeZone('Europe/Rome'));
    if(!$date||$date->format('Ymd')!==$day)return false;
    if(!$ids)return true;
    foreach($ids as $id){
        $c=$cal[$id]??null;
        if(!$c||in_array($day,$c['remove']??[],true))continue;
        if(in_array($day,$c['add']??[],true))return true;
        if(!empty($c['start'])&&!empty($c['end'])&&$day>=$c['start']&&$day<=$c['end']&&!empty($c['days'][(int)$date->format('N')-1]))return true;
    }
    return false;
}

function checkClock(array $r):array{if(preg_match('/\b(\d{1,2}:\d{2})\b/',$r['sourceTime']??'',$m)){$clock=minutes($m[1]);$now=minutes((new DateTimeImmutable('now',new DateTimeZone('Europe/Rome')))->format('H:i'));$diff=abs($clock-$now);if(min($diff,1440-$diff)>5){$r['state']='stale';$r['warnings'][]='Orologio pagina incoerente con Europe/Rome; attese non utilizzabili';foreach($r['data'] as &$a){$a['waitMinutes']=null;$a['predictedTime']=null;}unset($a);}}return $r;}
