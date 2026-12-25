export const BODY = { k: 1, at(l) { this.k = 1 + (l - 1) * .16; } };
export const vit = (s, v) => { if (s !== 'hp' && s !== 'barrier' && s !== 'regen') return v; const q = v * BODY.k; return q < 10 ? +q.toFixed(1) : Math.round(q); };
export const FINAL_AT = 510;
export const LABELS = { dmg: 'Power', cd: 'Reuse', n: 'Count', r: 'Radius', jumps: 'Jumps', slow: 'Slow', dur: 'Duration', len: 'Length', stun: 'Stun', fear: 'Fear', burn: 'Burn per second', bleed: 'Bleed per second', poison: 'Poison per second', power: 'Your damage', amp: 'Damage they take', weak: 'Weaker blows', crit: 'Critical chance', heal: 'Heals', leech: 'Life per foe', life: 'Lasts', gain: 'Bonus' };
export const RARITY = [
  { name: 'Common', mul: 1, bonus: 0, color: '#b9c7b8' }, { name: 'Rare', mul: 1.35, bonus: .1, color: '#5cc4ff' },
  { name: 'Epic', mul: 1.8, bonus: .22, color: '#d583ff' }, { name: 'Legendary', mul: 2.4, bonus: .4, color: '#ffb52e' }
];
export const FOES = {
  mudling: { hp: 14, speed: 2.7, dmg: 7, r: .55, xp: 1 }, bristle: { hp: 20, speed: 4.5, dmg: 8, r: .7, xp: 2 }, footman: { hp: 36, speed: 2.9, dmg: 11, r: .6, xp: 3 },
  bat: { hp: 12, speed: 5.3, dmg: 6, r: .5, xp: 1 }, husk: { hp: 120, speed: 1.8, dmg: 18, r: 1.1, xp: 7 }, acolyte: { hp: 30, speed: 2.5, dmg: 9, r: .55, xp: 4, shoot: 3.4 },
  pyre: { hp: 26, speed: 4, dmg: 22, r: .65, xp: 4 }, drummer: { hp: 70, speed: 2.4, dmg: 10, r: .7, xp: 8 }, knight: { hp: 105, speed: 2.8, dmg: 16, r: .75, xp: 9 }
};
export const AFFIX = {
  swift: { name: 'Swift', color: 0xffe15a }, frost: { name: 'Frozen', color: 0x6fd0ff }, volatile: { name: 'Volatile', color: 0xff6a2a }, split: { name: 'Splitting', color: 0x9dff6a }, warded: { name: 'Warded', color: 0xd9a8ff }, leech: { name: 'Vampiric', color: 0xff3a55 }
};
export const BOSSES = {
  queenant: { name: 'Queen Ant', title: 'Mother of the Ant Nest', hp: 1, speed: 3.1, dmg: 20, r: 1.8, acts: ['charge', 'fan', 'slam', 'charge', 'ring'], rage: ['charge', 'charge', 'fan', 'ring', 'summon'] },
  core: { name: 'Core', title: 'Guardian of the inner machine', hp: 1.1, speed: 2.1, dmg: 27, r: 2, acts: ['slam', 'leap', 'rain', 'summon'], rage: ['leap', 'shock', 'rain', 'leap', 'slam'] },
  orfen: { name: 'Orfen', title: 'Mistress of the Sea of Spores', hp: .95, speed: 3.3, dmg: 22, r: 1.8, acts: ['shock', 'webs', 'spiral', 'summon'], rage: ['shock', 'spiral', 'charge', 'shock', 'webs'] },
  antharas: { final: true, name: 'Antharas', title: 'The Land Dragon', hp: 1, speed: 3, dmg: 29, r: 2.4, acts: ['breath', 'rain', 'leap', 'ring', 'spiral'], rage: ['breath', 'shock', 'leap', 'spiral', 'rain', 'summon'] },
  baium: { final: true, name: 'Baium', title: 'The emperor in the Tower of Insolence', hp: .96, speed: 3, dmg: 29, r: 2.1, acts: ['slam', 'shock', 'leap', 'spiral', 'rain'], rage: ['charge', 'shock', 'spiral', 'leap', 'rain', 'summon'] }
};
export const ZONES = [
  { id: 'moor', name: 'Talking Island', text: 'Green hills, orcs and wolves', hard: 1.08, mode: 0, ground: ['#5c6a32', '#7a8340', '#455528', '#776c4c'], tint: [[.36, .66, .3], [.8, .78, .66], [.8, .8, .74]], mist: 0x9ab8b0, air: 0xd8ff7a, foes: ['mudling', 'bristle', 'bat', 'footman', 'acolyte', 'pyre', 'husk', 'drummer', 'knight'], bosses: ['queenant', 'orfen', 'core'], finals: ['antharas'],
    calls: { swarm: 'The spiders are swarming', ring: 'The orcs have you surrounded', march: 'The orc warband marches' },
    cast: { mudling: ['Goblin Scout', 'goblin'], bristle: ['Elder Wolf', 'wolf'], bat: ['Blade Spider', 'blade'], footman: ['Orc Grunt', 'orc'], acolyte: ['Orc Archer', 'orcArcher'], pyre: ['Crasher', 'crasher'], husk: ['Stone Golem', 'stoneGolem'], drummer: ['Werewolf Chieftain', 'werewolf'], knight: ['Orc Fighter Leader', 'orcLeader'] } },
  { id: 'quarry', name: 'Ruins of Despair', text: 'Old stones and the undead', hard: 1.28, mode: 1, ground: ['#6b6243', '#857a52', '#544f36', '#7f7562'], tint: [[.8, .83, .74], [.92, .91, .86], [.68, .67, .61]], mist: 0xb8a888, air: 0xffc46a, foes: ['mudling', 'footman', 'pyre', 'husk', 'bat', 'bristle', 'drummer', 'acolyte', 'knight'], bosses: ['core', 'queenant', 'orfen'], finals: ['baium'],
    calls: { swarm: 'Bats pour out of the ruins', ring: 'Skeletons rise all around you', march: 'The dead are marching' },
    cast: { mudling: ['Ruin Imp', 'imp'], bristle: ['Brown Bear', 'bear'], bat: ['Ruin Bat', 'bat', 1], footman: ['Skeleton Infantryman', 'skeleton'], acolyte: ['Wandering Eye', 'wanderEye'], pyre: ['Poison Spider', 'poison'], husk: ['Zombie Warrior', 'zombie'], drummer: ['Undead Priest', 'priest'], knight: ['Veelan Bugbear Warrior', 'bugbear'] } },
  { id: 'citadel', name: 'Cruma Tower', text: 'Marsh below the tower', hard: 1.34, mode: 2, ground: ['#434a38', '#56603f', '#37452f', '#74786f'], tint: [[.62, .95, .86], [.62, 1.3, 1.5], [.55, .72, 1.02]], mist: 0x8fc4cc, air: 0x9fd8ff, foes: ['mudling', 'bat', 'footman', 'acolyte', 'knight', 'bristle', 'pyre', 'husk', 'drummer'], bosses: ['orfen', 'core', 'queenant'], finals: ['antharas', 'baium'],
    calls: { swarm: 'The wasps are coming', ring: 'Stakatos have you surrounded', march: 'The tower guard marches' },
    cast: { mudling: ['Giant Crimson Ant', 'ant'], bristle: ['Dire Wolf', 'direWolf'], bat: ['Stinger Wasp', 'wasp', 1], footman: ['Marsh Stakato Soldier', 'stakato'], acolyte: ['Monster Eye Gazer', 'gazerEye'], pyre: ['Giant Mist Leech', 'leech'], husk: ['Perum', 'perum'], drummer: ['Toad Lord', 'toadLord'], knight: ['Death Knight', 'deathKnight'] } },
  { id: 'valley', name: 'Dragon Valley', text: 'Dusty canyon of the land dragon', hard: 1.36, mode: 3, ground: ['#745740', '#94775a', '#574030', '#6c5e50'], tint: [[.66, .92, 1.02], [.68, .86, .92], [.56, .8, .9]], mist: 0xcab496, air: 0xffc890, foes: ['mudling', 'bat', 'footman', 'bristle', 'acolyte', 'pyre', 'husk', 'drummer', 'knight'], bosses: ['orfen', 'queenant', 'core'], finals: ['antharas'],
    calls: { swarm: 'Harpies dive from the cliffs', ring: 'Cave Servants have you surrounded', march: 'The guard of Antharas marches' },
    cast: { mudling: ['Wyrm', 'wyrm'], bristle: ['Windsus', 'windsus'], bat: ['Harpy', 'harpy', 1], footman: ['Cave Servant', 'caveServant'], acolyte: ['Medusa', 'medusa'], pyre: ['Shackle', 'shackle'], husk: ['Hunter Gargoyle', 'gargoyle'], drummer: ['Malruk Succubus', 'succubus'], knight: ['Headless Knight', 'headless'] } }
];
export const BUFFS = {
  might: ['Might', 'p_might', '12% more damage', { dmg: 12 }], shield: ['Shield', 'p_shield', '15% less damage taken', { guard: 18 }], windwalk: ['Wind Walk', 'p_wind_walk', '10% faster feet', { speed: 10 }], empower: ['Empower', 'p_empower', '12% more damage', { dmg: 12 }],
  haste: ['Haste', 'p_haste', '15% faster attacks', { aspd: 15 }], focus: ['Focus', 'p_focus', '8% critical chance', { crit: 8 }], whisper: ['Death Whisper', 'p_death_whisper', '35% stronger critical hits', { critd: 35 }], acumen: ['Acumen', 'p_acumen', '12% faster skills', { cd: 12 }], concentration: ['Concentration', 'p_concentration', '8% larger areas', { area: 8 }], body: ['Bless the Body', 'p_bless_the_body', '40 more health', { hp: 40 }],
  fury: ['Berserker Spirit', 'p_berserker_spirit', '35% more damage', { dmg: 35 }], fleet: ['Greater Wind Walk', 'p_wind_walk', 'much faster feet and skills', { speed: 25, cd: 20 }], aegis: ['Magic Barrier', 'p_magic_barrier', 'half damage taken', { guard: 100 }], fortune: ['Blessing of Einhasad', 's_holy_blessing', 'double experience', { xp: 100 }]
};
export const BLESS = [{ body: ['might', 'shield', 'windwalk'], mind: ['empower', 'shield', 'windwalk'], t: 150 }, { body: ['haste', 'focus', 'whisper', 'body'], mind: ['acumen', 'concentration', 'focus', 'body'], t: 100 }];
export const HUNTS = {
  moor: [['Brigands Sweep', 'mudling', 'Goblin Necklace'], ['Bring Wolf Pelts', 'bristle', 'Wolf Pelt'], ['Tarantula\u2019s Spider Silk', 'bat', 'Spider Silk'], ['Hunt the Orcs', 'footman', 'Orc Amulet'], ['Collect Arrowheads', 'acolyte', 'Orcish Arrowhead'], ['Shards of Golem', 'husk', 'Golem Shard'], ['Skirmish with the Werewolves', 'drummer', 'Werewolf Head'], ['Invaders of the Holy Land', 'knight', 'Orc Leader Insignia']],
  quarry: [['Offspring of Nightmares', 'mudling', 'Imp Horn'], ['Grim Collector', 'footman', 'Skeleton Skull'], ['Sweetest Venom', 'pyre', 'Venom Sac'], ['Scent of Death', 'husk', 'Zombie Skin'], ['Dark Winged Spies', 'bat', 'Bat Fang'], ['Rancher\u2019s Plea', 'bristle', 'Bear Hide'], ['Bones Tell the Future', 'drummer', 'Bone Fragment'], ['Vanquish Remnants', 'knight', 'Cross Badge']],
  citadel: [['Destroy Plague Carriers', 'mudling', 'Ant Mandible'], ['Catch the Wind', 'bat', 'Wasp Wing'], ['Sea of Spores Fever', 'footman', 'Stakato Shell'], ['Trade with the Ivory Tower', 'acolyte', 'Gazer Eye'], ['Reclaim the Land', 'knight', 'Old Crest'], ['Collector\u2019s Dream', 'bristle', 'Dire Wolf Fang'], ['Blood Fiend', 'pyre', 'Leech Blood'], ['Adept of Taste', 'drummer', 'Toad Lord Back Skin']],
  valley: [['Trial of the Seeker', 'acolyte', 'Medusa Scale'], ['Test of the Summoner', 'mudling', 'Wyrm Talon'], ['Testimony of Trust', 'bristle', 'Windsus Mane'], ['Arrow of Vengeance', 'bat', 'Harpy Feather'], ['Trial of the Scholar', 'pyre', 'Shackle Scalp'], ['Coin of Magic', 'knight', 'Blood Dragon Coin'], ['Song of the Hunter', 'footman', 'Cave Servant Mark'], ['Audience with the Land Dragon', 'husk', 'Gargoyle Fragment']]
};
export const VIGILS = ['Harbingers of War', 'Age of Splendor', 'Rise of Darkness', 'Scions of Destiny', 'Oath of Blood'];
export const FORGE = {
  edge: { name: 'STR dye', text: '+3% damage', max: 5, cost: 60 }, hide: { name: 'CON dye', text: '+8 HP', max: 5, cost: 50 }, boots: { name: 'DEX dye', text: '+2% move speed', max: 5, cost: 50 }, purse: { name: 'Adena pouch', text: '+10% adena', max: 5, cost: 70 },
  drum: { name: 'MEN dye', text: '+6% faster ultimate', max: 5, cost: 80 }, charm: { name: 'Lucky charm', text: '+10% better finds', max: 5, cost: 90 }, tome: { name: 'WIT dye', text: '+4% experience', max: 5, cost: 80 }, reroll: { name: 'Dice', text: '+1 reroll per run', max: 3, cost: 120 },
  kit: { name: 'Newbie coupon', text: 'Start with a Rare weapon and armor', max: 1, cost: 250 },
  depot: { name: 'Dwarven warehouse', text: 'Start with one of three items, one of them Epic', max: 1, cost: 350 }, wind: { name: 'Scroll of Resurrection', text: 'Rise once per run', max: 1, cost: 400 }
};
export const DEEDS = {
  boss: { name: 'Raid boss slayer', text: 'Bring down any raid boss', gain: 60 }, dawn: { name: 'Dragon slayer', text: 'Beat a final boss', gain: 200 }, job1: { name: 'First class transfer', text: 'Reach level 20 and take a profession', gain: 60 }, job2: { name: 'Second class transfer', text: 'Reach level 40 and take the second profession', gain: 150 }, jobs9: { name: 'Path of many', text: 'Take nine different second professions', gain: 400 }, legend: { name: 'Epic drop', text: 'Wear a legendary item', gain: 120 },
  party: { name: 'Looking for party', text: 'Take a companion into your party', gain: 60 },
  field: { name: 'Field raid', text: 'Bring down a field raid boss with its guard', gain: 60 },
  pk: { name: 'Headhunter', text: 'Defeat a player killer', gain: 80 },
  hunt8: { name: 'Quest journal', text: 'Finish 8 hunting quests in one run', gain: 80 },
  kills2k: { name: 'Grinder', text: 'Fell 2,000 foes in one run', gain: 100 }, streak: { name: 'Full buff', text: 'Fell 300 foes without being hurt', gain: 100 }, suit: { name: 'Full set', text: 'Wear a helmet, armor, gloves and boots of one grade', gain: 100 }, dressed: { name: 'Fully dressed', text: 'Fill all ten gear slots', gain: 60 }, trial: { name: 'Trial of the Challenger', text: 'Finish a trial circle', gain: 50 }, alldawn: { name: 'Hero of Aden', text: 'Win in every land', gain: 400 }
};
export const TOWNS = {
  moor: {
    props: [['house', 9.8, -12.6, -.38], ['house', -18.5, -2, 1.35], ['house', 19, -3.5, -1.3], ['shrine', .4, -21, 0], ['well', 6.4, 2.6, .4], ['cart', 12.2, -5.6, 1.9], ['lantern', -4.9, -7.4, .4], ['lantern', 5.2, -7.8, 2.6], ['lantern', -9.6, 3.4, 0], ['lantern', 10.4, 4.6, 3], ['fence', -12.6, 6.6, .5], ['fence', 13.8, 7.2, -.5], ['bloom', -6.6, -5, 1], ['bloom', 14.6, -8.4, 2]],
    guide: [-3.4, -3.8], folk: [{ name: 'Dorin', shop: 'Soulshot: No Grade', cls: 'warsmith', g: 1, x: -4.6, z: 3.9, a: 2.3, sit: 1 }, { name: 'Brunhild', shop: 'Iron Ore, Coal, Thread', cls: 'bounty_hunter', g: 0, x: 2.9, z: 4.3, a: -2.6, sit: 2 }, { name: 'Celvin', shop: 'WTB Animal Bone', buy: 1, cls: 'hawkeye', g: 1, x: -10, z: -2.2, a: 1.4, sit: 2 }, { name: 'Roxxy', title: 'Gatekeeper', cls: 'elder', g: 1, x: 3.6, z: -5.2, a: -.35, bare: 1 }, { name: 'Leon', title: 'Guard', cls: 'warlord', g: 1, x: -7.4, z: 1.2, a: -.9, guard: 1 }, { name: 'Arnold', title: 'Guard', cls: 'warlord', g: 1, x: 8.2, z: -1.4, a: .8, guard: 1 }]
  },
  quarry: {
    props: [['brazier', -4.6, -6, 0], ['brazier', 5.4, -6.4, 0], ['brazier', -8.8, 3.6, 0], ['brazier', 9, 4, 0], ['swall', 11.6, -9.6, -.7], ['swall', 14.6, -1.6, 1.4], ['pillar2', 3.2, -12, 0], ['pillar', 8.4, -12.4, 0]],
    guide: [-3.4, -3.8], folk: [{ name: 'Hordin', shop: 'Greater Healing Potion', cls: 'warsmith', g: 1, x: -4.4, z: 3.9, a: 2.4, sit: 1 }, { name: 'Raskel', shop: 'WTB Stem, Varnish', buy: 1, cls: 'treasure_hunter', g: 1, x: 4.2, z: 4.1, a: -2.5, sit: 2 }, { name: 'Praga', title: 'Guard', cls: 'warlord', g: 1, x: -7.2, z: 1.4, a: -.9, guard: 1 }, { name: 'Curtis', title: 'Guard', cls: 'warlord', g: 1, x: 7.8, z: -2, a: .8, guard: 1 }]
  },
  citadel: {
    props: [['portal', 9.6, -12, -.4], ['brazier', -4.4, -6.2, 0], ['brazier', 4.6, -6.6, 0], ['brazier', -9, 3.8, 0], ['brazier', 9.4, 3.6, 0], ['gwall', 15.4, -2.6, 1.4], ['gcol2', 1.4, -13, 0]],
    guide: [-3.4, -3.8], folk: [{ name: 'Baldur', shop: 'Soulshot: C Grade', cls: 'bounty_hunter', g: 2, x: -4.4, z: 3.9, a: 2.4, sit: 2 }, { name: 'Ossian', shop: 'WTB Mithril Ore', buy: 1, cls: 'gladiator', g: 2, x: 4.4, z: 4.1, a: -2.5, sit: 1 }, { name: 'Mozella', title: 'Gatekeeper', cls: 'elder', g: 3, x: 5.4, z: -5.6, a: -.4, bare: 1 }, { name: 'Lorain', title: 'Researcher', cls: 'warsmith', g: 0, x: -6.8, z: .8, a: .9 }]
  },
  valley: {
    props: [['camp', 11, -11.5, -.5], ['brazier', -4.4, -6.2, 0], ['brazier', 4.6, -6.6, 0], ['brazier', -9, 3.8, 0], ['brazier', 9.4, 3.6, 0], ['tusks', -7.2, -7.4, .4], ['tusks', 14.6, 1.6, 2.6]],
    guide: [-3.4, -3.8], folk: [{ name: 'Dunning', shop: 'Soulshot: B Grade', cls: 'warsmith', g: 3, x: -4.4, z: 3.9, a: 2.4, sit: 1 }, { name: 'Velthas', shop: 'WTB Stone of Purity', buy: 1, cls: 'abyss_walker', g: 3, x: 4.4, z: 4.1, a: -2.5, sit: 2 }, { name: 'Theodric', title: 'Eternal Watchman of Antharas', cls: 'paladin', g: 0, x: 5.4, z: -4.6, a: -.4, bare: 1 }, { name: 'Clarissa', title: 'Gatekeeper', cls: 'spellsinger', g: 2, x: -6.8, z: .4, a: .9, bare: 1 }]
  }
};
export const PARTY_AT = [10, 30], ROLES = { heal: 'Healer', tank: 'Tank', buff: 'Buffer', deal: 'Damage dealer' };
export const MATES = {
  bishop: { role: 'heal', heal: .12, does: 'Heals you when you are hurt and raises fallen party members twice as fast.' },
  elder: { role: 'heal', heal: .09, mods: { zeal: 25 }, does: 'Heals you when you are hurt. Recharge fills your MP faster.' },
  shillien_elder: { role: 'heal', heal: .09, mods: { leech: .3 }, does: 'Heals you when you are hurt. Vampiric Rage gives life back for every kill.' },
  paladin: { role: 'tank', mods: { guard: 12 }, does: 'Aggression pulls foes away from you. Holds the front line.' },
  temple_knight: { role: 'tank', mods: { guard: 12 }, does: 'Aggression pulls foes away from you. Holds the front line.' },
  dark_avenger: { role: 'tank', mods: { guard: 12 }, does: 'Aggression pulls foes away from you. Holds the front line.' },
  shillien_knight: { role: 'tank', mods: { guard: 12 }, does: 'Aggression pulls foes away from you. Holds the front line.' },
  prophet: { role: 'buff', mods: { dmg: 7, guard: 14, speed: 4 }, does: 'Might, Shield and Wind Walk stay on you while the Prophet stands.' },
  swordsinger: { role: 'buff', mods: { guard: 12, crit: 6, speed: 4 }, does: 'Song of Earth, Song of Hunter and Song of Wind stay on you while the Swordsinger stands.' },
  bladedancer: { role: 'buff', mods: { dmg: 7, critd: 25, aspd: 6 }, does: 'Dance of Warrior, Dance of Fire and Dance of Fury stay on you while the Bladedancer stands.' },
  warcryer: { role: 'buff', mods: { dmg: 6, aspd: 12 }, does: 'Chant of Battle and Chant of Fury stay on you while the Warcryer stands.' },
  hawkeye: { role: 'deal', does: 'Shoots from afar. Hits bosses hard.', raid: 1.5 },
  silver_ranger: { role: 'deal', does: 'Shoots from afar. Hits bosses hard.', raid: 1.5 },
  sorcerer: { role: 'deal', area: 1, does: 'Throws fire into the thick of the crowd.', c: 0xff7a33 },
  spellsinger: { role: 'deal', area: 1, does: 'Throws ice into the thick of the crowd.', c: 0x8fdcff },
  treasure_hunter: { role: 'deal', does: 'Backstabs whatever comes close. Hits bosses hard.', raid: 1.5 },
  destroyer: { role: 'deal', wide: 1, does: 'Wide blows with a two-handed sword.' },
  bounty_hunter: { role: 'deal', wide: 1, mods: { silver: 15 }, does: 'Fights beside you and spoils foes for extra adena.' }
};
export const PK_AT = [192, 404], PKS = [
  { rogue: ['stab', 'Mortal Blow'], assassin: ['stab', 'Mortal Blow'], elven_scout: ['bow', 'Power Shot'], orc_raider: ['sweep', 'Power Smash'], wizard: ['nuke', 'Blaze', 0xff7a33] },
  { treasure_hunter: ['stab', 'Backstab'], abyss_walker: ['stab', 'Backstab'], hawkeye: ['bow', 'Double Shot'], phantom_ranger: ['bow', 'Double Shot'], destroyer: ['sweep', 'Fatal Strike', 'Whirlwind'], gladiator: ['sweep', 'Sonic Blaster', 'Triple Slash'], sorcerer: ['nuke', 'Prominence', 0xff7a33], spellhowler: ['nuke', 'Hurricane', 0xb8c8ff] }
];
export const PKNAMES = [['Kargath', 'Morvane', 'Drakthor', 'Zeyrus', 'Skarn'], ['Vexira', 'Malyce', 'Nyxara']];
export const NICKS = [['Aldren', 'Sylvain', 'Toral', 'Varek', 'Doriath', 'Gromkar', 'Orsted', 'Rurik', 'Calder', 'Theron'], ['Mirelle', 'Nerissa', 'Kessa', 'Ilmara', 'Ysolde', 'Nymeth', 'Selka', 'Thessaly', 'Liriel', 'Amarys']];
export const CHAT = {
  shout: ['LFP Cruma Tower, 40+', 'Need healer and tank, Ruins of Despair', 'LF2M, bard and buffer', 'Raid tonight, whisper for an invite', 'Full party, thanks', 'Where is the Newbie Guide?', 'Train to the entrance, sorry!', 'Any clan recruiting?', 'Can a Prophet buff me, please?'],
  trade: ['WTS Composition Bow', 'WTB Soulshot: No Grade, any amount', 'WTS Brigandine set', 'WTS Elven Long Sword, cheap', 'WTB Recipe: Mithril Tunic', 'WTS Scroll of Escape x20', 'WTB Animal Skin, all of it', 'WTS Homunkulus\u2019s Sword'],
  party: { heal: ['Heal is on you', 'Low on MP, careful', 'Stay in my range'], tank: ['Aggro is on me', 'Pulling', 'Behind me'], buff: ['Buffs are up', 'Rebuff in a minute', 'Haste is on'], deal: ['Assist me', 'Nice pull', 'Big one on the left'] },
  boss: ['Here it comes!', 'Spread out!', 'Watch the red circles!'], win: ['GG', 'Well done, party', 'What did it drop?'], hurt: ['Drink a potion!', 'Pull back!', 'Your HP!']
};
export const RAIDS = {
  moor: [{ type: 'drummer', as: 'bristle', name: 'Madness Beast', scale: 2.3, cry: 'The Madness Beast is hunting nearby' }, { type: 'knight', as: 'footman', name: 'Patriarch Kuroboros', scale: 2.3, cry: 'Patriarch Kuroboros leads his guard' }],
  quarry: [{ type: 'husk', as: 'husk', name: 'Zombie Lord Farakelsus', scale: 2.3, cry: 'Zombie Lord Farakelsus walks again' }, { type: 'drummer', as: 'footman', name: 'Soul Scavenger', scale: 2.3, cry: 'The Soul Scavenger is collecting souls' }],
  valley: [{ type: 'husk', as: 'footman', name: 'Gargoyle Lord Sirocco', scale: 2.4, cry: 'Gargoyle Lord Sirocco descends' }, { type: 'footman', as: 'footman', name: 'Cave Servant Lord Ishka', scale: 2.3, cry: 'Cave Servant Lord Ishka calls the guard' }],
  citadel: [{ type: 'bat', as: 'bat', name: 'Tiger Hornet', scale: 3, cry: 'The Tiger Hornet leaves its nest' }, { type: 'footman', as: 'footman', name: 'Stakato Queen Zyrnna', scale: 2.7, cry: 'Stakato Queen Zyrnna is near' }]
};
export const MASTERS = {
  human: [['Grand Master Roien', 'Grand Master Sedrick'], ['Grand Magister Gallint', 'Grand Magister Jurek']], elf: [['Sentinel Rayen', 'Master Cobendell'], ['Magister Greenis', 'Grand Magister Arkenias']],
  dark: [['Grand Master Tronix', 'Grand Master Brecson'], ['Magister Harne', 'Grand Magister Karmiell']], orc: [['High Prefect Osborn', 'High Prefect Penatus'], ['Seer Livina', 'High Prefect Ladanza']], dwarf: [['Head Blacksmith Mendio', 'Head Blacksmith Kusto'], ['Warehouse Chief Reed', 'Warehouse Chief Gesto']]
};
