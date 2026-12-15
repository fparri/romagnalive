<?php
declare(strict_types=1);
ini_set('display_errors','0');require __DIR__.'/src/core.php';
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');header('Referrer-Policy: no-referrer');
try{
 guard(($_SERVER['REQUEST_METHOD']??'')==='GET','Metodo non ammesso',405);guard(($_SERVER['HTTP_SEC_FETCH_SITE']??'')!=='cross-site','Origine non ammessa',403);
 $cfg=is_file(__DIR__.'/config.php')?require __DIR__.'/config.php':[];guard(is_array($cfg)&&!empty($cfg['enabled']),'Configurare config.php e autorizzazione hosting',503);$cfg+=['experimental'=>false];
 $a=$_GET['action']??'';$b=$_GET['basin']??'rimini';guard(is_string($a)&&is_string($b)&&isset(BASINS[$b]),'Parametri non validi',400);$id=function($k){try{return ident($_GET[$k]??'');}catch(Failure){throw new Failure(400,'Parametro non valido');}};$out=['state'=>'ok'];
 switch($a){
 case 'catalog':$out['data']=catalog($b);break;
 case 'arrivals':$sid=$id('stopId');$target=isset($_GET['targetId'])?$id('targetId'):null;$out=arrivals($b,$sid,$target);break;
 case 'metro':$station=$_GET['station']??'';guard(is_string($station),'Stazione non valida',400);$out['data']=metro($station);break;
 case 'trip':$out['data']=trip($id('stopId'),$id('tripId'));break;
 case 'schedule':$out['data']=lineData($b,$id('route'));break;
 case 'lines':$c=configuration();$out['data']=['version'=>$c['dataVersion'],'areas'=>$c['areas']];break;
 case 'official':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/official.php';$family=$_GET['family']??'';guard(is_string($family),'Dataset non ammesso',400);$out['data']=officialData($family,$b);break;
 case 'archive':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/official.php';$out['data']=officialArchive();break;
 case 'occupancy':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/occupancy.php';$out=occupancy();break;
 case 'alerts':case 'fare':case 'journey':case 'places':case 'stop-zone':guard($cfg['experimental']===true,'Funzione sperimentale disattivata',503);require __DIR__.'/src/experimental.php';$out['data']=experimental($a,$b,$id);break;
 default:throw new Failure(400,'Operazione non ammessa');}
 $out+=['fetchedAt'=>gmdate('c'),'schemaVersion'=>1];if(($out['data']??null)===[])$out['state']='empty';echo json_encode($out,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
}catch(Throwable $e){if($e instanceof Failure&&$e->status===429&&$e->retryAfter!==null)header('Retry-After: '.$e->retryAfter);http_response_code($e instanceof Failure?$e->status:500);echo json_encode(['state'=>'unavailable','message'=>$e instanceof Failure?$e->getMessage():'Errore interno','schemaVersion'=>1],JSON_UNESCAPED_UNICODE);}
