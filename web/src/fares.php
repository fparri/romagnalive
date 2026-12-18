<?php
declare(strict_types=1);
function priceZone(mixed $v):string{guard(is_string($v)&&preg_match('/^[0-9]{1,6}$/D',$v)===1,'Codice zona non valido',400);return $v;}
function priceLink(string $u):?string{if(str_starts_with($u,'/biglietti/')||str_starts_with($u,'/abbonamenti/'))$u=SRO.$u;return preg_match('~^https://www\.startromagna\.it/(?:biglietti|abbonamenti)/[a-zA-Z0-9_/#-]+$~D',$u)?$u:null;}
function parsePrices(string $html):array{
 $x=dom($html);$heads=$x->query('//h3');guard($heads->length===1,'Risposta tariffaria non riconosciuta');$heading=text($heads->item(0)->textContent);$tables=$x->query('//table['.cls('table_zone').']');
 if($heading==='Nessun risultato per la tua ricerca'&&$tables->length===0)return ['status'=>'not_found','zones'=>null,'products'=>[]];
 guard(preg_match('/^Zone Attraversate: ([1-9][0-9]?)$/D',$heading,$m)===1&&$tables->length===1,'Risposta tariffaria non riconosciuta');$zones=(int)$m[1];$products=[];$seen=[];$bad=0;
 foreach($x->query('.//tr[td]',$tables->item(0)) as $row){$cells=$x->query('./td',$row);if($cells->length!==3){$bad++;continue;}$first=$cells->item(0);$link=$x->query('./a',$first)->item(0);$category=$link?text($link->textContent):'';$name='';foreach($first->childNodes as $child)if($child->nodeName!=='a')$name.=' '.$child->textContent;$name=text($name);$validity=text($cells->item(1)->textContent);$price=text($cells->item(2)->textContent);$type=trim($row->getAttribute('class'));
 if(!$category||!$name||!$validity||!preg_match('/^[a-z0-9-]{1,100}$/D',$type)||!preg_match('/^€\s*([0-9]{1,5}),([0-9]{2})$/uD',$price,$p)||isset($seen[$type.'|'.$name])){$bad++;continue;}$seen[$type.'|'.$name]=true;$products[]=['type'=>$type,'category'=>$category,'name'=>$name,'validity'=>$validity,'priceCents'=>(int)$p[1]*100+(int)$p[2],'url'=>priceLink($link->getAttribute('href'))];}
 guard(count($products)>0&&count($products)<=100,'Prodotti tariffari non riconosciuti');$single=array_filter($products,fn($p)=>$p['type']==='biglietti-di-corsa-semplice');return ['status'=>$bad||count($single)!==1?'partial':'ok','zones'=>$zones,'products'=>$products];
}
function farePrices(mixed $from,mixed $to):array{$from=priceZone($from);$to=priceZone($to);return parsePrices(getHttp(SRO.'/wp-admin/admin-ajax.php',['action'=>'get_zone_prezzi','partenza'=>$from,'arrivo'=>$to],true,262144))+['fromZone'=>$from,'toZone'=>$to,'source'=>'start_romagna'];}
