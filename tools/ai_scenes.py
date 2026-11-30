"""Paints the backdrops (story scenes and battle arenas) and the battle figures with the same local Animagine XL
pipeline as tools/ai_paint.py.

    C:/sdenv/Scripts/python tools/ai_scenes.py bg [ids|all]      -> art/bg/<id>.png (1344 x 768), assets/ai/bg/<id>.webp (960 x 540)
    C:/sdenv/Scripts/python tools/ai_scenes.py fight [ids|all]   -> art/fight/<id>.png, assets/ai/fight/<id>.webp
        a figure seen from the side in a fighting stance, full body (not chibi), cut from its flat background and stored
        facing right, its feet at the bottom of the picture; riders are painted wide

Work already on disk is skipped.
"""
import json, os, sys, time
sys.path.insert(0, 'C:/LongmenTactics/tools')
import ai_art, ai_chibi
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ai_paint import who
import ai_keycut

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')
OUT = os.path.join(ROOT, 'assets', 'ai')
# the scenes of js/bgs.js, as painting prompts (subject first)
BG = {
    'forest': 'deep forest, tall old trees, sunbeams through leaves, mossy path',
    'hills': 'rolling green hills, open grassland, blue sky, white clouds, distant mountains',
    'inn': 'medieval tavern interior, wooden tables, fireplace, warm candlelight, barrels',
    'village': 'medieval village, thatched cottages, flower gardens, dirt road, peaceful afternoon',
    'abbey': 'old stone abbey, cloister garden, gothic arches, quiet morning light',
    'town': 'medieval town street, stone houses, market stalls, cobblestone road',
    'fort': 'stone fortress walls, battlements, castle gate, banners, cloudy sky',
    'river': 'wide river, grassy riverbank, reeds, willow trees, soft light',
    'bridge': 'old stone bridge over a river, arches, mist, morning',
    'border': 'border outpost, wooden palisade, watchtower, mountain road, cold wind',
    'harbor': 'medieval harbor, sailing ships, wooden docks, seagulls, bright sea',
    'cliff': 'high sea cliff, grass on top, ocean below, dramatic sky',
    'mansion': 'luxurious mansion hall, chandelier, red carpet, marble pillars',
    'bamboo': 'bamboo forest, tall green bamboo, misty path, eastern style',
    'council': 'council chamber, long table, tall windows, tapestries, stone hall',
    'marsh': 'misty marsh, dead trees, murky water, fog, gloomy',
    'prison': 'dark dungeon prison, stone cells, iron bars, torchlight',
    'sea': 'open sea, waves, ship deck view, blue sky, horizon',
    'snow': 'snowy plain, snow-covered pine trees, falling snow, grey sky',
    'camp': 'army camp at dusk, tents, campfire, banners, mountains',
    'pass': 'rocky mountain pass, narrow road, cliffs, dust, dry land',
    'tomb': 'ancient tomb interior, stone sarcophagus, carvings, dim torchlight',
    'home': 'humble cottage interior, wooden furniture, hearth, small window',
    'barricade': 'city street barricade, overturned carts, crates, smoke, night',
    'theater': 'old theater stage, red curtains, footlights, empty seats',
    'court': 'royal courtroom, judge bench, high windows, stone columns',
    'palace': 'royal palace throne room, golden throne, red carpet, tall pillars',
    'cathedral': 'grand cathedral interior, stained glass windows, rays of light, nave',
    'ember': 'burning city at night, embers in the air, fire, smoke, ruins',
    'dawn': 'dawn over a hill, golden sunrise, clouds, wide sky, field of grass',
    'tent': 'commander tent interior, map table, candles, banners, canvas walls',
    'shape': 'night sky, stars, dark hills',
}
BG_NEG = 'humans, people, 1girl, 1boy, character, text, watermark, signature, lowres, worst quality, low quality, blurry, frame'


def paint_bgs(ids):
    os.makedirs(os.path.join(ART, 'bg'), exist_ok=True); os.makedirs(os.path.join(OUT, 'bg'), exist_ok=True)
    todo = [k for k in ids if not os.path.exists(os.path.join(ART, 'bg', f'{k}.png'))]
    P, t0 = None, time.time()
    for i, k in enumerate(todo):
        P = P or ai_art.pipe(False)
        import torch
        g = torch.Generator('cuda').manual_seed(11)
        img = P(prompt=f'no humans, scenery, {BG[k]}, medieval fantasy, painterly, detailed background, masterpiece, high score', negative_prompt=BG_NEG,
                width=1344, height=768, num_inference_steps=28, guidance_scale=5.5, generator=g).images[0]
        img.save(os.path.join(ART, 'bg', f'{k}.png'))
        print(f'bg {i + 1}/{len(todo)} {k} {time.time() - t0:.0f}s', flush=True)
    for k in ids:
        src = os.path.join(ART, 'bg', f'{k}.png')
        if os.path.exists(src):
            Image.open(src).convert('RGB').resize((960, 540), Image.LANCZOS).save(os.path.join(OUT, 'bg', f'{k}.webp'), quality=82, method=6)


# what makes a face itself, which a small full-body painting tends to lose (and drift to a pretty young face)
import re
MARK = re.compile(r'beard|stubble|mustache|eyepatch|dark skin|old man|old woman|elderly|middle-aged|muscular|scar|bald|wrinkle|mask')


def core(c):
    """The person's tags reordered: who they are (gender, age) and what marks them out first, then the rest; and for
    the men with a beard or some years, words that keep them from turning into pretty boys."""
    w, _, neg = who(c, True)
    tags = w.split(', '); head, rest = tags[:2], tags[2:]
    marks = [t for t in rest if MARK.search(t)]
    rest = [t for t in rest if t not in marks]
    male = tags[0] == '1boy'
    if male and any(re.search(r'beard|middle-aged|old|muscular|bald', t) for t in marks):
        head = [head[0], 'man' if 'young' in head[1] else head[1], 'mature male', 'manly']; neg = 'bishounen, feminine, androgynous, 1girl, ' + neg
    elif male:
        neg = 'feminine, 1girl, ' + neg
    return ', '.join(head + marks + rest), neg


# how a weapon is held so that it points at the enemy (the figure faces left; it is flipped to face right in the game)
USE = {
    'holding book': 'holding an open book in front of the body, other hand thrust forward casting a spell, magic glowing at the fingertips',
    'holding staff': 'holding a staff out in front with both hands, staff head pointing forward, casting light',
    'holding bow': 'drawing a bow, bow arm stretched forward, arrow aimed forward',
    'holding fan': 'holding a folding fan out in front, sweeping it forward, casting wind',
}


def paint_fights(cast):
    os.makedirs(os.path.join(ART, 'fight'), exist_ok=True); os.makedirs(os.path.join(OUT, 'fight'), exist_ok=True)
    todo = [k for k in cast if not os.path.exists(os.path.join(ART, 'fight', f'{k}.png'))]
    P, t0 = None, time.time()
    for i, k in enumerate(todo):
        P = P or ai_art.pipe(False)
        c = cast[k]; w, neg = core(c)
        ride = 'riding' in c['ctags']
        bg = 'pink' if any(x in c['ctags'] for x in ('green', 'olive', 'teal')) else 'green'
        if ride:
            # the mount goes first, or it falls past CLIP's 77 tokens and the rider stands on foot
            gear = [USE.get(t, t) if t.startswith('holding') else t for t in w.split(', ') if t.startswith(('riding', 'holding'))]
            w = ', '.join(t for t in w.split(', ') if not t.startswith(('riding', 'holding')))
            pr = f'{", ".join(gear)}, full body, from side, facing left, {bg} background, simple background, {w}, solo, masterpiece'
        else:
            # casters and archers: the book, staff or bow held out in front, the way they face (a figure holding its book
            # behind its back, or a bow pointing away, casts or shoots backwards in battle)
            act = next((v for k, v in USE.items() if k in w), 'standing, battle stance, holding weapon')
            w = ', '.join(t for t in w.split(', ') if not any(k == t for k in USE))
            pr = f'full body, from side, profile, facing left, {act}, {bg} background, simple background, {w}, solo, masterpiece, high score'
        # a lunge brings motion effects: the back leg comes out a faded afterimage, which the cut cannot keep
        img = ai_art.paint(P, pr, 1216 if ride else 832, 832 if ride else 1216, 11, False, 'chibi, shadow, afterimage, motion blur, motion lines, speed lines, transparent, fading, ' + neg)
        img.save(os.path.join(ART, 'fight', f'{k}.png'))
        print(f'fight {i + 1}/{len(todo)} {k} {time.time() - t0:.0f}s', flush=True)
    for k in cast:
        cut_fight(k, 'riding' in cast[k]['ctags'])


from ai_keycut import painted_right


# paintings whose background brightens into a glow round the figure, or (the upright repaints on a skeleton) comes
# back less flat: a looser cut, or a ring of it stays; and how near the background a pocket high up must be to go
# (the background between a bow and its string)
LOOSE = {'jiao': (70, 12), 'g_archer': (48, 30), 'g_sniper': (48, 30), 'g_shaman': (48, 12), 'g_mage': (48, 12), 'g_monk': (48, 12), 'g_druid': (48, 12), 'g_cleric': (48, 12)}


def cut_fight(k, ride):
    src = os.path.join(ART, 'fight', f'{k}.png')
    if not os.path.exists(src):
        return
    # the sprite cut (ai_keycut, which tells pink background from skin), at battle size
    im = ai_keycut.cut(Image.open(src), *((300, 420) if ride else (250, 220)), *LOOSE.get(k, (22, 12)))
    if im is None:
        print('cut failed', k); return
    (im if k in painted_right('fight') else im.transpose(Image.FLIP_LEFT_RIGHT)).save(os.path.join(OUT, 'fight', f'{k}.webp'), quality=86, method=6)


def main():
    what = sys.argv[1]
    sel = sys.argv[2] if len(sys.argv) > 2 else 'all'
    if what == 'bg':
        paint_bgs(list(BG) if sel == 'all' else sel.split(','))
    elif what == 'fight':
        cast = json.load(open(os.path.join(ART, 'cast.json'), encoding='utf-8'))
        if sel != 'all':
            cast = {k: v for k, v in cast.items() if k in sel.split(',')}
        paint_fights(cast)


if __name__ == '__main__':
    main()
