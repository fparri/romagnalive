from pathlib import Path
root=Path(__file__).resolve().parents[1]
assert not (root/'web/assets/data/rivendite.json').exists()
assert not (root/'android/app/src/main/assets/rivendite.json').exists()
assert 'rivendite.json' not in (root/'web/sw.js').read_text()
assert 'get_punti_vendita_map' in (root/'web/src/retailers.php').read_text()
print('Rivendite: nessun catalogo persistente distribuito')
