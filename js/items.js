import { SK } from './skills.js';
import { vit } from './data.js';
const rnd = Math.random, pick = a => a[rnd() * a.length | 0];
export const SLOTS = { weapon: 'Weapon', helm: 'Helmet', armor: 'Armor', gloves: 'Gloves', boots: 'Boots', neck: 'Necklace', ear1: 'Earring', ear2: 'Earring', ring1: 'Ring', ring2: 'Ring' };
export const FITS = { weapon: ['weapon'], helm: ['helm'], armor: ['armor'], gloves: ['gloves'], boots: ['boots'], neck: ['neck'], ear: ['ear1', 'ear2'], ring: ['ring1', 'ring2'] };
export const SUIT = ['helm', 'armor', 'gloves', 'boots'];
export const KIND = { weapon: 'Weapon', helm: 'Helmet', armor: 'Armor', gloves: 'Gloves', boots: 'Boots', neck: 'Necklace', ear: 'Earring', ring: 'Ring' };
export const GRADES = [{ name: 'D', mul: 1.28 }, { name: 'C', mul: 1.66 }, { name: 'B', mul: 2.05 }, { name: 'A', mul: 2.42 }, { name: 'S', mul: 2.8 }];
export const BAG = 12;
export const STATS = {
  dmg: { base: 4, unit: '% damage' }, crit: { base: 2.5, unit: '% critical chance' }, critd: { base: 9, unit: '% critical damage' }, cd: { base: 2.4, unit: '% faster skills' }, area: { base: 3.4, unit: '% area' },
  hp: { base: 9, unit: ' max HP' }, guard: { base: 2.2, unit: '% P. and M. Def.' }, aspd: { base: 4, unit: '% attack speed' }, regen: { base: .22, unit: ' HP per second', dec: 2 }, barrier: { base: 5, unit: ' CP' }, speed: { base: 2, unit: '% move speed' },
  zeal: { base: 5, unit: '% faster ultimate' }, luck: { base: 7, unit: '% better finds' }, xp: { base: 3.5, unit: '% experience' }, pick: { base: 12, unit: '% pickup range' }, silver: { base: 10, unit: '% adena' }, skill: { base: 10, unit: '% ' }, pet: { base: 5, unit: '% servitor damage' }
};
export const SETS = { heavy: [['hp', 1.5], ['guard', 2]], light: [['aspd', 1.5], ['crit', 1.2]], robe: [['cd', 1.4], ['dmg', 1.4]], tunic: [['pet', 1.5], ['regen', 1.6]] };
const BASE = { weapon: [['dmg', 2]], armor: [['hp', 1.4], ['guard', .8]], helm: [['hp', .4]], gloves: [['guard', .4]], boots: [['speed', .6]], neck: [['area', 1]], ear: [['hp', .9]], ring: [['dmg', .8]] };
const POOL = { weapon: ['crit', 'critd', 'aspd', 'cd', 'area', 'skill', 'skill'], armor: ['regen', 'barrier', 'speed', 'zeal', 'xp'], helm: ['cd', 'barrier', 'xp', 'critd', 'regen'], gloves: ['aspd', 'crit', 'critd', 'dmg', 'skill'], boots: ['speed', 'pick', 'hp', 'guard', 'luck'], neck: ['zeal', 'luck', 'xp', 'cd', 'skill', 'barrier'], ear: ['regen', 'guard', 'pick', 'silver', 'luck', 'barrier'], ring: ['crit', 'critd', 'cd', 'speed', 'skill', 'dmg'] };
const NAMES = {
  weapon: {
    sns: ['Sword of Revolution', 'Samurai Longsword', 'Sword of Damascus', 'Tallum Blade', 'God\'s Blade'], two: ['Claymore', 'Flamberge', 'Great Sword', 'Dragon Slayer', 'Heaven\'s Divider'],
    dual: ['Saber*Saber', 'Stormbringer*Katana', 'Samurai Longsword*Samurai Longsword', 'Tallum Blade*Tallum Blade', 'Forgotten Blade*Forgotten Blade'], pole: ['Glaive', 'Orcish Poleaxe', 'Lance', 'Halberd', 'Aurakyria Lance'],
    dagger: ['Mithril Dagger', 'Crystal Dagger', 'Kris', 'Bloody Orchid', 'Dragon\'s Tooth'], fist: ['Scallop Jamadhr', 'Great Pata', 'Arthro Nail', 'Blood Tornado', 'Demon Splinter'], blunt: ['Tarbar', 'Yaksa Mace', 'Deadman\'s Glory', 'Elysian Axe', 'Yablonski\'s Hammer'],
    bow: ['Strengthened Long Bow', 'Crystallized Ice Bow', 'Bow of Peril', 'Carnage Bow', 'Shining Bow'], staff: ['Staff of Magic', 'Demon\'s Staff', 'Sprite\'s Staff', 'Branch of The World Tree', 'Tears of Fallen Angel'], rod: ['Ghost Staff', 'Cursed Staff', 'Staff of Evil Sprit', 'Dasparion\'s Staff', 'The Staff']
  },
  armor: { heavy: ['Brigandine Tunic', 'Full Plate Armor', 'Doom Plate Armor', 'Dark Crystal Breastplate', 'Dragon Scale Mail'], light: ['Manticore Skin Shirt', 'Plated Leather', 'Blue Wolf Leather Armor', 'Unicorn Leather Armor', 'Dragon Leather Armor'], robe: ['Tunic of Knowledge', 'Karmian Tunic', 'Avadon Robe', 'Dark Crystal Robe', 'Major Arcana Robe'], tunic: ['Mithril Tunic', 'Demon\'s Tunic', 'Blue Wolf Tunic', 'Dasparion\'s Robe', 'The Robe'] },
  helm: { heavy: ['Brigandine Helmet', 'Full Plate Helmet', 'Doom Helmet', 'Dark Crystal Helmet', 'Dragon Helmet'], light: ['Bronze Helmet', 'Chain Hood', 'Blue Wolf Helmet', 'Masterpiece Helm', 'Dragon Headgear'], robe: ['Bone Helmet', 'Shining Circlet', 'Avadon Circlet', 'Inferno Circlet', 'Major Arcana Circlet'], tunic: ['Helmet', 'Hood of Summoning', 'Otherworldly Hood', 'Elven Vagian Helm', 'The Hood'] },
  gloves: { heavy: ['Brigandine Gauntlets', 'Full Plate Gauntlets', 'Doom Gloves', 'Dark Crystal Gloves', 'Dragon Gauntlets'], light: ['Manticore Skin Gloves', 'Plated Leather Gloves', 'Blue Wolf Gloves', 'Phoenix Gloves', 'Dragon Leather Gloves'], robe: ['Gloves of Knowledge', 'Karmian Gloves', 'Avadon Gloves', 'Inferno Gloves', 'Major Arcana Gloves'], tunic: ['Mithril Gloves', 'Demon\'s Gloves', 'Blue Wolf Gloves', 'Dasparion\'s Gloves', 'The Gloves'] },
  boots: { heavy: ['Brigandine Boots', 'Full Plate Boots', 'Boots of Doom', 'Dark Crystal Boots', 'Dragon Scale Boots'], light: ['Manticore Skin Boots', 'Plated Leather Boots', 'Blue Wolf Boots', 'Phoenix Boots', 'Dragon Leather Boots'], robe: ['Boots of Knowledge', 'Karmian Boots', 'Avadon Boots', 'Inferno Boots', 'Major Arcana Boots'], tunic: ['Mithril Boots', 'Demon\'s Boots', 'Blue Wolf Boots', 'Dasparion\'s Boots', 'The Boots'] },
  neck: ['Elven Necklace', 'Blessed Necklace', 'Necklace of Black Ore', 'Phoenix Necklace', 'Dragon Necklace'], ear: ['Elven Earring', 'Nassen\'s Earring', 'Earring of Black Ore', 'Phoenix Earring', 'Sand Dragon Earring'], ring: ['Elven Ring', 'Ring of Ages', 'Ring of Black Ore', 'Phoenix Ring', 'Ring of Aurakyria']
};
const NOVICE = {
  weapon: { sns: 'Falchion', two: 'Brandish', dual: 'Saber*Saber', pole: 'Long Spear', dagger: 'Sword Breaker', fist: 'Viper\'s Fang', blunt: 'Iron Hammer', bow: 'Composition Bow', staff: 'Mage Staff', rod: 'Crucifix of Blessing' },
  armor: { heavy: 'Bronze Breastplate', light: 'Hard Leather Shirt', robe: 'White Tunic', tunic: 'Tunic of Magic' }, helm: { heavy: 'Wooden Helmet', light: 'Hard Leather Helmet', robe: 'Cloth Cap', tunic: 'Leather Cap' }, gloves: { heavy: 'Bracer', light: 'Excellent Leather Gloves', robe: 'Short Gloves', tunic: 'Leather Gloves' }, boots: { heavy: 'Iron Boots', light: 'Leather Boots', robe: 'Cotton Shoes', tunic: 'Leather Shoes' },
  neck: 'Necklace of Wisdom', ear: 'Coral Earring', ring: 'Blue Coral Ring'
};
const WORTH = {
  weapon: { sns: [[31, 21], [79, 47], [156, 83], [194, 99], [213, 107], [257, 124]], two: [[21, 12], [112, 54], [130, 61], [213, 91], [282, 114], [342, 132]], dual: [[73, 37], [73, 37], [183, 81], [236, 99], [259, 107], [342, 132]], pole: [[31, 21], [92, 54], [156, 83], [194, 99], [213, 107], [269, 128]], dagger: [[27, 21], [80, 54], [136, 83], [153, 91], [186, 107], [220, 121]], fist: [[38, 21], [112, 54], [190, 83], [213, 91], [259, 107], [342, 132]], blunt: [[31, 21], [79, 47], [156, 83], [194, 99], [232, 114], [251, 121]], bow: [[64, 21], [179, 51], [220, 61], [400, 99], [440, 107], [519, 121]], staff: [[30, 28], [62, 52], [152, 111], [170, 122], [226, 152], [201, 162]], rod: [[25, 28], [90, 72], [119, 91], [189, 132], [207, 143], [245, 162]] },
  armor: { heavy: [111, 176, 239, 270, 286, 320], light: [86, 132, 153, 202, 238, 237], robe: [83, 79, 97, 127, 143, 158], tunic: [83, 88, 112, 135, 158, 158] }, helm: { heavy: [19, 41, 58, 66, 69, 77], light: [26, 33, 47, 66, 67, 77], robe: [13, 29, 54, 62, 73, 77], tunic: [16, 37, 58, 62, 65, 77] }, gloves: { heavy: [17, 27, 39, 44, 46, 52], light: [14, 27, 33, 44, 46, 51], robe: [9, 24, 32, 41, 49, 51], tunic: [14, 29, 36, 44, 49, 51] }, boots: { heavy: [14, 27, 39, 44, 46, 49], light: [14, 27, 32, 44, 46, 51], robe: [11, 24, 32, 41, 49, 51], tunic: [13, 24, 36, 44, 49, 51] },
  neck: [25, 45, 64, 72, 76, 85], ear: [21, 34, 48, 54, 57, 63], ring: [14, 22, 30, 36, 38, 42]
};
const PACE = { sns: 379, blunt: 379, dagger: 433, bow: 293 };
export const NEEDS_LVL = [20, 40, 52, 61, 70];
export const tierAt = lvl => NEEDS_LVL.filter(l => lvl >= l).length;
export const gradeName = it => it.legend ? '' : it.ng ? 'No Grade' : GRADES[it.g].name + ' grade';
export const worthOf = it => { const w = WORTH[it.slot], v = (Array.isArray(w) ? w : w[it.k])[it.legend ? 5 : it.ng ? 0 : it.g + 1], x = it.legend ? 1.08 : 1; return it.slot === 'weapon' ? [['P. Atk.', Math.round(v[0] * x)], ['M. Atk.', Math.round(v[1] * x)], ['Atk. Spd.', it.k === 'bow' && it.g === 0 && !it.ng ? 227 : PACE[it.k] || 325]] : [[SUIT.includes(it.slot) ? 'P. Def.' : 'M. Def.', Math.round(v * x)]]; };
const MELEE = ['sns', 'two', 'dual', 'pole', 'dagger', 'fist', 'blunt'];
export const LEGENDS = {
  giantsbane: { slot: 'weapon', for: MELEE, name: { sns: 'Infinity Blade', two: 'Infinity Cleaver', dual: 'Infinity Wing', pole: 'Infinity Spear', dagger: 'Infinity Stinger', fist: 'Infinity Fang', blunt: 'Infinity Axe' }, text: 'Stunned foes take 60% more damage.' },
  redharvest: { slot: 'weapon', for: MELEE, name: { sns: 'Dark Legion\'s Edge', two: 'Demonic Sword Zariche', dual: 'Blood Sword Akamanah', pole: 'Tallum Glaive', dagger: 'Soul Separator', fist: 'Dragon Grinder', blunt: 'Dragon Hunter Axe' }, text: 'Every fifth kill lashes out at all foes around you.' },
  farwind: { slot: 'weapon', for: ['bow'], name: 'Draconic Bow', text: '+45% damage to foes over 6 paces away.' }, splinter: { slot: 'weapon', for: ['bow'], name: 'Infinity Bow', text: 'Slain foes have a 22% chance to throw three arrows.' },
  stareater: { slot: 'weapon', for: ['staff'], name: 'Arcana Mace', text: 'Each cast has a 14% chance to call a falling star.' }, wintertooth: { slot: 'weapon', for: ['staff'], name: 'Imperial Staff', text: 'Every eighth cast sends out a freezing ring.' },
  crook: { slot: 'weapon', for: ['rod'], name: 'Infinity Rod', text: 'One more of every servitor you call, and 15% more damage from them.' }, gravebell: { slot: 'weapon', for: ['rod'], name: 'Daimon Crystal', text: 'One kill in seven ends in a burst of cold light.' },
  thorns: { slot: 'armor', look: 'thorns', name: 'Armor of Nightmare', text: 'Foes that touch you take heavy damage and are thrown back.' }, martyr: { slot: 'armor', look: 'martyr', name: 'Imperial Crusader Armor', text: 'Survive a killing blow. Once every 60 seconds.' },
  dread: { slot: 'helm', look: 'thorns', name: 'Helm of Nightmare', text: '+40% damage, but a quarter less HP.' }, council: { slot: 'helm', look: 'martyr', name: 'Imperial Crusader Helmet', text: 'Level-ups offer a fourth choice.' },
  twice: { slot: 'gloves', look: 'thorns', name: 'Gloves of Nightmare', text: 'Skills have a 16% chance to fire twice.' }, mercy: { slot: 'gloves', look: 'martyr', name: 'Imperial Crusader Gauntlet', text: 'Lesser foes below 14% HP die at once.' },
  throng: { slot: 'boots', look: 'thorns', name: 'Boots of Nightmare', text: '+3% damage for every foe within 6 paces, up to 60%.' }, rebirth: { slot: 'boots', look: 'martyr', name: 'Imperial Crusader Boots', text: 'Rise once from death with a burst of fire.' },
  twinmoon: { slot: 'neck', name: 'Necklace of Valakas', text: 'You can dash twice in a row.' }, stillwater: { slot: 'neck', name: 'Frintezza\'s Necklace', text: 'Your ultimate heals 30% of your HP.' },
  echo: { slot: 'ear', name: 'Earring of Antharas', text: 'Your ultimate lasts 50% longer.' }, bloodpearl: { slot: 'ear', name: 'Zaken\'s Earring', text: 'Critical hits restore a little HP.' },
  hours: { slot: 'ring', name: 'Ring of Baium', text: 'Kills have a 4% chance to make every skill ready.' }, ashen: { slot: 'ring', name: 'Ring of Core', text: 'Your dash leaves a trail of fire.' }
};
export const PERKS = {
  burst: { on: ['weapon', 'ring'], text: 'Slain foes have a 12% chance to explode.', dealt: ['Exploding foes', 's_corpse_burst'] }, chain: { on: ['weapon', 'gloves'], text: 'Critical hits leap to one more foe.', dealt: ['Leaping criticals', 's_lightning_strike'] },
  kindle: { on: ['weapon', 'gloves'], text: 'Your hits set foes alight.' }, deadly: { on: ['weapon', 'ring'], text: 'Critical hits deal triple damage. +8% critical chance.' }, thrift: { on: ['weapon'], text: 'Half of all soulshots and spiritshots are not spent.' },
  opener: { on: ['weapon', 'ring'], text: '+45% damage to foes above 80% HP.' }, ward: { on: ['armor'], text: 'Blocks one hit completely every 11 seconds.' }, answer: { on: ['armor'], text: 'When hurt, answer with a shockwave. Once every 5 seconds.', dealt: ['Shockwaves', 's_blaze_quake'] },
  vigor: { on: ['armor', 'ear'], text: '+35 max HP and +1 HP per second.' }, haste: { on: ['helm', 'neck'], text: '+12% skill speed and 30% faster ultimate.' }, prey: { on: ['helm', 'ear'], text: 'Slowed or stunned foes take 30% more damage.' },
  might: { on: ['gloves'], text: '+12% damage and double knockback.' }, stride: { on: ['boots'], text: 'Much better luck, and +8% move speed.' }, lunge: { on: ['boots'], text: 'After a dash, +50% damage for 2 seconds.' },
  tempest: { on: ['neck'], text: 'Every 2.5 seconds lightning strikes three foes.', dealt: ['Lightning', 's_thunder_storm'] }, reach: { on: ['neck', 'helm'], text: '+22% area.' }, feast: { on: ['ear'], text: 'Every 14 kills restore some HP.' }, greed: { on: ['ear', 'ring'], text: 'Adena is doubled. +1% damage for every 20 adena held, up to 40%.' }
};
export const effect = it => it.legend ? LEGENDS[it.legend].text : it.perk ? PERKS[it.perk].text : '';
export const suitOf = gear => { const l = SUIT.map(s => gear[s]); if (l.some(i => !i || i.ng)) return -1; const g = new Set(l.filter(i => !i.legend).map(i => i.g)); return g.size > 1 ? -1 : g.size ? [...g][0] : 4; };
export const suitStats = (k, g) => g < 0 ? [] : SETS[k].map(([s, m]) => ({ k: s, v: round(s, STATS[s].base * m * GRADES[g].mul) }));
const round = (k, v) => { const d = STATS[k].dec ?? (v < 10 ? 1 : 0); return +v.toFixed(d); };
let uid = 1;
const pow = it => Math.round([...it.base, ...it.rolls].reduce((a, r) => a + r.v / STATS[r.k].base * 10, 0) + (it.legend ? 25 : it.perk ? 12 : 0)), title = it => { const L = LEGENDS[it.legend], n = it.ng ? NOVICE[it.slot] : NAMES[it.slot]; it.name = ['', '+4 ', '+8 ', ''][it.q] + (L ? (typeof L.name === 'string' ? L.name : L.name[it.k]) : it.ng ? typeof n === 'string' ? n : n[it.k] : (Array.isArray(n) ? n : n[it.k])[it.g]); return it; };
const fits = (slot, k) => Object.keys(LEGENDS).filter(l => LEGENDS[l].slot === slot && (!LEGENDS[l].for || LEGENDS[l].for.includes(k)));
const kindOf = (own, slot) => slot === 'weapon' ? own.weapon : SUIT.includes(slot) ? own.armor : undefined;
export function rollItem(own, t, q, o = {}) {
  const slot = o.slot || pick(['weapon', 'helm', 'armor', 'gloves', 'boots', 'neck', 'ear', 'ring', 'ear', 'ring']), lvl = o.lvl || 1, tier = o.tier ?? Math.min(5, tierAt(lvl) + (rnd() < .2 && lvl + 6 >= (NEEDS_LVL[tierAt(lvl)] ?? 999) ? 1 : 0)), g = Math.max(0, tier - 1), ng = !tier && q < 3, mul = GRADES[g].mul * (ng ? .8 : 1) * (1 + .13 * q), it = { uid: uid++, slot, k: kindOf(own, slot), q, g, ...(ng && { ng }), base: [], rolls: [], legend: null, perk: null };
  for (const [k, m] of BASE[slot]) it.base.push({ k, v: round(k, STATS[k].base * m * mul) });
  const pool = POOL[slot].filter(k => !it.base.some(b => b.k === k)), mine = (o.skills || []).filter(k => SK[k].dmg && SK[k].kind !== 'heal');
  for (let i = 0; i < Math.min(3, q + 1); i++) { let k = pool.splice(rnd() * pool.length | 0, 1)[0], s = null; if (k === 'skill') { s = pick(mine.filter(m => !it.rolls.some(x => x.s === m))); if (!s) k = it.base.some(b => b.k === 'dmg') || it.rolls.some(b => b.k === 'dmg') ? pool.splice(pool.findIndex(p => p !== 'skill' && p !== 'dmg'), 1)[0] : 'dmg'; const j = pool.indexOf(k); if (!s && j >= 0) pool.splice(j, 1); } it.rolls.push({ k, v: round(k, STATS[k].base * mul * (.8 + rnd() * .4) * (slot === 'helm' || slot === 'gloves' || slot === 'boots' ? .65 : 1)), ...(s && { s }) }); }
  if (q === 3) it.legend = pick(fits(slot, it.k)); if (q === 2) { const l = Object.keys(PERKS).filter(p => PERKS[p].on.includes(slot)), n = l.filter(p => !o.have?.has(p)); it.perk = pick(n.length ? n : l); } it.power = pow(it); it.price = 4 + Math.round(it.power * .3) + q * 4; return title(it);
}
export function refit(it, own) { const k = kindOf(own, it.slot); if (!k || k === it.k) return it; if (it.legend) { const a = fits(it.slot, it.k), b = fits(it.slot, k); it.legend = b[Math.max(0, a.indexOf(it.legend)) % b.length]; } it.k = k; return title(it); }
export const line = r => `+${vit(r.k, r.v)}${STATS[r.k].unit}${r.k === 'skill' ? SK[r.s].name + ' damage' : ''}`;
export const itemIcon = it => it.legend ? 'L_' + it.legend + (it.k ? '_' + it.k : '') : it.k ? `${{ weapon: 'W', armor: 'A', helm: 'C', gloves: 'G', boots: 'B' }[it.slot]}_${it.k}_${it.g}` : `${{ neck: 'N', ear: 'E', ring: 'R' }[it.slot]}_${it.g}`;
