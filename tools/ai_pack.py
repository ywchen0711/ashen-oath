"""Packs the cut AI paintings (art/cut, from tools/ai_paint.py) into the game: two atlases and their index.

    C:/sdenv/Scripts/python tools/ai_pack.py
        assets/ai/portraits.webp   256 x 256 busts, 12 to a row (and the expressions, tools/ai_faces.py)
        assets/ai/chibi.png        the map sprites, 150 x 90 cells of front, side, back, 6 people to a row
        js/ai_art.js               { id: { p: [x, y], e: { smile: [x, y], ... }, c: [x, y] } }

People listed in tools/ai_bad.txt (a painting that failed, waiting for a redraw) are left out: they keep the drawn art.
"""
import json, os, time
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUT = os.path.join(ROOT, 'art', 'cut')
OUT = os.path.join(ROOT, 'assets', 'ai')
P, PCOLS, CW, CH, SCOLS = 256, 12, 150, 90, 6
EXPR = ('smile', 'angry', 'sad', 'surprise')


def main():
    bad_file = os.path.join(ROOT, 'tools', 'ai_bad.txt')
    bad = set(open(bad_file, encoding='utf-8').read().split()) if os.path.exists(bad_file) else set()
    files = set(os.listdir(CUT))
    por = sorted(f[:-len('_portrait.webp')] for f in files if f.endswith('_portrait.webp') and f[:-len('_portrait.webp')] not in bad)
    cells = [(k, None) for k in por] + [(k, e) for k in por for e in EXPR if f'{k}_{e}.webp' in files]
    idx = {}
    sheet = Image.new('RGBA', (P * PCOLS, P * ((len(cells) + PCOLS - 1) // PCOLS)))
    for i, (k, e) in enumerate(cells):
        x, y = (i % PCOLS) * P, (i // PCOLS) * P
        src = f'{k}_portrait.webp' if e is None else f'{k}_{e}.webp'
        sheet.alpha_composite(Image.open(os.path.join(CUT, src)).convert('RGBA').resize((P, P), Image.LANCZOS), (x, y))
        if e is None:
            idx.setdefault(k, {})['p'] = [x, y]
        else:
            idx.setdefault(k, {}).setdefault('e', {})[e] = [x, y]
    os.makedirs(OUT, exist_ok=True)
    sheet.save(os.path.join(OUT, 'portraits.webp'), quality=84, method=6)
    chi = sorted(k for k in {f[:-len('_cfront.png')] for f in files if f.endswith('_cfront.png')}
                 if k not in bad and all(f'{k}_c{v}.png' in files for v in ('side', 'back')))
    sheet = Image.new('RGBA', (CW * 3 * SCOLS, CH * max(1, (len(chi) + SCOLS - 1) // SCOLS)))
    for i, k in enumerate(chi):
        x, y = (i % SCOLS) * CW * 3, (i // SCOLS) * CH
        for j, v in enumerate(('front', 'side', 'back')):
            im = Image.open(os.path.join(CUT, f'{k}_c{v}.png')).convert('RGBA')
            sheet.alpha_composite(im, (x + j * CW + (CW - im.width) // 2, y + CH - 1 - im.height))
        idx.setdefault(k, {})['c'] = [x, y]
    sheet.save(os.path.join(OUT, 'chibi.png'), optimize=True)
    # the things on the battle maps (tools/ai_props.py), packed in rows of up to 2048 pixels
    props, pdir = {}, os.path.join(ROOT, 'art', 'props_cut')
    pf = sorted(f for f in os.listdir(pdir) if f.endswith('.png')) if os.path.isdir(pdir) else []
    if pf:
        ims = [(f.rsplit('_', 1)[0], Image.open(os.path.join(pdir, f)).convert('RGBA')) for f in pf]
        x = y = rh = 0; place = []
        for k, im in ims:
            if x + im.width > 2048: x, y, rh = 0, y + rh, 0
            place.append((k, im, x, y)); x += im.width; rh = max(rh, im.height)
        sheet = Image.new('RGBA', (2048, y + rh))
        for k, im, px, py in place:
            sheet.alpha_composite(im, (px, py)); props.setdefault(k, []).append([px, py, im.width, im.height])
        sheet.save(os.path.join(OUT, 'props.png'), optimize=True)
    # the backdrops and battle figures (tools/ai_scenes.py) are single pictures, fetched as the game starts
    listing = lambda d: sorted(f[:-5] for f in os.listdir(os.path.join(OUT, d)) if f.endswith('.webp')) if os.path.isdir(os.path.join(OUT, d)) else []
    bgs, fights = listing('bg'), [k for k in listing('fight') if k not in bad]
    # single pose frames that drifted from the person (tools/ai_pose_bad.txt): the bent figure plays that move instead
    pbf = os.path.join(ROOT, 'tools', 'ai_pose_bad.txt')
    pose_bad = set(open(pbf, encoding='utf-8').read().split()) if os.path.exists(pbf) else set()
    poses = [k for k in listing('pose') if k.rsplit('_', 1)[0] not in bad and k not in pose_bad]
    with open(os.path.join(ROOT, 'js', 'ai_art.js'), 'w', encoding='utf-8') as f:
        f.write('// Made by tools/ai_pack.py from the AI-painted art: cells in assets/ai/. Do not edit by hand.\n')
        f.write(f'export const AI = {json.dumps(idx, separators=(",", ":"))};\n')
        # a new number each pack, so browsers fetch the new atlases instead of the cached ones
        f.write(f'export const AI_V = {int(time.time())};\n')
        f.write(f'export const AI_BG = {json.dumps(bgs)};\nexport const AI_FIGHT = {json.dumps(fights)};\n')
        f.write(f'export const AI_PROPS = {json.dumps(props, separators=(",", ":")) if props else "null"};\n')
        f.write(f'export const AI_POSES = {json.dumps(poses)};\n')
    print(len(bgs), 'backdrops,', len(fights), 'battle figures,', sum(map(len, props.values())), 'map things')
    print(len(por), 'portraits,', len(cells) - len(por), 'expressions,', len(chi), 'map sprites')


if __name__ == '__main__':
    main()
