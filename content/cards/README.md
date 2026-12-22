# How to write a card

One line per card, both faces on it:

```
cost sign rarity | Human name | human text | art | God name | god text | art
```

- **sign** B Blade, W Ward, C Chant, H Blood. **rarity** s starter, c common, u uncommon, r rare, f forbidden.
- **{6/9}** is 6 on a plain card and 9 once that face is inked. **[+ Draw 1.]** only appears once inked. Every face needs one or the other.
- **art** is a figure, a clip and how far through the clip: `GCa Guard .3`. Two figures: `GCa Help .3 & BGa Fading`. No two faces may use the same picture.
- **Changed a picture or added a card?** Then run `node tools/cards/art.mjs` (about 2 minutes), `python3 tools/cards/pack.py` and `node tools/cards/sheets.mjs`.
- Run `node tools/cards/build.mjs` afterwards. It reads every sentence, and stops if a rule, a name or a picture is wrong.
