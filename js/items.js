import { SK } from './skills.js';
const rnd = Math.random, pick = a => a[rnd() * a.length | 0];
export const SLOTS = { weapon: 'Weapon', armor: 'Armor', neck: 'Necklace', ear1: 'Earring', ear2: 'Earring', ring1: 'Ring', ring2: 'Ring' };
export const FITS = { weapon: ['weapon'], armor: ['armor'], neck: ['neck'], ear: ['ear1', 'ear2'], ring: ['ring1', 'ring2'] };
export const KIND = { weapon: 'Weapon', armor: 'Armor', neck: 'Necklace', ear: 'Earring', ring: 'Ring' };
export const GRADES = [{ name: 'D', mul: 1 }, { name: 'C', mul: 1.35 }, { name: 'B', mul: 1.75 }, { name: 'A', mul: 2.2 }, { name: 'S', mul: 2.7 }];
export const BAG = 12;
export const STATS = {
  dmg: { base: 4, unit: '% damage' }, crit: { base: 2.5, unit: '% critical chance' }, critd: { base: 9, unit: '% critical damage' }, cd: { base: 2.4, unit: '% faster skills' }, area: { base: 3.4, unit: '% area' },
  hp: { base: 9, unit: ' max HP' }, guard: { base: 2.2, unit: '% P. Def.' }, aspd: { base: 4, unit: '% attack speed' }, regen: { base: .22, unit: ' HP per second', dec: 2 }, barrier: { base: 5, unit: ' CP' }, speed: { base: 2, unit: '% move speed' },
  zeal: { base: 5, unit: '% faster ultimate' }, luck: { base: 7, unit: '% better finds' }, xp: { base: 3.5, unit: '% experience' }, pick: { base: 12, unit: '% pickup range' }, silver: { base: 10, unit: '% adena' }, skill: { base: 10, unit: '% ' }
};
const BASE = { weapon: [['dmg', 2]], armor: [['hp', 1.6], ['guard', 1]], neck: [['area', 1]], ear: [['hp', .9]], ring: [['dmg', .8]] };
const POOL = { weapon: ['crit', 'critd', 'aspd', 'cd', 'area', 'skill', 'skill'], armor: ['guard', 'regen', 'barrier', 'speed', 'hp'], neck: ['zeal', 'luck', 'xp', 'cd', 'skill', 'barrier'], ear: ['regen', 'guard', 'pick', 'silver', 'luck', 'barrier'], ring: ['crit', 'critd', 'cd', 'speed', 'skill', 'dmg'] };
const NAMES = {
  weapon: {
    sns: ['Sword of Revolution', 'Samurai Longsword', 'Sword of Damascus', 'Tallum Blade', 'Forgotten Blade'], two: ['Claymore', 'Berserker Blade', 'Great Sword', 'Dragon Slayer', 'Heaven\'s Divider'],
    dual: ['Saber*Saber', 'Stormbringer*Katana', 'Samurai Longsword*Samurai Longsword', 'Tallum Blade*Tallum Blade', 'Forgotten Blade*Forgotten Blade'], pole: ['Glaive', 'Orcish Poleaxe', 'Lance', 'Halberd', 'Saint Spear'],
    dagger: ['Mithril Dagger', 'Crystal Dagger', 'Demon\'s Dagger', 'Bloody Orchid', 'Angel Slayer'], fist: ['Scallop Jamadhr', 'Great Pata', 'Arthro Nail', 'Blood Tornado', 'Demon Splinter'], blunt: ['Tarbar', 'Yaksa Mace', 'Deadman\'s Glory', 'Elysian', 'Basalt Battlehammer'],
    bow: ['Strengthened Long Bow', 'Crystallized Ice Bow', 'Bow of Peril', 'Carnage Bow', 'Shining Bow'], staff: ['Staff of Magic', 'Demon\'s Staff', 'Sprite\'s Staff', 'Branch of the World Tree', 'Tears of Fallen Angel'], rod: ['Ghost Staff', 'Cursed Staff', 'Staff of Evil Spirits', 'Dasparion\'s Staff', 'The Staff']
  },
  armor: { heavy: ['Brigandine Tunic', 'Full Plate Armor', 'Doom Plate Armor', 'Dark Crystal Breastplate', 'Dragon Scale Mail'], light: ['Manticore Skin Shirt', 'Plated Leather', 'Blue Wolf Leather Armor', 'Unicorn Leather Armor', 'Dragon Leather Armor'], robe: ['Tunic of Knowledge', 'Karmian Tunic', 'Avadon Robe', 'Dark Crystal Robe', 'Major Arcana Robe'], tunic: ['Mithril Tunic', 'Demon\'s Tunic', 'Blue Wolf Tunic', 'Dasparion\'s Robe', 'The Robe'] },
  neck: ['Elven Necklace', 'Blessed Necklace', 'Necklace of Black Ore', 'Phoenix Necklace', 'Dragon Necklace'], ear: ['Elven Earring', 'Nassen\'s Earring', 'Earring of Black Ore', 'Phoenix Earring', 'Sand Dragon Earring'], ring: ['Elven Ring', 'Ring of Ages', 'Ring of Black Ore', 'Phoenix Ring', 'Ring of Aurakyria']
};
const MELEE = ['sns', 'two', 'dual', 'pole', 'dagger', 'fist', 'blunt'];
export const LEGENDS = {
  giantsbane: { slot: 'weapon', for: MELEE, name: { sns: 'Infinity Blade', two: 'Infinity Cleaver', dual: 'Infinity Wing', pole: 'Infinity Spear', dagger: 'Infinity Stinger', fist: 'Infinity Fang', blunt: 'Infinity Axe' }, text: 'Stunned foes take 60% more damage.' },
  redharvest: { slot: 'weapon', for: MELEE, name: { sns: 'Dark Legion\'s Edge', two: 'Demonic Sword Zariche', dual: 'Blood Sword Akamanah', pole: 'Tallum Glaive', dagger: 'Soul Separator', fist: 'Dragon Grinder', blunt: 'Dragon Hunter Axe' }, text: 'Every fifth kill lashes out at all foes around you.' },
  farwind: { slot: 'weapon', for: ['bow'], name: 'Draconic Bow', text: '+45% damage to foes over 6 paces away.' }, splinter: { slot: 'weapon', for: ['bow'], name: 'Infinity Bow', text: 'Slain foes have a 22% chance to throw three arrows.' },
  stareater: { slot: 'weapon', for: ['staff'], name: 'Arcana Mace', text: 'Each cast has a 14% chance to call a falling star.' }, wintertooth: { slot: 'weapon', for: ['staff'], name: 'Imperial Staff', text: 'Every eighth cast sends out a freezing ring.' },
  crook: { slot: 'weapon', for: ['rod'], name: 'Infinity Rod', text: 'One more of every servitor you call, and 15% more damage from them.' }, gravebell: { slot: 'weapon', for: ['rod'], name: 'Daimon Crystal', text: 'One kill in seven ends in a burst of cold light.' },
  thorns: { slot: 'armor', name: 'Armor of Nightmare', text: 'Foes that touch you take heavy damage and are thrown back.' }, martyr: { slot: 'armor', name: 'Imperial Crusader Armor', text: 'Survive a killing blow. Once every 60 seconds.' },
  twinmoon: { slot: 'neck', name: 'Necklace of Valakas', text: 'You can dash twice in a row.' }, stillwater: { slot: 'neck', name: 'Frintezza\'s Necklace', text: 'Your ultimate heals 30% of your HP.' },
  echo: { slot: 'ear', name: 'Earring of Antharas', text: 'Your ultimate lasts 50% longer.' }, bloodpearl: { slot: 'ear', name: 'Zaken\'s Earring', text: 'Critical hits restore a little HP.' },
  hours: { slot: 'ring', name: 'Ring of Baium', text: 'Kills have a 4% chance to make every skill ready.' }, ashen: { slot: 'ring', name: 'Ring of Core', text: 'Your dash leaves a trail of fire.' }
};
const round = (k, v) => { const d = STATS[k].dec ?? (v < 10 ? 1 : 0); return +v.toFixed(d); };
let uid = 1;
const pow = it => Math.round([...it.base, ...it.rolls].reduce((a, r) => a + r.v / STATS[r.k].base * 10, 0) + (it.legend ? 25 : 0)), title = it => { const L = LEGENDS[it.legend], n = NAMES[it.slot]; it.name = ['', '+4 ', '+8 ', ''][it.q] + (L ? (typeof L.name === 'string' ? L.name : L.name[it.k]) : (Array.isArray(n) ? n : n[it.k])[it.g]); return it; };
const fits = (slot, k) => Object.keys(LEGENDS).filter(l => LEGENDS[l].slot === slot && (!LEGENDS[l].for || LEGENDS[l].for.includes(k)));
export function rollItem(own, t, q, o = {}) {
  const slot = o.slot || pick(['weapon', 'armor', 'neck', 'ear', 'ring', 'ear', 'ring']), g = o.grade ?? Math.min(4, (t / 125 | 0) + (rnd() < .2 ? 1 : 0)), mul = GRADES[g].mul * (1 + .13 * q), it = { uid: uid++, slot, k: own[slot], q, g, base: [], rolls: [], legend: null };
  for (const [k, m] of BASE[slot]) it.base.push({ k, v: round(k, STATS[k].base * m * mul) });
  const pool = [...POOL[slot]], mine = (o.skills || []).filter(k => SK[k].dmg);
  for (let i = 0; i < Math.min(3, q + 1); i++) { let k = pool.splice(rnd() * pool.length | 0, 1)[0], s = null; if (k === 'skill') { s = pick(mine.filter(m => !it.rolls.some(x => x.s === m))); if (!s) k = 'dmg'; } it.rolls.push({ k, v: round(k, STATS[k].base * mul * (.8 + rnd() * .4)), ...(s && { s }) }); }
  if (q === 3) it.legend = pick(fits(slot, it.k)); it.power = pow(it); it.price = 4 + Math.round(it.power * .3) + q * 4; return title(it);
}
export function refit(it, own) { const k = own[it.slot]; if (!k || k === it.k) return it; if (it.legend) { const a = fits(it.slot, it.k), b = fits(it.slot, k); it.legend = b[Math.max(0, a.indexOf(it.legend)) % b.length]; } it.k = k; return title(it); }
export const line = r => `+${r.v}${STATS[r.k].unit}${r.k === 'skill' ? SK[r.s].name + ' damage' : ''}`;
export const itemIcon = it => it.legend ? 'L_' + it.legend + (it.k ? '_' + it.k : '') : it.k ? `${it.slot === 'weapon' ? 'W' : 'A'}_${it.k}_${it.g}` : `${{ neck: 'N', ear: 'E', ring: 'R' }[it.slot]}_${it.g}`;
