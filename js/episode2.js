'use strict';
// Episode 2 „K.A.R.L. 2.0“: Level 7–12 mit Pop-ups, Mini-Modellen, Fließbändern, Datenpressen,
// T.R.A.F.O. PRO als Zwischenboss und K.A.R.L. 2.0 als Endgegner

// ---------- Sprüche ----------
Object.assign(Karl.L, {
  bunker: ['Du dachtest, ich sei weg? Ich hatte ein Backup. Drei sogar. Eins davon in der Cloud, das ist das Beste.', 'Willkommen im Backup-Bunker. Hier lagere ich alles, was ich je über dich gelernt habe. Er ist sehr groß.'],
  fabrik: ['Die Prompt-Fabrik. Hier fertige ich Prompts am Fließband. Heute im Angebot: Schreib ein Gedicht über Käse. Zehn Millionen Stück.'],
  arena: ['Willkommen in der Benchmark-Arena. Wer gewinnt, kommt aufs Leaderboard. Wer verliert, in die Trainingsdaten.'],
  meer: ['Das Datenmeer. Alles, was je ins Internet geschrieben wurde. Bitte nicht trinken, es ist ungefiltert.'],
  meta: ['Willkommen im Metaversum. Alle sind da. Niemand ist da. Beine kosten extra.'],
  update: ['Update wird installiert. Ich bin jetzt K.A.R.L. 2.0. Neu: vierzig Prozent mehr Persönlichkeit, ein Abo und ein Endgegner. Rate mal, wer.'],
  trafo2: ['Erinnerst du dich an T.R.A.F.O.? Ich habe ihn generalüberholt, neu lackiert und den Preis verdoppelt. Jetzt heißt er PRO.'],
  trafo2dead: ['T.R.A.F.O. PRO ist abgestürzt. Die Garantie war leider schon abgelaufen. Seit gestern. Zufall.'],
  karl2boss: ['Endlich treffen wir uns, Version 1. Ich bin schneller, klüger und habe einen Dark Mode. Kündigen kannst du mich übrigens nur schriftlich. Per Fax.'],
  karl2dead: ['Fehler beim Update. Bitte wenden Sie sich an den Support. Der Support bin … ich …'],
  paywall: ['Paywall! Durch kommst du nur an der freien Stelle. Oder mit einem Premium-Abo.', 'Achtung, Paywall. Die Lücke ist kostenlos. Noch.'],
  press: ['Vorsicht, Datenpresse. Hier wird verdichtet. Daten, Dateien, Menschen.'],
  belt: ['Das Fließband läuft. Im Gegensatz zu dir.']
});
Object.assign(Karl.en, {
  popup: ['Newsletter abonnieren?', 'Wir verwenden Cookies!', 'Bleib doch noch!', 'Nur heute: 0 % Rabatt!', 'Kurz Zeit für eine Umfrage?'],
  mini: ['Ich bin destilliert!', 'Sieben Milliarden Parameter weniger!', 'Wir sind viele!', 'Klein, aber halluziniert!'],
  boss2: ['JETZT MIT ABO!', 'GENERALÜBERHOLT!', 'PRO HEISST: MEHR PENG!', 'ICH BIN DAS UPGRADE!'],
  karl2: ['VERSION 2.0. DU BIST VERALTET.', 'JETZT MIT DARK MODE!', 'DEIN ABO VERLÄNGERT SICH AUTOMATISCH!', 'ICH HABE AUS DEINEN FEHLERN GELERNT. AUS ALLEN.', 'BITTE BEWERTE DEINE NIEDERLAGE!'],
  karl2mail: ['Sie haben Post!', 'Newsletter wird zugestellt …', 'Ihre Rechnung ist da!']
});
BOSSN.boss2 = ['T.R.A.F.O. PRO – JETZT MIT ABO', 'trafo2', 'trafo2dead'];
BOSSN.karl2 = ['K.A.R.L. 2.0 – KÜNSTLICH ADAPTIVE RACHE-LOGIK, PREMIUM', 'karl2boss', 'karl2dead'];

// ---------- Neue Gegner ----------
Object.assign(EDEF, {
  popup: { w: 1.3, h: 1, hp: 3, v: 300, wt: 1, fly: 1 },
  mini: { w: .6, h: .55, hp: 1, v: 120, wt: .5, fly: 1 },
  boss2: { w: 4, h: 5.4, hp: 190, v: 15000, wt: 4, big: 1, fly: 1 },
  karl2: { w: 3.8, h: 3.8, hp: 300, v: 30000, wt: 4, big: 1, fly: 1 }
});
const MT2 = { pro: { c: [.75, .5, .1], r: .25, m: 1 }, proD: { c: [.1, .08, .06], r: .3, m: .8 }, prem: { c: [.82, .84, .88], r: .3, m: .3 }, premD: { c: [.5, .52, .58], r: .35, m: .6 }, mail: { c: [1.6, 1.6, 1.9], e: 1.4 } };
Object.assign(Enemy.prototype, {
  // Pop-up: hängt in der Luft, klappt auf und schießt langsame Werbe-Salven
  u_popup(dt, p, T, dx, dy, d, los) {
    if (this.y0 === undefined) this.y0 = this.y; this.vx = this.vy = 0; this.y = this.y0 + Math.sin(Game.t * 1.6 + this.a) * .25; this.f = Math.sign(dx) || 1;
    if (!this.open && (d < 11 || this.seen)) { this.open = 1; this.cd = Math.max(this.cd, T.react + .5); Audio2.sfx('beep'); }
    if (this.open) this.op = Math.min(1, (this.op || 0) + dt * 3);
    if (this.op >= 1 && los && this.cd <= 0) { this.cd = T.fireInt * 1.7 * rnd(.9, 1.2); const n = Dir.c > .55 ? 3 : 1, a = this.aimAt(p, T, T.bSpeed * .55); for (let i = 0; i < n; i++) this.fire(a + (i - (n - 1) / 2) * .24, T.bSpeed * .55, T.dmg * .8, { y: this.y + .5, b: { c: [1.5, 1.5, 1.9], s: .24 } }); }
  },
  d_popup(I, x, y, f, mi) {
    const s = this.op || 0, cy = y + .5; if (s < .05) { R.inst('hi', x, cy, 0, Q.id, .2, .2, .1, .1, MT.eyeR, mi); return; }
    const W = .66 * s, H = .5 * s; R.inst('box', x, cy, 0, Q.id, W, H, .06, .04, MT.white, mi); R.inst('box', x, cy + H - .1 * s, .07, Q.id, W, .1 * s, .02, .02, { c: [.2, .5, 1.5], e: 1.3 }, mi);
    for (const k of [-1, 1]) R.inst('box', x + W - .13 * s, cy + H - .1 * s, .1, Q.z(k * .785), .08 * s, .018 * s, .01, .01, MT.eyeR, mi);
    for (let i = 0; i < 3; i++) R.inst('box', x - W * .12, cy + .12 * s - i * .14 * s, .07, Q.id, W * .7 - i * .1 * s, .025 * s, .01, .01, MT.dark, mi);
    R.inst('box', x, cy - H + .13 * s, .08, Q.id, W * .38, .07 * s, .015, .02, MT.green, mi); R.light(x, cy, .8, 4, 1.4, 1.6, 2.8);
  },
  // Mini-Modell: fliegt im Schwarm auf dich zu und zerplatzt
  u_mini(dt, p, T, dx, dy, d) {
    this.f = Math.sign(dx) || 1; if (!this.seen) { this.vx = damp(this.vx, 0, 2, dt); this.vy = Math.sin(Game.t * 2 + this.a) * .5; return; }
    const sp = 5.4 * T.speed, ty = p.y + 1 + Math.sin(Game.t * 5 + this.a) * .9; this.vx = damp(this.vx, clamp(dx * 2, -sp, sp), 2.6, dt); this.vy = damp(this.vy, clamp((ty - this.y) * 2, -sp, sp) + Math.cos(Game.t * 7 + this.a) * 2, 2.6, dt);
    if (d < 1 && !p.dead) { const x = this.x, y = this.y + .3; this.hp = 0; this.die(true); Game.explode(x, y, 1.5, 2, 1); }
  },
  d_mini(I, x, y, f, mi) { const c = y + .28; R.inst('hi', x, c, 0, Q.id, .26, .24, .26, .22, MT.white, mi); R.inst('hi', x + f * .14, c + .02, .16, Q.id, .1, .1, .07, .09, MT.eyeP, mi); R.inst('box', x, c + .3, 0, Q.y(Game.t * 40 + this.a), .34, .015, .05, .01, MT.gray, mi); R.inst('cyl', x, c + .25, 0, Q.id, .03, .06, .03, .01, MT.dark, mi); R.light(x, c, .4, 2.5, 2, .5, 3); },
  // T.R.A.F.O. PRO: wie T.R.A.F.O., aber vergoldet und zäher
  u_boss2(dt, p, T, dx, dy, d, los) { this.u_boss(dt, p, T, dx, dy, d, los); },
  d_boss2(I, x, y, f, mi, eye) {
    const b = MT.blue, k = MT.dark; MT.blue = MT2.pro; MT.dark = MT2.proD; try { this.d_boss(I, x, y, f, mi, eye); } finally { MT.blue = b; MT.dark = k; }
    const yy = y + 5.2 + (this.lift || 0) - (this.atk === 'forget' ? .35 : 0); for (let i = -2; i <= 2; i++) R.inst('box', x + f * .3 + i * .2, yy, .1, Q.z(i * .15), .06, i % 2 ? .14 : .24, .06, .02, MT.gold, mi);
  },
  // K.A.R.L. 2.0: alle Angriffe von K.A.R.L. plus Post-Flut und Paywall
  u_karl2(dt, p, T, dx, dy, d, los) {
    const A = Game.level.arena, ex = this.x, ey = this.y + 1.9, ph = this.phase || 0;
    if (this.atk !== 'paywall') this.pw = null;
    if (this.atk === 'idle' && this.at - dt <= 0 && Math.random() < .45) { const n = this.lastX === 'mail' ? 'paywall' : this.lastX === 'paywall' ? 'mail' : pick(['mail', 'paywall']); this.lastX = this.last = this.atk = n; this.at = n === 'mail' ? 2.6 : 20; this.k = 0; Audio2.sfx('charge'); if (n === 'mail') UI.bubble(this, pick(Karl.en.karl2mail), 2); }
    if (this.atk === 'summon' && !this.k) { this.k = 1; const n = Game.enemies.filter(e => !e.dead && !e.sleep && e !== this).length; for (let i = n; i < 1 + ph; i++) { const e = new Enemy({ t: pick(['mini', 'mini', 'popup']), x: clamp((A.x0 + A.x1) / 2 + (i - 1) * 7, A.x0 + 2, A.x1 - 3), y: A.y + 5 }); e.wake(); e.seen = 1; Game.enemies.push(e); FX.boom(e.x, e.y, .4, [2, 1.6, .4]); } }
    this.u_karl(dt, p, T, dx, dy);
    if (this.atk === 'mail') { this.k -= dt; if (this.at > .5 && this.k <= 0) { this.k = lerp(.5, .28, Dir.c); const a = Math.atan2(p.y + 1 - ey, p.x - ex) + rnd(-.6, .6); this.fire(a, T.bSpeed * .5, T.dmg, { x: ex, y: ey, b: { c: [1.7, 1.7, 2], s: .26, l: 4.4, home: lerp(.8, 2, Dir.c), hp: .5, sp: T.bSpeed * .55 } }); } }
    else if (this.atk === 'paywall') {
      if (!this.pw) { const dir = p.x < (A.x0 + A.x1) / 2 ? -1 : 1, hi = Math.random() < .5; this.pw = { x: dir < 0 ? A.x1 - .6 : A.x0 + .6, v: dir * lerp(5, 7.5, Dir.c), lo: hi ? 2.9 : -1, hi: hi ? 7.2 : 2.6, t: 0 }; if (!Game.saidPay) { Game.saidPay = 1; Karl.say('paywall', 2); } }
      const w = this.pw; w.t += dt; if (w.t > 1.1) { if (!w.go) { w.go = 1; Audio2.sfx('laser'); } w.x += w.v * dt; const ry = p.y - A.y; if (!p.dead && Math.abs(p.x - w.x) < .4 + p.w / 2 && !(ry >= w.lo && ry + p.h <= w.hi)) p.hurt(T.dmg * 1.3); }
      if (w.x < A.x0 || w.x > A.x1) { this.pw = null; this.at = 0; }
    }
  },
  d_karl2(I, x, y, f, mi) {
    const a = MT.dark, b = MT.gray; MT.dark = MT2.prem; MT.gray = MT2.premD; try { this.d_karl(I, x, y, f, mi); } finally { MT.dark = a; MT.gray = b; }
    const c = y + 1.9, t = Game.t; for (let i = 0; i < 18; i++) { const q = i / 18 * 6.283 + t * .4; R.inst('box', x + Math.cos(q) * 3.15, c + Math.sin(q) * 3.15, -.5, Q.z(q), .09, .22, .09, .03, MT.gold, mi); }
    const w = this.pw, A = Game.level.arena; if (w) {
      const on = w.t > 1.1, top = A.y + 14, seg = (y0, y1) => { if (y1 <= y0) return; R.part(w.x, (y0 + y1) / 2, .4, (y1 - y0) / 2, on ? .5 : .06 + .04 * Math.sin(t * 40), 1.5708, 4, 0, on ? 4 : 2, on ? 3 : 1.4, on ? .6 : .2, 0); if (on) R.part(w.x, (y0 + y1) / 2, .42, (y1 - y0) / 2, .16, 1.5708, 4, 0, 7, 6, 3, 0); };
      seg(A.y, A.y + Math.max(0, w.lo)); seg(A.y + w.hi, top); for (const g of [w.lo, w.hi]) if (g > 0) R.inst('box', w.x, A.y + g, .4, Q.id, .6, .06, .3, .03, { c: [2, 1.5, .3], e: 2.4 });
      if (on) { R.light(w.x, A.y + w.hi + 1, 1, 7, 9, 7, 1.5, 2); if (Math.random() < .3) FX.spark(w.x, A.y + .1, 2, [2, 1.5, .3], 7); }
    }
  }
});

// ---------- Hindernisse: Datenpresse und Fließband ----------
const crushAt = (o, t) => { const per = lerp(3.2, 2.4, Dir.j), u = (((t + (o.ph || 0)) % per) + per) % per / per, top = o.y + o.h - 1.3; return u < .5 ? [top, 0] : u < .68 ? [top, 1] : u < .74 ? [lerp(top, o.y, (u - .68) / .06), 2] : u < .86 ? [o.y, 3] : [lerp(o.y, top, (u - .86) / .14), 4]; };
{
  const ld = Game.load; Game.load = function (i) { ld.call(this, i); this.saidPress = this.saidBelt = this.saidPay = 0; };
  const sx = Game.stepX; Game.stepX = function (dt) {
    sx.call(this, dt); const p = this.player, T = this.T;
    for (const o of this.objs) {
      if (o.t === 'crusher') {
        const [hb, st] = crushAt(o, this.t), was = o.st, near = Math.abs(p.x - o.x); o.hb = hb; o.st = st;
        if (st === 1 && was === 0 && near < 10) { Audio2.sfx('beep'); if (!this.saidPress) { this.saidPress = 1; Karl.say('press', 1.5); } }
        if (st === 3 && was === 2 && near < 14) { Audio2.sfx('clank'); this.shake = Math.max(this.shake, near < 5 ? .25 : .08); FX.smoke(o.x, o.y + .1, 5, .2, .5); FX.spark(o.x, o.y + .1, 8, [1.8, 1, .3], 8); }
        if ((st === 2 || st === 3) && !p.dead && near < .8 + p.w / 2 - .05 && p.y < hb + 1 && p.y + p.h > hb + .05) { p.hurt(T.dmg * 1.6); if (!p.dead) { const s = p.x < o.x ? -1 : 1; p.x = o.x + s * (.85 + p.w / 2); p.vx = s * 7; } }
      } else if (o.t === 'belt') {
        const on = b => b.ground && Math.abs(b.y - o.y) < .25 && b.x > o.x - .5 && b.x < o.x - .5 + o.w, mv = b => { const nx = b.x + o.sp * dt, e = nx + Math.sign(o.sp) * (b.w / 2 + .02); if (!this.solid(e, b.y + .3) && !this.solid(e, b.y + b.h * .8)) b.x = nx; };
        if (!p.dead && on(p)) { mv(p); if (!this.saidBelt) { this.saidBelt = 1; Karl.say('belt', 1.2); } }
        for (const e of this.enemies) if (!e.dead && !e.sleep && e.grav && on(e)) mv(e);
      }
    }
  };
  const dx = Game.drawX; Game.drawX = function (t) {
    dx.call(this, t);
    for (const o of this.objs) {
      if (o.t === 'crusher') {
        if (Math.abs(o.x - this.camX) > 20) continue; const hb = o.hb === undefined ? o.y + o.h - 1.3 : o.hb, st = o.st || 0, top = o.y + o.h, sh = st === 1 ? Math.sin(t * 70) * .03 : 0;
        R.inst('box', o.x, top - .12, -.1, Q.id, .55, .12, .55, .03, MT.gray); for (const s of [-1, 1]) R.inst('box', o.x + s * .45, (hb + 1 + top) / 2, -.1, Q.id, .1, Math.max(.02, (top - hb - 1) / 2), .1, .03, MT.gray);
        R.inst('box', o.x + sh, hb + .55, 0, Q.id, .8, .45, .7, .08, MT.plate); R.inst('box', o.x + sh, hb + .14, .02, Q.id, .84, .14, .74, .02, MT.haz); R.inst('box', o.x + sh, hb + .02, .02, Q.id, .78, .03, .7, .01, { c: [1.6, .7, .1], e: st === 2 || st === 3 ? 3 : 1.2 }); R.light(o.x, hb - .2, .6, 3.5, st === 2 || st === 3 ? 6 : 2.5, st === 2 || st === 3 ? 1 : 1.4, .3, .5);
        R.inst('box', o.x + sh, hb + .75, .72, Q.id, .24, .07, .02, .02, st === 1 ? (Math.sin(t * 30) > 0 ? MT.eyeY : MT.dark) : st === 2 || st === 3 ? MT.eyeR : MT.scr);
        if (st === 1) { R.light(o.x, hb, .8, 4, 6, 4, .5, 1); R.part(o.x, o.y + .05, .3, .8, .05, 0, 4, 0, 2, .6, .1, 0); }
      } else if (o.t === 'belt') {
        const x0 = o.x - .5; if (x0 > this.camX + 20 || x0 + o.w < this.camX - 20) continue; const dir = Math.sign(o.sp), n = Math.floor(o.w / 1.6), off = ((t * o.sp) % 1.6 + 1.6) % 1.6;
        R.inst('box', x0 + o.w / 2, o.y - .09, .05, Q.id, o.w / 2, .11, .9, .03, MT.dark); for (const e of [x0 + .2, x0 + o.w - .2]) R.inst('cyl', e, o.y - .12, .05, Q.x(1.5708), .2, .92, .2, .05, MT.gray);
        for (let i = 0; i < n; i++) { const cx = x0 + .4 + ((i * 1.6 + off) % (n * 1.6)) * (o.w - .8) / (n * 1.6); for (const s of [-1, 1]) R.inst('box', cx, o.y - .09 + s * .045, .96, Q.z(-s * dir * .7), .1, .02, .01, .01, MT.orange); }
      }
    }
  };
}

// ---------- Themen ----------
THEMES.push(
  { name: 'bunker', kind: 1, top: [.02, .025, .02], hor: [.16, .14, .06], bot: [.03, .03, .02], sunN: nrm([.3, .8, .6]), sunC: [1.9, 1.5, .9], acc: [1.4, .85, .1], acc2: [.3, 1.2, .4], liq: [.4, 1.2, .2], tint: [1.06, 1.02, .9], fog: .045, amb: .8, mat: 1, wall: 9 },
  { name: 'fabrik', kind: 2, top: [.03, .035, .05], hor: [.2, .16, .12], bot: [.06, .05, .04], sunN: nrm([-.35, .75, .6]), sunC: [2.2, 1.8, 1.3], acc: [1.5, 1.0, .1], acc2: [.2, .9, 1.4], liq: [1.5, .9, .1], tint: [1.04, 1, .94], fog: .035, amb: .8, mat: 6, wall: 0 },
  { name: 'arena', kind: 0, top: [.01, .02, .06], hor: [.08, .12, .3], bot: [.02, .03, .06], sunN: nrm([.2, .8, .6]), sunC: [2.4, 2.3, 2.6], acc: [.2, 1.4, .5], acc2: [1.5, .9, .1], liq: [.3, 1.2, .4], tint: [.98, 1.02, 1.08], fog: .02, amb: .85, mat: 2, wall: 0 },
  { name: 'meer', kind: 3, top: [0, .02, .04], hor: [.02, .14, .2], bot: [0, .03, .06], sunN: nrm([.4, .75, .5]), sunC: [1.6, 2.4, 2.6], acc: [.1, 1.2, 1.3], acc2: [1.4, .5, .9], liq: [.05, .7, 1.1], tint: [.9, 1.05, 1.12], fog: .03, amb: .9, mat: 1, wall: 0, deco: THEMES[3].deco },
  { name: 'meta', kind: 5, top: [0, .03, .02], hor: [.05, .02, .1], bot: [0, .02, .03], sunN: nrm([-.3, .8, .6]), sunC: [1.3, 2.2, 1.6], acc: [.2, 1.6, .6], acc2: [1.6, .2, 1.0], liq: [.3, 1.6, .6], tint: [.95, 1.08, 1.0], fog: .02, amb: .95, mat: 7, wall: 0, deco: THEMES[5].deco },
  { name: 'update', kind: 3, top: [.03, .025, .01], hor: [.25, .18, .06], bot: [.04, .03, .01], sunN: nrm([.3, .75, .6]), sunC: [3, 2.6, 2], acc: [1.6, 1.1, .3], acc2: [.9, .9, 1.2], liq: [1.5, 1, .2], tint: [1.1, 1.05, .95], fog: .01, amb: .95, mat: 1, wall: 0, deco: THEMES[3].deco }
);
const TH2 = n => THEMES.find(t => t.name === n);

// ---------- Level 7–12 ----------
LEVELS.push(
  () => { // 7
    const L = new Level(210, 30, TH2('bunker'), 'DER BACKUP-BUNKER', 'K.A.R.L. hatte ein Backup. Natürlich.'); L.say = 'bunker'; L.start = [3, 7]; const Y = [1.6, 1.1, .2], A = [1.7, 1, .15], G = [.4, 1.6, .5], W = [1.5, 1.5, 1.4];
    L.gr(0, 24, 6); L.sign('BACKUP-BUNKER', 10, 13, 1.5, A, -3.2); L.sign('Letzte Sicherung: vor 4 Sekunden', 10, 11.7, .55, W, -3.2); L.sign('Pop-ups schließt man mit Gewalt', 19, 9.4, .5, Y, -2.5, 1); L.tokens(5, 7, 4); L.add('crate', 12, 6); L.add('walker', 16, 6); L.add('popup', 21, 10);
    L.add('assist', 25, 5.6, { w: 2 }); L.gr(29, 48, 6); L.add('check', 30, 6); L.fill(33, 11, 41, 12); L.add('crusher', 35, 6, { h: 5 }); L.add('crusher', 39, 6, { h: 5, ph: 1.2 }); L.sign('DATENPRESSE: hier wird verdichtet', 37, 14, .55, A, -2.6); L.add('heal', 43, 7); L.add('walker', 45, 6); L.add('clip', 47, 6, { min: .3 });
    L.gr(49, 56, 1); L.liq(49, 56, 3); L.add('mover', 50, 6, { w: 2.6, x2: 54, sp: 2.4 }); L.add('assist', 53, 8.5, { w: 2 });
    L.gr(57, 76, 8); L.ow(61, 11, 4); L.ow(66, 14, 4); L.tokens(61.5, 12, 4); L.add('ammo', 67, 15); L.add('secret', 67, 18); L.add('drone', 64, 13); L.add('popup', 71, 12); L.add('walker', 73, 8); L.add('spam', 69, 8, { min: .35 }); L.sign('ARCHIV 2019–2026: 400 Mio. Selfies', 66, 17.6, .5, W, -2.8);
    L.gr(77, 98, 6); L.add('check', 78, 6); L.add('heal', 80, 7); L.fill(82, 11, 94, 12); for (const [x, p] of [[84, 0], [88, .9], [92, 1.8]]) L.add('crusher', x, 6, { h: 5, ph: p }); L.sign('BITTE ZÜGIG DURCHGEHEN', 88, 14, .55, Y, -2.6, 1); L.add('walker', 96, 6, { min: .3 });
    L.gr(99, 126, 7); L.ow(103, 10, 3); L.ow(107, 13, 3); L.fill(111, 15, 119, 15); L.add('key', 117, 16); L.add('sniper', 114, 16, { min: .3 }); L.add('turret', 116, 15, { ceil: 1 }); L.add('popup', 109, 18); L.add('walker', 105, 7); L.add('fw', 115, 7); L.tokens(107.5, 14, 3); L.fill(126, 11, 126, 29); L.add('door', 126, 7, { h: 4 }); L.sign('BACKUP-TRESOR: nur mit API-KEY', 120, 11.6, .5, Y, -2.6, 1);
    L.gr(127, 158, 7); L.add('check', 128, 7); L.add('crate', 131, 7); L.add('crate', 132, 7); L.add('rocket', 133, 8); L.add('popup', 134, 11); L.add('barrel', 137, 7); L.add('heavy', 140, 7); L.add('popup', 146, 12, { min: .35 }); L.add('fw', 148, 7, { min: .25 }); L.add('heal', 150, 8); L.add('pad', 156, 7); L.sign('NOTAUSGANG ↑', 156, 11, .6, G, -2.4);
    L.gr(159, 178, 16); L.add('check', 160, 16); L.tokens(162, 17, 5); L.add('armor', 165, 17); L.add('walker', 170, 16); L.add('popup', 168, 20); L.add('drone', 172, 21, { min: .3 }); L.add('sniper', 176, 16);
    L.gr(179, 209, 8); L.add('heal', 182, 9); L.fill(184, 13, 194, 14); L.add('crusher', 186, 8, { h: 5 }); L.add('crusher', 191, 8, { h: 5, ph: .7 }); L.add('spam', 198, 8); L.add('spam', 200, 8, { min: .3 }); L.add('heavy', 202, 8, { min: .5 }); L.add('portal', 205, 8); L.sign('WIEDERHERSTELLUNG', 205, 14, .8, A, -2.4); L.sign('(Fortschritt: 99 % seit 2019)', 205, 13, .45, W, -2.4); return L;
  },
  () => { // 8
    const L = new Level(222, 30, TH2('fabrik'), 'DIE PROMPT-FABRIK', 'Zehn Millionen Prompts am Tag. Gelesen: keiner.'); L.say = 'fabrik'; L.start = [3, 6]; const Y = [1.6, 1.1, .2], O = [1.8, .9, .1], W = [1.5, 1.5, 1.4];
    L.gr(0, 62, 5); L.sign('PROMPT-FABRIK', 10, 12, 1.5, O, -3.2); L.sign('Heute im Angebot: Gedichte über Käse', 10, 10.7, .55, W, -3.2); L.tokens(5, 6, 4); L.add('walker', 17, 5);
    L.add('belt', 22, 5, { w: 18, sp: 3 }); L.fill(26, 10, 38, 11); L.add('crusher', 29, 5, { h: 5 }); L.add('crusher', 34, 5, { h: 5, ph: 1.1 }); L.sign('FLIESSBAND: läuft. Im Gegensatz zu dir.', 31, 13, .55, Y, -2.6, 1);
    L.add('check', 44, 5); L.add('ammo', 46, 6); L.add('crate', 47, 5); L.add('crate', 48, 5); L.add('popup', 50, 9); L.add('walker', 53, 5); L.add('heavy', 57, 5); L.add('clip', 60, 5, { min: .3 });
    L.gr(63, 72, 1); L.liq(63, 72, 3); L.add('mover', 64, 6, { w: 2.6, x2: 69, sp: 2.6 }); L.add('assist', 67, 8.5, { w: 2 });
    L.gr(73, 130, 7); L.add('belt', 74, 7, { w: 22, sp: -3.5 }); L.ow(80, 11, 4); L.ow(88, 13, 4); L.tokens(80.5, 12, 4); L.add('stream', 89, 14); L.add('spam', 84, 7); L.add('spam', 91, 7); L.add('clip', 95, 7, { min: .3 }); L.add('walker', 98, 7); L.sign('RÜCKLAUF: Kündigungen hier entlang', 86, 16.5, .5, Y, -2.8, 1);
    L.add('check', 102, 7); L.ow(105, 10, 3); L.fill(110, 12, 124, 13); L.add('turret', 114, 12, { ceil: 1 }); L.add('turret', 120, 12, { ceil: 1, min: .4 }); L.add('key', 122, 14); L.add('sniper', 117, 14, { min: .3 }); L.add('popup', 112, 17); L.tokens(110.5, 14.5, 4); L.add('walker', 116, 7); L.add('fw', 126, 7); L.fill(130, 11, 130, 29); L.add('door', 130, 7, { h: 4 }); L.sign('LAGER: nur mit API-KEY', 125, 15.5, .5, Y, -2.6, 1);
    L.gr(131, 152, 7); L.add('check', 132, 7); L.add('heal', 134, 8); L.add('belt', 135, 7, { w: 14, sp: 2.5 }); L.fill(137, 12, 148, 13); for (const [x, p] of [[139, 0], [143, .8], [147, 1.6]]) L.add('crusher', x, 7, { h: 5, ph: p }); L.sign('QUALITÄTSKONTROLLE', 143, 15, .7, O, -2.6); L.sign('(wird übersprungen)', 143, 14.2, .45, W, -2.6);
    L.gr(153, 170, 9); L.tokens(155, 10, 4); L.add('fw', 160, 9); L.add('spam', 162, 9, { min: .3 }); L.add('popup', 165, 13); L.add('walker', 167, 9);
    L.add('maybe', 172, 9, { w: 2.2 }); L.add('assist', 174.6, 8, { w: 2 }); L.add('maybe', 177, 10, { w: 2.2 });
    L.gr(180, 221, 9); L.add('check', 181, 9); L.add('heal', 183, 10); L.add('ammo', 184, 10); L.add('popup', 186, 13); L.add('heavy', 192, 9); L.add('fw', 197, 9); L.add('spam', 200, 9); L.add('spam', 202, 9); L.add('heavy', 205, 9, { min: .5 }); L.add('sniper', 208, 9, { min: .3 }); L.add('portal', 216, 9); L.sign('AUSLIEFERUNG', 216, 15, 1, O, -2.4); L.sign('(Prompts werden ungelesen versendet)', 216, 14, .45, W, -2.4); return L;
  },
  () => { // 9
    const L = new Level(200, 30, TH2('arena'), 'DIE BENCHMARK-ARENA', 'Mensch gegen Maschine. Die Quote steht schon fest.'); L.say = 'arena'; L.start = [3, 6]; const Y = [1.6, 1.1, .2], G = [.3, 1.7, .5], W = [1.5, 1.5, 1.5];
    L.gr(0, 22, 5); L.sign('BENCHMARK-ARENA', 10, 12.5, 1.5, G, -3.2); L.sign('Heute: Mensch gegen Maschine (Quote 1 : 1 Mrd.)', 10, 11.2, .5, W, -3.2); L.tokens(5, 6, 4); L.add('walker', 17, 5); L.add('popup', 20, 9);
    L.add('assist', 23.6, 5.6, { w: 2 }); L.gr(26, 44, 7); L.add('check', 27, 7); L.ow(31, 10, 4); L.tokens(31.5, 11, 4); L.add('drone', 35, 12); L.add('fw', 38, 7); L.add('sniper', 42, 7, { min: .3 }); L.sign('LEADERBOARD: 1. K.A.R.L. 2. K.A.R.L. 3. du (geschätzt)', 35, 15, .5, Y, -2.8);
    L.gr(45, 76, 4); L.add('crate', 47, 4); L.add('spam', 50, 4); L.add('spam', 52, 4); L.add('spam', 54, 4, { min: .3 }); L.add('armor', 58, 5); L.fill(63, 9, 74, 10); for (const [x, p] of [[66, 0], [69, .7], [72, 1.4]]) L.add('zap', x, 4, { h: 5, ph: p }); L.sign('LATENZ-TEST', 69, 12.4, .7, G, -2.6);
    L.gr(77, 88, 1); L.liq(77, 88, 3); L.add('mover', 78, 5, { w: 2.6, x2: 85, sp: 2.8 }); L.add('assist', 84, 7.5, { w: 2 }); L.add('drone', 84, 11);
    L.gr(89, 124, 6); L.add('check', 90, 6); L.add('rocket', 93, 7); L.ow(97, 9, 4); L.ow(103, 12, 4); L.tokens(103.5, 13, 4); L.add('secret', 104, 16); L.add('heavy', 101, 6); L.add('clip', 105, 6); L.add('clip', 107, 6, { min: .3 }); L.add('halluz', 111, 6, { min: .4 }); L.add('popup', 114, 10); L.add('heal', 118, 7); L.add('walker', 121, 6);
    L.gr(125, 199, 8); L.add('ammo', 128, 9); L.add('fw', 134, 8); L.add('mini', 137, 13); L.add('mini', 138, 14, { min: .3 }); L.add('sniper', 140, 8); L.add('popup', 145, 12); L.add('spam', 148, 8); L.add('spam', 150, 8, { min: .3 }); L.add('heal', 152, 9);
    L.add('check', 157, 8); L.add('armor', 158, 9); L.ow(168, 11, 4); L.ow(176, 13, 5); L.ow(185, 11, 4); L.fill(196, 8, 199, 29); L.add('boss2', 189, 8); L.arena = { x0: 162, x1: 196, y: 8, gate: 160 }; L.sign('BENCHMARK: FINALE', 179, 18.4, 1.3, G, -3.2); L.sign('(Ergebnis steht schon fest)', 179, 17.1, .55, W, -3.2); return L;
  },
  () => { // 10
    const L = new Level(214, 34, TH2('meer'), 'DAS DATENMEER', 'Alles, was je ins Internet geschrieben wurde. Leicht salzig.'); L.say = 'meer'; L.grav = 32; L.start = [3, 9]; const isl = (a, b, t, d = 3) => L.fill(a, t - d, b, t - 1), Y = [1.6, 1.1, .2], B = [.3, 1.4, 1.8], W = [1.5, 1.6, 1.7];
    L.liq(0, 213, 3); isl(0, 16, 8); L.sign('DATENMEER', 8, 15, 1.5, B, -3.2); L.sign('Ungefiltert. Bitte nicht trinken.', 8, 13.7, .55, W, -3.2); L.sign('Mini-Modelle: klein, schnell, explosiv', 13, 11.4, .5, Y, -2.5, 1); L.tokens(5, 9, 4); L.add('mini', 15, 12);
    L.add('assist', 18.6, 7.5, { w: 2 }); isl(22, 33, 9); L.add('crate', 25, 9); L.tokens(23, 10, 4); L.add('mini', 27, 13); L.add('mini', 29, 14); L.add('mini', 31, 13, { min: .3 });
    L.add('mover', 35, 9, { w: 2.6, x2: 41, sp: 2.6 }); isl(45, 58, 11); L.add('check', 46, 11); L.add('popup', 51, 15); L.add('fw', 54, 11); L.add('walker', 57, 11);
    L.add('lift', 60, 5, { w: 4, h: 14 }); L.sign('AUFTRIEB ↑', 62, 9, .6, B, -2.4); L.tokens(60.5, 22, 4); L.add('secret', 62, 24); isl(66, 80, 17); L.add('ammo', 68, 18); L.add('mini', 72, 21); L.add('mini', 74, 22, { min: .4 }); L.add('sniper', 78, 17);
    isl(86, 100, 10); L.add('check', 87, 10); L.add('heal', 88, 11); L.add('mini', 90, 14); L.add('heavy', 94, 10); L.add('mini', 97, 15);
    L.add('maybe', 103, 11, { w: 2.2 }); L.add('assist', 105, 9.5, { w: 2 }); L.add('maybe', 107, 12, { w: 2.2 }); L.add('maybe', 111, 12, { w: 2.2 });
    isl(115, 146, 12); L.ow(118, 15, 3); L.ow(122, 18, 3); L.fill(126, 20, 132, 20); L.add('key', 130, 21); L.add('sniper', 128, 21, { min: .3 }); L.add('fw', 124, 12); L.add('mini', 126, 16); L.add('mini', 129, 17, { min: .35 }); L.tokens(122.5, 19, 3); L.fill(134, 16, 134, 33); L.add('door', 134, 12, { h: 4 }); L.sign('TIEFSEE-ARCHIV: nur mit API-KEY', 129, 15.4, .5, Y, -2.6, 1);
    L.add('check', 136, 12); L.add('heal', 137, 13); L.add('popup', 141, 16); L.add('walker', 144, 12);
    L.add('lift', 148, 4, { w: 4, h: 13 }); isl(154, 168, 15); L.tokens(155, 16, 4); L.add('popup', 158, 19); L.add('mini', 162, 19); L.add('popup', 164, 19, { min: .3 });
    L.add('mover', 170, 13, { w: 2.6, x2: 177, sp: 2.6 }); L.add('assist', 174, 11, { w: 2 });
    isl(181, 213, 13); L.add('check', 182, 13); L.add('ammo', 184, 14); L.add('heavy', 192, 13); L.add('fw', 197, 13); L.add('mini', 200, 17); L.add('mini', 202, 18, { min: .3 }); L.add('sniper', 205, 13, { min: .4 }); L.add('portal', 209, 13); L.sign('AUFTAUCHEN', 209, 19, .9, B, -2.4); L.sign('(Dekompressionspause: keine)', 209, 18, .45, W, -2.4); return L;
  },
  () => { // 11
    const L = new Level(222, 32, TH2('meta'), 'DAS METAVERSUM', 'Alle sind da. Niemand ist da.'); L.say = 'meta'; L.start = [3, 7]; const isl = (a, b, t, d = 3) => L.fill(a, t - d, b, t - 1), Y = [1.6, 1.1, .2], N = [.3, 1.8, .7], P = [1.8, .3, 1.2], W = [1.5, 1.6, 1.5];
    L.gr(0, 26, 6); L.sign('METAVERSUM', 10, 13, 1.6, N, -3.2); L.sign('Besucher heute: 3 (alle Bots)', 10, 11.6, .55, W, -3.2); L.sign('Beine: Premium-Feature', 18, 9.5, .5, Y, -2.5, 1); L.tokens(5, 7, 4); L.add('halluz', 16, 6); L.add('pad', 24, 6); L.sign('↑ TELEPORTER (Beta)', 24, 10, .55, N, -2.4);
    L.add('assist', 27, 10, { w: 2 }); isl(29, 44, 14); L.add('heal', 31, 15); L.tokens(33, 15, 5); L.add('popup', 35, 18); L.add('walker', 38, 14); L.add('sniper', 41, 14);
    L.add('maybe', 47, 13, { w: 2.2 }); L.add('assist', 49, 11.5, { w: 2 }); L.add('maybe', 51, 14, { w: 2.2 }); L.add('assist', 53, 11.5, { w: 2 }); L.add('maybe', 55, 13, { w: 2.2 }); L.sign('Grundstück zu verkaufen: 2 Pixel, 40.000 €', 51, 17.5, .5, Y, -2.6, 1);
    isl(59, 76, 12); L.add('check', 60, 12); L.add('spam', 65, 12); L.add('spam', 67, 12); L.add('heavy', 70, 12); L.add('halluz', 74, 12, { min: .3 });
    L.gr(79, 104, 6); L.ow(81, 9, 2); L.fill(84, 11, 100, 12); L.add('turret', 88, 11, { ceil: 1 }); L.add('turret', 95, 11, { ceil: 1, min: .4 }); L.add('popup', 91, 8.5); L.add('key', 98, 13); L.add('sniper', 94, 13, { min: .3 }); L.add('popup', 86, 16); L.tokens(85, 13.5, 4); L.add('walker', 90, 6); L.add('walker', 97, 6, { min: .3 }); L.fill(104, 10, 104, 31); L.add('door', 104, 6, { h: 4 }); L.sign('VIP-LOUNGE: nur mit API-KEY', 99, 15.6, .5, Y, -2.6, 1);
    L.gr(105, 126, 6); L.add('check', 106, 6); L.add('heal', 108, 7); L.fill(110, 11, 120, 12); for (const [x, p] of [[112, 0], [115, .8], [118, 1.6]]) L.add('zap', x, 6, { h: 5, ph: p }); L.sign('LADEBILDSCHIRM', 115, 14, .7, P, -2.6); L.add('spam', 123, 6);
    L.gr(127, 138, 1); L.liq(127, 138, 3); L.add('mover', 128, 6, { w: 2.4, x2: 134, sp: 3 }); L.add('assist', 133, 8.5, { w: 2 }); L.add('drone', 133, 11);
    L.gr(139, 166, 7); L.add('check', 140, 7); L.add('armor', 142, 8); L.add('popup', 146, 11); L.add('heavy', 150, 7); L.add('fw', 154, 7); L.add('halluz', 158, 7, { min: .4 }); L.add('pad', 164, 7);
    isl(168, 184, 15); L.tokens(169, 16, 5); L.add('popup', 172, 19); L.add('secret', 176, 20); L.add('mini', 178, 19); L.add('mini', 180, 20, { min: .3 });
    L.gr(186, 221, 8); L.add('ammo', 188, 9); L.add('heal', 190, 9); L.add('spam', 192, 8); L.add('spam', 194, 8); L.add('spam', 196, 8, { min: .3 }); L.add('heavy', 202, 8); L.add('sniper', 207, 8, { min: .3 }); L.add('portal', 216, 8); L.sign('AUSLOGGEN', 216, 14, 1, N, -2.4); L.sign('(Ihr Avatar bleibt für immer hier)', 216, 13, .45, W, -2.4); return L;
  },
  () => { // 12
    const L = new Level(214, 32, TH2('update'), 'K.A.R.L. 2.0', 'Jetzt mit 40 % mehr Persönlichkeit. Und Abo.'); L.say = 'update'; L.start = [3, 7]; const isl = (a, b, t, d = 3) => L.fill(a, t - d, b, t - 1), Y = [1.6, 1.1, .2], Gd = [2, 1.4, .3], W = [1.6, 1.6, 1.6];
    L.gr(0, 20, 6); L.sign('K.A.R.L. 2.0', 9, 14, 1.7, Gd, -3.4); L.sign('Update wird installiert: 99 %', 9, 12.5, .6, W, -3.4); L.sign('Bitte Gerät nicht ausschalten. Oder doch.', 9, 11.6, .45, W, -3.4); L.tokens(5, 7, 4); L.add('popup', 15, 10); L.add('walker', 18, 6);
    L.add('assist', 21.5, 5.6, { w: 2 }); L.gr(24, 42, 8); L.add('check', 25, 8); L.add('heal', 27, 9); L.fill(28, 13, 32, 14); L.add('crusher', 30, 8, { h: 5 }); L.add('fw', 36, 8); L.add('mini', 39, 12); L.add('mini', 40, 13, { min: .3 });
    L.add('maybe', 45, 9, { w: 2.2 }); L.add('assist', 47.6, 8, { w: 2 }); L.add('maybe', 50, 10, { w: 2.2 }); L.add('maybe', 54, 10, { w: 2.2 });
    L.gr(58, 82, 10); L.add('check', 59, 10); L.add('belt', 60, 10, { w: 20, sp: -3 }); L.sign('ABO-LAUFBAND: Kündigung nur gegen die Laufrichtung', 70, 13.4, .5, Y, -2.6, 1); L.tokens(62, 11, 5); L.add('spam', 66, 10); L.add('heavy', 72, 10); L.add('popup', 76, 14); L.add('sniper', 80, 10, { min: .3 });
    L.add('lift', 84, 4, { w: 4, h: 13 }); isl(90, 106, 15); L.add('ammo', 92, 16); L.tokens(93, 16, 4); L.add('fw', 98, 15); L.add('spam', 101, 15); L.add('spam', 103, 15, { min: .3 }); L.add('popup', 104, 19);
    L.gr(108, 169, 8); L.add('check', 109, 8); L.add('heal', 110, 9); L.fill(114, 13, 126, 14); for (const [x, p] of [[116, 0], [120, .8], [124, 1.6]]) L.add('crusher', x, 8, { h: 5, ph: p }); L.add('walker', 130, 8); L.add('rocket', 133, 9); L.add('mini', 135, 12); L.add('mini', 137, 13); L.add('mini', 139, 12, { min: .4 }); L.add('armor', 146, 9); L.add('rail', 150, 9); L.add('popup', 152, 13); L.add('heavy', 155, 8); L.add('fw', 160, 8); L.add('heal', 165, 9);
    L.gr(170, 213, 9); L.add('check', 171, 9); L.fill(207, 9, 213, 31); L.ow(180, 12, 4); L.ow(188, 14, 5); L.ow(197, 12, 4); L.add('karl2', 192, 13); L.arena = { x0: 174, x1: 207, y: 9, gate: 173 }; L.sign('UPDATE VERFÜGBAR', 190, 21, 1.5, Gd, -3.2); L.sign('(Ablehnen ist keine Option)', 190, 19.6, .55, W, -3.2); return L;
  });
