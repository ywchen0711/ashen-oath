"""Paints each named person's portrait again with four expressions (smile, angry, sad, surprise), lightly, over their
own portrait (img2img), so the face stays theirs. The script's twelve expressions map onto these (js/aiart.js).

    C:/sdenv/Scripts/python tools/ai_faces.py [ids|all] [strength]
        art/faces/<id>_<expr>.png    the paintings
        art/cut/<id>_<expr>.webp     cut like the portraits

Needs art/ai/<id>_portrait.png (tools/ai_paint.py). Work already on disk is skipped.
"""
import json, os, sys, time, torch
sys.path.insert(0, 'C:/LongmenTactics/tools')
import ai_art
from ai_cut import flood_bg
import numpy as np
from diffusers import StableDiffusionXLImg2ImgPipeline, AutoencoderKL, EulerAncestralDiscreteScheduler
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ai_paint import portrait_prompt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')
# women keep a small closed mouth (the user found open-mouthed girls ugly)
EXPR = {
    'smile': ('smile', 'smile, closed mouth'),
    'angry': ('angry, frown, clenched teeth', 'angry, frown, closed mouth'),
    'sad': ('sad, frown, teary eyes', 'sad, teary eyes, closed mouth'),
    'surprise': ('surprised, wide-eyed, open mouth', 'surprised, wide-eyed, closed mouth'),
}

MOOD = {'grin', 'smile', 'smirk', 'closed mouth', 'open mouth', 'frown', 'serious', 'expressionless', 'light smile', 'gentle smile', 'scowl'}


def pipe():
    vae = AutoencoderKL.from_single_file(f'{ai_art.MODELS}/sdxl-vae-fp16-fix.safetensors', torch_dtype=torch.float16)
    p = StableDiffusionXLImg2ImgPipeline.from_single_file(f'{ai_art.MODELS}/animagine-xl-4.0-opt.safetensors', vae=vae, torch_dtype=torch.float16, use_safetensors=True)
    p.scheduler = EulerAncestralDiscreteScheduler.from_config(p.scheduler.config)
    p.enable_model_cpu_offload()
    p.vae.enable_slicing()
    return p


def cut(k, e, base, img):
    # img2img muddies the background, so the cut keys on the portrait's own background (the figure hardly moves)
    a, bg = np.asarray(img.convert('RGB')).astype(np.int16), flood_bg(np.asarray(base).astype(np.int16), 22)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    edge = ~bg & (np.roll(bg, 1, 0) | np.roll(bg, -1, 0) | np.roll(bg, 1, 1) | np.roll(bg, -1, 1))
    alpha[edge] = np.clip((765 - a.sum(axis=2))[edge] / 120 * 255, 60, 255).astype(np.uint8)
    im = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
    if im.height > im.width:
        top = min(im.height - im.width, int(im.height * 0.02))
        im = im.crop((0, top, im.width, top + im.width))
    im.resize((384, 384), Image.LANCZOS).save(os.path.join(ART, 'cut', f'{k}_{e}.webp'), quality=88)


def main():
    cast = json.load(open(os.path.join(ART, 'cast.json'), encoding='utf-8'))
    ids = [k for k in cast if not k.startswith('g_')]
    if len(sys.argv) > 1 and sys.argv[1] != 'all':
        ids = [k for k in ids if k in sys.argv[1].split(',')]
    strength = float(sys.argv[2]) if len(sys.argv) > 2 else 0.62
    os.makedirs(os.path.join(ART, 'faces'), exist_ok=True)
    if os.environ.get('RECUT'):
        for k in ids:
            for e in EXPR:
                f = os.path.join(ART, 'faces', f'{k}_{e}.png')
                if os.path.exists(f):
                    cut(k, e, Image.open(os.path.join(ART, 'ai', f'{k}_portrait.png')).convert('RGB'), Image.open(f).convert('RGB'))
        return
    todo = [(k, e) for k in ids for e in EXPR if os.path.exists(os.path.join(ART, 'ai', f'{k}_portrait.png')) and not os.path.exists(os.path.join(ART, 'faces', f'{k}_{e}.png'))]
    if not todo:
        return
    P, t0 = pipe(), time.time()
    for i, (k, e) in enumerate(todo):
        base = Image.open(os.path.join(ART, 'ai', f'{k}_portrait.png')).convert('RGB')
        pr, neg = portrait_prompt(cast[k])
        # the portrait's own expression words would pull the face back
        pr = ', '.join(t for t in pr.split(', ') if t not in MOOD)
        female = cast[k]['ptags'].startswith('1girl')
        tag = EXPR[e][1 if female else 0]
        # the expression goes first: CLIP keeps the first 77 tokens
        g = torch.Generator('cuda').manual_seed(11)
        img = P(prompt=f'{tag}, {pr}', negative_prompt=neg + ai_art.NEG, image=base, strength=strength, num_inference_steps=30, guidance_scale=5.5, generator=g).images[0]
        img.save(os.path.join(ART, 'faces', f'{k}_{e}.png'))
        cut(k, e, base, img)
        print(f'face {i + 1}/{len(todo)} {k} {e} {time.time() - t0:.0f}s', flush=True)


if __name__ == '__main__':
    main()
