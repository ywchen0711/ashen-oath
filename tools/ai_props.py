"""Paints the things that stand on the battle maps (houses, forts, trees, mountains, chests...) with the same local
Animagine XL pipeline as tools/ai_paint.py, each cut from a flat background. The ground under them stays drawn in
code (js/tiles.js); js/aiart.js lays these over it.

    C:/sdenv/Scripts/python tools/ai_props.py [ids|all] [cut]
        art/props/<id>_<n>.png          the paintings (n: a few of each, so a forest is not one tree repeated)
        assets/ai/props.png, js/ai_art.js (AI_PROPS) through tools/ai_pack.py

Work already on disk is skipped; 'cut' only cuts again.
"""
import os, sys, time
sys.path.insert(0, 'C:/LongmenTactics/tools')
import ai_art, ai_cut as C
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art', 'props')
OUT = os.path.join(ROOT, 'art', 'props_cut')
# id: (prompt, how many, background). Green things go on pink, the rest on green
PROPS = {
    'house': ('small medieval cottage, thatched roof, wooden beams, white plaster walls, chimney', 3, 'green'),
    'village': ('medieval village house, red tiled roof, small fence, flower boxes, well beside it', 2, 'green'),
    'ruin': ('ruined burnt medieval cottage, collapsed roof, charred beams, broken walls', 2, 'green'),
    'shopItem': ('medieval apothecary shop, blue roof, hanging sign with a potion bottle, crates', 1, 'green'),
    'shopArms': ('medieval blacksmith shop, brown roof, hanging sign with crossed swords, anvil outside', 1, 'green'),
    'fort': ('small stone fort, square tower, battlements, wooden gate, red banner', 2, 'green'),
    'tree': ('small leafy oak tree, round green canopy, brown trunk, whole tree visible, wide shot', 8, 'pink'),
    'pine': ('small conical pine tree, dark green, brown trunk, whole tree visible, wide shot', 4, 'pink'),
    'peach': ('small peach blossom tree, round canopy of pink flowers, brown trunk, whole tree visible, wide shot', 4, 'green'),
    'mountain': ('small rocky mountain, one grey stone peak, grassy foot, whole mountain visible, wide shot', 3, 'green'),
    'snowpeak': ('small snowy mountain, one peak with a white snow cap, grey rock, whole mountain visible, wide shot', 2, 'green'),
    'chest': ('closed wooden treasure chest, gold trim, iron lock', 1, 'green'),
    'chestOpen': ('open empty wooden treasure chest, gold trim, lid open', 1, 'green'),
    'throne': ('royal golden throne, red velvet cushion, tall back, small stone steps', 1, 'green'),
    'altar': ('stone altar, white cloth, candles, holy symbol', 1, 'green'),
    'brazier': ('stone brazier with a big holy flame, white and gold fire', 1, 'green'),
    'tent': ('army tent, canvas, wooden poles, small banner on top', 2, 'green'),
    'tomb': ('old stone gravestone, cross, moss, a few flowers', 2, 'green'),
    'ruins': ('broken ancient stone pillars, rubble, moss', 2, 'green'),
    'rubble': ('pile of broken stones and rubble, wooden planks', 2, 'green'),
    'barricade': ('wooden barricade, overturned cart, crates, sandbags', 2, 'green'),
    'ballista': ('wooden siege ballista, giant crossbow on a stand, iron bolt', 1, 'green'),
    'pillar': ('single tall stone pillar, carved marble column', 1, 'green'),
    'reeds': ('clump of tall reeds and cattails, wide shot', 4, 'pink'),
}
NEG = 'pot, vase, potted plant, bonsai, platform, island, floating island, diorama, soil, base, ground, humans, 1girl, 1boy, character, people, animal, text, watermark, signature, frame, border, scenery, landscape, ground, horizon, sky, multiple views, ' + 'lowres, worst quality, low quality, blurry'


def paint(ids):
    os.makedirs(ART, exist_ok=True)
    todo = [(k, n) for k in ids for n in range(PROPS[k][1]) if not os.path.exists(os.path.join(ART, f'{k}_{n}.png'))]
    P, t0 = None, time.time()
    for i, (k, n) in enumerate(todo):
        P = P or ai_art.pipe(False)
        what, _, bg = PROPS[k]
        pr = f'no humans, game asset, {what}, solo object, isolated, centered, from above, three-quarter view, {bg} background, simple background, painterly, detailed, masterpiece, high score'
        img = ai_art.paint(P, pr, 1024, 1024, 11 + n * 7, False, NEG + ', ')
        img.save(os.path.join(ART, f'{k}_{n}.png'))
        print(f'prop {i + 1}/{len(todo)} {k}_{n} {time.time() - t0:.0f}s', flush=True)


def cut(src):
    """The object off its flat background: every piece of a fair size (a tree's leaves and trunk can part), soft edges."""
    img = Image.open(src).convert('RGB')
    a = np.asarray(img.resize((img.width // 4, img.height // 4), Image.BOX)).astype(np.int16)
    bg = C.flood_bg(a, 40)
    found, label = C.figures(~bg)
    if not found:
        return None
    big = max((label == f[2]).sum() for f in found)
    m = np.zeros(bg.shape, bool)
    for f in found:
        if (label == f[2]).sum() >= big * 0.08:
            m |= label == f[2]
    m = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    mask = Image.fromarray((m * 255).astype(np.uint8)).resize(img.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.5))
    box = mask.point(lambda v: 255 if v > 128 else 0).getbbox()
    # cut off by the frame (more than a sliver of the border is the thing): left out (each thing is painted a few times)
    if np.concatenate([m[0], m[-1], m[:, 0], m[:, -1]]).mean() > 0.15:
        print('cut off by the frame, left out:', os.path.basename(src)); return None
    col, mask = img.crop(box), mask.crop(box)
    s = 160 / max(col.width, col.height)
    w, h = max(1, round(col.width * s)), max(1, round(col.height * s))
    out = col.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 50, 2)).convert('RGBA')
    out.putalpha(mask.resize((w, h), Image.LANCZOS))
    return out


def main():
    sel = sys.argv[1] if len(sys.argv) > 1 else 'all'
    ids = list(PROPS) if sel == 'all' else sel.split(',')
    if 'cut' not in sys.argv[2:]:
        paint(ids)
    os.makedirs(OUT, exist_ok=True)
    # paintings that came out wrong (a tree in a pot, a crater for a ruined house...)
    badf = os.path.join(ROOT, 'tools', 'ai_props_bad.txt')
    bad = set(open(badf, encoding='utf-8').read().split()) if os.path.exists(badf) else set()
    for f in sorted(os.listdir(ART)):
        if f.endswith('.png') and f.rsplit('_', 1)[0] in ids:
            im = cut(os.path.join(ART, f)) if f[:-4] not in bad else None
            if im is not None:
                im.save(os.path.join(OUT, f))
                continue
            if os.path.exists(os.path.join(OUT, f)):
                os.remove(os.path.join(OUT, f))


if __name__ == '__main__':
    main()
