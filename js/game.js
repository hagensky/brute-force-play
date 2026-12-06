'use strict';
// ---------- Materialien ----------
const MT = {
  skin: { c: [.72, .42, .3], r: .55 }, pants: { c: [.07, .09, .16], r: .8 }, boot: { c: [.05, .045, .04], r: .5 }, shirt: { c: [.62, .07, .05], r: .7 }, vest: { c: [.1, .11, .12], r: .45, m: .4 }, hair: { c: [.1, 1.0, 1.2], e: .9, r: .5 }, visor: { c: [.1, .9, 1.1], e: 2.4 }, gun: { c: [.2, .21, .24], r: .3, m: .9 }, gunE: { c: [1.2, .5, .1], e: 2.2 }, gold: { c: [.9, .6, .16], r: .25, m: 1 },
  white: { c: [.75, .77, .8], r: .35, m: .2 }, gray: { c: [.35, .37, .41], r: .4, m: .8 }, dark: { c: [.06, .065, .08], r: .4, m: .6 }, blue: { c: [.1, .28, .6], r: .35, m: .5 }, red: { c: [.6, .06, .05], r: .35, m: .5 }, scr: { c: [.2, 1.1, .5], e: 1.6 }, eyeR: { c: [1.6, .12, .1], e: 3 }, eyeY: { c: [1.5, .9, .1], e: 2.6 }, eyeP: { c: [.9, .2, 1.6], e: 2.6 }, purple: { c: [.22, .1, .36], r: .35, m: .5 }, wire: { c: [.62, .66, .72], r: .2, m: 1 }, eyeW: { c: [.95, .95, .95], r: .3, e: .3 }, black: { c: [.01, .01, .01], r: .2 }, crate: { c: [.75, .55, .36], l: 3 }, crate2: { c: [.5, .45, .4], l: 0 }, barrel: { c: [.7, .1, .06], r: .4, m: .4 }, holo: { c: [.3, .9, 1.3], e: 1.1 }, cup: { c: [.85, .85, .83], r: .4 }, coffee: { c: [.16, .07, .03], r: .3 }, steam: { c: [1, 1, 1] }, shield: { c: [.2, .6, 1.4], e: 1.6 }, haz: { c: [.7, .7, .7], l: 3 }, plate: { c: [.45, .47, .5], l: 4 }, green: { c: [.2, 1.4, .4], e: 2.2 }, orange: { c: [1.5, .5, .08], e: 2.4 }, token: { c: [1.0, .68, .15], r: .22, m: 1, e: .25 }
};
let GRAV = 42;
const WEAPONS = [null,
  { n: 'Einzeiler', cd: .17, dmg: 1, spd: 30, col: [.3, 1.5, 1.8], sfx: 'blaster', ammo: Infinity, len: .42 },
  { n: 'Batch-Size 8', cd: .62, dmg: .8, spd: 27, n2: 8, spread: .2, col: [1.8, .9, .25], sfx: 'shotgun', len: .5, life: .42 },
  { n: 'Token-Streamer', cd: .07, dmg: .65, spd: 34, spread: .05, col: [.5, 1.8, .4], sfx: 'stream', len: .55 },
  { n: 'Prompt-Injektor', cd: .8, dmg: 5, spd: 17, rocket: 1, col: [1.8, .4, .2], sfx: 'rocket', len: .6 }];

// ---------- Partikel ----------
const FX = {
  p: [], deb: [],
  add(x, y, o) { if (this.p.length > 750) this.p.shift(); this.p.push(Object.assign({ x, y, z: 0, vx: 0, vy: 0, vz: 0, l: .5, m: .5, s: .2, g: 0, dr: 0, grow: 0, r: 1, gg: 1, b: 1, a: 0, ty: 0, st: 0, sd: Math.random() }, o)); },
  spark(x, y, n, col, sp = 9, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(sp * .3, sp), l = rnd(.15, .5); this.add(x, y, Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, vz: rnd(-2, 2), z: rnd(-.2, .4), l, m: l, s: rnd(.04, .1), g: 18, st: .045, r: col[0] * 2, gg: col[1] * 2, b: col[2] * 2 }, o)); } },
  smoke(x, y, n, c = .12, s = .6, a = .55) { for (let i = 0; i < n; i++) { const l = rnd(.6, 1.4); this.add(x + rnd(-.3, .3), y + rnd(-.3, .3), { vx: rnd(-1.4, 1.4), vy: rnd(.3, 2.2), z: rnd(-.4, .6), l, m: l, s: s * rnd(.6, 1.1), grow: .9, r: c, gg: c, b: c * 1.1, a, ty: 2, dr: 1.5 }); } },
  boom(x, y, s = 1, col = [2.6, 1.1, .3]) {
    FX.add(x, y, { l: .16, m: .16, s: 2.6 * s, r: col[0] * 2, gg: col[1] * 2, b: col[2] * 2, z: .4 }); FX.add(x, y, { l: .35, m: .35, s: .6 * s, grow: 9 * s, ty: 1, r: col[0], gg: col[1], b: col[2], z: .3 });
    for (let i = 0; i < 12 * s; i++) { const a = rnd(6.28), v = rnd(1, 5) * s, l = rnd(.25, .6); FX.add(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: rnd(-.5, .7), l, m: l, s: rnd(.3, .8) * s, grow: .5, ty: 2, dr: 4, r: col[0] * 1.5, gg: col[1] * 1.1, b: col[2], a: .1 }); }
    FX.smoke(x, y, 6 * s, .07, .9 * s); FX.spark(x, y, 18 * s, col, 14 * s); FX.flash(x, y, col[0] * 9, col[1] * 9, col[2] * 9, 9 * Math.sqrt(s), .3); Game.shake = Math.max(Game.shake, .28 * s); R.post.shocks.push({ x, y, t: 0, p: .018 * Math.min(2, s) });
  },
  lights: [], flash(x, y, r, g, b, rad, l) { if (this.lights.length > 14) this.lights.shift(); this.lights.push({ x, y, r, g, b, rad, l, m: l }); },
  debris(x, y, n, mats, sp = 8) { for (let i = 0; i < n; i++) { if (this.deb.length > 130) this.deb.shift(); this.deb.push({ x: x + rnd(-.3, .3), y: y + rnd(-.3, .3), z: rnd(-.5, .6), vx: rnd(-sp, sp), vy: rnd(2, sp * 1.3), vz: rnd(-2, 2), a: rnd(6), va: rnd(-14, 14), s: rnd(.06, .2), m: pick(mats), l: rnd(1.6, 4) }); } },
  update(dt) {
    for (let i = this.p.length; i--;) { const p = this.p[i]; p.l -= dt; if (p.l <= 0) { this.p[i] = this.p[this.p.length - 1]; this.p.pop(); continue; } p.vy -= p.g * dt; if (p.dr) { const k = Math.exp(-p.dr * dt); p.vx *= k; p.vy *= k; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.grow * dt; }
    for (let i = this.lights.length; i--;) { this.lights[i].l -= dt; if (this.lights[i].l <= 0) this.lights.splice(i, 1); }
    for (let i = this.deb.length; i--;) { const d = this.deb[i]; d.l -= dt; if (d.l <= 0 || d.y < -3) { this.deb.splice(i, 1); continue; } d.vy -= 30 * dt; d.x += d.vx * dt; if (Game.solid(d.x, d.y)) { d.x -= d.vx * dt; d.vx *= -.4; } d.y += d.vy * dt; d.z = clamp(d.z + d.vz * dt, -2, .7); if (d.vy < 0 && Game.solid(d.x, d.y - d.s)) { d.y -= d.vy * dt; d.vy *= -.35; d.vx *= .6; d.va *= .5; if (Math.abs(d.vy) < 1.2) { d.vy = 0; d.va = 0; } } d.a += d.va * dt; }
    for (const s of R.post.shocks) s.t += dt; R.post.shocks = R.post.shocks.filter(s => s.t < .6);
  },
  draw() {
    for (const p of this.p) { const k = p.l / p.m, f = p.ty === 2 ? k * Math.min(1, (1 - k) * 8 + .3) : k; if (p.st) { const v = Math.hypot(p.vx, p.vy), a = Math.atan2(p.vy, p.vx); R.part(p.x, p.y, p.z, p.s + v * p.st * .5, p.s * .8, a, 0, p.sd, p.r * f, p.gg * f, p.b * f, 0); } else R.part(p.x, p.y, p.z, p.s, p.s, p.ty === 2 ? p.sd * 6 : 0, p.ty, p.sd, p.r * f, p.gg * f, p.b * f, p.a * f); }
    for (const d of this.deb) R.inst('box', d.x, d.y, d.z, Q.mul(Q.z(d.a), Q.x(d.a * .7)), d.s, d.s * .7, d.s * .8, .03, d.m);
    for (const l of this.lights) { const k = l.l / l.m; R.light(l.x, l.y, .9, l.rad, l.r * k, l.g * k, l.b * k, 1); }
  }
};

// ---------- Körperphysik ----------
function moveBody(b, dt) { // b: x (Mitte), y (Füße), w,h,vx,vy
  const hw = b.w / 2; b.hitWall = 0; let nx = b.x + b.vx * dt;
  const colX = (x) => { const xs = b.vx > 0 ? x + hw : x - hw; for (let y = b.y + .02; y < b.y + b.h; y += .45) if (Game.solid(xs, y)) return true; return Game.solid(xs, b.y + b.h - .02); };
  if (b.vx && colX(nx)) { const s = Math.sign(b.vx); if (s > 0) nx = Math.floor(nx + hw) - hw - .001; else nx = Math.floor(nx - hw) + 1 + hw + .001; if (Math.abs(nx - b.x) > .6) nx = b.x; b.hitWall = s; b.vx = 0; } b.x = nx;
  let ny = b.y + b.vy * dt; b.ground = false; b.plat = null; b.ceil = false;
  if (b.vy <= 0) {
    for (const ox of [-hw + .04, 0, hw - .04]) if (Game.solid(b.x + ox, ny)) { const t = Math.floor(ny) + 1; if (b.y >= t - .35) { ny = t; b.vy = 0; b.ground = true; } break; }
    if (!b.ground && !(b.drop > 0)) {
      for (const o of Game.level.ows) if (b.x + hw > o.x && b.x - hw < o.x + o.w && b.y >= o.y - .06 && ny <= o.y) { ny = o.y; b.vy = 0; b.ground = true; b.onOw = true; break; }
      if (!b.ground) for (const p of Game.plats) if (p.on && b.x + hw > p.x && b.x - hw < p.x + p.w && b.y >= p.y - .12 - Math.max(0, p.vy) * dt && ny <= p.y + .02) { ny = p.y; b.vy = 0; b.ground = true; b.plat = p; break; }
    }
  } else for (const ox of [-hw + .04, 0, hw - .04]) if (Game.solid(b.x + ox, ny + b.h)) { ny = Math.floor(ny + b.h) - b.h - .001; b.vy = 0; b.ceil = true; break; }
  b.y = ny;
}
const hitBox = (a, x, y, r = 0) => x > a.x - a.w / 2 - r && x < a.x + a.w / 2 + r && y > a.y - r && y < a.y + a.h + r;

// ---------- Spieler ----------
class Player {
  constructor(x, y) { Object.assign(this, { x, y, w: .7, h: 1.7, vx: 0, vy: 0, f: 1, hp: 100, armor: 0, ground: false, coy: 0, jbuf: 0, jumps: 0, ph: 0, cd: 0, weapon: 1, ammo: [0, Infinity, 0, 0, 0, 0], owned: [1, 1, 0, 0, 0, 0], inv: 0, dash: 0, dashCd: 0, aim: 0, drop: 0, recoil: 0, hurtT: 0, land: 0, safe: [x, y], dead: 0, flip: 0, idle: 0, lean: 0, shots: 0, hits: 0, streak: 0, key: false, rot: 0 }); }
  update(dt) {
    if (this.dead) { this.dead += dt; this.vy -= GRAV * dt; this.vx = damp(this.vx, 0, 2, dt); moveBody(this, dt); return; }
    const I = Input, T = Game.T; this.inv -= dt; this.cd -= dt; this.dashCd -= dt; this.drop -= dt; this.jbuf -= dt; this.hurtT -= dt; this.land = Math.max(0, this.land - dt * 5); this.recoil = Math.max(0, this.recoil - dt * 7); this.flip = Math.max(0, this.flip - dt * 2.6);
    let mx = I.moveX; this.idle = mx || I.fire ? 0 : this.idle + dt; if (this.idle > 14) { this.idle = 0; Karl.say('idle'); }
    if (this.dash > 0) { this.dash -= dt; this.vx = this.dashDir * 22; this.vy = 0; if (Math.random() < dt * 90) FX.add(this.x, this.y + rnd(.3, 1.5), { l: .25, m: .25, s: .3, r: .2, gg: 1, b: 1.4 }); if (this.dash <= 0) this.vx = this.dashDir * 9; }
    else {
      const ac = this.ground ? 75 : 48; if (mx) this.vx = clamp(this.vx + mx * ac * dt, -Math.max(8.6, Math.abs(this.vx) - (this.ground || !this.dashJ ? 30 : 6) * dt), Math.max(8.6, Math.abs(this.vx) - (this.ground || !this.dashJ ? 30 : 6) * dt)); else this.vx = Math.abs(this.vx) < ac * dt ? 0 : this.vx - Math.sign(this.vx) * ac * dt; if (mx && Math.sign(mx) !== Math.sign(this.vx)) this.vx += mx * 40 * dt;
      this.vy -= GRAV * (this.vy > 0 && !I.jumpHeld && !this.padded ? 1.9 : 1) * dt; this.vy = Math.max(this.vy, -24);
    }
    if (this.jbuf > 0) {
      if (I.down && this.ground && (this.onOw || this.plat)) { this.drop = .22; this.jbuf = 0; this.y -= .08; }
      else if (this.coy > 0) { if (this.dash > 0) { this.dash = 0; this.vx = this.dashDir * 13.5; this.dashJ = 1; } this.vy = 15.6; this.coy = 0; this.jbuf = 0; this.jumps = 1; this.padded = false; Audio2.sfx('jump'); FX.smoke(this.x, this.y + .1, 3, .2, .25, .3); this.takeX = this.x; }
      else if (this.jumps < 2) { if (this.dash > 0) { this.dash = 0; this.vx = this.dashDir * 13.5; this.dashJ = 1; } this.vy = 14; this.jumps = 2; this.jbuf = 0; this.flip = 1; this.padded = false; Audio2.sfx('djump'); for (let i = 0; i < 14; i++)FX.add(this.x + rnd(-.25, .25), this.y, { vx: rnd(-2, 2), vy: rnd(-9, -3), l: .3, m: .3, s: .12, r: .3, gg: 1.4, b: 2, st: .03 }); FX.flash(this.x, this.y, 2, 6, 9, 5, .2); }
    }
    if (I.dashP && this.dashCd <= 0) { I.dashP = false; this.dash = .16; this.dashCd = .75; this.inv = Math.max(this.inv, .24); this.dashDir = mx ? Math.sign(mx) : this.f; Audio2.sfx('dash'); }
    const wasG = this.ground, vy0 = this.vy, px = this.x; this.onOw = false;
    if (this.plat && this.plat.on) { this.x += this.plat.vx * dt; if (this.plat.vy < 0 && this.vy <= 0) this.vy = Math.min(this.vy, this.plat.vy - 1); }
    moveBody(this, dt); if (this.ceil) this.padded = false;
    if (this.ground) {
      this.coy = T.coyote; this.jumps = 0; this.dashJ = 0; this.padded = false; if (!wasG) { this.land = clamp(-vy0 / 22, 0, 1); if (vy0 < -9) { Audio2.sfx('land'); FX.smoke(this.x, this.y + .05, 4, .18, .25, .3); } this.landed(); }
      if (this.plat) this.plat.touch(); else if (Game.solid(this.x - .5, this.y - .2) && Game.solid(this.x + .5, this.y - .2)) this.safe = [this.x, this.y];
    } else { this.coy -= dt; if (this.coy <= 0 && !this.jumps) this.jumps = 1; if (wasG) this.takeX = px; }
    this.ph += this.vx * dt * 1.55 * (Math.abs(this.vx) > 1 ? 1 : .4); if (wasG && Math.abs(this.vx) > 6 && Math.random() < dt * 6) FX.smoke(this.x, this.y + .05, 1, .16, .18, .2);
    // Zielen
    const sx = this.x, sy = this.y + 1.2; let ax = this.f, ay = 0, free = false;
    if (I.aim) { [ax, ay] = I.aim; free = true; } else if (I.mouseActive && !Game.bot) { const m = R.unproject(I.mx, I.my); ax = m[0] - sx; ay = m[1] - sy; free = true; }
    else { if (mx) ax = Math.sign(mx); if (I.up) { ay = mx ? .9 : 3; } else if (I.down && !this.ground) ay = mx ? -.9 : -3; }
    if (free) { if (Math.abs(ax) > .15) this.f = ax > 0 ? 1 : -1; } else if (mx) this.f = Math.sign(mx);
    let an = Math.atan2(ay, ax); // Zielhilfe, je schwächer der Spieler, desto stärker
    const cone = free ? T.assist : Math.max(.22, T.assist); let best = null, bd = cone; for (const e of Game.enemies) { if (e.dead || e.sleep) continue; const dx = e.x - sx, dy = e.y + e.h * .5 - sy, d = Math.hypot(dx, dy); if (d > 15) continue; let df = Math.atan2(dy, dx) - an; df = Math.atan2(Math.sin(df), Math.cos(df)); if (Math.abs(df) < bd && Game.los(sx, sy, e.x, e.y + e.h * .5)) { bd = Math.abs(df); best = an + df; } }
    if (best !== null) an = lerp(an, best, free ? .75 : 1); this.aim = an;
    if (I.wSel && this.owned[I.wSel]) this.sel(I.wSel); if (I.nextW) { let w = this.weapon; for (let i = 0; i < 5; i++) { w = (w - 1 + (I.nextW > 0 ? 1 : 4)) % 5 + 1; if (this.owned[w] && this.ammo[w] > 0) break; } this.sel(w); I.nextW = 0; }
    if (I.fire && this.cd <= 0) this.shoot();
    // Gefahren
    const lq = Game.level.liqs.find(q => this.x > q.x0 && this.x < q.x1 && this.y < q.y - .35); if (this.y < -1.5 || lq) { if (lq) FX.spark(this.x, lq.y, 30, Game.level.theme.liq, 10); this.fall(); }
  }
  landed() { // Lücke überquert?
    if (this.takeX === undefined) return; const a = Math.min(this.takeX, this.x), b = Math.max(this.takeX, this.x); let pit = 0; for (let x = Math.floor(a) + 1; x < b; x++) { let ok = false; for (let y = Math.floor(this.y); y > Math.max(0, this.y - 8); y--) if (Game.solid(x + .5, y - .5) && !Game.level.liqs.some(q => x >= q.x0 && x < q.x1)) { ok = true; break; } if (!ok) pit++; } if (pit >= 2) { const k = Math.round(b / 5); if (!Game.gaps[k]) { Game.gaps[k] = 1; Dir.onGap(); } } this.takeX = undefined;
  }
  fall() {
    const k = Math.round(this.safe[0] / 6); Game.falls[k] = (Game.falls[k] || 0) + 1; Game.st.falls++; Dir.onFall(); Audio2.sfx('glitch'); R.post.glitch = 1;
    let near = false; for (const p of Game.plats) if (p.kind === 'assist' && Math.abs(p.x - this.safe[0]) < 13 && Game.falls[k] >= 2 && !p.force) { p.force = true; near = true; } Karl.say(near ? 'assist' : 'fall', near ? 3 : 2);
    this.hurt(Game.T.fallDmg, true, true); if (!this.dead) { this.x = this.safe[0]; this.y = this.safe[1] + .1; this.vx = this.vy = 0; this.inv = 1.5; this.dash = 0; Game.camSnap = .3; }
  }
  sel(w) { if (w !== this.weapon) { this.weapon = w; this.cd = Math.max(this.cd, .12); Audio2.sfx('clank'); } }
  shoot() {
    let W = WEAPONS[this.weapon]; if (this.ammo[this.weapon] <= 0) { this.sel(1); W = WEAPONS[1]; } this.cd = W.cd; if (this.weapon > 1) this.ammo[this.weapon]--; this.recoil = W.rocket || W.n2 ? 1 : .5; this.shots++; Game.st.shots++;
    const c = Math.cos(this.aim), s = Math.sin(this.aim), x = this.x + c * .75, y = this.y + 1.18 + s * .75; Audio2.sfx(W.sfx);
    const tag = {}; for (let i = 0; i < (W.n2 || 1); i++) { const a = this.aim + rnd(-1, 1) * (W.spread || 0); Game.bullets.push({ x: this.x + c * .25, y: this.y + 1.18 + s * .25, vx: Math.cos(a) * W.spd * rnd(.95, 1.05), vy: Math.sin(a) * W.spd, l: W.life || 1.1, d: W.dmg, c: W.col, mine: 1, rocket: W.rocket, pierce: W.pierce, hs: W.pierce && new Set(), s: W.rocket ? .16 : W.pierce ? .2 : .09, tag }); }
    FX.add(x, y, { l: .07, m: .07, s: .75, r: W.col[0] * 2.5, gg: W.col[1] * 2.5, b: W.col[2] * 2.5, z: .3 }); FX.spark(x, y, 3, W.col, 7); FX.flash(x, y, W.col[0] * 8, W.col[1] * 8, W.col[2] * 8, 6, .09); if (W.n2 || W.rocket) { this.vx -= c * 3; Game.shake = Math.max(Game.shake, .12); }
    if (this.weapon > 1) FX.deb.push({ x: this.x, y: this.y + 1.2, z: .3, vx: -this.f * rnd(1, 3), vy: rnd(3, 5), vz: 1, a: 0, va: 20, s: .05, m: MT.gold, l: 1.5 });
  }
  hurt(d, force, fall) {
    if (this.dead || (this.inv > 0 && !force) || Game.god) return; if (this.armor > 0 && !fall) { const a = Math.min(this.armor, d * .65); this.armor -= a; d -= a; } this.hp -= d; this.inv = lerp(1, .55, Dir.c); this.hurtT = .25; this.streak = 0; R.post.dmg = Math.min(1, R.post.dmg + .3 + d * .02); Game.shake = Math.max(Game.shake, .25); Audio2.sfx('hurt'); FX.spark(this.x, this.y + 1, 8, [1.5, .1, .1], 7); Game.st.dmg += d; if (!fall) Dir.onHit(d);
    if (this.hp <= 0) { this.hp = 0; this.dead = .001; this.vy = 9; this.vx = -this.f * 5; Dir.onDeath(fall); Game.st.deaths++; Audio2.sfx('die'); FX.boom(this.x, this.y + .9, .8, [.3, 1.4, 2]); R.post.glitch = 1; Karl.say('death', 3); Game.slow = .35; } else if (this.hp < 30) Karl.say('low');
  }
  draw() {
    if (this.dead > 1.2) return; if (this.inv > 0 && this.hurtT <= 0 && this.dash <= 0 && Math.sin(Game.t * 45) > .4) return;
    const x = this.x, y = this.y, f = this.f, mi = this.hurtT > 0 ? .7 : this.dash > 0 ? -.25 : this.dead ? -.5 : 0, air = !this.ground, spd = clamp(Math.abs(this.vx) / 8.6, 0, 1), fw = Math.sign(this.vx || f) * f;
    this.lean = lerp(this.lean, clamp(this.vx * .022, -.28, .28), .15); const sq = this.land * .22, bob = air ? 0 : Math.abs(Math.sin(this.ph)) * .07 * spd + Math.sin(Game.t * 2.4) * .012 * (1 - spd); const rot = this.dead ? -f * Math.min(1.5, this.dead * 4) : -this.lean - (this.flip > 0 ? f * 6.283 * (1 - this.flip) : 0), cr = Math.cos(rot), sr = Math.sin(rot), pvY = .95;
    const P = (lx, ly) => { const a = lx, b = ly - pvY; return [x + a * cr - b * sr, y + pvY - sq + a * sr + b * cr]; }, qr = Q.z(rot);
    const bx = (lx, ly, z, hx, hy, hz, r, m, yaw = 0, t = 0, b = 'hi', zr = 0) => { const p = P(lx * f, ly); R.inst(b, p[0], p[1], z, Q.mul(Q.z(rot + zr), Q.y(yaw * f)), hx, hy, hz, r, m, mi, t); };
    const hipY = .86 + bob;
    for (const s of [-1, 1]) {
      const z = s * .16; let fx, fy, ang = 0; if (air) { fx = this.flip > 0 ? .1 : s * .22 * fw - .1; fy = this.flip > 0 ? .42 : .22 + (s > 0 ? .22 : 0); ang = -.4; } else if (spd > .06) { const a = this.ph * fw + (s > 0 ? 0 : Math.PI); fx = Math.cos(a) * .46 * spd; fy = Math.max(0, -Math.sin(a)) * .34 * spd; ang = -Math.max(0, -Math.sin(a)) * .5; fx *= fw; } else { fx = s * .13; fy = 0; }
      const k = ik(0, hipY - sq * .5, fx, fy + .12 + sq * .4, .42, .4, -1); const A = P(0, hipY), B = P(k[0] * f, k[1]), C = P(k[2] * f, k[3]); R.limb('hi', A[0], A[1], z, B[0], B[1], z, .125, MT.pants, mi); R.limb('hi', B[0], B[1], z, C[0], C[1], z, .105, MT.pants, mi); R.inst('box', B[0] + .04 * f, B[1], z, qr, .085, .1, .1, .05, MT.vest, mi);
      const ft = P((k[2] + .06) * f, k[3] - .02); R.inst('hi', ft[0], ft[1], z, Q.z(rot + ang * f), .19, .11, .105, .07, MT.boot, mi); R.inst('box', ft[0], ft[1] - .07, z, Q.z(rot + ang * f), .2, .04, .115, .03, MT.vest, mi); if (this.jumps === 2 && this.vy > 0) R.part(ft[0], ft[1] - .25, z, .12, .3, 0, 0, 0, .4, 1.6, 2.4, 0);
    }
    const ty = hipY + .1; bx(0, hipY + .02, 0, .2, .1, .22, .08, MT.vest); bx(.2, hipY + .02, 0, .03, .06, .08, .02, MT.gold); bx(0, ty + .16, 0, .2, .2, .24, .1, MT.shirt); bx(.02, ty + .4, 0, .26, .22, .34, .14, MT.shirt, .35); bx(.02, ty + .37, 0, .275, .16, .3, .1, MT.vest, .35); bx(-.27, ty + .36, 0, .1, .2, .2, .05, MT.gray); bx(-.38, ty + .42, 0, .02, .1, .1, .02, MT.visor); for (const s of [-1, 1]) bx(0, ty + .55, s * .33, .15, .13, .15, .1, MT.vest, 0, 0);
    // Kopf
    const hy = ty + .83, look = clamp(Math.sin(this.aim), -.6, .6) * .5 * f; bx(0, hy - .2, 0, .08, .1, .09, .05, MT.skin); bx(.03, hy, 0, .17, .2, .165, .1, MT.skin, -.45, 0, 'hi', look); bx(.1, hy - .12, .03, .11, .08, .12, .05, MT.skin, -.45, 0, 'hi', look); bx(.12, hy + .04, .06, .1, .05, .15, .03, MT.black, -.45, 0, 'box', look); bx(.15, hy + .04, .08, .09, .03, .14, .02, MT.visor, -.45, 0, 'box', look); for (let i = 0; i < 4; i++)bx(.1 - i * .09, hy + .23 - i * i * .012, 0, .055, .12 - i * .012, .05, .03, MT.hair, 0, -.4, 'box', .25 * f + i * .16 * f); bx(.2, hy - .15, .17, .07, .022, .022, .02, MT.eyeW, 0, 0, 'box', -.1 * f); { const c = P(.28 * f, hy - .15); if (Math.random() < .12 && !this.dead) FX.add(c[0], c[1], { z: .2, vy: .7, vx: rnd(-.2, .2), l: .8, m: .8, s: .05, grow: .1, r: .12, gg: .12, b: .13, a: .25, ty: 2 }); R.part(c[0], c[1], .2, .05, .05, 0, 0, 0, 2, .6, .1, 0); }
    // Waffe + Arme
    const an = this.dead ? 1.6 : this.aim, ca = Math.cos(an), sa = Math.sin(an), sh = P(0, ty + .5), rc = this.recoil * .16, W = WEAPONS[this.weapon], gx = sh[0] + ca * (.46 - rc), gy = sh[1] - .06 + sa * (.46 - rc), gq = Q.z(an), G = (o, u, z, hx, hy2, hz, m, b = 'box', qq) => R.inst(b, gx + ca * o - sa * u * Math.sign(ca || 1), gy + sa * o + ca * u * Math.sign(ca || 1), .26 + z, qq || gq, hx, hy2, hz, .03, m, mi);
    for (const [z, ox] of [[.34, 0], [-.3, .28]]) { const hx = gx + ca * ox, hyy = gy + sa * ox - .02, k = ik(sh[0], sh[1], hx, hyy, .32, .32, -f); R.limb('hi', sh[0], sh[1], z, k[0], k[1], z + .02, .105, MT.skin, mi); R.limb('hi', k[0], k[1], z + .02, k[2], k[3], .24 + (z < 0 ? -.1 : .06), .085, z > 0 ? MT.skin : MT.vest, mi); R.inst('hi', k[2], k[3], .26, gq, .08, .08, .08, .07, MT.vest, mi); }
    const gl = { c: W.col, e: 1.6 + this.recoil * 2 }, cyl = Q.z(an + 1.5708); if (this.weapon === 1) { G(.12, .05, 0, .24, .075, .07, MT.gun); G(-.04, -.09, 0, .05, .1, .05, MT.dark); G(.3, .06, 0, .06, .05, .05, gl); G(.1, .12, 0, .16, .02, .03, gl); }
    else if (this.weapon === 2) { G(.15, .04, 0, .36, .07, .075, MT.gun); R.inst('cyl', gx + ca * .42, gy + sa * .42 + .06, .26, cyl, .05, .28, .05, .01, MT.gray, mi); R.inst('cyl', gx + ca * .42, gy + sa * .42 - .03, .26, cyl, .05, .28, .05, .01, MT.gray, mi); G(.3, -.06, 0, .13, .05, .08, MT.crate); G(.05, .12, 0, .1, .03, .04, gl); }
    else if (this.weapon === 3) { G(.1, 0, 0, .28, .13, .12, MT.gun); for (let i = 0; i < 5; i++) { const a = i * 1.257 + this.ph + Game.t * (this.recoil > 0 ? 30 : 0), o = Math.sin(a) * .07; R.inst('cyl', gx + ca * .55 - sa * o, gy + sa * .55 + ca * o, .26 + Math.cos(a) * .07, cyl, .026, .3, .026, .01, MT.gray, mi); } G(-.02, -.2, 0, .12, .12, .12, MT.dark); G(.12, .15, 0, .16, .025, .05, gl); }
    else { R.inst('cyl', gx + ca * .2, gy + sa * .2, .26, cyl, .13, .5, .13, .03, MT.gun, mi); R.inst('cyl', gx + ca * .7, gy + sa * .7, .26, cyl, .16, .07, .16, .03, MT.red, mi); G(.1, .16, 0, .14, .05, .04, gl); G(0, -.17, 0, .05, .09, .05, MT.dark); }
    R.light(x, y + 1.6, 1.8, 5.5, .75, .85, 1.05, .6);
  }
}

// ---------- Plattformen ----------
class Plat {
  constructor(o) { Object.assign(this, { vx: 0, vy: 0, on: true, t: 0, st: 0, vis: 1 }, o); this.kind = o.t; this.t = 0; this.x0 = o.x; this.y0 = o.y; this.px = o.x; this.on = this.kind !== 'assist'; this.vis = this.on ? 1 : 0; }
  touch() { if (this.kind === 'maybe' && !this.st) { this.st = 1; this.t = Game.T.maybe; Audio2.sfx('beep'); if (!Game.saidMaybe) { Game.saidMaybe = 1; UI.bubble({ x: this.x + this.w / 2, y: this.y, h: -.2 }, 'Ich könnte mich auch irren …', 1.6); } } }
  update(dt) {
    if (this.kind === 'mover') { const L = Math.hypot((this.x2 || this.x0) - this.x0, (this.y2 || this.y0) - this.y0), sp = this.sp * Game.T.mover; this.t += dt * sp / L; const k = .5 - .5 * Math.cos(this.t * Math.PI), nx = lerp(this.x0, this.x2, k), ny = lerp(this.y0, this.y2 === undefined ? this.y0 : this.y2, k); this.vx = (nx - this.x) / dt; this.vy = (ny - this.y) / dt; this.x = nx; this.y = ny; }
    else if (this.kind === 'maybe') { if (this.st === 1) { this.t -= dt; if (this.t <= 0) { this.st = 2; this.on = false; this.t = 2.2; Audio2.sfx('glitch'); } } else if (this.st === 2) { this.t -= dt; if (this.t <= 0) { this.st = 0; this.on = true; } } this.vis = damp(this.vis, this.on ? 1 : 0, 9, dt); }
    else if (this.kind === 'assist') { const want = this.force || Game.T.assistPlat; if (want !== this.on && (want || Math.abs(Game.player.x - this.x) > 8)) { this.on = want; if (want && Math.abs(Game.player.x - this.x) < 18) Audio2.sfx('power'); } this.vis = damp(this.vis, this.on ? 1 : 0, 4, dt); }
  }
  draw() {
    if (this.vis < .04) return; const cx = this.x + this.w / 2, y = this.y - .14, hw = this.w / 2;
    if (this.kind === 'mover') { R.inst('box', cx, y, -.2, Q.id, hw, .14, .9, .06, MT.plate); R.inst('box', cx, y, .68, Q.id, hw - .06, .07, .05, .02, MT.haz); R.inst('cyl', cx, y - .25, -.2, Q.id, .35, .14, .35, .05, MT.dark); R.part(cx, y - .6, -.2, .45, .5, 0, 0, 0, .3, 1, 1.4, 0); R.light(cx, y - .6, .2, 4, 1, 3, 4); }
    else { const m = this.kind === 'maybe' ? { c: [.75, .25, 1.4], e: this.st === 1 ? .5 + .5 * Math.sin(Game.t * 40) : .5 } : MT.holo, mi = -(1 - this.vis) - (this.st === 1 ? .3 : this.kind === 'assist' ? .18 : .1); R.inst('box', cx, y, -.1, Q.id, hw, .14, .75, .05, m, Math.max(-1, mi)); R.light(cx, y + .3, .3, 4.5, m.c[0] * 2.4 * this.vis, m.c[1] * 2.4 * this.vis, m.c[2] * 2.4 * this.vis); if (Math.random() < .12) FX.add(this.x + rnd(this.w), this.y, { vy: rnd(.4, 1.4), l: .6, m: .6, s: .06, r: m.c[0], gg: m.c[1], b: m.c[2], z: rnd(-.5, .6) }); }
  }
}

// ---------- Gegner ----------
const EDEF = { walker: { w: .9, h: 1.6, hp: 3, v: 200, wt: 1 }, drone: { w: .95, h: .9, hp: 2.2, v: 250, wt: 1 }, clip: { w: .6, h: 1.3, hp: 2, v: 150, wt: .8 }, halluz: { w: .85, h: 1.8, hp: 5, v: 400, wt: 1.4 }, turret: { w: .9, h: .9, hp: 4, v: 250, wt: 1 }, heavy: { w: 1.7, h: 2.5, hp: 15, v: 800, wt: 2.2 }, boss: { w: 4, h: 5.4, hp: 150, v: 10000, wt: 4 } };
class Enemy {
  constructor(o) { const d = EDEF[o.t]; Object.assign(this, { x: o.x + .5, y: o.y, vx: 0, vy: 0, f: -1, t: o.t, ceil0: o.ceil, w: d.w, h: d.h, v: d.v, wt: d.wt, sleep: true, min: o.min || 0, cd: rnd(.4, 1), flash: 0, ph: rnd(6), a: rnd(6), see: 0, burst: 0, talk: rnd(1, 5), fake: o.fake, grav: !d.fly && !['drone', 'turret', 'halluz', 'boss', 'karl'].includes(o.t), aim: Math.PI, dead: 0, seen: 0, home: o.x, big: !!d.big || o.t === 'boss' || o.t === 'karl' }); if (o.ceil) this.y -= d.h; }
  wake() { this.sleep = false; const T = Game.T; this.maxHp = this.hp = EDEF[this.t].hp * T.hp * (this.big ? .9 : 1); if (this.fake) this.hp = this.maxHp = .1; this.wakeT = Game.t; if (this.t === 'halluz' && !this.fake) { const n = Dir.c > .6 ? 3 : Dir.c > .25 ? 2 : 1; for (let i = 0; i < n; i++) { const e = new Enemy({ t: 'halluz', x: this.x - .5 + (i % 2 ? 1 : -1) * (1.8 + i * .6), y: this.y, fake: 1 }); e.wake(); Game.enemies.push(e); } } if (this.big) { Game.boss = this; this.atk = 'intro'; this.at = 2.5; this.mem = 22; } }
  update(dt) {
    const p = Game.player, T = Game.T, dx = p.x - this.x, dy = p.y + .9 - (this.y + this.h / 2), d = Math.hypot(dx, dy); this.flash = Math.max(0, this.flash - dt * 6); this.ph += dt; this.cd -= dt;
    if (this.sleep) { if (Math.abs(dx) < 15.5 && Math.abs(dy) < 13) { if (!Dir.spawnOK(this.min)) { this.skip = (this.skip || 0) + dt; return; } if (this.min > 0 && Math.abs(dx) < 9) { return; } if (!this.big || (Game.bossOn)) this.wake(); } return; }
    if (Math.abs(dx) > 26 && !this.big) return; const los = d < 15 && !p.dead && Game.los(this.x, this.y + this.h * .6, p.x, p.y + 1); this.see = los ? this.see + dt : Math.max(0, this.see - dt); if (los) this.seen = 1;
    this.talk -= dt; if (this.talk < 0 && los && d < 11 && !this.fake) { this.talk = rnd(7, 14); if (Game.t - Game.lastTalk > 2.2) { Game.lastTalk = Game.t; UI.bubble(this, pick(Karl.en[this.t]), 2.4); } }
    if (this.grav) this.vy = Math.max(-22, this.vy - GRAV * dt); this['u_' + this.t](dt, p, T, dx, dy, d, los); if (this.dead) return;
    if (this.t !== 'turret' && !this.big) { if (this.grav || !this.fake) moveBody(this, dt); else { this.x += this.vx * dt; this.y += this.vy * dt; } } if (this.y < -3 || Game.level.liqs.some(q => this.x > q.x0 && this.x < q.x1 && this.y < q.y - .3)) { this.die(true); }
    if (!this.fake && !p.dead && Math.abs(dx) < (this.w + p.w) / 2 - .1 && p.y < this.y + this.h - .1 && p.y + p.h > this.y) { p.hurt(T.dmg * (this.t === 'heavy' || this.big ? 1.5 : 1)); if (p.inv > 0 && p.hurtT > .2) { p.vx = Math.sign(dx || 1) * 9; p.vy = 6; } }
  }
  edge() { return this.ground && !Game.solid(this.x + this.f * .7, this.y - .3) && !Game.level.ows.some(o => Math.abs(o.y - this.y) < .2 && this.x + this.f * .6 > o.x && this.x + this.f * .6 < o.x + o.w); }
  fire(ang, sp, d, o = {}) { const T = Game.T; Game.bullets.push(Object.assign({ x: o.x === undefined ? this.x + Math.cos(ang) * this.w * .6 : o.x, y: o.y === undefined ? this.y + this.h * .62 : o.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, l: 4, d, c: [1.8, .35, .2], s: .16, fake: this.fake }, o.b)); if (!this.fake) Audio2.sfx('eshot'); }
  aimAt(p, T, sp) { let tx = p.x, ty = p.y + .95; const oy = this.y + this.h * .62, tm = Math.hypot(tx - this.x, ty - oy) / sp; tx += p.vx * tm * T.lead * .7; return Math.atan2(ty - oy, tx - this.x) + rnd(-1, 1) * T.aimErr; }
  shooter(dt, p, T, los, col, mul = 1) { // Reaktionszeit, Telegraph, Salve
    if (this.burst > 0) { if (this.cd <= 0) { this.burst--; this.cd = this.burst ? .16 : T.fireInt * mul * rnd(.85, 1.2); this.fire(this.aimAt(p, T, T.bSpeed), T.bSpeed, T.dmg, { b: { c: col } }); } }
    else if (los && this.see > T.react && this.cd <= 0) { this.burst = T.burst; this.cd = .28; this.tele = .28; } this.tele = Math.max(0, (this.tele || 0) - dt);
  }
  u_walker(dt, p, T, dx, dy, d, los) { if (los && d < 12) { this.f = Math.sign(dx) || 1; const want = d > 6.5 ? this.f : d < 3.5 ? -this.f : 0; const of = this.f; if (want) { this.f = want; if (this.edge()) this.vx = 0; else this.vx = want * 2.6 * T.speed; this.f = of; } else this.vx = 0; this.shooter(dt, p, T, los, [1.8, .5, .2]); if (this.burst > 0) this.vx = 0; } else { if (this.hitWall || this.edge()) this.f *= -1; this.vx = this.f * 1.6; } }
  u_clip(dt, p, T, dx, dy, d, los) { if (this.ground) { this.vx = damp(this.vx, 0, 12, dt); if (this.seen && this.cd <= 0) { this.f = Math.sign(dx) || 1; this.cd = lerp(1.1, .45, Dir.c) * rnd(.8, 1.3); this.vy = rnd(9, 13.5); this.vx = this.f * Math.min(Math.abs(dx) * 1.4 + 1, 6 * T.speed + 1); const tx = this.x + this.f * 2.6; let safe = false; for (let k = 0; k < 6; k++)if (Game.solid(tx, this.y - .5 - k)) safe = true; if (!safe || Game.level.liqs.some(q => tx > q.x0 && tx < q.x1)) this.vx *= .12; } } }
  u_drone(dt, p, T, dx, dy, d, los) { this.f = Math.sign(dx) || 1; if (this.seen) { const tx = p.x + Math.sin(this.a + Game.t * .6) * 4.5, ty = p.y + 4 + Math.sin(this.a * 2 + Game.t) * 1.1; this.vx = damp(this.vx, clamp((tx - this.x) * 1.3, -5 * T.speed, 5 * T.speed), 3, dt); this.vy = damp(this.vy, clamp((ty - this.y) * 1.5, -4, 4), 3, dt); this.shooter(dt, p, T, los, [.3, 1.2, 1.8], 1.1); } else { this.vx = damp(this.vx, 0, 2, dt); this.vy = Math.sin(Game.t * 2 + this.a) * .4; } }
  u_turret(dt, p, T, dx, dy, d, los) { const want = Math.atan2(dy, dx); let df = want - this.aim; df = Math.atan2(Math.sin(df), Math.cos(df)); if (los) this.aim += clamp(df, -2.5 * dt * T.speed, 2.5 * dt * T.speed); this.f = Math.cos(this.aim) > 0 ? 1 : -1; this.shooter(dt, p, T, los && Math.abs(df) < .4, [1.8, .9, .15], 1.1); }
  u_halluz(dt, p, T, dx, dy, d, los) { this.f = Math.sign(dx) || 1; const gy = Game.groundY(this.x, this.y + 1) + .35 + Math.sin(Game.t * 2 + this.a) * .25; this.vy = clamp((gy - this.y) * 3, -8, 6); const tx = p.x - this.f * (5.5 + Math.sin(this.a) * 2); const nx = this.seen ? clamp((tx - this.x) * 1.2, -3.2, 3.2) * T.speed : 0; this.vx = damp(this.vx, Game.groundY(this.x + Math.sign(nx) * .9, this.y + 1) > this.y - 2.5 ? nx : 0, 4, dt); this.shooter(dt, p, T, los, [1.3, .3, 1.9], 1); }
  u_heavy(dt, p, T, dx, dy, d, los) {
    if (this.seen && !this.act) this.f = Math.sign(dx) || 1; if (los && !this.act && this.cd <= 0 && this.see > T.react * .7) { this.act = Math.random() < .4 && d < 9 && Math.abs(dy) < 2 ? 'charge' : 'spread'; this.actT = 0; Audio2.sfx('charge'); }
    if (this.act) { this.actT += dt; this.vx = 0; if (this.act === 'spread' && this.actT > .65) { const n = Dir.c < .25 ? 2 : Dir.c < .6 ? 3 : 5, a = this.aimAt(p, T, T.bSpeed); for (let i = 0; i < n; i++)this.fire(a + (i - (n - 1) / 2) * .17, T.bSpeed * .9, T.dmg, { b: { c: [1.8, .7, .1], s: .2 } }); this.act = null; this.cd = T.fireInt * 1.15; } else if (this.act === 'charge') { if (this.actT > .6 && this.actT < 1.4 && !this.edge()) { this.vx = this.f * 9 * T.speed; if (Math.random() < .3) FX.smoke(this.x - this.f, this.y + .2, 1, .15, .4); if (this.hitWall) { Game.shake = .3; this.actT = 1.4; } } else if (this.actT >= 1.4) { this.act = null; this.cd = T.fireInt; } } }
    else if (this.seen && d > 5 && !this.edge()) this.vx = this.f * 1.5 * T.speed; else this.vx = 0;
  }
  u_boss(dt, p, T, dx, dy, d) {
    const A = Game.level.arena, hpf = this.hp / this.maxHp, ph = hpf > .66 ? 0 : hpf > .33 ? 1 : 2; this.at -= dt; this.mem -= dt; this.tele = 0; this.beam = 0; if (this.atk !== 'forget') this.f = Math.sign(dx) || 1; this.arm = damp(this.arm || 0, this.atk === 'missile' ? 1 : 0, 5, dt);
    if (this.mem <= 0 && this.atk === 'idle') { this.mem = lerp(17, 30, Dir.c); this.atk = 'forget'; this.at = lerp(5, 3, Dir.c); UI.bubble(this, pick(Karl.en.forget), 3); Karl.say('forget', 3); Audio2.sfx('glitch'); }
    const move = sp => { const tx = clamp(p.x + (this.x > p.x ? 7 : -7), A.x0 + 3, A.x1 - 3); this.vx = clamp(tx - this.x, -1, 1) * sp * T.speed; this.x += this.vx * dt; }; this.vx = 0;
    switch (this.atk) {
      case 'intro': if (this.at <= 0) { this.atk = 'idle'; this.at = 1; } break;
      case 'idle': move(2.2); if (this.at <= 0) { const o = ['spread', 'stomp', 'missile']; if (ph > 0) o.push('laser', 'laser', 'summon'); if (ph > 1) o.push('spread', 'stomp'); let n; do n = pick(o); while (n === this.last); this.last = this.atk = n; this.at = { spread: 2, stomp: 1.6, missile: 1.6, laser: 2.3, summon: 1 }[n]; this.k = 0; if (Math.random() < .5) UI.bubble(this, pick(Karl.en.boss), 2.2); if (n === 'laser' || n === 'stomp') Audio2.sfx('charge'); } break;
      case 'spread': this.k -= dt; if (this.at < 1.5 && this.k <= 0) { this.k = lerp(.55, .3, Dir.c); const a = Math.atan2(p.y + 1 - (this.y + 3.6), dx), n = 3 + ph; for (let i = 0; i < n; i++)this.fire(a + (i - (n - 1) / 2) * .2, T.bSpeed * .85, T.dmg, { x: this.x + this.f * 2, y: this.y + 3.6, b: { c: [1.8, .3, .2], s: .2 } }); } break;
      case 'stomp': this.lift = this.at > .8 ? (1.6 - this.at) * 1.6 : this.at > .6 ? (this.at - .6) * 6.4 : 0; if (this.at <= .6 && !this.k) { this.k = 1; Audio2.sfx('bigboom'); Game.shake = .6; for (const s of [-1, 1]) Game.bullets.push({ x: this.x + s * 2, y: this.y + .35, vx: s * lerp(7, 12, Dir.c), vy: 0, l: 3, d: T.dmg * 1.1, c: [1.8, .8, .2], s: .42, wave: 1 }); FX.smoke(this.x, this.y + .2, 14, .2, 1); } break;
      case 'missile': this.k -= dt; if (this.k <= 0 && this.at > .3) { this.k = .38 - ph * .05; Game.bullets.push({ x: this.x - this.f, y: this.y + 5.2, vx: rnd(-3, 3), vy: 8, l: 4.2, d: T.dmg, c: [1.8, .5, .2], s: .2, home: lerp(1.6, 3.4, Dir.c), hp: .5, sp: T.bSpeed * .8 }); Audio2.sfx('rocket'); } break;
      case 'laser': { const y = A.y + .75; this.ly = y; if (this.at > 1.1) this.tele = 1; else if (this.at > .3) { if (!this.k) { this.k = 1; Audio2.sfx('laser'); } this.beam = 1; Game.shake = Math.max(Game.shake, .1); if (p.y < y + .3 && p.y + p.h > y - .3 && (p.x - this.x) * this.f > 0) p.hurt(T.dmg * 1.3); } break; }
      case 'summon': if (!this.k) { this.k = 1; const n = Game.enemies.filter(e => e.t === 'drone' && !e.dead && !e.sleep).length; for (let i = n; i < 1 + ph; i++) { const e = new Enemy({ t: pick(['drone', 'clip']), x: this.x + (i - 1) * 2.5, y: this.y + 6 }); e.wake(); e.seen = 1; Game.enemies.push(e); FX.boom(e.x, e.y, .4, [.5, .4, 2]); } } break;
      case 'forget': break;
    }
    if (this.atk !== 'idle' && this.at <= 0) { this.atk = 'idle'; this.lift = 0; this.at = lerp(2, .7, Dir.c) - ph * .2; }
  }
  hit(d, x, y) {
    if (this.dead || this.sleep) return; if (this.big) { if (this.atk === 'intro') return; if (this.atk === 'forget') d *= 2.2; this.dealt = (this.dealt || 0) + d; if (this.dealt > this.maxHp * .05) { this.dealt = 0; Dir.onKill(1, 1); } } this.hp -= d; this.flash = 1; this.seen = 1; Audio2.sfx('hit'); FX.spark(x, y, 4, [1.6, 1.1, .4], 8); if (this.hp <= 0) this.die();
  }
  die(env) {
    if (this.dead) return; this.dead = 1; const x = this.x, y = this.y + this.h / 2; if (this.fake) { FX.smoke(x, y, 5, .2, .5); FX.spark(x, y, 24, [1, .3, 1.8], 8); Audio2.sfx('glitch'); Karl.say('halluc'); return; }
    if (!env) { const big = this.t === 'heavy' ? 1.7 : this.big ? 3 : .9; FX.boom(x, y, big, this.t === 'halluz' ? [1.2, .4, 2.2] : [2.6, 1.1, .3]); FX.debris(x, y, this.big ? 60 : this.t === 'heavy' ? 26 : 12, this.t === 'clip' ? [MT.wire] : [MT.white, MT.gray, MT.dark, MT.blue, MT.gold]); Audio2.sfx(this.t === 'heavy' || this.big ? 'bigboom' : 'boom'); Game.slow = this.big ? 1.2 : this.t === 'heavy' ? .14 : .05; }
    Game.score += this.v; Game.st.kills++; const p = Game.player; p.streak++; if (p.streak % 5 === 0) Karl.say('streak'); if (Math.random() < .16 && Game.t - Game.lastQuip > 9) { Game.lastQuip = Game.t; UI.bubble(p, pick(Karl.hero), 2.2, 1); }
    Dir.onKill(this.wt, Game.t - this.wakeT); if (this.big) { Game.bossDead(); return; } const need = 1 - p.hp / 100; if (Math.random() < Game.T.heal * (.35 + need * 1.4)) Game.drop('heal', x, y); else if (Math.random() < .3) Game.drop('ammo', x, y); for (let i = 0, n = this.t === 'heavy' ? 5 : 2; i < n; i++)Game.drop('token', x, y);
  }
  draw() {
    if (this.sleep && (this.min > 0 || this.big)) return; const x = this.x, y = this.y, f = this.f, mi = this.flash > 0 ? this.flash * .8 : this.fake ? -.22 - .12 * Math.sin(Game.t * 9 + this.a) : Game.t - (this.wakeT || -9) < .5 && this.min > 0 ? -(.5 - (Game.t - this.wakeT)) * 1.8 : 0; const I = (b, lx, ly, z, hx, hy, hz, r, m, q = Q.id, t = 0) => R.inst(b, x + lx * f, y + ly, z, q, hx, hy, hz, r, m, mi, t); const eye = this.tele > 0 ? MT.eyeR : MT.eyeY; this['d_' + this.t](I, x, y, f, mi, eye);
  }
  d_walker(I, x, y, f, mi, eye) {
    const wk = Math.abs(this.vx) > .3, b = wk ? Math.abs(Math.sin(this.ph * 9)) * .06 : 0; for (const s of [-1, 1]) { const a = this.ph * 9 + (s > 0 ? Math.PI : 0), fx = wk ? Math.cos(a) * .25 : s * .1, fy = wk ? Math.max(0, Math.sin(a)) * .18 : 0, k = ik(x, y + .6, x + fx, y + fy + .1, .32, .32, -f); R.limb('box', x, y + .6, s * .2, k[0], k[1], s * .2, .07, MT.gray, mi); R.limb('box', k[0], k[1], s * .2, k[2], k[3], s * .2, .08, MT.dark, mi); R.inst('box', k[2] + .06 * f, k[3] - .03, s * .2, Q.id, .18, .07, .12, .04, MT.blue, mi); }
    const q = Q.y(-f * .45); I('hi', 0, .85 + b, 0, .3, .26, .3, .1, MT.blue, q); I('box', .26, .85 + b, .1, .04, .1, .12, .02, eye, q); I('hi', 0, 1.32 + b, 0, .4, .31, .34, .09, MT.white, q); I('box', .3, 1.33 + b, .14, .11, .23, .25, .04, MT.black, q); const sx = .36; for (let i = 0; i < 2; i++)I('box', sx + .02 - i * .04, 1.4 + b, .05 + i * .22, .06, .06, .05, .05, this.tele > 0 ? MT.eyeR : MT.scr, q); I('box', sx - .01, 1.24 + b, .17, .06, .025 + (this.burst ? .04 : 0), .12, .02, this.tele > 0 ? MT.eyeR : MT.scr, q); I('cyl', -.1, 1.75 + b, 0, .02, .16, .02, .01, MT.gray); I('hi', -.1, 1.92 + b, 0, .05, .05, .05, .05, eye); I('cyl', .42, .95 + b, .34, .075, .26, .075, .03, MT.gun, Q.z(Math.PI / 2)); I('box', .1, .98 + b, .34, .1, .1, .09, .05, MT.gray);
  }
  d_drone(I, x, y, f, mi, eye) { const c = .45, t = Math.sin(Game.t * 3 + this.a) * .06, q = Q.mul(Q.z(-this.vx * .06), Q.y(-f * .5)); I('hi', 0, c + t, 0, .36, .34, .36, .33, MT.white, q); I('box', 0, c + t, 0, .39, .07, .39, .06, MT.dark, q); I('hi', .24, c + t, .16, .15, .15, .15, .15, MT.black); I('hi', .31, c + t, .23, .09, .09, .09, .09, eye); for (const s of [-1, 1]) { I('box', s * .55, c + .14 + t, 0, .22, .04, .06, .03, MT.gray, q); I('cyl', s * .74, c + .26 + t, 0, .06, .1, .06, .03, MT.dark); I('box', s * .74, c + .36 + t, 0, .36, .015, .04, .01, MT.gray, Q.y(Game.t * 31 * s + this.a)); } for (let i = 0; i < 3; i++)I('hi', [-.12, .1, -.02][i], c + .25 + t, [.18, .2, .28][i], .06, .05, .05, .05, MT.coffee); I('cyl', .16, c - .34 + t, 0, .05, .13, .05, .02, MT.gun); }
  d_clip(I, x, y, f, mi) { const st = this.ground ? 1 + Math.sin(this.ph * 8) * .04 : 1 + clamp(this.vy * .02, -.2, .25), W = [[.2, .25], [.2, .95], [.12, 1.15], [-.08, 1.15], [-.2, 1.0], [-.2, .12], [-.1, .02], [.05, .02], [.1, .14], [.1, .85], [.02, .95], [-.06, .85], [-.06, .35]], lean = this.vx * -.03; let pr; W.forEach(([a, b], i) => { const p = [x + (a + lean * b) * f, y + b * st + .06]; if (pr) R.limb('box', pr[0], pr[1], .12 - i * .012, p[0], p[1], .12 - i * .012, .05, MT.wire, mi); pr = p; }); for (const s of [-1, 1]) { const ex = x + (.05 + s * .13) * f, ey = y + .88 * st; R.inst('hi', ex, ey, .25, Q.id, .12, .14, .08, .12, MT.eyeW, mi); R.inst('hi', ex + .045 * f, ey, .33, Q.id, .05, .06, .03, .05, MT.black, mi); R.inst('box', ex, ey + .2 + Math.sin(Game.t * 6) * .02, .25, Q.z(-s * .35 * f), .12, .03, .04, .03, MT.black, mi); } }
  d_halluz(I, x, y, f, mi, eye) { const t = Math.sin(Game.t * 2 + this.a) * .05, q = Q.y(-f * .4); I('hi', 0, .62, 0, .34, .55, .32, .2, MT.purple, Q.id, .0 - .35); I('hi', 0, 1.18 + t, 0, .33, .28, .28, .16, MT.purple, q); I('hi', .04, 1.55 + t, 0, .27, .27, .27, .25, MT.purple, q); I('hi', .13, 1.53 + t, .08, .18, .19, .19, .17, MT.black, q); for (let i = 0; i < 3; i++)I('hi', .26, 1.5 + t + [.09, -.02, .02][i], .1 + [.02, .02, .17][i], .05, .05, .04, .04, MT.eyeP); for (const s of [-1, 1]) { const hx = x + f * (.5 + Math.sin(Game.t * 3 + s) * .08), hy = y + 1.05 + s * .06 + t; R.limb('box', x, y + 1.22 + t, s * .3, hx, hy, s * .34, .07, MT.gray, mi); for (let k = 0; k < 6; k++)R.limb('box', hx, hy, s * .34, hx + f * .16, hy + (k - 2.5) * .06, s * .34, .018, MT.white, mi); } R.part(x, y + .1, 0, .5, .35, 0, 0, 0, .7, .2, 1.2, 0); R.light(x, y + .4, .6, 4, 2.2, .6, 3.6); }
  d_turret(I, x, y, f, mi, eye) { const c = this.ceil0 ? .5 : .4; R.inst('cyl', x, y + (this.ceil0 ? .8 : .1), 0, Q.id, .42, .1, .42, .04, MT.gray, mi); R.inst('cyl', x, y + (this.ceil0 ? .65 : .25), 0, Q.id, .16, .2, .16, .04, MT.dark, mi); R.inst('hi', x, y + c + .05, 0, Q.z(this.aim), .34, .28, .3, .16, MT.red, mi); const ca = Math.cos(this.aim), sa = Math.sin(this.aim); for (const s of [-1, 1]) R.inst('cyl', x + ca * .5 - sa * s * .1, y + c + .05 + sa * .5 + ca * s * .1, .12, Q.z(this.aim + 1.5708), .06, .28, .06, .02, MT.gun, mi); R.inst('hi', x + ca * .2, y + c + .05 + sa * .2, .28, Q.id, .1, .1, .08, .08, eye, mi); }
  d_heavy(I, x, y, f, mi, eye) {
    const wk = Math.abs(this.vx) > .2, b = wk ? Math.abs(Math.sin(this.ph * 5)) * .08 : 0, sh = this.act === 'charge' && this.actT < .6 ? rnd(-.05, .05) : 0; x += sh; for (const s of [-1, 1]) { const a = this.ph * 5 + (s > 0 ? Math.PI : 0), fx = wk ? Math.cos(a) * .4 : s * .25, fy = wk ? Math.max(0, Math.sin(a)) * .25 : 0, k = ik(x, y + 1.0, x + fx, y + fy + .18, .5, .5, -f); R.limb('hi', x, y + 1, s * .42, k[0], k[1], s * .42, .16, MT.gray, mi); R.limb('hi', k[0], k[1], s * .42, k[2], k[3], s * .42, .2, MT.dark, mi); R.inst('hi', k[2] + .1 * f, k[3] - .05, s * .42, Q.id, .36, .14, .24, .08, MT.red, mi); }
    const q = Q.y(-f * .35); I('hi', 0, 1.1 + b, 0, .42, .22, .42, .12, MT.dark, q); I('hi', 0, 1.7 + b, 0, .72, .52, .6, .2, MT.red, q); I('box', .55, 1.62 + b, .25, .2, .26, .3, .06, MT.dark, q); for (let i = 0; i < 3; i++)I('box', .68, 1.46 + i * .15 + b, .35, .08, .035, .24, .02, MT.orange, q); I('hi', .18, 2.3 + b, .05, .28, .2, .26, .1, MT.gray, q); I('box', .36, 2.32 + b, .14, .12, .06, .2, .03, eye, q); for (const s of [-1, 1]) { I('hi', -.05, 2.05 + b, s * .68, .34, .3, .24, .14, MT.gray, q); I('cyl', .5, 1.5 + b, s * .74, .17, .5, .17, .05, MT.gun, Q.z(Math.PI / 2)); I('cyl', 1.02, 1.5 + b, s * .74, .13, .03, .13, .02, this.act === 'spread' ? MT.eyeR : MT.dark, Q.z(Math.PI / 2)); I('cyl', -.6, 2.3 + b, s * .3, .09, .35, .09, .03, MT.dark); } if (Math.random() < .1) FX.smoke(x - f * .6, y + 2.8, 1, .08, .2, .4); if (this.act) R.light(x + f, y + 1.6, 1, 5, 6, 2, .5, .5);
  }
  d_boss(I, x, y, f, mi, eye) {
    const L = this.lift || 0, sleepy = this.atk === 'forget', b = Math.sin(Game.t * (sleepy ? 1 : 2.2)) * .08 + L - (sleepy ? .35 : 0), q = Q.y(-f * .35), em = sleepy ? MT.scr : MT.eyeR, wk = Math.abs(this.vx) > .2; for (const s of [-1, 1]) { const a = this.ph * 4 + (s > 0 ? 3.14 : 0), fx = wk ? Math.cos(a) * .7 : s * .6, fy = (wk ? Math.max(0, Math.sin(a)) * .4 : 0) + L * .8, k = ik(x, y + 2 + b, x + fx, y + fy + .4, 1.05, 1.05, -f); R.limb('hi', x, y + 2 + b, s * .95, k[0], k[1], s * .95, .34, MT.gray, mi); R.limb('hi', k[0], k[1], s * .95, k[2], k[3], s * .95, .4, MT.dark, mi); R.inst('hi', k[2] + .2 * f, k[3] - .12, s * .95, Q.id, .8, .3, .5, .16, MT.blue, mi); R.inst('cyl', k[0], k[1], s * .95, Q.x(1.57), .36, .42, .36, .08, MT.gold, mi); }
    I('hi', 0, 2.1 + b, 0, .9, .5, .9, .25, MT.dark, q); I('hi', 0, 3.3 + b, 0, 1.6, 1.05, 1.15, .4, MT.blue, q); I('box', .9, 3.2 + b, .6, .75, .75, .55, .12, MT.dark, q); const core = { c: sleepy ? [.3, 1.6, .5] : [1.8, .3, .12], e: 1.8 + Math.sin(Game.t * 6) * .6 }; I('hi', 1.25, 3.2 + b, .95, .42, .42, .3, .3, core, q); for (let i = 0; i < 4; i++)I('box', -.4, 2.7 + i * .35 + b, 1.14, .5, .06, .08, .03, MT.orange, q); I('hi', .3, 4.65 + b, .1, .75, .5, .65, .2, MT.white, q); I('box', .78, 4.68 + b, .42, .4, .3, .42, .08, MT.black, q); for (let i = 0; i < 2; i++)I('box', .95 - i * .12, 4.76 + b, .52 + i * .32, .16, sleepy ? .03 : .1, .1, .03, em); I('box', .95, 4.5 + b, .7, .12, .03, .28, .02, em, q); I('cyl', .1, 5.4 + b, 0, .04, .3, .04, .02, MT.gray); I('hi', .1, 5.75 + b, 0, .1, .1, .1, .1, em);
    for (const s of [-1, 1]) { I('hi', -.1, 4.05 + b, s * 1.5, .75, .6, .5, .25, MT.gray, q); for (let i = 0; i < 4; i++)I('cyl', -.35 + (i % 2) * .45, 4.75 + b + (this.arm || 0) * .2, s * 1.5 + (i >> 1) * .35 - .17, .14, .26, .14, .04, i % 2 ? MT.red : MT.dark); I('cyl', .9, 3.0 + b, s * 1.6, .34, 1.0, .34, .1, MT.gun, Q.z(Math.PI / 2)); I('cyl', 1.95, 3.0 + b, s * 1.6, .24, .05, .24, .02, this.atk === 'spread' ? MT.eyeR : MT.orange, Q.z(Math.PI / 2)); }
    R.light(x + f * 1.6, y + 3.2 + b, 2, 8, core.c[0] * 5, core.c[1] * 5, core.c[2] * 5, 1); if (sleepy) for (let i = 0; i < 3; i++)R.part(x + Math.cos(Game.t * 3 + i * 2.1) * 1.3, y + 5.6 + Math.sin(Game.t * 6 + i) * .15, .5, .3, .3, 0, 0, 0, 1.5, 1.4, .3, 0);
    if (this.tele || this.beam) { const A = Game.level.arena, x2 = f > 0 ? A.x1 : A.x0, len = Math.abs(x2 - x) / 2, cx = (x + x2) / 2; if (this.tele) R.part(cx, this.ly, .6, len, .05 + .04 * Math.sin(Game.t * 50), 0, 4, 0, 3, .2, .2, 0); else { R.part(cx, this.ly, .6, len, .55, 0, 4, 0, 6, 1, .5, 0); R.part(cx, this.ly, .6, len, .2, 0, 4, 0, 8, 6, 5, 0); for (let i = 0; i < 4; i++)R.light(lerp(x, x2, .15 + i * .25), this.ly, 1, 7, 12, 2, 1, 2); FX.spark(x2, this.ly, 2, [2, .6, .3], 10); } }
  }
}

// ---------- Spiel ----------
// Bosse: Name in der Lebensleiste, K.A.R.L.-Spruch beim Auftauchen und beim Sieg
const BOSSN = { boss: ['T.R.A.F.O. – TONNENSCHWERER RECHEN-APPARAT FÜR OVERKILL', 'boss', 'bossdead'], karl: ['K.A.R.L. – KÜNSTLICH ADAPTIVE RACHE-LOGIK', 'karlboss', 'karldead'] };
const Game = {
  state: 'menu', level: null, player: null, enemies: [], bullets: [], plats: [], items: [], objs: [], t: 0, shake: 0, slow: 0, score: 0, lv: 0, st: {}, gaps: {}, falls: {}, lastTalk: 0, lastQuip: -9, camX: 10, camY: 9, camSnap: 0, T: Dir.T, bossOn: false, boss: null, introT: 0,
  solid(x, y) { return this.level.at(x, y) > 0; },
  los(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .5); for (let i = 1; i < n; i++)if (this.solid(lerp(x0, x1, i / n), lerp(y0, y1, i / n))) return false; return true; },
  groundY(x, y) { for (let k = Math.floor(y); k > 0; k--) if (this.level.at(x, k - 1) && !this.level.at(x, k)) return k; return -5; },
  load(i) {
    this.lv = i; this.gate = 0; this.oc = 0; this.combo = 0; this.comboT = 0; const L = this.level = LEVELS[i](); GRAV = L.grav || 42; buildLevel(L); Object.assign(this, { enemies: [], bullets: [], plats: [], items: [], objs: [], shake: 0, slow: 0, gaps: {}, falls: {}, boss: null, bossOn: false, t: 0, levT: 0, lastTalk: 0, lastQuip: -9, saidMaybe: 0, ended: 0 }); FX.p = []; FX.deb = []; FX.lights = []; this.st = { kills: 0, shots: 0, hits: 0, dmg: 0, deaths: 0, falls: 0, tokens: 0, total: 0, secrets: 0, score0: this.score }; Dir.hist = [];
    for (const o of L.things) { if (EDEF[o.t]) { this.enemies.push(new Enemy(o)); this.st.total++; } else if (['mover', 'maybe', 'assist'].includes(o.t)) this.plats.push(new Plat(o)); else if (['token', 'heal', 'ammo', 'shotgun', 'stream', 'rocket', 'rail', 'key', 'armor'].includes(o.t)) this.items.push({ t: o.t, x: o.x + .5, y: o.y + .2, vx: 0, vy: 0, w: .4, h: .4, a: rnd(6) }); else this.mkObj(o); }
    const old = this.player; this.player = new Player(L.start[0], L.start[1]); if (old && i > 0) { this.player.owned = old.owned; this.player.ammo = old.ammo; this.player.weapon = old.weapon; } this.cp = [...L.start]; this.T = Dir.T; this.camX = L.start[0] + 8; this.camY = 9;
  },
  mkObj(o) { const s = Object.assign({ x: o.x + .5, y: o.y, w: .9, h: .9, hp: 1, a: rnd(6), vy: 0 }, o, { x: o.x + .5 }); if (o.t === 'crate') s.hp = 2; if (o.t === 'barrel') { s.w = .8; s.h = 1.1; } if (o.t === 'check') { s.w = 1; s.h = 3; } if (o.t === 'portal') { s.w = 1.4; s.h = 3; } if (o.t === 'door' || o.t === 'captcha') { s.w = 1; for (let k = 0; k < o.h; k++)this.level.fill(o.x, o.y + k, o.x, o.y + k, SOLID_INV); s.hp = 3; } if (o.t === 'pad') { s.w = 1.6; s.h = .4; } this.objs.push(s); },
  drop(t, x, y) { this.items.push({ t, x, y, vx: rnd(-4, 4), vy: rnd(4, 8), w: .4, h: .4, a: rnd(6), phys: 1, l: t === 'token' ? 10 : 25 }); },
  respawn() { const p = this.player; const n = new Player(this.cp[0], this.cp[1] + .1); Object.assign(n, { owned: p.owned, ammo: p.ammo, weapon: p.weapon, key: p.key, inv: 2, oc: p.oc || 0 }); this.oc = 0; this.combo = 0; this.player = n; this.bullets = []; this.score = Math.max(0, this.score - 250); R.post.glitch = .7; this.camSnap = .6; for (const e of this.enemies) if (!e.dead && !e.big && !e.sleep) { e.see = 0; e.cd = 1.5; } if (this.boss && !this.boss.dead) { this.boss.hp = Math.min(this.boss.maxHp, this.boss.hp + this.boss.maxHp * lerp(.02, .3, Dir.c)); this.boss.atk = 'idle'; this.boss.at = 2; } if (this.bossOn && this.boss) { n.x = this.level.arena.x0 + 3; n.y = this.level.arena.y + .1; } },
  bossDead() { Karl.say((BOSSN[this.boss.t] || BOSSN.boss)[2], 4); Audio2.sfx('bigboom'); this.bullets = []; for (const e of this.enemies) if (!e.dead && !e.sleep) e.die(); this.ended = .01; R.post.flash = 1; },
  finish() { if (this.state !== 'play') return; Audio2.sfx('win'); Karl.say('win', 4); Dir.save(); Store.data.unlocked = Math.max(Store.data.unlocked, Math.min(LEVELS.length, this.lv + 2)); Store.save(); UI.end(); },
  explode(x, y, r, d, mine) { FX.boom(x, y, r * .55); Audio2.sfx('boom'); for (const e of this.enemies) if (!e.dead && !e.sleep) { const q = Math.hypot(e.x - x, e.y + e.h / 2 - y) - e.w / 2; if (q < r) e.hit(d * (1 - .5 * Math.max(0, q) / r), e.x, e.y + e.h / 2); } for (const o of this.objs) if (o.hp > 0 && (o.t === 'barrel' || o.t === 'crate' || o.t === 'camera') && Math.hypot(o.x - x, o.y + .5 - y) < r + .3 && !o.boom) { o.boom = .12; } const p = this.player, q = Math.hypot(p.x - x, p.y + .9 - y); if (q < r * .9) p.hurt(this.T.dmg * (mine ? .5 : 1.2)); },
  hitObj(o, d) {
    o.hp -= d; FX.spark(o.x, o.y + o.h / 2, 5, [1.6, 1, .4]); if (o.hp > 0) { Audio2.sfx('clank'); return; } if (o.gone) return; o.gone = true; const x = o.x, y = o.y + o.h / 2;
    if (o.t === 'crate') { FX.debris(x, y, 12, [MT.crate, MT.crate2, MT.dark]); FX.smoke(x, y, 4, .2, .4); Audio2.sfx('boom'); const p = this.player; const r = Math.random(); this.drop(p.hp < 60 && r < .6 ? 'heal' : r < .4 ? 'ammo' : 'token', x, y); this.drop('token', x, y); } if (o.t === 'barrel') { this.explode(x, y, 3.4, 8, 0); FX.debris(x, y, 10, [MT.barrel, MT.dark]); Karl.say('barrel'); } if (o.t === 'camera') { FX.boom(x, y, .5); FX.debris(x, y, 8, [MT.white, MT.dark]); Audio2.sfx('boom'); this.score += 500; Karl.say('camera', 2); } if (o.t === 'captcha') { for (let k = 0; k < 4; k++) { this.level.g[(o.y + k) * this.level.w + Math.floor(o.x)] = 0; FX.boom(o.x, o.y + k + .5, .5, [.3, 1.4, 2]); } Audio2.sfx('door'); Karl.say('captcha', 2); }
  },
  collect(i) {
    const p = this.player, P = (t) => UI.pop(i.x, i.y + .5, t); switch (i.t) {
      case 'token': this.score += 50; this.st.tokens++; Audio2.sfx('token'); break;
      case 'heal': if (p.hp >= 100) return false; p.hp = Math.min(100, p.hp + 25); Audio2.sfx('power'); P('+25 Kaffee'); Karl.say('heal', .5); break;
      case 'armor': p.armor = Math.min(100, p.armor + 50); Audio2.sfx('power'); P('Firewall +50'); break;
      case 'ammo': { const o = [2, 3, 4, 5].filter(w => p.owned[w]); if (!o.length) { this.score += 100; P('+100'); } else { const w = pick(o); p.ammo[w] += [0, 0, 8, 50, 3, 6][w]; P('+' + WEAPONS[w].n); } Audio2.sfx('power'); break; }
      case 'shotgun': case 'stream': case 'rocket': case 'rail': { const w = { shotgun: 2, stream: 3, rocket: 4, rail: 5 }[i.t]; p.owned[w] = 1; p.ammo[w] += [0, 0, 14, 110, 6, 12][w]; p.sel(w); Audio2.sfx('power'); P(WEAPONS[w].n + '!'); Karl.say('weapon', 1.5); break; }
      case 'key': p.key = true; Audio2.sfx('check'); P('API-KEY'); Karl.say('key', 2); break;
    } FX.spark(i.x, i.y, 10, [1.6, 1.2, .4], 6); return true;
  },
  step(dt) {
    const p = this.player, L = this.level; this.t += dt; this.levT += dt; this.T = Dir.T; Dir.tick(dt); p.update(dt);
    const ek = this.oc > 0 ? .35 : 1, dt0 = dt; for (const q of this.plats) q.update(dt); for (const e of this.enemies) if (!e.dead) e.update(dt * ek);
    if (p.dead > 1.7) { this.respawn(); return; }
    // Geschosse
    for (let i = this.bullets.length; i--;) {
      const b = this.bullets[i], dt = b.mine ? dt0 : dt0 * ek; b.l -= dt; let gone = b.l <= 0; if (b.home && b.l < 3.6) { const a = Math.atan2(p.y + .9 - b.y, p.x - b.x), v = Math.atan2(b.vy, b.vx); let d = Math.atan2(Math.sin(a - v), Math.cos(a - v)); const na = v + clamp(d, -b.home * dt, b.home * dt), s = damp(Math.hypot(b.vx, b.vy), b.sp, 3, dt); b.vx = Math.cos(na) * s; b.vy = Math.sin(na) * s; }
      if ((b.rocket || b.home) && Math.random() < dt * 60) FX.add(b.x, b.y, { l: .5, m: .5, s: .14, grow: .7, ty: 2, r: .35, gg: .22, b: .15, a: .4, z: .1 }); if (b.wave && Math.random() < dt * 70) FX.add(b.x, b.y - .3, { vy: rnd(2, 5), l: .35, m: .35, s: .3, r: 2, gg: .8, b: .2 });
      const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / .22)); for (let k = 0; k < n && !gone; k++) {
        b.x += b.vx * dt / n; b.y += b.vy * dt / n; if (this.solid(b.x, b.y)) { gone = true; if (b.rocket || b.home) this.explode(b.x, b.y, 2.6, b.mine ? b.d : 0, b.mine); else { FX.spark(b.x, b.y, 4, b.c, 6); }
          for (const o of this.objs) if (b.mine && o.t === 'captcha' && !o.gone && Math.abs(b.x - o.x) < .8) this.hitObj(o, b.d); break; }
        if (b.mine) {
          for (const e of this.enemies) if (!e.dead && !e.sleep && hitBox(e, b.x, b.y, b.s * .7)) { if (b.pierce) { if (!b.hs.has(e)) { b.hs.add(e); if (!b.tag.h) { b.tag.h = 1; this.st.hits++; } e.hit(b.d, b.x, b.y); } continue; } gone = true; if (!b.tag.h) { b.tag.h = 1; this.st.hits++; } if (b.rocket) this.explode(b.x, b.y, 2.6, b.d, 1); else e.hit(b.d, b.x, b.y); break; }
          if (!gone) for (const o of this.objs) if (!o.gone && o.hp > 0 && (o.t === 'crate' || o.t === 'barrel' || o.t === 'camera') && hitBox(o, b.x, b.y, .08)) { gone = true; if (!b.tag.h) { b.tag.h = 1; this.st.hits++; } if (b.rocket) this.explode(b.x, b.y, 2.6, b.d, 1); else this.hitObj(o, b.d); break; }
          if (!gone) for (const h of this.bullets) if (h.home && !h.dead && Math.hypot(h.x - b.x, h.y - b.y) < .5) { h.dead = 1; gone = true; FX.boom(h.x, h.y, .5); Audio2.sfx('boom'); break; }
        } else if (!p.dead && hitBox(p, b.x, b.y, b.s * .5)) { if (b.fake) { gone = true; FX.spark(b.x, b.y, 8, b.c, 4); } else if (p.inv <= 0 || b.home) { gone = true; if (b.home) this.explode(b.x, b.y, 1.6, 0); else p.hurt(b.d); } }
      } if (b.dead) gone = true; if (gone) this.bullets.splice(i, 1);
    }
    // Items
    for (let i = this.items.length; i--;) { const o = this.items[i]; o.a += dt * 3; if (o.l !== undefined) { o.l -= dt; if (o.l <= 0) { this.items.splice(i, 1); continue; } } const dx = p.x - o.x, dy = p.y + .85 - o.y, d = Math.hypot(dx, dy); if (o.phys) { if (o.t === 'token' && d < 4 && o.l < 9.4) { o.vx = dx / d * 13; o.vy = dy / d * 13; o.x += o.vx * dt; o.y += o.vy * dt; } else { o.vy -= 30 * dt; moveBody(o, dt); if (o.ground) o.vx = damp(o.vx, 0, 8, dt); } } else if (o.t === 'token' && d < 2 && !p.dead) { o.x += dx * dt * 8; o.y += dy * dt * 8; } if (!p.dead && Math.abs(dx) < .75 && Math.abs(dy) < 1.15 && this.collect(o)) this.items.splice(i, 1); }
    // Objekte
    for (const o of this.objs) {
      if (o.gone) continue; const near = Math.abs(p.x - o.x) < (o.w + p.w) / 2 && p.y < o.y + o.h && p.y + p.h > o.y - .05; if (o.boom) { o.boom -= dt; if (o.boom <= 0) { o.boom = 0; this.hitObj(o, 9); continue; } }
      if (o.t === 'crate' || o.t === 'barrel') { const under = this.objs.some(q => q !== o && !q.gone && (q.t === 'crate' || q.t === 'barrel') && Math.abs(q.x - o.x) < .8 && o.y - q.y > .3 && o.y - q.y < 1.02); if (!under && !this.solid(o.x, o.y - .03)) { o.vy -= 30 * dt; o.y += o.vy * dt; if (this.solid(o.x, o.y)) { o.y = Math.floor(o.y) + 1; o.vy = 0; } } else o.vy = 0; }
      if (o.t === 'check' && near && !o.on) { o.on = true; this.cp = [o.x, o.y]; p.hp = Math.min(100, p.hp + 30); Dir.onCheckpoint(p.hp / 100); Dir.save(); Audio2.sfx('check'); Karl.say('check', 1.5); UI.pop(o.x, o.y + 3, 'BACKUP ERSTELLT'); FX.spark(o.x, o.y + 2, 30, [.3, 1.6, .6], 8); }
      if (o.t === 'door') { if (Math.abs(p.x - o.x) < 2 && Math.abs(p.y - o.y) < 3) { if (p.key) { o.gone = true; p.key = false; for (let k = 0; k < o.h; k++) { this.level.g[(o.y + k) * this.level.w + Math.floor(o.x)] = 0; FX.spark(o.x, o.y + k + .5, 14, [.3, .8, 2]); } Audio2.sfx('door'); R.post.shocks.push({ x: o.x, y: o.y + 2, t: 0, p: .02 }); } else if (!(o.said > this.t - 8)) { o.said = this.t; Karl.say('locked', 2); } } }
      if (o.t === 'pad' && near && p.vy <= 0 && !p.dead) { p.vy = 27; p.jumps = 1; p.padded = true; p.coy = 0; p.ground = false; Audio2.sfx('pad'); FX.spark(o.x, o.y + .3, 20, [.3, 1.6, .8], 9); o.sq = 1; } if (o.t === 'pad') o.sq = damp(o.sq || 0, 0, 5, dt);
      if (o.t === 'secret' && Math.abs(p.x - o.x) < 2 && Math.abs(p.y - o.y) < 2) { o.gone = true; this.st.secrets++; this.score += 1000; Karl.say('secret', 2); UI.pop(p.x, p.y + 2, 'GEHEIMNIS +1000'); }
      if (o.t === 'portal' && near && p.ground) this.finish();
    }
    this.stepX(dt);
    if (L.arena && !this.bossOn && p.x > L.arena.x0 + 3) { this.bossOn = true; const b = this.enemies.find(e => e.big), gx = L.arena.gate || 173; b.wake(); L.fill(gx, L.arena.y, gx, L.h - 1, SOLID_INV); this.gate = 1; const bn = BOSSN[b.t] || BOSSN.boss; Karl.say(bn[1], 3); $('bossn').textContent = bn[0]; Audio2.boss = true; Audio2.sfx('door'); this.cp = [L.arena.x0 + 3, L.arena.y]; }
    if (this.ended) { this.ended += dt; if (Math.random() < dt * 5 && this.ended < 3) { FX.boom(this.boss.x + rnd(-2, 2), this.boss.y + rnd(5), 1.2); Audio2.sfx('boom'); } if (this.ended > 4.5) { this.ended = 0; this.finish(); } }
    if (this.st.shots > 45 && this.st.hits / this.st.shots < .22 && !this.saidMiss) { this.saidMiss = 1; Karl.say('miss', 1.5); }
    FX.update(dt); const hot = this.enemies.some(e => !e.dead && !e.sleep && e.see > 0); Audio2.intensity = damp(Audio2.intensity, hot ? 1 : 0, hot ? 2 : .25, dt);
  },
  camera(dt) {
    const p = this.player, L = this.level; if (this.state === 'menu') { this.mt = (this.mt || 0) + dt; this.camX = 34 + Math.sin(this.mt * .07) * 20; this.camY = 9.6; R.setCam(this.camX, this.camY, 25); return; } const D = this.dist || 27;
    let tx = p.x + p.f * 2.2 + clamp(p.vx * .22, -2, 2), ty = p.y + 2.6; if (this.bossOn && !this.ended) { tx = lerp(p.x, this.boss.x, .35); ty = Math.max(ty, L.arena.y + 4.6); } const hw = .2685 * D * R.aspect; tx = clamp(tx, hw - .5, L.w - hw + .5); ty = clamp(ty - (27 - D) * .12, .2667 * D, L.h - 4); const k = this.camSnap > 0 ? 8 : 4; this.camSnap -= dt; this.camX = damp(this.camX, tx, k, dt); this.camY = damp(this.camY, ty, p.vy < -14 ? 8 : 3.6, dt); this.shake = Math.max(0, this.shake - dt * (.5 + this.shake * 2.2)); const s = this.shake; R.setCam(this.camX, this.camY, D, rnd(-s, s), rnd(-s, s));
  },
  draw(dt) {
    const L = this.level, cx = this.camX, t = this.t; R.props(L.props, cx); for (const l of L.lights) if (Math.abs(l[0] - cx) < 20) R.light(...l);
    for (const c of L.cones) if (Math.abs(c[0] - cx) < 20) R.part(c[0], c[1], c[2], c[3], c[4], 0, 3, 0, c[5], c[6], c[7], 0); for (const f of L.fans) if (Math.abs(f[0] - cx) < 22) { R.inst('cyl', f[0], f[1], f[2], Q.x(1.5708), f[3], .12, f[3], .05, MT.dark); for (let i = 0; i < 4; i++)R.inst('box', f[0], f[1], f[2] + .2, Q.z(t * 2.5 + i * .785), f[3] * .9, .13, .03, .02, MT.gray); R.inst('cyl', f[0], f[1], f[2] + .25, Q.x(1.5708), .25, .1, .25, .04, MT.red); }
    for (const p of this.plats) if (Math.abs(p.x - cx) < 18) p.draw(); for (const e of this.enemies) if (!e.dead && Math.abs(e.x - cx) < 20) e.draw(); if (this.state !== 'menu') this.player.draw();
    for (const o of this.objs) if (!o.gone && Math.abs(o.x - cx) < 18) this.drawObj(o, t);
    if (this.gate) { const A = L.arena; for (let k = 0; k < 10; k++)R.inst('box', (A.gate || 173) + .5, A.y + .5 + k, 0, Q.id, .16, .46, .5, .05, MT.shield, -.3); R.light(173, 11, 1, 7, 1, 3, 6); }
    for (const i of this.items) if (Math.abs(i.x - cx) < 18 && !(i.l < 2 && Math.sin(t * 20) > 0)) this.drawItem(i, t);
    this.drawX(t); for (const b of this.bullets) { const a = Math.atan2(b.vy, b.vx), c = b.c; if (b.rocket || b.home) { R.inst('cyl', b.x, b.y, .1, Q.z(a - 1.5708), .12, .3, .12, .06, b.mine ? MT.red : MT.gray, 0, -.3); R.part(b.x - Math.cos(a) * .4, b.y - Math.sin(a) * .4, .1, .5, .3, a, 0, 0, 3, 1.2, .3, 0); } else if (b.wave) { R.part(b.x, b.y, .3, .9, .9, 0, 0, 0, 3, 1.2, .3, 0); } else { const l = b.pierce ? 1.5 : b.mine ? .5 : b.s * 1.6; R.part(b.x, b.y, .1, l * 1.5, b.s * 3, a, 0, 0, c[0] * (b.fake ? .5 : 1.4), c[1] * (b.fake ? .5 : 1.4), c[2] * (b.fake ? .5 : 1.4), 0); R.part(b.x, b.y, .12, l * .7, b.s * 1.1, a, 0, 0, 3, 3, 3, 0); } if (!b.fake) R.light(b.x, b.y, .8, 3.6, c[0] * 2.5, c[1] * 2.5, c[2] * 2.5, .05); }
    // Wetter
    const k = L.theme.kind, n = k === 0 ? 70 : 34; for (let i = 0; i < n; i++) { const h = Math.sin(i * 127.1) * 43758.5, r1 = h - Math.floor(h), h2 = Math.sin(i * 311.7) * 1543.5, r2 = h2 - Math.floor(h2), z = -4 + r2 * 7, W = 30; if (k === 0) { let x = (r1 * 60 + t * 1.5) % W, y = 18 - (r2 * 40 + t * (19 + r1 * 8)) % 18; x = cx - 15 + ((x - cx % W + W * 2) % W); R.part(x, this.camY - 9 + y, z, .4, .013, -1.49, 0, 0, .3, .33, .42, 0); } else { const up = k === 2; let x = r1 * 90 + Math.sin(t * .7 + i) * 1.5; x = cx - 15 + ((x - cx) % W + W) % W; const y = this.camY - 9 + (up ? (r2 * 40 + t * (1 + r1 * 2)) % 18 : 18 - (r2 * 40 + t * .3) % 18), f = .5 + .5 * Math.sin(t * 3 + i); if (up) R.part(x, y, z, .05, .05, 0, 0, 0, 2.2 * f, .7 * f, .1, 0); else R.part(x, y, z, .04, .04, 0, 0, 0, .2 * f, .5 * f, .6 * f, 0); } }
    FX.draw();
  },
  drawItem(i, t) {
    const y = i.y + (i.phys ? 0 : Math.sin(t * 2.5 + i.a * .1 + i.x) * .08), q = Q.y(i.a), x = i.x; const gl = (r, g, b, s = .7) => { R.part(x, y, -.1, s, s, 0, 0, 0, r, g, b, 0); if (i.t !== 'token') R.light(x, y, .8, 3.5, r * 5, g * 5, b * 5); };
    switch (i.t) {
      case 'token': R.inst('cyl', x, y, 0, Q.mul(q, Q.x(1.5708)), .2, .045, .2, .03, MT.token); R.inst('box', x, y, 0, q, .05, .11, .06, .02, MT.orange); gl(.18, .11, .02, .45); break;
      case 'heal': R.inst('cyl', x, y, 0, q, .2, .24, .2, .04, MT.cup, 0, .15); R.inst('cyl', x, y + .23, 0, q, .19, .02, .19, .01, MT.coffee); R.inst('box', x, y, 0, q, .28, .08, .04, .03, MT.red); gl(.5, .12, .06); if (Math.random() < .06) FX.add(x, y + .3, { vy: .8, l: .9, m: .9, s: .12, grow: .2, r: .2, gg: .2, b: .2, a: .2, ty: 2 }); break;
      case 'ammo': R.inst('box', x, y, 0, q, .26, .18, .18, .04, MT.gray); R.inst('box', x, y + .02, 0, q, .27, .05, .19, .02, MT.green); gl(.08, .4, .12); break;
      case 'armor': R.inst('box', x, y, 0, q, .24, .3, .08, .08, MT.blue, 0, .3); R.inst('box', x, y, 0, q, .12, .16, .1, .05, MT.shield); gl(.1, .3, .7); break;
      case 'key': R.inst('box', x, y + .16, 0, q, .18, .18, .07, .08, MT.gold); R.inst('box', x, y + .16, 0, q, .08, .08, .09, .03, MT.shield); R.inst('box', x, y - .16, 0, q, .05, .24, .05, .03, MT.gold); R.inst('box', x, y - .3, 0, q, .14, .04, .05, .02, MT.gold); gl(.7, .5, .1, 1.2); break;
      default: { const w = { shotgun: 2, stream: 3, rocket: 4, rail: 5 }[i.t], c = WEAPONS[w].col; R.inst('box', x, y, 0, q, .5, .1, .1, .04, MT.gun); R.inst('cyl', x, y + .04, 0, Q.mul(q, Q.z(1.5708)), w === 4 ? .15 : .09, .5, w === 4 ? .15 : .09, .02, MT.gray); R.inst('box', x, y - .16, 0, q, .08, .14, .07, .03, MT.dark); R.inst('box', x, y + .13, 0, q, .2, .03, .05, .02, { c, e: 2 }); gl(c[0] * .4, c[1] * .4, c[2] * .4, 1.2); }
    }
  },
  drawObj(o, t) {
    const x = o.x, y = o.y; switch (o.t) {
      case 'crate': R.inst('box', x, y + .45, 0, Q.id, .45, .45, .45, .05, MT.crate2); for (const s of [-1, 1]) { R.inst('box', x + s * .38, y + .45, .02, Q.id, .08, .46, .46, .03, MT.crate); } R.inst('box', x, y + .45, .44, Q.z(.78), .5, .05, .03, .02, MT.gray); break;
      case 'barrel': R.inst('cyl', x, y + .55, 0, Q.id, .38, .55, .38, .05, MT.barrel); for (const h of [.2, .9]) R.inst('cyl', x, y + h, 0, Q.id, .41, .04, .41, .03, MT.gray); R.inst('cyl', x, y + .55, 0, Q.id, .39, .12, .39, .02, MT.haz); R.inst('box', x, y + 1.12, 0, Q.id, .08, .03, .08, .02, MT.orange); break;
      case 'camera': { const a = Math.sin(t * .8 + o.a) * .5 - 1.0, d = Math.atan2(this.player.y + 1 - y, this.player.x - x), an = Math.abs(this.player.x - x) < 9 ? d : a; R.inst('box', x, y + .9, -.9, Q.id, .06, .4, .06, .03, MT.gray); R.inst('box', x, y + .5, 0, Q.z(an), .34, .18, .2, .06, MT.white); R.inst('cyl', x + Math.cos(an) * .4, y + .5 + Math.sin(an) * .4, 0, Q.z(an + 1.57), .14, .12, .14, .04, MT.dark); R.inst('hi', x + Math.cos(an) * .5, y + .5 + Math.sin(an) * .5, 0, Q.id, .08, .08, .08, .08, Math.sin(t * 5) > 0 ? MT.eyeR : MT.red); break; }
      case 'check': { const m = o.on ? MT.green : MT.shield; R.inst('cyl', x, y + .1, -.5, Q.id, .8, .1, .5, .05, MT.gray); R.inst('box', x, y + 1.2, -1.1, Q.id, .5, 1.2, .2, .08, { c: [.7, .75, .85], l: 2 }); R.inst('box', x, y + 1.75, -.88, Q.id, .36, .3, .04, .03, MT.black); R.inst('box', x, y + 1.75, -.84, Q.id, .28, .05 + .03 * Math.sin(t * 4), .02, .02, m); R.inst('cyl', x, y + 2.6 + Math.sin(t * 2) * .06, -.8, Q.y(t), .3, .05, .3, .03, m); R.part(x, y + 1.2, -.4, .7, 1.4, 0, 3, 0, m.c[0] * .25, m.c[1] * .25, m.c[2] * .25, 0); R.light(x, y + 1.8, .4, 5, m.c[0] * 3, m.c[1] * 3, m.c[2] * 3); break; }
      case 'door': case 'captcha': { const m = o.t === 'door' ? { c: [1.5, .25, .15], e: 1.2 } : MT.shield; for (let k = 0; k < o.h; k++)for (const z of [-1.4, 0]) R.inst('box', x, y + k + .5, z, Q.id, .1, .49, .6, .04, m, -.28); R.inst('box', x, y + .08, -.3, Q.id, .4, .08, 1, .04, MT.gray); R.inst('box', x, y + o.h - .08, -.3, Q.id, .4, .08, 1, .04, MT.gray); if (o.t === 'captcha') { R.inst('box', x - .25, y + 2, .4, Q.id, .1, .4, .4, .05, MT.white); R.inst('box', x - .34, y + 2, .4, Q.id, .04, .25, .25, .03, MT.black); } R.light(x, y + 2, 1, 6, m.c[0] * 3.5, m.c[1] * 3.5, m.c[2] * 3.5); break; }
      case 'pad': R.inst('cyl', x, y + .1, 0, Q.id, .8, .1, .6, .05, MT.gray); R.inst('cyl', x, y + .22 + (o.sq || 0) * .5, 0, Q.id, .65, .08, .5, .05, MT.green); R.part(x, y + 1.2, 0, .6, 1, 3.14, 3, 0, .1, .5, .25, 0); R.light(x, y + .8, .6, 4, 1, 5, 2); break;
      case 'portal': for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * .8; R.inst('box', x + Math.cos(a) * 1.35, y + 1.7 + Math.sin(a) * 1.6, -.7, Q.z(a), .13, .3, .25, .06, i % 2 ? MT.gray : MT.shield); } R.part(x, y + 1.7, -.7, 1.5, 1.8, t, 2, .3, .3, .9, 1.8, .3); R.part(x, y + 1.7, -.6, 1.1, 1.3, -t * 1.6, 2, .7, .8, .5, 1.6, .1); R.light(x, y + 1.7, .6, 9, 3, 7, 14); if (Math.random() < .4) { const a = rnd(6.28); FX.add(x + Math.cos(a) * 1.8, y + 1.7 + Math.sin(a) * 1.8, { vx: -Math.cos(a) * 2, vy: -Math.sin(a) * 2, l: .8, m: .8, s: .07, r: .5, gg: 1.4, b: 2.4, z: -.5 }); } break;
    }
  }
};
