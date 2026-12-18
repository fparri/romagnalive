<?php
declare(strict_types=1);
ini_set('display_errors','0');require __DIR__.'/src/core.php';
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');header('Referrer-Policy: no-referrer');
try{
 guard(($_SERVER['REQUEST_METHOD']??'')==='GET'||(($_SERVER['REQUEST_METHOD']??'')==='POST'&&($_GET['action']??null)==='retailers'),'Metodo non ammesso',405);guard(($_SERVER['HTTP_SEC_FETCH_SITE']??'')!=='cross-site','Origine non ammessa',403);
 $cfg=is_file(__DIR__.'/config.php')?require __DIR__.'/config.php':[];guard(is_array($cfg)&&!empty($cfg['enabled']),'Configurare config.php e autorizzazione hosting',503);$cfg+=['experimental'=>false];
 $a=$_GET['action']??'';$b=$_GET['basin']??'rimini';guard(is_string($a)&&is_string($b)&&isset(BASINS[$b]),'Parametri non validi',400);$id=function($k){try{return ident($_GET[$k]??'');}catch(Failure){throw new Failure(400,'Parametro non valido');}};$out=['state'=>'ok'];
 switch($a){
 case 'catalog':$out['data']=catalog($b);if($cfg['experimental']===true&&($cfg['gtfs_coordinates']??false)===true){require __DIR__.'/src/gtfs.php';$missing=array_filter($out['data']['stops'],fn($s)=>$s['lat']===null&&$s['lon']===null);if($missing){try{$csv=getHttp(RT.'/temp/gtfs/'.strtoupper(BASINS[$b]).'/stops.txt',null,false,2097152);$out['data']['stops']=addGtfsCoordinates($out['data']['stops'],gtfsCoordinates($csv));}catch(Throwable){$out['data']['coordinateWarning']='Fonte GTFS complementare non disponibile';}}}break;
 case 'arrivals':$sid=$id('stopId');$target=isset($_GET['targetId'])?$id('targetId'):null;$out=arrivals($b,$sid,$target);break;
 case 'metro':$station=$_GET['station']??'';guard(is_string($station),'Stazione non valida',400);$out['data']=metro($station);break;
 case 'trip':$out['data']=trip($id('stopId'),$id('tripId'));break;
 case 'schedule':$out['data']=lineData($b,$id('route'));break;
 case 'lines':$c=configuration();$out['data']=['version'=>$c['dataVersion'],'areas'=>$c['areas']];break;
 case 'official':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/official.php';$family=$_GET['family']??'';guard(is_string($family),'Dataset non ammesso',400);$out['data']=officialData($family,$b);break;
 case 'retailers':guard(($_SERVER['REQUEST_METHOD']??'')==='POST','Metodo non ammesso',405);guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/retailers.php';$input=file_get_contents('php://input',false,null,0,2049);guard(is_string($input)&&strlen($input)<=2048&&str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json'),'Richiesta non valida',400);try{$body=jsonData($input);}catch(Failure){throw new Failure(400,'JSON non valido');}$out['data']=retailerSearch($body['lat']??null,$body['lon']??null,$body['radius']??null);break;
 case 'service-notices':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/service.php';$out['data']=serviceNotices();break;
 case 'service-notice-detail':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/service.php';$slug=$_GET['slug']??'';guard(is_string($slug)&&preg_match('/^[a-zA-Z0-9_-]{1,250}$/D',$slug)===1,'Avviso non valido',400);$url=noticeUrl('/infobus/'.$slug.'/');$out['data']=noticeDetail(getHttp($url,null,false,4194304),$url);break;
 case 'service-rides':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/service.php';$day=$_GET['day']??'today';guard(is_string($day),'Giorno non valido',400);$out['data']=serviceRides($b,$day,isset($_GET['stopId'])?$id('stopId'):null,isset($_GET['ride'])?$id('ride'):null);break;
 case 'archive':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/official.php';$out['data']=officialArchive();break;
 case 'occupancy':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/occupancy.php';$out=occupancy();break;
 case 'ride-history':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/service.php';$out['data']=rideHistory($b,$_GET['date']??null,$_GET['ride']??null);break;
 case 'fare-prices':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/fares.php';$out['data']=farePrices($_GET['fromZone']??null,$_GET['toZone']??null);break;
 case 'alerts':case 'fare':case 'journey':case 'stop-zone':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/experimental.php';$out['data']=experimental($a,$b,$id);break;
 default:throw new Failure(400,'Operazione non ammessa');}
 $out+=['fetchedAt'=>gmdate('c'),'schemaVersion'=>1];if(($out['data']??null)===[])$out['state']='empty';echo json_encode($out,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
}catch(Throwable $e){if($e instanceof Failure&&$e->status===429&&$e->retryAfter!==null)header('Retry-After: '.$e->retryAfter);http_response_code($e instanceof Failure?$e->status:500);echo json_encode(['state'=>'unavailable','message'=>$e instanceof Failure?$e->getMessage():'Errore interno','schemaVersion'=>1],JSON_UNESCAPED_UNICODE);}
