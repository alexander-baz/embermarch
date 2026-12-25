import { BODY, PK_AT, PKS, PKNAMES, TOWNS, RAIDS, MATES, NICKS, PARTY_AT, HUNTS, BUFFS, BLESS, FOES, BOSSES, AFFIX, RARITY, FINAL_AT } from './data.js';
import { SK, PS, ALWAYS, stOf, rootOf, COL } from './skills.js';
import { CLASSES, WEAPONS, RAID, JOB_LV, ACT_SLOTS, PAS_SLOTS, known, lineOf } from './classes.js';
import { rollItem, tierAt, refit, suitOf, suitStats, FITS, SLOTS, KIND, BAG } from './items.js';
const DOTS = [['burn', 'burnD', 'burnT', 'd_burn'], ['bleed', 'bleedD', 'bleedT', 'd_bleed'], ['poison', 'poisonD', 'poisonT', 'd_poison']];
const TAU = Math.PI * 2, rnd = Math.random, CELL = 2.5, pick = a => a[rnd() * a.length | 0];
export const MAX_FOES = 360;
const PETK = new Set(['pack', 'brute', 'caster', 'cubic', 'gunner', 'raise', 'orbs']), NEEDS = {}; for (const [w, l] of [['dagger', 'mortal_blow deadly_blow backstab dagger_mastery'], ['bow', 'power_shot stun_shot burst_shot double_shot lethal_shot bow_mastery long_shot rapid_shot'], ['sns two blunt dual', 'power_strike power_smash fatal_strike sword_blunt_mastery'], ['fist', 'iron_punch burning_fist soul_breaker stunning_fist force_blaster force_buster force_storm hurricane_assault fist_mastery'], ['dual', 'triple_slash triple_sonic_slash double_sonic_slash dual_weapon_mastery'], ['pole two', 'wild_sweep whirlwind thunder_storm'], ['pole two blunt', 'polearm_mastery'], ['blunt pole two', 'blunt_mastery']]) for (const k of l.split(' ')) NEEDS[k] = w.split(' ');
const START = { fighter: 'power_strike', elven_fighter: 'power_strike', dark_fighter: 'power_strike', orc_fighter: 'power_strike', orc_mage: 'chill_flame', dwarven_fighter: 'spoil' };
const key = (x, z) => (Math.floor(x / CELL) + 4096) * 8192 + Math.floor(z / CELL) + 4096;
const wrapA = d => ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;

export class Sim {
  constructor(id, zone, meta, vigil, fx, on) {
    const hero = CLASSES[id]; Object.assign(this, { hero, zone, meta, vigil, fx, on }); this.line = lineOf(id); this.study(); this.hard = zone.hard * (1 + .24 * vigil);
    this.t = 0; this.x = 0; this.z = 0; this.ang = 0; this.moving = false; this.mx = 0; this.mz = 0; this.vx = 0; this.vz = 0;
    this.lvl = 1; this.xp = 0; this.need = this.toNext(1); this.silver = 0; this.kills = 0; this.charges = 100; this.quest = null; this.questAt = 7; this.questN = 0; this.useCharges = true;
    this.first = START[id] || hero.skill; this.skills = this.first ? [this.fresh1(this.first, 1, 0)] : []; this.auto = { cd: .3 }; this.passives = []; this.legs = new Set(); this.suit = -1;
    this.foes = []; this.shots = []; this.eshots = []; this.items = []; this.patches = []; this.teles = []; this.delayed = []; this.risen = []; this.graves = []; this.orbits = []; this.gear = {}; this.bag = []; this.whirl = null; this.cries = {}; this.cryP = 0; this.promo = null; this.shopAt = 40; this.shopN = 0; this.bar = 0; this.barT = 0; this.second = false; this.martyrCd = 0; this.lootAt = 22; this.lootN = 0; this.harvest = 0; this.shocks = []; this.pois = []; this.boons = [];
    this.grid = new Map(); this.boss = null; this.bossN = 0; this.finalDone = false; this.over = false; this.won = false;
    this.spawnAcc = 0; this.dashT = 0; this.dashCd = 0; this.dashMax = 1; this.dashX = 0; this.dashZ = 0; this.inv = 0; this.hurtCd = 0; this.eliteAt = 50; this.eliteN = 0; this.spin = 0;
    this.rerolls = 2 + (meta.reroll || 0); this.revive = meta.wind || 0; this.pending = 0; this.dealt = {}; this.solids = []; this.hitFlash = 0; this.ult = 100; this.ulting = null; this.streak = 0; this.bestStreak = 0; this.lungeT = 0; this.answerCd = 0; this.wardCd = 0; this.tempestCd = 2; this.feastN = 0; this.nearN = 0; this.poiAt = 18; this.poiN = 0; this.guideN = 0; this.party = []; this.asked = 0; this.raidN = 0; this.pkN = 0; this.pk = null; this.guards = TOWNS[zone.id].folk.filter(f => f.guard).map(f => ({ ...f, cd: 1, atk: 0 })); this.urnAt = 6; this.eventN = 0; this.casts = 0; this.webT = 0;
    for (const slot of ['weapon', 'armor']) this.equip(rollItem(hero, 0, meta.kit ? 1 : 0, { slot, tier: 0, skills: this.skills.map(q => q.id) })); this.recalc(); this.hp = this.maxhp; this.bar = this.barMax;
  }
  toNext(l) { return l >= 75 ? 1e9 : Math.floor(2 + l + l ** 2 * .17 + l ** 3 * .003); }
  fresh1(id, r, bonus) { return { id, r, cd: .3, max: 1, bonus, units: [] }; }
  study() { this.lore = known(this.line); this.depth = {}; for (const c of this.line) for (const k in CLASSES[c].learn) this.depth[k] = (this.depth[k] || 0) + 1; this.gone = new Set(); for (const k in this.lore) if (SK[k]?.from && this.lore[k] <= (this.lvl || 1)) for (let f = SK[k].from; f; f = SK[f].from) this.gone.add(f); }
  sum(k) { let v = this.hero.mods[k] || 0; for (const q of this.passives) if (PS[q.id].stat === k) v += PS[q.id].per * q.v; for (const q of this.skills) if (SK[q.id].gain?.[0] === k) v += stOf(q.id, q.r).gain * (1 + q.bonus); for (const s in this.gear) { const it = this.gear[s]; for (const r of it.base) if (r.k === k) v += r.v; for (const r of it.rolls) if (r.k === k) v += r.v; } for (const r of this.suitLines) if (r.k === k) v += r.v; for (const b of this.boons) v += BUFFS[b.id][3][k] || 0; for (const m of this.party) if (!(m.down > 0)) v += MATES[m.cls].mods?.[k] || 0; return v; }
  leg(id) { return this.legs.has(id); }
  buff(ids, t) { for (const id of ids) { const b = this.boons.find(q => q.id === id); if (b) b.t = Math.max(b.t, t); else this.boons.push({ id, t }); } this.recalc(); }
  recalc() {
    BODY.at(this.lvl);
    this.legs = new Set(Object.values(this.gear).map(i => i.legend || i.perk).filter(Boolean)); this.suit = suitOf(this.gear); this.suitLines = suitStats(this.hero.armor, this.suit);
    const m = this.meta, R = i => this.legs.has(i) ? 1 : 0, S = k => this.sum(k), W = WEAPONS[this.hero.weapon]; let pd = 0; for (const q of this.passives) if (PS[q.id].stat === 'dmg') pd += PS[q.id].per * q.v;
    this.sk = {}; for (const i of Object.values(this.gear)) for (const r of i.rolls) if (r.k === 'skill') { const k = rootOf(r.s); this.sk[k] = (this.sk[k] || 0) + r.v / 100; } this.reap = this.skills.some(q => SK[q.id].kind === 'raise' || SK[q.id].kind === 'corpse');
    this.maxhp = Math.round((this.hero.hp + this.hero.up * (this.lvl - 1) + S('hp') + 8 * (m.hide || 0) + 35 * R('vigor')) * (R('dread') ? .75 : 1)); this.lvMul = 1 + .017 * (this.lvl - 1);
    this.baseMul = this.lvMul * (1 + pd / 100) * (1 + (S('dmg') - pd) / 100) * (1 + .03 * (m.edge || 0)) * (R('dread') ? 1.4 : 1) * (R('might') ? 1.12 : 1);
    this.cdMul = Math.max(.4, 1 - S('cd') / 100 - .12 * R('haste')); this.speed = this.hero.speed * (1 + S('speed') / 100 + .02 * (m.boots || 0) + .08 * R('stride')); this.autoCd = W.cd * Math.max(.35, 1 / (1 + S('aspd') / 100)) * (.5 + .5 * this.cdMul);
    this.area = 1 + S('area') / 100 + .22 * R('reach'); this.crit = .05 + (W.crit || 0) + S('crit') / 100 + .08 * R('deadly'); this.critMul = (R('deadly') ? 3 : 2) + S('critd') / 100;
    this.pick = 2.6 * (1 + S('pick') / 100); this.regen = S('regen') + R('vigor'); this.guard = 1 / (1 + S('guard') / 100);
    this.luck = S('luck') / 100 + .1 * (m.charm || 0) + .6 * R('stride'); this.zeal = 1 + S('zeal') / 100 + .06 * (m.drum || 0) + .3 * R('haste'); this.xpMul = (1 + .04 * (m.tome || 0)) * (1 + S('xp') / 100); this.coinMul = (1 + .1 * (m.purse || 0) + S('silver') / 100) * (1 + .25 * this.vigil) * (R('greed') ? 2 : 1);
    this.leechK = S('leech'); this.rage = S('rage') / 100; this.giant = S('giant') / 100; this.thorn = S('thorn'); this.dodge = Math.min(.45, S('dodge') / 100); this.far = S('far') / 100 + (this.leg('farwind') ? .45 : 0); this.status = S('status') / 100; this.pet = 1.3 + S('pet') / 100 + (this.leg('crook') ? .15 : 0); this.petCd = Math.max(.4, this.cdMul * (1 - Math.min(.5, S('petcd') / 100))); this.hexlen = 1 + S('hexlen') / 100; this.barMax = Math.round(S('barrier')); this.bar = Math.min(this.bar || 0, this.barMax);
  }
  stats() { return [['Damage', '+' + Math.round((this.baseMul - 1) * 100) + '%'], ['Critical', Math.round(this.crit * 100) + '%, x' + this.critMul.toFixed(1)], ['Skill speed', '+' + Math.round((1 / this.cdMul - 1) * 100) + '%'], ['Attacks', (1 / this.autoCd).toFixed(1) + ' /s'], ['Area', '+' + Math.round((this.area - 1) * 100) + '%'], ['HP', Math.round(this.maxhp * BODY.k) + (this.barMax ? ' +' + Math.round(this.barMax * BODY.k) + ' CP' : '')], ['HP recovery', (this.regen * BODY.k).toFixed(1) + ' /s'], ['Damage taken', Math.round(this.guard * 100) + '%'], ['Move speed', this.speed.toFixed(1)]]; }
  worn(it) { const F = FITS[it.slot]; return F.find(k => !this.gear[k]) || F.reduce((a, b) => this.gear[b].power < this.gear[a].power ? b : a); }
  equip(it, key = this.worn(it)) { const f = this.maxhp ? this.hp / this.maxhp : 1, old = this.gear[key]; this.bag = this.bag.filter(i => i !== it); this.gear[key] = it; if (old) this.stash(old); this.recalc(); this.hp = this.maxhp * f; if (it.q === 3) this.on.deed('legend'); if (Object.keys(this.gear).length === Object.keys(SLOTS).length) this.on.deed('dressed'); if (this.suit >= 0) this.on.deed('suit'); return old; }
  sell(it) { this.bag = this.bag.filter(i => i !== it); this.silver += it.price; }
  stash(it) { this.bag.push(it); if (this.bag.length > BAG) { const w = this.bag.reduce((a, b) => b.power < a.power ? b : a); this.sell(w); if (this.on.sold) this.on.sold(w); } }
  gain(it) { const free = FITS[it.slot].some(k => !this.gear[k]); if (free) this.equip(it); else this.stash(it); this.on.gear(it, free); }
  roll(q, o = {}) { return rollItem(this.hero, this.t, q, { ...o, lvl: this.lvl, skills: this.skills.map(s => s.id), have: this.legs }); }
  loot(min = 0, slot) { return this.roll(Math.max(min, this.rarity()), { slot }); }
  chestItems(tier) { const l = Object.keys(KIND), out = [], n = tier > 1 ? 3 : 2; for (let i = 0; i < n; i++) out.push(this.loot(tier > 2 || (tier > 1 && !i) ? 2 : 1, l.splice(rnd() * l.length | 0, 1)[0])); return out.sort((a, b) => b.q - a.q); }
  heal(n) { this.hp = Math.min(this.maxhp, this.hp + n); }
  near(x, z, r, cb) { const a = Math.floor((x - r - 2) / CELL), b = Math.floor((x + r + 2) / CELL), c = Math.floor((z - r - 2) / CELL), d = Math.floor((z + r + 2) / CELL); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const l = this.grid.get((i + 4096) * 8192 + j + 4096); if (l) for (const e of l) if (!e.dead) { const dx = e.x - x, dz = e.z - z, q = r + e.r; if (dx * dx + dz * dz < q * q) cb(e, dx, dz); } } }
  closest(x, z, max, skip) { let best = null, bd = max * max; for (const e of this.foes) if (!e.dead && !(skip && skip.has(e))) { const d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d < bd) { bd = d; best = e; } } return best; }
  crowd(max, r) { let best = null, bn = -1; for (let i = 0; i < 6; i++) { const e = this.some(max); if (!e) return null; let n = 0; this.near(e.x, e.z, r, () => { n++; }); if (n > bn) { bn = n; best = e; } } return best; }
  some(max) { const l = this.foes.filter(e => !e.dead && (e.x - this.x) ** 2 + (e.z - this.z) ** 2 < max * max); return l.length ? pick(l) : null; }

  spawn(type, x, z, elite, o = {}) {
    const d = FOES[type], m = this.t / 60, H = this.hard, hp = d.hp * (1 + m * .32 + m * m * .155 + m ** 3 * .072) * H * (elite ? 11 : 1);
    if (x === undefined) { const a = this.moving && rnd() < .45 ? Math.atan2(this.mx, this.mz) + (rnd() - .5) * 1.8 : rnd() * TAU, r = 25 + rnd() * 4; x = this.x + Math.sin(a) * r; z = this.z + Math.cos(a) * r; }
    const e = { type, x, z, hp, max: hp, r: d.r * (elite ? 1.6 : 1), scale: elite ? 1.75 : .94 + rnd() * .18, speed: d.speed * (.9 + rnd() * .2) * (elite ? .92 : 1), dmg: d.dmg * Math.min(1, .54 + m * .1) * (1 + m * .085 + m * m * .032) * (.6 + .4 * H) * (elite ? 1.5 : 1), xp: d.xp, elite, affix: null, flash: 0, slow: 0, slowAmt: 0, stun: 0, burn: 0, burnD: 0, bleed: 0, bleedD: 0, poison: 0, poisonD: 0, hex: 0, hexA: 0, weak: 0, weakA: 0, taunt: 0, fear: 0, spoil: 0, hitAt: 0, shoot: d.shoot ? 1 + rnd() * d.shoot : 0, act: 1 + rnd() * 3, wind: 0, rush: 0, rx: 0, rz: 0, fuse: 0, hyped: 0, atk: 0, ph: rnd() * 9, walk: rnd() * 6, kx: 0, kz: 0, ang: Math.atan2(this.x - x, this.z - z), wardAt: 0, dead: false, life: 0, ...o };
    if (elite) { e.affix = pick(Object.keys(AFFIX)); if (e.affix === 'swift') e.speed *= 1.5; if (e.affix === 'warded') { e.hp = e.max = hp * 1.4; } }
    this.foes.push(e); return e;
  }
  spawnBoss(id) {
    const d = BOSSES[id], a = rnd() * TAU, hp = [8200, 52000, 150000, 370000][d.final ? 3 : Math.max(0, this.bossN - 1)] * d.hp * this.hard;
    const e = { type: id, boss: d, id, x: this.x + Math.sin(a) * 13, z: this.z + Math.cos(a) * 10 - 2, hp, max: hp, r: d.r, scale: 1, speed: d.speed, dmg: d.dmg * (.6 + .4 * this.hard) * [.7, .85, 1, 1][d.final ? 3 : Math.max(0, this.bossN - 1)], xp: 0, flash: 0, slow: 0, slowAmt: 0, stun: 0, burn: 0, burnD: 0, bleed: 0, bleedD: 0, poison: 0, poisonD: 0, hex: 0, hexA: 0, weak: 0, weakA: 0, taunt: 0, fear: 0, spoil: 0, hitAt: 0, ph: 0, walk: 0, kx: 0, kz: 0, ang: 0, wardAt: 0, dead: false, n: 0, actT: 1.3, wind: 0, rush: 0, rx: 0, rz: 0, spiral: 0, sa: 0, air: 0, breath: 0, rage: false, atk: 0, y: 0, life: 0 };
    e.ang = Math.atan2(this.x - e.x, this.z - e.z); for (const f of this.foes) if (!f.elite && !f.raid && !f.pk && !f.boss && rnd() < .6) f.gone = 1; this.foes = this.foes.filter(f => !f.gone); this.foes.push(e); this.boss = e; this.near(e.x, e.z, 7, (f, dx, dz) => { const l = Math.hypot(dx, dz) || 1; f.kx += dx / l * 20; f.kz += dz / l * 20; });
    this.fx.sfx('boss'); this.on.log(d.name + ' has appeared.', 'boss'); this.on.boss(e);
  }
  mul(e) {
    let k = this.baseMul * (this.empowered ? 1.5 : 1); if (this.leg('greed')) k *= 1 + Math.min(.4, this.silver / 2000); if (this.lungeT > 0) k *= 1.5; if (this.leg('throng')) k *= 1 + Math.min(.6, this.nearN * .03);
    if (this.leg('opener') && e.hp > e.max * .8) k *= 1.45; if (this.leg('prey') && (e.slow > 0 || e.stun > 0)) k *= 1.3; if (e.affix === 'warded' && e.life % 6 < 3) k *= .35; if (e.boss) k *= RAID[this.hero.id] || 1;
    if (e.hex > 0) k *= 1 + e.hexA; if (this.cryP) k *= 1 + this.cryP; if (this.giant && (e.boss || e.elite)) k *= 1 + this.giant; if (this.rage) k *= 1 + this.rage * (1 - this.hp / this.maxhp); if (this.far && (e.x - this.x) ** 2 + (e.z - this.z) ** 2 > 36) k *= 1 + this.far; if (this.status && (e.burn > 0 || e.slow > 0 || e.stun > 0)) k *= 1 + this.status; if (e.stun > 0 && this.leg('giantsbane')) k *= 1.6; return k;
  }
  hurt(e, dmg, src, kx = 0, kz = 0, chain = true) {
    if (e.dead || e.air > 0 || e.roar > 0 && e.guarded) return; const crit = rnd() < this.crit; dmg *= this.mul(e) * (crit ? this.critMul : 1) * (.92 + rnd() * .16);
    e.hp -= dmg; e.flash = .11; if (!e.boss) { const k = (e.elite ? .22 : 1) * (this.leg('might') ? 2 : 1); e.kx += kx * k; e.kz += kz * k; }
    { const k = SK[src] ? rootOf(src) : src; this.dealt[k] = (this.dealt[k] || 0) + dmg; } if (e.boss) this.ult = Math.min(100, this.ult + .035 * this.zeal);
    if (src?.[1] !== '_') this.fx.num(e.x, e.r * 2 + .7, e.z, Math.max(1, Math.round(dmg)), crit ? 1 : 0); if (crit) this.critN = (this.critN || 0) + 1; this.fx.hit(e, crit);
    if (crit && this.leg('bloodpearl')) this.heal(.25); if (this.leg('kindle') && src !== 'burn') { e.burn = 2; e.burnD = Math.max(e.burnD, 6); }
    if (crit && chain && this.leg('chain')) { const o = this.closest(e.x, e.z, 6, new Set([e])); if (o) { this.fx.bolt(e.x, e.z, o.x, o.z, 0xd8e4ff); this.hurt(o, 14, 'chain', 0, 0, false); } }
    if (this.leg('mercy') && !e.boss && !e.elite && e.hp < e.max * .14) e.hp = 0;
    if (e.hp <= 0) { if (!e.boss && SK[src] && !PETK.has(SK[src].kind) && -e.hp > e.max * .5 && e.max > 40) { e.xp *= 1.25; if (this.t > (this.overAt || 0)) { this.overAt = this.t + 9; this.fx.num(e.x, e.r * 2 + 1.5, e.z, 'Over-hit!', 5); this.on.log('Over-hit! Bonus experience.', 'over'); } } this.kill(e, kx, kz); } else this.fx.sfx('hit');
  }
  petHit(e, dmg, src, kx = 0, kz = 0) { const o = this.empowered; this.empowered = this.useCharges && this.charges > 0; if (this.empowered && rnd() < .12 && !(this.leg('thrift') && rnd() < .5)) this.charges--; this.hurt(e, dmg * this.pet, src, kx, kz); this.empowered = o; }
  afflict(e, st, D, d) {
    const B = e.boss, el = e.elite; if (st.stun && !B) e.stun = Math.max(e.stun, st.stun * (el ? .5 : 1)); if (st.slow) { const a = B ? .15 : st.slow / 100 * (el ? .7 : 1); e.slowAmt = e.slow > 0 ? Math.max(e.slowAmt, a) : a; e.slow = Math.max(e.slow, st.dur || 2.4); }
    if (st.burn) { e.burnD = Math.max(e.burn > 0 ? e.burnD : 0, st.burn * D); e.burn = 2.6; } if (st.bleed) { e.bleedD = Math.max(e.bleed > 0 ? e.bleedD : 0, st.bleed * D); e.bleed = 4; if (d.burst) e.bleedB = 1; } if (st.poison) { e.poisonD = Math.max(e.poison > 0 ? e.poisonD : 0, st.poison * D); e.poison = 4.5; if (d.leap) e.poisonB = 1; }
    if (st.weak) { e.weakA = Math.max(e.weak > 0 ? e.weakA : 0, Math.min(.75, st.weak / 100) * (B ? .5 : 1)); e.weak = st.dur || 4; } if (st.amp) { e.hexA = Math.max(e.hex > 0 ? e.hexA : 0, st.amp / 100 * (B ? .6 : 1)); e.hex = st.dur || 4; if (d.burst) e.hexB = 40; } if (st.fear && !B && !el) e.fear = Math.max(e.fear, st.fear);
  }
  after(e) {
    const { x, z } = e, A = this.area; if (this.reap && !e.boss) { this.graves.push({ type: e.type, x, z, t: this.t }); if (this.graves.length > 24) this.graves.shift(); }
    if (this.leechK) this.heal(this.leechK); if (e.hex > 0 && e.hexB) this.delayed.push({ t: .08, f: () => this.blast(x, z, 2.5 * A, e.hexB, 'curse_gloom', 0xc060ff) }); if (e.bleed > 0 && e.bleedB) this.delayed.push({ t: .08, f: () => this.blast(x, z, 2.3 * A, e.bleedD * 1.5, 'd_bleed', 0xff4a3a) });
    if (e.poison > 0 && e.poisonB) { const seen = new Set([e]); for (let i = 0; i < 2; i++) { const o = this.closest(x, z, 5, seen); if (!o) break; seen.add(o); o.poison = 4; o.poisonD = Math.max(o.poisonD, e.poisonD); o.poisonB = 1; this.fx.bolt(x, z, o.x, o.z, 0x8ce03a); } }
    if (this.leg('redharvest') && ++this.harvest % 5 === 0) this.delayed.push({ t: .06, f: () => { this.fx.arc(this.x, this.z, this.ang, 4.6 * A, true, 0xff6a4a); this.near(this.x, this.z, 4.6 * A, q => this.hurt(q, 34, 'redharvest')); } });
    if (this.leg('splinter') && rnd() < .22) for (let i = 0; i < 3; i++) { const a = rnd() * TAU; this.shots.push({ k: 'arrow', src: 'splinter', x, z, y: 1.2, vx: Math.sin(a) * 24, vz: Math.cos(a) * 24, a, life: .5, dmg: 20, pierce: 1, hit: new Set([e]) }); }
    if (e.spoil > 0) { this.drop('silver', x + .5, z, Math.min(e.spoilV, 1 + (this.t / 230 | 0)) * (e.elite ? 5 : 1)); this.items.at(-1).raw = 1; this.fx.sfx('coin'); } if (this.leg('gravebell') && rnd() < .14) this.delayed.push({ t: .05, f: () => this.blast(x, z, 2.2 * A, 38, 'gravebell', 0x7ff5d2) });
    if (this.leg('hours') && rnd() < .04) { for (const s of this.skills) s.cd = Math.min(s.cd, .05); this.fx.ring(this.x, this.z, 3, 0x9fdcff, .4, 0); }
    if (this.kills >= this.lootAt && !e.boss) { this.lootN++; this.lootAt = this.kills + 34 + this.lootN * 14 + rnd() * 40; this.drop('gear', x, z, this.loot()); }
  }
  kill(e, kx = 0, kz = 0) {
    if (e.dead) return; e.dead = true; this.kills++; this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak); this.ult = Math.min(100, this.ult + (e.elite ? 5 : .11) * this.zeal); this.fx.die(e, kx, kz); this.after(e);
    if (this.leg('feast') && ++this.feastN % 14 === 0) this.heal(3);
    if (e.boss) {
      this.boss = null; this.teles = []; this.eshots = []; this.shocks = []; this.on.boss(null); this.on.log(e.boss.name + ' is dead.', 'good'); this.on.deed('boss');
      for (let i = 0; i < 26; i++) this.drop('xp', e.x + (rnd() - .5) * 7, e.z + (rnd() - .5) * 7, 11); for (let i = 0; i < 10; i++) this.drop('silver', e.x + (rnd() - .5) * 6, e.z + (rnd() - .5) * 6, 6);
      if (e.boss.final) { this.finalDone = true; for (const f of this.foes) if (!f.dead) { f.dead = true; this.fx.die(f, 0, 0, true); } this.delayed.push({ t: 4.4, f: () => this.finish(true) }); } else { this.drop('chest', e.x, e.z, 2); this.drop('chest', e.x + 2, e.z, 3); this.drop('heal', e.x - 2, e.z, 50); }
      return;
    }
    if (e.owner && !e.owner.done && --e.owner.left <= 0) { e.owner.done = true; this.drop('chest', e.owner.x, e.owner.z + 1.6, 2); this.on.log('The altar falls silent.', 'good'); }
    this.drop('xp', e.x, e.z, e.xp * (e.elite ? 12 : 1));
    if (e.elite) {
      this.eliteN++; this.drop('chest', e.x + .8, e.z, e.raid ? 2 : this.eliteN % 3 ? 1 : 1.5); this.drop('silver', e.x - .8, e.z, e.raid ? 40 : 12); if (e.pk) { this.drop('silver', e.x, e.z - .9, 40); this.on.log(`${e.pk.nick} is dead and dropped an item.`, 'good'); this.fx.sfx('good'); this.on.deed('pk'); this.on.pk?.('dead', e.pk.nick); } else if (e.raid) { this.on.log(`${e.raid} is dead.`, 'good'); this.fx.sfx('good'); this.on.deed('field'); }
      if (e.affix === 'volatile') { this.tele(e.x, e.z, 4, .9, e.dmg * 1.2); } if (e.affix === 'frost') for (let i = 0; i < 14; i++) this.eshot(e.x, e.z, i * TAU / 14, 6, e.dmg * .5); if (e.affix === 'split') for (let i = 0; i < 6; i++) this.spawn(e.type, e.x + Math.sin(i) * 1.6, e.z + Math.cos(i) * 1.6);
    }
    if (e.type === 'pyre' && e.fuse <= 0 && rnd() < .5) this.blast(e.x, e.z, 2.3, 24, 'burst', 0xff7a33);
    if (this.leg('burst') && rnd() < .12) this.delayed.push({ t: .12, f: () => this.blast(e.x, e.z, 2.4 * this.area, 26, 'burst', 0xff6a2a) });
    const L = 1 + this.luck * .5, q = rnd() / L; if (this.quest?.type === e.type) this.collect(e); if (q < .035) this.drop('silver', e.x + .4, e.z, 1 + (this.t / 200 | 0)); else if (q < .049) this.drop('charge', e.x + .4, e.z, 15); else if (q < .0575) this.drop('heal', e.x + .4, e.z, 20); else if (q < .06) this.drop('magnet', e.x + .4, e.z, 1);
  }
  drop(k, x, z, v) { if (k === 'xp') for (let i = this.items.length - 1, n = 0; i >= 0 && n < 40; i--, n++) { const o = this.items[i]; if (o.k === 'xp' && !o.pull && (o.x - x) ** 2 + (o.z - z) ** 2 < 2.2) { o.v += v; return; } } if (k === 'xp' && this.items.length > 400) { const o = this.items.find(i => i.k === 'xp' && !i.pull); if (o) { o.v += v; return; } } this.items.push({ k, x, z, v, pull: false, sp: 0, ph: rnd() * 6, age: 0, hop: k === 'xp' ? .35 : .6 }); }
  damage(n, src) {
    if (this.inv > 0 || this.hurtCd > 0 || this.over || this.finalDone) return; if (this.leg('ward') && this.wardCd <= 0) { this.wardCd = 11; this.hurtCd = .5; this.fx.ring(this.x, this.z, 2.4, 0xbfd0c4, .4, 0); this.fx.sfx('anvil'); this.fx.num(this.x, 2.8, this.z, 'Blocked', 3); return; }
    if (this.dodge && rnd() < this.dodge) { this.hurtCd = .3; this.fx.num(this.x, 2.8, this.z, 'Dodged', 3); this.fx.sfx('dash'); return; }
    n *= this.guard * (src?.weak > 0 ? 1 - src.weakA : 1); this.barT = 0; if (this.bar > 0) { const q = Math.min(this.bar, n); this.bar -= q; n -= q; if (n <= 0) { this.hurtCd = .16; this.fx.num(this.x, 2.8, this.z, Math.round(q * BODY.k), 3); this.fx.sfx('anvil'); return; } } this.hp -= n; this.streak = 0; this.hurtCd = .34; this.hitFlash = 1; this.hitN = n / this.maxhp; this.hitA = src?.x === undefined ? null : Math.atan2(src.x - this.x, src.z - this.z); if (src?.affix === 'leech') src.hp = Math.min(src.max, src.hp + src.max * .12);
    this.fx.sfx('hurt'); this.fx.shake(Math.min(.6, n / 40)); this.fx.num(this.x, 2.8, this.z, Math.round(n * BODY.k), 2);
    if (this.leg('answer') && this.answerCd <= 0) { this.answerCd = 5; this.blast(this.x, this.z, 5 * this.area, 40, 'answer', 0xffd98a, 0); }
    if (src && !src.dead && this.thorn) this.hurt(src, this.thorn, 'd_thorn', 0, 0, false); if (src && !src.boss && !src.dead && this.leg('thorns')) this.hurt(src, 60, 'thorns', (src.x - this.x) * 14, (src.z - this.z) * 14);
    if (this.hp <= 0 && this.leg('martyr') && this.martyrCd <= 0) { this.martyrCd = 60; this.hp = Math.max(1, this.maxhp * .2); this.inv = 2; this.fx.levelUp(this.x, this.z, 0xffe0a0); this.fx.sfx('good'); this.on.log('The Imperial Crusader Armor holds. You live.', 'good'); return; }
    if (this.hp <= 0) { const q = this.leg('rebirth') && !this.reborn; if (this.revive || q) { if (q) this.reborn = true; else this.revive--; this.hp = this.maxhp * .6; this.inv = 3; this.blast(this.x, this.z, 9, 160, 'rebirth', 0xffb040); this.fx.sfx('good'); this.on.log('Resurrected. On your feet!', 'good'); this.near(this.x, this.z, 9, (e, dx, dz) => { const d = Math.hypot(dx, dz) || 1; e.kx += dx / d * 18; e.kz += dz / d * 18; }); } else { this.hp = 0; this.finish(false); } }
  }
  finish(won) { if (this.over) return; this.over = true; this.won = won; this.on.end(won); }

  dash() {
    if (this.dashCd > 0 || this.over || this.ulting?.kind === 'quake') return; const k = this.hero.dash, a = this.moving ? Math.atan2(this.mx, this.mz) : this.ang; this.dashX = Math.sin(a); this.dashZ = Math.cos(a); this.ang = a; const twice = this.leg('twinmoon') && !this.second; this.second = twice;
    this.dashT = k === 'roll' ? .3 : .22; this.dashMax = this.dashCd = twice ? .35 : k === 'roll' ? 2.6 : 4.2; this.inv = Math.max(this.inv, this.dashT + .15); this.dashHit = new Set(); if (this.leg('lunge')) this.lungeT = 2.2; this.fx.sfx('dash'); this.fx.dash(k);
    if (this.leg('ashen')) for (let i = 0; i < 4; i++) this.patches.push({ k: 'fire', x: this.x + this.dashX * i * 1.6, z: this.z + this.dashZ * i * 1.6, r: 1.4, life: 2.6, max: 2.6, dmg: 12, tick: .1, src: 'ashen' });
    if (k === 'blink') { this.blast(this.x, this.z, 3.6, 48, 'dash', 0x8a7aff); this.x += this.dashX * 6.5; this.z += this.dashZ * 6.5; this.dashT = .02; this.fx.puff(this.x, this.z); }
  }
  ultimate() { if (this.ult < 100 || this.ulting || this.over || this.finalDone) return; this.ult = 0; const u = this.hero.ult, T = { quake: 3.3, arrows: 3.4, meteor: 3.2, herd: 3, blades: 3, holy: 3.2 }[u.kind] * (this.leg('echo') ? 1.5 : 1); this.ulting = { ...u, c: COL[u.e], t: T, tick: 0, n: 0, ang: this.ang }; this.inv = Math.max(this.inv, u.kind === 'quake' || u.kind === 'blades' ? T : .8); if (this.leg('stillwater')) this.heal(this.maxhp * .3); this.fx.sfx('ult'); this.fx.ult(this.hero); this.on.ult(this.hero); }
  stepUlt(dt) {
    const u = this.ulting; if (!u) return; u.t -= dt; u.tick -= dt; const lv = 1 + this.lvl * .012;
    if (u.tick <= 0) { u.n++;
      if (u.kind === 'quake') { u.tick = .5; const r = 6.5 + u.n * .7; this.fx.slam(this.x, this.z, r, u.c); this.near(this.x, this.z, r, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; this.hurt(e, 72 * lv, 'ult', dx / l * 13, dz / l * 13); }); }
      if (u.kind === 'holy') { u.tick = .4; const r = 5 + (u.n % 3) * 2.4; this.fx.roar(this.x, this.z, r, u.c); this.heal(this.maxhp * .06); this.near(this.x, this.z, r, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; this.hurt(e, 58 * lv, 'ult', dx / l * 9, dz / l * 9); }); const e = this.some(13); if (e) this.star(e.x, e.z, 2.6, 60 * lv, 'ult', .4, u.c); }
      if (u.kind === 'blades') { u.tick = .055; const e = this.some(9 + (u.n % 4)); if (e) { this.fx.slash(e.x, e.z, u.c); this.fx.bolt(this.x, this.z, e.x, e.z, u.c); this.near(e.x, e.z, 1.3, q => this.hurt(q, 42 * lv, 'ult')); } }
      if (u.kind === 'arrows') { u.tick = .045; const e = this.some(17); if (e) { const x = e.x + (rnd() - .5), z = e.z + (rnd() - .5); this.fx.feather(x, z, u.c); this.delayed.push({ t: .22, f: () => this.near(x, z, 1.5, q => this.hurt(q, 38 * lv, 'ult')) }); } }
      if (u.kind === 'meteor') { u.tick = .15; if (u.t > .5) { const e = this.some(15), a = rnd() * TAU, x = e ? e.x : this.x + Math.sin(a) * 8, z = e ? e.z : this.z + Math.cos(a) * 8; this.star(x, z, 3, 58 * lv, 'ult', .5, u.c); } else if (!u.end) { u.end = 1; this.blast(this.x, this.z, 12, 220 * lv, 'ult', u.c, .9); this.fx.stop(.09); } }
      if (u.kind === 'herd') { u.tick = .12; for (let i = 0; i < 2; i++) this.shots.push({ k: 'hunt', src: 'ult', pet: u.pet, x: this.x - Math.sin(u.ang) * 17 + Math.cos(u.ang) * (rnd() - .5) * 25, z: this.z - Math.cos(u.ang) * 17 - Math.sin(u.ang) * (rnd() - .5) * 25, vx: Math.sin(u.ang) * 24, vz: Math.cos(u.ang) * 24, a: u.ang, life: 1.7, dmg: 52 * lv, pierce: 999, hit: new Set(), ph: rnd() * 6 }); }
    }
    if (u.t <= 0) this.ulting = null;
  }
  blast(x, z, r, dmg, src, color, big = 0) { this.fx.blast(x, z, r, color, big); this.near(x, z, r, (e, dx, dz) => { const d = Math.hypot(dx, dz) || 1; this.hurt(e, dmg, src, dx / d * 6, dz / d * 6); }); for (const p of this.items) if (p.k === 'urn' && Math.hypot(p.x - x, p.z - z) < r + .4) p.broken = true; }
  star(x, z, r, dmg, src, t, c = 0xff8a33) { const emp = this.empowered; this.fx.fall(x, z, t, r, c); this.delayed.push({ t, f: () => { const o = this.empowered; this.empowered = emp; this.blast(x, z, r, dmg, src, c, .5); this.fx.shake(.16); this.empowered = o; } }); }
  scale(s) { const n = this.depth[s.id] || 1; return (1 + s.bonus) * (1 + (this.sk[rootOf(s.id)] || 0)) * (1 + .22 * (n - 1)); }
  arcHit(r, h, D, src, kb, st, d, B) { let c = 0; this.near(this.x, this.z, r, (e, dx, dz) => { if (h < 3.1 && Math.abs(wrapA(Math.atan2(dx, dz) - this.aim)) > h) return; const l = Math.hypot(dx, dz) || 1; c++; if (st) this.afflict(e, st, B, d); this.hurt(e, D, src, dx / l * kb, dz / l * kb); }); return c; }
  later(t, f) { const o = this.empowered; if (!t) return f(); this.delayed.push({ t, f: () => { const q = this.empowered; this.empowered = o; f(); this.empowered = q; } }); }
  swat(r) { for (const b of this.eshots) if ((b.x - this.x) ** 2 + (b.z - this.z) ** 2 < r * r) b.life = 0; }
  attack(dt) {
    this.auto.cd -= dt; if (this.auto.cd > 0) return; const w = WEAPONS[this.hero.weapon], t = this.closest(this.x, this.z, w.kind === 'shot' ? 13 : w.r * this.area + 1.2); if (!t) { this.auto.cd = .06; return; } this.aim = Math.atan2(t.x - this.x, t.z - this.z); this.auto.cd = this.autoCd; this.empowered = this.useCharges && this.charges > 0; if (this.empowered && rnd() < .3 && !(this.leg('thrift') && rnd() < .5)) this.charges--;
    if (w.kind === 'shot') { this.shots.push({ k: 'arrow', src: 'auto', x: this.x, z: this.z, y: 2, vx: Math.sin(this.aim) * 27, vz: Math.cos(this.aim) * 27, a: this.aim, life: .75, dmg: w.dmg, pierce: 1 + (this.hero.tier > 1 ? 1 : 0), hit: new Set(), emp: this.empowered }); this.fx.sfx('arrow'); }
    else { const r = w.r * this.area; this.fx.arc(this.x, this.z, this.aim, r, false, this.empowered ? 0xffe28a : 0xe8e0d0); this.fx.sfx('swing'); this.arcHit(r, w.h, w.dmg, 'auto', 5, w.stun && rnd() < w.stun ? { stun: .5 } : null, {}, 1); }
    this.fx.cast('auto', this.aim); if (this.empowered) this.fx.soul(t.x, t.r + .5, t.z, w.kind === 'shot'); this.empowered = false;
  }

  cast(s) {
    const d = SK[s.id], st = stOf(s.id, s.r), A = this.area, fx = this.fx, B = this.scale(s), D = (st.dmg || 0) * B, c = d.color, kb = d.kb || 0, id = s.id, R = (st.r || 0) * A, emp = this.empowered, tgt = this.closest(this.x, this.z, 15); if (d.kind === 'heal') { if (!this.mend(d, st, B, R, D, c, id)) return false; s.max = st.cd * this.cdMul; s.cd = s.max; return true; }
    if (!tgt) return false; const gap = Math.hypot(tgt.x - this.x, tgt.z - this.z) - tgt.r; this.aim = Math.atan2(tgt.x - this.x, tgt.z - this.z); const seed = i => i ? this.some(14) || tgt : tgt, shot = (k, a, v, o) => this.shots.push({ k, src: id, x: this.x, z: this.z, y: 1.35, vx: Math.sin(a) * v, vz: Math.cos(a) * v, a, dmg: D, st, d, B, c, hit: new Set(), emp, ...o });
    switch (d.kind) {
      case 'arc': { if (gap > R + .3) return false; const x = d.x || 1, full = d.h > 3.1; for (let i = 0; i < x; i++) this.later(i * .13, () => { if (x > 1) this.aim += i % 2 ? .3 : -.15; if (d.ward) { fx.bash(this.x, this.z, this.aim, R, full, c); this.swat(R); } else fx.arc(this.x, this.z, this.aim, R, full, this.empowered ? 0xffe28a : c); fx.sfx('swing'); const n = this.arcHit(R, d.h, D, id, kb || 5, st, d, B); if (d.sip) this.heal(Math.min(2, n * d.sip)); if (n > 7 && !i) fx.stop(.02); }); break; }
      case 'stab': { const l = []; this.near(this.x, this.z, R, (e, dx, dz) => l.push([e, dx * dx + dz * dz])); if (!l.length) return false; l.sort((a, b) => a[1] - b[1]); const o = this.crit; this.crit += (st.crit || 0) / 100; for (const [e] of l.slice(0, st.n)) { fx.slash(e.x, e.z, c); this.afflict(e, st, B, d); this.hurt(e, D, id, Math.sin(this.aim) * 4, Math.cos(this.aim) * 4); } this.crit = o; fx.sfx('swing'); break; }
      case 'spin': if (gap > R + 1.6) return false; this.whirl = { t: st.dur, tick: 0, dmg: D, r: R, src: id, st, d, B, c, emp }; fx.sfx('axe'); break;
      case 'line': { const L = st.len * A, w = 1.15 * A; for (let i = 0; i < st.n; i++) { const a = this.aim + (i - (st.n - 1) / 2) * .5, seen = new Set(), ox = this.x, oz = this.z, N = Math.ceil(L / 1.6); for (let j = 1; j <= N; j++) this.later(j * .035, () => { const x = ox + Math.sin(a) * j * 1.6, z = oz + Math.cos(a) * j * 1.6; fx.fissure(x, z, w, j, c); this.near(x, z, w, e => { if (seen.has(e)) return; seen.add(e); this.afflict(e, st, B, d); this.hurt(e, D, id, Math.sin(a) * 3, Math.cos(a) * 3); }); }); } fx.sfx('boom'); fx.shake(.18); break; }
      case 'nova': case 'song': { if (gap > R) return false; if (d.kind === 'song') fx.song(this.x, this.z, R, c); else if (d.e === 'ice') { fx.frost(this.x, this.z, R); fx.sfx('frost'); } else if (kb < 0) { fx.pull(this.x, this.z, R, c); } else fx.roar(this.x, this.z, R, c); if (d.ward) this.swat(R); const k = kb || (d.kind === 'song' ? 2 : 4); this.near(this.x, this.z, R, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; if (k < 0 && l < 2) return this.hurt(e, D, id); const q = k < 0 ? k * Math.min(1, l / 5) : k; this.afflict(e, st, B, d); this.hurt(e, D, id, dx / l * q, dz / l * q); }); break; }
      case 'cry': { if (gap > R) return false; if (st.power) { this.cries[rootOf(id)] = { t: st.dur, p: st.power * (1 + s.bonus) / 100 }; this.cryP = Object.values(this.cries).reduce((a, q) => a + q.p, 0); } if (st.heal) { const h = this.maxhp * st.heal / 100; this.heal(h); fx.num(this.x, 2.8, this.z, '+' + Math.round(h * BODY.k), 4); } fx.roar(this.x, this.z, R, c); this.near(this.x, this.z, R, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; this.hurt(e, D, id, dx / l * 13, dz / l * 13); }); break; }
      case 'area': { const e = this.crowd(13, R) || tgt; if (d.e === 'fire' || d.e === 'holy') { fx.blast(e.x, e.z, R, c, .15); fx.pillar(e.x, e.z, R * .6, c); } else fx.hex(e.x, e.z, R, c); const hurt = this.hexlen; this.near(e.x, e.z, R * Math.sqrt(hurt), q => { this.afflict(q, st, B, d); this.hurt(q, D, id); }); fx.sfx(d.e === 'fire' ? 'fire' : d.e === 'ice' ? 'frost' : 'root'); break; }
      case 'star': for (let i = 0; i < st.n; i++) { const e = seed(i); this.star(e.x + (rnd() - .5) * 1.4, e.z + (rnd() - .5) * 1.4, R, D, id, .42 + i * .12, c); } fx.sfx('cast'); break;
      case 'chain': { const seen = new Set(); for (let b = 0; b < (st.n || 1); b++) { let px = this.x, pz = this.z, e = b ? this.some(13) : tgt; for (let j = 0; j <= st.jumps && e; j++) { fx.bolt(px, pz, e.x, e.z, c); seen.add(e); this.afflict(e, st, B, d); this.hurt(e, D, id); px = e.x; pz = e.z; e = this.closest(px, pz, 6 * A, seen); } } fx.sfx('zap'); break; }
      case 'beam': for (let i = 0; i < st.n; i++) { const a = this.aim + i * TAU / st.n, L = st.len * A, sx = Math.sin(a), sz = Math.cos(a), w = .85 * A; fx.beam(this.x, this.z, a, L, w, c); this.near(this.x + sx * L / 2, this.z + sz * L / 2, L / 2 + 1, e => { const dx = e.x - this.x, dz = e.z - this.z, f = dx * sx + dz * sz, o = Math.abs(dx * sz - dz * sx); if (f > -.5 && f < L && o < w + e.r) this.hurt(e, D, id, sx * 3, sz * 3); }); } fx.sfx('beam'); break;
      case 'bolt': { const P = d.pain ? 1 + 1.2 * (1 - this.hp / this.maxhp) : 1; for (let i = 0; i < st.n; i++) shot('orb', this.aim + (i - (st.n - 1) / 2) * .7, 12, { y: 1.5, life: 2.4, br: R, tgt: seed(i), dmg: D * P }); fx.sfx(d.e === 'fire' || d.e === 'dark' ? 'fire' : d.e === 'ice' ? 'frost' : 'cast'); break; }
      case 'spear': for (let i = 0; i < st.n; i++) shot('spear', this.aim + (i - (st.n - 1) / 2) * .2, 30, { life: .8, pierce: 999, grow: d.grow }); fx.sfx('arrow'); fx.sfx('swing'); break;
      case 'disc': shot('disc', this.aim, 21, { y: 1.1, life: 3.4, tgt, jumps: st.jumps }); fx.sfx('arrow'); break;
      case 'cloud': { const e = this.crowd(13, R) || tgt, a = this.aim = Math.atan2(e.x - this.x, e.z - this.z); shot('venom', a, 23, { life: 1, br: R }); fx.sfx('arrow'); break; }
      case 'rain': { const e = this.crowd(13, R) || tgt; this.patches.push({ k: 'rain', x: e.x, z: e.z, r: R, life: st.dur, max: st.dur, dmg: D, tick: .2, hunt: d.hunt, src: id, st, B, d, c, e: d.e, emp }); fx.sfx(d.e === 'arrow' ? 'arrow' : 'cast'); break; }
      case 'drain': { const l = []; this.near(this.x, this.z, 9, (e, dx, dz) => l.push([e, dx * dx + dz * dz])); if (!l.length) return false; l.sort((a, b) => a[1] - b[1]); for (const [e] of l.slice(0, st.n)) { fx.bolt(e.x, e.z, this.x, this.z, c); fx.slash(e.x, e.z, c); this.hurt(e, D, id); this.near(e.x, e.z, 1.6 * A, q => { if (q !== e) this.hurt(q, D * .5, id); }); this.heal(st.leech * (1 + s.bonus)); } fx.sfx('root'); break; }
      case 'corpse': { const l = this.graves.filter(g => this.t - g.t < 14 && Math.hypot(g.x - this.x, g.z - this.z) < 13).slice(-st.n); if (l.length < Math.min(2, st.n)) return false; const S = new Set(l); this.graves = this.graves.filter(g => !S.has(g)); l.forEach((g, i) => this.later(i * .07, () => { if (st.poison) { fx.gas(g.x, g.z, R, c); this.near(g.x, g.z, R, e => { this.afflict(e, st, B, d); this.hurt(e, D, id); }); this.patches.push({ k: 'gas', x: g.x, z: g.z, r: R, life: 2, max: 2, tick: .3, st, B, d, c, src: id }); } else this.blast(g.x, g.z, R, D, id, c); if (st.heal) { this.heal(st.heal * (1 + s.bonus)); fx.bolt(g.x, g.z, this.x, this.z, c); } })); break; }
      case 'spoil': { const l = []; this.near(this.x, this.z, R, (e, dx, dz) => { if (!(e.spoil > 0) && !e.boss) l.push([e, (e.elite ? -99 : 0) + dx * dx + dz * dz]); }); if (!l.length) return false; l.sort((a, b) => a[1] - b[1]); for (const [e] of l.slice(0, st.n)) { fx.bolt(this.x, this.z, e.x, e.z, c); e.spoil = 9; e.spoilV = 1 + (this.lvl / 25 | 0); this.hurt(e, D, id); } fx.sfx('coin'); break; }
      case 'raise': { if (!this.graves.length) return false; const n = st.n + (this.leg('crook') ? 1 : 0); this.graves.sort((a, b) => b.t - a.t); for (const g of this.graves.splice(0, n)) { const w = Math.hypot(g.x - this.x, g.z - this.z), q = w > 14 ? 5 / w : 1; this.risen.push({ x: this.x + (g.x - this.x) * q, z: this.z + (g.z - this.z) * q, a: rnd() * 6, life: st.life, max: st.life, cd: .4, dmg: D, src: id, atk: 0, walk: rnd() * 6, spd: 0, tgt: null }); fx.rise(this.risen.at(-1).x, this.risen.at(-1).z); } while (this.risen.length > 24) this.risen.shift(); fx.sfx('root'); break; }
    }
    if (this.leg('stareater') && rnd() < .14) { const e = this.some(13) || tgt; this.star(e.x, e.z, 2.2 * A, 55, 'stareater', .5); } if (this.leg('wintertooth') && ++this.casts % 8 === 0) { fx.frost(this.x, this.z, 5 * A); this.near(this.x, this.z, 5 * A, e => { this.hurt(e, 26, 'wintertooth'); if (!e.boss) e.stun = Math.max(e.stun, .8); }); }
    fx.cast(d.kind, this.aim); s.max = (st.cd || 1) * this.cdMul; s.cd = s.max; return true;
  }
  mend(d, st, B, R, D, c, id) {
    const f = this.hp / this.maxhp, hit = D && this.closest(this.x, this.z, R); if (d.under ? f > d.under / 100 : f > .93 && !hit) return false; if (f < 1) { const h = this.maxhp * st.heal / 100 * (d.under ? 1 : Math.min(1.6, B)); this.heal(h); this.fx.num(this.x, 2.8, this.z, '+' + Math.round(h * BODY.k), 4); }
    this.fx.mend(this.x, this.z, D ? R : 1.8, c, d.under); if (D) this.near(this.x, this.z, R, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; this.hurt(e, D, id, dx / l * 5, dz / l * 5); }); if (d.under) { this.inv = Math.max(this.inv, 1.5); this.on.log('Revival brings you back.', 'good'); } this.fx.cast('heal', this.aim || 0); return true;
  }

  step(dt, mx, mz) {
    if (this.over) return; this.t += dt; const fx = this.fx, l = Math.hypot(mx, mz); this.moving = l > .12; if (l > 1) { mx /= l; mz /= l; } this.mx = mx; this.mz = mz; const k = 1 - Math.exp(-dt * 16); this.vx += (mx - this.vx) * k; this.vz += (mz - this.vz) * k;
    if (this.dashT > 0) {
      this.dashT -= dt; this.x += this.dashX * 25 * dt; this.z += this.dashZ * 25 * dt; const id = this.hero.dash;
      if (id === 'rush') this.near(this.x, this.z, 1.8, e => { if (!this.dashHit.has(e)) { this.dashHit.add(e); this.hurt(e, 36, 'dash', this.dashX * 15, this.dashZ * 15); } });
      if (this.dashT <= 0 && id === 'shadow') { fx.ring(this.x, this.z, 5, 0x7ff5d2, .5, 0); this.near(this.x, this.z, 5, e => { e.slow = 2.5; e.slowAmt = e.boss ? .15 : .55; }); for (const l of [...this.skills.map(q => q.units), this.risen]) for (const q of l) { const a = rnd() * TAU; q.x = this.x + Math.sin(a) * 2; q.z = this.z + Math.cos(a) * 2; q.tgt = null; } }
    } else { const v = this.speed * (this.webT > 0 ? .5 : 1); this.x += this.vx * v * dt; this.z += this.vz * v * dt; if (this.moving) this.ang = Math.atan2(mx, mz); }
    const B = this.boss; if (B && !(B.air > 0) && this.dashT <= 0) { const dx = this.x - B.x, dz = this.z - B.z, d = Math.hypot(dx, dz) || .01, q = B.r * .9 + .3; if (d < q) { this.x = B.x + dx / d * q; this.z = B.z + dz / d * q; } }
    for (const p of this.pois) if (p.k === 'merchant' && !p.done) for (const [ox, oz, q] of [[0, 0, 1.9], [-1.7, 1.3, .85]]) { const dx = this.x - p.x - ox, dz = this.z - p.z - oz, d = Math.hypot(dx, dz); if (d < q && d > 0) { this.x = p.x + ox + dx / d * q; this.z = p.z + oz + dz / d * q; } }
    for (const s of this.solids) { const dx = this.x - s.x, dz = this.z - s.z, q = s.r + .35, d = dx * dx + dz * dz; if (d < q * q && d > 0) { const m = Math.sqrt(d); this.x = s.x + dx / m * q; this.z = s.z + dz / m * q; } }
    for (const c of ['dashCd', 'inv', 'hurtCd', 'lungeT', 'answerCd', 'wardCd', 'webT', 'martyrCd']) this[c] = Math.max(0, this[c] - dt); this.hitFlash = Math.max(0, this.hitFlash - dt * 3); if (this.regen) this.heal(this.regen * dt); if (this.cryP) { let p = 0; for (const k in this.cries) { const q = this.cries[k]; if ((q.t -= dt) > 0) p += q.p; } this.cryP = p; } this.barT += dt; if (this.barT > 5 && this.bar < this.barMax) this.bar = Math.min(this.barMax, this.bar + this.barMax * dt * .6); if (!this.ulting) this.ult = Math.min(100, this.ult + .95 * dt * this.zeal);
    if (this.boons.length) { for (const b of this.boons) b.t -= dt; const n = this.boons.length; this.boons = this.boons.filter(b => b.t > 0); if (n !== this.boons.length) this.recalc(); }
    this.grid.clear(); this.nearN = 0; for (const e of this.foes) { const q = key(e.x, e.z), c = this.grid.get(q); if (c) c.push(e); else this.grid.set(q, [e]); if ((e.x - this.x) ** 2 + (e.z - this.z) ** 2 < 36) this.nearN++; }
    if (this.leg('tempest') && (this.tempestCd -= dt) <= 0) { this.tempestCd = 2.5; for (let i = 0; i < 3; i++) { const e = this.some(13); if (e) { fx.bolt(e.x, e.z, e.x, e.z, 0xd8e4ff, true); this.hurt(e, 26, 'tempest'); } } }
    this.director(dt); this.watch(dt); this.crew(dt); this.moveFoes(dt); this.rival(dt); this.stepUlt(dt); this.castAll(dt); this.moveShots(dt); this.moveItems(dt); this.stepPois(dt);
    for (const p of this.patches) {
      p.life -= dt; p.tick -= dt; if (p.tick > 0) continue; const o = this.empowered; this.empowered = p.emp;
      if (p.k === 'rain') { p.tick = .2; if (p.hunt) { const e = this.closest(p.x, p.z, 9); if (e) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1, v = Math.min(d, .9); p.x += dx / d * v; p.z += dz / d * v; } } this.near(p.x, p.z, p.r, e => this.hurt(e, p.dmg, p.src)); }
      else if (p.k === 'gas') { p.tick = .4; this.near(p.x, p.z, p.r, e => this.afflict(e, p.st, p.B, p.d)); }
      else if (p.k === 'web') { p.tick = .1; if (Math.hypot(this.x - p.x, this.z - p.z) < p.r && this.dashT <= 0) this.webT = .2; }
      else { p.tick = .4; this.near(p.x, p.z, p.r, e => { this.hurt(e, p.dmg, p.src); if (p.cold) { e.slow = Math.max(e.slow, 1); e.slowAmt = Math.max(e.slowAmt, e.boss ? .15 : .3); } else { e.burnD = Math.max(e.burn > 0 ? e.burnD : 0, p.dmg * .5); e.burn = 1.5; } }); }
      this.empowered = o;
    }
    for (const q of this.teles) { q.t -= dt; if (q.t > 0) continue; const dx = this.x - q.x, dz = this.z - q.z, d = Math.hypot(dx, dz); let hit = false; if (q.k === 'line') { const f = dx * Math.sin(q.a) + dz * Math.cos(q.a), o = Math.abs(dx * Math.cos(q.a) - dz * Math.sin(q.a)); hit = f > 0 && f < q.r && o < q.w; } else if (q.k === 'cone') hit = d < q.r && Math.abs(wrapA(Math.atan2(dx, dz) - q.a)) < q.h; else hit = d < q.r + .2; if (q.dmg) { fx.strike(q); if (hit) this.damage(q.dmg); for (const m of this.party) if (Math.hypot(m.x - q.x, m.z - q.z) < Math.min(q.r, 5) && !(m.down > 0)) this.wound(m, .22); if (q.foes) this.near(q.x, q.z, q.r, e => this.hurt(e, 60, 'burst')); } }
    for (const s of this.shocks) { s.r += s.v * dt; const d = Math.hypot(this.x - s.x, this.z - s.z); if (!s.hit && Math.abs(d - s.r) < .55) { const a = Math.atan2(this.x - s.x, this.z - s.z); if (!s.gaps.some(g => Math.abs(wrapA(a - g)) < s.gw)) { s.hit = true; this.damage(s.dmg); } } }
    for (const d of this.delayed) { d.t -= dt; if (d.t <= 0) d.f(); }
    this.patches = this.patches.filter(p => p.life > 0); this.teles = this.teles.filter(q => q.t > 0); this.shocks = this.shocks.filter(s => s.r < s.max); this.delayed = this.delayed.filter(d => d.t > 0); this.foes = this.foes.filter(e => !e.dead);
    if (this.promo && !this.over && !this.finalDone) { const l = this.promo; this.promo = null; this.on.promote(l); } else if (this.pending && this.t >= (this.pickAt || 0) && !this.over && !this.finalDone && !(this.boss && this.boss.life > .5)) { this.twin = Math.min(2, this.pending); this.pending -= this.twin; this.pickAt = this.t + (this.lvl < 20 ? 8 : 10); if (this.pool().length) this.on.level(); }
  }

  collect(e) {
    const q = this.quest; if (!e.elite && rnd() > .7) return; q.have++; if (q.have < q.n) return; this.quest = null; this.questAt = this.t + 5; this.questN++; const g = this.stage(), pay = 10 + 12 * g; this.silver += pay; this.charges = Math.min(400, this.charges + 50); this.xp += this.need * .5;
    this.fx.levelUp(this.x, this.z, '#ffd86a'); this.fx.sfx('good'); this.on.banner('Quest complete'); this.on.log(`${q.name}: complete. Reward: ${pay} adena, 50 shots${this.questN % 2 ? '' : ' and an item'}.`, 'good'); if (this.questN % 2 === 0) this.open(1); this.on.hunt?.(this.questN);
  }
  accept() {
    const L = HUNTS[this.zone.id], F = this.zone.foes, open = Math.min(F.length, 1 + Math.floor((this.t + 12) / 34)), l = L.filter(q => F.indexOf(q[1]) < open && q[0] !== this.lastQuest), rest = l.filter(q => !this.didQuest?.has(q[0])), q = pick(rest.length ? rest : l.length ? l : L.slice(0, 1)); (this.didQuest ||= new Set()).add(q[0]); this.lastQuest = q[0];
    const rare = q[1] === 'knight' || q[1] === 'husk' || q[1] === 'acolyte' ? .5 : q[1] === 'drummer' ? .22 : 1; this.quest = { name: q[0], type: q[1], item: q[2], who: this.zone.cast[q[1]][0], n: Math.max(4, Math.round([12, 28, 40, 52, 64][this.stage()] * rare)), have: 0 }; this.on.log(`Quest accepted: ${q[0]}.`, 'good'); this.fx.sfx('pick');
  }
  director(dt) {
    if (this.finalDone) return; const t = this.t, z = this.zone; if (!this.quest && t > this.questAt && !(this.boss?.boss.final)) this.accept();
    if (this.boss && !this.boss.boss.final && this.boss.life > 125 && !(this.boss.roar > 0)) this.retreat(this.boss);
    if (this.bossN < 3 && t > 120 * (this.bossN + 1) && !this.boss) this.spawnBoss(z.bosses[this.bossN++]); else if (this.bossN === 3 && t > FINAL_AT && !this.boss) { this.bossN++; this.spawnBoss(pick(z.finals)); }
    if (this.raidN < 2 && t > [82, 300][this.raidN] && !this.boss) this.raid(RAIDS[z.id][this.raidN++]);
    if (this.pkN < 2 && !this.pk && t > PK_AT[this.pkN] - 10) this.hire(); if (this.pk?.wait && t > this.pk.at && !this.boss && !this.foes.some(e => e.raid)) this.ambush();
    if (t > this.eliteAt) { this.eliteAt += (t > 300 ? 36 : 52) / (1 + this.vigil * .15); const e = this.spawn(this.pickType(), undefined, undefined, true); this.on.log(`${AFFIX[e.affix].name} ${z.cast[e.type][0]} approaches.`, 'boss'); }
    const EV = [[72, 'swarm'], [165, 'ring'], [215, 'swarm'], [285, 'march'], [345, 'ring'], [420, 'swarm'], [465, 'march']]; if (this.eventN < EV.length && t > EV[this.eventN][0]) this.surge(EV[this.eventN++][1]);
    const wave = 1 + .35 * Math.sin(t / 9), want = Math.min(MAX_FOES - 40, (14 + t * .5) * wave * (1 + this.vigil * .06)) * (this.boss ? .4 : 1); this.spawnAcc += dt * Math.min(5 + t * .042, Math.max(2, (want - this.foes.length) * .55));
    while (this.spawnAcc > 1) { this.spawnAcc--; if (this.foes.length >= want) continue; const type = this.pickType(); if (rnd() < .05 && t > 40 && type !== 'drummer') { const a = rnd() * TAU, x = this.x + Math.sin(a) * 27, zz = this.z + Math.cos(a) * 27; for (let i = 0; i < 7; i++) this.spawn(type, x + (rnd() - .5) * 5, zz + (rnd() - .5) * 5); } else this.spawn(type); }
    this.urnAt -= dt; if (this.urnAt < 0) { this.urnAt = 9; const a = rnd() * TAU, x = this.x + Math.sin(a) * 26, zz = this.z + Math.cos(a) * 26; for (let i = 0; i < 1 + (rnd() * 3 | 0); i++) this.items.push({ k: 'urn', ...(([x, z]) => ({ x, z }))(this.clear(x + (rnd() - .5) * 3, zz + (rnd() - .5) * 3, .6)), ph: rnd() * 6, age: 9, hop: 0 }); }
    if (t > this.poiAt) { this.poiAt += 40; const live = this.pois.filter(p => !p.done); if (live.filter(p => p.k !== 'merchant' && p.k !== 'guide').length < 2 && !this.boss) { const k = ['font', 'trial', 'altar', 'trial', 'font', 'altar'][this.poiN++ % 6], a = rnd() * TAU, d = 20 + rnd() * 9; const [x, zz] = this.clear(this.x + Math.sin(a) * d, this.z + Math.cos(a) * d, 2.6); this.pois.push({ k, x, z: zz, r: k === 'trial' ? 5.6 : 2.6, p: 0, done: false, open: false, age: 0 }); this.on.poi(k); } }
    if (this.guideN < 3 && t > [.2, 215, 400][this.guideN] && !this.boss) { const g = this.guideN++ ? 1 : 0, a = rnd() * TAU, [x, zz] = g ? this.clear(this.x + Math.sin(a) * 16, this.z + Math.cos(a) * 16, 2) : TOWNS[z.id].guide; this.pois = this.pois.filter(p => p.k !== 'guide'); this.pois.push({ k: 'guide', g, x, z: zz, r: g ? 2.8 : 7, p: 0, done: false, open: false, age: 0 }); this.on.poi('guide', g); }
    if (t > this.shopAt) this.restock();
  }
  watch(dt) {
    if (this.x * this.x + this.z * this.z > 900) return; for (const g of this.guards) { g.cd -= dt; g.atk = Math.max(0, g.atk - dt); if (g.cd > 0) continue; g.cd = .25; let t = null, q = 10.5; this.near(g.x, g.z, 3.2, (e, dx, dz) => { const d = dx * dx + dz * dz; if (d < q && !e.boss) { q = d; t = e; } }); if (!t) continue; g.cd = 1.5; g.atk = .5; g.a = Math.atan2(t.x - g.x, t.z - g.z); this.delayed.push({ t: .22, f: () => { if (!t.dead) { this.fx.arc(g.x, g.z, g.a, 2.6, false, 0xe8e0d0); this.hurt(t, 26 * (1 + this.t / 90), 'guard', Math.sin(g.a) * 4, Math.cos(g.a) * 4); } } }); }
  }
  seekers() { const own = { healer: 'heal', knight: 'tank' }[this.hero.arch], have = this.party.map(m => MATES[m.cls].role), roles = ['heal', 'tank', 'buff', 'deal'].filter(r => !have.includes(r)); if (roles.length > 3) roles.splice(roles.indexOf(own || 'tank'), 1); const nicks = NICKS.map(l => l.filter(n => !this.party.some(m => m.nick === n)).sort(() => rnd() - .5)); return roles.map(r => { const l = Object.keys(MATES).filter(k => MATES[k].role === r && k !== this.hero.id), cls = l[rnd() * l.length | 0]; return { cls, nick: nicks[CLASSES[cls].armor === 'robe' || CLASSES[cls].armor === 'tunic' ? 1 : 0].pop() }; }); }
  join(m) { const a = this.ang + Math.PI + (this.party.length ? -.8 : .8), x = this.x + Math.sin(a) * 3, z = this.z + Math.cos(a) * 3; this.party.push({ ...m, x, z, a: this.ang, hp: 1, down: 0, cd: 1, cd2: 2, atk: 0, tick: 0, tgt: null, run: false }); this.fx.rise(x, z); this.recalc(); this.on.log(`${m.nick} has joined the party.`, 'good'); this.on.deed('party'); }
  wound(m, n) { if (m.down > 0) return; m.hp -= n * (MATES[m.cls].role === 'tank' ? .4 : 1); m.safe = 0; if (m.hp > 0) return; m.hp = 0; m.down = 16; this.recalc(); this.on.log(`${m.nick} has fallen.`); }
  crew(dt) {
    const L = 1 + this.lvl * .045; this.party.forEach((m, i) => {
      const P = MATES[m.cls], W = WEAPONS[CLASSES[m.cls].weapon], far = P.role === 'heal' || W.kind === 'shot' || CLASSES[m.cls].weapon === 'staff'; m.cd -= dt; m.cd2 -= dt; m.atk = Math.max(0, m.atk - dt); m.safe = (m.safe || 0) + dt;
      if (m.down > 0) { m.run = false; m.down -= dt * (this.party.some(q => q !== m && q.cls === 'bishop' && !(q.down > 0)) ? 2 : 1); if (m.down <= 0) { m.down = 0; m.hp = .6; this.recalc(); this.fx.mend(m.x, m.z, 1.8, 0xfff0a8); this.on.log(`${m.nick} has been resurrected.`, 'good'); } return; }
      m.hp = Math.min(1, m.hp + dt * (m.safe > 3 ? .06 : .012)); m.tick -= dt; if (m.tick <= 0) { m.tick = .5; let n = 0; this.near(m.x, m.z, 1.4, e => { n += e.boss ? 4 : e.elite ? 2 : 1; }); if (n) this.wound(m, Math.min(.12, n * .014)); if (m.down > 0) return; }
      const b = this.ang + Math.PI + (i ? -.85 : .85), hx = this.x + Math.sin(b) * 2.9, hz = this.z + Math.cos(b) * 2.9; let tx = hx, tz = hz, stop = m.run ? .4 : 1.7, g = m.tgt; if (g && (g.dead || g.air > 0 || Math.hypot(g.x - this.x, g.z - this.z) > (far ? 14 : 9))) g = m.tgt = null; if (!g) g = m.tgt = (rnd() < .6 && this.some(far ? 8 : 5)) || this.some(far ? 12 : 7.5) || null;
      const R = far ? 12 : W.r * .72; if (g && !far) { tx = g.x; tz = g.z; stop = g.r + R * .8; } const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz) || .01; m.run = d > stop; if (m.run) { const v = Math.min((d - stop) / dt + .01, this.speed * (d > 7 ? 1.5 : 1.12)); m.x += dx / d * v * dt; m.z += dz / d * v * dt; }
      for (const s of this.solids) { const ex = m.x - s.x, ez = m.z - s.z, q = s.r + .35, w = ex * ex + ez * ez; if (w < q * q && w > 0) { const l = Math.sqrt(w); m.x = s.x + ex / l * q; m.z = s.z + ez / l * q; } } for (const o of this.party) if (o !== m) { const ex = m.x - o.x, ez = m.z - o.z, w = Math.hypot(ex, ez); if (w < 1 && w > 0) { m.x += ex / w * dt * 3; m.z += ez / w * dt * 3; } } if (Math.hypot(m.x - this.x, m.z - this.z) > 22) { m.x = hx; m.z = hz; m.tgt = null; }
      const want = g && (m.atk > 0 || !m.run) ? Math.atan2(g.x - m.x, g.z - m.z) : m.run ? Math.atan2(dx, dz) : this.ang; m.a += wrapA(want - m.a) * Math.min(1, dt * 11);
      if (P.role === 'heal' && m.cd2 <= 0 && this.hp < this.maxhp * .68) { m.cd2 = 5; m.cast = 1; const h = this.maxhp * P.heal; this.heal(h); this.fx.mend(this.x, this.z, 1.8, 0xfff0a8); this.fx.num(this.x, 2.8, this.z, '+' + Math.round(h * BODY.k), 4); for (const o of this.party) if (!(o.down > 0)) o.hp = Math.min(1, o.hp + .3); return; }
      if (P.role === 'tank' && m.cd2 <= 0) { let n = 0; this.near(m.x, m.z, 4.6, e => { n++; if (e.boss) { e.weak = 3; e.weakA = Math.max(e.weakA, .12); } else { e.taunt = 2.6; e.tg = m; } }); if (n > 2 || this.boss && n) { m.cd2 = 5; m.cast = 1; this.fx.ring(m.x, m.z, 4.6, 0xffb030, .5, 0); } else m.cd2 = .5; }
      if (P.role === 'buff' && m.cd2 <= 0) { m.cd2 = 12; m.cast = 1; this.fx.ring(this.x, this.z, 2.4, 0xc8d8ff, .7, 0); }
      if (!g || m.cd > 0 || Math.hypot(g.x - m.x, g.z - m.z) > g.r + R) return; const deal = P.role === 'deal', D = (deal ? 25 : P.role === 'tank' ? 15 : 12) * L * (g.boss ? P.raid || 1 : 1); m.cd = (deal ? 1 : 1.35) * (P.area ? 1.5 : 1); m.atk = .45;
      const q = Math.atan2(g.x - m.x, g.z - m.z), c = P.c || (P.role === 'heal' ? 0xfff0a8 : W.kind === 'shot' ? 0xb8f07a : 0xc8d8ff); this.delayed.push({ t: .2, f: () => { if (m.down > 0) return; if (far) this.shots.push({ k: 'soul', mate: 1, src: 'party', x: m.x + Math.sin(q) * .7, z: m.z + Math.cos(q) * .7, y: 1.5, vx: Math.sin(q) * 17, vz: Math.cos(q) * 17, a: q, life: 1.4, dmg: D * (P.area ? 1.2 : 1), tgt: g, br: P.area ? 1.9 : .7, st: {}, d: {}, B: 1, c, hit: new Set() }); else { this.fx.arc(m.x, m.z, q, R + .4, P.wide ? 1.1 : .8, 0xe8e0d0); this.near(m.x, m.z, R + .4, (e, ex, ez) => { if (Math.abs(wrapA(Math.atan2(ex, ez) - q)) < (P.wide ? 1.3 : .8) || e === g) this.hurt(e, e === g ? D : D * .7, 'party', Math.sin(q) * 3, Math.cos(q) * 3); }); } } }); if (!g.boss && rnd() < .4) m.tgt = null;
    });
  }
  stage() { return Math.max(0, tierAt(this.lvl) - 1); }
  spot() { const a = this.moving ? Math.atan2(this.mx, this.mz) + (rnd() - .5) * 1.6 : rnd() * TAU, d = 17 + rnd() * 6; return this.clear(this.x + Math.sin(a) * d, this.z + Math.cos(a) * d, 2.4); }
  restock() {
    const old = this.pois.find(p => p.k === 'merchant' && !p.done), g = this.stage(), ng = !tierAt(this.lvl); if (old?.open) { this.shopAt = this.t + 4; return; } this.shopAt = this.t + 120; this.shopN++; if (old) { old.done = true; old.fade = 1; }
    const [x, z] = this.spot(); this.pois.push({ k: 'merchant', x, z, r: 3.2, p: 0, done: false, open: false, age: 0, g, ng, stock: this.wares(g, ng) }); this.on.poi('merchant', g, ng);
  }
  wares(g, ng) {
    const Q = [[0, 0, 1, 1, 1], [0, 1, 1, 1, 2], [1, 1, 2, 2, 2], [1, 1, 2, 2, rnd() < .5 ? 3 : 2], [1, 2, 2, 2, 3]][g].sort(() => rnd() - .5), first = pick(['weapon', 'armor']), rest = Object.keys(KIND).filter(k => k !== first), cost = { weapon: 1.25, armor: 1.25, neck: 1, ear: 1, ring: 1 };
    return Q.map((q, i) => { const slot = i ? rest.splice(rnd() * rest.length | 0, 1)[0] : first, item = this.roll(q, { slot, tier: ng ? 0 : g + 1 }); return { item, cost: Math.round((ng ? .7 : 1) * [18, 40, 90, 180, 300][g] * [1, 1.6, 2.6, 4.4][q] * (cost[slot] || .9)), sold: false }; });
  }
  meal() { return 14 + this.stage() * 9; }
  shopDone(p) { p.open = true; p.p = 0; p.cool = this.t + 8; if (p.stock.every(q => q.sold)) { p.done = true; this.on.log(`The Merchant of Mammon is sold out. New goods arrive in ${Math.max(1, Math.round(this.shopAt - this.t))} s.`); } }
  surge(k) {
    if (this.boss) return; const a = rnd() * TAU;
    if (k === 'swarm') { this.on.banner(this.zone.calls.swarm); for (let i = 0; i < 46; i++) this.spawn('bat', this.x + Math.sin(a) * (24 + rnd() * 9) + (rnd() - .5) * 13, this.z + Math.cos(a) * (24 + rnd() * 9) + (rnd() - .5) * 13); }
    if (k === 'ring') { this.on.banner(this.zone.calls.ring); for (let i = 0; i < 28; i++) this.spawn('footman', this.x + Math.sin(i / 28 * TAU) * 18, this.z + Math.cos(i / 28 * TAU) * 18, false, { speed: 1.9 }); }
    if (k === 'march') { this.on.banner(this.zone.calls.march); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) this.spawn(r === 1 && i === 4 ? 'drummer' : r === 0 ? 'knight' : 'footman', this.x + Math.sin(a) * (23 + r * 2) + Math.cos(a) * (i - 4) * 2, this.z + Math.cos(a) * (23 + r * 2) - Math.sin(a) * (i - 4) * 2); }
  }
  pickType() { if (this.quest && rnd() < .3 && (this.quest.type !== 'drummer' || rnd() < .3)) return this.quest.type; const F = this.zone.foes, open = Math.min(F.length, 1 + Math.floor(this.t / 34)), a = Math.floor(rnd() * open), b = Math.floor(rnd() * open); let k = F[this.t > 240 ? Math.max(a, b) : a]; if (k === 'drummer' && rnd() < .7) k = F[0]; if (this.t < 45 && k === 'husk') k = F[0]; return k; }

  stepPois(dt) {
    for (const p of this.pois) {
      p.age += dt; const d = Math.hypot(this.x - p.x, this.z - p.z), inn = d < p.r; if (p.done) { p.fade = (p.fade || 0) + dt; continue; } if (d > 95) { if (p.k === 'merchant') { [p.x, p.z] = this.spot(); p.age = 0; p.open = false; } else p.done = true; continue; }
      if (p.k === 'trial') { if (inn) { if (!p.p) this.on.log('The trial begins. Stay inside the circle.', 'good'); p.p += dt / 11; p.sp = (p.sp || 0) - dt; if (p.sp < 0) { p.sp = .5; const a = rnd() * TAU; this.spawn(this.pickType(), p.x + Math.sin(a) * 14, p.z + Math.cos(a) * 14); } } else p.p = Math.max(0, p.p - dt * .08); if (p.p >= 1) { p.done = true; this.fx.sfx('good'); this.fx.ring(p.x, p.z, 7, 0xffc94d, .9, 3); this.on.deed('trial'); this.drop('chest', p.x, p.z, 2); } }
      else if (p.k === 'merchant') { p.p = inn ? Math.min(1, p.p + dt * 1.8) : Math.max(0, p.p - dt); if (p.p >= 1 && !p.open && !(p.cool > this.t)) { p.open = true; this.on.shop(p); } if (!inn) p.open = false; }
      else { p.p = inn ? p.p + dt * 1.2 : Math.max(0, p.p - dt); if (p.p >= 1) {
        if (p.k === 'font') { p.done = true; const b = pick(['fury', 'fleet', 'aegis', 'fortune']); this.buff([b], 40); this.heal(25); this.fx.sfx('good'); this.fx.levelUp(this.x, this.z, 0x6ff0ff); this.on.log(`${BUFFS[b][0]}: ${BUFFS[b][2]} for 40 seconds.`, 'good'); }
        else if (p.k === 'guide') { p.done = true; const B = BLESS[p.g], l = B[['staff', 'rod'].includes(this.hero.weapon) ? 'mind' : 'body']; l.forEach((id, i) => this.later(i * .16, () => { this.buff([id], B.t); this.fx.sfx('pick'); this.fx.ring(this.x, this.z, 2.4 + i * .5, [0xffe08a, 0x8fd0ff, 0xaef0c0, 0xffb0a0][i], .6, 3); })); this.heal(15); this.fx.levelUp(this.x, this.z, 0xfff0b0); this.on.log(`${l.map(i => BUFFS[i][0]).join(', ')} for ${B.t} seconds.`, 'good'); }
        else { p.done = false; p.k2 = 1; p.k = 'altar2'; p.left = 3; this.hp = Math.max(1, this.hp * .85); this.fx.sfx('boss'); this.fx.ring(p.x, p.z, 8, 0xff3a4a, .8, 1); this.fx.shake(.5); this.on.log('Blood for Shilen. The keepers of the altar wake.', 'boss'); for (let i = 0; i < 3; i++) this.spawn(this.pickType(), p.x + Math.sin(i * 2.1) * 8, p.z + Math.cos(i * 2.1) * 8, true, { owner: p }); } } }
      if (p.k === 'altar2') { p.p = 0; if (p.done) p.fade = 0; }
    }
    this.pois = this.pois.filter(p => !(p.fade > 1.5));
  }

  walls() {
    if (this.wallOf === this.solids) return this.wallMap; this.wallOf = this.solids; const m = this.wallMap = new Map(); for (const o of this.solids) { const R = o.r + 1; for (let i = Math.floor((o.x - R) / CELL); i <= Math.floor((o.x + R) / CELL); i++) for (let j = Math.floor((o.z - R) / CELL); j <= Math.floor((o.z + R) / CELL); j++) { const k = (i + 4096) * 8192 + j + 4096, c = m.get(k); if (c) c.push(o); else m.set(k, [o]); } } return m;
  }
  clear(x, z, r) { for (let n = 0; n < 12; n++) { let hit = false; for (const o of this.solids) { const dx = x - o.x, dz = z - o.z, q = o.r + r, d = Math.hypot(dx, dz) || .01; if (d < q) { x = o.x + dx / d * (q + .05); z = o.z + dz / d * (q + .05); hit = true; } } if (!hit) break; } return [x, z]; }
  moveFoes(dt) {
    const px = this.x, pz = this.z, W = this.walls(); this.windups = 0; for (const e of this.foes) if (!e.dead && e.type === 'knight' && e.wind > 0) this.windups++;
    for (const e of this.foes) {
      if (e.dead) continue; const dx = px - e.x, dz = pz - e.z, d = Math.hypot(dx, dz) || .01; e.life += dt; e.flash -= dt; e.hitAt -= dt; e.wardAt -= dt; e.slow -= dt; e.stun -= dt; e.hyped -= dt; e.atk = Math.max(0, e.atk - dt * 3.2);
      e.hex -= dt; e.weak -= dt; e.taunt -= dt; e.fear -= dt; e.spoil -= dt; for (const [t, d2, k, src] of DOTS) if (e[t] > 0) { e[t] -= dt; e[k] = (e[k] || 0) - dt; if (e[k] <= 0) { e[k] = .5; const o = this.empowered; this.empowered = false; this.hurt(e, e[d2] * .5, src, 0, 0, false); this.empowered = o; if (e.dead) break; } } if (e.dead) continue;
      let sp = e.speed * (e.slow > 0 ? 1 - e.slowAmt : 1) * (e.hyped > 0 ? 1.45 : 1); if (e.stun > 0) sp = 0; let vx = dx / d * sp, vz = dz / d * sp;
      if (e.boss) [vx, vz] = this.bossAct(e, dt, dx, dz, d, vx, vz); else if (d > 38) { const a = Math.atan2(this.mx, this.mz) + (rnd() - .5) * 2.4; e.x = px + Math.sin(a) * 26; e.z = pz + Math.cos(a) * 26; continue; } else if (e.stun <= 0) [vx, vz] = this.brain(e, dt, dx, dz, d, vx, vz); if (e.dead) continue; if (e.fear > 0 && !e.boss && e.rush <= 0) { vx = -dx / d * sp * .9; vz = -dz / d * sp * .9; } else if (e.taunt > 0 && !e.boss && e.rush <= 0 && e.tg) { const gx = e.tg.x - e.x, gz = e.tg.z - e.z, gd = Math.hypot(gx, gz) || 1, q = gd > e.r + 1 ? sp / gd : 0; vx = gx * q; vz = gz * q; }
      if (!e.boss) {
        const gx = e.x / CELL, gz = e.z / CELL, sx = gx - Math.floor(gx) > .5 ? CELL : -CELL, sz = gz - Math.floor(gz) > .5 ? CELL : -CELL, wide = d < 15 ? 4 : 1; let ax = 0, az = 0, block = 0; e.gap = d;
        for (let j = 0; j < wide; j++) { const c = this.grid.get(key(e.x + (j & 1 ? sx : 0), e.z + (j & 2 ? sz : 0))); if (c) for (let i = 0, n = 0; i < c.length && n < 9; i++) { const o = c[i]; if (o === e || o.dead) continue; n++; const ox = e.x - o.x, oz = e.z - o.z, m = (e.r + o.r) * (e.r + o.r > 1.7 ? 1.26 : 1.08), q = ox * ox + oz * oz; if (q >= m * m) continue; if (q < 1e-4) { ax += Math.sin(e.ph) * 2; az += Math.cos(e.ph) * 2; continue; } const s = Math.sqrt(q), f = (m - s) * (o.boss ? 5 : 8) / s; ax += ox * f; az += oz * f; if (o.gap < d) block = Math.max(block, -(ox * dx + oz * dz) / (s * d) * Math.min(1, (m - s) * 5 / m)); } }
        if (block > .1 && !(e.rush > 0) && !(e.fear > 0) && !(e.taunt > 0) && e.type !== 'bat') { const k = Math.min(.92, block * 1.2), side = Math.sin(e.ph * 9) > 0 ? .55 : -.55; vx = vx * (1 - k) + dz / d * sp * k * side; vz = vz * (1 - k) - dx / d * sp * k * side; }
        const l = Math.hypot(ax, az), top = 7; if (l > top) { ax *= top / l; az *= top / l; } vx += ax; vz += az;
      }
      const hold = e.r + .74; if (!e.boss && d < hold + .14 && !(e.rush > 0) && !(e.air > 0) && !(e.fear > 0)) { const q = (vx * dx + vz * dz) / d, back = d < hold ? (d - hold) * 7 : 0, f = (q > 0 ? -q : 0) + back; vx += dx / d * f; vz += dz / d * f; }
      e.x += (vx + e.kx) * dt; e.z += (vz + e.kz) * dt; if (!e.boss && e.type !== 'bat') { const c = W.get(key(e.x, e.z)); if (c) for (const o of c) { const ox = e.x - o.x, oz = e.z - o.z, m = o.r + e.r * .7, q = ox * ox + oz * oz; if (q >= m * m || q < 1e-4) continue; const g = Math.sqrt(q), nx = ox / g, nz = oz / g; if (!(e.turnT > this.t)) { e.turn = dx * nz - dz * nx > 0 ? -1 : 1; e.turnT = this.t + 1.6; } e.x = o.x + nx * m - nz * e.turn * sp * dt * .9; e.z = o.z + nz * m + nx * e.turn * sp * dt * .9; if (e.rush > 0) e.rush = 0; } } const k = Math.exp(-7 * dt); e.kx *= k; e.kz *= k; e.spd = Math.hypot(vx, vz); e.walk += e.spd * dt * (e.boss ? 1.5 : 3.1) / (e.scale || 1);
      if (sp > 0 && e.rush <= 0 && !(e.breath > 0)) e.ang += wrapA((e.fear > 0 ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz)) - e.ang) * Math.min(1, dt * (e.boss ? 4 : 8));
      if (e.boss || e.rush > 0) { if (d < e.r + .6 && e.hitAt <= 0 && e.stun <= 0 && !(e.air > 0)) { e.hitAt = .8; e.atk = 1; this.damage(e.dmg, e); } }
      else if (e.stun > 0 || e.air > 0) e.pre = 0; else if (e.pre) { if (e.hitAt <= 0) { e.pre = 0; e.hitAt = .8; e.atk = 1; if (d < e.r + 1.2) this.damage(e.dmg, e); } } else if (d < e.r + .95 && e.hitAt < .26) { e.pre = 1; e.hitAt = .26; }
    }
  }
  raid(R) {
    const a = this.moving ? Math.atan2(this.mx, this.mz) : rnd() * TAU, x = this.x + Math.sin(a) * 19, z = this.z + Math.cos(a) * 19, e = this.spawn(R.type, x, z, true, { scale: R.scale, r: FOES[R.type].r * 2.1, raid: R.name, shoot: 0 });
    e.hp = e.max = FOES.knight.hp * e.max / FOES[R.type].hp * 2.1; e.speed = 3.3; e.dmg = this.foes.length ? 13 * (1 + this.t / 170) * (.6 + .4 * this.hard) : 13; e.affix = null; e.act = 2.5; for (let i = 0; i < 9; i++) { const m = this.spawn(R.as, x + Math.sin(i * .7) * 3.4, z + Math.cos(i * .7) * 3.4); m.life = .1; }
    this.on.banner(R.cry); this.on.log(`${R.name} has appeared.`, 'boss'); this.fx.sfx('drum');
  }
  retreat(e) { e.dead = true; e.away = true; this.boss = null; this.teles = []; this.eshots = []; this.shocks = []; this.on.boss(null); this.on.log(`${e.boss.name} returns to its lair.`, 'boss'); this.fx.die(e, 0, 0); this.after(e); }
  hire() {
    const l = Object.keys(PKS[this.pkN]).filter(k => CLASSES[k] && k !== this.hero.id && !this.party.some(m => m.cls === k)), cls = pick(l), c = CLASSES[cls]; this.pk = { cls, nick: pick(PKNAMES[c.armor === 'robe' || c.armor === 'tunic' ? 1 : 0]), wait: true, at: PK_AT[this.pkN++], x: 0, z: 0, a: 0, atk: 0, down: 0 }; this.on.pk?.('warn', this.pk.nick);
  }
  ambush() {
    const P = this.pk, K = PKS[this.pkN - 1][P.cls], a = this.moving ? Math.atan2(this.mx, this.mz) + (rnd() - .5) : rnd() * TAU, [x, z] = this.clear(this.x + Math.sin(a) * 15, this.z + Math.cos(a) * 15, .8), e = this.spawn('knight', x, z, true, { scale: 1, r: .5, raid: P.nick, pk: P });
    P.wait = false; P.style = K[0]; P.skills = K.filter((q, i) => i && typeof q === 'string'); P.c = K.find(q => typeof q === 'number') || 0xff5a4a; P.e = e; P.x = x; P.z = z; P.a = e.ang; P.n = 0; P.cd = 1; e.affix = null; e.hp = e.max = e.hp / 1.4 * 1.5; e.speed = this.speed * (P.style === 'stab' ? .86 : .74); e.dmg = 12 * (1 + this.t / 170) * (.6 + .4 * this.hard); e.act = 1.6;
    this.on.banner('Player killer'); this.on.log(`${P.nick} attacks you.`, 'boss'); this.fx.sfx('drum'); this.on.pk?.('come', P.nick);
  }
  rival(dt) {
    const P = this.pk; if (!P || P.wait) return; const e = P.e; P.atk = Math.max(0, P.atk - dt); if (!e.dead) { P.x = e.x; P.z = e.z; P.a = e.ang; if (e.atk > .96) P.atk = .45; return; } if (!P.down) P.down = 4.5; P.down -= dt; if (P.down <= .05) this.pk = null;
  }
  pkUse(e, n, cast) { const P = e.pk; if (cast) P.cast = 1; else P.atk = .6; this.fx.num(e.x, 3, e.z, n, 3); this.on.log(`${P.nick} uses ${n}.`, 'boss'); }
  pkAct(e, dt, dx, dz, d, vx, vz) {
    const P = e.pk, far = P.style === 'bow' || P.style === 'nuke', a = Math.atan2(dx, dz); P.cd -= dt;
    if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0 && e.lunge) { e.lunge = 0; e.rush = .3; P.atk = .5; } return [0, 0]; } if (e.rush > 0) { e.rush -= dt; return [e.rx * 18, e.rz * 18]; }
    if (!P.pot && e.hp < e.max * .4) { P.pot = 1; e.hp += e.max * .22; this.fx.mend(e.x, e.z, 1.6, 0xff6a5a); this.pkUse(e, 'Greater Healing Potion', 1); e.wind = .5; return [0, 0]; }
    if (P.run > 0) { P.run -= dt; if (d < 2.4) P.run = 0; else return [vx * 2.1, vz * 2.1]; if (d < 3.4) { this.pkUse(e, P.skills[0]); e.ang = a; e.wind = .5; this.teles.push({ k: 'cone', x: e.x, z: e.z, a, r: 3.6, h: .8, t: .5, max: .5, dmg: e.dmg * 1.5 }); return [0, 0]; } }
    if (e.act <= 0 && d < (far ? 13 : 9)) {
      P.n++; e.act = far ? 3 : 3.2; e.ang = a; e.rx = dx / d; e.rz = dz / d;
      if (P.style === 'stab') { P.run = 1.1; this.fx.ring(e.x, e.z, 1.8, 0x9fd8ff, .4, 0); this.pkUse(e, 'Dash', 1); return [0, 0]; }
      if (P.style === 'bow') { this.pkUse(e, P.skills[0]); e.wind = .8; for (const q of P.skills[0] === 'Double Shot' ? [-.07, .16] : [0]) this.teles.push({ k: 'line', x: e.x, z: e.z, a: a + q, r: 15, w: .75, t: .75, max: .75, dmg: e.dmg * 1.1 }); for (const q of [0, .1]) this.later(.72 + q, () => { if (!e.dead) { P.atk = .5; this.eshot(e.x, e.z, a, 19, e.dmg * .4, 1); } }); return [0, 0]; }
      if (P.style === 'nuke') { this.pkUse(e, P.skills[0], 1); e.wind = 1; for (let i = 0; i < 3; i++) this.later(i * .42, () => { if (!e.dead) this.tele(this.x + this.mx * i * 1.1, this.z + this.mz * i * 1.1, 2.5, .95, e.dmg * 1.1); }); return [0, 0]; }
      if (P.n % 2 || d > 4.4) { this.pkUse(e, P.skills[0]); e.wind = .8; e.lunge = 1; this.teles.push({ k: 'line', x: e.x, z: e.z, a, r: 7, w: 1.1, t: .8, max: .8, dmg: e.dmg * 1.1 }); } else { this.pkUse(e, P.skills[1] || P.skills[0]); e.wind = .8; this.tele(e.x, e.z, 4.3, .8, e.dmg * 1.2); } return [0, 0];
    }
    if (!far) return [vx, vz]; if (P.cd <= 0 && d < 13) { P.cd = 1.15; P.atk = .5; this.eshot(e.x, e.z, a, P.style === 'bow' ? 13 : 9, e.dmg * .55, 1); } const w = Math.sin(this.t * .8 + e.ph) > 0 ? .6 : -.6, k = d < 6.5 ? -.8 : d < 9.5 ? 0 : 1; return [vx * k + vz * w, vz * k - vx * w];
  }
  raidAct(e, dt, dx, dz, d, vx, vz) {
    if (e.wind > 0) { e.wind -= dt; e.atk = .9; if (e.wind <= 0 && e.lunge) { e.lunge = 0; e.rush = .42; this.fx.sfx('swing'); } return [0, 0]; } if (e.rush > 0) { e.rush -= dt; return [e.rx * 16, e.rz * 16]; }
    if (e.act <= 0 && d < 9) { e.n = (e.n || 0) + 1; e.act = 3.4; e.wind = .95; e.rx = dx / d; e.rz = dz / d; e.ang = Math.atan2(dx, dz); if (e.n % 3 === 0) { for (let i = 0; i < 10; i++) this.eshot(e.x, e.z, i * TAU / 10 + e.n, 6, e.dmg * .6); e.wind = .4; } else if (d > 4) { e.lunge = 1; this.teles.push({ k: 'line', x: e.x, z: e.z, a: e.ang, r: 7.5, w: 1.3, t: .95, max: .95, dmg: e.dmg }); } else this.tele(e.x, e.z, 4.6, .95, e.dmg * 1.15); }
    return d < e.r + .4 ? [0, 0] : [vx, vz];
  }
  brain(e, dt, dx, dz, d, vx, vz) {
    const T = e.type; e.act -= dt; if (e.pk) return this.pkAct(e, dt, dx, dz, d, vx, vz); if (e.raid) return this.raidAct(e, dt, dx, dz, d, vx, vz);
    if (e.shoot) { if (d < 9) { vx *= d < 6 ? -.5 : 0; vz *= d < 6 ? -.5 : 0; } e.shoot -= dt; if (e.shoot <= 0 && d < 14) { e.shoot = FOES[T].shoot; e.atk = 1; this.eshot(e.x, e.z, Math.atan2(dx, dz), 7.5, e.dmg * (e.weak > 0 ? 1 - e.weakA : 1), 1); if (e.elite) for (const q of [-.3, .3]) this.eshot(e.x, e.z, Math.atan2(dx, dz) + q, 7.5, e.dmg); } }
    if (T === 'bat') { const w = Math.sin(this.t * 3 + e.ph) * 2.2; vx += dz / d * w; vz -= dx / d * w; }
    if (T === 'pyre') { if (e.fuse > 0) { e.fuse -= dt; if (e.fuse <= 0) { this.fx.blast(e.x, e.z, 2.6, 0xff6a22, .3); if (d < 2.9) this.damage(e.dmg); this.near(e.x, e.z, 2.8, o => { if (o !== e) this.hurt(o, 45, 'burst'); }); this.kill(e); } return [0, 0]; } if (d < 2.3) { e.fuse = .75; this.fx.sfx('fuse'); this.teles.push({ x: e.x, z: e.z, r: 2.7, t: .75, max: .75, dmg: 0, silent: 1 }); } }
    if (T === 'drummer') { if (d < 10) { vx *= -.2; vz *= -.2; } if (e.act <= 0) { e.act = 3.6; e.atk = 1; this.fx.ring(e.x, e.z, 2.6, 0x7a58c8, .6, 0); this.fx.sfx('drum'); this.near(e.x, e.z, 7, o => { o.hyped = 3; }); } }
    if (T === 'knight') { if (e.wind > 0) { e.wind -= dt; e.atk = .9; if (e.wind <= 0) { e.rush = .34; this.fx.sfx('swing'); } return [0, 0]; } if (e.rush > 0) { e.rush -= dt; return [e.rx * 17, e.rz * 17]; } if (e.act <= 0 && d < 7.5 && d > 2 && this.windups < 3) { this.windups++; e.act = 4 + rnd() * 2; e.wind = .78; e.rx = dx / d; e.rz = dz / d; e.ang = Math.atan2(dx, dz); this.teles.push({ k: 'line', x: e.x, z: e.z, a: e.ang, r: 6.4, w: .8, t: .78, max: .78, dmg: 0, silent: 1 }); } }
    if (T === 'bristle' && e.rush > 0) { e.rush -= dt; return [vx * 2.3, vz * 2.3]; } if (T === 'bristle' && e.act <= 0 && d < 9) { e.act = 5; e.rush = .5; }
    return [vx, vz];
  }
  eshot(x, z, a, sp, dmg, m = 0) { if (this.eshots.length < 240) this.eshots.push({ x, z, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, life: 3.6, dmg, a, m }); }
  tele(x, z, r, t, dmg, o = {}) { this.teles.push({ x, z, r, t, max: t, dmg, ...o }); }
  bossAct(e, dt, dx, dz, d, vx, vz) {
    const R = e.rage ? 1.3 : 1, fx = this.fx;
    if (!e.rage && e.hp < e.max * .5) { e.rage = true; e.n = 0; e.actT = 1.8; e.stun = 0; e.wind = e.rush = e.spiral = 0; e.roar = 1.6; e.guarded = true; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; this.spawn(this.pickType(), e.x + Math.sin(a) * 9, e.z + Math.cos(a) * 9); } fx.sfx('boss'); fx.shake(.9); fx.ring(e.x, e.z, 11, 0xff4a2c, .9, 1); fx.stop(.08); this.on.log(e.boss.name + ' is enraged.', 'boss'); this.on.banner(e.boss.name + ' is enraged'); if (d < 9) { this.vx = dx / d * 3; this.vz = dz / d * 3; } this.near(e.x, e.z, 9, (f, a, b) => { if (f !== e) { const l = Math.hypot(a, b) || 1; f.kx += a / l * 16; f.kz += b / l * 16; } }); }
    if (e.roar > 0) { e.roar -= dt; if (e.roar <= 0) e.guarded = false; return [0, 0]; }
    if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { e.rush = .72; fx.sfx('dash'); } return [0, 0]; }
    if (e.rush > 0) { e.rush -= dt; fx.dust(e.x, e.z); return [e.rx * 21, e.rz * 21]; }
    if (e.air > 0) { e.air -= dt; const k = 1 - e.air / e.airMax; e.y = Math.sin(k * Math.PI) * 9; e.x += (e.tx - e.x) * Math.min(1, dt * 3.4); e.z += (e.tz - e.z) * Math.min(1, dt * 3.4); if (e.air <= 0) { e.y = 0; fx.slam(e.x, e.z, 5, 0xffa060); fx.shake(.8); fx.stop(.05); if (e.rage) this.shock(e, 9); } return [0, 0]; }
    if (e.breath > 0) { e.breath -= dt; e.tick = (e.tick || 0) - dt; const w = wrapA(Math.atan2(dx, dz) - e.ang); e.ang += Math.sign(w) * Math.min(Math.abs(w), dt * .75); fx.breath(e); if (e.tick <= 0) { e.tick = .26; if (d < 13 && Math.abs(wrapA(Math.atan2(dx, dz) - e.ang)) < .36) this.damage(e.dmg * .42); } return [0, 0]; }
    if (e.spiral > 0) { e.spiral -= dt; e.sa += dt * 3 * (e.dir || 1); e.tick = (e.tick || 0) - dt; if (e.tick <= 0) { e.tick = e.rage ? .11 : .14; for (let i = 0; i < 3; i++) this.eshot(e.x, e.z, e.sa + i * TAU / 3, 7, e.dmg * .5); } return [0, 0]; }
    e.actT -= dt * R;
    if (e.actT <= 0) {
      e.actT = 2.9; const A = e.rage ? e.boss.rage : e.boss.acts, a = A[e.n++ % A.length], ta = Math.atan2(dx, dz); e.atk = 1;
      if (a === 'charge') { e.wind = .7 / R; e.rx = dx / d; e.rz = dz / d; e.ang = ta; this.teles.push({ k: 'line', x: e.x, z: e.z, a: ta, r: 16, w: 1.7, t: e.wind, max: e.wind, dmg: 0, silent: 1 }); if (e.rage) e.actT = 1.5; }
      if (a === 'fan') for (let i = -2; i <= 2; i++) this.teles.push({ k: 'line', x: e.x, z: e.z, a: ta + i * .42, r: 13, w: .85, t: .95, max: .95, dmg: e.dmg * .9 });
      if (a === 'slam') { this.tele(this.x, this.z, 3.6, 1, e.dmg); this.tele(e.x, e.z, 4.8, 1.15, e.dmg); }
      if (a === 'rain') for (let i = 0; i < (e.rage ? 14 : 9); i++) this.tele(this.x + (i ? (rnd() - .5) * 17 : 0), this.z + (i ? (rnd() - .5) * 14 : 0), 2.4, .95 + i * .11, e.dmg * .8, { star: 1 });
      if (a === 'ring') { for (let i = 0; i < 22; i++) this.eshot(e.x, e.z, i * TAU / 22, 7.5, e.dmg * .5); if (e.rage) this.delayed.push({ t: .45, f: () => { if (!e.dead) for (let i = 0; i < 22; i++) this.eshot(e.x, e.z, (i + .5) * TAU / 22, 6.5, e.dmg * .5); } }); fx.sfx('frost'); }
      if (a === 'spiral') { e.spiral = 2.5; e.sa = rnd() * 6; e.dir = rnd() < .5 ? -1 : 1; }
      if (a === 'summon') { for (let i = 0; i < 9; i++) this.spawn(this.pickType(), e.x + Math.sin(i * .7) * 4, e.z + Math.cos(i * .7) * 4); this.on.log(e.boss.name + ' calls for help.', 'boss'); }
      if (a === 'shock') { e.actT = 3.4; fx.ring(e.x, e.z, 3, 0xffd98a, .5, 0); this.delayed.push({ t: .55, f: () => !e.dead && this.shock(e, 15) }); if (e.rage) this.delayed.push({ t: 1.35, f: () => !e.dead && this.shock(e, 15) }); }
      if (a === 'webs') for (let i = 0; i < 5; i++) { const x = this.x + (i ? (rnd() - .5) * 13 : 0), z = this.z + (i ? (rnd() - .5) * 11 : 0); this.tele(x, z, 2.5, .8, e.dmg * .4); this.delayed.push({ t: .8, f: () => this.patches.push({ k: 'web', x, z, r: 2.6, life: 7, max: 7, dmg: 0, tick: 0 }) }); }
      if (a === 'leap') { e.air = e.airMax = 1.15; e.tx = this.x + this.vx * 2; e.tz = this.z + this.vz * 2; this.tele(e.tx, e.tz, 4.8, 1.15, e.dmg * 1.15); fx.dust(e.x, e.z, 12); fx.sfx('dash'); }
      if (a === 'breath') { e.ang = ta; this.teles.push({ k: 'cone', x: e.x, z: e.z, a: ta, r: 13, h: .42, t: .9, max: .9, dmg: 0, silent: 1 }); this.delayed.push({ t: .9, f: () => { if (!e.dead) { e.breath = e.rage ? 2.4 : 1.7; fx.sfx('breath'); } } }); e.actT = 3.6; e.roar = .9; }
    }
    return d < e.r + .3 ? [0, 0] : [vx * R, vz * R];
  }
  shock(e, max) { const a = rnd() * TAU; this.shocks.push({ x: e.x, z: e.z, r: 1.5, v: 9.5, max, gaps: [a, a + TAU / 3, a + TAU * 2 / 3], gw: .36, dmg: e.dmg * .8, hit: false }); this.fx.sfx('toll'); this.fx.shake(.3); }

  castAll(dt) {
    this.spin += dt * 2.5; this.orbits.length = 0; this.attack(dt);
    for (const s of this.skills) {
      const d = SK[s.id]; if (d.kind === 'orbs') { const st = stOf(s.id, s.r), D = st.dmg * this.scale(s); this.empowered = false; for (let q = 0; q < d.rings; q++) for (let i = 0; i < st.n; i++) { const a = (q ? -1 : 1) * this.spin + i * TAU / st.n, R = st.r * this.area + q * 1.9, x = this.x + Math.sin(a) * R, z = this.z + Math.cos(a) * R; this.orbits.push([x, z, d.color]); this.near(x, z, .6, e => { if (e.wardAt <= 0) { e.wardAt = .45; const m = Math.hypot(e.x - this.x, e.z - this.z) || 1; this.hurt(e, D, s.id, (e.x - this.x) / m * 6, (e.z - this.z) / m * 6); } }); if (q) for (const b of this.eshots) if ((b.x - x) ** 2 + (b.z - z) ** 2 < 1) b.life = 0; } continue; }
      if (ALWAYS.has(d.kind)) { this.servants(dt, s, d); continue; }
      s.cd -= dt; if (s.cd <= 0) { this.empowered = this.useCharges && this.charges > 0; if (this.cast(s)) { if (this.empowered) { if (!(this.leg('thrift') && rnd() < .5)) this.charges--; this.fx.spark(); this.fx.sfx('shot'); } if (this.leg('twice') && rnd() < .16) { const c = s.cd, m = s.max; this.cast(s); s.cd = c; s.max = m; } } else s.cd = .1; this.empowered = false; }
    }
    const w = this.whirl; if (w) { w.t -= dt; w.tick -= dt; if (w.tick <= 0) { w.tick = .2; this.empowered = w.emp; this.fx.whirl(this.x, this.z, w.r, w.c); this.near(this.x, this.z, w.r, (e, dx, dz) => { if (w.st.poison) this.afflict(e, w.st, w.B, w.d); const l = dx * dx + dz * dz > 2.5; this.hurt(e, w.dmg, w.src); if (l && !e.boss) { e.kx -= dx * .8; e.kz -= dz * .8; } }); this.empowered = false; } if (w.t <= 0) this.whirl = null; }
    this.undead(dt);
  }
  size(l, n, mk) { if (l.length > n) l.length = n; while (l.length < n) { const a = rnd() * TAU, x = this.x + Math.sin(a) * 1.8, z = this.z + Math.cos(a) * 1.8; l.push({ x, z, a: 0, cd: rnd() * .6, tgt: null, ph: rnd() * 6, atk: 0, walk: 0, ...mk }); this.fx.rise(x, z); } }
  chase(h, max, v, dt, idle, reach) { h.cd -= dt; h.atk = Math.max(0, h.atk - dt * 4); if (!h.tgt || h.tgt.dead || h.tgt.air > 0 || Math.hypot(h.tgt.x - this.x, h.tgt.z - this.z) > max + 3) h.tgt = (rnd() < .65 && this.some(5.5)) || this.some(max); const g = h.tgt, tx = g ? g.x : idle[0], tz = g ? g.z : idle[1], dx = tx - h.x, dz = tz - h.z, d = Math.hypot(dx, dz) || .01, stop = g ? g.r + reach * .8 : .5; h.run = d > stop; if (h.run) { const q = Math.min((d - stop) / dt, v); h.x += dx / d * q * dt; h.z += dz / d * q * dt; h.walk += q * dt * 2.4; } if (h.run || g) h.a += wrapA(Math.atan2(dx, dz) - h.a) * Math.min(1, dt * 12); if (Math.hypot(h.x - this.x, h.z - this.z) > 24) { h.x = this.x + rnd() * 2; h.z = this.z + rnd() * 2; } return g && d < g.r + reach && h.cd <= 0 ? g : null; }
  servants(dt, s, d) {
    const st = stOf(s.id, s.r), C = this.leg('crook') && d.kind !== 'cubic' ? 1 : 0, D = st.dmg * this.scale(s), U = s.units, idle = (i, r) => { const a = i * 2.4 + this.t * .4; return [this.x + Math.sin(a) * r, this.z + Math.cos(a) * r]; }; this.size(U, st.n + C);
    if (d.kind === 'pack') U.forEach((h, i) => { const e = this.chase(h, 12, 12.5, dt, idle(i, 2.4), .95); if (!e) return; h.cd = .5 * this.petCd; h.atk = 1; this.fx.bite(e.x, e.z); this.petHit(e, D, s.id); this.near(e.x, e.z, .9, q => { if (q !== e) this.petHit(q, D * .4, s.id); }); if (!e.boss && !e.elite && rnd() < .5) h.tgt = null; });
    else if (d.kind === 'brute') U.forEach((h, i) => { const big = d.size || 1, gx = h.x - this.x, gz = h.z - this.z, gd = Math.hypot(gx, gz) || 1; if (gd < 2) { h.x = this.x + gx / gd * 2; h.z = this.z + gz / gd * 2; } const e = this.chase(h, 10, 7, dt, idle(i * 1.6 + 1, 3), 1.7 * big); h.big = big; if (!e) return; h.cd = st.cd * this.petCd; h.atk = 1; this.delayed.push({ t: .2, f: () => { const r = st.r * this.area; this.fx.thud(h.x, h.z, r); this.near(h.x, h.z, r, (q, dx, dz) => { const l = Math.hypot(dx, dz) || 1; if (!q.boss) { q.taunt = 2.4; q.tg = h; } if (st.stun) this.afflict(q, st, 1, d); this.petHit(q, D, s.id, dx / l * 4, dz / l * 4); }); } }); h.tgt = null; });
    else if (d.kind === 'gunner') U.forEach((h, i) => { const [tx, tz] = idle(i * 1.6 + 2, 2.8), dx = tx - h.x, dz = tz - h.z, g = Math.hypot(dx, dz) || 1, v = Math.min(g / dt, g > .6 ? 7.5 : 0); h.run = v > .5; h.x += dx / g * v * dt; h.z += dz / g * v * dt; h.walk += v * dt * 2.4; h.atk = Math.max(0, h.atk - dt * 4); h.cd -= dt; const e = h.cd < .3 && this.crowd(13, st.r); if (e) h.a += wrapA(Math.atan2(e.x - h.x, e.z - h.z) - h.a) * Math.min(1, dt * 14); else if (h.run) h.a += wrapA(Math.atan2(dx, dz) - h.a) * Math.min(1, dt * 8); if (h.cd > 0 || !e) return; h.cd = st.cd * this.petCd; h.atk = 1; const b = Math.atan2(e.x - h.x, e.z - h.z); this.shots.push({ k: 'orb', src: s.id, own: 1, x: h.x + Math.sin(b) * 1.1, z: h.z + Math.cos(b) * 1.1, y: 1.3, vx: Math.sin(b) * 17, vz: Math.cos(b) * 17, a: b, life: 1.4, dmg: D * this.pet, br: st.r * this.area, tgt: e, st, d, B: 1, c: 0xffa040, hit: new Set() }); this.fx.sfx('boom'); this.fx.dust(h.x, h.z, 2); });
    else U.forEach((h, i) => { const cube = d.kind === 'cubic', a = i * TAU / U.length + (cube ? 1 : -1) * this.t * (cube ? 1.8 : .9) + (cube ? this.lore[s.id] : 0), R = cube ? 1.35 : 2, k = 1 - Math.exp(-dt * (cube ? 12 : 6)); h.x += (this.x + Math.sin(a) * R - h.x) * k; h.z += (this.z + Math.cos(a) * R - h.z) * k; h.cd -= dt; if (h.cd > 0) return; const e = this.some(12); if (!e) { h.cd = .15; return; } h.cd = st.cd * this.petCd * (.9 + rnd() * .2); h.atk = 1; const b = Math.atan2(e.x - h.x, e.z - h.z); if (st.heal) this.heal(st.heal); this.shots.push({ k: 'soul', src: s.id, x: h.x, z: h.z, y: cube ? 1.9 : 1.5, vx: Math.sin(b) * 15, vz: Math.cos(b) * 15, a: b, life: 1.7, dmg: D, tgt: e, br: cube ? 1.1 : st.r, st, d, B: 1, c: d.color, hit: new Set() }); });
  }
  undead(dt) { this.risen.forEach((h, i) => { h.life -= dt; const a = i * 2.4 + this.t * .4, e = this.chase(h, 12, 7.6, dt, [this.x + Math.sin(a) * 3.4, this.z + Math.cos(a) * 3.4], 1); if (e) { h.cd = .75 * this.petCd; h.atk = 1; this.petHit(e, h.dmg, h.src); if (!e.boss && rnd() < .4) h.tgt = null; } if (h.life <= 0) this.blast(h.x, h.z, 2.2 * this.area, h.dmg * 1.4 * this.pet, h.src, 0x5fe8c0); }); if (this.risen.length) this.risen = this.risen.filter(h => h.life > 0); }
  moveShots(dt) {
    for (const s of this.shots) {
      s.life -= dt; if ((s.k === 'orb' || s.k === 'soul' || s.k === 'disc') && s.tgt) { if (s.tgt.dead) s.tgt = s.k === 'orb' ? null : this.closest(s.x, s.z, 8, s.hit); if (s.tgt) { const a = Math.atan2(s.tgt.x - s.x, s.tgt.z - s.z), k = Math.min(1, dt * (s.k === 'disc' ? 16 : 7)), v = s.k === 'orb' ? 13 : s.k === 'soul' ? 16 : 22; s.vx += (Math.sin(a) * v - s.vx) * k; s.vz += (Math.cos(a) * v - s.vz) * k; } }
      s.x += s.vx * dt; s.z += s.vz * dt; this.empowered = s.emp; const R = s.k === 'spear' ? .8 : s.k === 'hunt' ? 1.1 : s.k === 'disc' ? .5 : .35;
      this.near(s.x, s.z, R, e => {
        if (s.life <= 0) return; if (s.k === 'orb') { s.life = 0; const kb = s.d.kb || 6; this.fx.blast(s.x, s.z, s.br, s.c, 0); this.near(s.x, s.z, s.br, (q, dx, dz) => { const l = Math.hypot(dx, dz) || 1; this.afflict(q, s.st, s.B, s.d); this.hurt(q, s.dmg, s.src, dx / l * kb, dz / l * kb); }); if (s.d.ground) this.patches.push({ k: 'fire', x: s.x, z: s.z, r: s.br * .85, life: 2.2, max: 2.2, dmg: s.dmg * .2, tick: .2, src: s.src, cold: s.d.e === 'ice' }); return; }
        if (s.k === 'venom') { s.life = 0; this.fx.gas(s.x, s.z, s.br, s.c); this.near(s.x, s.z, s.br, q => { this.afflict(q, s.st, s.B, s.d); this.hurt(q, s.dmg, s.src); }); this.patches.push({ k: 'gas', x: s.x, z: s.z, r: s.br, life: 2, max: 2, tick: .2, src: s.src, st: s.st, B: s.B, d: s.d, c: s.c }); return; }
        if (s.hit.has(e)) return; s.hit.add(e); if (s.k === 'soul') { s.life = 0; this.near(s.x, s.z, s.br * this.area, q => { this.afflict(q, s.st, s.B, s.d); this[s.mate ? 'hurt' : 'petHit'](q, q === e ? s.dmg : s.dmg * .6, s.src, s.vx * .1, s.vz * .1); }); return; }
        if (s.st) this.afflict(e, s.st, s.B, s.d); this.hurt(e, s.dmg, s.src, s.vx * .13, s.vz * .13); if (s.k === 'arrow' && --s.pierce < 0) s.life = 0; if (s.grow) s.dmg *= 1.07;
        if (s.k === 'disc') { if (--s.jumps < 0) s.life = 0; else { s.tgt = this.closest(s.x, s.z, 9, s.hit); if (!s.tgt) s.life = Math.min(s.life, .2); } }
      });
    }
    this.empowered = false; for (const b of this.eshots) { b.life -= dt; b.x += b.vx * dt; b.z += b.vz * dt; if (b.life > 0 && (b.x - this.x) ** 2 + (b.z - this.z) ** 2 < .42) { b.life = 0; this.damage(b.dmg); } }
    this.shots = this.shots.filter(s => s.life > 0); this.eshots = this.eshots.filter(b => b.life > 0);
  }
  moveItems(dt) {
    for (const i of this.items) { i.age += dt; const dx = this.x - i.x, dz = this.z - i.z, d = Math.hypot(dx, dz); if (i.k === 'urn') { if (d < 1.2 || i.broken) { i.gone = true; this.fx.shatter(i.x, i.z); const q = rnd(); if (rnd() < .05) this.drop('gear', i.x + .5, i.z, this.loot()); this.drop(q < .5 ? 'silver' : q < .75 ? 'charge' : q < .95 ? 'heal' : 'magnet', i.x, i.z, q < .5 ? 5 : q < .75 ? 20 : 18); } else if (d > 60) i.gone = true; continue; }
      if (i.age > i.hop && (d < (i.k === 'chest' ? 1.7 : i.k === 'gear' ? Math.min(4, this.pick) : this.pick) || this.finalDone)) i.pull = true; if (!i.pull) continue; i.sp = Math.min(32, i.sp + 48 * dt); i.x += dx / (d || 1) * Math.min(d / dt, i.sp) * dt; i.z += dz / (d || 1) * Math.min(d / dt, i.sp) * dt; if (d < .8) { i.gone = true; this.take(i); } }
    this.items = this.items.filter(i => !i.gone);
  }
  open(t) { const l = this.chestItems(t), g = i => i.power - (this.gear[this.worn(i)]?.power || 0), it = l.reduce((a, b) => g(b) > g(a) ? b : a), up = g(it) > 0; for (const o of l) if (o !== it) this.silver += o.price; if (up) this.equip(it); else this.stash(it); this.on.gear(it, up); }
  take(i) {
    if (i.k === 'xp') { this.fx.sfx('gem'); const got = i.v * this.xpMul * (this.boss ? 1.45 : 1); this.xp += got; this.gotXp = (this.gotXp || 0) + got; while (this.xp >= this.need) { this.xp -= this.need; this.grow(); } }
    if (i.k === 'silver') { this.fx.sfx('coin'); const v = i.raw ? i.v : i.v * this.coinMul; this.silver += v; this.gotAdena = (this.gotAdena || 0) + v; }
    if (i.k === 'charge') { this.fx.sfx('coin'); this.charges = Math.min(400, this.charges + i.v); } if (i.k === 'heal') { this.fx.sfx('good'); this.heal(i.v); this.fx.num(this.x, 2.8, this.z, '+' + Math.round(i.v * BODY.k), 4); }
    if (i.k === 'magnet') { this.fx.sfx('good'); this.fx.ring(this.x, this.z, 14, 0x6fa8ff, .8, 0); for (const o of this.items) if (o.k !== 'chest' && o.k !== 'urn') o.pull = true; }
    if (i.k === 'gear') this.gain(i.v); if (i.k === 'chest' && !this.finalDone) { if (i.v >= 2) this.on.chest(i.v); else this.open(i.v); }
  }
  grow() {
    this.lvl++; this.need = this.toNext(this.lvl); const f = this.hp / this.maxhp; this.study(); this.recalc(); this.hp = this.maxhp * f; this.heal(4); this.fx.levelUp(this.x, this.z, 0xffd98a); this.fx.sfx('gem');
    const t = this.hero.tier; if (t < 2 && this.lvl >= JOB_LV[t] && this.hero.to.length) this.promo = this.hero.to; else if (this.lvl < 20 ? this.lvl % 2 || this.lvl === 2 : false) this.pending++; else if (this.lvl > 20 && (this.lvl < 40 ? this.lvl % 4 === 3 : this.lvl % 6 === 0)) this.pending += 2; if (this.lvl >= PARTY_AT[this.asked]) { this.asked++; this.on.party?.(); } if (this.on.up) this.on.up(this.lvl);
  }
  fits(k) { return !NEEDS[k] || !this.hero.tier || NEEDS[k].includes(this.hero.weapon); }
  retrain() {
    const L = this.lvl, kin = (a, b) => { for (let f = a; f; f = SK[f].from) if (f === b) return true; for (let f = b; f; f = SK[f].from) if (f === a) return true; return false; };
    for (const s of [...this.skills]) { if (this.fits(s.id)) continue; const l = Object.keys(this.lore).filter(k => SK[k] && this.lore[k] <= L && this.fits(k) && !this.gone.has(k) && !this.skills.some(q => q !== s && kin(k, q.id))).sort((a, b) => !!NEEDS[b] - !!NEEDS[a] || this.lore[b] - this.lore[a]), first = s.id === this.first; if (l.length) { this.apply({ kind: 'up', id: l[0], old: s.id, r: s.r }); if (first) this.first = l[0]; } else { this.skills = this.skills.filter(q => q !== s); this.pending++; } }
    for (const p of [...this.passives]) if (!this.fits(p.id)) { this.passives = this.passives.filter(q => q !== p); this.pending++; }
  }
  transfer(id) {
    const c = CLASSES[id], f = this.hp / this.maxhp; this.hero = c; this.line = lineOf(id); this.study(); for (const it of [...Object.values(this.gear), ...this.bag]) refit(it, c); for (const p of this.pois) for (const q of p.stock || []) if (q.item) refit(q.item, c); for (const i of this.items) if (i.k === 'gear') refit(i.v, c); this.retrain();
    this.recalc(); this.hp = Math.min(this.maxhp, this.maxhp * Math.max(f, .5) + this.maxhp * .3); this.bar = this.barMax; this.pending++; this.charges = Math.min(400, this.charges + 60); this.inv = Math.max(this.inv, 1.2); this.near(this.x, this.z, 8, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; if (!e.boss) { e.kx += dx / l * 20; e.kz += dz / l * 20; } }); this.on.deed(c.tier > 1 ? 'job2' : 'job1'); if (this.on.job) this.on.job(c);
    if (c.tier === 1 && this.lvl >= JOB_LV[1]) this.promo = c.to;
  }
  rarity() { const L = 1 + this.luck, q = rnd() * 100, l = 2.2 * L, e = 8 * L, r = 25 * L ** .7; return q < l ? 3 : q < l + e ? 2 : q < l + e + r ? 1 : 0; }
  pool() {
    const out = [], L = this.lvl, lore = this.lore, T = this.hero.tier, own = this.hero.learn, fresh = k => own[k] && T ? 1.7 : 1, act = this.skills.length < ACT_SLOTS[T], pas = this.passives.length < PAS_SLOTS[T];
    for (const s of this.skills) if (s.r < 5 && L >= (s.id === this.first ? 0 : lore[s.id] ?? 1) + s.r * 2) out.push({ kind: 'skill', id: s.id, r: s.r + 1, w: 3 * fresh(s.id) });
    for (const k in lore) { if (lore[k] > L || !this.fits(k)) continue; if (PS[k]) { const q = this.passives.find(p => p.id === k); if (q ? q.r < 5 && L >= lore[k] + q.r * 2 : pas) out.push({ kind: 'passive', id: k, r: q ? q.r + 1 : 1, w: (q ? 1.8 : .9) * fresh(k) }); continue; }
      const d = SK[k]; if (this.skills.some(s => s.id === k) || this.gone.has(k)) continue; const j = this.skills.find(s => { for (let f = d.from; f; f = SK[f].from) if (f === s.id) return true; return false; }), r = 1 + Math.min(2, (L - lore[k]) / 6 | 0); if (j) out.push({ kind: 'up', id: k, old: j.id, r: Math.max(j.r, r), w: 16 }); else if (act) out.push({ kind: 'skill', id: k, r, w: (this.skills.length < 2 ? 5 : 2.6) * fresh(k), first: 1 }); }
    return out;
  }
  choices() {
    const pool = this.pool(), P = pool.filter(c => c.kind === 'passive').reduce((a, c) => a + c.w, 0), S = pool.reduce((a, c) => a + c.w, 0) - P; if (P > S * .9 && S) for (const c of pool) if (c.kind === 'passive') c.w *= S * .9 / P;
    const out = [], N = this.leg('council') ? 4 : 3, room = this.skills.length < ACT_SLOTS[this.hero.tier]; while (out.length < N && pool.length) { const lean = out.filter(c => c.kind === 'passive').length && room ? pool.filter(c => c.kind !== 'passive') : out.length < 2 && this.skills.length < 3 ? pool.filter(c => c.first || c.kind === 'up') : pool, from = lean.length ? lean : pool; let q = rnd() * from.reduce((a, b) => a + b.w, 0), i = 0; while ((q -= from[i].w) > 0 && i < from.length - 1) i++; const c = from[i]; pool.splice(pool.indexOf(c), 1); c.q = c.kind === 'up' ? Math.max(2, this.rarity()) : this.rarity(); if (this.twin > 1) { c.n = 2; if (c.kind !== 'up' && c.r < 5) c.r++; else c.q = Math.min(3, c.q + 1); if (rnd() < .6) c.q = Math.min(3, c.q + 1); } out.push(c); }
    const least = this.lvl < 10 ? 2 : 3; if (out.length < least) out.push({ kind: 'heal', q: 0 }); if (out.length < least) out.push({ kind: 'silver', q: 0 }); return out;
  }
  apply(c) {
    const Q = RARITY[c.q || 0]; if (c.kind === 'skill') { const s = this.skills.find(q => q.id === c.id); if (s) { s.r = c.r; s.bonus += Q.bonus * (c.n || 1); } else this.skills.push(this.fresh1(c.id, c.r, Q.bonus * (c.n || 1))); }
    if (c.kind === 'up') { const s = this.skills.find(q => q.id === c.old); s.id = c.id; s.r = c.r; s.bonus += Q.bonus; s.units = []; s.cd = .2; for (const it of [...Object.values(this.gear), ...this.bag]) for (const r of it.rolls) if (r.s === c.old) r.s = c.id; this.on.log(SK[c.old].name + ' has become ' + SK[c.id].name + '.', 'good'); }
    if (c.kind === 'passive') { const p = this.passives.find(q => q.id === c.id); if (p) { p.r = c.r; p.v += Q.mul * (c.n || 1); } else this.passives.push({ id: c.id, r: c.r, v: Q.mul * (c.n || 1) }); if (PS[c.id].stat === 'hp') this.hp += PS[c.id].per * Q.mul * (c.n || 1); }
    if (c.kind === 'heal') this.heal(this.maxhp * .4); if (c.kind === 'silver') this.silver += 25; this.recalc(); this.hp = Math.min(this.hp, this.maxhp);
  }
}
