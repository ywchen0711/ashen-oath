// All the chapters, in order: the prologue and thirty chapters in five acts, with the chapters of the Eighteen
// Legends (js/data/legends/) set in after the chapters they follow.
import act1 from './act1.js';
import act2 from './act2.js';
import act3 from './act3.js';
import act4 from './act4.js';
import act5 from './act5.js';
import { LEGEND_CHAPTERS, extendChapters } from './legends/index.js';

const MAIN = [...act1, ...act2, ...act3, ...act4, ...act5];
// the order the chapters had before any were set in between: old saves count their place in this list
export const OLD_ORDER = MAIN.map((ch) => ch.id);
// the enemy grows with you: from the middle of the story on, every nameless soldier is a few levels stronger
// (the maps were drawn with the levels of the first half in mind)
const CURVE = { 13: 1, 14: 2, 15: 2, 16: 3, 17: 3, 18: 4, 19: 4, 20: 5, 21: 5, 22: 5, 23: 6, 24: 6, 25: 7, 26: 7, 27: 7, 28: 8, 29: 8, 30: 8 };
MAIN.forEach((ch, i) => { if (ch.boost == null) ch.boost = CURVE[i] || 0; });
// the legends' scenes inside the main chapters (a song in one, an assassin in another)
extendChapters(Object.fromEntries(MAIN.map((ch) => [ch.id, ch])));
// a legend chapter goes in after the chapter it follows, and fights at that chapter's strength unless it says otherwise
export const CHAPTERS = [];
for (const ch of MAIN) {
  CHAPTERS.push(ch);
  for (const L of LEGEND_CHAPTERS.filter((x) => x.follows === ch.id)) { if (L.boost == null) L.boost = ch.boost; CHAPTERS.push(L); }
}
// where a saved game stands: by the chapter's id (saves made before the legends counted places in OLD_ORDER)
export function chapterIndex(data) {
  if (data.chId === 'end') return CHAPTERS.length;
  if (data.chId) { const i = CHAPTERS.findIndex((c) => c.id === data.chId); if (i >= 0) return i; }
  const old = OLD_ORDER[data.ch];
  return old ? CHAPTERS.findIndex((c) => c.id === old) : CHAPTERS.length;
}
