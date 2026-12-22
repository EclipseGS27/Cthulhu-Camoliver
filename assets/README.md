# Assets

Copied from `cthulhu-wars` at commit `8e32a76`. Nothing was changed or removed there. Here, two things were added: 303 clips inside the creature models, and `cards/`.

| Folder | Contents |
| --- | --- |
| `models/` | 42 animated creatures (`.glb`), each with Idle, Attack, Hurt and Death from Cthulhu Wars, plus the new clips listed in `clips.json`. They stand on y = 0, face +z and are 1 unit tall. `moves.json` holds the moment each attack lands. `props.glb` holds 10 table props |
| `cards/` | Card pictures, one sheet per set, 480x320 each, 8 across, in the order of `content/cards.json` |
| `units/` | 42 painted cutouts, one per creature |
| `hud/` | 82 painted icons, plus menu and background art |
| `hud/ui/` | 20 frames, buttons and materials |
| `fx/` | 5 smoke, ink and water flipbooks |

File prefixes: GC Drowned, BG Horned, YS Masked, CC Faceless, WW Hungry, SL Sleeping, OW Key.

## Left out on purpose

- **`reference/`**: board scans and the Tabletop Simulator files. That art belongs to Petersen Games.
- **Music and sound effects**: licensed, not made for the project, and this repository is public. Sources are listed in `cthulhu-wars/tools/sfx.md`. `node tools/audio.mjs <cthulhu-wars checkout>` copies them into `assets/audio/`, which git ignores. The menu music is "Incantation" by Scott Buckley, CC BY 4.0, and is credited in the game.
- **`art-source/`** (201 MB): the full-size paintings behind these files.
