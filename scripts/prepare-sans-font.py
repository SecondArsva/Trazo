"""Reproducible OFL font derivative. Maintainers need fonttools 4.69.1 and brotli 1.2.1."""
from pathlib import Path
from hashlib import sha256
from fontTools.ttLib import TTFont

folder = Path(__file__).resolve().parent.parent / 'third_party/liberation-sans'
source = folder / 'LiberationSans-Regular.ttf'
font = TTFont(source, recalcTimestamp=False)
original = TTFont(source, recalcTimestamp=False)
# A format conversion can count as modification under the OFL. Use a different
# family and PostScript name so no reserved upstream font name is claimed.
replacements = {1:'Trazo Sans',2:'Regular',3:'TrazoSans-Regular-2.1.5',4:'Trazo Sans Regular',6:'TrazoSans-Regular',16:'Trazo Sans',17:'Regular'}
for record in font['name'].names:
    if record.nameID in replacements:
        record.string = replacements[record.nameID].encode(record.getEncoding())
font.flavor = 'woff2'
font.save(folder / 'TrazoSans-Regular.woff2')
result = TTFont(folder / 'TrazoSans-Regular.woff2')
assert result.getBestCmap() == original.getBestCmap()
assert result['hmtx'].metrics == original['hmtx'].metrics
for name_id in (0, 7, 8, 9, 11, 13, 14):
    before = {r.toUnicode() for r in original['name'].names if r.nameID == name_id}
    after = {r.toUnicode() for r in result['name'].names if r.nameID == name_id}
    assert before == after, f'Attribution changed: {name_id}'
print('Trazo Sans generado: mapa de caracteres, metricas y atribuciones conservados.')
print('SHA256 TTF:', sha256(source.read_bytes()).hexdigest())
print('SHA256 WOFF2:', sha256((folder/'TrazoSans-Regular.woff2').read_bytes()).hexdigest())
