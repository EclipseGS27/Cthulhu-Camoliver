# Cthulhu Camoliver

A co-op roguelike deckbuilder for three friends, one candle and a secret choice in the dark.

![Three cultists around one candle](docs/img/table.jpg)

![Both faces of the Masked cards](docs/cards/masked.jpg)

**Read the design:** [`docs/GDD.md`](docs/GDD.md) · **Why it should work:** [`docs/research.md`](docs/research.md) · **See every card:** [`docs/cards`](docs/cards). **Play:** one full night against two bots, see below.

![Cthulhu across the candle in the last fight](docs/img/play.jpg)

## Play it

The first playable build is step 1 of the plan: one region, a guardian, the dark, and one of two finales. You sit with two bots, Bram and Ines.

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints. `npm run build` makes a folder, `dist/`, that any static host can serve.

Sound is not in this repository, because the recordings are licensed and the repository is public. The game runs silently without them. With a checkout of Cthulhu Wars next to it, `node tools/audio.mjs ../cthulhu-wars` copies them in as placeholders. That needs ffmpeg.

`npm test` checks the rules. `npm run sim -- 3000 boss` and `npm run sim -- 3000 god` let the bots play thousands of nights. To try one part on its own, add for example `?cult=Drowned&to=guardian` or `?cult=Masked&to=dark` to the address.

| Folder | What it holds |
| --- | --- |
| `game/engine/` | The rules, the night and the bots, with no graphics in them |
| `game/client/` | The table, the cards and every page you see |
| `docs/` | The game design document and its pictures |
| `content/` | Every card, level-up, gift, relic and unlock as plain text, one per line. [How to write a card](content/cards/README.md) |
| `gallery/` | The card book. Run `python3 -m http.server` here and open `/gallery/` |
| `assets/` | Models, animations, icons, UI art and effects. See [`assets/README.md`](assets/README.md) |
| `kit/` | Code and tools from Cthulhu Wars to build on: model playback, attack effects, summoning, candles, and the animation pipeline. The game uses it |
| `tools/payoff_sim.py` | Checks the reward table and the Vault: `python3 tools/payoff_sim.py` |
| `tools/cards/` | Checks the cards, photographs their pictures and prints the sheets |
| `tools/anim/` | The hand-posed clips and the tool that adds them to the models |
| `tools/concepts/` | Renders the pictures in the design document |
