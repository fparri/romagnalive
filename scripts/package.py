"""Build reproducible source/deploy archives; not an APK compiler."""
from pathlib import Path
import zipfile,hashlib,sys,subprocess,re
root=Path(__file__).resolve().parents[1]; dest=Path(sys.argv[1] if len(sys.argv)>1 else root.parent).resolve();dest.mkdir(parents=True,exist_ok=True)
subprocess.run([sys.executable,str(root/'scripts/stamp_assets.py')],check=True)
version=re.search(r"versionName '([^']+)'",(root/'android/app/build.gradle').read_text()).group(1);stem=f'romagna-live-{version}'
blocked={'config.php','local.properties','.git','.gradle','build','__pycache__','dist'}
def allowed(p):return not any(x in blocked for x in p.parts) and p.suffix.lower() not in {'.apk','.jks','.keystore','.log','.pyc'}
def pack(name,base,paths):
 out=dest/name
 with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for p in sorted(paths):
   rel=p.relative_to(base)
   if p.is_file() and allowed(rel):
    info=zipfile.ZipInfo(rel.as_posix(),(2026,12,15,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16;z.writestr(info,p.read_bytes())
 with zipfile.ZipFile(out) as z:assert z.testzip() is None
 return out
full=pack(stem+'-full.zip',root,root.rglob('*'));web=pack(stem+'-web-deploy.zip',root/'web',(root/'web').rglob('*'))
# standalone handoff for optional private hosting diagnostic (no calls until run).
probe=dest/(stem+'-test-p2.php');core=(root/'web/src/core.php').read_text();test=(root/'tests/probe-p2.php').read_text();test=test.replace('<?php\n','',1).replace("require __DIR__.'/../web/src/core.php';\n",'');probe.write_text(core+'\n'+test)
paths=[full,web,probe];(dest/'sha256sums.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in paths))
for p in paths:print(p,p.stat().st_size)
