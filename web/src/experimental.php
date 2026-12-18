<?php
// Contratti empirici: attivare soltanto per collaudo autorizzato.
function experimental(string $a,string $b,callable $id):array{
 $c=configuration();if($a==='journey'){ $d=dataset($b,'journey',$c);guard(isset($d['stops'],$d['trips'],$d['calendar']));return $d; }
 if($a==='places'){ $d=dataset($b,'autocomplete',$c);guard(is_array($d['places']??null));return $d['places']; }
 if($a==='stop-zone'){ $d=dataset($b,'fare-zones',$c);return stopZone($d,$id('stopId')); }
 $url=SRO.'/wp-admin/admin-ajax.php';
 if($a==='alerts'){
  if(isset($_GET['route'])){$r=$id('route');$post=0;foreach($c['areas'] as $area=>$lines){if(($area==='rimini'||$area==='ravenna'?$area:'forli-cesena')!==$b)continue;foreach($lines as $l)if(($l['route']??'')===$r)$post=(int)($l['infoBusId']??0);}guard($post>0,'Avvisi linea non disponibili',404);$x=dom(getHttp($url,['action'=>'get_infobus_linea','idPost'=>$post],true));$items=[];foreach($x->query('//*['.cls('news_list').']') as $card){$link=$x->query('.//a[@href]',$card)->item(0);$title=nodeText($x,'.//a//strong',$card);if($title&&!str_starts_with($title,'[TERMINATA]'))$items[]=['title'=>$title,'date'=>nodeText($x,'.//small',$card),'excerpt'=>nodeText($x,'.//*['.cls('black').']',$card),'url'=>fareNoticeUrl($link?->getAttribute('href')??'')];}return $items;}
  $d=jsonData(getHttp($url,['action'=>'sro_infobus_basin','basin'=>$b],true));guard(($d['success']??false)===true&&is_array($d['data']??null));return array_map(fn($r)=>['title'=>text($r['title']??''),'date'=>text($r['date']??''),'excerpt'=>text($r['excerpt']??'')],$d['data']);
 }
 $from=stop($b,$id('fromStop'));$to=stop($b,$id('toStop'));$d=jsonData(getHttp($url,['action'=>'sro_fare_zones','basin'=>$b,'from'=>$from['name'],'to'=>$to['name'],'fromStop'=>$from['stopId'],'toStop'=>$to['stopId']],true));guard(($d['success']??false)===true&&is_array($d['data']??null));$v=$d['data'];return ['zones'=>is_numeric($v['zones']??null)?(int)$v['zones']:null,'status'=>text($v['status']??'unknown'),'reason'=>text($v['motivo']??''),'fromZone'=>fareZoneCode($v['partenza']['localita']['codice']??null),'toZone'=>fareZoneCode($v['arrivo']['localita']['codice']??null)];
}

function stopZone(array $d,string $id):array{
 guard(is_array($d['stops']??null),'Zone fermate non riconosciute');$v=$d['stops'][$id]??null;if($v===null)return ['zone'=>null,'name'=>null];guard(is_array($v)&&array_is_list($v)&&count($v)===2,'Zona fermata non riconosciuta');return ['zone'=>ident($v[0]),'name'=>text($v[1])];
}

function fareNoticeUrl(string $u):?string{if(str_starts_with($u,'/infobus/'))$u=SRO.$u;return preg_match('~^https://www\.startromagna\.it/infobus/[a-zA-Z0-9_-]+/?$~D',$u)?$u:null;}
function fareZoneCode(mixed $v):?string{return (is_string($v)||is_int($v))&&preg_match('/^[0-9]{1,6}$/D',(string)$v)?(string)$v:null;}
