// node tools/ai_cast.mjs - writes art/cast.json, what tools/ai_paint.py paints: for everyone with a name and a face
// (js/data/cast.js) the appearance tags made from their own portrait parameters, so the painting matches the face the
// game already draws, and one plain soldier for each class look (g_<look>) for the rank and file. ptags are for the
// portrait, ctags for the map sprite (with the class's weapon and mount). A leading '!' on the face marks someone who
// must not be painted pretty (older, bearded, scarred or rough).
import fs from 'fs';
import { CAST } from '../js/data/cast.js';
import { CLASSES } from '../js/data/classes.js';

// the nearest of a few plain colour words to a hex colour
const NAMED = { black: '1e1a18', 'dark brown': '4a3020', brown: '7a4a28', auburn: 'a8502a', 'red': 'b83030', 'dark red': '7a2020', orange: 'd87a30',
  blonde: 'e0c070', 'platinum blonde': 'e8dcc0', white: 'f0f0f0', grey: 'a8a8a8', 'dark grey': '5a5a66', silver: 'c8ccd8', blue: '3a5a8a',
  'light blue': '8ab0d8', 'steel blue': '6a8ab0', navy: '2a2e4a', teal: '2a7a7a', green: '5a9a4a', 'dark green': '3a5a30', olive: '6a6a3a', purple: '6a4a8a',
  lavender: 'a890c8', violet: '8a6ab8', pink: 'e090a8', gold: 'd8b860', beige: 'c8b090', tan: 'a8805a', crimson: 'a83030', maroon: '6a2a2a' };
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
function colour(h) {
  if (!h) return '';
  const c = rgb(h); let best = '', d = 1e9;
  for (const [n, v] of Object.entries(NAMED)) { const o = rgb(v), e = (c[0] - o[0]) ** 2 + (c[1] - o[1]) ** 2 + (c[2] - o[2]) ** 2; if (e < d) { d = e; best = n; } }
  return best;
}
function skin(h) { const [r, g, b] = rgb(h), l = (r + g + b) / 3; return l > 215 ? 'pale skin' : l > 150 ? '' : l > 115 ? 'tan skin' : 'dark skin'; }
const HAIR = { messy: 'messy hair', pony: 'ponytail', wild: 'wild spiky hair', short: 'short hair', crown: 'long hair, braided crown', long: 'long hair',
  veil: 'veil over hair', scruffy: 'scruffy hair', buzz: 'buzz cut', cap: 'cap', flow: 'long flowing hair', shortf: 'short hair', twin: 'twin tails',
  tied: 'hair tied back', bob: 'bob cut', curly: 'curly hair', bandana: 'bandana', spiky: 'spiky hair', tailm: 'low ponytail', longwhite: 'long white hair',
  longf: 'long hair', braids: 'braids', viking: 'long braided hair', oldf: 'hair bun', bald: 'bald', kid: 'short messy hair', slick: 'slicked back hair',
  judge: 'powdered wig', hood: 'hood', bun: 'hair bun', helm: 'helmet' };
const EYE = { sharp: 'sharp eyes', cat: 'cat eyes', round: 'round eyes', tired: 'tired eyes', noble: 'gentle eyes', stern: 'stern eyes', soft: 'soft eyes',
  kind: 'kind eyes', big: 'big eyes', pretty: 'bright eyes', calm: 'calm eyes', warm: 'warm eyes', wild: 'wild eyes', cold: 'cold eyes', gold: 'golden eyes', empty: 'empty eyes' };
const OUT = { coat: 'long coat', hunter: 'hunter outfit', vest: 'vest', armor: 'plate armor', gown: 'gown', knightcoat: 'knight coat', nun: 'nun habit',
  robe: 'robe', worker: 'work clothes', rags: 'ragged clothes', actor: 'performer costume', flight: 'flight leathers', scholar: 'scholar robe',
  xuan: 'eastern robe', noble: 'noble clothes', outlaw: 'outlaw clothes', bare: 'bare chest', acrobat: 'acrobat outfit', count: 'aristocrat coat',
  merc: 'mercenary armor', holy: 'priest vestments', fur: 'fur cloak', shaman: 'shaman robes', dress: 'dress', inquis: 'inquisitor robe',
  royal: 'royal robes', judge: 'judge robe', assassin: 'assassin hood', pirate: 'pirate coat' };

function tags(id, c) {
  const p = c.p, f = p.g === 'f', age = p.age || 25;
  const who = age <= 12 ? (f ? '1girl, little girl' : '1boy, little boy') : age <= 17 ? (f ? '1girl, teenage girl' : '1boy, teenage boy')
    : age >= 60 ? (f ? '1girl, old woman' : '1boy, old man') : age >= 40 ? (f ? '1girl, middle-aged woman' : '1boy, middle-aged man') : (f ? '1girl, young woman' : '1boy, young man');
  const out = [who];
  const s = skin(p.skin || '#e0b090'); if (s) out.push(s);
  out.push(`${colour(p.hc)} hair, ${HAIR[p.hair] || 'short hair'}`);
  if (p.ec && !['hood', 'helm'].includes(p.hair)) out.push(`${colour(p.ec)} eyes`);
  if (p.beard) out.push(`${colour(p.beard)} ${p.longBeard ? 'long beard' : p.braidBeard ? 'braided beard' : 'beard'}`);
  if (p.stubble) out.push('stubble');
  if (p.scar) out.push(`scar on ${p.scar === 'eye' ? 'eye' : p.scar}`);
  if (p.patch) out.push('eyepatch');
  if (p.glasses) out.push('glasses');
  if (p.mask) out.push(p.mask === 'lower' ? 'face mask over mouth' : 'mask');
  if (p.freckles) out.push('freckles');
  if (p.tattoo) out.push('face tattoo');
  if (p.paint) out.push(`${colour(p.paint)} war paint`);
  out.push(`${colour(p.oc)} ${OUT[p.out] || 'clothes'}, ${colour(p.ac)} trim`);
  if (p.scarf) out.push(`${colour(p.scarf)} scarf`);
  if (p.band) out.push(`${colour(p.band)} headband`);
  if (p.circlet) out.push('circlet');
  if (p.crown) out.push('crown');
  if (p.mitre) out.push('mitre');
  if (p.hat) out.push(p.hat === 'tricorn' ? 'tricorn hat' : 'feathered hat');
  if (p.veil) out.push('veil');
  if (p.bones) out.push('bone necklace');
  if (p.fan) out.push('holding fan');
  out.push('medieval fantasy');
  const plain = age >= 35 || p.beard || p.stubble || p.scar || p.patch || p.paint || /rags|outlaw|bare/.test(p.out || '');
  const face = [EYE[p.eye] || '', p.grin ? 'grin' : f ? 'closed mouth' : ''].filter(Boolean).join(', ');
  return { name: c.name, tags: out.join(', '), face: (plain ? '!' : '') + face };
}

// what a class carries and rides (the looks in js/tiles.js)
const WEAPON = { sword: 'holding sword', rapier: 'holding rapier', katana: 'holding katana', dagger: 'holding dagger', lance: 'holding spear', halberd: 'holding halberd',
  axe: 'holding axe', bow: 'holding bow', tome: 'holding book', staff: 'holding staff', lute: 'holding lute', fan: 'holding fan' };
const MOUNT = { pegasus: 'riding white pegasus', tiger: 'riding tiger', horse: 'riding horse', gull: 'riding giant white seagull', wyvern: 'riding wyvern', wolf: 'riding giant grey wolf' };
const LOOK = {
  sword: ['sword'], princess: ['rapier'], myrm: ['sword'], merc: ['sword'], fighter: ['axe'], brigand: ['axe'], soldier: ['lance'], knight: ['lance'], cav: ['lance', 'horse'], archer: ['bow'],
  gull: ['lance', 'gull'], pegasus: ['lance', 'pegasus'], pegasuslord: ['lance', 'pegasus'], tiger: ['lance', 'tiger'], tigerlord: ['axe', 'tiger'], wyvern: ['axe', 'wyvern'], mage: ['tome'], cleric: ['staff'], monk: ['tome'], shaman: ['tome'], thief: ['dagger'], bard: ['lute'], wolf: ['lance', 'wolf'], pirate: ['axe'],
  oath: ['sword'], queen: ['rapier'], sm: ['katana'], assassin: ['dagger'], hero: ['sword'], warrior: ['axe'], berserker: ['axe'], halberd: ['halberd'], general: ['lance'], gk: ['lance', 'horse'],
  paladin: ['lance', 'horse'], sniper: ['bow'], ranger: ['bow', 'horse'], gulllord: ['lance', 'gull'], storm: ['lance', 'gull'], wyvernlord: ['lance', 'wyvern'], sage: ['tome'], spellblade: ['sword'],
  bishop: ['staff'], valkyrie: ['staff', 'horse'], druid: ['tome'], rogue: ['dagger'], wolfking: ['axe', 'wolf'], saint: ['staff'], darkknight: ['sword', 'horse'], strategist: ['fan'],
  inquisitor: ['lance', 'horse'], regent: ['sword'], archbishop: ['staff'] };
const kit = (look) => { const [w, m] = LOOK[look] || ['sword']; return [MOUNT[m], WEAPON[w]].filter(Boolean).join(', '); };
// the plain soldier of each look: who usually serves in it and what they wear
const GEN = {
  sword: '1boy, swordsman, leather armor', princess: '1girl, noble lady, gown', myrm: '1boy, swordsman, eastern robe', merc: '1boy, mercenary, leather armor, cape', fighter: '1boy, burly fighter, vest, muscular',
  brigand: '1boy, bandit, bare chest, muscular, bandana', soldier: '1boy, soldier, helmet, chainmail', knight: '1boy, armored knight, full plate armor, helmet', cav: '1boy, cavalier, armor',
  archer: '1boy, archer, hunter outfit, quiver', pegasus: '1girl, pegasus knight, light armor', pegasuslord: '1girl, pegasus knight captain, armor, cape', tiger: '1boy, eastern cavalry, lamellar armor', tigerlord: '1boy, eastern general, lamellar armor, cape', gull: '1girl, sky knight, flight leathers', wyvern: '1boy, wyvern rider, armor, helmet', mage: '1boy, mage, robe, wizard hat', cleric: '1girl, nun, nun habit',
  monk: '1boy, priest, white robe', shaman: '1boy, dark mage, hooded robe', thief: '1boy, thief, hood, leather clothes', bard: '1boy, bard, performer costume, feathered hat', wolf: '1girl, wolf rider, fur cloak',
  pirate: '1boy, pirate, bandana, striped shirt', oath: '1boy, swordsman, long coat, cape', queen: '1girl, queen, gown, crown, cape', sm: '1boy, swordmaster, eastern robe', assassin: '1boy, assassin, black hood',
  hero: '1boy, hero, armor, cape', warrior: '1boy, warrior, horned helmet, fur, muscular', berserker: '1boy, berserker, bare chest, horned helmet, muscular', halberd: '1boy, halberdier, helmet, light armor',
  general: '1boy, general, heavy plate armor, helmet, cape', gk: '1boy, great knight, heavy armor, helmet', paladin: '1boy, paladin, armor, cape', sniper: '1boy, sniper, hood, cape, quiver',
  ranger: '1boy, horse archer, hunter outfit', gulllord: '1girl, sky knight captain, armor, cape', storm: '1girl, storm knight, robe', wyvernlord: '1boy, wyvern lord, armor, helmet, cape',
  sage: '1boy, old sage, robe, cape, beard', spellblade: '1boy, magic swordsman, long coat', bishop: '1boy, bishop, priest vestments, mitre', valkyrie: '1girl, valkyrie, light armor', druid: '1boy, druid, hooded robe, bone necklace',
  rogue: '1boy, rogue, hood, cape', wolfking: '1boy, barbarian chief, fur cloak, horned helmet', saint: '1girl, saint, priest vestments, veil', darkknight: '1boy, dark knight, black armor, helmet, cape',
  strategist: '1boy, strategist, scholar robe', inquisitor: '1boy, inquisitor, black robe, tricorn hat', regent: '1boy, regent, royal robes, crown', archbishop: '1girl, archbishop, priest vestments, mitre' };

const cast = {};
for (const [id, c] of Object.entries(CAST)) if (c.p) {
  const t = tags(id, c), cls = c.cls && CLASSES[c.cls];
  cast[id] = { name: c.name, ptags: t.tags, ctags: t.tags + (cls ? ', ' + kit(cls.look) : ''), face: t.face };
}
// the rank and file: plain faces for the men, a closed mouth for the women
for (const look of new Set(Object.values(CLASSES).map((k) => k.look))) {
  const who = GEN[look] || '1boy, soldier', f = who.includes('1girl');
  cast['g_' + look] = { name: look, ptags: `${who}, grey and brown clothes, medieval fantasy`, ctags: `${who}, grey and brown clothes, ${kit(look)}, medieval fantasy`, face: f ? 'closed mouth' : '!plain face' };
}
fs.mkdirSync(new URL('../art/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../art/cast.json', import.meta.url), JSON.stringify(cast, null, 1));
console.log(Object.keys(cast).length, 'people');
