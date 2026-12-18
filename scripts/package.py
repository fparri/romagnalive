"""Build reproducible source/deploy archives; not an APK compiler."""
from pathlib import Path
import zipfile,hashlib,sys,subprocess,re
root=Path(__file__).resolve().parents[1]; dest=Path(sys.argv[1] if len(sys.argv)>1 else root.parent).resolve();dest.mkdir(parents=True,exist_ok=True)
subprocess.run([sys.executable,str(root/'scripts/stamp_assets.py')],check=True)
version=re.search(r"versionName '([^']+)'",(root/'android/app/build.gradle').read_text()).group(1);stem=f'romagna-live-{version}'
# Exact reviewed file allowlist. New files must be added explicitly; no recursive collection.
manifest=root/'scripts/package-files.txt'
entries=manifest.read_text().splitlines()
assert len(entries)==len(set(entries)) and all(entries), 'Manifest non valido'
paths=[]
for name in entries:
    rel=Path(name)
    assert not rel.is_absolute() and '..' not in rel.parts and rel.as_posix()==name, name
    p=root/rel
    assert p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(root), name
    paths.append(p)

def pack(name,base,paths):
    out=dest/name
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for p in sorted(paths):
            rel=p.relative_to(base)
            info=zipfile.ZipInfo(rel.as_posix(),(2026,12,18,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED
            info.external_attr=0o100644<<16
            z.writestr(info,p.read_bytes())
    with zipfile.ZipFile(out) as z:
        assert z.testzip() is None
        assert set(z.namelist())=={p.relative_to(base).as_posix() for p in paths}
    return out

full=pack(stem+'-full.zip',root,paths)
web=pack(stem+'-web-deploy.zip',root/'web',[p for p in paths if p.is_relative_to(root/'web')])
# standalone handoff for optional private hosting diagnostic (no calls until run).
probe=dest/(stem+'-test-rc16.php')
parts=[]
for name in ['version','core']:
    body=(root/'web/src'/f'{name}.php').read_text()
    body=body.replace("require_once __DIR__.'/version.php';",'')
    body=re.sub(r'^<\?php\s*(?:declare\(strict_types=1\);\s*)?', '', body)
    parts.append(body)
test=(root/'tests/probe-rc16.php').read_text();test=re.sub(r"require __DIR__[^;]+;",'',test).replace('<?php','',1)
probe.write_text('<?php\ndeclare(strict_types=1);\n'+'\n'.join(parts)+'\n'+test)
paths=[full,web,probe];(dest/'sha256sums.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in paths))
for p in paths:print(p,p.stat().st_size)
