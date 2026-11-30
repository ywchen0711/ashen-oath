"""The figure off its flat background, for the map sprites, the battle figures and the key poses.

Like LongmenTactics/tools/ai_chibi.cut (flood in from the border over the background colour, keep the biggest piece,
drop pockets of background between the legs or under an arm), but the background is told apart from the figure by
which way its colour leans as well as by how near it is: the pink background behind people in green is close to
skin in plain distance, yet pink leans blue (blue above green) while skin leans yellow (green above blue). Counting
that lean three times over keeps faces from being cut away as background.
"""
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
import sys
sys.path.insert(0, 'C:/LongmenTactics/tools')
import ai_cut as C


def dist(a, ref):
    """How far each pixel's colour is from the background's: plain distance plus three times the difference in lean."""
    lean = (a[..., 1] - a[..., 2]) - (ref[1] - ref[2])
    return np.abs(a - ref).sum(axis=2) + 3 * np.abs(lean)


def flood(a, tol):
    h, w, _ = a.shape
    ref = np.median(np.array([a[0, 0], a[0, w - 1], a[h - 1, 0], a[h - 1, w - 1]]), axis=0)
    near = dist(a, ref) <= tol
    bg = np.zeros((h, w), bool)
    q = deque([(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)])
    while q:
        y, x = q.popleft()
        if bg[y, x] or not near[y, x]:
            continue
        bg[y, x] = True
        if y > 0: q.append((y - 1, x))
        if y < h - 1: q.append((y + 1, x))
        if x > 0: q.append((y, x - 1))
        if x < w - 1: q.append((y, x + 1))
    return bg, ref


def mask(img, keep=None, tol=22, exact=12):
    """The figure's mask at a quarter of the size. keep: also keep pieces at least this share of the biggest (weapons).
    tol: how far from the background colour still counts as background (repainted poses come back less flat).
    exact: how close to it a pocket high up must be to go (a bow held up: the background between bow and string)."""
    a = np.asarray(img.resize((img.width // 4, img.height // 4), Image.BOX)).astype(np.int16)
    # (the painted backgrounds are flat: 99 in 100 border pixels lie within 14 of their colour)
    bg, ref = flood(a, tol)
    found, label = C.figures(~bg)
    if not found:
        return None
    sizes = {f[2]: (label == f[2]).sum() for f in found}
    big = max(sizes.values())
    m = np.zeros(bg.shape, bool)
    for k, n in sizes.items():
        if n == big or (keep and n >= big * keep):
            m |= label == k
    # background showing between the legs or under an arm; never in the top three tenths of the figure, where an
    # enclosed patch near the background colour is a pale face inside a hood or hair, not background
    ys = np.where(m.any(axis=1))[0]; head = ys[0] + (ys[-1] - ys[0]) * 0.3
    dd = dist(a, ref)
    near = (dd <= 30) & m
    hf, hl = C.figures(near)
    for _, _, k in hf:
        pocket = hl == k
        # (up there, only a pocket that is the background colour almost exactly: a gap between a bow and an arm)
        if pocket.sum() >= 12 and (np.where(pocket)[0].mean() > head or dd[pocket].mean() <= exact):
            m &= ~pocket
    # a pixel off the edge, where the background bleeds into the outline
    return m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)


def soft(img, m):
    return Image.fromarray((m * 255).astype(np.uint8)).resize(img.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.5))


def cut(img, H, MAXW, tol=22, exact=12):
    """Cropped to the figure and shrunk to fit H tall and MAXW wide (map sprites, battle figures). tol: as in mask (a
    background that brightens into a glow round the figure needs more)."""
    img = img.convert('RGB')
    m = mask(img, tol=tol, exact=exact)
    if m is None:
        return None
    sm = soft(img, m)
    box = sm.point(lambda v: 255 if v > 128 else 0).getbbox()
    col, sm = img.crop(box), sm.crop(box)
    s = min(H / col.height, MAXW / col.width)
    w, h = max(1, round(col.width * s)), max(1, round(col.height * s))
    out = col.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 60, 2)).convert('RGBA')
    out.putalpha(sm.resize((w, h), Image.LANCZOS))
    return out


def spill(img, m):
    """Background colour bled into a repainted figure: people in green are painted on pink, so on a green background
    any strongly green pixel is the background's (and on pink, any strongly magenta one)."""
    a = np.asarray(img).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    corner = np.median(np.array([a[0, 0], a[0, -1], a[-1, 0], a[-1, -1]]), axis=0)
    if corner[1] > corner[0] and corner[1] > corner[2]:
        bad = (g > r + 22) & (g > b + 12)
    else:
        bad = (r > g + 22) & (b > g + 8)
    grown = np.asarray(Image.fromarray((bad * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    return m & ~grown


def cut_frame(img, scale):
    """The whole frame at a fixed scale, weapon pieces kept (the key poses, which must line up with each other)."""
    img = img.convert('RGB')
    m = mask(img, keep=0.03, tol=48)
    if m is None:
        return None
    m = spill(img, np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize(img.size, Image.NEAREST)) > 0)
    # nothing at the very edge of the frame (stray lines where the painting met the border)
    e = 6
    m[:e, :] = m[-e:, :] = False
    m[:, :e] = m[:, -e:] = False
    sm = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
    size = (round(img.width * scale), round(img.height * scale))
    out = img.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 60, 2)).convert('RGBA')
    out.putalpha(sm.resize(size, Image.LANCZOS))
    return out


# paintings that came out facing right although asked to face left (so the usual flip would turn them away from the
# enemy): one id a line in tools/ai_painted_right.txt, under [fight] (battle figures) or [side] (map sprites' side view)
def painted_right(part):
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ai_painted_right.txt')
    if not os.path.exists(f):
        return set()
    out, cur = {}, None
    for ln in open(f, encoding='utf-8').read().splitlines():
        ln = ln.split('#')[0].strip()
        if ln.startswith('['):
            cur = ln.strip('[]')
        elif ln and cur:
            out.setdefault(cur, set()).add(ln)
    return out.get(part, set())
