// The Eighteen Legends (十八傳說): the ballad the White Dove troupe sings of the most famous warriors of the age.
// Each legend chapter is a file here exporting
//   default   the chapter (the same shape as the chapters in act1.js … act5.js) with follows: <the chapter it comes after>
//   profiles  PROFILES entries for the legends it brings in (the format of data/profiles.js)
//   lore      LORE entries (the format of data/lore.js)
// and extras.js adds the legends' scenes to the main chapters. To add a legend chapter: write the file and list it below.
import L1 from './L1.js';
import L2 from './L2.js';
import L3 from './L3.js';
import L4 from './L4.js';
import L5 from './L5.js';
import L6 from './L6.js';
import * as M1 from './L1.js';
import * as M2 from './L2.js';
import * as M3 from './L3.js';
import * as M4 from './L4.js';
import * as M5 from './L5.js';
import * as M6 from './L6.js';
export { extendChapters } from './extras.js';

export const LEGEND_CHAPTERS = [L1, L2, L3, L4, L5, L6];
const ALL = [M1, M2, M3, M4, M5, M6];
export const LEGEND_PROFILES = Object.assign({}, ...ALL.map((m) => m.profiles || {}));
export const LEGEND_LORE = Object.assign({}, ...ALL.map((m) => m.lore || {}));
