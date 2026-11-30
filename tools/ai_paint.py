"""Paints Ashen Oath's people with the local Animagine XL pipeline of Longmen Tactics (C:/LongmenTactics/tools:
ai_art.py for the model, ai_chibi.py for the map-sprite views and cut, ai_cut.py for the portrait cut), from the tags
in art/cast.json (node tools/ai_cast.mjs).

    C:/sdenv/Scripts/python tools/ai_paint.py [portrait|chibi|both] [ids] [seed]
        art/ai/<id>_portrait.png            the portrait painting (896 x 1152)
        art/cut/<id>_portrait.webp          cut out (384 x 384)
        art/chibi/<id>_{front,side,back}.png  the map-sprite paintings (832 x 1216; side looks left)
        art/cut/<id>_c{front,side,back}.png   cut to sprite size (side views stored facing right)

A seed other than 11 writes <id>_portrait_<seed>.png / <id>_<view>_<seed>.png beside them (for redraws to choose from).
Work already on disk is skipped, so a run can be stopped and resumed.
"""
import json, os, sys, time
sys.path.insert(0, 'C:/LongmenTactics/tools')
import ai_art, ai_chibi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ai_keycut
from ai_cut import portrait as cut_portrait
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')
# side views that came out looking right (checked by eye at full size): left unflipped
PAINTED_RIGHT = ai_keycut.painted_right('side')
# sprites as tall as ai_chibi.H whatever their width (a spear, wings or a mount held out sideways): the cells are 150 wide
MAXW = 150


def who(c, chibi):
    face = c.get('face', '')
    neg = ai_art.PLAIN_NEG if face.startswith('!') else ''
    face = face.lstrip('!')
    t = c['ctags'] if chibi else c['ptags']
    return t + (', ' + face if face else ''), t, neg


def portrait_prompt(c):
    w, _, neg = who(c, False)
    return f'{w}, solo, upper body, looking at viewer, white background, {ai_art.QUALITY}', neg


def chibi_prompt(c, view):
    w, plain, neg = who(c, True)
    bg = 'pink' if any(k in c['ctags'] for k in ('green', 'olive', 'teal')) else 'green'
    n = 'shadow, ' + neg + ('looking at viewer, face, eyes, ' if view == 'back' else '')
    return f'chibi, full body, {ai_chibi.VIEWS[view]}, {bg} background, simple background, {plain if view == "back" else w}, solo, masterpiece', n


def name(k, kind, seed):
    return f'{k}_{kind}.png' if seed == 11 else f'{k}_{kind}_{seed}.png'


def cut_chibi(k, seed=11):
    for v in ai_chibi.VIEWS:
        src = os.path.join(ART, 'chibi', name(k, v, seed))
        if not os.path.exists(src):
            continue
        try:
            # (ai_keycut: the pink background behind people in green is told apart from skin)
            im = ai_keycut.cut(Image.open(src), ai_chibi.H, MAXW)
            # a pale grey-green background close to the figure's colours swallows it all: cut tighter
            if im and not im.getchannel('A').getbbox():
                im = ai_keycut.cut(Image.open(src), ai_chibi.H, MAXW, 12)
        except OSError:
            os.remove(src)
            continue
        if im and v == 'side' and k not in PAINTED_RIGHT:
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if im:
            im.save(os.path.join(ART, 'cut', f'{k}_c{v}.png' if seed == 11 else f'{k}_c{v}_{seed}.png'))


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else 'both'
    cast = json.load(open(os.path.join(ART, 'cast.json'), encoding='utf-8'))
    if len(sys.argv) > 2 and sys.argv[2] != 'all':
        cast = {k: v for k, v in cast.items() if k in sys.argv[2].split(',')}
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 11
    for d in ('ai', 'cut', 'chibi'):
        os.makedirs(os.path.join(ART, d), exist_ok=True)
    t0 = time.time()
    P = None
    if what in ('portrait', 'both'):
        todo = [k for k in cast if not os.path.exists(os.path.join(ART, 'ai', name(k, 'portrait', seed)))]
        for i, k in enumerate(todo):
            P = P or ai_art.pipe(False)
            pr, neg = portrait_prompt(cast[k])
            img = ai_art.paint(P, pr, 896, 1152, seed, False, neg)
            img.save(os.path.join(ART, 'ai', name(k, 'portrait', seed)))
            cut_portrait(img).save(os.path.join(ART, 'cut', f'{k}_portrait.webp' if seed == 11 else f'{k}_portrait_{seed}.webp'), quality=88)
            print(f'portrait {i + 1}/{len(todo)} {k} {time.time() - t0:.0f}s', flush=True)
    if what in ('chibi', 'both'):
        todo = [(k, v) for k in cast for v in ai_chibi.VIEWS if not os.path.exists(os.path.join(ART, 'chibi', name(k, v, seed)))]
        for i, (k, v) in enumerate(todo):
            P = P or ai_art.pipe(False)
            pr, n = chibi_prompt(cast[k], v)
            ai_art.paint(P, pr, 832, 1216, seed, False, n).save(os.path.join(ART, 'chibi', name(k, v, seed)))
            print(f'chibi {i + 1}/{len(todo)} {k} {v} {time.time() - t0:.0f}s', flush=True)
            if v == 'back':
                cut_chibi(k, seed)
        for k in cast:
            cut_chibi(k, seed)


if __name__ == '__main__':
    main()
