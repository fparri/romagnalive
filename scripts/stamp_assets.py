"""Stamp/check the same version and SRI on the PWA shell and service worker (dev only)."""
from pathlib import Path
import base64, hashlib, json, re, sys
root=Path(__file__).resolve().parents[1]
web=root/'web'
version=re.search(r"versionName '([^']+)'",(root/'android/app/build.gradle').read_text()).group(1)
paths=['assets/style.css','assets/planner.js','assets/arrivals.js','assets/occupancy.js','assets/maps.js','assets/app.js']
assets={f'{p}?v={version}':'sha256-'+base64.b64encode(hashlib.sha256((web/p).read_bytes()).digest()).decode() for p in paths}
html=web/'app.html';old_html=html.read_text();new_html=old_html
for path in paths:
    key=f'{path}?v={version}'
    new_html,n=re.subn(r'((?:href|src)="'+re.escape(path)+r')(?:\?[^"\n]*)?"(?: integrity="[^"]+")?',lambda m:m.group(1)+f'?v={version}" integrity="{assets[key]}"',new_html)
    assert n==1,path
sw=web/'sw.js';old_sw=sw.read_text();new_sw,n=re.subn(r'// ASSETS BEGIN\n.*?\n// ASSETS END',lambda m:'// ASSETS BEGIN\nconst version='+json.dumps(version)+';\nconst integrity='+json.dumps(assets,indent=2)+';\n// ASSETS END',old_sw,flags=re.S);assert n==1
if '--write' in sys.argv:
    html.write_text(new_html);sw.write_text(new_sw)
else:
    assert old_html==new_html and old_sw==new_sw,'Asset PWA non allineati: esegui python scripts/stamp_assets.py --write'
print(f'PWA {version}: {len(assets)} URL versionati + SHA-256 coerenti')
