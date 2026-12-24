# Embermarch

An unofficial Lineage 2 fan game: a 3D survivors-like roguelike in the browser. Pick a class, survive the hunt, gear up from D to S grade and bring down Antharas or Baium.

**Play: https://embermarch-d9r.pages.dev/**

![Embermarch menu](og.jpg)

> Unofficial, non-commercial fan project. Not affiliated with or endorsed by NCSOFT. Lineage II and its names belong to NCSOFT Corporation. All art, models and sounds here are original; no files from the Lineage II client are used.

## The game

- **Four classes with no shared skills.** Each has its own six skills, six passives, dash and ultimate.
  - **Gladiator**: dual swords, heavy armor, sonic skills
  - **Hawkeye**: bow, snares and poison
  - **Sorcerer**: fire, frost and wind
  - **Warlock**: never strikes a blow; cat servitors fight and curses weaken the enemy
- **Looted gear in grades D, C, B, A and S.** Weapon, armor, necklace, two earrings and two rings, in four rarities, with 16 legendary powers. The weapon and armor you put on change how the hero looks.
- **Three hunting grounds**: Talking Island, Ruins of Despair and Cruma Tower, each with nine monsters of its own.
- **Raid bosses**: Queen Ant, Core and Orfen on the way, then Antharas or Baium at the end.
- **Champions, relics, the Merchant of Mammon, trials and altars** during a run, and dyes from the Symbol Maker between runs, kept in the browser's local storage.

Names are taken from Lineage 2, some of them from later chronicles, and a few are made up to fit. Numbers and rules are this game's own.

## Controls

| Action | Keyboard |
|---|---|
| Move | WASD or arrows |
| Dash | Space |
| Ultimate | E |
| Soulshots on or off | R |
| Equipment | I |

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
| `js/data.js` | Classes, skills, passives, monsters, zones, relics |
| `js/items.js` | Gear generation and legendary powers |
| `js/heroes.js`, `js/arms.js` | Hero, armor and weapon models by class and grade |
| `js/foes.js`, `js/bosses.js` | Monster, servitor and raid boss models |
| `js/view.js`, `js/fx.js` | Scene, animation and effects |
| `js/gfx.js`, `js/models.js`, `js/world.js`, `js/post.js` | Geometry, props, terrain and post-processing |
| `js/main.js`, `js/icons.js`, `js/audio.js` | Interface, icon lookup and sound |
| `tools/art.js`, `tools/icons.html` | Icon painter: open the page to draw `img/icons.webp` again |

Models, textures and sound are generated in code. The 196 icons are rendered from the same models by `tools/icons.html` and stored in `img/icons.webp`.

## Credits

[Three.js](https://threejs.org/) (MIT). Fonts: Alegreya Sans and Marcellus SC from Google Fonts.
