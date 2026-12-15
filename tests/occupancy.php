<?php
require __DIR__.'/../web/src/core.php';
require __DIR__.'/../web/src/occupancy.php';
$n=0;
function check($ok,$msg){global $n;if(!$ok)throw new RuntimeException($msg);$n++;}
foreach(file(__DIR__.'/../shared/fixtures/occupancy-rules.tsv',FILE_IGNORE_NEW_LINES) as $line){
    if(str_starts_with($line,'#'))continue;
    [$type,$input,$expected]=explode("\t",$line);
    if($type==='time')check(occupancyTime($input)===($expected==='null'?null:(int)$expected),$input);
    if($type==='level')check(occupancyLevel($input)===$expected,$input);
}
if(class_exists('DOMDocument')){
    $html=file_get_contents(__DIR__.'/../shared/fixtures/occupancy.html');$r=parseOccupancy($html);$rows=$r['data'];
    check($r['state']==='partial'&&count($rows)===6,'partial');
    check($rows[0]['vehicleId']==='TESTV1'&&$rows[0]['stopId']==='TESTA','sort and IDs');
    check($rows[1]['basin']==='forli-cesena'&&$rows[1]['level']==='full','FC');
    check($rows[2]['line']==='MetroMare','metro');
    check($rows[3]['level']==='unknown','unknown');
    check($rows[4]['stopId']==='001'&&$rows[4]['vehicleId']==='0001','leading zeroes');
    try{parseOccupancy(str_replace('Codice Fermata','Unexpected',$html));check(false,'bad headers');}catch(Failure){check(true,'bad headers');}
    try{parseOccupancy('<html></html>');check(false,'missing table');}catch(Failure){check(true,'missing table');}
    $empty=preg_replace('~<tbody>.*?</tbody>~s','<tbody></tbody>',$html);check(parseOccupancy($empty)['state']==='empty','empty');
}else echo "SKIP DOM: estensione assente\n";
echo "$n verifiche capienza PHP riuscite\n";
