# Cthulhu Camoliver

A co-op roguelike deckbuilder for three friends, one candle and a secret choice in the dark.

![Three cultists around one candle](docs/img/table.jpg)

![Both faces of the Masked cards](docs/cards/masked.jpg)

**Read the design:** [`docs/GDD.md`](docs/GDD.md) · **Why it should work:** [`docs/research.md`](docs/research.md) · **See every card:** [`docs/cards`](docs/cards). There is no playable game yet.

| Folder | What it holds |
| --- | --- |
| `docs/` | The game design document and its pictures |
| `content/` | Every card, level-up, gift, relic and unlock as plain text, one per line. [How to write a card](content/cards/README.md) |
| `gallery/` | The card book. Run `python3 -m http.server` here and open `/gallery/` |
| `assets/` | Models, animations, icons, UI art and effects. See [`assets/README.md`](assets/README.md) |
| `kit/` | Code and tools from Cthulhu Wars to build on: model playback, attack effects, summoning, candles, and the animation pipeline. Reference copies, not wired up yet |
| `tools/payoff_sim.py` | Checks the reward table and the Vault: `python3 tools/payoff_sim.py` |
| `tools/cards/` | Checks the cards, photographs their pictures and prints the sheets |
| `tools/anim/` | The hand-posed clips and the tool that adds them to the models |
| `tools/concepts/` | Renders the pictures in the design document |
