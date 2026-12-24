# Embermarch

A browser horde-survival roguelike in 3D: hold the field from dusk until dawn.

**Play: https://embermarch-d9r.pages.dev/**

![Embermarch menu](og.jpg)

## The game

- **Four classes with no shared skills.** Each has its own six skills, six blessings, dash and ultimate.
  - **Warrior**: melee, physical
  - **Archer**: bow, traps and poison
  - **Mage**: fire, frost, lightning and arcane
  - **Summoner**: never strikes a blow; servants fight and curses weaken the enemy
- **Looted gear.** Weapon, armour, necklace, two earrings and two rings, in grades D to S and four rarities, with 16 legendary powers.
- **Three zones** with their own enemies, plus bosses, elites, relics, a peddler, stone trials and altars.
- **Upgrades between runs**, kept in the browser's local storage.

## Controls

| Action | Keyboard |
|---|---|
| Move | WASD or arrows |
| Dash | Space |
| Ultimate | E |
| Flares on or off | R |
| Gear | I |

Skills fire on their own. A gamepad or a touch stick also works.

## Run it locally

Plain ES modules, no build step and nothing to install. Any static server will do:

```
python3 -m http.server 8791
```

Then open http://127.0.0.1:8791. An internet connection is needed for Three.js and the fonts, which load from a CDN.

## Code

| File | What it does |
|---|---|
| `js/sim.js` | Game rules, separate from rendering |
| `js/data.js` | Classes, skills, blessings, enemies, zones, relics |
| `js/items.js` | Gear generation and legendary powers |
| `js/view.js`, `js/fx.js` | Scene, animation and effects |
| `js/gfx.js`, `js/models.js`, `js/world.js`, `js/post.js` | Geometry, models, terrain and post-processing |
| `js/main.js`, `js/icons.js`, `js/audio.js` | Interface, icons and sound |

Models, icons and sound are generated in code; the only image is the link preview, `og.jpg`.

## Credits

[Three.js](https://threejs.org/) (MIT). Fonts: Alegreya Sans and Grenze Gotisch from Google Fonts.
