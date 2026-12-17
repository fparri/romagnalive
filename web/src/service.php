<?php
declare(strict_types=1);
const RIDES='https://servizi.startromagna.it/corsesoppresse/CorseData.ashx';
const RIDE_BASINS=['rimini'=>'Rimini','ravenna'=>'Ravenna','forli-cesena'=>'Forli-Cesena'];
function rideHash(mixed $v):string{guard(is_string($v)&&preg_match('/^[a-f0-9]{64}$/D',$v)===1,'Identificativo corsa non valido',400);return $v;}
function rideDate(string $day):string{return (new DateTimeImmutable('today',new DateTimeZone('Europe/Rome')))->modify($day==='tomorrow'?'+1 day':'+0 days')->format('Y-m-d');}
function rideRequest(string $b,string $day,array $p=[]):array{return jsonData(getHttp(query(RIDES,['day'=>$day,'basin'=>RIDE_BASINS[$b]]+$p),null,false,2097152));}
function exactRideStop(array $raw,string $code):?string{guard(is_array($raw['Fermate']??null)&&array_is_list($raw['Fermate']));$m=[];foreach($raw['Fermate'] as $s)if(($s['Codice']??null)===$code)$m[]=rideHash($s['Id']??null);return count($m)===1?$m[0]:null;}
function rideList(array $raw,string $b,string $date,?string $stop=null):array{
 guard(($raw['Data']??null)===$date&&is_array($raw['Corse']??null)&&array_is_list($raw['Corse'])&&is_array($raw['Bacini']??null)&&count($raw['Bacini'])===1&&is_int($raw['CorseNonVerificabili']??null)&&$raw['CorseNonVerificabili']>=0);
 $status=$raw['Bacini'][0];guard(($status['Bacino']??null)===RIDE_BASINS[$b]&&($status['Disponibile']??null)===true,'Fonte corse non garantite non disponibile');
 guard(is_string($status['AggiornatoAlle']??null)&&strtotime($status['AggiornatoAlle'])!==false);if($stop!==null)guard(($raw['FermataSelezionata']['Id']??null)===$stop,'Fermata non confermata');else guard(array_key_exists('FermataSelezionata',$raw)&&$raw['FermataSelezionata']===null);
 $rows=[];$seen=[];foreach($raw['Corse'] as $r){$id=rideHash($r['Id']??null);guard(!isset($seen[$id])&&($r['Data']??null)===$date&&($r['Bacino']??null)===RIDE_BASINS[$b]&&is_bool($r['Parziale']??null));$seen[$id]=true;foreach(['Linea','Partenza','Destinazione','Dalle','Alle'] as $k)guard(is_string($r[$k]??null)&&strlen($r[$k])<=500);guard(minutes($r['Dalle'])!==null&&minutes($r['Alle'])!==null);$rows[]=['id'=>$id,'line'=>$r['Linea'],'from'=>$r['Partenza'],'to'=>$r['Destinazione'],'start'=>$r['Dalle'],'end'=>$r['Alle'],'partial'=>$r['Parziale'],'segmentFrom'=>is_string($r['PartenzaTratto']??null)?$r['PartenzaTratto']:null,'segmentTo'=>is_string($r['DestinazioneTratto']??null)?$r['DestinazioneTratto']:null];}
 return ['date'=>$date,'updatedAt'=>$status['AggiornatoAlle'],'unverified'=>$raw['CorseNonVerificabili'],'rows'=>$rows];
}
function rideRoute(array $raw):array{guard(($raw['Disponibile']??null)===true&&is_bool($raw['TrattoVerificato']??null)&&is_array($raw['Fermate']??null)&&array_is_list($raw['Fermate']));$rows=[];$seen=[];foreach($raw['Fermate'] as $s){guard(is_int($s['Ordine']??null)&&!isset($seen[$s['Ordine']])&&is_string($s['Nome']??null)&&is_string($s['Orario']??null)&&is_bool($s['NonGarantita']??null));$seen[$s['Ordine']]=true;$rows[]=['order'=>$s['Ordine'],'name'=>$s['Nome'],'code'=>text($s['Codice']??''),'time'=>$s['Orario'],'affected'=>$raw['TrattoVerificato']&&$s['NonGarantita']];}usort($rows,fn($a,$b)=>$a['order']<=>$b['order']);return ['verified'=>$raw['TrattoVerificato'],'partial'=>is_bool($raw['TrattoParziale']??null)?$raw['TrattoParziale']:null,'rows'=>$rows];}
function serviceRides(string $b,string $day,?string $code=null,?string $ride=null):array{guard(isset(RIDE_BASINS[$b])&&in_array($day,['today','tomorrow'],true),'Giorno non valido',400); $date=rideDate($day);if($ride!==null){$raw=rideRequest($b,$day,['action'=>'route','ride'=>rideHash($ride)]);guard($date===rideDate($day),'Giorno cambiato: aggiorna la ricerca');return rideRoute($raw);}$p=[];$stop=null;if($code!==null){$stop=exactRideStop(rideRequest($b,$day,['action'=>'stops','q'=>ident($code)]),$code);guard($stop!==null,'Fermata non associabile con certezza',404);$p['stop']=$stop;} $raw=rideRequest($b,$day,$p);if($code!==null)guard(($raw['FermataSelezionata']['Codice']??null)===$code,'Codice fermata non confermato');return rideList($raw,$b,$date,$stop);}
function rssRows(string $xml):array{
 guard(class_exists('DOMDocument'),'Parser XML non disponibile',503);guard(!preg_match('/<!\s*(?:DOCTYPE|ENTITY)/i',$xml));$d=new DOMDocument();guard(@$d->loadXML($xml,LIBXML_NONET|LIBXML_NOERROR|LIBXML_NOWARNING));$xp=new DOMXPath($d);guard($xp->query('/rss/channel')->length===1);$rows=[];$seen=[];foreach($xp->query('/rss/channel/item') as $item){$title=html_entity_decode(trim($xp->evaluate('string(title)',$item)),ENT_QUOTES|ENT_HTML5,'UTF-8');$url=trim($xp->evaluate('string(link)',$item));$date=trim($xp->evaluate('string(pubDate)',$item));if(!preg_match('~^https://www\.startromagna\.it/infobus/[a-zA-Z0-9%_-]+/?$~D',$url)||!$title||strtotime($date)===false||isset($seen[$url]))continue;$seen[$url]=true;$rows[]=['title'=>$title,'url'=>$url,'publishedAt'=>gmdate('c',strtotime($date))];if(count($rows)>=100)break;}guard(count($rows)>0||$xp->query('/rss/channel/item')->length===0);return $rows;
}

// Primary InfoBus index and native-safe detail. No executable markup is returned.
function noticeUrl(string $url):string {
 if(str_starts_with($url,'/infobus/'))$url=SRO.$url;
 guard(preg_match('~^https://www\.startromagna\.it/infobus/[a-zA-Z0-9_-]+/?$~D',$url)===1,'Avviso non valido',400);
 return rtrim($url,'/').'/';
}
function noticeAttachment(string $url):?string {
 if(str_starts_with($url,'/wp-content/uploads/'))$url=SRO.$url;
 return preg_match('~^https://www\.startromagna\.it/wp-content/uploads/[a-zA-Z0-9_./%+()-]+$~D',$url)&&!preg_match('~(?:\.\.|%2e|%2f|%5c)~i',$url)?$url:null;
}
function noticeLines(DOMXPath $x,DOMNode $node):array {
 $out=[];foreach($x->query('.//*['.cls('span_linee').']',$node) as $n){$area=nodeText($x,'.//small',$n);$label='';foreach($n->childNodes as $child)if($child->nodeName!=='small')$label.=$child->textContent;$label=text($label);if($label!=='')$out[]=['label'=>$label,'area'=>$area];}return $out;
}
function noticeIndex(string $html):array {
 $x=dom($html);$root=$x->query('//*[@id="sr-infobus-indice"]')->item(0);guard($root!==null,'Indice avvisi non riconosciuto');$out=[];$seen=[];$groups=$x->query('.//*[@data-sr-ib-group="active" or @data-sr-ib-group="upcoming"]',$root);guard($groups->length>0,'Gruppi avvisi non riconosciuti');
 foreach($groups as $g){$state=$g->getAttribute('data-sr-ib-group');foreach($x->query('.//*['.cls('lista_info_news').']',$g) as $wrapper){$card=$x->query('.//*['.cls('sr-ib-card').']',$wrapper)->item(0);if(!$card)continue;$link=$x->query('.//*['.cls('sr-ib-card-title').']//a[@href]',$card)->item(0);if(!$link)continue;try{$url=noticeUrl($link->getAttribute('href'));}catch(Failure){continue;}$title=text($link->textContent);if(!$title||isset($seen[$url]))continue;$seen[$url]=true;$basins=array_values(array_intersect(array_keys(BASINS),preg_split('/\s+/',trim($wrapper->getAttribute('class')))));$period=nodeText($x,'.//*['.cls('sr-ib-period').']/span',$card);$out[]=['title'=>$title,'url'=>$url,'basins'=>$basins,'area'=>nodeText($x,'.//*['.cls('sr-ib-area').']',$card),'status'=>$period!==''?$state:'unknown','period'=>$period,'lines'=>noticeLines($x,$card),'excerpt'=>nodeText($x,'.//*['.cls('sr-ib-excerpt').']',$card),'source'=>'index'];guard(count($out)<=500,'Indice avvisi troppo grande');}}
 guard(count($out)>0||$x->query('.//*['.cls('lista_info_news').']',$root)->length===0,'Schede avvisi non leggibili');return $out;
}
function noticePlain(DOMNode $n):string {
 if($n instanceof DOMText)return $n->nodeValue??'';if(in_array(strtolower($n->nodeName),['script','style','iframe','svg','object','embed','form','noscript'],true))return '';
 $out='';foreach($n->childNodes as $c)$out.=noticePlain($c);$tag=strtolower($n->nodeName);if(in_array($tag,['td','th'],true))return trim($out).' | ';if(in_array($tag,['p','div','li','h1','h2','h3','h4','tr','br','blockquote','ul','ol','table'],true))return trim($out)."\n";return $out;
}
function noticeDetail(string $html,string $url):array {
 $url=noticeUrl($url);$x=dom($html);$canonical=$x->evaluate('string(//link[@rel="canonical"]/@href)');guard($canonical!==''&&noticeUrl($canonical)===$url,'Avviso non corrispondente');$root=$x->query('//*[@id="main"]//*['.cls('content-page').']//*['.cls('box-white-content'). ' and '.cls('archive_list').']')->item(0);guard($root!==null,'Dettaglio avviso non riconosciuto');$title=nodeText($x,'./h1',$root);$body=$x->query('./div['.cls('mt-4').' and '.cls('pt-2').']',$root)->item(0);guard($title!==''&&$body!==null,'Testo avviso non riconosciuto');$metadata=$x->query('./div['.cls('news_list').']',$root)->item(0);$period=$metadata?nodeText($x,'.//strong',$metadata):'';$plain=trim(preg_replace('/[\t\p{Zs}]+/u',' ',noticePlain($body))??'');$plain=preg_replace('/\n\s*\n+/u',"\n\n",$plain)??$plain;$links=[];$seen=[];foreach($x->query('.//a[@href] | .//img[@src]',$body) as $a){$u=noticeAttachment($a->getAttribute($a->nodeName==='img'?'src':'href'));if($u===null||isset($seen[$u]))continue;$seen[$u]=true;$label=$a->nodeName==='img'?$a->getAttribute('alt'):text($a->textContent);$links[]=['title'=>$label?:basename($u),'url'=>$u];}guard($plain!==''||count($links)>0,'Avviso privo di contenuto');
 $published=null;$modified=null;foreach($x->query('//script[@type="application/ld+json"]') as $script){$g=json_decode($script->textContent,true);foreach(($g['@graph']??[]) as $item){if(($item['@type']??null)==='WebPage'&&($item['url']??null)===$canonical){$published=is_string($item['datePublished']??null)?$item['datePublished']:null;$modified=is_string($item['dateModified']??null)?$item['dateModified']:null;}}}
 return ['title'=>$title,'url'=>$url,'period'=>$period,'lines'=>$metadata?noticeLines($x,$metadata):[],'body'=>$plain,'attachments'=>$links,'publishedAt'=>$published,'modifiedAt'=>$modified];
}
function serviceNotices():array {
 try{return noticeIndex(getHttp(SRO.'/infobus/',null,false,4194304));}catch(Failure $e){if($e->status!==502)throw $e;return array_map(fn($r)=>$r+['source'=>'rss','status'=>'recent','basins'=>[],'lines'=>[],'period'=>''],rssRows(getHttp(SRO.'/infobus/feed/',null,false,2097152)));}
}
