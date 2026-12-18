<?php
// Only CLI or temporary password-protected HTTPS directory. Delete after use.
require __DIR__.'/../web/src/core.php';
if(PHP_SAPI!=='cli'){header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');if(($_GET['run']??'')!=='1'){http_response_code(400);exit('{"error":"Usare ?run=1 solo in area privata"}');}}
$out=['version'=>APP_VERSION,'date'=>gmdate('c'),'checks'=>[]];
foreach(BASINS as $basin=>$code){try{$rows=asmx('FermateService.asmx/GetFermateByBacino',['bacino'=>$code]);guard(count($rows)>0,'Catalogo vuoto');$out['checks'][$basin]=['ok'=>true,'records'=>count($rows)];}catch(Throwable $e){$out['checks'][$basin]=['ok'=>false,'error'=>$e instanceof Failure?$e->getMessage():'Errore parser o ambiente'];if($e instanceof Failure&&in_array($e->status,[403,429],true))break;}}
echo json_encode($out,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
