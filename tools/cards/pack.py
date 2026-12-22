"""Packs art-build/*.webp into one picture per set: assets/cards/<set>.webp, 8 across, 480x320 each.
Order is the order in content/cards.json: human face, god face, next card. Needs pillow."""
import json, pathlib, re, unicodedata
from PIL import Image
root = pathlib.Path(__file__).resolve().parents[2]; src, out = root / 'art-build', root / 'assets/cards'; out.mkdir(exist_ok=True)
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower())))
data, cults = json.loads((root / 'content/cards.json').read_text()), json.loads((root / 'content/levels.json').read_text())['cults']
sets = {}
for c in data['cards']: sets.setdefault(c['set'], []).extend([c['id'], c['id'] + '-god'])
sets['scars'] = ['scar-' + slug(s['name']) for s in data['scars']]; sets['aspects'] = ['aspect-' + slug(a['name']) for c in cults.values() for a in c['aspect']]
for name, ids in sets.items():
    im = Image.new('RGB', (480 * 8, 320 * ((len(ids) + 7) // 8)))
    for i, f in enumerate(ids): im.paste(Image.open(src / f'{f}.webp').convert('RGB'), (i % 8 * 480, i // 8 * 320))
    im.save(out / f'{name}.webp', quality=82, method=4); print(name, len(ids))
