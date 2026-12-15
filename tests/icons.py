"""Check local SVG/VectorDrawable parity, no browser/SDK required."""
from pathlib import Path
import json,re,xml.etree.ElementTree as ET
r=Path(__file__).resolve().parents[1]
s=(r/'web/assets/app.js').read_text()
paths=json.loads(re.search(r'const glyphPaths=(.*);',s).group(1))
labels=json.loads(re.search(r'const actionGlyphs=(.*);',s).group(1))
short=json.loads(re.search(r'const shortActions=(.*);',s).group(1))
a=(r/'android/app/src/main/java/it/romagnalive/app/MainActivity.java').read_text()
ns='{http://schemas.android.com/apk/res/android}'
for key,path in paths.items():
    vector=ET.parse(r/f'android/app/src/main/res/drawable/rl_{key}.xml').getroot()
    assert vector.find('path').get(ns+'pathData')==path,key
    assert vector.get(ns+'viewportWidth')=='24' and vector.get(ns+'viewportHeight')=='24',key
for label,key in labels.items():
    assert key in paths
    assert any(json.dumps(label,ensure_ascii=False) in row and 'R.drawable.rl_'+key+';' in row for row in a.splitlines()),label
assert all(k in labels for k in short)
assert "aria-hidden" in s and "b.setAttribute('aria-label',text)" in s
print(f'Icon parity OK: {len(paths)} glyphs, {len(labels)} action labels')
