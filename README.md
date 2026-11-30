# 灰燼誓約 · Ashen Oath

A story-heavy tactics RPG in the spirit of the GBA Fire Emblem games. It runs in the browser with no build step. The original look is drawn in code; the AI-painted art (portraits, sprites, backdrops, battle figures, map things) comes from a local Animagine XL pipeline (`tools/ai_*.py`), and the drawn style can still be chosen in the options.

Music: the game's own score (`tools/music.py`) played by a recorded chamber orchestra with `tools/orch.py` (Longmen Tactics' renderer) into `assets/music`. Instrument samples: VS Chamber Orchestra Community Edition (VSCO-2 CE) by Versilian Studios, CC0 1.0 (https://github.com/sgossner/VSCO-2-CE).

**Play:** https://ywchen0711.github.io/ashen-oath/

- **31 chapters across five acts.** Prologue, chapters 1–29 and a finale, with talk recruits, villages, choices that change later chapters and the ending, and support conversations.
- **Classes and promotion.** Levels, growth rates, weapon ranks, weapon durability and the weapon triangle (sword > axe > lance, anima > light > dark).
- **Difficulty from the map, not the numbers.** Each chapter has a different shape:
  - goals: rout, seize, defend, escape, escort, arrive;
  - conditions: fog, rain, reinforcements, thieves heading for the chests;
  - units that change sides; NPCs you have to protect.
- **Two modes.** Casual: fallen units return after the battle. Classic: death is permanent.

Controls: mouse, touch or keyboard (arrows/WASD, Z/Enter to confirm, X/Esc to cancel).

Dev: `node tools/test.mjs` (checks the data and runs AI-vs-AI battles); `node tools/balance.mjs` (difficulty curve).
