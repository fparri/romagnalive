<?php
require __DIR__.'/../web/src/core.php';require __DIR__.'/../web/src/official.php';require __DIR__.'/../web/src/experimental.php';
$n=0;function check($ok,$msg){global $n;if(!$ok)throw new RuntimeException($msg);$n++;}
foreach(BASINS as $b=>$code){foreach(OPEN_FAMILIES as $family=>$operation){$url=openDataUrl($family,$b);check(str_ends_with($url,$operation.($family==='matrix'?'':'_'.strtoupper($code)).'_JSON'),'URL famiglia');}}
foreach(['rimini'=>'RN','ravenna'=>'RA','forli-cesena'=>'FC'] as $b=>$code){$d=openDataNormalize('stops',$b,[['BACINO'=>$code,'PALINA_ID'=>'001','NOME'=>'Test','ZONA_TARIFFARIA'=>'Test (900)'],['BACINO'=>'XX','PALINA_ID'=>'002','NOME'=>'Wrong','ZONA_TARIFFARIA'=>'Test']]);check($d['rows'][0]['id']==='001'&&$d['rejected']===1,'Stop ID/area');}
$fixtures=[
 'lines'=>['BACINO'=>'RN','LINEA_ID'=>'009','NOMEESTESO'=>'Test','NOMEASCENDENTE'=>'A','NOMEDISCENDENTE'=>'B','COPERTURA'=>'C','AZIENDA'=>'D'],
 'localities'=>['BACINO'=>'RN','LOCALITA'=>'Test','ZONA_TARIFFARIA'=>'Zone test (900)'],
 'retailers'=>['RagioneSociale'=>'Test','Descrizione'=>'Test','Indirizzo'=>'Via test','Citta'=>'Test','Cap'=>'00100','Provincia'=>'RN'],
 'zones'=>['Codice'=>'900','Nome'=>'Test'],
 'matrix'=>['CodiceOrigine'=>'900','NomeOrigine'=>'A','CodiceDest'=>'910','NomeDest'=>'B','NumZone'=>'2']
];
foreach($fixtures as $family=>$row){$d=openDataNormalize($family,'rimini',[$row]);check(count($d['rows'])===1&&$d['rejected']===0,'Normalizzazione '.$family);}
check(openDataNormalize('matrix','rimini',[$fixtures['matrix']])['rows'][0]['zones']===2,'Zone intere');
foreach([['matrix',[array_replace($fixtures['matrix'],['NumZone'=>'-1'])]],['stops',[['BACINO'=>'RN','PALINA_ID'=>'../x','NOME'=>'X','ZONA_TARIFFARIA'=>'Z']]],['stops',['error'=>'text']]] as [$family,$rows]){try{openDataNormalize($family,'rimini',$rows);check(false,'Schema accettato');}catch(Failure){check(true,'Schema rifiutato');}}
check(archiveUrl('/infobus/test/')===SRO.'/infobus/test/','URL relativo');check(archiveUrl('https://evil.example/infobus/test/')===null,'Origine esterna');check(archiveUrl(SRO.'/infobus/?b=rimini')===null,'Indice non avviso');check(archiveUrl(SRO.'/infobus/test/?next=1')===null,'Query non ammessa');
try{openDataUrl('../x','rimini');check(false,'Invalid family');}catch(Failure $e){check($e->status===400,'Invalid family');}
if(class_exists('DOMDocument')){$html='<h2><a href="/infobus/test/">Avviso test</a></h2><h3><a href="https://www.startromagna.it/infobus/test/">Duplicato</a></h3><a href="/infobus/altro/"><h2>Secondo</h2></a><h2><a href="https://evil.example/infobus/x/">Non ammesso</a></h2>';$d=archiveRows($html);check(count($d)===2&&$d[0]['title']==='Avviso test'&&$d[1]['title']==='Secondo','Archivio');try{archiveRows('<h2>Vuoto</h2>');check(false,'Vuoto');}catch(Failure){check(true,'Archivio non riconosciuto');}}else echo "SKIP DOM: estensione assente\n";
check(stopZone(['stops'=>['001'=>['900','Zona test']]],'001')===['zone'=>'900','name'=>'Zona test'],'Zona palina esatta');check(stopZone(['stops'=>['001'=>['900','Zona test']]],'1')['zone']===null,'Zeri iniziali');try{stopZone(['stops'=>['001'=>['900']]],'001');check(false,'Tupla invalida');}catch(Failure){check(true,'Tupla invalida');}
echo "$n verifiche Open Data/archivio riuscite\n";
