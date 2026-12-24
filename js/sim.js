import { SKILLS, PASSIVES, FOES, BOSSES, AFFIX, RARITY, RELICS, FINAL_AT, ALWAYS, MAX_SKILLS, MAX_PASSIVES } from './data.js';
import { rollItem, FITS, BAG } from './items.js';
const DOTS = [['burn', 'burnD', 'burnT', 'burn'], ['bleed', 'bleedD', 'bleedT', 'rend'], ['poison', 'poisonD', 'poisonT', 'venom']];
const TAU = Math.PI * 2, rnd = Math.random, CELL = 2.5, pick = a => a[rnd() * a.length | 0];
export const MAX_FOES = 360;
const key = (x, z) => (Math.floor(x / CELL) + 4096) * 8192 + Math.floor(z / CELL) + 4096;
const wrapA = d => ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;

export class Sim {
  constructor(hero, zone, meta, vigil, fx, on) {
    Object.assign(this, { hero, zone, meta, vigil, fx, on }); this.hard = zone.hard * (1 + .24 * vigil);
    this.t = 0; this.x = 0; this.z = 0; this.ang = 0; this.moving = false; this.mx = 0; this.mz = 0; this.vx = 0; this.vz = 0;
    this.lvl = 1; this.xp = 0; this.need = 6; this.silver = 0; this.kills = 0; this.charges = 40; this.useCharges = true;
    this.skills = [{ id: hero.skill, r: 1, cd: .4, max: 1, evo: false, bonus: 0 }]; this.passives = []; this.relics = new Set();
    this.foes = []; this.shots = []; this.eshots = []; this.items = []; this.patches = []; this.teles = []; this.delayed = []; this.hounds = []; this.golems = []; this.wisps = []; this.risen = []; this.graves = []; this.traps = []; this.orbits = []; this.gear = {}; this.bag = []; this.whirl = null; this.cryT = 0; this.cryP = 0; this.bar = 0; this.barT = 0; this.second = false; this.martyrCd = 0; this.lootAt = 22; this.lootN = 0; this.harvest = 0; this.shocks = []; this.pois = []; this.boons = [];
    this.grid = new Map(); this.boss = null; this.bossN = 0; this.finalDone = false; this.over = false; this.won = false;
    this.spawnAcc = 0; this.dashT = 0; this.dashCd = 0; this.dashMax = 1; this.dashX = 0; this.dashZ = 0; this.inv = 0; this.hurtCd = 0; this.eliteAt = 50; this.eliteN = 0; this.spin = 0;
    this.rerolls = 2 + (meta.reroll || 0); this.revive = meta.wind || 0; this.pending = 0; this.dealt = {}; this.solids = []; this.hitFlash = 0; this.ult = 0; this.ulting = null; this.streak = 0; this.bestStreak = 0; this.boneT = 0; this.crackCd = 0; this.stoneCd = 0; this.jarCd = 2; this.leechN = 0; this.nearN = 0; this.poiAt = 18; this.poiN = 0; this.urnAt = 6; this.eventN = 0; this.casts = 0; this.webT = 0;
    for (const slot of ['weapon', 'armor']) this.equip(rollItem(hero.id, 0, meta.kit ? 1 : 0, { slot, grade: 0 })); this.recalc(); this.hp = this.maxhp; this.bar = this.barMax;
  }
  sum(k) { let v = 0; for (const q of this.passives) if (PASSIVES[q.id].stat === k) v += PASSIVES[q.id].per * q.v; for (const s in this.gear) { const it = this.gear[s]; for (const r of it.base) if (r.k === k) v += r.v; for (const r of it.rolls) if (r.k === k) v += r.v; } return v; }
  leg(id) { return this.legs.has(id); }
  has(id) { return this.relics.has(id); }
  boon(id) { return this.boons.some(b => b.id === id); }
  recalc() {
    const h = this.hero.id, m = this.meta, R = i => this.has(i) ? 1 : 0, S = k => this.sum(k), P = {}; for (const q of this.passives) P[PASSIVES[q.id].stat] = PASSIVES[q.id].per * q.v;
    this.legs = new Set(Object.values(this.gear).map(i => i.legend).filter(Boolean)); this.sk = {}; for (const i of Object.values(this.gear)) for (const r of i.rolls) if (r.k === 'skill') this.sk[r.s] = (this.sk[r.s] || 0) + r.v / 100;
    this.maxhp = Math.round((this.hero.hp + S('hp') + 8 * (m.hide || 0) + 35 * R('bloom')) * (R('crown') ? .75 : 1)); const pd = P.dmg || 0;
    this.baseMul = (1 + pd / 100) * (1 + (S('dmg') - pd) / 100) * (1 + .04 * (m.edge || 0)) * (h === 'mage' ? 1.15 : 1) * (R('crown') ? 1.4 : 1) * (R('gaunt') ? 1.12 : 1) * (this.boon('fury') ? 1.35 : 1);
    this.cdMul = Math.max(.4, 1 - S('cd') / 100 - .12 * R('shard') - (this.boon('fleet') ? .2 : 0)); this.speed = this.hero.speed * (1 + S('speed') / 100 + .02 * (m.boots || 0) + .08 * R('foot') + (this.boon('fleet') ? .25 : 0));
    this.area = 1 + S('area') / 100 + .22 * R('palm'); this.crit = .05 + S('crit') / 100 + (h === 'archer' ? .1 : 0) + .08 * R('dagger'); this.critMul = (R('dagger') ? 3 : 2) + S('critd') / 100;
    this.pick = 2.5 * (1 + S('pick') / 100); this.regen = S('regen') + (h === 'summoner' ? 1.2 : 0) + R('bloom'); this.guard = Math.max(.3, 1 - S('guard') / 100) * (h === 'warrior' ? .78 : 1) * (this.boon('aegis') ? .5 : 1);
    this.luck = S('luck') / 100 + .1 * (m.charm || 0) + .6 * R('foot'); this.zeal = 1 + S('zeal') / 100 + .06 * (m.drum || 0) + .3 * R('shard'); this.xpMul = (1 + .04 * (m.tome || 0)) * (1 + S('xp') / 100) * (this.boon('fortune') ? 2 : 1); this.coinMul = (1 + .1 * (m.purse || 0) + S('silver') / 100) * (1 + .25 * this.vigil) * (R('coin') ? 2 : 1);
    this.leechK = S('leech') + (h === 'warrior' ? .15 : 0); this.rage = S('rage') / 100; this.dodge = Math.min(.45, S('dodge') / 100); this.far = S('far') / 100 + (this.leg('farwind') ? .45 : 0); this.status = S('status') / 100; this.pet = 1.36 + S('pet') / 100; this.petCd = Math.max(.4, this.cdMul * (1 - Math.min(.5, S('petcd') / 100))); this.hexlen = 1 + S('hexlen') / 100; this.barMax = Math.round(S('barrier') + (h === 'mage' ? 15 : 0));
  }
  stats() { return [['Damage', '+' + Math.round((this.baseMul - 1) * 100) + '%'], ['Critical', Math.round(this.crit * 100) + '%, x' + this.critMul.toFixed(1)], ['Skill speed', '+' + Math.round((1 / this.cdMul - 1) * 100) + '%'], ['Area', '+' + Math.round((this.area - 1) * 100) + '%'], ['HP', this.maxhp + (this.barMax ? ' +' + this.barMax + ' CP' : '')], ['HP recovery', this.regen.toFixed(1) + ' /s'], ['Damage taken', Math.round(this.guard * 100) + '%'], ['Move speed', this.speed.toFixed(1)]]; }
  worn(it) { const F = FITS[it.slot]; return F.find(k => !this.gear[k]) || F.reduce((a, b) => this.gear[b].power < this.gear[a].power ? b : a); }
  equip(it, key = this.worn(it)) { const f = this.maxhp ? this.hp / this.maxhp : 1, old = this.gear[key]; this.bag = this.bag.filter(i => i !== it); this.gear[key] = it; if (old) this.stash(old); this.recalc(); this.hp = this.maxhp * f; if (it.q === 3) this.on.deed('legend'); if (Object.keys(this.gear).length === 7) this.on.deed('dressed'); return old; }
  sell(it) { this.bag = this.bag.filter(i => i !== it); this.silver += it.price; }
  stash(it) { this.bag.push(it); if (this.bag.length > BAG) { const w = this.bag.reduce((a, b) => b.power < a.power ? b : a); this.sell(w); if (this.on.sold) this.on.sold(w); } }
  gain(it) { const free = FITS[it.slot].some(k => !this.gear[k]); if (free) this.equip(it); else this.stash(it); this.on.gear(it, free); }
  loot(min = 0, slot) { return rollItem(this.hero.id, this.t, Math.max(min, this.rarity()), { slot, skills: this.skills.map(s => s.id) }); }
  chestItems(tier) { const l = ['weapon', 'armor', 'neck', 'ear', 'ring'], out = []; while (out.length < (tier > 1 ? 3 : 2)) out.push(this.loot(tier > 1 ? 2 : 1, l.splice(rnd() * l.length | 0, 1)[0])); return out; }
  heal(n) { this.hp = Math.min(this.maxhp, this.hp + n); }
  near(x, z, r, cb) { const a = Math.floor((x - r - 2) / CELL), b = Math.floor((x + r + 2) / CELL), c = Math.floor((z - r - 2) / CELL), d = Math.floor((z + r + 2) / CELL); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const l = this.grid.get((i + 4096) * 8192 + j + 4096); if (l) for (const e of l) if (!e.dead) { const dx = e.x - x, dz = e.z - z, q = r + e.r; if (dx * dx + dz * dz < q * q) cb(e, dx, dz); } } }
  closest(x, z, max, skip) { let best = null, bd = max * max; for (const e of this.foes) if (!e.dead && !(skip && skip.has(e))) { const d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d < bd) { bd = d; best = e; } } return best; }
  crowd(max, r) { let best = null, bn = -1; for (let i = 0; i < 6; i++) { const e = this.some(max); if (!e) return null; let n = 0; this.near(e.x, e.z, r, () => { n++; }); if (n > bn) { bn = n; best = e; } } return best; }
  some(max) { const l = this.foes.filter(e => !e.dead && (e.x - this.x) ** 2 + (e.z - this.z) ** 2 < max * max); return l.length ? pick(l) : null; }

  spawn(type, x, z, elite, o = {}) {
    const d = FOES[type], m = this.t / 60, H = this.hard, hp = d.hp * (1 + m * .32 + m * m * .14 + m ** 3 * .06) * H * (elite ? 11 : 1);
    if (x === undefined) { const a = this.moving && rnd() < .45 ? Math.atan2(this.mx, this.mz) + (rnd() - .5) * 1.8 : rnd() * TAU, r = 25 + rnd() * 4; x = this.x + Math.sin(a) * r; z = this.z + Math.cos(a) * r; }
    const e = { type, x, z, hp, max: hp, r: d.r * (elite ? 1.6 : 1), scale: elite ? 1.75 : .94 + rnd() * .18, speed: d.speed * (.9 + rnd() * .2) * (elite ? .92 : 1), dmg: d.dmg * (1 + m * .085 + m * m * .02) * (.6 + .4 * H) * (elite ? 1.5 : 1), xp: d.xp, elite, affix: null, flash: 0, slow: 0, slowAmt: 0, stun: 0, burn: 0, burnD: 0, bleed: 0, bleedD: 0, poison: 0, poisonD: 0, hex: 0, hexA: 0, weak: 0, weakA: 0, taunt: 0, hitAt: 0, shoot: d.shoot ? 1 + rnd() * d.shoot : 0, act: 1 + rnd() * 3, wind: 0, rush: 0, rx: 0, rz: 0, fuse: 0, hyped: 0, atk: 0, ph: rnd() * 9, walk: rnd() * 6, kx: 0, kz: 0, ang: Math.atan2(this.x - x, this.z - z), wardAt: 0, dead: false, life: 0, ...o };
    if (elite) { e.affix = pick(Object.keys(AFFIX)); if (e.affix === 'swift') e.speed *= 1.5; if (e.affix === 'warded') { e.hp = e.max = hp * 1.4; } }
    this.foes.push(e); return e;
  }
  spawnBoss(id) {
    const d = BOSSES[id], a = rnd() * TAU, hp = [1900, 10500, 42000, 330000][d.final ? 3 : Math.max(0, this.bossN - 1)] * d.hp * this.hard;
    const e = { type: id, boss: d, id, x: this.x + Math.sin(a) * 13, z: this.z + Math.cos(a) * 10 - 2, hp, max: hp, r: d.r, scale: 1, speed: d.speed, dmg: d.dmg * (.6 + .4 * this.hard) * [.7, .85, 1, 1][d.final ? 3 : Math.max(0, this.bossN - 1)], xp: 0, flash: 0, slow: 0, slowAmt: 0, stun: 0, burn: 0, burnD: 0, bleed: 0, bleedD: 0, poison: 0, poisonD: 0, hex: 0, hexA: 0, weak: 0, weakA: 0, taunt: 0, hitAt: 0, ph: 0, walk: 0, kx: 0, kz: 0, ang: 0, wardAt: 0, dead: false, n: 0, actT: 2.2, wind: 0, rush: 0, rx: 0, rz: 0, spiral: 0, sa: 0, air: 0, breath: 0, rage: false, atk: 0, y: 0, life: 0 };
    e.ang = Math.atan2(this.x - e.x, this.z - e.z); this.foes.push(e); this.boss = e; this.near(e.x, e.z, 7, (f, dx, dz) => { const l = Math.hypot(dx, dz) || 1; f.kx += dx / l * 20; f.kz += dz / l * 20; });
    this.fx.sfx('boss'); this.on.log(d.name + ' has appeared.', 'boss'); this.on.boss(e);
  }
  mul(e) {
    let k = this.baseMul * (this.empowered ? 1.5 : 1); if (this.has('coin')) k *= 1 + Math.min(.4, this.silver / 2000); if (this.boneT > 0) k *= 1.5; if (this.has('oath')) k *= 1 + Math.min(.6, this.nearN * .03);
    if (this.has('fang') && e.hp > e.max * .8) k *= 1.45; if (this.has('tear') && (e.slow > 0 || e.stun > 0)) k *= 1.3; if (e.affix === 'warded' && e.life % 6 < 3) k *= .35;
    if (e.hex > 0) k *= 1 + e.hexA; if (this.cryT > 0) k *= 1 + this.cryP; if (this.rage) k *= 1 + this.rage * (1 - this.hp / this.maxhp); if (this.far && (e.x - this.x) ** 2 + (e.z - this.z) ** 2 > 36) k *= 1 + this.far; if (this.status && (e.burn > 0 || e.slow > 0 || e.stun > 0)) k *= 1 + this.status; if (e.stun > 0 && this.leg('giantsbane')) k *= 1.6; return k;
  }
  hurt(e, dmg, src, kx = 0, kz = 0, chain = true) {
    if (e.dead || e.air > 0) return; const crit = rnd() < this.crit; dmg *= this.mul(e) * (crit ? this.critMul : 1) * (.92 + rnd() * .16);
    e.hp -= dmg; e.flash = .11; if (!e.boss) { const k = (e.elite ? .22 : 1) * (this.has('gaunt') ? 2 : 1); e.kx += kx * k; e.kz += kz * k; }
    this.dealt[src] = (this.dealt[src] || 0) + dmg; if (e.boss) this.ult = Math.min(100, this.ult + .035 * this.zeal);
    this.fx.num(e.x, e.r * 2 + .7, e.z, Math.max(1, Math.round(dmg)), crit ? 1 : 0); this.fx.hit(e, crit);
    if (crit && this.leg('bloodpearl')) this.heal(.25); if (this.has('torch') && src !== 'burn') { e.burn = 2; e.burnD = Math.max(e.burnD, 6 * this.baseMul); }
    if (crit && chain && this.has('thread')) { const o = this.closest(e.x, e.z, 6, new Set([e])); if (o) { this.fx.bolt(e.x, e.z, o.x, o.z, 0xd8e4ff); this.hurt(o, 14, 'thread', 0, 0, false); } }
    if (this.has('ribbon') && !e.boss && !e.elite && e.hp < e.max * .14) e.hp = 0;
    if (e.hp <= 0) this.kill(e, kx, kz); else this.fx.sfx('hit');
  }
  petHit(e, dmg, src, kx = 0, kz = 0) { const o = this.empowered; this.empowered = this.useCharges && this.charges > 0; if (this.empowered && rnd() < .2 && !(this.has('quiver') && rnd() < .5)) this.charges--; this.hurt(e, dmg * this.pet, src, kx, kz); this.empowered = o; if (this.leg('gravebell') && rnd() < .14) { const { x, z } = e; this.delayed.push({ t: .05, f: () => this.blast(x, z, 2 * this.area, 34, 'gravebell', 0x7ff5d2) }); } }
  after(e) {
    const { x, z } = e, A = this.area; if (this.hero.id === 'summoner' && !e.boss) { this.graves.push({ type: e.type, x, z, t: this.t }); if (this.graves.length > 24) this.graves.shift(); }
    if (this.leechK) this.heal(this.leechK); if (e.hex > 0 && e.hexB) this.delayed.push({ t: .08, f: () => this.blast(x, z, 2.5 * A, e.hexB, 'hex', 0xc060ff) }); if (e.bleed > 0 && e.bleedB) this.delayed.push({ t: .08, f: () => this.blast(x, z, 2.3 * A, e.bleedD * 1.5, 'rend', 0xff4a3a) });
    if (e.poison > 0 && e.poisonB) { const seen = new Set([e]); for (let i = 0; i < 2; i++) { const o = this.closest(x, z, 5, seen); if (!o) break; seen.add(o); o.poison = 4; o.poisonD = Math.max(o.poisonD, e.poisonD); o.poisonB = 1; this.fx.bolt(x, z, o.x, o.z, 0x8ce03a); } }
    if (this.leg('redharvest') && ++this.harvest % 5 === 0) this.delayed.push({ t: .06, f: () => { this.fx.arc(this.x, this.z, this.ang, 4.6 * A, true, 0xff6a4a); this.near(this.x, this.z, 4.6 * A, q => this.hurt(q, 34, 'redharvest')); } });
    if (this.leg('splinter') && rnd() < .22) for (let i = 0; i < 3; i++) { const a = rnd() * TAU; this.shots.push({ k: 'arrow', src: 'splinter', x, z, y: 1.2, vx: Math.sin(a) * 24, vz: Math.cos(a) * 24, a, life: .5, dmg: 20, pierce: 1, hit: new Set([e]) }); }
    if (this.leg('hours') && rnd() < .04) { for (const s of this.skills) s.cd = Math.min(s.cd, .05); this.fx.ring(this.x, this.z, 3, 0x9fdcff, .4, 0); }
    if (this.kills >= this.lootAt && !e.boss) { this.lootN++; this.lootAt = this.kills + 34 + this.lootN * 14 + rnd() * 40; this.drop('gear', x, z, this.loot()); }
  }
  kill(e, kx = 0, kz = 0) {
    if (e.dead) return; e.dead = true; this.kills++; this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak); this.ult = Math.min(100, this.ult + (e.elite ? 5 : .11) * this.zeal); this.fx.die(e, kx, kz); this.after(e);
    if (this.has('leech') && ++this.leechN % 14 === 0) this.heal(3);
    if (e.boss) {
      this.boss = null; this.teles = []; this.eshots = []; this.shocks = []; this.on.boss(null); this.on.log(e.boss.name + ' is dead.', 'good'); this.on.deed('boss');
      for (let i = 0; i < 26; i++) this.drop('xp', e.x + (rnd() - .5) * 7, e.z + (rnd() - .5) * 7, 11); for (let i = 0; i < 10; i++) this.drop('silver', e.x + (rnd() - .5) * 6, e.z + (rnd() - .5) * 6, 6);
      if (e.boss.final) { this.finalDone = true; for (const f of this.foes) if (!f.dead) { f.dead = true; this.fx.die(f, 0, 0, true); } this.delayed.push({ t: 4.4, f: () => this.finish(true) }); } else { this.drop('relic', e.x, e.z, 1); this.drop('chest', e.x + 2, e.z, 2); this.drop('heal', e.x - 2, e.z, 50); }
      return;
    }
    if (e.owner && !e.owner.done && --e.owner.left <= 0) { e.owner.done = true; this.drop('relic', e.owner.x, e.owner.z + 1.6, 1); this.on.log('The altar falls silent.', 'good'); }
    this.drop('xp', e.x, e.z, e.xp * (e.elite ? 12 : 1));
    if (e.elite) {
      this.eliteN++; this.drop(this.eliteN % 3 === 0 ? 'relic' : 'chest', e.x + .8, e.z, 1); this.drop('silver', e.x - .8, e.z, 12);
      if (e.affix === 'volatile') { this.tele(e.x, e.z, 4, .9, e.dmg * 1.2); } if (e.affix === 'frost') for (let i = 0; i < 14; i++) this.eshot(e.x, e.z, i * TAU / 14, 6, e.dmg * .5); if (e.affix === 'split') for (let i = 0; i < 6; i++) this.spawn(e.type, e.x + Math.sin(i) * 1.6, e.z + Math.cos(i) * 1.6);
    }
    if (e.type === 'pyre' && e.fuse <= 0 && rnd() < .5) this.blast(e.x, e.z, 2.3, 24, 'ember', 0xff7a33);
    if (this.has('ember') && rnd() < .12) this.delayed.push({ t: .12, f: () => this.blast(e.x, e.z, 2.4 * this.area, 26, 'ember', 0xff6a2a) });
    const L = 1 + this.luck * .5, q = rnd() / L; if (q < .035) this.drop('silver', e.x + .4, e.z, 1 + (this.t / 200 | 0)); else if (q < .049) this.drop('charge', e.x + .4, e.z, 15); else if (q < .0575) this.drop('heal', e.x + .4, e.z, 20); else if (q < .06) this.drop('magnet', e.x + .4, e.z, 1);
  }
  drop(k, x, z, v) { if (k === 'xp' && this.items.length > 400) { const o = this.items.find(i => i.k === 'xp' && !i.pull); if (o) { o.v += v; return; } } this.items.push({ k, x, z, v, pull: false, sp: 0, ph: rnd() * 6, age: 0, hop: k === 'xp' ? .35 : .6 }); }
  damage(n, src) {
    if (this.inv > 0 || this.hurtCd > 0 || this.over || this.finalDone) return; if (this.has('stone') && this.stoneCd <= 0) { this.stoneCd = 11; this.hurtCd = .5; this.fx.ring(this.x, this.z, 2.4, 0xbfd0c4, .4, 0); this.fx.sfx('anvil'); this.fx.num(this.x, 2.8, this.z, 'Blocked', 3); return; }
    if (this.dodge && rnd() < this.dodge) { this.hurtCd = .3; this.fx.num(this.x, 2.8, this.z, 'Dodged', 3); this.fx.sfx('dash'); return; }
    n *= this.guard * (src?.weak > 0 ? 1 - src.weakA : 1); this.barT = 0; if (this.bar > 0) { const q = Math.min(this.bar, n); this.bar -= q; n -= q; if (n <= 0) { this.hurtCd = .16; this.fx.num(this.x, 2.8, this.z, Math.round(q), 3); this.fx.sfx('anvil'); return; } } this.hp -= n; this.streak = 0; this.hurtCd = .16; this.hitFlash = 1; if (src?.affix === 'leech') src.hp = Math.min(src.max, src.hp + src.max * .12);
    this.fx.sfx('hurt'); this.fx.shake(Math.min(.6, n / 40)); this.fx.num(this.x, 2.8, this.z, Math.round(n), 2);
    if (this.has('crack') && this.crackCd <= 0) { this.crackCd = 5; this.blast(this.x, this.z, 5 * this.area, 40, 'crack', 0xffd98a, 0); }
    if (src && !src.boss && !src.dead && this.leg('thorns')) this.hurt(src, 60, 'thorns', (src.x - this.x) * 14, (src.z - this.z) * 14);
    if (this.hp <= 0 && this.leg('martyr') && this.martyrCd <= 0) { this.martyrCd = 60; this.hp = Math.max(1, this.maxhp * .2); this.inv = 2; this.fx.levelUp(this.x, this.z, 0xffe0a0); this.fx.sfx('good'); this.on.log('The Imperial Crusader Armor holds. You live.', 'good'); return; }
    if (this.hp <= 0) { const q = this.has('quill') && !this.quilled; if (this.revive || q) { if (q) this.quilled = true; else this.revive--; this.hp = this.maxhp * .6; this.inv = 3; this.blast(this.x, this.z, 9, 160, 'quill', 0xffb040); this.fx.sfx('good'); this.on.log('Resurrected. On your feet!', 'good'); this.near(this.x, this.z, 9, (e, dx, dz) => { const d = Math.hypot(dx, dz) || 1; e.kx += dx / d * 18; e.kz += dz / d * 18; }); } else { this.hp = 0; this.finish(false); } }
  }
  finish(won) { if (this.over) return; this.over = true; this.won = won; this.on.end(won); }

  dash() {
    if (this.dashCd > 0 || this.over || this.ulting?.id === 'warrior') return; const id = this.hero.id, a = this.moving ? Math.atan2(this.mx, this.mz) : this.ang; this.dashX = Math.sin(a); this.dashZ = Math.cos(a); this.ang = a; const twice = this.leg('twinmoon') && !this.second; this.second = twice;
    this.dashT = id === 'archer' ? .3 : .22; this.dashMax = this.dashCd = twice ? .35 : id === 'archer' ? 2.6 : 4.2; this.inv = Math.max(this.inv, this.dashT + .15); this.dashHit = new Set(); if (this.has('bone')) this.boneT = 2.2; this.fx.sfx('dash'); this.fx.dash(id);
    if (this.leg('ashen')) for (let i = 0; i < 4; i++) this.patches.push({ k: 'fire', x: this.x + this.dashX * i * 1.6, z: this.z + this.dashZ * i * 1.6, r: 1.4, life: 2.6, max: 2.6, dmg: 12, tick: .1, src: 'ashen' });
    if (id === 'mage') { this.blast(this.x, this.z, 3.6, 48, 'dash', 0x8a7aff); this.x += this.dashX * 6.5; this.z += this.dashZ * 6.5; this.dashT = .02; this.fx.puff(this.x, this.z); }
  }
  ultimate() { if (this.ult < 100 || this.ulting || this.over || this.finalDone) return; this.ult = 0; const id = this.hero.id, T = { warrior: 3.3, archer: 3.4, mage: 3.2, summoner: 3 }[id] * (this.leg('echo') ? 1.5 : 1); this.ulting = { id, t: T, tick: 0, n: 0, ang: this.ang }; this.inv = Math.max(this.inv, id === 'warrior' ? T : .8); if (this.leg('stillwater')) this.heal(this.maxhp * .3); this.fx.sfx('ult'); this.fx.ult(id); this.on.ult(this.hero); }
  stepUlt(dt) {
    const u = this.ulting; if (!u) return; u.t -= dt; u.tick -= dt; const lv = 1 + this.lvl * .045;
    if (u.tick <= 0) { u.n++;
      if (u.id === 'warrior') { u.tick = .5; const r = 6.5 + u.n * .7; this.fx.slam(this.x, this.z, r, 0xffb060); this.near(this.x, this.z, r, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; this.hurt(e, 62 * lv, 'ult', dx / l * 13, dz / l * 13); }); }
      if (u.id === 'archer') { u.tick = .045; const e = this.some(17); if (e) { const x = e.x + (rnd() - .5), z = e.z + (rnd() - .5); this.fx.feather(x, z); this.delayed.push({ t: .22, f: () => this.near(x, z, 1.5, q => this.hurt(q, 34 * lv, 'ult')) }); } }
      if (u.id === 'mage') { u.tick = .15; if (u.t > .5) { const e = this.some(15), a = rnd() * TAU, x = e ? e.x : this.x + Math.sin(a) * 8, z = e ? e.z : this.z + Math.cos(a) * 8; this.star(x, z, 3, 55 * lv, 'ult', .5); } else if (!u.end) { u.end = 1; this.blast(this.x, this.z, 12, 210 * lv, 'ult', 0xff6a22, .9); this.fx.stop(.09); } }
      if (u.id === 'summoner') { u.tick = .12; for (let i = 0; i < 2; i++) this.shots.push({ k: 'hunt', src: 'ult', x: this.x - Math.sin(u.ang) * 17 + Math.cos(u.ang) * (rnd() - .5) * 25, z: this.z - Math.cos(u.ang) * 17 - Math.sin(u.ang) * (rnd() - .5) * 25, vx: Math.sin(u.ang) * 24, vz: Math.cos(u.ang) * 24, a: u.ang, life: 1.7, dmg: 46 * lv, pierce: 999, hit: new Set(), ph: rnd() * 6 }); }
    }
    if (u.t <= 0) this.ulting = null;
  }
  blast(x, z, r, dmg, src, color, big = 0) { this.fx.blast(x, z, r, color, big); this.near(x, z, r, (e, dx, dz) => { const d = Math.hypot(dx, dz) || 1; this.hurt(e, dmg, src, dx / d * 6, dz / d * 6); }); for (const p of this.items) if (p.k === 'urn' && Math.hypot(p.x - x, p.z - z) < r + .4) p.broken = true; }
  star(x, z, r, dmg, src, t) { const emp = this.empowered; this.fx.fall(x, z, t, r); this.delayed.push({ t, f: () => { const o = this.empowered; this.empowered = emp; this.blast(x, z, r, dmg, src, 0xff8a33, .6); this.fx.shake(.2); this.empowered = o; } }); }

  cast(s) {
    const def = SKILLS[s.id], st = def.st(s.r), A = this.area, evo = s.evo, fx = this.fx, B = 1 + s.bonus, D = (st.dmg || 0) * B * (1 + (this.sk[s.id] || 0)), G = D / ((st.dmg || 1) * B); const tgt = this.closest(this.x, this.z, 15); if (!tgt) return false; if (s.id === 'raise' && !this.graves.length) return false; this.aim = Math.atan2(tgt.x - this.x, tgt.z - this.z);
    switch (s.id) {
      case 'cleave': { const r = st.r * A * (evo ? 1.25 : 1); if (Math.hypot(tgt.x - this.x, tgt.z - this.z) > r + tgt.r + .4) return false; fx.arc(this.x, this.z, this.aim, r, evo, this.empowered ? 0xffe28a : def.color); fx.sfx('swing'); let c = 0; this.near(this.x, this.z, r, (e, dx, dz) => { const d = Math.abs(wrapA(Math.atan2(dx, dz) - this.aim)); if (evo || d < 1.3) { const l = Math.hypot(dx, dz) || 1; c++; this.hurt(e, D * (evo ? 1.5 : 1), s.id, dx / l * 6, dz / l * 6); } }); if (evo) this.heal(Math.min(4, c * .25)); if (c > 5) fx.stop(.025); break; }
      case 'volley': { const n = st.n * (evo ? 2 : 1); for (let i = 0; i < n; i++) { const a = this.aim + (i - (n - 1) / 2) * (evo ? .12 : .15); this.shots.push({ k: 'arrow', src: 'volley', x: this.x, z: this.z, y: 1.35, vx: Math.sin(a) * 25, vz: Math.cos(a) * 25, a, life: .8, dmg: D, pierce: evo ? 99 : st.pierce, hit: new Set(), emp: this.empowered }); } fx.sfx('arrow'); break; }
      case 'cinder': for (let i = 0; i < st.n; i++) { const e = i ? this.some(14) || tgt : tgt, a = this.aim + (i - (st.n - 1) / 2) * .7; this.shots.push({ k: 'orb', x: this.x, z: this.z, y: 1.5, vx: Math.sin(a) * 11, vz: Math.cos(a) * 11, a, life: 2.4, dmg: D, br: st.r * A, tgt: e, evo, emp: this.empowered }); } fx.sfx('fire'); break;
      case 'frost': { const r = st.r * A; fx.frost(this.x, this.z, r); fx.sfx('frost'); this.near(this.x, this.z, r, (e, dx, dz) => { this.hurt(e, D * (evo ? 1.6 : 1), s.id); e.slow = 2.4; e.slowAmt = e.boss ? .15 : st.slow / 100; if (evo && !e.boss) e.stun = e.elite ? .5 : 1.5; }); break; }
      case 'storm': { const seen = new Set(); for (let b = 0; b < (evo ? 3 : 1); b++) { let px = this.x, pz = this.z, e = b ? this.some(13) : tgt; for (let j = 0; j <= st.jumps && e; j++) { fx.bolt(px, pz, e.x, e.z, def.color); seen.add(e); this.hurt(e, D, s.id); px = e.x; pz = e.z; e = this.closest(px, pz, 6 * A, seen); } } fx.sfx('zap'); break; }
      case 'meteor': for (let i = 0; i < st.n * (evo ? 2 : 1); i++) { const e = this.some(13) || tgt; this.star(e.x + (rnd() - .5) * 2, e.z + (rnd() - .5) * 2, st.r * A * (evo ? 1.3 : 1), D, s.id, .55 + i * .13); } break;
      case 'whirl': if (Math.hypot(tgt.x - this.x, tgt.z - this.z) > st.r * A + 2) return false; this.whirl = { t: st.dur * (evo ? 1.9 : 1), tick: 0, dmg: D, r: st.r * A, evo, emp: this.empowered }; fx.sfx('axe'); break;
      case 'slam': { const L = st.len * A, w = 1.15 * A; for (let i = 0; i < (evo ? 3 : 1); i++) { const a = this.aim + [0, -.55, .55][i], seen = new Set(), ox = this.x, oz = this.z, emp = this.empowered, N = Math.ceil(L / 1.6); for (let j = 1; j <= N; j++) this.delayed.push({ t: j * .035, f: () => { const x = ox + Math.sin(a) * j * 1.6, z = oz + Math.cos(a) * j * 1.6, o = this.empowered; this.empowered = emp; fx.fissure(x, z, w, j); this.near(x, z, w, e => { if (seen.has(e)) return; seen.add(e); if (!e.boss) e.stun = Math.max(e.stun, st.stun * (evo ? 1.6 : 1)); this.hurt(e, D, s.id, Math.sin(a) * 3, Math.cos(a) * 3); }); this.empowered = o; } }); } fx.sfx('boom'); fx.shake(.22); break; }
      case 'rend': { const l = []; this.near(this.x, this.z, 4.2 * A, (e, dx, dz) => l.push([e, dx * dx + dz * dz])); if (!l.length) return false; l.sort((a, b) => a[1] - b[1]); for (const [e] of l.slice(0, st.n)) { fx.slash(e.x, e.z, def.color); e.bleed = 4; e.bleedD = Math.max(e.bleedD, st.bleed * B * G); if (evo) e.bleedB = 1; this.hurt(e, D, s.id); } fx.sfx('swing'); break; }
      case 'bash': { const r = st.r * A * (evo ? 1.1 : 1); if (Math.hypot(tgt.x - this.x, tgt.z - this.z) > r + tgt.r + .3) return false; fx.bash(this.x, this.z, this.aim, r, evo, def.color); this.near(this.x, this.z, r, (e, dx, dz) => { if (evo || Math.abs(wrapA(Math.atan2(dx, dz) - this.aim)) < 1.05) { const l = Math.hypot(dx, dz) || 1; if (!e.boss) e.stun = Math.max(e.stun, st.stun); this.hurt(e, D * (evo ? 1.35 : 1), s.id, dx / l * 15, dz / l * 15); } }); for (const b of this.eshots) if ((b.x - this.x) ** 2 + (b.z - this.z) ** 2 < r * r) b.life = 0; if (evo) this.bar = Math.min(this.barMax + 25, this.bar + 25); break; }
      case 'warcry': { const r = st.r * A; if (Math.hypot(tgt.x - this.x, tgt.z - this.z) > r) return false; this.cryT = st.dur; this.cryP = st.power * B / 100; fx.roar(this.x, this.z, r, def.color); this.near(this.x, this.z, r, (e, dx, dz) => { const l = Math.hypot(dx, dz) || 1; this.hurt(e, D * (evo ? 3 : 1), s.id, dx / l * 13, dz / l * 13); }); if (evo) this.heal(this.maxhp * .08); break; }
      case 'pierce': for (let i = 0; i < (evo ? 3 : 1); i++) { const a = this.aim + (evo ? (i - 1) * .22 : 0); this.shots.push({ k: 'spear', src: s.id, x: this.x, z: this.z, y: 1.35, vx: Math.sin(a) * 32, vz: Math.cos(a) * 32, a, life: .8, dmg: D, pierce: 999, evo, hit: new Set(), emp: this.empowered }); } fx.sfx('arrow'); fx.sfx('swing'); break;
      case 'rain': { const e = this.crowd(13, st.r * A) || tgt; this.patches.push({ k: 'rain', x: e.x, z: e.z, r: st.r * A * (evo ? 1.45 : 1), life: st.dur * (evo ? 1.6 : 1), max: st.dur * (evo ? 1.6 : 1), dmg: D, tick: .25, evo, src: s.id, emp: this.empowered, ph: 0 }); fx.sfx('arrow'); break; }
      case 'trap': { const n = st.n * (evo ? 2 : 1); for (let i = 0; i < n; i++) { const a = this.ang + Math.PI + (rnd() - .5) * 2.6 + i, d = 1.4 + rnd() * 2.4; this.traps.push({ x: this.x + Math.sin(a) * d, z: this.z + Math.cos(a) * d, r: st.r * A, dmg: D, uses: evo ? 2 : 1, arm: .4, life: 16, a: rnd() * 6, emp: this.empowered }); } while (this.traps.length > 16) this.traps.shift(); fx.sfx('ui'); break; }
      case 'venom': { const e = this.crowd(13, st.r * A) || tgt, a = this.aim = Math.atan2(e.x - this.x, e.z - this.z); this.shots.push({ k: 'venom', src: s.id, x: this.x, z: this.z, y: 1.35, vx: Math.sin(a) * 23, vz: Math.cos(a) * 23, a, life: 1, dmg: D, poison: st.poison * B * G, br: st.r * A, evo, hit: new Set(), emp: this.empowered }); fx.sfx('arrow'); break; }
      case 'ricochet': this.shots.push({ k: 'disc', src: s.id, x: this.x, z: this.z, y: 1.1, vx: Math.sin(this.aim) * 21, vz: Math.cos(this.aim) * 21, a: this.aim, life: 3.4, tgt, jumps: st.jumps, dmg: D, evo, hit: new Set(), emp: this.empowered }); fx.sfx('axe'); break;
      case 'raise': { const n = (st.n + (this.leg('crook') ? 1 : 0)) * (evo ? 2 : 1), life = st.dur; this.graves.sort((a, b) => b.t - a.t); for (const g of this.graves.splice(0, n)) { const d = Math.hypot(g.x - this.x, g.z - this.z), q = d > 14 ? 5 / d : 1; this.risen.push({ type: g.type, x: this.x + (g.x - this.x) * q, z: this.z + (g.z - this.z) * q, a: rnd() * 6, life, max: life, cd: .4, dmg: D, evo, atk: 0, walk: rnd() * 6, spd: 0, tgt: null }); fx.rise(this.risen.at(-1).x, this.risen.at(-1).z); } while (this.risen.length > 24) this.risen.shift(); fx.sfx('root'); break; }
      case 'hex': { const r = st.r * A * Math.sqrt(this.hexlen), e = this.crowd(13, r) || tgt; fx.hex(e.x, e.z, r, def.color); this.near(e.x, e.z, r, q => { q.hex = st.dur * this.hexlen; q.hexA = Math.max(q.hex > 0 ? q.hexA : 0, st.amp * B / 100 * (q.boss ? .6 : 1)); q.hexB = evo ? 30 + this.lvl * 2 : 0; }); break; }
      case 'enfeeble': { const r = st.r * A * Math.sqrt(this.hexlen); if (Math.hypot(tgt.x - this.x, tgt.z - this.z) > r) return false; fx.hex(this.x, this.z, r, def.color); let c = 0; this.near(this.x, this.z, r, e => { c++; e.weak = st.dur * this.hexlen; e.weakA = Math.min(.75, st.weak * B / 100) * (e.boss ? .5 : 1); e.slow = e.weak; e.slowAmt = e.boss ? .15 : Math.max(e.slowAmt, st.slow / 100); }); if (evo) { const h = Math.min(12, c); this.heal(h); fx.num(this.x, 2.8, this.z, '+' + h, 4); } break; }
      case 'lance': for (let i = 0; i < (evo ? 4 : 1); i++) { const a = this.aim + i * Math.PI / 2, L = st.len * A, sx = Math.sin(a), sz = Math.cos(a), w = .8 * A; fx.beam(this.x, this.z, a, L, w, def.color); this.near(this.x + sx * L / 2, this.z + sz * L / 2, L / 2 + 1, e => { const dx = e.x - this.x, dz = e.z - this.z, f = dx * sx + dz * sz, o = Math.abs(dx * sz - dz * sx); if (f > -.5 && f < L && o < w + e.r) this.hurt(e, D, s.id, sx * 3, sz * 3); }); } fx.sfx('beam'); break;
    }
    if (this.leg('stareater') && rnd() < .22) { const e = this.some(13) || tgt; this.star(e.x, e.z, 2.2 * A, 55, 'stareater', .5); } if (this.leg('wintertooth') && ++this.casts % 5 === 0) { fx.frost(this.x, this.z, 5 * A); this.near(this.x, this.z, 5 * A, e => { this.hurt(e, 26, 'wintertooth'); if (!e.boss) e.stun = Math.max(e.stun, .8); }); }
    fx.cast(s.id, this.aim); s.max = (st.cd || 1) * this.cdMul; s.cd = s.max; return true;
  }

  step(dt, mx, mz) {
    if (this.over) return; this.t += dt; const fx = this.fx, l = Math.hypot(mx, mz); this.moving = l > .12; if (l > 1) { mx /= l; mz /= l; } this.mx = mx; this.mz = mz; const k = 1 - Math.exp(-dt * 16); this.vx += (mx - this.vx) * k; this.vz += (mz - this.vz) * k;
    if (this.dashT > 0) {
      this.dashT -= dt; this.x += this.dashX * 25 * dt; this.z += this.dashZ * 25 * dt; const id = this.hero.id;
      if (id === 'warrior') this.near(this.x, this.z, 1.8, e => { if (!this.dashHit.has(e)) { this.dashHit.add(e); this.hurt(e, 36, 'dash', this.dashX * 15, this.dashZ * 15); } });
      if (this.dashT <= 0 && id === 'summoner') { fx.ring(this.x, this.z, 5, 0x7ff5d2, .5, 0); this.near(this.x, this.z, 5, e => { e.slow = 2.5; e.slowAmt = e.boss ? .15 : .55; }); for (const l of [this.hounds, this.golems, this.risen]) for (const q of l) { const a = rnd() * TAU; q.x = this.x + Math.sin(a) * 2; q.z = this.z + Math.cos(a) * 2; q.tgt = null; } }
    } else { const v = this.speed * (this.webT > 0 ? .5 : 1); this.x += this.vx * v * dt; this.z += this.vz * v * dt; if (this.moving) this.ang = Math.atan2(mx, mz); }
    const B = this.boss; if (B && !(B.air > 0) && this.dashT <= 0) { const dx = this.x - B.x, dz = this.z - B.z, d = Math.hypot(dx, dz) || .01, q = B.r * .9 + .3; if (d < q) { this.x = B.x + dx / d * q; this.z = B.z + dz / d * q; } }
    for (const s of this.solids) { const dx = this.x - s.x, dz = this.z - s.z, q = s.r + .35, d = dx * dx + dz * dz; if (d < q * q && d > 0) { const m = Math.sqrt(d); this.x = s.x + dx / m * q; this.z = s.z + dz / m * q; } }
    for (const c of ['dashCd', 'inv', 'hurtCd', 'boneT', 'crackCd', 'stoneCd', 'webT', 'cryT', 'martyrCd']) this[c] = Math.max(0, this[c] - dt); this.hitFlash = Math.max(0, this.hitFlash - dt * 3); if (this.regen) this.heal(this.regen * dt); this.barT += dt; if (this.barT > 5 && this.bar < this.barMax) this.bar = Math.min(this.barMax, this.bar + this.barMax * dt * .6); if (!this.ulting) this.ult = Math.min(100, this.ult + .95 * dt * this.zeal);
    if (this.boons.length) { for (const b of this.boons) b.t -= dt; const n = this.boons.length; this.boons = this.boons.filter(b => b.t > 0); if (n !== this.boons.length) this.recalc(); }
    this.grid.clear(); this.nearN = 0; for (const e of this.foes) { const q = key(e.x, e.z), c = this.grid.get(q); if (c) c.push(e); else this.grid.set(q, [e]); if ((e.x - this.x) ** 2 + (e.z - this.z) ** 2 < 36) this.nearN++; }
    if (this.has('jar') && (this.jarCd -= dt) <= 0) { this.jarCd = 2.5; for (let i = 0; i < 3; i++) { const e = this.some(13); if (e) { fx.bolt(e.x, e.z, e.x, e.z, 0xd8e4ff, true); this.hurt(e, 26, 'jar'); } } }
    this.director(dt); this.moveFoes(dt); this.stepUlt(dt); this.castAll(dt); this.moveShots(dt); this.moveItems(dt); this.stepPois(dt);
    for (const p of this.patches) {
      p.life -= dt; p.tick -= dt; if (p.tick > 0) continue; const o = this.empowered; this.empowered = p.emp;
      if (p.k === 'rain') { p.tick = .2; if (p.evo) { const e = this.closest(p.x, p.z, 9); if (e) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1, v = Math.min(d, .9); p.x += dx / d * v; p.z += dz / d * v; } } this.near(p.x, p.z, p.r, e => this.hurt(e, p.dmg, p.src)); }
      else if (p.k === 'gas') { p.tick = .4; this.near(p.x, p.z, p.r, e => { e.poison = 4; e.poisonD = Math.max(e.poisonD, p.dmg); if (p.evo) e.poisonB = 1; }); }
      else if (p.k === 'web') { p.tick = .1; if (Math.hypot(this.x - p.x, this.z - p.z) < p.r && this.dashT <= 0) this.webT = .2; }
      else { p.tick = .4; this.near(p.x, p.z, p.r, e => { this.hurt(e, p.dmg, p.src); e.burn = 1.5; e.burnD = Math.max(e.burnD, p.dmg * .5); }); }
      this.empowered = o;
    }
    for (const q of this.teles) { q.t -= dt; if (q.t > 0) continue; const dx = this.x - q.x, dz = this.z - q.z, d = Math.hypot(dx, dz); let hit = false; if (q.k === 'line') { const f = dx * Math.sin(q.a) + dz * Math.cos(q.a), o = Math.abs(dx * Math.cos(q.a) - dz * Math.sin(q.a)); hit = f > 0 && f < q.r && o < q.w; } else if (q.k === 'cone') hit = d < q.r && Math.abs(wrapA(Math.atan2(dx, dz) - q.a)) < q.h; else hit = d < q.r + .2; if (q.dmg) { fx.strike(q); if (hit) this.damage(q.dmg); if (q.foes) this.near(q.x, q.z, q.r, e => this.hurt(e, 60, 'ember')); } }
    for (const s of this.shocks) { s.r += s.v * dt; const d = Math.hypot(this.x - s.x, this.z - s.z); if (!s.hit && Math.abs(d - s.r) < .55) { const a = Math.atan2(this.x - s.x, this.z - s.z); if (!s.gaps.some(g => Math.abs(wrapA(a - g)) < s.gw)) { s.hit = true; this.damage(s.dmg); } } }
    for (const d of this.delayed) { d.t -= dt; if (d.t <= 0) d.f(); }
    this.patches = this.patches.filter(p => p.life > 0); this.teles = this.teles.filter(q => q.t > 0); this.shocks = this.shocks.filter(s => s.r < s.max); this.delayed = this.delayed.filter(d => d.t > 0); this.foes = this.foes.filter(e => !e.dead);
    if (this.pending && !this.over && !this.finalDone) { this.pending--; this.on.level(); }
  }

  director(dt) {
    if (this.finalDone) return; const t = this.t, z = this.zone;
    if (this.bossN < 3 && t > 120 * (this.bossN + 1) && !this.boss) this.spawnBoss(z.bosses[this.bossN++]); else if (this.bossN === 3 && t > FINAL_AT && !this.boss) { this.bossN++; this.spawnBoss(pick(z.finals)); }
    if (t > this.eliteAt) { this.eliteAt += (t > 300 ? 36 : 52) / (1 + this.vigil * .15); const e = this.spawn(this.pickType(), undefined, undefined, true); this.on.log(`${AFFIX[e.affix].name} ${z.cast[e.type][0]} approaches.`, 'boss'); }
    const EV = [[72, 'swarm'], [165, 'ring'], [215, 'swarm'], [285, 'march'], [345, 'ring'], [420, 'swarm'], [465, 'march']]; if (this.eventN < EV.length && t > EV[this.eventN][0]) this.surge(EV[this.eventN++][1]);
    const wave = 1 + .35 * Math.sin(t / 9), want = Math.min(MAX_FOES - 40, (14 + t * .5) * wave * (1 + this.vigil * .06)) * (this.boss ? .55 : 1); this.spawnAcc += dt * Math.min(5 + t * .042, Math.max(2, (want - this.foes.length) * .55));
    while (this.spawnAcc > 1) { this.spawnAcc--; if (this.foes.length >= want) continue; const type = this.pickType(); if (rnd() < .05 && t > 40 && type !== 'drummer') { const a = rnd() * TAU, x = this.x + Math.sin(a) * 27, zz = this.z + Math.cos(a) * 27; for (let i = 0; i < 7; i++) this.spawn(type, x + (rnd() - .5) * 5, zz + (rnd() - .5) * 5); } else this.spawn(type); }
    this.urnAt -= dt; if (this.urnAt < 0) { this.urnAt = 9; const a = rnd() * TAU, x = this.x + Math.sin(a) * 26, zz = this.z + Math.cos(a) * 26; for (let i = 0; i < 1 + (rnd() * 3 | 0); i++) this.items.push({ k: 'urn', x: x + (rnd() - .5) * 3, z: zz + (rnd() - .5) * 3, ph: rnd() * 6, age: 9, hop: 0 }); }
    if (t > this.poiAt) { this.poiAt += 40; const live = this.pois.filter(p => !p.done); if (live.length < 3 && !this.boss) { const k = ['font', 'trial', 'merchant', 'altar', 'trial', 'font', 'altar', 'merchant'][this.poiN++ % 8], a = rnd() * TAU, d = 20 + rnd() * 9; this.pois.push({ k, x: this.x + Math.sin(a) * d, z: this.z + Math.cos(a) * d, r: k === 'trial' ? 5.6 : 2.6, p: 0, done: false, open: false, age: 0 }); this.on.poi(k); } }
  }
  surge(k) {
    if (this.boss) return; const a = rnd() * TAU;
    if (k === 'swarm') { this.on.banner(this.zone.calls.swarm); for (let i = 0; i < 46; i++) this.spawn('bat', this.x + Math.sin(a) * (24 + rnd() * 9) + (rnd() - .5) * 13, this.z + Math.cos(a) * (24 + rnd() * 9) + (rnd() - .5) * 13); }
    if (k === 'ring') { this.on.banner(this.zone.calls.ring); for (let i = 0; i < 28; i++) this.spawn('footman', this.x + Math.sin(i / 28 * TAU) * 18, this.z + Math.cos(i / 28 * TAU) * 18, false, { speed: 1.9 }); }
    if (k === 'march') { this.on.banner(this.zone.calls.march); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) this.spawn(r === 1 && i === 4 ? 'drummer' : r === 0 ? 'knight' : 'footman', this.x + Math.sin(a) * (23 + r * 2) + Math.cos(a) * (i - 4) * 2, this.z + Math.cos(a) * (23 + r * 2) - Math.sin(a) * (i - 4) * 2); }
  }
  pickType() { const F = this.zone.foes, open = Math.min(F.length, 1 + Math.floor(this.t / 34)), a = Math.floor(rnd() * open), b = Math.floor(rnd() * open); let k = F[this.t > 240 ? Math.max(a, b) : a]; if (k === 'drummer' && rnd() < .7) k = F[0]; if (this.t < 45 && k === 'husk') k = F[0]; return k; }

  stepPois(dt) {
    for (const p of this.pois) {
      p.age += dt; const d = Math.hypot(this.x - p.x, this.z - p.z), inn = d < p.r; if (p.done) { p.fade = (p.fade || 0) + dt; continue; } if (d > 95) { p.done = true; continue; }
      if (p.k === 'trial') { if (inn) { if (!p.p) this.on.log('The trial begins. Stay inside the circle.', 'good'); p.p += dt / 11; p.sp = (p.sp || 0) - dt; if (p.sp < 0) { p.sp = .5; const a = rnd() * TAU; this.spawn(this.pickType(), p.x + Math.sin(a) * 14, p.z + Math.cos(a) * 14); } } else p.p = Math.max(0, p.p - dt * .08); if (p.p >= 1) { p.done = true; this.fx.sfx('good'); this.fx.ring(p.x, p.z, 7, 0xffc94d, .9, 3); this.on.deed('trial'); this.drop('relic', p.x, p.z, 1); } }
      else if (p.k === 'merchant') { p.p = inn ? Math.min(1, p.p + dt * 1.8) : Math.max(0, p.p - dt); if (p.p >= 1 && !p.open) { p.open = true; p.stock = p.stock || [...this.relicChoices(2).map(id => ({ id, cost: 45 + RELICS[id].r * 30, sold: false })), ...[1, 1].map(m => { const item = this.loot(m); return { item, cost: 25 + item.g * 12 + item.q * 25, sold: false }; })]; this.on.shop(p); } if (!inn) p.open = false; }
      else { p.p = inn ? p.p + dt * 1.2 : Math.max(0, p.p - dt); if (p.p >= 1) {
        if (p.k === 'font') { p.done = true; const b = pick([['fury', 'Might: +35% damage'], ['fleet', 'Wind Walk: faster feet and skills'], ['aegis', 'Shield: half damage taken'], ['fortune', 'Blessing of Einhasad: double experience']]); this.boons = this.boons.filter(q => q.id !== b[0]); this.boons.push({ id: b[0], t: 40 }); this.heal(25); this.recalc(); this.fx.sfx('good'); this.fx.levelUp(this.x, this.z, 0x6ff0ff); this.on.log(b[1] + ' for 40 seconds.', 'good'); }
        else { p.done = false; p.k2 = 1; p.k = 'altar2'; p.left = 3; this.hp = Math.max(1, this.hp * .85); this.fx.sfx('boss'); this.fx.ring(p.x, p.z, 8, 0xff3a4a, .8, 1); this.fx.shake(.5); this.on.log('Blood for Shilen. The keepers of the altar wake.', 'boss'); for (let i = 0; i < 3; i++) this.spawn(this.pickType(), p.x + Math.sin(i * 2.1) * 8, p.z + Math.cos(i * 2.1) * 8, true, { owner: p }); } } }
      if (p.k === 'altar2') { p.p = 0; if (p.done) p.fade = 0; }
    }
    this.pois = this.pois.filter(p => !(p.fade > 1.5));
  }

  moveFoes(dt) {
    const px = this.x, pz = this.z;
    for (const e of this.foes) {
      if (e.dead) continue; const dx = px - e.x, dz = pz - e.z, d = Math.hypot(dx, dz) || .01; e.life += dt; e.flash -= dt; e.hitAt -= dt; e.wardAt -= dt; e.slow -= dt; e.stun -= dt; e.hyped -= dt; e.atk = Math.max(0, e.atk - dt * 3.2);
      e.hex -= dt; e.weak -= dt; e.taunt -= dt; for (const [t, d2, k, src] of DOTS) if (e[t] > 0) { e[t] -= dt; e[k] = (e[k] || 0) - dt; if (e[k] <= 0) { e[k] = .5; const o = this.empowered; this.empowered = false; this.hurt(e, e[d2] * (t === 'burn' ? .5 / this.baseMul : .5), src, 0, 0, false); this.empowered = o; if (e.dead) break; } } if (e.dead) continue;
      let sp = e.speed * (e.slow > 0 ? 1 - e.slowAmt : 1) * (e.hyped > 0 ? 1.45 : 1); if (e.stun > 0) sp = 0; let vx = dx / d * sp, vz = dz / d * sp;
      if (e.boss) [vx, vz] = this.bossAct(e, dt, dx, dz, d, vx, vz); else if (d > 38) { const a = Math.atan2(this.mx, this.mz) + (rnd() - .5) * 2.4; e.x = px + Math.sin(a) * 26; e.z = pz + Math.cos(a) * 26; continue; } else if (e.stun <= 0) [vx, vz] = this.brain(e, dt, dx, dz, d, vx, vz); if (e.dead) continue; if (e.taunt > 0 && !e.boss && e.rush <= 0 && e.tg) { const gx = e.tg.x - e.x, gz = e.tg.z - e.z, gd = Math.hypot(gx, gz) || 1, q = gd > e.r + 1 ? sp / gd : 0; vx = gx * q; vz = gz * q; }
      if (!e.boss) { const c = this.grid.get(key(e.x, e.z)); if (c) for (let i = 0, n = 0; i < c.length && n < 7; i++) { const o = c[i]; if (o === e || o.dead) continue; n++; const ox = e.x - o.x, oz = e.z - o.z, m = e.r + o.r, q = ox * ox + oz * oz; if (q < m * m && q > .0001) { const s = Math.sqrt(q), f = (m - s) * 5 / s; vx += ox * f; vz += oz * f; } } }
      e.x += (vx + e.kx) * dt; e.z += (vz + e.kz) * dt; const k = Math.exp(-7 * dt); e.kx *= k; e.kz *= k; e.spd = Math.hypot(vx, vz); e.walk += e.spd * dt * (e.boss ? 1.5 : 3.1) / (e.scale || 1);
      if (sp > 0 && e.rush <= 0 && !(e.breath > 0)) e.ang += wrapA(Math.atan2(dx, dz) - e.ang) * Math.min(1, dt * (e.boss ? 4 : 8));
      if (d < e.r + .5 && e.hitAt <= 0 && e.stun <= 0 && !(e.air > 0)) { e.hitAt = .8; e.atk = 1; this.damage(e.dmg, e); }
    }
  }
  brain(e, dt, dx, dz, d, vx, vz) {
    const T = e.type; e.act -= dt;
    if (e.shoot) { if (d < 9) { vx *= d < 6 ? -.5 : 0; vz *= d < 6 ? -.5 : 0; } e.shoot -= dt; if (e.shoot <= 0 && d < 14) { e.shoot = FOES[T].shoot; e.atk = 1; this.eshot(e.x, e.z, Math.atan2(dx, dz), 7.5, e.dmg * (e.weak > 0 ? 1 - e.weakA : 1)); if (e.elite) for (const q of [-.3, .3]) this.eshot(e.x, e.z, Math.atan2(dx, dz) + q, 7.5, e.dmg); } }
    if (T === 'bat') { const w = Math.sin(this.t * 3 + e.ph) * 2.2; vx += dz / d * w; vz -= dx / d * w; }
    if (T === 'pyre') { if (e.fuse > 0) { e.fuse -= dt; if (e.fuse <= 0) { this.fx.blast(e.x, e.z, 2.6, 0xff6a22, .3); if (d < 2.9) this.damage(e.dmg); this.near(e.x, e.z, 2.8, o => { if (o !== e) this.hurt(o, 45, 'ember'); }); this.kill(e); } return [0, 0]; } if (d < 2.3) { e.fuse = .75; this.fx.sfx('fuse'); this.teles.push({ x: e.x, z: e.z, r: 2.7, t: .75, max: .75, dmg: 0, silent: 1 }); } }
    if (T === 'drummer') { if (d < 10) { vx *= -.2; vz *= -.2; } if (e.act <= 0) { e.act = 3.6; e.atk = 1; this.fx.ring(e.x, e.z, 7, 0xff5a3a, .7, 0); this.fx.sfx('drum'); this.near(e.x, e.z, 7, o => { o.hyped = 3; }); } }
    if (T === 'knight') { if (e.wind > 0) { e.wind -= dt; e.atk = .9; if (e.wind <= 0) { e.rush = .34; this.fx.sfx('swing'); } return [0, 0]; } if (e.rush > 0) { e.rush -= dt; return [e.rx * 17, e.rz * 17]; } if (e.act <= 0 && d < 7.5 && d > 2) { e.act = 4 + rnd() * 2; e.wind = .6; e.rx = dx / d; e.rz = dz / d; e.ang = Math.atan2(dx, dz); this.teles.push({ k: 'line', x: e.x, z: e.z, a: e.ang, r: 6.4, w: .8, t: .6, max: .6, dmg: 0, silent: 1 }); } }
    if (T === 'bristle' && e.rush > 0) { e.rush -= dt; return [vx * 2.3, vz * 2.3]; } if (T === 'bristle' && e.act <= 0 && d < 9) { e.act = 5; e.rush = .5; }
    return [vx, vz];
  }
  eshot(x, z, a, sp, dmg) { if (this.eshots.length < 240) this.eshots.push({ x, z, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, life: 3.6, dmg }); }
  tele(x, z, r, t, dmg, o = {}) { this.teles.push({ x, z, r, t, max: t, dmg, ...o }); }
  bossAct(e, dt, dx, dz, d, vx, vz) {
    const R = e.rage ? 1.3 : 1, fx = this.fx;
    if (!e.rage && e.hp < e.max * .5) { e.rage = true; e.n = 0; e.actT = 1.8; e.stun = 0; e.wind = e.rush = e.spiral = 0; e.roar = 1.3; fx.sfx('boss'); fx.shake(.9); fx.ring(e.x, e.z, 11, 0xff4a2c, .9, 1); fx.stop(.08); this.on.log(e.boss.name + ' is enraged.', 'boss'); this.on.banner(e.boss.name + ' is enraged'); if (d < 9) { this.vx = dx / d * 3; this.vz = dz / d * 3; } this.near(e.x, e.z, 9, (f, a, b) => { if (f !== e) { const l = Math.hypot(a, b) || 1; f.kx += a / l * 16; f.kz += b / l * 16; } }); }
    if (e.roar > 0) { e.roar -= dt; return [0, 0]; }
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
    this.spin += dt * 2.5; this.orbits.length = 0; const own = {}, C = this.leg('crook') ? 1 : 0;
    for (const s of this.skills) {
      const st = SKILLS[s.id].st(s.r);
      if (s.id === 'orbs') { this.empowered = false; for (let q = 0; q < (s.evo ? 2 : 1); q++) for (let i = 0; i < st.n; i++) { const a = (q ? -1 : 1) * this.spin + i * TAU / st.n, R = st.r * this.area + q * 1.9, x = this.x + Math.sin(a) * R, z = this.z + Math.cos(a) * R; this.orbits.push([x, z, a]); this.near(x, z, .6, e => { if (e.wardAt <= 0) { e.wardAt = .45; const m = Math.hypot(e.x - this.x, e.z - this.z) || 1; this.hurt(e, st.dmg * (1 + s.bonus) * (1 + (this.sk.orbs || 0)) * (s.evo ? 1.4 : 1), 'orbs', (e.x - this.x) / m * 6, (e.z - this.z) / m * 6); } }); if (s.evo) for (const b of this.eshots) if ((b.x - x) ** 2 + (b.z - z) ** 2 < 1) b.life = 0; } continue; }
      if (ALWAYS.has(s.id)) { own[s.id] = { st, s, D: st.dmg * (1 + s.bonus) * (1 + (this.sk[s.id] || 0)) }; continue; }
      s.cd -= dt; if (s.cd <= 0) { this.empowered = this.useCharges && this.charges > 0; if (this.cast(s)) { if (this.empowered) { if (!(this.has('quiver') && rnd() < .5)) this.charges--; this.fx.spark(); this.fx.sfx('shot'); } if (this.has('mirror') && rnd() < .16) { const c = s.cd, m = s.max; this.cast(s); s.cd = c; s.max = m; } } else s.cd = .1; this.empowered = false; }
    }
    const w = this.whirl; if (w) { w.t -= dt; w.tick -= dt; if (w.tick <= 0) { w.tick = .2; this.empowered = w.emp; this.fx.whirl(this.x, this.z, w.r, w.evo); this.near(this.x, this.z, w.r, (e, dx, dz) => { this.hurt(e, w.dmg, 'whirl', w.evo ? 0 : dx * .6, w.evo ? 0 : dz * .6); if (w.evo && !e.boss && dx * dx + dz * dz > 2.5) { e.kx -= dx * 1.6; e.kz -= dz * 1.6; } }); this.empowered = false; } if (w.t <= 0) this.whirl = null; }
    for (const t of this.traps) { t.arm -= dt; t.life -= dt; if (t.arm > 0) continue; let hit = false; this.near(t.x, t.z, .7, () => { hit = true; }); if (!hit) continue; this.empowered = t.emp; this.fx.trap(t.x, t.z, t.r); this.near(t.x, t.z, t.r, e => { if (!e.boss) e.stun = Math.max(e.stun, 1.1); this.hurt(e, t.dmg, 'trap'); }); this.empowered = false; if (--t.uses > 0) t.arm = 1; else t.life = 0; } if (this.traps.length) this.traps = this.traps.filter(t => t.life > 0);
    if (this.hero.id === 'summoner') this.servants(dt, own, C);
  }
  size(l, n, mk) { if (l.length > n) l.length = n; while (l.length < n) { const a = rnd() * TAU, x = this.x + Math.sin(a) * 1.8, z = this.z + Math.cos(a) * 1.8; l.push({ x, z, a: 0, cd: rnd() * .6, tgt: null, ph: rnd() * 6, atk: 0, walk: 0, ...mk }); this.fx.rise(x, z); } }
  chase(h, max, v, dt, idle, reach) { h.cd -= dt; h.atk = Math.max(0, h.atk - dt * 4); if (!h.tgt || h.tgt.dead || h.tgt.air > 0 || Math.hypot(h.tgt.x - this.x, h.tgt.z - this.z) > max + 3) h.tgt = (rnd() < .65 && this.some(5.5)) || this.some(max); const g = h.tgt, tx = g ? g.x : idle[0], tz = g ? g.z : idle[1], dx = tx - h.x, dz = tz - h.z, d = Math.hypot(dx, dz) || .01, stop = g ? g.r + reach * .8 : .5; h.run = d > stop; if (h.run) { const q = Math.min((d - stop) / dt, v); h.x += dx / d * q * dt; h.z += dz / d * q * dt; h.walk += q * dt * 2.4; } if (h.run || g) h.a += wrapA(Math.atan2(dx, dz) - h.a) * Math.min(1, dt * 12); if (Math.hypot(h.x - this.x, h.z - this.z) > 24) { h.x = this.x + rnd() * 2; h.z = this.z + rnd() * 2; } return g && d < g.r + reach && h.cd <= 0 ? g : null; }
  servants(dt, own, C) {
    const w = own.hounds, g = own.golem, i2 = own.wisps, idle = (i, r) => { const a = i * 2.4 + this.t * .4; return [this.x + Math.sin(a) * r, this.z + Math.cos(a) * r]; };
    this.size(this.hounds, w ? (w.s.evo ? 8 : w.st.n) + C : 0); this.hounds.forEach((h, i) => { const e = this.chase(h, 12, 12.5, dt, idle(i, 2.4), .95); if (!e) return; h.cd = .52 * this.petCd; h.atk = 1; this.fx.bite(e.x, e.z); this.petHit(e, w.D * (w.s.evo ? 1.4 : 1), 'hounds'); if (w.s.evo) this.heal(.25); if (!e.boss && !e.elite && rnd() < .5) h.tgt = null; });
    this.size(this.golems, g ? g.st.n + C : 0); this.golems.forEach((h, i) => { const big = g.s.evo ? 1.35 : 1, gx = h.x - this.x, gz = h.z - this.z, gd = Math.hypot(gx, gz) || 1; if (gd < 2) { h.x = this.x + gx / gd * 2; h.z = this.z + gz / gd * 2; } const e = this.chase(h, 10, 6.6, dt, idle(i * 1.6 + 1, 3), 1.7 * big); h.big = big; if (!e) return; h.cd = g.st.cd * this.petCd; h.atk = 1; this.delayed.push({ t: .2, f: () => { const r = g.st.r * this.area * big; this.fx.thud(h.x, h.z, r); this.near(h.x, h.z, r, (q, dx, dz) => { const l = Math.hypot(dx, dz) || 1; if (!q.boss) { q.taunt = 2.4; q.tg = h; if (g.s.evo) q.stun = Math.max(q.stun, .7); } this.petHit(q, g.D * (g.s.evo ? 1.5 : 1), 'golem', dx / l * 4, dz / l * 4); }); } }); h.tgt = null; });
    this.size(this.wisps, i2 ? i2.st.n + (i2.s.evo ? 2 : 0) + C : 0); this.wisps.forEach((h, i) => { const a = i * TAU / this.wisps.length - this.t * .9, tx = this.x + Math.sin(a) * 2, tz = this.z + Math.cos(a) * 2, k = 1 - Math.exp(-dt * 6); h.x += (tx - h.x) * k; h.z += (tz - h.z) * k; h.cd -= dt; if (h.cd > 0) return; const e = this.some(12); if (!e) { h.cd = .15; return; } h.cd = i2.st.cd * this.petCd * (.9 + rnd() * .2); const b = Math.atan2(e.x - h.x, e.z - h.z); this.shots.push({ k: 'soul', src: 'wisps', x: h.x, z: h.z, y: 1.7, vx: Math.sin(b) * 15, vz: Math.cos(b) * 15, a: b, life: 1.7, dmg: i2.D, tgt: e, evo: i2.s.evo, hit: new Set() }); });
    this.risen.forEach((h, i) => { h.life -= dt; const e = this.chase(h, 12, 7.2, dt, idle(i, 3.4), 1); if (e) { h.cd = .8 * this.petCd; h.atk = 1; this.petHit(e, h.dmg, 'raise', 0, 0); if (!e.boss && rnd() < .4) h.tgt = null; } if (h.life <= 0) { if (h.evo) this.blast(h.x, h.z, 2.2 * this.area, h.dmg * 1.6 * this.pet, 'raise', 0x5fe8c0); else this.fx.rise(h.x, h.z); } }); if (this.risen.length) this.risen = this.risen.filter(h => h.life > 0);
  }
  moveShots(dt) {
    this.fresh = []; for (const s of this.shots) {
      s.life -= dt; if ((s.k === 'orb' || s.k === 'soul' || s.k === 'disc') && s.tgt) { if (s.tgt.dead) s.tgt = s.k === 'orb' ? null : this.closest(s.x, s.z, 8, s.hit); if (s.tgt) { const a = Math.atan2(s.tgt.x - s.x, s.tgt.z - s.z), k = Math.min(1, dt * (s.k === 'disc' ? 16 : 7)), v = s.k === 'orb' ? 13 : s.k === 'soul' ? 16 : 22; s.vx += (Math.sin(a) * v - s.vx) * k; s.vz += (Math.cos(a) * v - s.vz) * k; } }
      s.x += s.vx * dt; s.z += s.vz * dt; this.empowered = s.emp; const R = s.k === 'spear' ? .8 : s.k === 'hunt' ? 1.1 : s.k === 'disc' ? .5 : .35;
      this.near(s.x, s.z, R, e => {
        if (s.life <= 0) return; if (s.k === 'orb') { s.life = 0; this.near(s.x, s.z, s.br, q => { q.burn = 2.5; q.burnD = Math.max(q.burnD, s.dmg * .22 * this.baseMul); }); this.blast(s.x, s.z, s.br, s.dmg, 'cinder', 0xff7a33); if (s.evo) this.patches.push({ k: 'fire', x: s.x, z: s.z, r: s.br, life: 2.4, max: 2.4, dmg: s.dmg * .22, tick: .2, src: 'cinder' }); return; }
        if (s.k === 'venom') { s.life = 0; this.fx.gas(s.x, s.z, s.br); this.near(s.x, s.z, s.br, q => { q.poison = 4; q.poisonD = Math.max(q.poisonD, s.poison); if (s.evo) q.poisonB = 1; this.hurt(q, s.dmg, s.src); }); this.patches.push({ k: 'gas', x: s.x, z: s.z, r: s.br, life: 1.8, max: 1.8, dmg: s.poison, tick: .2, src: 'venom', evo: s.evo }); return; }
        if (s.hit.has(e)) return; s.hit.add(e); if (s.k === 'soul') { s.life = 0; if (s.evo) { this.fx.gas(s.x, s.z, 1.6, 0x7ff5a0); this.near(s.x, s.z, 1.6 * this.area, q => this.petHit(q, s.dmg, s.src)); } else this.petHit(e, s.dmg, s.src, s.vx * .1, s.vz * .1); return; }
        this.hurt(e, s.dmg, s.src, s.vx * .13, s.vz * .13); if (s.k === 'arrow' && --s.pierce < 0) s.life = 0; if (s.k === 'spear' && s.evo) s.dmg *= 1.07;
        if (s.k === 'disc') { if (s.evo) { s.evo = false; for (const q of [-1, 1]) this.fresh.push({ ...s, hit: new Set(s.hit), vx: s.vx * .3 - s.vz * q, vz: s.vz * .3 + s.vx * q, tgt: this.closest(s.x, s.z, 9, s.hit), jumps: s.jumps - 1 }); } if (--s.jumps < 0) s.life = 0; else { s.tgt = this.closest(s.x, s.z, 9, s.hit); if (!s.tgt) s.life = Math.min(s.life, .2); } }
      });
    }
    this.empowered = false; for (const b of this.eshots) { b.life -= dt; b.x += b.vx * dt; b.z += b.vz * dt; if (b.life > 0 && (b.x - this.x) ** 2 + (b.z - this.z) ** 2 < .42) { b.life = 0; this.damage(b.dmg); } }
    this.shots = this.shots.filter(s => s.life > 0); if (this.fresh.length) this.shots.push(...this.fresh); this.eshots = this.eshots.filter(b => b.life > 0);
  }
  moveItems(dt) {
    for (const i of this.items) { i.age += dt; const dx = this.x - i.x, dz = this.z - i.z, d = Math.hypot(dx, dz); if (i.k === 'urn') { if (d < 1.2 || i.broken) { i.gone = true; this.fx.shatter(i.x, i.z); const q = rnd(); if (rnd() < .05) this.drop('gear', i.x + .5, i.z, this.loot()); this.drop(q < .5 ? 'silver' : q < .75 ? 'charge' : q < .95 ? 'heal' : 'magnet', i.x, i.z, q < .5 ? 5 : q < .75 ? 20 : 18); } else if (d > 60) i.gone = true; continue; }
      if (i.age > i.hop && (d < (i.k === 'chest' || i.k === 'relic' ? 1.7 : i.k === 'gear' ? Math.min(4, this.pick) : this.pick) || this.finalDone)) i.pull = true; if (!i.pull) continue; i.sp = Math.min(32, i.sp + 48 * dt); i.x += dx / (d || 1) * Math.min(d / dt, i.sp) * dt; i.z += dz / (d || 1) * Math.min(d / dt, i.sp) * dt; if (d < .8) { i.gone = true; this.take(i); } }
    this.items = this.items.filter(i => !i.gone);
  }
  take(i) {
    if (i.k === 'xp') { this.fx.sfx('gem'); this.xp += i.v * this.xpMul; while (this.xp >= this.need) { this.xp -= this.need; this.lvl++; this.need = Math.floor(4 + this.lvl * 4 + this.lvl ** 2 * .64); this.pending++; this.heal(4); this.fx.levelUp(this.x, this.z, 0xffd98a); } }
    if (i.k === 'silver') { this.fx.sfx('coin'); this.silver += i.v * this.coinMul; }
    if (i.k === 'charge') { this.fx.sfx('coin'); this.charges = Math.min(200, this.charges + i.v); } if (i.k === 'heal') { this.fx.sfx('good'); this.heal(i.v); this.fx.num(this.x, 2.8, this.z, '+' + i.v, 4); }
    if (i.k === 'magnet') { this.fx.sfx('good'); this.fx.ring(this.x, this.z, 14, 0x6fa8ff, .8, 0); for (const o of this.items) if (o.k !== 'chest' && o.k !== 'relic' && o.k !== 'urn') o.pull = true; }
    if (i.k === 'gear') this.gain(i.v); if (i.k === 'chest' && !this.finalDone) this.on.chest(i.v); if (i.k === 'relic' && !this.finalDone) this.on.relic();
  }
  relicChoices(n) { const pool = Object.keys(RELICS).filter(k => !this.has(k)).map(k => ({ k, w: [10, 7, 3.5, 1.2][RELICS[k].r] * (1 + this.luck * RELICS[k].r * .5) })), out = []; while (out.length < n && pool.length) { let q = rnd() * pool.reduce((a, b) => a + b.w, 0), i = 0; while ((q -= pool[i].w) > 0 && i < pool.length - 1) i++; out.push(pool.splice(i, 1)[0].k); } return out; }
  addRelic(id) { const m = this.maxhp; this.relics.add(id); this.recalc(); if (this.maxhp > m) this.hp += this.maxhp - m; this.hp = Math.min(this.hp, this.maxhp); if (this.relics.size >= 6) this.on.deed('relic6'); }
  rarity() { const L = 1 + this.luck, q = rnd() * 100, l = 2.2 * L, e = 8 * L, r = 25 * L ** .7; const v = q < l ? 3 : q < l + e ? 2 : q < l + e + r ? 1 : 0; return this.has('lens') ? Math.max(1, v) : v; }
  choices() {
    const pool = [], h = this.hero.id; for (const s of this.skills) { const d = SKILLS[s.id]; if (s.r < 5) pool.push({ kind: 'skill', id: s.id, r: s.r + 1, w: 3 }); else if (!s.evo && this.passives.some(q => q.id === d.evo.needs)) pool.push({ kind: 'evo', id: s.id, w: 60 }); }
    if (this.skills.length < MAX_SKILLS) for (const id in SKILLS) if (SKILLS[id].cls === h && !this.skills.some(s => s.id === id)) pool.push({ kind: 'skill', id, r: 1, w: this.skills.length < 3 ? 3 : 1.6 });
    for (const id in PASSIVES) { if (PASSIVES[id].cls !== h) continue; const q = this.passives.find(x => x.id === id), r = q ? q.r : 0; if (r ? r < 5 : this.passives.length < MAX_PASSIVES) pool.push({ kind: 'passive', id, r: r + 1, w: r ? 2 : this.skills.some(s => SKILLS[s.id].evo.needs === id) ? 2.6 : 1 }); }
    const out = [], N = this.has('seal') ? 4 : 3; while (out.length < N && pool.length) { let q = rnd() * pool.reduce((a, b) => a + b.w, 0), i = 0; while ((q -= pool[i].w) > 0 && i < pool.length - 1) i++; const c = pool.splice(i, 1)[0]; c.q = c.kind === 'evo' ? 3 : this.rarity(); out.push(c); }
    if (out.length < 3) out.push({ kind: 'heal', q: 0 }); if (out.length < 3) out.push({ kind: 'silver', q: 0 }); return out;
  }
  apply(c) {
    const Q = RARITY[c.q || 0]; if (c.kind === 'skill') { const s = this.skills.find(q => q.id === c.id); if (s) { s.r = c.r; s.bonus += Q.bonus; } else this.skills.push({ id: c.id, r: 1, cd: .2, max: 1, evo: false, bonus: Q.bonus }); }
    if (c.kind === 'evo') { this.skills.find(q => q.id === c.id).evo = true; this.on.log(SKILLS[c.id].name + ' has evolved into ' + SKILLS[c.id].evo.name + '.', 'good'); this.on.deed('evo'); if (this.skills.filter(s => s.evo).length >= 3) this.on.deed('evo3'); }
    if (c.kind === 'passive') { const p = this.passives.find(q => q.id === c.id); if (p) { p.r = c.r; p.v += Q.mul; } else this.passives.push({ id: c.id, r: 1, v: Q.mul }); if (PASSIVES[c.id].stat === 'hp') this.hp += PASSIVES[c.id].per * Q.mul; }
    if (c.kind === 'heal') this.heal(this.maxhp * .4); if (c.kind === 'silver') this.silver += 25; this.recalc(); this.hp = Math.min(this.hp, this.maxhp);
  }
}
