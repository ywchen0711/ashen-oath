// The AI-painted art (tools/ai_paint.py, packed by tools/ai_pack.py): a portrait per person, and a map sprite seen
// from the front, the side and behind. The rank and file use the plain soldier of their class (g_<look>). Anyone
// not painted, or the drawn style chosen in the options, falls back to the art drawn in code.
import { AI } from './ai_art.js?v=1';
import { CAST } from './data/cast.js';
import { CLASSES } from './data/classes.js';

const PS = 256, CW = 80, CH = 90;
let PORT = null, CHIBI = null, ON = true;
export const aiArt = {
  get on() { return ON && !!PORT; },
  set on(v) { ON = v; },
  // fetch the two atlases; resolves either way (no art: the drawn style stays)
  load() {
    const get = (f) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = `assets/ai/${f}?v=1`; });
    return Promise.all([get('portraits.webp'), get('chibi.png')]).then(([a, b]) => { PORT = a; CHIBI = b; });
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
