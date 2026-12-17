<?php
require __DIR__.'/../web/src/core.php';require __DIR__.'/../web/src/retailers.php';
function ck($x){if(!$x)throw new RuntimeException('retailer regression');}
function bad($f){try{$f();}catch(Failure){return;}throw new RuntimeException('accepted invalid input');}
$raw=jsonData(file_get_contents(__DIR__.'/../shared/fixtures/retailers-response.json'));
$r=retailerRows($raw,44.0565776,12.5713325,1000);ck(count($r['rows'])>0);foreach($r['rows'] as $x){ck($x['distance']<=1000&&is_string($x['address'])&&is_bool($x['ferry']));}
ck(retailerRows(['puntivendita'=>['markers'=>[]]],44,12,1000)['rows']===[]);bad(fn()=>retailerRows([],44,12,1000));bad(fn()=>retailerCenter('NaN',12,1000));bad(fn()=>retailerCenter(44,12,100000));bad(fn()=>retailerCenter([],12,1000));bad(fn()=>retailerCenter(0,0,1000));ck(retailerRows($raw,45,11,300)['rows']===[]);$raw['puntivendita']['markers'][]=$raw['puntivendita']['markers'][0];ck(count(retailerRows($raw,44.0565776,12.5713325,1000)['rows'])===count($r['rows']));echo "Rivendite live: fixture, distanza, input e schema OK\n";
