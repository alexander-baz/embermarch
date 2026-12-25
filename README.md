# Embermarch

An unofficial Lineage 2 fan game: a 3D survivors-like roguelike in the browser. Pick a race, take your professions at levels 20 and 40, gear up from D to S grade and bring down Antharas or Baium.

**Play: https://embermarch-d9r.pages.dev/**

![Embermarch menu](og.jpg)

> Unofficial, non-commercial fan project. Not affiliated with or endorsed by NCSOFT. Lineage II and its names belong to NCSOFT Corporation. No files from the Lineage II client are used: the art, models and sounds are made for this game, on top of public domain (CC0) human bodies, motion clips and textures.

| Talking Island | Ruins of Despair |
|---|---|
| ![A Paladin fights in the village](docs/talking-island.jpg) | ![A Spellsinger against the undead](docs/ruins-of-despair.jpg) |
| **Cruma Tower** | **Dragon Valley, Antharas** |
| ![A Bladedancer below the tower](docs/cruma-tower.jpg) | ![An Overlord and a Bishop against Antharas](docs/antharas.jpg) |

## The game

- **Five races and class transfers as in Chronicle 1.** Start as a human, elven, dark elven or orcish fighter or mystic, or as a dwarven fighter, male or female. Take the first profession at level 20 and the second at level 40: 58 classes in all, 31 of them second professions.
- **Skills open at their Chronicle 1 levels.** 160 active skills and 141 passives follow the class skill lists, so a Spellhowler gets Hurricane at 40 and a Gladiator gets sonic skills at 40 and later. Stronger versions replace earlier ones.
- **Looted gear from No Grade to S.** The grade follows your level: D from 20, C from 40, B from 52, A from 61, S from 70. Cards show P. Atk., M. Atk., Atk. Spd., P. Def. or M. Def. of the item. Weapon, helmet, armor, gloves, boots, necklace, two earrings and two rings, in four rarities. Epic items carry one of 18 effects, Legendary items one of 22 powers. The weapon and all four armor pieces you put on change how the hero looks.
- **Full sets.** A helmet, armor, gloves and boots of one grade give a set bonus that depends on the armor type.
- **Four hunting grounds**: Talking Island, Ruins of Despair, Cruma Tower and Dragon Valley, each with nine monsters of its own. In Dragon Valley the last boss is always Antharas.
- **Every race dresses its own way.** Elves wear leaf-shaped pauldrons and greens, dark elves black leather with high collars, orcs furs and tusks, dwarves broad belts and aprons, in every grade.
- **Player killers.** Twice in a hunt a red-named character of another profession comes for you with skills of that class, and drops loot when beaten.
- **Field raids** named after Chronicle 1 raid bosses, such as Madness Beast, Patriarch Kuroboros and Stakato Queen Zyrnna, come with a guard and drop a treasure chest.
- **Raid bosses**: Queen Ant, Core and Orfen on the way, then Antharas or Baium at the end.
- **The Merchant of Mammon** comes with new goods every two minutes, from No Grade early on to S grade late, sells soulshot packs, and packs up when everything is sold.
- **Hunting quests** named after the Chronicle 1 repeatable ones: bring wolf pelts, skulls or venom sacs for adena, shots and gear.
- **A town to start from.** Every hunt begins among townsfolk: a gatekeeper or a researcher, seated players with private stores, and guards who cut down monsters that come too close. The chat window has All, Shout, Trade and Party tabs.
- **A party.** At levels 10 and 30 adventurers offer to hunt with you: healers, tanks, buffers and damage dealers of 18 professions. They fight on their own, fall and get resurrected, and have their own party window.
- **Newbie Guide and Prophet** bless you with Might, Shield, Wind Walk, Haste, Focus and Death Whisper. Active blessings sit next to the status window.
- **Champions, trials and altars** that pay out treasure chests during a run, and dyes from the Symbol Maker between runs, kept in the browser's local storage.

Names are taken from Lineage 2, some of them from later chronicles, and a few are made up to fit. Skill levels follow the Chronicle 1 class skill lists on l2hub.info, and so do P. Atk., P. Def. and M. Def. of items that exist there; items from later chronicles have values of this game's own. An item works through the bonuses on its card. Damage, effects and all other numbers are this game's own.

## Controls

| Action | Keyboard |
|---|---|
| Move | WASD or arrows |
| Dash | Space |
| Ultimate, spends all MP | E |
| Soulshots on or off | R |
| Equipment | I |
| Skill book | K |
| Camera distance | Mouse wheel or pinch |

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
| `js/classes.js` | Races, professions, weapon types and class traits |
| `js/skills.js`, `js/learn.js` | Active and passive skills, and the level each class learns them at |
| `js/data.js` | Monsters, bosses, zones, dyes, quests |
| `js/races.js` | Cut, colors and trim of each race's armor |
| `js/items.js` | Gear generation, item effects, set bonuses and legendary powers |
| `js/heroes.js`, `js/arms.js` | Hair, armor and weapon models by class and grade |
| `js/rig.js` | Body loader, skeleton and the armor that is shaped from the body surface |
| `js/foes.js`, `js/valley.js` | The 36 monsters of the four locations |
| `js/flesh.js` | Builds monster bodies: smooth creature shapes, dressed and posed humanoids, fur, light versions for crowds |
| `js/pets.js`, `js/bosses.js` | Servitor and raid boss models |
| `js/moves.js`, `js/crowd.js` | Motion clips on the hero skeleton, weapon kits, and the same clips baked for crowds of humanoid monsters |
| `js/view.js`, `js/fx.js` | Scene, camera and effects |
| `js/gfx.js`, `js/models.js`, `js/world.js`, `js/post.js` | Geometry, props, terrain and post-processing |
| `js/main.js`, `js/icons.js`, `js/audio.js` | Interface, icon lookup and sound |
| `tools/icons.html`, `tools/art.js` | Open the page to draw `img/icons.webp` and `img/faces.webp` again |
| `tools/jobs.html` | Open the page to draw `img/jobs.webp`, the full-body figures on the class transfer cards |
| `tools/body.mjs` | Builds `img/bodies/` (nine race bodies, a goblin body and a light mesh for humanoid monsters) from the MakeHuman base mesh and targets |
| `tools/moves.mjs` | Transfers the Mesh2Motion clips onto the game skeleton and packs them into `img/moves.bin` |
| `js/scenery.js` | Trees, houses, ruins, walls and landmarks of every zone, and their shared material |
| `tools/scenery.mjs` | Packs the Poly Haven wall, roof, wood and leaf textures into `img/props-a.webp` and `img/props-n.webp` |
| `tools/textures.mjs` | Packs the Poly Haven materials into `img/ground/` |
| `tools/relief.js`, `tools/gear.js`, `tools/skill.js` | The painter, the item drawings and the skill drawings |

Armor, weapons, monsters, props and sound are generated in code; bodies and ground materials come from the CC0 sources below. The 554 item and skill icons and 58 class portraits are drawn by `tools/icons.html` in the manner of the old Lineage 2 icons. The 98 profession figures are the game's own hero models, drawn by `tools/jobs.html`. They are original drawings, not copies of the game's files.

## Credits

- [Three.js](https://threejs.org/) (MIT).
- Fonts: Alegreya Sans and Marcellus SC from Google Fonts.
- Hero and humanoid monster bodies: the [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh and body targets (CC0), reshaped for each race.
- Human motion clips from [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app) (animations are CC0), transferred onto the game skeleton.
- Ground and material textures from [Poly Haven](https://polyhaven.com/) (CC0): leafy_grass, brown_mud_dry, mossy_cobblestone, grass_path_3, brown_mud_rocks_01, rock_tile_floor, brown_mud_03, sparse_grass, large_sandstone_blocks_01, red_mud_stones, rocky_trail_02, dry_riverbed_rock, rock_boulder_dry, brown_leather, rough_linen, rusty_metal_04, bark_brown_02, hessian_230.
- Scenery textures from [Poly Haven](https://polyhaven.com/) (CC0): bark_brown_02, rough_block_wall, yellow_stone_wall, rock_face_03, grey_roof_tiles_02, weathered_planks, worn_plaster_wall, stone_brick_wall_001, rusty_metal_grid, thatch_roof_angled, white_plaster_rough_01, and leaf atlases of the models island_tree_01, fir_sapling_medium and jacaranda_tree.
