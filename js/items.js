import { SKILLS } from './data.js';
const rnd = Math.random, pick = a => a[rnd() * a.length | 0];
export const SLOTS = { weapon: 'Weapon', armor: 'Armour', neck: 'Necklace', ear1: 'Earring', ear2: 'Earring', ring1: 'Ring', ring2: 'Ring' };
export const FITS = { weapon: ['weapon'], armor: ['armor'], neck: ['neck'], ear: ['ear1', 'ear2'], ring: ['ring1', 'ring2'] };
export const KIND = { weapon: 'Weapon', armor: 'Armour', neck: 'Necklace', ear: 'Earring', ring: 'Ring' };
export const GRADES = [{ name: 'D', mul: 1 }, { name: 'C', mul: 1.35 }, { name: 'B', mul: 1.75 }, { name: 'A', mul: 2.2 }, { name: 'S', mul: 2.7 }];
export const BAG = 12;
export const STATS = {
  dmg: { base: 4, unit: '% damage', of: 'of Might' }, crit: { base: 2.5, unit: '% critical chance', of: 'of the Hawk' }, critd: { base: 9, unit: '% critical damage', of: 'of Cruelty' }, cd: { base: 2.4, unit: '% faster skills', of: 'of Haste' }, area: { base: 3.4, unit: '% area', of: 'of Reach' },
  hp: { base: 9, unit: ' max health', of: 'of the Bear' }, guard: { base: 1.7, unit: '% damage taken', neg: 1, of: 'of the Wall' }, regen: { base: .22, unit: ' health per second', of: 'of Mending', dec: 2 }, barrier: { base: 5, unit: ' barrier', of: 'of Warding' }, speed: { base: 2, unit: '% move speed', of: 'of the Wind' },
  zeal: { base: 5, unit: '% faster ultimate', of: 'of Zeal' }, luck: { base: 7, unit: '% better finds', of: 'of Fortune' }, xp: { base: 3.5, unit: '% experience', of: 'of Learning' }, pick: { base: 12, unit: '% pickup range', of: 'of the Lodestone' }, silver: { base: 10, unit: '% silver', of: 'of Greed' }, skill: { base: 10, unit: '% ', of: 'of Mastery' }
};
const BASE = { weapon: [['dmg', 2]], armor: [['hp', 1.6], ['guard', 1]], neck: [['area', 1]], ear: [['hp', .9]], ring: [['dmg', .8]] };
const POOL = { weapon: ['crit', 'critd', 'cd', 'area', 'skill', 'skill'], armor: ['guard', 'regen', 'barrier', 'speed', 'hp'], neck: ['zeal', 'luck', 'xp', 'cd', 'skill', 'barrier'], ear: ['regen', 'guard', 'pick', 'silver', 'luck', 'barrier'], ring: ['crit', 'critd', 'cd', 'speed', 'skill', 'dmg'] };
const NAMES = {
  weapon: { warrior: ['Militia Sword', 'Soldier\'s Broadsword', 'Knight\'s Longsword', 'Runed Warblade', 'Kingsteel Blade'], archer: ['Hunting Bow', 'Recurve Bow', 'Yew Longbow', 'Horn Greatbow', 'Stormwood Bow'], mage: ['Ash Staff', 'Oak Staff', 'Runed Staff', 'Crystal Staff', 'Astral Sceptre'], summoner: ['Bone Totem', 'Antler Rod', 'Spirit Crook', 'Gravewood Staff', 'Soul Lantern'] },
  armor: { warrior: ['Mail Shirt', 'Brigandine', 'Half Plate', 'Full Plate', 'Dragon Plate'], archer: ['Hide Vest', 'Leather Jerkin', 'Studded Leather', 'Shadow Leather', 'Wyvern Leather'], mage: ['Linen Robe', 'Wool Robe', 'Silk Robe', 'Runed Robe', 'Astral Robe'], summoner: ['Fur Wrap', 'Bone Harness', 'Spirit Cloak', 'Grave Shroud', 'Soul Vestment'] },
  neck: ['Bead Necklace', 'Silver Pendant', 'Jade Amulet', 'Ruby Choker', 'Moonstone Necklace'], ear: ['Copper Earring', 'Silver Earring', 'Coral Earring', 'Sapphire Earring', 'Moonstone Earring'], ring: ['Copper Ring', 'Silver Ring', 'Garnet Ring', 'Sapphire Ring', 'Moonstone Ring']
};
export const LEGENDS = {
  giantsbane: { slot: 'weapon', cls: 'warrior', name: 'Giant\'s Regret', text: 'Stunned foes take 60% more damage.' }, redharvest: { slot: 'weapon', cls: 'warrior', name: 'Red Harvest', text: 'Every fifth kill lashes out at all foes around you.' },
  farwind: { slot: 'weapon', cls: 'archer', name: 'Farwind', text: '+45% damage to foes over 6 paces away.' }, splinter: { slot: 'weapon', cls: 'archer', name: 'Splinterbough', text: 'Slain foes have a 22% chance to throw three arrows.' },
  stareater: { slot: 'weapon', cls: 'mage', name: 'Star-Eater', text: 'Each cast has a 22% chance to call a falling star.' }, wintertooth: { slot: 'weapon', cls: 'mage', name: 'Winter\'s Tooth', text: 'Every fifth cast sends out a freezing ring.' },
  crook: { slot: 'weapon', cls: 'summoner', name: 'Shepherd of the Lost', text: 'One more of every servant you call.' }, gravebell: { slot: 'weapon', cls: 'summoner', name: 'Gravebell', text: 'Servants\' blows have a 14% chance to burst.' },
  thorns: { slot: 'armor', name: 'Hide of the Old Boar', text: 'Foes that touch you take heavy damage and are thrown back.' }, martyr: { slot: 'armor', name: 'Martyr\'s Coat', text: 'Survive a killing blow. Once every 60 seconds.' },
  twinmoon: { slot: 'neck', name: 'Twin Moon Locket', text: 'You can dash twice in a row.' }, stillwater: { slot: 'neck', name: 'Stillwater Pendant', text: 'Your ultimate heals 30% of your health.' },
  echo: { slot: 'ear', name: 'Echoing Drop', text: 'Your ultimate lasts 50% longer.' }, bloodpearl: { slot: 'ear', name: 'Blood Pearl', text: 'Critical hits restore a little health.' },
  hours: { slot: 'ring', name: 'Band of Stolen Hours', text: 'Kills have a 4% chance to make every skill ready.' }, ashen: { slot: 'ring', name: 'Ashen Signet', text: 'Your dash leaves a trail of fire.' }
};
const round = (k, v) => { const d = STATS[k].dec ?? (v < 10 ? 1 : 0); return +v.toFixed(d); };
let uid = 1;
export function rollItem(cls, t, q, o = {}) {
  const slot = o.slot || pick(['weapon', 'armor', 'neck', 'ear', 'ring', 'ear', 'ring']), g = o.grade ?? Math.min(4, (t / 125 | 0) + (rnd() < .2 ? 1 : 0)), mul = GRADES[g].mul * (1 + .13 * q), it = { uid: uid++, slot, cls, q, g, base: [], rolls: [], legend: null };
  for (const [k, m] of BASE[slot]) it.base.push({ k, v: round(k, STATS[k].base * m * mul) });
  const pool = [...POOL[slot]], skills = Object.keys(SKILLS).filter(k => SKILLS[k].cls === cls), own = (o.skills || []).filter(k => (SKILLS[k].main || ['dmg'])[0] === 'dmg');
  for (let i = 0; i < Math.min(3, q + 1); i++) { const k = pool.splice(rnd() * pool.length | 0, 1)[0], r = { k, v: round(k, STATS[k].base * mul * (.8 + rnd() * .4)) }; if (k === 'skill') { const hit = skills.filter(s => (SKILLS[s].main || ['dmg'])[0] === 'dmg' && !it.rolls.some(x => x.s === s)); r.s = own.length && rnd() < .7 ? pick(own) : pick(hit); if (it.rolls.some(x => x.s === r.s)) r.s = pick(hit); } it.rolls.push(r); }
  if (q === 3) { const l = Object.keys(LEGENDS).filter(k => LEGENDS[k].slot === slot && (!LEGENDS[k].cls || LEGENDS[k].cls === cls)); it.legend = pick(l); }
  const n = NAMES[slot], best = [...it.rolls].sort((a, b) => b.v / STATS[b.k].base - a.v / STATS[a.k].base)[0]; it.name = it.legend ? LEGENDS[it.legend].name : (Array.isArray(n) ? n : n[cls])[g] + (q ? ' ' + STATS[best.k].of : '');
  it.power = Math.round([...it.base, ...it.rolls].reduce((a, r) => a + r.v / STATS[r.k].base * 10, 0) + (it.legend ? 25 : 0)); it.price = 4 + Math.round(it.power * .3) + q * 4; return it;
}
export const line = r => `${STATS[r.k].neg ? '-' : '+'}${r.v}${STATS[r.k].unit}${r.k === 'skill' ? SKILLS[r.s].name + ' damage' : ''}`;
export const itemIcon = it => it.slot === 'weapon' ? { warrior: 'sword', archer: 'bow', mage: 'staff', summoner: 'totem' }[it.cls] : it.slot;
