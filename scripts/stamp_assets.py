"""Stamp/check canonical Gradle version across PHP, PWA shell/SW/SRI and CI artifacts."""
from pathlib import Path
import base64, hashlib, json, re, sys
root=Path(__file__).resolve().parents[1]
web=root/'web'
version=re.search(r"versionName '([^']+)'",(root/'android/app/build.gradle').read_text()).group(1)
paths=['assets/favorites.js','assets/style.css','assets/planner.js','assets/arrivals.js','assets/occupancy.js','assets/maps.js','assets/app.js','assets/service.js']
assets={f'{p}?v={version}':'sha256-'+base64.b64encode(hashlib.sha256((web/p).read_bytes()).digest()).decode() for p in paths}
html=web/'app.html';old_html=html.read_text();new_html=old_html
for path in paths:
    key=f'{path}?v={version}'
    new_html,n=re.subn(r'((?:href|src)="'+re.escape(path)+r')(?:\?[^"\n]*)?"(?: integrity="[^"]+")?',lambda m:m.group(1)+f'?v={version}" integrity="{assets[key]}"',new_html)
    assert n==1,path
new_html,n=re.subn(r'(<footer>Romagna Live · non ufficiale · )[^<]+?( · Dati Start Romagna</footer>)',lambda m:m.group(1)+version+m.group(2),new_html);assert n==1
core=web/'src/core.php';old_core=core.read_text();new_core=old_core;assert "CURLOPT_USERAGENT=>'RomagnaLive/'.APP_VERSION" in old_core
workflow=root/'.github/workflows/build.yml';old_workflow=workflow.read_text();new_workflow=re.sub(r'romagna-live-[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.]+)*?(?=-(?:android|web)|\s*$)','romagna-live-'+version,old_workflow,flags=re.M)
version_file=web/'src/version.php';old_version=version_file.read_text() if version_file.exists() else '';new_version="<?php\ndeclare(strict_types=1);\nconst APP_VERSION = '"+version+"';\n"
sw=web/'sw.js';old_sw=sw.read_text();new_sw,n=re.subn(r'// ASSETS BEGIN\n.*?\n// ASSETS END',lambda m:'// ASSETS BEGIN\nconst version='+json.dumps(version)+';\nconst integrity='+json.dumps(assets,indent=2)+';\n// ASSETS END',old_sw,flags=re.S);assert n==1
if '--write' in sys.argv:
    html.write_text(new_html);sw.write_text(new_sw);core.write_text(new_core);workflow.write_text(new_workflow);version_file.write_text(new_version)
else:
    assert old_html==new_html and old_sw==new_sw and old_core==new_core and old_workflow==new_workflow and old_version==new_version,'Versione/asset non allineati: esegui python scripts/stamp_assets.py --write'
print(f'PWA {version}: {len(assets)} URL versionati + SHA-256 coerenti')
