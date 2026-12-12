# canting-cloth

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/getter-robo1/canting-cloth/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/getter-robo1/canting-cloth/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# CANTING & CLOTH — Batik Deckbuilder: 36 Cards, 4 Motifs, 12 Relics, 9 Foes, 15 Rooms, 1 Final Dyeing

A roguelike deckbuilder about a batik artisan crossing a haunted night workshop.
Wax your guard, dye your foes, complete motif patterns, and finish the cloth
before **The Bleaching Queen** unmakes every colour.

## The craft (systems)

- **36 unique cards** across **4 batik motifs** — Kawung (wax & guard), Parang
  (blades & tempo), Mega Mendung (dye & soaking), Truntum (heat & stars) —
  in common / uncommon / rare, attacks, skills and powers, with draw, energy
  gain, exhaust, retain, multi-hit and AoE.
- **Wax** blocks damage, melts by 2 each turn, and splashes 25% of absorbed
  damage back at the attacker. **Dye** ticks for its stack every turn, then
  fades. **Heat** is candle fuel for the strongest Truntum cards.
- **Pattern bonus:** play 3 cards of one motif in a single turn to complete
  the pattern — Kawung +12 Wax, Parang 10 damage to ALL foes, Mega Mendung
  4 Dye to ALL, Truntum draw 2 and +1 Energy. The tracker is always on screen.
- **9 foes + 1 boss**, each telegraphing its next move as a readable intent
  (attack, multi-hit, guard, dye-you, strength, weak) so every turn is a plan.
- **15 branching rooms**: battle, elite, rest (heal or upgrade), shop (cards,
  relic, potions, card removal), events with real choices, treasure, and the
  boss in room 15 who ends the run — win or lose, with a score and restart.
- **12 relics** with real effects, 2 potion slots, gold, card rewards
  (choose 1 of 3), a 10-card starter deck that grows every fight.
- Procedural batik artwork (kawung petals, parang diagonals, mega mendung
  scallops, truntum stars) drawn as inline SVG; synthesized WebAudio sound;
  floating damage numbers, screen shake, enemy hit-flash. No network requests,
  no external assets.

## How to play

Open `game/index.html` in desktop Chrome (or serve the `game/` folder).

- Click a glowing room on the map to enter it.
- In combat: click a card to play it; targeted cards then ask you to click a
  foe. Watch the intent banners, spend your **3 Energy**, build a pattern.
- **END TURN** hands over to the foes. Keys: `1`–`5` play cards, `E` / `Space`
  end turn, `M` deck view, `Esc` cancel targeting.
- Add `?seed=N` to the URL for a different deterministic run.

## Source layout

- `game/src/cards.js` — the 36-card catalogue and card text
- `game/src/enemies.js` — 9 foes + boss and their intents
- `game/src/relics.js` — 12 relics and 3 potions
- `game/src/map.js` — the 15-room branching workshop map
- `game/src/patterns.js` — procedural motif art and pattern bonuses
- `game/src/combat.js` — turn engine: wax, dye, heat, patterns, intents
- `game/src/render.js` — every screen (combat, map, reward, shop, rest, event)
- `game/src/audio.js` — synthesized sound effects
- `game/src/main.js` — run flow, input, screenshot states
- `main.ts` — builds `dossier.json` and copies `game/` + `screenshots/` out

MIT licensed. An original game; any resemblance to real dye vats is affectionate.

---

<sub>Entered on [make.fun](https://make.fun/?ref=thf4xkts&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
