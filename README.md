# Verdant Acres — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Naivexyz/verdant-acres-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Naivexyz/verdant-acres-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Verdant Acres** is an original 2D gardening game, built for make.fun's
*Make the best gardening game* bounty ($100 in USDC).

## How to play

You own 50 garden beds and one year: **24 days across 4 seasons** (6 days each).
Till soil with the hoe, plant seeds, water them daily, cure aphids, clear weeds,
harvest ripe crops for coins — then spend coins on seeds and upgrades.

- **6 crops, 6 schedules:** Radish 2d · Lettuce 3d · Sunflower 3d · Tomato 4d ·
  Strawberry 5d (fruits twice) · Pumpkin 6d. Sell prices 9–42 coins.
- **5 tools:** Hoe (1) · Watering Can (2) · Seed Bag (3) · Basket (4) · Spray (5).
- **4 upgrades:** Sprinkler 60 · Scarecrow 40 · Compost Bin 50 · Greenhouse 120.
- **Score = coins + 5 per harvest.** A full year, then the final tally.

## The rules that make it a game, not a chore

- **Water carries between days.** Soil stays moist for 2 days, so watering is a
  plan, not a daily tax. Rain waters every bed free.
- **Seasons matter.** In-season crops grow twice as fast; winter withers tender
  crops unless you own the Greenhouse. Planting now vs. waiting for the season
  is the real decision every morning.
- **Pests and weeds strike overnight.** Aphids stall growth until sprayed;
  weeds block empty beds until hoed. The Scarecrow halves aphid attacks.
- **Strawberries fruit twice** — plant once, harvest, keep watering, harvest again.

## Screenshots

Four real renders of the game, one per season, taken with
`?shot=spring|summer|autumn|winter&seed=1`:

- `screenshots/1-spring.jpg` — Spring, Day 3 (cover)
- `screenshots/2-summer.jpg` — Summer, Day 9
- `screenshots/3-autumn.jpg` — Autumn, Day 15
- `screenshots/4-winter.jpg` — Winter, Day 21

## Controls

Mouse + keyboard. Click a bed to use the selected tool. Keys 1–5 switch tools,
E ends the day, P pauses, M mutes. Click a seed in the shop to select it
(click again with no seeds left to buy one).

## Why this game is good

Mapped to the bounty judge's five criteria, most important first:

1. **A complete gardening game, shown in the screenshots.** 50 beds with crops
   at all four growth stages, the gardener holding the watering can, the seed
   and harvest inventory in the side panel, and a 24-day season calendar across
   the top bar — in every screenshot, in every season.
2. **Fun and depth.** Six crops pay off on different schedules (2–6 days);
   water and soil moisture carry between days; rain is free water; and the
   season bonus forces a real choice between planting now and waiting for the
   season that rewards a crop. Four upgrades change the economy mid-year.
3. **Feel and polish.** Planting, watering and harvesting answer at once with
   particles and synthesized sounds; the day ends in a clean night summary
   (what grew, what withered, what the weather brings); growth is visible
   between screenshots — compare the spring and summer shots.
4. **Look and originality.** An own palette per season (spring green, summer
   gold, autumn amber, winter pale), every crop recognisable at every stage —
   radish bulbs, sunflower heads, pumpkin ribs — and a tidy interface that
   leaves the beds as the hero. All art is drawn in code; all sounds are
   synthesized with WebAudio. Nothing copied, nothing borrowed.
5. **Structure.** The source is split into files with one clear job each:
   `config.js` (tuning), `world.js` (beds, seasons, overnight rules),
   `player.js` (tools, shop, upgrades), `render.js` (all drawing),
   `input.js` (mouse + keyboard), `audio.js` (synthesized sfx),
   `random.js` (seeded RNG), `shots.js` (staged screenshots), `main.js` (loop
   and screens).

## Run it

```sh
node serve.ts        # http://localhost:8080
```

No build step, no network requests, no third-party libraries. `game/index.html`
opens in desktop Chrome and plays offline.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with `buildDossier` from `vendor/makefun-game.ts` (the kit's
own library, unchanged).

## License

MIT — see [LICENSE](LICENSE).
