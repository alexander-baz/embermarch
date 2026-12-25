import { LEARN } from './learn.js';
import { SK } from './skills.js';
import { vit } from './data.js';
export const JOB_LV = [20, 40], ACT_SLOTS = [3, 5, 6], PAS_SLOTS = [3, 5, 6];
export const WEAPONS = {
  sns: { name: 'Sword and shield', kind: 'arc', dmg: 19, r: 3.4, h: 1.15, cd: .95, reach: 1 }, two: { name: 'Two-handed sword', kind: 'arc', dmg: 29, r: 3.9, h: 1.35, cd: 1.25, reach: 1 }, dual: { name: 'Dual swords', kind: 'arc', dmg: 21, r: 3.7, h: 1.45, cd: .88, reach: 1 },
  pole: { name: 'Polearm', kind: 'arc', dmg: 23, r: 4.8, h: 1.7, cd: 1.2, reach: 2 }, dagger: { name: 'Dagger', kind: 'arc', dmg: 17, r: 3.2, h: .95, cd: .6, crit: .1, reach: 1 }, fist: { name: 'Fists', kind: 'arc', dmg: 18, r: 3.2, h: 1.05, cd: .6, reach: 1 },
  blunt: { name: 'Blunt weapon', kind: 'arc', dmg: 25, r: 3.6, h: 1.2, cd: 1.1, stun: .25, reach: 1 }, bow: { name: 'Bow', kind: 'shot', dmg: 25, cd: .95, reach: 5 }, staff: { name: 'Staff', kind: 'arc', dmg: 14, r: 3.2, h: 1.1, cd: 1.15, reach: 4 }, rod: { name: 'Staff', kind: 'arc', dmg: 20, r: 3.5, h: 1.35, cd: 1, reach: 3 }
};
export const RAID = { temple_knight: 2.1, bounty_hunter: 1.45, treasure_hunter: 1.6, plainswalker: 1.15, swordsinger: 1.5, hawkeye: 1.65, silver_ranger: 1.85, phantom_ranger: 1.3, paladin: 1.35, spellsinger: 1.25, elemental_summoner: 1.25, phantom_summoner: 1.25, elder: 1.1, warcryer: .8, destroyer: .85, overlord: .85, bladedancer: .9 };
export const ARMORS = { heavy: 'Heavy armor', light: 'Light armor', robe: 'Robe', tunic: 'Robe' };
const R = { human: { hp: 1, sp: 0 }, elf: { hp: 1.05, sp: .3, dmg: 13 }, dark: { hp: .95, sp: .15, dmg: 5 }, orc: { hp: 1.12, sp: -.1, dmg: 6 }, dwarf: { hp: 1.16, sp: -.05, dmg: 12 } };
export const RACE = { human: 'Human', elf: 'Elf', dark: 'Dark Elf', orc: 'Orc', dwarf: 'Dwarf' };
const A = {
  fighter: { hp: 132, up: 1.35, speed: 6.6, mods: { guard: 74, leech: .34, dmg: 16 }, dash: 'rush', bars: [4, 3, 1] }, mystic: { hp: 92, up: .8, speed: 6.6, mods: { dmg: 8, barrier: 10, regen: .5 }, dash: 'shadow', bars: [2, 4, 4] },
  knight: { hp: 142, up: 1.8, speed: 6.6, mods: { guard: 108, barrier: 25, leech: .3, dmg: 32 }, dash: 'rush', bars: [5, 3, 1] }, warrior: { hp: 134, up: 1.55, speed: 6.6, mods: { guard: 92, leech: .38, dmg: 18 }, dash: 'rush', bars: [5, 4, 1] }, singer: { hp: 128, up: 1.35, speed: 6.8, mods: { guard: 80, zeal: 20, leech: .3, dmg: 40 }, dash: 'rush', bars: [4, 4, 2] },
  monk: { hp: 116, up: 1.1, speed: 7, mods: { guard: 48, aspd: 12, leech: .28, dmg: 18 }, dash: 'rush', bars: [4, 4, 1] }, rogue: { hp: 110, up: 1.1, speed: 7.3, mods: { crit: 14, dodge: 20, guard: 46, leech: .25, dmg: 18 }, dash: 'roll', bars: [3, 5, 1] }, archer: { hp: 106, up: 1, speed: 7.1, mods: { crit: 14, dodge: 14, guard: 38, leech: .25, dmg: 20 }, dash: 'roll', bars: [2, 4, 5] },
  nuker: { hp: 92, up: .8, speed: 6.7, mods: { dmg: 5, barrier: 12 }, dash: 'blink', bars: [2, 5, 4] }, summoner: { hp: 108, up: 1.1, speed: 6.9, mods: { regen: .9, pet: 25, dmg: 8 }, dash: 'shadow', bars: [3, 4, 3] }, healer: { hp: 106, up: 1, speed: 6.8, mods: { regen: 1.1, barrier: 14, guard: 12, dmg: 5 }, dash: 'shadow', bars: [4, 3, 3] },
  shaman: { hp: 118, up: 1.2, speed: 6.6, mods: { guard: 16, regen: .8 }, dash: 'shadow', bars: [4, 4, 3] }, dwarf: { hp: 136, up: 1.7, speed: 6.6, mods: { guard: 108, silver: 10, luck: 15, leech: .36, dmg: 35 }, dash: 'rush', bars: [5, 3, 1] }
};
export const DASH = { rush: { name: 'Rush', text: 'runs foes over and hurts them' }, roll: { name: 'Dash', text: 'a long roll with a short cooldown' }, blink: { name: 'Blink', text: 'vanishes and leaves an explosion' }, shadow: { name: 'Shadow Step', text: 'leaps, slows foes and calls servitors back' } };
export const ULT = {
  quake: { text: 'shockwaves pour out and nothing can hurt you', time: 3.3 }, arrows: { text: 'arrows fall on everything in sight', time: 3.4 }, meteor: { text: 'a storm falls from the sky, then one great blast', time: 3.2 },
  herd: { text: 'a horde tears across the field', time: 3 }, blades: { text: 'you strike everything in sight, faster than the eye', time: 3.2 }, holy: { text: 'waves of light heal you and burn your foes', time: 3.2 }
};
const C = {}, add = (parent, id, name, arch, weapon, armor, ult, color, line) => {
  const p = C[parent], race = p ? p.race : id, a = A[arch]; C[id] = { id, name, race, arch, weapon, armor, ult: { kind: ult[0], name: ult[1], e: ult[2], pet: ult[3] }, color, line, parent: p?.id, tier: p ? p.tier + 1 : 0, to: [], dash: a.dash, bars: a.bars, learn: LEARN[id] || {} }; if (p) p.to.push(id);
};
const base = (id, race, ...r) => { add(null, id, ...r); const c = C[id]; c.race = race; };
const Q = (n, e) => ['quake', n, e], M = (n, e) => ['meteor', n, e], H = (n, e, p) => ['herd', n, e, p], L = n => ['holy', n, 'holy'], B = (n, e) => ['blades', n, e], W = ['arrows', 'Rapid Fire', 'arrow'];

base('fighter', 'human', 'Human Fighter', 'fighter', 'sns', 'light', Q('Lionheart', 'rage'), 0xffb060, 'A sword, a shield and everything still ahead. Can become a warrior, a knight or a rogue.');
add('fighter', 'warrior', 'Warrior', 'warrior', 'two', 'heavy', Q('Lionheart', 'rage'), 0xffa050, 'Heavy blows, war cries and wide sweeps.');
add('warrior', 'gladiator', 'Gladiator', 'warrior', 'dual', 'heavy', Q('Sonic Rage', 'sonic'), 0xffb45a, 'Two swords and sonic energy. Fights in the middle of the crowd.');
add('warrior', 'warlord', 'Warlord', 'warrior', 'pole', 'heavy', Q('Earthquake', 'earth'), 0xffc878, 'A long spear that hits whole crowds and calls down thunder.');
add('fighter', 'knight', 'Human Knight', 'knight', 'sns', 'heavy', Q('Ultimate Defence', 'steel'), 0xd8e4ee, 'Shield, heavy armor and the nerve to stand still.');
add('knight', 'paladin', 'Paladin', 'knight', 'sns', 'heavy', Q('Ultimate Defence', 'holy'), 0xfff0a8, 'Holy blade and healing light. Very hard to kill.');
add('knight', 'dark_avenger', 'Dark Avenger', 'knight', 'sns', 'heavy', Q('Ultimate Defence', 'blood'), 0xff5a5a, 'Drains life, reflects blows and hunts with a black panther.');
add('fighter', 'rogue', 'Rogue', 'rogue', 'bow', 'light', W, 0xb8f07a, 'Bow, bleeding wounds and quick feet.');
add('rogue', 'treasure_hunter', 'Treasure Hunter', 'rogue', 'dagger', 'light', B('Lethal Blow', 'blood'), 0xffd070, 'A dagger in the back. Criticals decide everything.');
add('rogue', 'hawkeye', 'Hawkeye', 'archer', 'bow', 'light', W, 0xb8f07a, 'Heavy arrows from far away. Never stands still.');

base('mage', 'human', 'Human Mystic', 'mystic', 'staff', 'robe', M('Elemental Assault', 'wind'), 0x7fa8ff, 'Wind and ice first. Can become a wizard or a cleric.');
add('mage', 'wizard', 'Wizard', 'nuker', 'staff', 'robe', M('Elemental Assault', 'fire'), 0xff8a4a, 'Fire, curses and the first servitors.');
add('wizard', 'sorcerer', 'Sorcerer', 'nuker', 'staff', 'robe', M('Meteor', 'fire'), 0xff7a33, 'Fire that clears whole screens.');
add('wizard', 'necromancer', 'Necromancer', 'summoner', 'rod', 'tunic', H('Day of Doom', 'dark', 'reanimated'), 0xa070ff, 'The dead do the work. Corpses blow up, curses do the rest.');
add('wizard', 'warlock', 'Warlock', 'summoner', 'rod', 'tunic', H('Summon Feline Queen', 'rage', 'kat'), 0xc99aff, 'Commands cats that fight and cast.');
add('mage', 'cleric', 'Cleric', 'healer', 'rod', 'robe', L('Benediction'), 0xfff0a8, 'Healing light that burns whatever stands close.');
add('cleric', 'bishop', 'Bishop', 'healer', 'rod', 'robe', L('Benediction'), 0xfff4c0, 'The best healer. Pillars of light and prayers for the dead.');
add('cleric', 'prophet', 'Prophet', 'healer', 'blunt', 'heavy', Q('Magnus\' Prophecy', 'holy'), 0xffe08a, 'Heavy armor, a mace and every blessing there is.');

base('elven_fighter', 'elf', 'Elven Fighter', 'fighter', 'sns', 'light', Q('Lionheart', 'wind'), 0x9ff5d0, 'Quick on their feet. Can become an elven knight or a scout.');
add('elven_fighter', 'elven_knight', 'Elven Knight', 'knight', 'sns', 'heavy', Q('Ultimate Defence', 'life'), 0x9ff5b0, 'A light-footed guard who heals and entangles.');
add('elven_knight', 'temple_knight', 'Temple Knight', 'knight', 'sns', 'heavy', Q('Ultimate Defence', 'thunder'), 0xbfd0ff, 'A shield and two cubics that strike and heal.');
add('elven_knight', 'swordsinger', 'Swordsinger', 'singer', 'sns', 'heavy', B('Sword Symphony', 'aura'), 0xc8d8ff, 'Songs that strengthen you and strike all around.');
add('elven_fighter', 'elven_scout', 'Elven Scout', 'archer', 'bow', 'light', W, 0xb8f07a, 'Bow, roots and a very light step.');
add('elven_scout', 'plainswalker', 'Plainswalker', 'rogue', 'dagger', 'light', B('Lethal Blow', 'wind'), 0xc8f0a0, 'The fastest dagger. Hits, dodges and is gone.');
add('elven_scout', 'silver_ranger', 'Silver Ranger', 'archer', 'bow', 'light', W, 0xd8f0e0, 'The fastest bow in Aden.');

base('elven_mage', 'elf', 'Elven Mystic', 'mystic', 'staff', 'robe', M('Elemental Assault', 'water'), 0x7fd4ff, 'Water and wind. Can become a wizard or an oracle.');
add('elven_mage', 'elven_wizard', 'Elven Wizard', 'nuker', 'staff', 'robe', M('Elemental Assault', 'water'), 0x4fa8ff, 'Swirling water, ice and unicorns.');
add('elven_wizard', 'spellsinger', 'Spellsinger', 'nuker', 'staff', 'robe', M('Blizzard', 'ice'), 0x8fdcff, 'The fastest caster. Water breaks, ice holds.');
add('elven_wizard', 'elemental_summoner', 'Elemental Summoner', 'summoner', 'rod', 'tunic', H('Summon Unicorn Seraphim', 'water', 'boxer'), 0xc8ecff, 'Unicorns guard and cast for you.');
add('elven_mage', 'oracle', 'Elven Oracle', 'healer', 'rod', 'robe', L('Benediction'), 0xfff0a8, 'Healing light and binding wind.');
add('oracle', 'elder', 'Elven Elder', 'healer', 'rod', 'robe', L('Benediction'), 0xe8ffd0, 'Endless mana, pillars of light and protective blessings.');

base('dark_fighter', 'dark', 'Dark Fighter', 'fighter', 'sns', 'light', Q('Lionheart', 'dark'), 0xa070ff, 'Hits hard and drains life. Can become a palus knight or an assassin.');
add('dark_fighter', 'palus_knight', 'Palus Knight', 'knight', 'sns', 'heavy', Q('Ultimate Defence', 'dark'), 0xa88aff, 'A knight of poison, cold and stolen life.');
add('palus_knight', 'shillien_knight', 'Shillien Knight', 'knight', 'sns', 'heavy', Q('Ultimate Defence', 'shilen'), 0xc060e0, 'Three cubics curse, drink life and spit poison.');
add('palus_knight', 'bladedancer', 'Bladedancer', 'singer', 'dual', 'heavy', B('Demonic Blade Dance', 'blood'), 0xff5a8a, 'Two blades and deadly dances.');
add('dark_fighter', 'assassin', 'Assassin', 'rogue', 'dagger', 'light', B('Lethal Blow', 'dark'), 0xb08aff, 'Poison, stings and cold steel.');
add('assassin', 'abyss_walker', 'Abyss Walker', 'rogue', 'dagger', 'light', B('Lethal Blow', 'shilen'), 0xc08aff, 'The hardest dagger of all.');
add('assassin', 'phantom_ranger', 'Phantom Ranger', 'archer', 'bow', 'light', ['arrows', 'Rapid Fire', 'dark'], 0xb0a0e0, 'Slow, crushing arrows and curses.');

base('dark_mage', 'dark', 'Dark Mystic', 'mystic', 'staff', 'robe', M('Elemental Assault', 'dark'), 0x9a7aff, 'Wind and stolen blood. Can become a wizard or an oracle.');
add('dark_mage', 'dark_wizard', 'Dark Wizard', 'nuker', 'staff', 'robe', M('Elemental Assault', 'wind'), 0x9ff5d0, 'Tornadoes, curses and living shadows.');
add('dark_wizard', 'spellhowler', 'Spellhowler', 'nuker', 'staff', 'robe', M('Demon Wind', 'wind'), 0x8ff0c8, 'The strongest spells of all: wind, bone and blood.');
add('dark_wizard', 'phantom_summoner', 'Phantom Summoner', 'summoner', 'rod', 'tunic', H('Summon Nightshade', 'shilen', 'shadow'), 0xc060e0, 'Shadows tear foes apart while silhouettes curse them.');
add('dark_mage', 'shillien_oracle', 'Shillien Oracle', 'healer', 'rod', 'robe', L('Benediction'), 0xe0c0ff, 'Heals, binds and strengthens with dark blessings.');
add('shillien_oracle', 'shillien_elder', 'Shillien Elder', 'healer', 'rod', 'robe', L('Benediction'), 0xe8b0ff, 'The strongest blessings of attack and a great heal.');

base('orc_fighter', 'orc', 'Orc Fighter', 'fighter', 'two', 'light', Q('Zealot', 'blood'), 0x9fd05a, 'Raw strength. Can become a raider or a monk.');
add('orc_fighter', 'orc_raider', 'Orc Raider', 'warrior', 'two', 'heavy', Q('Zealot', 'blood'), 0xd0a040, 'A huge sword and a worse temper.');
add('orc_raider', 'destroyer', 'Destroyer', 'warrior', 'two', 'heavy', Q('Zealot', 'blood'), 0xff6a3a, 'The closer to death, the harder the blows.');
add('orc_fighter', 'orc_monk', 'Orc Monk', 'monk', 'fist', 'light', B('Force Rage', 'force'), 0x6ae0ff, 'Fists, force and animal spirits.');
add('orc_monk', 'tyrant', 'Tyrant', 'monk', 'fist', 'light', B('Force Rage', 'force'), 0x5ad8ff, 'A storm of blows and bursts of force.');

base('orc_mage', 'orc', 'Orc Mystic', 'mystic', 'blunt', 'tunic', Q('Flames of Invincibility', 'flame'), 0xffa040, 'Cold flames and venom. Becomes a shaman.');
add('orc_mage', 'orc_shaman', 'Orc Shaman', 'shaman', 'blunt', 'tunic', Q('Flames of Invincibility', 'flame'), 0xff8a2c, 'Seals around you, chants above you.');
add('orc_shaman', 'overlord', 'Overlord', 'shaman', 'blunt', 'heavy', Q('Flames of Invincibility', 'flame'), 0xff6a2c, 'Seals that cripple every foe around and the might of Paagrio.');
add('orc_shaman', 'warcryer', 'Warcryer', 'shaman', 'blunt', 'light', Q('Magnus\' Chant', 'rage'), 0xffc04a, 'Freezing fire and chants that sharpen everything.');

base('dwarven_fighter', 'dwarf', 'Dwarven Fighter', 'dwarf', 'blunt', 'light', Q('Earthquake', 'earth'), 0xe0a860, 'Tough, and always finds more adena. Becomes a scavenger or an artisan.');
add('dwarven_fighter', 'scavenger', 'Scavenger', 'dwarf', 'blunt', 'heavy', Q('Earthquake', 'earth'), 0xd8b060, 'Spoils foes and stuns the rest.');
add('scavenger', 'bounty_hunter', 'Bounty Hunter', 'dwarf', 'pole', 'heavy', Q('Spoil Crush', 'earth'), 0xffc060, 'Richest of all. Buys what others wait for.');
add('dwarven_fighter', 'artisan', 'Artisan', 'dwarf', 'blunt', 'heavy', Q('Earthquake', 'bronze'), 0xc89a5a, 'Builds a golem with a cannon.');
add('artisan', 'warsmith', 'Warsmith', 'dwarf', 'blunt', 'heavy', Q('Golem Reinforcement', 'bronze'), 0xd0a070, 'Walks into battle beside a siege golem.');

C.elven_wizard.name = 'Elven Wizard'; C.scavenger.arch = C.bounty_hunter.arch = 'dwarf';
for (const c of Object.values(C)) {
  const a = A[c.arch], r = R[c.race]; c.hp = a.hp * r.hp; c.up = a.up * r.hp; c.speed = a.speed + r.sp; c.mods = { ...a.mods }; if (r.dmg) c.mods.dmg = (c.mods.dmg || 0) + r.dmg; if (c.id === 'shillien_elder') c.mods.dmg += 12; if (lineOf(c.id)[0] === 'elven_fighter') { c.mods.dodge = (c.mods.dodge || 0) + 12; c.mods.dmg += 16; c.up *= 1.12; } c.line3 = lineOf(c.id); c.skill = Object.keys(c.learn).find(k => SK[k]?.dmg && c.learn[k] === 1);
}
export function lineOf(id) { const l = []; for (let c = C[id]; c; c = C[c.parent]) l.unshift(c.id); return l; }
export const CLASSES = C, BASES = Object.values(C).filter(c => !c.tier).map(c => c.id);
export const known = (line, upto = 99) => { const m = {}; for (const id of line) for (const [s, l] of Object.entries(C[id].learn)) if (l <= upto) m[s] = Math.min(l, m[s] ?? 99); return m; };
const T = { guard: v => `+${v}% P. and M. Def.`, leech: v => 'every kill heals a little', dmg: v => `+${v}% damage`, barrier: v => `${vit('barrier', v)} CP`, regen: v => `+${vit('regen', v)} HP per second`, zeal: v => `${v}% faster ultimate`, aspd: v => `+${v}% attack speed`, crit: v => `+${v}% critical chance`, dodge: v => `${v}% dodge`, pet: v => `+${v}% servitor damage`, silver: v => `+${v}% adena`, luck: v => 'better finds' };
export const traits = c => Object.entries(c.mods).map(([k, v]) => T[k](v)).join(', ');
