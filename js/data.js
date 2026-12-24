export const FINAL_AT = 510;
export const LABELS = { dmg: 'Power', cd: 'Reuse', n: 'Count', r: 'Radius', jumps: 'Jumps', slow: 'Slow', dur: 'Duration', len: 'Length', stun: 'Stun', fear: 'Fear', burn: 'Burn per second', bleed: 'Bleed per second', poison: 'Poison per second', power: 'Your damage', amp: 'Damage they take', weak: 'Weaker blows', crit: 'Critical chance', heal: 'Heals', leech: 'Life per foe', life: 'Lasts', gain: 'Bonus' };
export const RARITY = [
  { name: 'Common', mul: 1, bonus: 0, color: '#b9c7b8' }, { name: 'Rare', mul: 1.35, bonus: .1, color: '#5cc4ff' },
  { name: 'Epic', mul: 1.8, bonus: .22, color: '#d583ff' }, { name: 'Legendary', mul: 2.4, bonus: .4, color: '#ffb52e' }
];
export const FOES = {
  mudling: { hp: 14, speed: 2.7, dmg: 7, r: .55, xp: 1 }, bristle: { hp: 20, speed: 4.5, dmg: 8, r: .7, xp: 2 }, footman: { hp: 36, speed: 2.9, dmg: 11, r: .6, xp: 3 },
  bat: { hp: 12, speed: 5.3, dmg: 6, r: .5, xp: 1 }, husk: { hp: 120, speed: 1.8, dmg: 18, r: 1.1, xp: 7 }, acolyte: { hp: 30, speed: 2.5, dmg: 9, r: .55, xp: 4, shoot: 3.4 },
  pyre: { hp: 26, speed: 4, dmg: 22, r: .65, xp: 4 }, drummer: { hp: 70, speed: 2.4, dmg: 10, r: .7, xp: 8 }, knight: { hp: 105, speed: 2.8, dmg: 20, r: .75, xp: 9 }
};
export const AFFIX = {
  swift: { name: 'Swift', color: 0xffe15a }, frost: { name: 'Frozen', color: 0x6fd0ff }, volatile: { name: 'Volatile', color: 0xff6a2a }, split: { name: 'Splitting', color: 0x9dff6a }, warded: { name: 'Warded', color: 0xd9a8ff }, leech: { name: 'Vampiric', color: 0xff3a55 }
};
export const BOSSES = {
  queenant: { name: 'Queen Ant', title: 'Mother of the Ant Nest', hp: 1, speed: 3.1, dmg: 20, r: 1.8, acts: ['charge', 'fan', 'slam', 'charge', 'ring'], rage: ['charge', 'charge', 'fan', 'ring', 'summon'] },
  core: { name: 'Core', title: 'The heart of Cruma Tower', hp: 1.1, speed: 2.1, dmg: 27, r: 2, acts: ['slam', 'leap', 'rain', 'summon'], rage: ['leap', 'shock', 'rain', 'leap', 'slam'] },
  orfen: { name: 'Orfen', title: 'Mistress of the Sea of Spores', hp: .95, speed: 3.3, dmg: 22, r: 1.8, acts: ['shock', 'webs', 'spiral', 'summon'], rage: ['shock', 'spiral', 'charge', 'shock', 'webs'] },
  antharas: { final: true, name: 'Antharas', title: 'The Land Dragon', hp: 1, speed: 3, dmg: 29, r: 2.4, acts: ['breath', 'rain', 'leap', 'ring', 'spiral'], rage: ['breath', 'shock', 'leap', 'spiral', 'rain', 'summon'] },
  baium: { final: true, name: 'Baium', title: 'The emperor in the Tower of Insolence', hp: .96, speed: 3, dmg: 29, r: 2.1, acts: ['slam', 'shock', 'leap', 'spiral', 'rain'], rage: ['charge', 'shock', 'spiral', 'leap', 'rain', 'summon'] }
};
export const ZONES = [
  { id: 'moor', name: 'Talking Island', text: 'Green hills, orcs and wolves', hard: 1.08, mode: 0, ground: ['#4f6b26', '#7f8f34', '#3a5522', '#7d7264'], mist: 0x9ab8b0, air: 0xd8ff7a, foes: ['mudling', 'bristle', 'bat', 'footman', 'acolyte', 'pyre', 'husk', 'drummer', 'knight'], bosses: ['queenant', 'orfen', 'core'], finals: ['antharas'],
    calls: { swarm: 'The spiders are swarming', ring: 'The orcs have you surrounded', march: 'The orc warband marches' },
    cast: { mudling: ['Goblin Scout', 'goblin'], bristle: ['Elder Wolf', 'wolf'], bat: ['Blade Spider', 'blade'], footman: ['Orc Grunt', 'orc'], acolyte: ['Orc Archer', 'orcArcher'], pyre: ['Crasher', 'crasher'], husk: ['Stone Golem', 'stoneGolem'], drummer: ['Werewolf Chieftain', 'werewolf'], knight: ['Orc Fighter Leader', 'orcLeader'] } },
  { id: 'quarry', name: 'Ruins of Despair', text: 'Old stones and the undead', hard: 1.28, mode: 1, ground: ['#7a6a3e', '#9c8850', '#5c5a32', '#b0a080'], mist: 0xb8a888, air: 0xffc46a, foes: ['mudling', 'footman', 'pyre', 'husk', 'bat', 'bristle', 'drummer', 'acolyte', 'knight'], bosses: ['core', 'queenant', 'orfen'], finals: ['baium'],
    calls: { swarm: 'Bats pour out of the ruins', ring: 'Skeletons rise all around you', march: 'The dead are marching' },
    cast: { mudling: ['Ruin Imp', 'imp'], bristle: ['Brown Bear', 'bear'], bat: ['Ruin Bat', 'bat', 1], footman: ['Skeleton Infantryman', 'skeleton'], acolyte: ['Wandering Eye', 'wanderEye'], pyre: ['Poison Spider', 'poison'], husk: ['Zombie Warrior', 'zombie'], drummer: ['Undead Priest', 'priest'], knight: ['Veelan Bugbear Warrior', 'bugbear'] } },
  { id: 'citadel', name: 'Cruma Tower', text: 'Marsh below the tower', hard: 1.34, mode: 2, ground: ['#2f5a50', '#47786a', '#2a5a3c', '#7a9490'], mist: 0x8fc4cc, air: 0x9fd8ff, foes: ['mudling', 'bat', 'footman', 'acolyte', 'knight', 'bristle', 'pyre', 'husk', 'drummer'], bosses: ['orfen', 'core', 'queenant'], finals: ['antharas', 'baium'],
    calls: { swarm: 'The wasps are coming', ring: 'Stakatos have you surrounded', march: 'The tower guard marches' },
    cast: { mudling: ['Giant Crimson Ant', 'ant'], bristle: ['Dire Wolf', 'direWolf'], bat: ['Stinger Wasp', 'wasp', 1], footman: ['Marsh Stakato Soldier', 'stakato'], acolyte: ['Monster Eye Gazer', 'gazerEye'], pyre: ['Giant Mist Leech', 'leech'], husk: ['Perum', 'perum'], drummer: ['Toad Lord', 'toadLord'], knight: ['Death Knight', 'deathKnight'] } }
];
export const VIGILS = ['Harbingers of War', 'Age of Splendor', 'Rise of Darkness', 'Scions of Destiny', 'Oath of Blood'];
export const RELICS = {
  ember: { name: 'Red Soul Crystal', r: 1, text: 'Slain foes have a 12% chance to explode.' }, tear: { name: 'Blue Soul Crystal', r: 1, text: 'Slowed or stunned foes take 30% more damage.' }, thread: { name: 'Metallic Thread', r: 1, text: 'Critical hits leap to one more foe.' },
  crack: { name: 'Oriharukon Ore', r: 0, text: 'When hurt, answer with a shockwave. Once every 5 seconds.' }, coin: { name: 'Coin of Luck', r: 0, text: 'Adena is doubled. +1% damage for every 20 adena held, up to 40%.' }, fang: { name: 'Varool Fang', r: 0, text: '+45% damage to foes above 80% HP.' },
  ribbon: { name: 'Mark of Duelist', r: 2, text: 'Lesser foes below 14% HP die at once.' }, crown: { name: 'Royal Circlet', r: 2, text: '+40% damage, but a quarter less HP.' }, seal: { name: 'Seal of Gnosis', r: 2, text: 'Level-ups offer a fourth choice.' },
  bone: { name: 'Animal Bone', r: 0, text: 'After a dash, +50% damage for 2 seconds.' }, leech: { name: 'Healing Potion', r: 1, text: 'Every 14 kills restore 3 HP.' }, jar: { name: 'Spirit Ore', r: 1, text: 'Every 2.5 seconds lightning strikes three foes.' },
  stone: { name: 'Stone of Purity', r: 1, text: 'Blocks one hit completely every 11 seconds.' }, shard: { name: 'Haste Potion', r: 1, text: '+12% skill speed and 30% faster ultimate.' }, quiver: { name: 'Compressed Soulshots', r: 0, text: 'Half of all soulshots are not spent.' },
  palm: { name: 'Giant\'s Codex', r: 1, text: '+22% area.' }, foot: { name: 'Rabbit Ears', r: 0, text: 'Much better luck, and +8% move speed.' }, mirror: { name: 'Echo Crystal', r: 2, text: 'Skills have a 16% chance to fire twice.' },
  quill: { name: 'Blessed Scroll of Resurrection', r: 3, text: 'Rise once from death with a burst of fire.' }, dagger: { name: 'Green Soul Crystal', r: 2, text: 'Critical hits deal triple damage. +8% critical chance.' }, gaunt: { name: 'Ogre Power Gauntlet', r: 0, text: '+12% damage and double knockback.' },
  bloom: { name: 'Enria', r: 1, text: '+35 max HP and +1 HP per second.' }, oath: { name: 'Seal of Strife', r: 2, text: '+3% damage for every foe within 6 paces, up to 60%.' }, torch: { name: 'Asofe', r: 1, text: 'Your hits set foes alight.' }, lens: { name: 'Book of Giants', r: 3, text: 'Every card is at least Rare.' }
};
export const FORGE = {
  edge: { name: 'STR dye', text: '+4% damage', max: 5, cost: 60 }, hide: { name: 'CON dye', text: '+8 HP', max: 5, cost: 50 }, boots: { name: 'DEX dye', text: '+2% move speed', max: 5, cost: 50 }, purse: { name: 'Adena pouch', text: '+10% adena', max: 5, cost: 70 },
  drum: { name: 'MEN dye', text: '+6% faster ultimate', max: 5, cost: 80 }, charm: { name: 'Lucky charm', text: '+10% better finds', max: 5, cost: 90 }, tome: { name: 'WIT dye', text: '+4% experience', max: 5, cost: 80 }, reroll: { name: 'Dice', text: '+1 reroll per run', max: 3, cost: 120 },
  kit: { name: 'Newbie coupon', text: 'Start with a Rare weapon and armor', max: 1, cost: 250 },
  relic: { name: 'Dwarven warehouse', text: 'Start with a relic of your choice', max: 1, cost: 350 }, wind: { name: 'Scroll of Resurrection', text: 'Rise once per run', max: 1, cost: 400 }
};
export const DEEDS = {
  boss: { name: 'Raid boss slayer', text: 'Bring down any raid boss', gain: 60 }, dawn: { name: 'Dragon slayer', text: 'Beat a final boss', gain: 200 }, job1: { name: 'First class transfer', text: 'Reach level 20 and take a profession', gain: 60 }, job2: { name: 'Second class transfer', text: 'Reach level 40 and take the second profession', gain: 150 }, jobs9: { name: 'Path of many', text: 'Take nine different second professions', gain: 400 }, legend: { name: 'Epic drop', text: 'Wear a legendary item', gain: 120 },
  kills2k: { name: 'Grinder', text: 'Fell 2,000 foes in one run', gain: 100 }, streak: { name: 'Full buff', text: 'Fell 300 foes without being hurt', gain: 100 }, relic6: { name: 'Collector', text: 'Carry six relics at once', gain: 100 }, dressed: { name: 'Full set', text: 'Fill all seven gear slots', gain: 60 }, trial: { name: 'Trial of the Challenger', text: 'Finish a trial circle', gain: 50 }, alldawn: { name: 'Hero of Aden', text: 'Win in every land', gain: 400 }
};
