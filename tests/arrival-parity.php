<?php
require __DIR__.'/../web/src/core.php';
if(!class_exists('DOMDocument'))throw new RuntimeException('DOM required for semantic parity');
$r=parseArrivals(file_get_contents(__DIR__.'/../shared/fixtures/arrivals.html'),'A00149');
echo $r['state']."\t".$r['sourceTime']."\n";
foreach(['line','destination','scheduledTime','rawStatus','status','delayMinutes','predictedTime','waitMinutes','tripId','vehicleId'] as $k){$v=$r['data'][0][$k];echo $k."\t".($v===null?'null':$v)."\n";}
