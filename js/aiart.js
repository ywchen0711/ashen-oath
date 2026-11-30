// The AI-painted art (tools/ai_paint.py, packed by tools/ai_pack.py): a portrait per person, and a map sprite seen
// from the front, the side and behind. The rank and file use the plain soldier of their class (g_<look>). Anyone
// not painted, or the drawn style chosen in the options, falls back to the art drawn in code.
import { AI, AI_BG, AI_FIGHT, AI_V, AI_PROPS, AI_POSES } from './ai_art.js?v=5';
import { paintMap } from './tiles.js';
import { CAST } from './data/cast.js';
import { CLASSES } from './data/classes.js';

const PS = 256, CW = 80, CH = 90;
let PORT = null, CHIBI = null, PROPS = null, ON = true;
const BGI = new Map(), FIG = new Map(), PF = new Map();
export const aiArt = {
  get on() { return ON && !!PORT; },
  set on(v) { ON = v; },
  // fetch the two atlases; resolves either way (no art: the drawn style stays)
  load() {
    const get = (f) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = `assets/ai/${f}?v=${AI_V || 1}`; });
    // the backdrops and battle figures come in behind (drawn art until each arrives)
    for (const k of AI_BG || []) get(`bg/${k}.webp`).then((i) => { if (i) BGI.set(k, i); });
    for (const k of AI_FIGHT || []) get(`fight/${k}.webp`).then((i) => { if (i) FIG.set(k, i); });
    for (const k of AI_POSES || []) get(`pose/${k}.webp`).then((i) => { if (i) { PF.set(k, i); FC.clear(); } });
    return Promise.all([get('portraits.webp'), get('chibi.png'), AI_PROPS ? get('props.png') : null]).then(([a, b, c]) => { PORT = a; CHIBI = b; PROPS = c; });
  },
};
// whose painting a face is: named people by their portrait parameters, everyone else by the tag faces.js gives them
const ID = new Map(Object.entries(CAST).filter(([, c]) => c.p).map(([id, c]) => [c.p, id]));
const faceKey = (p) => { const k = ID.get(p) || p._ai; return k && AI[k] && AI[k].p ? k : null; };
// expressions in the script, by the painted face that is closest
const EXPR = { smile: 'smile', grin: 'smile', shy: 'smile', angry: 'angry', det: 'angry', cold: 'angry', sad: 'sad', pain: 'sad', cry: 'sad', closed: 'sad', surprise: 'surprise' };

const PC = new Map();
export function aiPortrait(p, ex, size, flip) {
  if (!aiArt.on) return null;
  const k = faceKey(p); if (!k) return null;
  const e = AI[k].e && AI[k].e[EXPR[ex]] ? EXPR[ex] : null, key = [k, e, size, flip].join('|');
  if (PC.has(key)) return PC.get(key);
  const [x, y] = e ? AI[k].e[e] : AI[k].p, c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  if (flip) { g.translate(size, 0); g.scale(-1, 1); }
  g.drawImage(PORT, x, y, PS, PS, 0, 0, size, size);
  // the bust fades out at the bottom, as the drawn portraits do
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out';
  const f = g.createLinearGradient(0, size * 0.78, 0, size); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; g.fillRect(0, size * 0.78, size, size * 0.22);
  g.globalCompositeOperation = 'source-over';
  PC.set(key, c); return c;
}

// the map sprite: the painted figure standing on a ring of its side's colour; greyed once it has acted
const RING = { player: '#4a8aff', enemy: '#ff4a3a', ally: '#3ac85a', other: '#e8b830', gray: '#8a8a90' };
const unitKey = (u) => { if (u.id && AI[u.id] && AI[u.id].c) return u.id; const k = 'g_' + ((CLASSES[u.cls] || {}).look || 'sword'); return AI[k] && AI[k].c ? k : null; };
const SC = new Map();
export function aiSprite(u, face, gray) {
  if (!aiArt.on || !CHIBI) return null;
  const k = unitKey(u); if (!k) return null;
  const key = [k, u.side, face, gray].join('|');
  if (SC.has(key)) return SC.get(key);
  const [x, y] = AI[k].c, v = face === 'up' ? 2 : face === 'side' ? 1 : 0;
  const c = document.createElement('canvas'); c.width = CW; c.height = CH + 6; const g = c.getContext('2d');
  // the ring under the feet
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(CW / 2, CH, 26, 7, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = RING[gray ? 'gray' : u.side] || RING.other; g.lineWidth = 3; g.beginPath(); g.ellipse(CW / 2, CH, 24, 6, 0, 0, Math.PI * 2); g.stroke();
  if (gray) g.filter = 'grayscale(1) brightness(0.8)';
  g.drawImage(CHIBI, x + v * CW, y, CW, CH, 0, 2, CW, CH);
  g.filter = 'none';
  SC.set(key, c); return c;
}

// a painted backdrop (story scenes and battle arenas, 960 x 540)
const BC = new Map();
export function aiBackdrop(id) {
  if (!ON || !BGI.has(id)) return null;
  if (BC.has(id)) return BC.get(id);
  const c = document.createElement('canvas'); c.width = 960; c.height = 540; c.getContext('2d').drawImage(BGI.get(id), 0, 0, 960, 540);
  BC.set(id, c); return c;
}
// a painted battle figure in the frame the battle screen draws fighters in (520 x 520, feet at 260, 460, facing right).
// One painting per person, so a pose is a lean, a step, a flash or a glow (poses 'a>b@t' blend two)
// [turn, step forward, step down, how far the upper body bends forward (px at the head; back if less than 0), height]
const POSE = { idle: [0, 0, 0, 0, 1], wind: [-0.05, -8, 0, -30, 0.96], run: [0.05, 6, -4, 16, 1], run2: [0.06, 8, 0, 22, 1.02], strike: [0.08, 18, 0, 40, 1.03], follow: [0.04, 10, 0, 26, 1],
  land: [0.02, 4, 3, 10, 0.97], hit: [-0.08, -14, 0, -34, 0.97], dodge: [-0.04, -28, -6, -18, 1], cast: [-0.03, -4, 0, -10, 1.01], shoot: [-0.03, -6, 0, -12, 1] };
const poseOf = (p) => { const m = /^(\w+)>(\w+)@([\d.]+)$/.exec(p); if (!m) return POSE[p] || POSE.idle; const a = POSE[m[1]] || POSE.idle, b = POSE[m[2]] || POSE.idle, t = +m[3]; return a.map((v, i) => v + (b[i] - v) * t); };
const fightKey = (u) => { if (u.id && FIG.has(u.id)) return u.id; const k = 'g_' + ((CLASSES[u.cls] || {}).look || 'sword'); return FIG.has(k) ? k : null; };
const MOUNTED = new Set(['pegasus', 'pegasuslord', 'tiger', 'tigerlord', 'cav', 'gull', 'wyvern', 'wolf', 'gk', 'paladin', 'ranger', 'gulllord', 'storm', 'wyvernlord', 'valkyrie', 'wolfking', 'darkknight', 'inquisitor']);
const FC = new Map();
// the painted key poses (tools/ai_poses.py) a battle pose cuts to, when the person has them
const FRAME = { idle: 'guard', run: 'guard', run2: 'strike', wind: 'wind', strike: 'strike', follow: 'strike', land: 'strike', hit: 'hit', dodge: 'hit', cast: 'cast', shoot: 'shoot' };
const frameOf = (u, pose) => {
  if (!u.id) return null;
  const m = /^(\w+)>(\w+)@([\d.]+)$/.exec(pose), p = m ? (+m[3] < 0.5 ? m[1] : m[2]) : pose, f = FRAME[p] || 'guard';
  return PF.get(`${u.id}_${f}`) || (f === 'wind' && (PF.get(`${u.id}_shoot`) || PF.get(`${u.id}_cast`))) || null;
};
// the figure bent at the waist: drawn in thin rows, each moved along by more the higher it is above the hips
function bent(g, img, w, h, bend, sy, hip) {
  if (!bend && sy === 1) { g.drawImage(img, -w / 2, -h, w, h); return; }
  const t = document.createElement('canvas'); t.width = Math.ceil(w); t.height = Math.ceil(h); t.getContext('2d').drawImage(img, 0, 0, w, h);
  const H = h * sy, hy = h * hip;
  for (let y = 0; y < h; y += 2) {
    const up = h - y, k = up > hy ? Math.pow((up - hy) / (h - hy), 1.6) : 0;
    g.drawImage(t, 0, y, t.width, 2, -w / 2 + bend * k, -H + y * sy, w, 2 * sy + 0.6);
  }
}
export function aiFighter(u, pose) {
  if (!ON) return null;
  const k = fightKey(u); if (!k) return null;
  const key = k + '|' + (u.id || '') + '|' + pose; if (FC.has(key)) return FC.get(key);
  const img = FIG.get(k), mounted = MOUNTED.has((CLASSES[u.cls] || {}).look), [rot, dx, dy, bend, sy] = poseOf(pose), fr = mounted ? null : frameOf(u, pose);
  const c = document.createElement('canvas'); c.width = c.height = 520; const g = c.getContext('2d');
  const h = mounted ? 300 : 236, w = img.width * h / img.height;
  g.translate(260 + dx, 460 + dy); g.rotate(rot * (fr ? 0.5 : 1));
  if (pose === 'cast') { const gl = g.createRadialGradient(0, -h * 0.55, 10, 0, -h * 0.55, h * 0.7); gl.addColorStop(0, 'rgba(255,240,180,0.55)'); gl.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gl; g.fillRect(-h, -h * 1.3, h * 2, h * 1.4); }
  // a painted key pose (its frame has the feet at 104, 282), or the one painting bent into the pose
  if (fr) g.drawImage(fr, -104, -282);
  else bent(g, img, w, h, bend * (mounted ? 0.5 : 1), sy, mounted ? 0.55 : 0.45);
  if (pose === 'hit') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,60,60,0.2)'; g.fillRect(-w, -h - 10, w * 2, h + 20); }
  c.hand = mounted ? [26, -130] : [24, -86]; c.mounted = mounted;
  FC.set(key, c); return c;
}

// the things standing on the battle map, painted (tools/ai_props.py): which painting each letter takes, how many
// squares wide it is drawn and where on its square it stands. Forests are two or three trees.
const SNOWY = (F, x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].some(([a, b]) => 'Sz'.includes(F.tile(x + a, y + b)));
const PROP = {
  H: () => [['house', 1.35]], v: () => [['village', 1.4]], V: () => [['ruin', 1.35]], k: () => [['shopItem', 1.35]], a: () => [['shopArms', 1.35]],
  F: () => [['fort', 1.6]], T: () => [['throne', 0.95]], e: () => [['altar', 0.95]], E: () => [['brazier', 0.9]], o: () => [['tent', 1.2]],
  t: () => [['tomb', 0.75]], y: () => [['ruins', 1.1]], u: () => [['rubble', 0.95]], '=': () => [['barricade', 1.1]], B: () => [['ballista', 1.1]],
  p: () => [['pillar', 0.7]], L: () => [['reeds', 0.95]], K: () => [['peach', 1.15]],
  C: (F, x, y) => [[F.opened.has(y * F.W + x) ? 'chestOpen' : 'chest', 0.8]],
  m: (F, x, y) => [[SNOWY(F, x, y) ? 'snowpeak' : 'mountain', 1.5]], M: () => [['snowpeak', 1.65]],
  f: (F, x, y) => { const t = SNOWY(F, x, y) ? 'pine' : 'tree'; return [[t, 0.95, -0.24, -0.38], [t, 1.0, 0.26, -0.24], [t, 0.95, -0.02, 0.02]]; },
};
export function aiMap(F) {
  if (!ON || !PROPS || !AI_PROPS) return null;
  const has = (id) => AI_PROPS[id] && AI_PROPS[id].length, bare = new Set(Object.keys(PROP).filter((ch) => PROP[ch](F, 0, 0).every(([id]) => has(id))));
  const T = 64, c = document.createElement('canvas'); c.width = F.W * T; c.height = F.H * T; c.smooth = true;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(paintMap(F, null, bare), 0, 0, c.width, c.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) {
    const ch = F.tile(x, y); if (!bare.has(ch)) continue;
    for (const [id, size, dx = 0, dy = 0] of PROP[ch](F, x, y)) {
      const v = AI_PROPS[id], [sx, sy, sw, sh] = v[(x * 31 + y * 17 + Math.round(dx * 10) + 100) % v.length];
      let w = size * T, h = w * sh / sw; if (h > 1.8 * T) { h = 1.8 * T; w = h * sw / sh; }
      const bx = x * T + T / 2 + dx * T, by = y * T + T * 0.96 + dy * T;
      g.fillStyle = ch === 'f' ? 'rgba(10,30,5,0.35)' : 'rgba(20,30,10,0.25)'; g.beginPath(); g.ellipse(bx, by - 2, w * (ch === 'f' ? 0.45 : 0.38), T * (ch === 'f' ? 0.16 : 0.09), 0, 0, 7); g.fill();
      g.drawImage(PROPS, sx, sy, sw, sh, bx - w / 2, by - h, w, h);
    }
  }
  return c;
}
