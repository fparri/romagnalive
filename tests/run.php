<?php
require __DIR__.'/../web/src/core.php';
$n=0;function test($v,$msg){global $n;if(!$v)throw new RuntimeException($msg);$n++;}
foreach([['10:47','+ 4 minuti','delayed',650,'delayed',1],['10:56','+ 1 minuti','delayed',650,'delayed',7],['11:00','No Info','delayed',650,'no_info',null],['11:12','11:11','on-time',650,'early',21],['11:10','11:36','delayed',650,'delayed',46],['11:28','- 8 minuti','on-time',650,'early',30],['10:47','In Arrivo','arriving',650,'arriving',null],['10:47','No Info','sopp',650,'cancelled',null],['00:02','23:58','delayed',1438,'unknown',null]] as [$s,$r,$c,$t,$status,$wait]){$x=normalize($s,$r,$c,$t);test($x['status']===$status&&$x['waitMinutes']===$wait,'normalizzazione '.$r);}
test(asmxDecode('{"d":[{"a":1}]}')===[['a'=>1]],'array ASMX');test(asmxDecode('{"d":"[{\\"a\\":1}]"}')===[['a'=>1]],'ASMX stringa');test(minutes('25:15')===1515,'GTFS 24+');test(minutes('15:99')===null,'ora invalida');test(count(METRO)===17,'alias metro');$rt=[['palina'=>'001','targetID'=>'9','nome'=>'Test'],['palina'=>'2','targetID'=>'8','nome'=>'Solo RT']];$gt=[['id'=>'001','name'=>'Test GT','lat'=>44,'lon'=>12,'routes'=>['1']],['id'=>3,'name'=>'Solo GT','lat'=>44,'lon'=>12,'routes'=>[]]];$j=joinStops('rimini',$rt,$gt);test(count($j)===3&&$j[0]['stopId']==='001'&&$j[0]['targetId']==='9'&&$j[2]['targetId']===null,'join');test(runs(['a'],['a'=>['days'=>[0,0,0,0,0,0,0],'add'=>['20261215'],'remove'=>[]]],'20261215'),'cal add');test(!runs(['a'],['a'=>['add'=>['20261215'],'remove'=>['20261215']]],'20261215'),'remove precedence');
if(class_exists('DOMDocument')){$d=parseArrivals(file_get_contents(__DIR__.'/../shared/fixtures/arrivals.html'),'A00149');test($d['data'][0]['waitMinutes']===1&&$d['data'][0]['line']==='124','HTML');try{parseArrivals(file_get_contents(__DIR__.'/../shared/fixtures/arrivals.html'),'X');test(false,'wrong palina');}catch(Failure){test(true,'wrong palina');}}else echo "SKIP DOM: estensione assente\n";
// Calendar must not invent service for missing IDs or invalid dates.
test(!runs(['missing'],[],'20261215'),'cal missing');
test(!runs([],[],'invalid'),'cal invalid');
test(!runs([],[],'20260230'),'cal impossible date');
test(runs([],[],'20261215'),'no service IDs');
test(normalize('09:22',' SOPPRESSA ','delayed',548)['status']==='cancelled','soppressione esplicita');
test(normalize('09:13','09:13','on-time',548)['status']==='on_time','puntualita uguale');
$x=normalize('09:13','In Orario','',548);test($x['status']==='on_time'&&$x['waitMinutes']===null,'puntualita testuale senza attesa inventata');
test(normalize('09:45','− 1 minuto','on-time',548)['delayMinutes']===-1,'anticipo unicode');
test(normalize('09:13','test sconosciuto','delayed',548)['waitMinutes']===null,'stato sconosciuto');
test(validRetryAfter('120')==='120','retry delay');
test(validRetryAfter('Wed, 21 Oct 2015 07:28:00 GMT')==='Wed, 21 Oct 2015 07:28:00 GMT','retry HTTP date');
test(validRetryAfter("120\r\nInjected: yes")===null,'retry injection');
test(validRetryAfter('Thu, 31 Feb 2026 10:00:00 GMT')===null,'retry impossible date');
echo "$n verifiche PHP riuscite\n";
