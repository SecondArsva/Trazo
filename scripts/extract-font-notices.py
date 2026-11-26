"""Maintainer utility. Install fonttools and brotli in a temporary environment first."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
fonts = root / 'node_modules/@excalidraw/excalidraw/dist/prod/fonts'
notices = []
for family in sorted(fonts.iterdir()):
    candidates = sorted(family.glob('*.woff2')) if family.is_dir() else []
    if family.name == 'Liberation':
        candidates = [root / 'third_party/liberation-sans/TrazoSans-Regular.woff2']
    if not candidates:
        continue
    font = TTFont(candidates[0])
    records = {}
    for record in font['name'].names:
        if record.nameID in (0, 7, 8, 9, 11, 13, 14):
            value = record.toUnicode()
            records.setdefault(str(record.nameID), [])
            if value not in records[str(record.nameID)]:
                records[str(record.nameID)].append(value)
    font.close()
    notices.append({'family': 'Trazo Sans' if family.name == 'Liberation' else family.name, 'source': 'Trazo Sans derived from Liberation Sans 2.1.5, OFL 1.1' if family.name == 'Liberation' else 'Embedded name table in @excalidraw/excalidraw 0.18.1', 'records': records})
destination = root / 'third_party'
destination.mkdir(exist_ok=True)
(destination / 'FONT-NOTICES.json').write_text(json.dumps(notices, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'{len(notices)} familias: copyright, autores y licencia extraidos sin modificar las fuentes.')
