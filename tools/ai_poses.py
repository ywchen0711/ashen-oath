"""Paints each person's battle figure again in a few key poses (guard, wind-up, strike, recoil; shoot for bows, cast for
magic), so the battle screen can cut between them. The pose comes from an OpenPose skeleton drawn here (ControlNet,
xinsir/controlnet-openpose-sdxl-1.0); the look comes from the person's own battle figure (IP-Adapter Plus, from
tools/ai_scenes.py) and the same prompt. Every frame is cut at one fixed scale with the feet in one place, so the
figure does not jump when the screen cuts from one pose to the next.

    C:/sdenv/Scripts/python tools/ai_poses.py [ids|all] [poses] [cut]
        art/poses/<id>_<pose>.png            the paintings (832 x 1216, facing left)
        assets/ai/pose/<id>_<pose>.webp      cut, facing right, 208 x 304, feet at (104, 282)
        art/poses/skel_<pose>.png            the skeletons, to look at

Needs art/fight/<id>.png. Work already on disk is skipped; 'cut' only cuts again.
"""
import json, os, sys, time
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, 'C:/LongmenTactics/tools')
import ai_cut as C
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art', 'poses')
OUT = os.path.join(ROOT, 'assets', 'ai', 'pose')
MODELS = 'C:/sdmodels'
W, H, SCALE = 832, 1216, 0.25
# the eighteen OpenPose points (nose, neck, right shoulder/elbow/wrist, left shoulder/elbow/wrist, right hip/knee/ankle,
# left hip/knee/ankle, right eye, left eye, right ear, left ear), seen from the side facing left: the near side is the
# left, and only the left eye and ear show. None: hidden
POSES = {
    'guard': [(380, 190), (420, 290), (440, 295), (380, 430), (310, 480), (420, 300), (360, 420), (300, 470), (445, 600), (500, 820), (560, 1080), (430, 600), (370, 800), (330, 1080), None, (385, 170), None, (430, 175)],
    'wind': [(420, 210), (450, 310), (465, 315), (530, 240), (570, 150), (450, 320), (520, 230), (560, 140), (462, 620), (520, 830), (590, 1080), (450, 620), (380, 820), (330, 1080), None, (425, 190), None, (470, 195)],
    'strike': [(300, 300), (350, 380), (365, 385), (270, 480), (180, 550), (350, 390), (260, 470), (170, 540), (445, 640), (560, 860), (680, 1080), (430, 640), (290, 830), (260, 1080), None, (300, 280), None, (345, 285)],
    'hit': [(470, 230), (480, 330), (495, 335), (420, 400), (360, 360), (480, 340), (400, 380), (340, 330), (492, 630), (560, 840), (600, 1080), (480, 630), (430, 830), (400, 1080), None, (465, 210), None, (505, 225)],
    'shoot': [(400, 190), (430, 290), (445, 300), (500, 300), (420, 250), (420, 300), (330, 300), (240, 300), (452, 600), (500, 830), (540, 1080), (440, 600), (390, 820), (360, 1080), None, (400, 170), None, (440, 175)],
    'cast': [(390, 190), (425, 290), (445, 295), (450, 450), (420, 560), (420, 300), (350, 250), (290, 170), (450, 600), (500, 820), (550, 1080), (435, 600), (380, 810), (345, 1080), None, (395, 170), None, (435, 175)],
}
# what each pose is called in the prompt
WORDS = {'guard': 'fighting stance, holding weapon ready', 'wind': 'raising weapon overhead, about to strike', 'strike': 'lunging forward, attacking, swinging weapon',
         'hit': 'recoiling, hurt, knocked back, pained expression', 'shoot': 'drawing a bow, aiming an arrow', 'cast': 'casting a spell, glowing magic in hand'}
LIMBS = [(1, 2), (1, 5), (2, 3), (3, 4), (5, 6), (6, 7), (1, 8), (8, 9), (9, 10), (1, 11), (11, 12), (12, 13), (1, 0), (0, 14), (14, 16), (0, 15), (15, 17)]
COLORS = [(255, 0, 0), (255, 85, 0), (255, 170, 0), (255, 255, 0), (170, 255, 0), (85, 255, 0), (0, 255, 0), (0, 255, 85), (0, 255, 170), (0, 255, 255),
          (0, 170, 255), (0, 85, 255), (0, 0, 255), (85, 0, 255), (170, 0, 255), (255, 0, 255), (255, 0, 170), (255, 0, 85)]


def skeleton(pose):
    """The pose as ControlNet's OpenPose picture: coloured limbs (as the OpenPose drawing makes them) and joints on black."""
    pts = POSES[pose]
    base = Image.new('RGB', (W, H)); g = ImageDraw.Draw(base, 'RGBA')
    for i, (a, b) in enumerate(LIMBS):
        if pts[a] is None or pts[b] is None:
            continue
        (x0, y0), (x1, y1) = pts[a], pts[b]
        c = tuple(int(v * 0.6) for v in COLORS[i])
        # a limb is a long ellipse; drawn as a thick line with round ends
        g.line([(x0, y0), (x1, y1)], fill=c, width=14)
        for x, y in ((x0, y0), (x1, y1)):
            g.ellipse([x - 7, y - 7, x + 7, y + 7], fill=c)
    for i, p in enumerate(pts):
        if p is not None:
            g.ellipse([p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9], fill=COLORS[i])
    return base


def poses_for(c):
    look = c['ctags']
    # riders are painted wide on their mounts; the skeletons are for people on foot (riders get the bent figure)
    if 'riding' in look:
        return []
    if 'bow' in look:
        return ['guard', 'shoot', 'hit']
    if any(k in look for k in ('tome', 'staff', 'book')):
        return ['guard', 'cast', 'hit']
    return ['guard', 'wind', 'strike', 'hit']


# IMG2IMG (the default): start from the person's own battle figure and let the skeleton bend it (keeps the colours,
# needs no IP-Adapter, several times faster on an 8 GB card); IPA=1: paint fresh with IP-Adapter for the look
IPA = os.environ.get('IPA') == '1'


def pipe():
    import torch
    from diffusers import StableDiffusionXLControlNetPipeline, StableDiffusionXLControlNetImg2ImgPipeline, ControlNetModel, AutoencoderKL, EulerAncestralDiscreteScheduler
    cn = ControlNetModel.from_pretrained(f'{MODELS}/cn-openpose', torch_dtype=torch.float16)
    vae = AutoencoderKL.from_single_file(f'{MODELS}/sdxl-vae-fp16-fix.safetensors', torch_dtype=torch.float16)
    kind = StableDiffusionXLControlNetPipeline if IPA else StableDiffusionXLControlNetImg2ImgPipeline
    p = kind.from_single_file(f'{MODELS}/animagine-xl-4.0-opt.safetensors', controlnet=cn, vae=vae, torch_dtype=torch.float16, use_safetensors=True)
    p.scheduler = EulerAncestralDiscreteScheduler.from_config(p.scheduler.config)
    if IPA:
        p.load_ip_adapter(f'{MODELS}/ipadapter', subfolder='', weight_name='ip-adapter-plus_sdxl_vit-h.safetensors', image_encoder_folder='image_encoder')
    p.enable_model_cpu_offload()
    p.vae.enable_slicing()
    return p


def paint(cast, ids, only):
    import torch, ai_art
    from ai_paint import who
    os.makedirs(ART, exist_ok=True)
    for k in POSES:
        skeleton(k).save(os.path.join(ART, f'skel_{k}.png'))
    todo = [(k, ps) for k in ids for ps in poses_for(cast[k]) if (not only or ps in only) and not os.path.exists(os.path.join(ART, f'{k}_{ps}.png'))
            and os.path.exists(os.path.join(ROOT, 'art', 'fight', f'{k}.png'))]
    if not todo:
        return
    P, t0 = pipe(), time.time()
    if IPA:
        P.set_ip_adapter_scale(float(os.environ.get('IPS', 0.6)))
    for i, (k, ps) in enumerate(todo):
        c = cast[k]; w, _, neg = who(c, True)
        bg = 'pink' if any(x in c['ctags'] for x in ('green', 'olive', 'teal')) else 'green'
        pr = f'from side, profile, facing left, {WORDS[ps]}, full body, {bg} background, simple background, {w}, solo, masterpiece, high score'
        ref = Image.open(os.path.join(ROOT, 'art', 'fight', f'{k}.png')).convert('RGB').resize((W, H), Image.LANCZOS)
        g = torch.Generator('cuda').manual_seed(11)
        n = 'from behind, back, back view, chibi, shadow, afterimage, motion blur, motion lines, speed lines, transparent, ' + neg + ai_art.NEG
        cns = float(os.environ.get('CNS', 1.25))
        if IPA:
            img = P(prompt=pr, negative_prompt=n, image=skeleton(ps), ip_adapter_image=ref, controlnet_conditioning_scale=cns, width=W, height=H, num_inference_steps=28, guidance_scale=5.5, generator=g).images[0]
        else:
            img = P(prompt=pr, negative_prompt=n, image=ref, control_image=skeleton(ps), strength=float(os.environ.get('STR', 0.95)), controlnet_conditioning_scale=cns, num_inference_steps=30, guidance_scale=5.5, generator=g).images[0]
        img.save(os.path.join(ART, f'{k}_{ps}.png'))
        print(f'pose {i + 1}/{len(todo)} {k} {ps} {time.time() - t0:.0f}s', flush=True)


def cut(src, dst):
    """The figure off its flat background (weapon pieces kept), at one fixed scale on the whole frame, facing right."""
    img = Image.open(src).convert('RGB')
    a = np.asarray(img.resize((img.width // 4, img.height // 4), Image.BOX)).astype(np.int16)
    bg = C.flood_bg(a, 40)
    found, label = C.figures(~bg)
    if not found:
        return False
    big = max((label == f[2]).sum() for f in found)
    m = np.zeros(bg.shape, bool)
    for f in found:
        if (label == f[2]).sum() >= big * 0.03:
            m |= label == f[2]
    ref = np.median(np.array([a[0, 0], a[0, -1], a[-1, 0], a[-1, -1]]), axis=0)
    near = (np.abs(a - ref).sum(axis=2) <= 30) & m
    hf, hl = C.figures(near)
    for _, _, k in hf:
        if (hl == k).sum() >= 12:
            m &= hl != k
    m = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    mask = Image.fromarray((m * 255).astype(np.uint8)).resize(img.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.5))
    size = (round(W * SCALE), round(H * SCALE))
    out = img.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 60, 2)).convert('RGBA')
    out.putalpha(mask.resize(size, Image.LANCZOS))
    out.transpose(Image.FLIP_LEFT_RIGHT).save(dst, quality=86, method=6)
    return True


def main():
    cast = json.load(open(os.path.join(ROOT, 'art', 'cast.json'), encoding='utf-8'))
    sel = sys.argv[1] if len(sys.argv) > 1 else 'all'
    ids = [k for k in cast if sel == 'all' or k in sel.split(',')]
    only = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] not in ('all', 'cut') else None
    if 'cut' not in sys.argv[2:]:
        paint(cast, ids, only)
    os.makedirs(OUT, exist_ok=True)
    for k in ids:
        for ps in poses_for(cast[k]):
            src = os.path.join(ART, f'{k}_{ps}.png')
            if os.path.exists(src) and not cut(src, os.path.join(OUT, f'{k}_{ps}.webp')):
                print('cut failed', k, ps)


if __name__ == '__main__':
    main()
