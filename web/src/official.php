<?php
declare(strict_types=1);
// Official open data: explicit GET allowlist, no SOAP/XML duplicate parser.
const OPEN_FAMILIES=['stops'=>'FERMATE','lines'=>'LINEE','localities'=>'LOCALITA','retailers'=>'RIVENDITE','zones'=>'ZONE_TARIFFARIE','matrix'=>'MATRICE_ZONALE'];
function openDataUrl(string $family,string $basin):string{
 guard(isset(OPEN_FAMILIES[$family],BASINS[$basin]),'Dataset non ammesso',400);
 return OPEN_DATA.'/'.OPEN_FAMILIES[$family].($family==='matrix'?'':'_'.strtoupper(BASINS[$basin])).'_JSON';
}
function openDataNormalize(string $family,string $basin,array $input):array{
 guard(isset(OPEN_FAMILIES[$family],BASINS[$basin])&&array_is_list($input)&&count($input)<=30000,'Schema Open Data non riconosciuto');
 $rows=[];$bad=0;
 foreach($input as $r){try{
  guard(is_array($r));
  $get=static function(string $k,bool $required=true)use($r):string{
   if(!$required&&(!isset($r[$k])||$r[$k]===null))return '';
   $v=text($r[$k]??null);guard(strlen($v)<=500&&(!$required||$v!==''));return $v;
  };
  if(in_array($family,['stops','lines','localities'],true))guard(strtoupper($get('BACINO'))===strtoupper(BASINS[$basin]));
  $item=match($family){
   'stops'=>['id'=>ident($get('PALINA_ID')),'title'=>$get('NOME'),'zone'=>$get('ZONA_TARIFFARIA'),'detail'=>$get('ZONA_TARIFFARIA')],
   'lines'=>['id'=>ident($get('LINEA_ID')),'title'=>$get('NOMEESTESO',false)?:$get('LINEA_ID'),'detail'=>implode(' · ',array_filter([$get('NOMEASCENDENTE',false),$get('NOMEDISCENDENTE',false),$get('COPERTURA',false),$get('AZIENDA',false)]))],
   'localities'=>['title'=>$get('LOCALITA'),'zone'=>$get('ZONA_TARIFFARIA'),'detail'=>$get('ZONA_TARIFFARIA')],
   'zones'=>['id'=>ident($get('Codice')),'title'=>$get('Nome'),'detail'=>'Zona '.$get('Codice')],
   'retailers'=>['title'=>$get('RagioneSociale',false)?:$get('Descrizione'),'detail'=>implode(' · ',array_filter([$get('Indirizzo'),$get('Cap',false),$get('Citta'),$get('Provincia',false),$get('Descrizione',false)])),'address'=>implode(', ',array_filter([$get('Indirizzo'),$get('Cap',false).' '.$get('Citta'),$get('Provincia',false),'Italia']))],
   'matrix'=>['origin'=>ident($get('CodiceOrigine')),'destination'=>ident($get('CodiceDest')),'title'=>$get('NomeOrigine').' → '.$get('NomeDest'),'detail'=>$get('CodiceOrigine').' → '.$get('CodiceDest'),'zones'=>$get('NumZone')],
  };
  if($family==='matrix'){guard(preg_match('/^[0-9]{1,3}$/D',$item['zones'])===1&&(int)$item['zones']>0);$item['zones']=(int)$item['zones'];}
  $rows[]=$item;
 }catch(Failure){$bad++;}}
 guard(count($rows)>0||$bad===0,'Schema Open Data non riconosciuto');
 return ['rows'=>$rows,'rejected'=>$bad];
}
function officialData(string $family,string $basin):array{return openDataNormalize($family,$basin,jsonData(getHttp(openDataUrl($family,$basin))));}
// Archive headings link to individual notices. No inference of basin, validity or cancellation.
function archiveUrl(string $href):?string{
 if(str_starts_with($href,'/infobus/'))$href=SRO.$href;
 return preg_match('~^https://www\.startromagna\.it/infobus/[a-zA-Z0-9%_-]+/?$~D',$href)===1?$href:null;
}
function archiveRows(string $html):array{
 $x=dom($html);$rows=[];$seen=[];
 foreach($x->query('//h2//a[@href] | //a[@href][.//h2] | //h3//a[@href] | //a[@href][.//h3]') as $a){$url=archiveUrl($a->getAttribute('href'));$title=text($a->textContent);if(!$url||!$title||isset($seen[rtrim($url,'/')]))continue;$seen[rtrim($url,'/')]=true;$rows[]=['title'=>$title,'url'=>$url];if(count($rows)>=100)break;}
 guard(count($rows)>0,'Archivio ufficiale non riconosciuto');return $rows;
}
function officialArchive():array{return archiveRows(getHttp(SRO.'/infobus/'));}
