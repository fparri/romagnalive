<?php
declare(strict_types=1);
function gtfsCoordinates(string $csv):array{
 $f=fopen('php://temp','r+');fwrite($f,$csv);rewind($f);$head=fgetcsv($f,0,',','"','');guard(is_array($head),'GTFS non riconosciuto');$head[0]=preg_replace('/^\xEF\xBB\xBF/','',$head[0]);$idx=array_flip($head);guard(isset($idx['stop_id'],$idx['stop_lat'],$idx['stop_lon']));$out=[];$seen=[];$n=0;while(($row=fgetcsv($f,0,',','"',''))!==false){if($row===[null])continue;guard(++$n<=30000&&count($row)===count($head),'Riga GTFS non valida');$id=ident($row[$idx['stop_id']]);guard(!isset($seen[$id]),'Codice GTFS duplicato');$seen[$id]=true;$lat=coordinate($row[$idx['stop_lat']],90);$lon=coordinate($row[$idx['stop_lon']],180);if(in_array(isset($idx['location_type'])?$row[$idx['location_type']]:'',['','0'],true)&&$lat!==null&&$lon!==null&&($lat||$lon))$out[$id]=[$lat,$lon];}fclose($f);guard($n>0,'GTFS vuoto');return $out;
}
function addGtfsCoordinates(array $stops,array $coordinates):array{foreach($stops as &$s){$p=$coordinates[$s['stopId']]??null;if($p!==null&&$s['lat']===null&&$s['lon']===null){$s['lat']=$p[0];$s['lon']=$p[1];$s['coordinateSource']='infobus_gtfs_stops';}}unset($s);return $stops;}
