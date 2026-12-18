<?php
require __DIR__.'/../web/src/core.php';require __DIR__.'/../web/src/gtfs.php';
$n=0;function ck($b,$label){global $n;if(!$b)throw new RuntimeException($label);$n++;}
foreach(file(__DIR__.'/../shared/fixtures/response-types.tsv',FILE_IGNORE_NEW_LINES) as $row){[$u,$p,$family,$mime,$valid]=explode("\t",$row);$payload=null;if($p!=='-')parse_str($p,$payload);ck(responseFamily($u,$payload)===$family,$u);ck(validResponseType($family,$mime==='-'?null:$mime)===($valid==='1'),$mime);}
$g=gtfsCoordinates("stop_id,stop_lat,stop_lon,location_type\nA,44,12,\nB,44,12,0\nC,44,12,1\nD,99,12,0");ck(array_keys($g)===['A','B'],'GTFS optional type');ck(isset(gtfsCoordinates("stop_id,stop_lat,stop_lon\nA,44,12")['A']),'GTFS absent type');
ck(!runs(['missing'],[],'20261218'),'unknown calendar ID');ck(!runs(['A'],['A'=>['start'=>'20260101','end'=>'20261231','days'=>[1,1,1,1,1,1,1],'remove'=>['20261218']]],'20261218'),'removed service');
if(class_exists('DOMDocument')){$html=file_get_contents(__DIR__.'/../shared/fixtures/arrivals.html');foreach([str_replace('Destinazione sintetica','',$html),str_replace('<div class="bus-destination">Destinazione sintetica</div>','',$html)] as $h){$r=parseArrivals($h,'A00149');ck(count($r['data'])===1&&$r['data'][0]['destination']===''&&$r['state']==='ok','optional destination');}}else echo "SKIP DOM: estensione assente\n";
echo "$n verifiche RC16 PHP OK\n";
