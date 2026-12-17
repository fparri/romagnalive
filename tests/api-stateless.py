"""Local API regression tests; cURL disabled, no external calls or live data."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
runner = r'''
$_GET=json_decode($argv[1],true,512,JSON_THROW_ON_ERROR);
$_SERVER['REQUEST_METHOD']=$argv[2];
$_SERVER['HTTP_SEC_FETCH_SITE']=$argv[3];
http_response_code(200);
ob_start(); require $argv[4]; $body=ob_get_clean();
echo json_encode([http_response_code(),json_decode($body,true,512,JSON_THROW_ON_ERROR)]);
'''
with tempfile.TemporaryDirectory() as temp:
    web = Path(temp) / 'web'
    shutil.copytree(root / 'web', web, ignore=shutil.ignore_patterns('config.php'))
    n = 0
    def check(params, status, message, method='GET', origin='same-origin'):
        global n
        before = {str(p.relative_to(web)): p.read_bytes() for p in web.rglob('*') if p.is_file()}
        p = subprocess.run(['php','-d','disable_functions=curl_init','-r',runner,json.dumps(params),method,origin,str(web/'api.php')],capture_output=True,text=True,check=True)
        code, result = json.loads(p.stdout)
        assert (code, result['message'], result['schemaVersion']) == (status, message, 1), (params, code, result)
        after = {str(p.relative_to(web)): p.read_bytes() for p in web.rglob('*') if p.is_file()}
        assert before == after, 'Unexpected server write'
        n += 1
    check({'action':'catalog'},503,'Configurare config.php e autorizzazione hosting')
    (web/'config.php').write_text("<?php return ['enabled'=>true,'experimental'=>false];")
    check({'action':'catalog'},405,'Metodo non ammesso',method='POST')
    check({'action':'catalog'},403,'Origine non ammessa',origin='cross-site')
    check({'action':'catalog','basin':'invalid'},400,'Parametri non validi')
    check({'action':'unknown'},400,'Operazione non ammessa')
    check({'action':'arrivals','stopId':'../x'},400,'Parametro non valido')
    check({'action':'arrivals','stopId':'A00149','targetId':'x&url=bad'},400,'Parametro non valido')
    check({'action':'trip','stopId':'A00149','tripId':['bad']},400,'Parametro non valido')
    check({'action':'journey'},503,'Funzione sperimentale disattivata')
    check({'action':'occupancy'},503,'Funzione sperimentale disattivata')
    check({'action':'official','family':'stops'},503,'Funzione sperimentale disattivata')
    check({'action':'archive'},503,'Funzione sperimentale disattivata')
    check({'action':'service-notices'},503,'Funzione sperimentale disattivata')
    check({'action':'service-notice-detail','slug':'abc'},503,'Funzione sperimentale disattivata')
    check({'action':'service-rides'},503,'Funzione sperimentale disattivata')
    check({'action':'retailers'},405,'Metodo non ammesso')
    check({'action':'retailers'},503,'Funzione sperimentale disattivata',method='POST')
    check({'action':'retailers'},403,'Origine non ammessa',method='POST',origin='cross-site')
    check({'action':'stop-zone','stopId':'001'},503,'Funzione sperimentale disattivata')
    (web/'config.php').write_text("<?php return ['enabled'=>true,'experimental'=>true];")
    check({'action':'places'},400,'Operazione non ammessa')
    check({'action':'occupancy'},503,'Estensione cURL necessaria')
    check({'action':'official','family':'../x'},400,'Dataset non ammesso')
    check({'action':'official','family':['stops']},400,'Dataset non ammesso')
    check({'action':'official','family':'stops'},503,'Estensione cURL necessaria')
    check({'action':'archive'},503,'Estensione cURL necessaria')
    check({'action':'service-notices'},503,'Estensione cURL necessaria')
    check({'action':'service-notice-detail','slug':'../abc'},400,'Avviso non valido')
    check({'action':'service-notice-detail','slug':'abc'},503,'Estensione cURL necessaria')
    check({'action':'service-notice-detail','slug':'abc'},403,'Origine non ammessa',origin='cross-site')
    check({'action':'service-rides'},503,'Estensione cURL necessaria')
    check({'action':'retailers'},400,'Richiesta non valida',method='POST')
    check({'action':'service-rides','day':'yesterday'},400,'Giorno non valido')
    check({'action':'service-rides','ride':'invalid'},400,'Identificativo corsa non valido')
    check({'action':'service-rides','stopId':'../x'},400,'Parametro non valido')
    check({'action':'stop-zone','stopId':'001'},503,'Estensione cURL necessaria')
    for params in ({'action':'catalog'},{'action':'arrivals','stopId':'A00149','targetId':'148'},{'action':'arrivals','stopId':'A00149'},{'action':'trip','stopId':'A00149','tripId':'TEST1'}):
        check(params,503,'Estensione cURL necessaria')
    (web/'config.php').write_text("<?php return ['enabled'=>true,'private_dir'=>'/does-not-exist','persist_catalogs'=>true,'experimental'=>false];")
    check({'action':'catalog'},503,'Estensione cURL necessaria')
    print(f'{n} verifiche API stateless riuscite (nessuna chiamata esterna).')
