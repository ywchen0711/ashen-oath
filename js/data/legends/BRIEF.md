# 十八傳說 · The Eighteen Legends — writers' brief

Ashen Oath (灰燼誓約) is a Fire Emblem–style tactics RPG in Traditional Chinese (Taiwan usage). The main story is in
`js/data/act1.js` … `act5.js` (prologue `p`, chapters `c1`–`c30`). Six new chapters bring in eighteen legendary
warriors. They are set into the story after the chapters named below (`js/data/story.js` does that from `follows`).

## Read first
- `js/data/act1.js` … `act5.js` for the chapter format and the voice of the cast. Things you must copy exactly:
  - intro/mapIntro/outro arrays of `[speakerId, expression, line]` (`'-'` is narration)
  - expressions: 平 笑 冷 驚 決 悲 喜 哭 痛 怒 羞
  - `map` rows, `deploy`, `goal`, `units` with the `E()` helper, `reinforce`
  - `events`: `talk` with `lines` and `do: [{ join }]`, `leave`, `flag`, `ifFlag`; turn events
  - `quote` and `deathLines` on bosses
  - `{ choice: …, opts: [[label, flag, value]] }` and `{ if: flag, then, else }` inside line arrays
  - `after: [{ join, if }]`, `boss: 1`, `cond: (f) => …` on units, `shops`, `chests`, `villages`
- `js/data/terrain.js` for the map letters.
- `js/journal.js` SYNOPSIS (full recaps of every chapter) and `js/data/lore.js` for the world. `js/data/profiles.js` shows the profile format.
- `js/data/cast.js` for everyone's ids, classes and short bios. The eighteen legends are under "the Eighteen Legends". Their class, level, items and look are already set; do not change cast.js.
- `js/data/classes.js` has two new classes: 天馬騎士 `pegasus` → 天馬將 `pegasuslord`, and 虎豹騎 `tiger` → 虎豹將 `tigerlord`. Use them for nameless soldiers too.

## The idea
The White Dove troupe (the bard 奧菲 `orfe`, who joins in c9) sings a ballad, 「十八傳說」, of the eighteen most famous warriors of the age. Each legend stands in some relation to oaths, the story's theme:
- the good keep their word to people
- the villains keep it to power or the Flame
- the grey are torn between the two

Six are good and join; six are villains who die or are defeated; six are grey: they join only if the right person talks to them (or a choice goes the right way), and otherwise leave alive. Keep everything consistent with the main story: no one dies or changes there; the legends add to it, they do not rewrite it. Spoiler-safe profiles.

## Roster (ids · name · epithet · class · side · where)
1. `bonar` 博納「鐵壁」 general · GOOD · L1
2. `zieg` 齊格「鋼鐵公爵」 general · VILLAIN · L1 (attacks, withdraws alive when the goal is met), dies as the boss of L6
3. `huoxiao` 霍嘯「白虎」 tigerlord · GREY · L2. Joins if `situ` talks to him, else withdraws.
4. `baoji` 豹姬「黑豹」 tiger · VILLAIN · L2 boss
5. `tangjun` 唐鈞「不倒的唐鈞」 general · GOOD · L2. Green ally, joins.
6. `leo` 雷歐「金獅」 warrior · VILLAIN · L3 boss
7. `baro` 巴洛「狂獅」 berserker · GREY · L3. Joins if `bart` talks to him, else fights.
8. `sougetsu` 宗月「無影劍聖」 swordmaster · GREY · L3. Joins if `chiya` talks to him, else leaves after one duel.
9. `rando` 蘭朵「千里眼」 sniper · GOOD · L3. A caged prisoner, freed and joins.
10. `gram` 格拉姆「龍王」 wyvernlord · VILLAIN · L4 boss
11. `vyn` 薇恩「赤鱗」 wyvern · GREY · L4. Joins if `voss` talks to her (they were in the same wyvern company), else flies off.
12. `xingyan` 星衍「星見」 sage · GOOD · L4. Prisoner, rescued and joins; Situ's old teacher.
13. `aeria` 艾蕾雅「白翼」 pegasuslord · GOOD · L5. Comes as an enemy; joins when `lia` talks to her.
14. `hilda` 希爾妲「銀翼」 pegasus · GREY · L5. Joins if `aeria` (once on your side) talks to her, else flies off.
15. `morga` 莫爾嘉「黑翼」 pegasuslord · VILLAIN · L5 boss
16. `freya` 芙蕾雅「戰歌」 valkyrie · GOOD · L6. Green ally, joins.
17. `ashe` 艾修「灰燼騎士」 darkknight · GREY · L6. A third party, enemy to both sides; joins if `lian` talks to him, else leaves. He hints that the Ashen Society survives. Leave it a mystery: no answers.
18. `nightingale` 夜鶯 assassin · VILLAIN · appears in c29 (added by extras.js, not by you)

## The chapters
| file | id | no | follows | where / what |
|---|---|---|---|---|
| L1.js | L1 | 傳說之章　鐵壁 | c5 | 斷崖關: fleeing north after 空谷砦, the Ravens reach a mountain pass held by the old gatekeeper 博納. 齊格's iron legion (heavy armour) arrives to take the pass. Defend/hold (type 'defend' or the survive kind used in c5) beside 博納 (green); 齊格 withdraws when it ends. 歐文 and 博納 knew each other twenty years ago. |
| L2.js | L2 | 傳說之章　虎豹 | c12 | Leaving 臥鶴谷: the Xuan emperor's tiger-and-leopard riders under 霍嘯 and 豹姬 come to take 司徒鶴 back. 唐鈞 (who fought beside Situ ten years ago) arrives to warn him. Boss 豹姬. 霍嘯 may join (situ talks). |
| L3.js | L3 | 傳說之章　金獅 | c13 | 金獅競技場 in the Seven Ports: 葛蘭's old friend 雷歐 runs a blood arena; after the vote he takes revenge. Arena map with cages, 蘭朵 caged, 巴洛 and 宗月 forced to fight. Boss 雷歐. |
| L4.js | L4 | 傳說之章　龍脊 | c16 | Sailing back to Salvan, the regent hires 格拉姆's wyvern company at the 龍脊 crags to stop them. 星衍 is held in the nest. Boss 格拉姆; 薇恩 may join (voss talks). |
| L5.js | L5 | 傳說之章　聖翼 | c17 | The Church's Holy Wing pegasus knights come for the saint 莉雅. 艾蕾雅 commands them but has doubts; 莫爾嘉 enforces. Boss 莫爾嘉. 艾蕾雅 joins when 莉雅 talks to her; 希爾妲 when 艾蕾雅 does. |
| L6.js | L6 | 傳說之章　鋼鐵 | c22 | On the road from 灰石村 to the capital, 齊格's iron legion holds the last fortress. 芙蕾雅 leads people who refuse the oath (green). 艾修 hunts 齊格 for his own reasons. Boss 齊格 (dies). |

Who is in the army at each point: read the `after` and `join` steps of the chapters before. Owen dies in c7. Grace may have left in c8 (flag graceStays). Never make a missing person speak unless the line is wrapped in `{ if: flag }` or the person is surely there. Riders like 天馬, 飛龍 and 虎豹 should appear on the maps as nameless soldiers too.

## Each chapter file (js/data/legends/L<n>.js)
```js
const E = (cls, lv, x, y, items, o = {}) => ({ cls, lv, x, y, items, ...o });
export default { follows: 'c5', id: 'L1', no: '傳說之章　鐵壁', title: …, sub: …, bg: <a backdrop id from tools/ai_scenes.py BG>, intro: […], map: […], deploy: […], goal: {…}, units: […], reinforce: […], events: […], mapIntro: […], outro: […], after: [{ join: 'bonar' }, …] };
export const profiles = { bonar: [['met', …], ['L1', …]], … };   // every legend this chapter brings in
export const lore = { <id>: { cat, title, entries: [['L1', …]] } };   // 3–5 entries: the legends' ballad, places, orders
```
`follows` places the chapter in the story; `after` is the usual end-of-chapter list (joins, `{ join, if: flag }`), as in the other chapters.

## Standards
- Voice:
  - Intro about 25–45 lines, mapIntro 3–6, outro 20–35.
  - Several talk events and boss quote/deathLines.
  - At least one quiet character moment per legend.
  - Grand in scope: tie each legend to the world (the Flame, the oaths, the regent, Xuan, the Church) without contradicting `js/data/lore.js`.
- Maps:
  - 16–26 columns, 12–18 rows, rectangular, letters from terrain.js.
  - Deploy squares on passable ground.
  - Enemies placed and levelled for that point in the story (look at the neighbouring chapters' enemy levels and counts).
  - Bosses `boss: 1`.
  - Recruitable enemies use the same pattern as existing talk recruits (e.g. c20 Adele, c14).
- Check:
  - `node --check` your files.
  - `node tools/test.mjs` from C:\AshenOath must end with "all ok". It checks maps, deploy, reachability and speakers, and simulates every chapter.
  - Do not edit any file other than your own L files; if something else needs changing, say so in your report.
- Report back: a short summary of each chapter (plot beats, who joins and how, the boss), and anything you could not resolve.
