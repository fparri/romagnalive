<?php
declare(strict_types=1);
const RETAILER_ENDPOINT=SRO.'/wp-admin/admin-ajax.php';
function retailerCenter(mixed $lat,mixed $lon,mixed $radius):array{
 guard((is_string($lat)||is_float($lat)||is_int($lat))&&is_numeric($lat)&&(is_string($lon)||is_float($lon)||is_int($lon))&&is_numeric($lon),'Coordinate non valide',400);
 $lat=(float)$lat;$lon=(float)$lon;guard(is_finite($lat)&&is_finite($lon)&&abs($lat)<=90&&abs($lon)<=180&&($lat!=0||$lon!=0),'Coordinate non valide',400);
 guard((is_int($radius)||is_string($radius))&&in_array((string)$radius,['300','500','1000','2000','5000'],true),'Raggio non valido',400);
 return [$lat,$lon,(int)$radius];
}
function retailerPlain(string $s):string{return text(html_entity_decode(strip_tags($s),ENT_QUOTES|ENT_HTML5,'UTF-8'));}
function retailerDistance(float $lat,float $lon,float $a,float $b):float{$x=sin(deg2rad($a-$lat)/2)**2+cos(deg2rad($lat))*cos(deg2rad($a))*sin(deg2rad($b-$lon)/2)**2;return 12742000*asin(sqrt(max(0,min(1,$x))));}
function retailerRows(array $raw,float $lat,float $lon,int $radius):array{
 $markers=$raw['puntivendita']['markers']??null;guard(is_array($markers)&&array_is_list($markers)&&count($markers)<=5000);$rows=[];$seen=[];$outside=0;
 foreach($markers as $m){guard(is_array($m));foreach(['titolo','infowindow','giorni_chiusura','abbonamenti'] as $k)guard(is_string($m[$k]??null)&&strlen($m[$k])<=65536);foreach(['stagionalita','traghetto'] as $k)guard(is_bool($m[$k]??null));
  guard(is_numeric($m['lat']??null)&&is_numeric($m['lng']??null));$a=(float)$m['lat'];$b=(float)$m['lng'];guard(is_finite($a)&&is_finite($b)&&abs($a)<=90&&abs($b)<=180&&($a!=0||$b!=0));$name=retailerPlain($m['titolo']);guard($name!=='');$distance=retailerDistance($lat,$lon,$a,$b);if($distance>$radius){$outside++;continue;}
  // Read only the first address paragraph and the labelled opening hours; never return source HTML.
  $html=preg_replace('~<(script|style|iframe)\b[^>]*>.*?</\1\s*>~is','',$m['infowindow']);$address='';$hours='';if(preg_match('~<p\b[^>]*>(.*?)</p\s*>~is',$html,$p))$address=retailerPlain(preg_replace('~<br\s*/?>~i',' · ',$p[1]));
  if(preg_match('~Orari\s+Apertura\s*:\s*(?:</strong>\s*)?([^<]+)~iu',$html,$h))$hours=retailerPlain($h[1]);
  $key=strtolower($name).'|'.$a.'|'.$b;if(isset($seen[$key]))continue;$seen[$key]=true;
  $rows[]=['name'=>$name,'lat'=>$a,'lon'=>$b,'address'=>$address,'hours'=>$hours,'closed'=>retailerPlain($m['giorni_chiusura']),'subscription'=>retailerPlain($m['abbonamenti']),'seasonal'=>$m['stagionalita'],'ferry'=>$m['traghetto'],'distance'=>round($distance)];
 }
 usort($rows,fn($a,$b)=>$a['distance']<=>$b['distance']?:strcmp($a['name'],$b['name']));return ['rows'=>$rows,'outside'=>$outside,'receivedAt'=>gmdate('c')];
}
function retailerSearch(mixed $lat,mixed $lon,mixed $radius):array{[$a,$b,$r]=retailerCenter($lat,$lon,$radius);$url=query(RETAILER_ENDPOINT,['action'=>'get_punti_vendita_map','latlng'=>sprintf('(%.6F, %.6F)',$a,$b),'radius'=>$r]);return retailerRows(jsonData(getHttp($url,null,false,4194304)),$a,$b,$r);}
