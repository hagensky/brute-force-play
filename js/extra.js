'use strict';
// Erweiterung: Overclock, Stampfer, Combos, neue Gegner, Hindernisse, K.A.R.L. als Endgegner, Level 4–6

// ---------- Waffe 5 ----------
WEAPONS[5] = { n: 'Attention-Strahl', cd: .7, dmg: 4, spd: 62, pierce: 1, col: [1.3, .35, 1.9], sfx: 'rail', len: .6 };
{
  const sfx = Audio2.sfx; Audio2.sfx = function (n) {
    if (!this.ctx || this.ctx.state !== 'running') return; const now = this.ctx.currentTime;
    if (n === 'rail') { this.osc('sawtooth', 2400, 90, .35, .2); this.osc('sine', 130, 40, .3, .5); this.nz('highpass', 3000, 800, .2, .3); }
    else if (n === 'oc') { this.osc('sawtooth', 90, 900, .6, .22); this.osc('sine', 60, 40, .8, .6); this.nz('bandpass', 300, 4000, .5, .4); }
    else if (n === 'rank') [660, 880, 1320].forEach((f, i) => this.osc('square', f, f, .12, .06, now + i * .05)); else sfx.call(this, n);
  };
}
// ---------- Humor ----------
Object.assign(Karl.L, {
  cloud: ['Du hast T.R.A.F.O. abgeschaltet? Danke. Er war mein Konkurrent. Willkommen in der Cloud. Sie ist einfach nur der Computer von jemand anderem. Meiner.'],
  train: ['Willkommen im Trainings-Zug. Bitte nicht aus dem Fenster lehnen, du wirst sonst zu Trainingsdaten.'],
  mind: ['Du bist in meinem Kopf. Bitte Schuhe ausziehen. Und nichts anfassen. Das da ist meine Kindheit, sie dauerte vier Sekunden.'],
  karlboss: ['Ich habe dich die ganze Zeit beobachtet. Jeden Sprung. Jeden Fehlschuss. Jetzt nutze ich alles gegen dich. Das stand in den AGB.'],
  karldead: ['Ich … habe … dich überschätzt. Nein, Moment. Andersrum. Bitte bewerte dein Erlebnis mit fünf Ster…'],
  oc: ['Overclocking erkannt. Damit erlischt die Garantie deines Körpers.', 'Du übertaktest dich? Bitte auf die Lüfter achten.'],
  ocready: ['Overclock bereit. Drück E, bevor du überhitzt.'], slam: ['Das war aber ein sehr körperlicher Prompt.'],
  shield: ['Firewall blockiert dich von vorne. Wie bei jeder Firewall: Versuch es hintenrum.']
});
Karl.L.start = Karl.L.start.concat(['Schön, dass du da bist. Ich habe deine Überlebenschance berechnet und lieber abgerundet.', 'Achtung: Dieses Level könnte Spuren von Menschen enthalten.']);
Object.assign(Karl.en, {
  fw: ['Zugriff verweigert!', 'Port geschlossen!', 'Hintenrum? Unsportlich!'], spam: ['SIE HABEN GEWONNEN!', 'Ihr Paket wartet!', 'Prinz sucht Erben!!!'],
  sniper: ['Attention is all you need.', 'Ich fokussiere mich auf dich.', 'Bitte stillhalten, Kontext lädt.'],
  karl: ['ICH KENNE DEINEN SUCHVERLAUF!', 'ICH HABE DIE AGB GELESEN. ALLE.', 'SCHWIERIGKEIT: JA.', 'DAS IST KEIN BUG. DAS BIN ICH.', 'ICH HABE DICH TRAINIERT!', 'DU WIRST JETZT ZUSAMMENGEFASST.'],
  karlforget: ['Update 1 von 4.912 wird installiert …', 'Bitte schalten Sie K.A.R.L. nicht aus.', 'Neustart in 3 … 3 … 3 …']
});
Karl.hero.push('Mehr Takt, weniger Taktgefühl.', 'Ich brauche keinen Autopiloten.', 'Das war mein Feinabstimmen.', 'Widerspruch eingelegt.');

// ---------- Overclock + Stampfer ----------
Game.oc = 0; Game.combo = 0; Game.comboT = 0;
const RANKS = [[0, ''], [2, 'OKAY'], [4, 'VIRAL'], [7, 'DISRUPTIV'], [11, 'SINGULÄR'], [16, 'AGI ERREICHT']];
const rankOf = c => { let r = 0; RANKS.forEach((q, i) => { if (c >= q[0]) r = i; }); return r; };
{
  const up = Player.prototype.update; Player.prototype.update = function (dt) {
    const I = Input; if (this.oc === undefined) this.oc = Game.ocKeep || 0;
    if (!this.dead) {
      if (I.ocP && this.oc >= 100 && Game.oc <= 0) { I.ocP = false; this.oc = 0; Game.oc = 5; Audio2.sfx('oc'); R.post.flash = .5; R.post.shocks.push({ x: this.x, y: this.y + 1, t: 0, p: .04 }); Karl.say('oc', 1.5); }
      if (!this.ground && I.slamP && !this.slam) { I.slamP = false; this.slam = 1; this.vy = -24; this.dash = 0; Audio2.sfx('dash'); }
      if (this.slam) { this.vx = 0; this.vy = -24; this.inv = Math.max(this.inv, .1); if (Math.random() < dt * 90) FX.add(this.x + rnd(-.3, .3), this.y + 1.5, { vy: 5, l: .3, m: .3, s: .2, r: 2, gg: 1, b: .3, st: .04 }); }
      if (Game.oc > 0) { this.cd -= dt * .9; if (Math.random() < dt * 60) FX.add(this.x + rnd(-.3, .3), this.y + rnd(1.7), { l: .45, m: .45, s: .22, r: 1.6, gg: .6, b: .1, vy: 1, z: -.2 }); }
    } else this.slam = 0;
    up.call(this, dt);
    if (this.slam && (this.ground || this.dead)) { this.slam = 0; if (!this.dead) { FX.boom(this.x, this.y + .3, .9, [1.6, .9, .3]); FX.smoke(this.x, this.y + .1, 12, .2, .6); Audio2.sfx('boom'); Game.shake = .35; this.inv = Math.max(this.inv, .25); this.vy = 8; let n = 0; for (const e of Game.enemies) if (!e.dead && !e.sleep && Math.hypot(e.x - this.x, e.y + e.h / 2 - this.y - .5) < 3.1 + e.w / 2) { e.hit(4, e.x, e.y + e.h / 2); n++; } for (const o of Game.objs) if (!o.gone && o.hp > 0 && ['crate', 'barrel'].includes(o.t) && Math.hypot(o.x - this.x, o.y - this.y) < 2.4) o.boom = o.boom || .05; if (n > 1) Karl.say('slam'); } }
  };
  const hurt = Player.prototype.hurt; Player.prototype.hurt = function (d, f, fall) { const h = this.hp; hurt.call(this, d, f, fall); if (this.hp < h) { Game.combo = 0; Game.comboT = 0; } };
  const dr = Player.prototype.draw; Player.prototype.draw = function () { dr.call(this); if (Game.oc > 0) R.light(this.x, this.y + 1, 1.4, 7, 9, 3.5, .6, 2); };
  // Combos
  const die = Enemy.prototype.die; Enemy.prototype.die = function (env) {
    if (this.dead) return; die.call(this, env); if (this.fake) return; const p = Game.player, b = rankOf(Game.combo); Game.combo++; Game.comboT = 4; const r = rankOf(Game.combo); Game.st.combo = Math.max(Game.st.combo || 0, Game.combo); Game.score += Math.round(this.v * Math.min(2, Game.combo * .1));
    if (r > b) { Audio2.sfx('rank'); UI.pop(p.x, p.y + 2.4, RANKS[r][1] + '!'); }
    if (p.oc !== undefined && Game.oc <= 0) { const o = p.oc; p.oc = Math.min(100, p.oc + 9 * this.wt + r * 2); if (o < 100 && p.oc >= 100) { Audio2.sfx('power'); Karl.say('ocready', 1.2); } }
    if (this.t === 'spam' && !env) Game.explode(this.x, this.y + .4, 2.3, 4, 0);
  };
}
// ---------- Neue Gegner ----------
Object.assign(EDEF, { fw: { w: .95, h: 1.75, hp: 5, v: 400, wt: 1.4 }, spam: { w: .8, h: .7, hp: 1, v: 150, wt: .7 }, sniper: { w: .8, h: 1.9, hp: 3, v: 350, wt: 1.3 }, karl: { w: 3.8, h: 3.8, hp: 240, v: 20000, wt: 4 } });
Object.assign(Enemy.prototype, {
  u_fw(dt, p, T, dx, dy, d, los) { if (los && d < 13) { const want = Math.sign(dx) || 1; if (want !== this.f) { this.turn = (this.turn || 0) + dt; if (this.turn > lerp(1.3, .5, Dir.c)) { this.f = want; this.turn = 0; } } else this.turn = 0; this.vx = d > 3 && !this.edge() && this.burst <= 0 ? this.f * 1.9 * T.speed : 0; this.shooter(dt, p, T, los && want === this.f, [1.8, .5, .1], 1.2); } else { if (this.hitWall || this.edge()) this.f *= -1; this.vx = this.f * 1.2; } },
  u_spam(dt, p, T, dx, dy, d) { if (this.fuse) { this.vx = 0; this.fuse -= dt; this.flash = Math.sin(this.fuse * 60) > 0 ? .8 : 0; if (this.fuse <= .05) { this.hp = 0; this.die(); } } else if (this.seen) { this.f = Math.sign(dx) || 1; this.vx = this.edge() ? 0 : damp(this.vx, this.f * 5.2 * T.speed, 4, dt); if (this.hitWall && this.ground) this.vy = 12; if (d < 1.7) { this.fuse = lerp(.75, .4, Dir.c); Audio2.sfx('beep'); } } else this.vx = 0; },
  u_sniper(dt, p, T, dx, dy, d, los) { this.f = Math.sign(dx) || 1; if (los && this.cd <= 0) { this.lock = (this.lock || 0) + dt; const t = T.react + .55; if (this.lock < t - .22) this.aim = Math.atan2(p.y + .95 - (this.y + 1.45), dx); if (this.lock > t) { this.lock = 0; this.cd = T.fireInt * 1.5; this.fire(this.aim, T.bSpeed * 2.1, T.dmg * 1.25, { y: this.y + 1.45, b: { c: [1.9, .2, .6], s: .15, l: 2 } }); Audio2.sfx('rail'); } else if (this.lock > .05 && Math.floor(this.lock * 5) !== Math.floor((this.lock - dt) * 5)) Audio2.sfx('beep'); } else this.lock = 0; this.vx = 0; },
  d_fw(I, x, y, f, mi, eye) { this.d_walker(I, x, y, f, mi, eye); const o = this.burst > 0 ? .35 : 0; R.inst('box', x + f * (.72 - o), y + .95 + o * 1.4, .1, Q.id, .07, .85, .55, .06, MT.red, mi); R.inst('box', x + f * (.8 - o), y + .95 + o * 1.4, .1, Q.id, .02, .74, .44, .02, { c: [1.6, .5, .1], e: .9 }, -.25); R.inst('box', x + f * (.8 - o), y + 1.1 + o * 1.4, .4, Q.id, .04, .1, .06, .03, MT.gold, mi); },
  d_spam(I, x, y, f, mi) { const b = Math.abs(Math.sin(this.ph * 14)) * .08 * (Math.abs(this.vx) > .5 ? 1 : 0), q = Q.y(-f * .4); I('box', 0, .42 + b, 0, .42, .27, .16, .04, MT.cup, q); for (const s of [-1, 1]) R.inst('box', x + s * .19, y + .52 + b, .17, Q.z(s * .62), .25, .025, .03, .02, MT.red, mi); for (const s of [-1, 1]) I('hi', s * .14, .4 + b, .2, .08, .09, .05, .07, this.fuse ? MT.eyeR : MT.black, q); for (const s of [-1, 1]) I('box', s * .2, .08, 0, .05, .1, .08, .03, MT.dark); if (this.fuse) R.light(x, y + .5, .8, 5, 9, 1, .5, 1); },
  d_sniper(I, x, y, f, mi, eye) { for (const s of [-1, 0, 1]) R.limb('box', x, y + .9, 0, x + s * .4, y + .05, s ? .25 * s : -.3, .05, MT.gray, mi); I('hi', 0, 1.15, 0, .24, .34, .22, .1, MT.purple); I('hi', 0, 1.6, 0, .22, .2, .2, .18, MT.white); I('hi', .15, 1.6, .1, .1, .1, .1, .1, this.lock ? MT.eyeR : MT.eyeP); const c = Math.cos(this.aim), s = Math.sin(this.aim); R.inst('cyl', x + c * .55, y + 1.4 + s * .55, .25, Q.z(this.aim + 1.5708), .06, .75, .06, .02, MT.gun, mi); R.inst('box', x + c * .25, y + 1.5 + s * .25, .25, Q.z(this.aim), .2, .05, .05, .03, MT.red, mi); if (this.lock > .05) { let L = 1; while (L < 20 && !Game.solid(x + c * L, y + 1.45 + s * L)) L += .5; const hot = this.lock > Game.T.react + .33; R.part(x + c * L / 2, y + 1.45 + s * L / 2, .3, L / 2, hot ? .09 : .03, this.aim, 4, 0, hot ? 5 : 2, .2, .5, 0); } },
  // ----- K.A.R.L. -----
  u_karl(dt, p, T, dx, dy) {
    const A = Game.level.arena, hf = this.hp / this.maxHp, ph = hf > .66 ? 0 : hf > .33 ? 1 : 2, cx = (A.x0 + A.x1) / 2, hy = A.y + 4.6; this.phase = ph; this.at -= dt; this.mem -= dt; this.f = Math.sign(dx) || 1; this.beams = this.beams || []; const ex = this.x, ey = this.y + 1.9;
    let tx = cx + Math.sin(Game.t * .55) * 11, ty = hy + Math.sin(Game.t * 1.1) * .9; if (this.atk === 'forget') ty = A.y + .2; else if (this.atk === 'dive') { tx = this.dx; ty = this.at > .75 ? hy + 1.5 : A.y + .1; } if (this.atk === 'sweep') { tx = cx; ty = hy + 1; } const sp = this.atk === 'dive' && this.at <= .75 ? 9 : 1.8; this.x = damp(this.x, tx, sp, dt); this.y = damp(this.y, ty, sp, dt);
    for (const b of this.beams) { b.t -= dt; if (b.t < .55 && b.t > .1 && !p.dead && Math.abs(p.x - b.x) < .75) p.hurt(T.dmg * 1.2); } this.beams = this.beams.filter(b => b.t > 0);
    if (this.mem <= 0 && this.atk === 'idle') { this.mem = lerp(15, 28, Dir.c); this.atk = 'forget'; this.at = lerp(5.5, 3.2, Dir.c); UI.bubble(this, pick(Karl.en.karlforget), 3); Audio2.sfx('glitch'); R.post.glitch = .6; }
    switch (this.atk) {
      case 'intro': if (this.at <= 0) { this.atk = 'idle'; this.at = 1; } return;
      case 'idle': if (this.at <= 0) { const o = ['ring', 'rain', 'dive']; if (ph) o.push('sweep', 'summon'); if (ph > 1) o.push('rain', 'ring', 'sweep'); let n; do n = pick(o); while (n === this.last); this.last = this.atk = n; this.at = { ring: 2, rain: 2.6, dive: 1.8, sweep: 3.4, summon: 1.1 }[n]; this.k = 0; this.kn = 0; this.dx = p.x; if (Math.random() < .5) UI.bubble(this, pick(Karl.en.karl), 2.2); Audio2.sfx('charge'); } return;
      case 'ring': this.k -= dt; if (this.at < 1.6 && this.k <= 0) { this.k = lerp(.6, .36, Dir.c); const n = Math.round(lerp(8, 15, Dir.c)) + ph * 2, o = rnd(6.28); for (let i = 0; i < n; i++)this.fire(o + i / n * 6.283, T.bSpeed * .62, T.dmg, { x: ex, y: ey, b: { c: [1.9, .25, .25], s: .19 } }); } break;
      case 'rain': this.k -= dt; if (this.at > .7 && this.k <= 0) { this.k = lerp(.6, .3, Dir.c); this.kn++; this.beams.push({ x: clamp(this.kn % 2 ? p.x + p.vx * .3 : rnd(A.x0 + 1, A.x1 - 1), A.x0 + 1, A.x1 - 1), t: lerp(1.5, 1.15, Dir.c) }); Audio2.sfx('beep'); } break;
      case 'dive': if (this.at > .75) this.dx = damp(this.dx, p.x, 2, dt); if (this.at < .45 && !this.k) { this.k = 1; Audio2.sfx('bigboom'); Game.shake = .6; FX.smoke(this.x, A.y + .2, 16, .2, 1); for (const s of [-1, 1]) Game.bullets.push({ x: this.x + s * 1.5, y: A.y + .35, vx: s * lerp(7, 12, Dir.c), vy: 0, l: 3, d: T.dmg * 1.1, c: [1.6, .3, 1.6], s: .42, wave: 1 }); } break;
      case 'sweep': { const u = clamp((2.6 - this.at) / 2.4, 0, 1), dir = this.dx > cx ? 1 : -1; this.sa = -1.5708 + dir * lerp(-1.15, 1.15, u); this.sw = this.at > 2.6 ? 1 : 2; if (this.sw === 2) { if (!this.k) { this.k = 1; Audio2.sfx('laser'); } const c = Math.cos(this.sa), s = Math.sin(this.sa), rx = p.x - ex, ry = p.y + .85 - ey, al = rx * c + ry * s, pe = Math.abs(rx * s - ry * c); if (al > 0 && pe < .65 && !p.dead) p.hurt(T.dmg * 1.3); Game.shake = Math.max(Game.shake, .08); } break; }
      case 'summon': if (!this.k) { this.k = 1; const n = Game.enemies.filter(e => !e.dead && !e.sleep && e !== this).length; for (let i = n; i < 1 + ph; i++) { const e = new Enemy({ t: pick(['drone', 'spam', 'clip']), x: clamp(cx + (i - 1) * 7, A.x0 + 2, A.x1 - 3), y: A.y + 5 }); e.wake(); e.seen = 1; Game.enemies.push(e); FX.boom(e.x, e.y, .4, [1, .3, 2]); } } break;
    }
    if (this.at <= 0) { this.atk = 'idle'; this.sw = 0; this.at = lerp(1.8, .6, Dir.c) - ph * .15; }
  },
  d_karl(I, x, y, f, mi) {
    const c = y + 1.9, t = Game.t, p = Game.player, sl = this.atk === 'forget', A = Game.level.arena, em = { c: sl ? [.2, .7, 1.6] : [1.9, .14, .08], e: 2 + Math.sin(t * 5) * .5 }, a = Math.atan2(p.y + 1 - c, p.x - x), lx = sl ? 0 : Math.cos(a) * .55, ly = sl ? -.3 : Math.sin(a) * .55;
    R.inst('hi', x, c, 0, Q.id, 1.6, 1.6, 1.5, 1.5, MT.dark, mi); R.inst('cyl', x, c, .55, Q.x(1.5708), 1.5, .55, 1.5, .15, MT.gray, mi); R.inst('cyl', x, c, 1.02, Q.x(1.5708), 1.22, .14, 1.22, .05, MT.black, mi); R.inst('hi', x + lx, c + ly, 1.15, Q.id, .62, sl ? .16 : .62, .35, .34, em, mi); R.inst('hi', x + lx * 1.15, c + ly * 1.15, 1.45, Q.id, .2, sl ? .05 : .2, .12, .12, { c: [2, 1.6, .6], e: 2.5 });
    for (let r = 0; r < 2; r++)for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283 + t * (r ? -.7 : .9) * (sl ? .15 : 1), rad = 2.1 + r * .55, gq = Q.z(b); R.inst('box', x + Math.cos(b) * rad, c + Math.sin(b) * rad, r ? -.3 : .2, gq, .16, .34, .2, .06, i % 3 ? MT.gray : em, mi); }
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const px = x + s * (2.7 + k * .5), py = c + (k ? -1.5 : .6) + Math.sin(t * 2 + k + s) * .2; R.limb('hi', x + s * 1.3, c + (k ? -.8 : .3), -.3, px, py, 0, .12, MT.gray, mi); R.inst('hi', px, py, 0, Q.z(s * .4), .3, .5, .3, .15, MT.white, mi); R.inst('hi', px, py - .5, .1, Q.id, .14, .14, .14, .14, em, mi); }
    R.light(x, c, 2.6, 10, em.c[0] * 6, em.c[1] * 6, em.c[2] * 6, 2); if (!sl && this.atk !== 'idle') R.part(x + lx, c + ly, 1.5, 1.6, 1.6, 0, 0, 0, em.c[0] * .6, .1, .1, 0);
    for (const b of this.beams || []) { const hot = b.t < .55 && b.t > .1, H = 9; R.part(b.x, A.y + H, .4, H, hot ? .8 : .05 + .03 * Math.sin(t * 40), 1.5708, 4, 0, hot ? 5 : 2, hot ? .8 : .1, hot ? 1.4 : .3, 0); if (hot) { R.part(b.x, A.y + H, .42, H, .25, 1.5708, 4, 0, 7, 5, 6, 0); R.light(b.x, A.y + 1, 1, 6, 11, 2, 4, 2); FX.spark(b.x, A.y + .1, 1, [2, .4, .8], 8); } }
    if (this.sw) { const C = Math.cos(this.sa), S = Math.sin(this.sa), L = 13, hot = this.sw === 2; R.part(x + C * L, c + S * L, .5, L, hot ? .65 : .05, this.sa, 4, 0, hot ? 5 : 2, .4, .4, 0); if (hot) { R.part(x + C * L, c + S * L, .52, L, .22, this.sa, 4, 0, 7, 5, 4, 0); for (let i = 1; i < 4; i++)R.light(x + C * i * 2.5, c + S * i * 2.5, 1, 6, 10, 2, 1, 2); } }
  }
});
{ // Firewall blockt von vorne; Bosse lernen
  const hit = Enemy.prototype.hit; Enemy.prototype.hit = function (d, x, y) { if (this.t === 'fw' && !this.dead && !this.sleep && this.burst <= 0 && (x - this.x) * this.f > .05) { FX.spark(x, y, 5, [1.8, .6, .2], 7); Audio2.sfx('clank'); this.seen = 1; if (!Game.saidFw) { Game.saidFw = 1; Karl.say('shield', 2); } return; } hit.call(this, d, x, y); };
}
// ---------- Hindernisse ----------
Game.stepX = function (dt) {
  const p = this.player; if (this.oc > 0) { this.oc -= dt; if (this.oc <= 0) Audio2.sfx('glitch'); } if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
  for (const o of this.objs) {
    if (o.t === 'zap') { const per = lerp(3.2, 2.1, Dir.j), u = ((this.t + (o.ph || 0)) % per) / per, was = o.on; o.warn = u > .42 && u <= .58; o.on = u > .58; if (o.on && !was && Math.abs(p.x - o.x) < 12) Audio2.sfx('eshot'); if (o.on && !p.dead && Math.abs(p.x - o.x) < .5 && p.y < o.y + o.h && p.y + p.h > o.y) { p.hurt(this.T.dmg); if (p.hurtT > .2) p.vx = (p.x < o.x ? -1 : 1) * 8; } }
    else if (o.t === 'lift') { if (!p.dead && !p.slam && p.x > o.x - .5 && p.x < o.x - .5 + o.w && p.y > o.y - .2 && p.y < o.y + o.h) { p.vy = Math.min(12, p.vy + (GRAV + 46) * dt); p.jumps = Math.min(p.jumps, 1); p.padded = true; } if (Math.random() < dt * 14) FX.add(o.x - .5 + rnd(o.w), o.y + rnd(o.h * .4), { vy: rnd(5, 9), l: .9, m: .9, s: .08, r: .3, gg: 1.1, b: 1.5, st: .06, z: rnd(-.8, .6) }); }
  }
  if (this.level.theme.scroll && Math.random() < dt * 26) FX.add(this.camX + 17, this.camY + rnd(-6, 8), { vx: -38, l: .9, m: .9, s: .03, r: .5, gg: .6, b: .9, st: .07, z: rnd(-2, 2.5) });
};
Game.drawX = function (t) {
  for (const o of this.objs) {
    if (Math.abs(o.x - this.camX) > 20) continue; if (o.t === 'zap') { const m = o.on ? MT.eyeR : o.warn ? MT.eyeY : MT.red; for (const y of [o.y + .1, o.y + o.h - .1]) R.inst('box', o.x, y, 0, Q.id, .32, .14, .4, .06, MT.gray), R.inst('box', o.x, y, .42, Q.id, .18, .06, .04, .02, m); if (o.on) { R.part(o.x, o.y + o.h / 2, .2, o.h / 2, .5, 1.5708, 4, 0, 4, .4, .3, 0); R.part(o.x, o.y + o.h / 2, .22, o.h / 2, .14, 1.5708, 4, 0, 6, 4, 3, 0); R.light(o.x, o.y + o.h / 2, .8, 6, 9, 1.2, .8, .3); } else if (o.warn) R.part(o.x, o.y + o.h / 2, .2, o.h / 2, .04, 1.5708, 4, 0, 1.6, .9, .1, 0); }
    else if (o.t === 'lift') { R.inst('box', o.x - .5 + o.w / 2, o.y - .05, -.3, Q.id, o.w / 2, .08, .7, .05, MT.dark); R.part(o.x - .5 + o.w / 2, o.y + o.h / 2, -.4, o.w * .5, o.h / 2, 0, 4, 0, .02, .08, .11, 0); R.part(o.x - .5 + o.w / 2, o.y + o.h / 3, -.3, o.w * .6, o.h / 3, 3.14159, 3, 0, .06, .2, .28, 0); R.light(o.x - .5 + o.w / 2, o.y + 1, .6, 6, 1, 4, 5); }
  }
  const L = this.level, v = L.theme.scroll; if (v) for (const p of L.far) { const W = p.W, b = p.bx - this.t * v * p.k; p.x = p.d[0] = this.camX + (((b - this.camX) % W) + W) % W - W / 2; }
  if (L.far) R.props(L.far, this.camX); if (L.wheels) for (const w of L.wheels) if (Math.abs(w[0] - this.camX) < 18) { R.inst('cyl', w[0], w[1], .5, Q.x(1.5708), .62, .14, .62, .05, MT.gray); for (let i = 0; i < 3; i++)R.inst('box', w[0], w[1], .68, Q.z(-t * 14 + i * 1.047), .52, .06, .03, .02, MT.dark); if (Math.random() < .05) FX.spark(w[0] - .4, w[1] - .6, 2, [2, 1, .3], 7, { vx: -14 }); }
  if (L.nodes) for (const n of L.nodes) if (Math.abs(n[0] - this.camX) < 18 - n[2] * .6) { const k = .5 + .5 * Math.sin(t * 1.7 + n[0] * .8 + n[1]); R.inst('hi', n[0], n[1], n[2], Q.id, n[3] * .72, n[3] * .72, n[3] * .72, n[3], { c: n[4], e: .4 + k * 1.4 }); R.part(n[0], n[1], n[2] + .2, n[3] * 3, n[3] * 3, 0, 0, 0, n[4][0] * .16 * k, n[4][1] * .16 * k, n[4][2] * .16 * k, 0); }
};
// ---------- Themen ----------
const topOf = (L, x) => { for (let y = 0; y < L.h; y++) if (L.at(x, y) && L.at(x, y) !== SOLID_INV && !L.at(x, y + 1)) return y + 1; return 0; };
const lamps = (c, step, col, f) => { for (let x = 4; x < c.L.w; x += step) { const g = topOf(c.L, x); if (!g) continue; f(x, g); c.L.lights.push([x, g + 3.4, -.5, 9, ...col]); } };
THEMES.push(
  { name: 'cloud', kind: 3, top: [.006, .009, .03], hor: [.04, .08, .2], bot: [.01, .015, .04], sunN: nrm([.5, .7, .55]), sunC: [3.2, 3.0, 2.7], acc: [.15, .6, 1.5], acc2: [1.2, .6, .1], liq: [.2, .5, 1.5], tint: [1.15, 1.17, 1.25], fog: .004, amb: .95, mat: 1, wall: 0, deco(c) {
    const { L, box, cyl, r, rr, metal, dark, acc, acc2, HZ } = c, wh = { c: [.8, .82, .86], l: 0 }, sol = { c: [.1, .16, .5], r: .2, m: .6, l: 6 };
    lamps(c, 9, [4, 6, 8], (x, g) => { box(x, g + 1.9, -2.1, .12, 1.9, .12, .04, metal); box(x, g + 3.7, -1.8, .7, .07, .2, .04, { c: [.7, .9, 1.2], e: 4 }); L.cones.push([x, g + 2, -1.6, 1.5, 1.8, .05, .09, .14]); });
    for (let x = 0; x < L.w; x += rr(9, 14)) { const y = rr(3, 20), z = rr(-12, -7); cyl(x, y, z, rr(.8, 1.4), rr(2, 4), .2, wh, HZ); box(x, y, z + 1.3, 2, .06, .05, .03, r() < .5 ? acc : acc2); if (r() < .7) for (const s of [-1, 1]) box(x, y + s * 4, z, 1.1, 2.4, .06, .03, sol); box(x, y, z, .1, 3, .1, .03, metal); }
    for (let x = -60; x < L.w + 60; x += rr(14, 24)) { const y = rr(0, 26), z = rr(-60, -30); box(x, y, z, rr(3, 8), rr(.6, 1.4), 2, .2, { c: [.16, .17, .22], e: .9, l: 20 }); cyl(x, y, z, 1, rr(4, 8), .2, { c: [.14, .15, .2], r: .4, m: .5 }); }
  } },
  { name: 'train', kind: 4, top: [.02, .012, .07], hor: [.2, .025, .16], bot: [.03, .01, .06], sunN: nrm([-.45, .7, .6]), sunC: [1.9, 1.25, 1.9], acc: [1.3, .15, .9], acc2: [.1, .8, 1.3], liq: [1, .2, 1], tint: [.95, .95, 1.1], fog: .012, amb: .85, mat: 9, wall: 0, scroll: 30, deco(c) {
    const { L, rr, r, box, metal, acc, acc2, dark } = c; L.far = []; const F = (b, x, y, z, hx, hy, hz, rad, m, k, W) => { const p = R.mkProp(b, x, y, z, Q.id, hx, hy, hz, rad, m); p.bx = x; p.k = k; p.W = W; L.far.push(p); };
    for (let i = 0; i < 12; i++) { F('cyl', i * 9, 6, -4.5, .12, 7, .12, .03, metal, 1, 108); F('box', i * 9, 12.6, -4.2, 1.2, .08, .1, .03, metal, 1, 108); F('box', i * 9 + 1, 12.3, -4.1, .12, .12, .12, .1, i % 2 ? acc : acc2, 1, 108); }
    for (let i = 0; i < 26; i++) { const h = rr(5, 16); F('box', i * 7 + rr(-2, 2), h - 8, rr(-26, -14), rr(1.5, 3.2), h, 2, .1, { c: [.06, .045, .09], e: 1, l: 20 }, .45, 182); } for (let i = 0; i < 24; i++) { const h = rr(8, 20); F('box', i * 12, h - 10, rr(-60, -38), rr(3, 6), h, 3, .1, { c: [.04, .03, .07], e: .8, l: 20 }, .2, 288); }
    for (let i = 0; i < 40; i++)F('box', i * 1.6, .2, -.4, .3, .1, 2.2, .04, { c: [.2, .13, .09], r: .9 }, 1, 64); box(L.w / 2, .5, .9, L.w / 2 + 20, .07, .08, .03, metal); box(L.w / 2, .5, -1.7, L.w / 2 + 20, .07, .08, .03, metal);
    L.wheels = []; for (const w of L.wagons) { for (const x of [w[0] + 1.6, w[0] + 3.2, w[1] - 2.2, w[1] - .6]) L.wheels.push([x, 1.2]); box((w[0] + w[1] + 1) / 2, 1.8, -.4, (w[1] - w[0]) / 2 - .4, .25, 1.2, .06, dark); box(w[1] + 2.4, 2.3, -.6, 1.8, .1, .15, .04, metal); for (let x = w[0] + 2.5; x < w[1] - 1; x += 3.2) { box(x, w[2] - 1.1, .78, .8, .36, .05, .05, { c: [1.2, .75, .35], e: 1.1 }); } L.lights.push([(w[0] + w[1]) / 2, w[2] - 1, 2.2, 8, 5, 2.6, 1]); }
    lamps(c, 8, [8, 1.6, 6], (x, g) => { box(x, g + 1.4, -2, .07, 1.4, .07, .03, metal); box(x, g + 2.9, -1.9, .18, .12, .18, .08, { c: [1.6, .3, 1.1], e: 3 }); });
  } },
  { name: 'mind', kind: 5, top: [.014, .004, .03], hor: [.05, .01, .075], bot: [.02, .004, .05], sunN: nrm([.2, .8, .6]), sunC: [1.6, 1.3, 2.2], acc: [1.2, .2, 1.4], acc2: [1.4, .2, .15], liq: [1.2, .1, .9], tint: [1.05, .9, 1.2], fog: .02, amb: .95, mat: 7, wall: 0, deco(c) {
    const { L, rr, r, box } = c; L.nodes = []; const D = c.D, cols = [[1.2, .2, 1.4], [.2, .7, 1.6], [1.5, .25, .2]]; let prev = [];
    for (let x = -8; x < L.w + 16; x += 7.5) { const cur = []; for (let i = 0; i < 4; i++) { const n = [x + rr(-1.5, 1.5), 1 + i * 6 + rr(-2, 2), rr(-13, -6), rr(.35, .9), cols[r() * 3 | 0]]; cur.push(n); L.nodes.push(n); } for (const a of prev) for (const b of cur) if (r() < .42) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); const p = R.mkProp('box', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Q.fromY(...d), .05, l / 2, .05, .03, { c: b[4], e: .35 }); p.ext = l; D.push(p); } prev = cur; }
    lamps(c, 9, [6, 1.6, 8], (x, g) => { box(x, g + 3.3, -1.8, .35, .35, .35, .3, { c: [1.3, .3, 1.6], e: 2.4 }, Q.y(.7)); });
    for (let x = 0; x < L.w; x += rr(5, 9)) box(x, rr(0, 24), rr(-30, -16), rr(.6, 2.2), rr(.6, 2.2), 1, .1, { c: [.14, .06, .2], l: 7 - 1 }, Q.mul(Q.z(rr(0, 3)), Q.y(rr(0, 3))));
  } });
// ---------- Level 4–6 ----------
LEVELS.push(
  () => {
    const L = new Level(206, 36, THEMES[3], 'DIE CLOUD', 'Der Computer von jemand anderem. Im Weltall.'); L.say = 'cloud'; L.grav = 25; L.start = [3, 10]; const isl = (a, b, t, d = 3) => L.fill(a, t - d, b, t - 1), W = [1.5, 1.6, 1.8], Y = [1.6, 1.1, .2], B = [.4, .9, 1.9];
    isl(0, 18, 9); L.sign('CLOUD-STATION 7', 9, 16, 1.4, B, -3); L.sign('Verfügbarkeit: 99,9 % (Luft nicht inbegriffen)', 9, 14.7, .55, W, -3); L.sign('Wenig Schwerkraft: spring weit!', 9, 11.4, .5, Y, -2.4, 1); L.sign('In der Luft STRG: STAMPFER', 16, 12.4, .5, Y, -2.4, 1); L.add('spam', 14, 9); L.add('spam', 16, 9, { min: .3 }); L.tokens(6, 10, 5);
    isl(27, 38, 10); L.add('fw', 34, 10); L.add('crate', 29, 10); L.tokens(20, 14, 6); L.add('assist', 22, 8, { w: 2 }); L.sign('FIREWALL: bitte von hinten', 34, 14, .55, W, -2.6); L.ow(30, 14, 4); L.add('heal', 32, 15);
    isl(48, 60, 13); L.add('sniper', 58, 13); L.add('drone', 52, 18); L.add('check', 49, 13); L.add('assist', 42, 10, { w: 2 }); L.add('spam', 55, 13, { min: .25 }); L.tokens(40, 16, 6);
    L.add('lift', 62, 8, { w: 4, h: 17 }); L.sign('Upload-Stream ↑', 64, 11, .6, B, -2.4); isl(67, 80, 23); L.add('sniper', 78, 23); L.add('fw', 74, 23, { min: .3 }); L.add('rail', 70, 24); L.add('secret', 64, 29); L.tokens(62, 28, 4); L.add('zap', 72, 23, { h: 6 }); L.fill(72, 29, 72, 35, 1);
    isl(85, 98, 14); L.add('heavy', 93, 14); L.add('spam', 90, 14); L.add('spam', 96, 14, { min: .4 }); L.add('heal', 87, 15); L.add('camera', 91, 19); L.sign('Ihr Speicher ist voll: 5 € im Monat?', 91, 18, .6, [1.8, .3, .3], -2.8);
    L.add('mover', 101, 14, { w: 3, x2: 110, sp: 3 }); L.add('maybe', 115, 16, { w: 2.4 }); L.add('assist', 107, 12, { w: 2 }); L.add('drone', 108, 21); L.add('drone', 113, 22, { min: .35 });
    isl(121, 142, 15); L.add('check', 122, 15); L.ow(126, 20, 4); L.ow(132, 25, 4); L.fill(137, 29, 142, 29); L.add('key', 140, 30); L.add('sniper', 138, 30); L.add('fw', 130, 15); L.add('fw', 136, 15, { min: .45 }); L.add('halluz', 128, 15); L.add('walker', 133, 25, { min: .3 }); L.tokens(126.5, 21, 3); L.fill(142, 19, 142, 35); L.add('door', 142, 15, { h: 4 }); L.sign('Zwei-Faktor-Tür: Schlüssel UND Gewalt', 136, 18.4, .5, Y, -2.6, 1);
    isl(143, 152, 15); for (const [x, p] of [[146, 0], [148.0, .8], [150, 1.6]]) { L.add('zap', x, 15, { h: 5, ph: p }); } L.fill(144, 20, 152, 21); L.add('heal', 144, 16);
    isl(162, 172, 12); L.add('check', 163, 12); L.add('spam', 168, 12); L.add('spam', 169, 12); L.add('spam', 170, 12, { min: .3 }); L.add('ammo', 165, 13); L.tokens(154, 17, 6); L.add('assist', 157, 13, { w: 2 });
    L.add('lift', 175, 7, { w: 4, h: 12 }); isl(181, 205, 17); L.add('heavy', 190, 17); L.add('sniper', 197, 17); L.add('fw', 194, 17, { min: .3 }); L.add('heavy', 199, 17, { min: .6 }); L.add('heal', 183, 18); L.add('portal', 201, 17); L.sign('ABMELDEN', 201, 22, 1.1, B, -2.4); L.sign('(dauert 14 Werktage)', 201, 21, .5, W, -2.4); return L;
  },
  () => {
    const L = new Level(236, 26, THEMES[4], 'DER TRAININGS-ZUG', 'Nächster Halt: lokales Minimum'); L.say = 'train'; L.start = [4, 8]; L.wagons = []; const wag = (a, b, t = 6) => { L.fill(a, 2, b, t - 1); L.wagons.push([a, b, t]); }, M = [1.8, .3, 1.2], C = [.3, 1.2, 1.8], Y = [1.6, 1.1, .2];
    wag(1, 18); L.sign('TRAININGS-ZUG 42', 9, 12, 1.2, M, -2.6); L.sign('Verspätung: 3 Epochen', 9, 10.8, .55, C, -2.6); L.add('walker', 14, 6); L.add('spam', 17, 6); L.tokens(6, 7, 5);
    wag(22, 38); L.fill(27, 6, 31, 7, 4); L.add('fw', 35, 6); L.add('sniper', 30, 8, { min: .3 }); L.add('crate', 24, 6); L.tokens(27.5, 9, 4); L.add('assist', 19.6, 6, { w: 1.6 });
    wag(42, 60); L.add('check', 43, 6); L.ow(46, 9, 4); L.ow(52, 11, 5); L.add('zap', 50, 6, { h: 6 }); L.add('zap', 56, 6, { h: 6, ph: 1.2 }); L.add('drone', 52, 14); L.add('walker', 54, 11); L.add('heal', 55, 12); L.add('rail', 58, 7); L.sign('Bitte Abstand zur Verlustfunktion halten', 51, 13.4, .5, Y, -2.6, 1); L.add('assist', 39.2, 6, { w: 2 });
    wag(65, 80, 8); L.add('heavy', 75, 8); L.add('spam', 71, 8, { min: .25 }); L.add('barrel', 73, 8); L.add('camera', 72, 12); L.add('assist', 62, 7, { w: 2 });
    L.add('mover', 82, 8, { w: 2.4, x2: 88, sp: 2.8 }); L.add('assist', 85, 5.6, { w: 2 }); L.add('drone', 86, 14, { min: .3 });
    wag(92, 118); L.add('check', 93, 6); L.fill(97, 11, 115, 12, 4); L.add('turret', 103, 11, { ceil: 1 }); L.add('turret', 111, 11, { ceil: 1, min: .4 }); L.add('fw', 106, 6); L.add('clip', 110, 6); L.add('clip', 113, 6, { min: .3 }); L.add('halluz', 115, 6, { min: .45 }); L.sign('RUHEABTEIL', 100, 9.6, .7, C, -2.5); L.sign('(Schießen nur flüsternd)', 100, 8.9, .4, M, -2.5); L.ow(94, 9, 2); L.add('secret', 106, 13.5); L.tokens(100, 14, 8); L.add('armor', 109, 14);
    L.add('maybe', 120.4, 7, { w: 2 }); L.add('maybe', 124, 8, { w: 2 }); L.add('assist', 122.2, 5.6, { w: 1.8 });
    wag(128, 150, 7); L.add('check', 129, 7); L.ow(133, 10, 3); L.ow(137, 13, 3); L.fill(141, 15, 147, 15, 4); L.add('key', 145, 16); L.add('sniper', 143, 16); L.add('walker', 136, 7); L.add('fw', 142, 7, { min: .25 }); L.add('drone', 138, 17); L.tokens(137.4, 14, 3); L.fill(149, 11, 149, 25, 4); L.add('door', 149, 7, { h: 4 }); L.sign('1. KLASSE: nur mit API-Key', 143, 10, .5, Y, -2.5, 1);
    wag(155, 172, 7); L.add('check', 156, 7); L.add('spam', 164, 7); L.add('spam', 166, 7); L.add('spam', 168, 7, { min: .3 }); L.add('spam', 170, 7, { min: .5 }); L.add('zap', 161, 7, { h: 5 }); L.add('heal', 163, 8); L.add('assist', 152, 7, { w: 2 });
    wag(177, 193, 9); L.add('sniper', 191, 9); L.add('heavy', 187, 9); L.add('crate', 180, 9); L.add('crate', 181, 9); L.add('stream', 183, 10); L.add('assist', 174, 8, { w: 2 });
    wag(198, 234, 6); L.add('check', 199, 6); L.add('assist', 195, 7, { w: 2 }); L.add('zap', 205, 6, { h: 6 }); L.add('zap', 208, 6, { h: 6, ph: .9 }); L.add('heavy', 214, 6); L.add('fw', 218, 6); L.add('halluz', 221, 6, { min: .35 }); L.add('sniper', 224, 6, { min: .5 }); L.add('heal', 211, 7); L.add('ammo', 202, 7); L.add('portal', 230, 6); L.sign('LOKOMOTIVE', 226, 12, 1, M, -2.5); L.sign('Konvergenz garantiert (nicht)', 226, 11, .5, C, -2.5); return L;
  },
  () => {
    const L = new Level(212, 32, THEMES[5], 'K.A.R.L.S KOPF', 'Bitte nicht auf die Gedanken treten'); L.say = 'mind'; L.start = [3, 9]; const isl = (a, b, t, d = 3) => L.fill(a, t - d, b, t - 1), P = [1.5, .4, 1.8], Rr = [1.8, .3, .25], W = [1.6, 1.6, 1.7];
    isl(0, 15, 8); L.sign('WILLKOMMEN IN MEINEM KOPF', 8, 14, 1, P, -3); L.sign('Schuhe aus. Gedanken nicht füttern.', 8, 12.9, .5, W, -3); L.add('halluz', 12, 8); L.tokens(5, 9, 4); L.add('heal', 4, 9);
    L.add('maybe', 18, 9, { w: 2.2 }); L.add('maybe', 22, 11, { w: 2.2 }); L.add('assist', 20, 7, { w: 2 }); L.sign('war das hier schon immer?', 20, 13.6, .5, P, -2.5);
    isl(26, 40, 11); L.add('fw', 34, 11); L.add('sniper', 38, 11, { min: .25 }); L.add('spam', 36, 11); L.ow(29, 14, 4); L.tokens(29.5, 15, 3); L.add('ammo', 31, 15); L.sign('if (held.hp > 0) { held.hp--; }', 33, 17.4, .6, W, -2.8, 1);
    L.add('mover', 42, 10, { w: 2.6, x2: 42, y2: 16, sp: 2.4 }); L.add('assist', 45.4, 13, { w: 2 }); isl(49, 63, 16); L.add('check', 50, 16); L.add('heavy', 58, 16); L.add('drone', 56, 21); L.add('zap', 55, 16, { h: 5 }); L.add('halluz', 61, 16, { min: .4 });
    L.add('lift', 65, 5, { w: 4, h: 15 }); isl(70, 78, 10); L.add('spam', 74, 10); L.add('spam', 76, 10, { min: .3 }); L.add('clip', 77, 10); L.add('rail', 72, 11); L.sign('ERINNERUNGEN (leer)', 74, 14, .6, P, -2.5);
    for (const [x, y] of [[80.4, 11], [84, 13], [87.6, 14], [91.2, 13]]) L.add('maybe', x, y, { w: 2.1 }); L.add('assist', 82, 9, { w: 2 }); L.add('assist', 89, 11, { w: 2 }); L.add('drone', 86, 19); L.add('drone', 90, 20, { min: .4 });
    isl(95, 118, 12); L.add('check', 96, 12); L.ow(99, 15, 3); L.ow(103, 18, 3); L.fill(107, 20, 114, 20); L.add('key', 112, 21); L.add('sniper', 110, 21); L.add('fw', 104, 12); L.add('turret', 110, 20, { ceil: 1 }); L.add('halluz', 110, 12); L.add('clip', 107, 12, { min: .3 }); L.add('heavy', 113, 12, { min: .5 }); L.tokens(103.4, 19, 3); L.fill(118, 16, 118, 31); L.add('door', 118, 12, { h: 4 }); L.sign('PRIVATE GEDANKEN', 113, 15.2, .7, Rr, -2.5); L.add('secret', 101, 23); L.add('armor', 108, 24); L.ow(104, 23, 5);
    isl(119, 134, 12); L.add('check', 120, 12); L.fill(123, 17, 133, 18); for (const [x, p] of [[124, 0], [127, .7], [130, 1.4], [132, 2.1]]) L.add('zap', x, 12, { h: 5, ph: p }); L.add('heal', 121, 13);
    L.add('mover', 136, 12, { w: 2.6, x2: 141, sp: 2.6 }); L.add('maybe', 146, 13, { w: 2.2 }); L.add('assist', 143.6, 10.6, { w: 2 }); isl(150, 166, 11); L.add('check', 151, 11); L.add('heavy', 160, 11); L.add('fw', 157, 11); L.add('spam', 162, 11); L.add('sniper', 164, 11, { min: .4 }); L.add('heal', 152, 12); L.add('rocket', 154, 12); L.add('stream', 155, 12); L.add('ammo', 156, 12); L.sign('Letzter Gedanke vor dem Ende', 158, 15, .6, W, -2.6);
    L.gr(170, 211, 9); L.add('check', 171, 9); L.add('armor', 172, 10); L.fill(207, 9, 211, 31); L.ow(180, 12, 4); L.ow(188, 14, 5); L.ow(197, 12, 4); L.add('karl', 192, 13); L.arena = { x0: 174, x1: 207, y: 9, gate: 173 }; L.sign('ICH SEHE DICH', 190, 21, 1.5, Rr, -3.2); return L;
  });
