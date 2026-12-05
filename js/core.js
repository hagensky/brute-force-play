'use strict';
// ---------- Mathe ----------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const Q = {
  id: [0, 0, 0, 1],
  z(a) { return [0, 0, Math.sin(a / 2), Math.cos(a / 2)]; },
  y(a) { return [0, Math.sin(a / 2), 0, Math.cos(a / 2)]; },
  x(a) { return [Math.sin(a / 2), 0, 0, Math.cos(a / 2)]; },
  mul(a, b) {
    return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  },
  fromY(x, y, z) { // dreht +Y auf (x,y,z)
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    if (y < -0.9999) return [1, 0, 0, 0];
    const w = 1 + y, n = Math.hypot(z, x, w); return [z / n, 0, -x / n, w / n];
  }
};
const M4 = {
  persp(f, as, n, fa) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]); },
  ortho(w, h, n, f) { return new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); },
  basis(dir) { // dir: Blickrichtung
    let [fx, fy, fz] = dir; let l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l;
    let rx = -fz, rz = fx; l = Math.hypot(rx, rz); rx /= l; rz /= l;
    const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
    return { r: [rx, 0, rz], u: [ux, uy, uz], f: [fx, fy, fz] };
  },
  view(e, b) {
    const { r, u, f } = b, d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
    return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, d(r), d(u), -d(f), 1]);
  },
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++)for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++)s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
};
function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-4; const m = (l1 + l2) * 0.999;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; bx = ax + dx; by = ay + dy; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [ax + dx / d * a - dy / d * h * bend, ay + dy / d * a + dx / d * h * bend, bx, by];
}

// ---------- Einstellungen ----------
const Store = {
  data: { quality: 'auto', music: 0.5, sfx: 0.8, voice: true, vname: '', full: false, skill: null, unlocked: 1, best: {} },
  load() { try { const a = window.AndroidApp && AndroidApp.loadSave(); Object.assign(this.data, JSON.parse(a || localStorage.getItem('bruteforce') || '{}')); } catch (e) { } }, // App: Android-Speicher hat Vorrang
  code() { return 'BF1-' + btoa(JSON.stringify(this.data)); },
  apply(t) { // Spielstand-Code prüfen und übernehmen
    try {
      t = t.replace(/\s/g, ''); if (!t.startsWith('BF1-')) return false; const o = JSON.parse(atob(t.slice(4))), D = this.data, num = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d; if (!o || typeof o !== 'object' || !(o.unlocked >= 1)) return false;
      D.unlocked = Math.floor(num(o.unlocked, 1, LEVELS.length, 1)); D.music = num(o.music, 0, 1, D.music); D.sfx = num(o.sfx, 0, 1, D.sfx); D.voice = !!o.voice; if (typeof o.vname === 'string') D.vname = o.vname.slice(0, 120); if (['auto', 'high', 'low'].includes(o.quality)) D.quality = o.quality;
      D.skill = o.skill ? { c: num(o.skill.c, 0, 1, .35), j: num(o.skill.j, 0, 1, .35) } : null; D.best = {}; for (const i of LEVELS.keys()) if (o.best && o.best[i]) D.best[i] = num(o.best[i], 0, 1e9, 0); this.save(); return true;
    } catch (e) { return false; }
  },
  save() { const j = JSON.stringify(this.data); try { localStorage.setItem('bruteforce', j); } catch (e) { } try { if (window.AndroidApp) AndroidApp.storeSave(j); } catch (e) { } }
};
Store.load();
const TOUCH = /[?&]touch/.test(location.search) || (matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0); // Handy-Steuerung
const APP = !!window.AndroidApp; // läuft in der Android-App (native Brücke)
const PAID = APP || /[?&]demo/.test(location.search), FREE = 2; // App: Level 1–2 gratis, Rest per Einmalkauf (Browser am PC: alles frei, ?demo zum Testen)
const BILLING = APP && typeof AndroidApp.buy === 'function'; // echte Zahlung über Google Play (sonst Testmodus)
const LITE = TOUCH && Store.data.quality !== 'high'; // Handy-Grafik ("Maximal" = volle PC-Grafik)
// Handy-Modus

// ---------- Eingabe ----------
const Input = {
  k: {}, edge: {}, mx: 0, my: 0, mb: false, mouseT: -99, pad: false, padPrev: [],
  moveX: 0, down: false, up: false, jumpHeld: false, jumpP: false, fire: false, dashP: false, nextW: 0, wSel: 0, aim: null, pauseP: false, confirmP: false,
  init() {
    addEventListener('keydown', e => {
      if (e.ctrlKey && Game.state === 'play') e.preventDefault(); // Strg+S, Strg+D usw. nicht an den Browser
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && Game.state === 'play') e.preventDefault();
      if (!e.repeat) { this.k[e.code] = true; this.edge[e.code] = true; } Audio2.resume();
    });
    addEventListener('keyup', e => { this.k[e.code] = false; });
    addEventListener('beforeunload', e => { if (Game.state === 'play') { e.preventDefault(); e.returnValue = ''; } }); // Strg+W fragt nach
    addEventListener('blur', () => { this.k = {}; this.mb = false; if (Game.state === 'play') UI.pause(); });
    addEventListener('mousemove', e => { this.mx = e.clientX; this.my = e.clientY; this.mouseT = performance.now(); });
    addEventListener('mousedown', e => { if (e.button === 0) this.mb = true; if (e.button === 2) this.edge.Mouse2 = true; this.mouseT = performance.now(); Audio2.resume(); });
    addEventListener('mouseup', e => { if (e.button === 0) this.mb = false; });
    addEventListener('wheel', e => { this.wheel = Math.sign(e.deltaY); }, { passive: true });
    addEventListener('contextmenu', e => e.preventDefault());
  },
  poll() {
    const k = this.k, e = this.edge;
    this.moveX = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    this.down = !!(k.KeyS || k.ArrowDown); this.up = !!(k.KeyW || k.ArrowUp);
    this.jumpHeld = !!k.Space || !!k.KeyK; this.jumpP = !!(e.Space || e.KeyK);
    this.fire = this.mb || !!(k.KeyJ || k.KeyX || k.Enter);
    this.dashP = !!(e.ShiftLeft || e.ShiftRight || e.Mouse2 || e.KeyL);
    this.nextW = (e.KeyQ ? 1 : 0) + (this.wheel || 0); this.wheel = 0;
    this.wSel = e.Digit1 ? 1 : e.Digit2 ? 2 : e.Digit3 ? 3 : e.Digit4 ? 4 : e.Digit5 ? 5 : 0; this.ocP = !!(e.KeyE || e.KeyF); this.slamP = !!(e.ControlLeft || e.ControlRight);
    this.pauseP = !!(e.Escape || e.KeyP); this.confirmP = !!(e.Enter || e.Space);
    this.aim = null;
    if (k.KeyJ || k.KeyX || k.Enter) this.mouseT = -1e5; // Tastaturschütze
    let gp = null; try { gp = [...navigator.getGamepads()].find(g => g && g.connected && g.mapping === 'standard'); } catch (x) { }
    if (gp) {
      const b = i => gp.buttons[i] && gp.buttons[i].pressed, p = i => b(i) && !this.padPrev[i];
      if (Math.abs(gp.axes[0]) > .25) this.moveX = clamp(gp.axes[0] * 1.15, -1, 1);
      if (b(14)) this.moveX = -1; if (b(15)) this.moveX = 1;
      if (gp.axes[1] > .55 || b(13)) this.down = true; if (gp.axes[1] < -.55 || b(12)) this.up = true;
      if (b(0)) this.jumpHeld = true; if (p(0)) { this.jumpP = true; this.confirmP = true; }
      if (b(7) || b(2)) { this.fire = true; this.mouseT = -1e5; } if (p(1) || p(6)) { if (this.down) this.slamP = true; else this.dashP = true; }
      if (p(3) || p(5)) this.nextW = 1; if (p(4)) this.nextW = -1; if (p(9)) this.pauseP = true; if (p(10) || p(11)) this.ocP = true;
      if (Math.hypot(gp.axes[2], gp.axes[3]) > .4) { this.aim = [gp.axes[2], -gp.axes[3]]; this.mouseT = -1e5; }
      this.padPrev = gp.buttons.map(x => x.pressed);
    }
    this.edge = {};
  },
  get mouseActive() { return performance.now() - this.mouseT < 6000 || this.mb; }
};

// ---------- Audio (komplett synthetisiert) ----------
const Audio2 = {
  ctx: null, intensity: 0, boss: false, playing: false,
  resume() {
    if (!this.ctx) { try { this.init(); } catch (e) { return; } }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  init() {
    const c = this.ctx = new AudioContext();
    this.master = c.createDynamicsCompressor(); this.master.threshold.value = -14; this.master.connect(c.destination);
    this.sg = c.createGain(); this.sg.connect(this.master); this.mg = c.createGain(); this.mg.connect(this.master); this.vol();
    const n = this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1;
    const ws = this.dist = c.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cu[i] = Math.tanh(x * 7) * .8; } ws.curve = cu; ws.oversample = '2x';
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const cab = c.createGain(); cab.gain.value = .2; ws.connect(lp); lp.connect(cab); cab.connect(this.mg);
    // Echo für Leads
    const dl = c.createDelay(1); dl.delayTime.value = .33; const fb = c.createGain(); fb.gain.value = .35; dl.connect(fb); fb.connect(dl); dl.connect(this.mg); this.echo = dl;
    this.step = 0; this.next = c.currentTime + .1; setInterval(() => this.sched(), 40);
  },
  vol() { if (this.ctx) { this.sg.gain.value = Store.data.sfx * .9; this.mg.gain.value = Store.data.music * .8; } },
  osc(type, f0, f1, dur, g, t = this.ctx.currentTime, out = this.sg) {
    const c = this.ctx, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(a); a.connect(out); o.start(t); o.stop(t + dur + .02);
  },
  nz(type, f0, f1, dur, g, t = this.ctx.currentTime, out = this.sg, q = 1) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f); f.connect(a); a.connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  },
  last: {},
  sfx(n) {
    if (!this.ctx || this.ctx.state !== 'running') return; const now = this.ctx.currentTime; if (now - (this.last[n] || 0) < .03) return; this.last[n] = now;
    switch (n) {
      case 'blaster': this.osc('square', 900, 140, .12, .16); this.nz('bandpass', 2500, 600, .08, .2); break;
      case 'shotgun': this.nz('lowpass', 3500, 200, .3, .7); this.osc('triangle', 160, 40, .2, .5); break;
      case 'stream': this.osc('sawtooth', 600, 200, .06, .12); this.nz('highpass', 2000, 900, .05, .16); break;
      case 'rocket': this.nz('bandpass', 400, 2200, .5, .5); this.osc('sawtooth', 90, 220, .3, .2); break;
      case 'eshot': this.osc('sine', 520, 180, .18, .16); this.osc('square', 260, 90, .12, .05); break;
      case 'hit': this.nz('bandpass', 3000, 900, .07, .25, undefined, undefined, 3); this.osc('square', 300, 120, .06, .08); break;
      case 'clank': this.osc('triangle', 1500, 900, .06, .1); break;
      case 'boom': this.nz('lowpass', 1800, 60, .8, .9); this.osc('sine', 120, 28, .6, .8); break;
      case 'bigboom': this.nz('lowpass', 2600, 40, 1.8, 1); this.osc('sine', 90, 22, 1.4, 1); break;
      case 'jump': this.osc('sine', 220, 480, .12, .14); break;
      case 'djump': this.nz('bandpass', 700, 2500, .2, .3); this.osc('triangle', 300, 800, .15, .12); break;
      case 'dash': this.nz('bandpass', 2400, 400, .25, .4); break;
      case 'land': this.nz('lowpass', 500, 90, .1, .3); break;
      case 'hurt': this.osc('sawtooth', 220, 70, .28, .3); this.nz('lowpass', 900, 200, .18, .35); break;
      case 'token': this.osc('sine', 1180, 1190, .09, .13); this.osc('sine', 1760, 1770, .18, .12, now + .06); break;
      case 'power': [440, 554, 659, 880].forEach((f, i) => this.osc('triangle', f, f * 1.01, .18, .16, now + i * .06)); break;
      case 'check': [523, 784, 1046].forEach((f, i) => this.osc('sine', f, f, .3, .14, now + i * .1)); break;
      case 'pad': this.osc('sine', 160, 1100, .35, .3); break;
      case 'die': this.osc('sawtooth', 400, 30, .9, .4); this.nz('lowpass', 2000, 80, .9, .5); break;
      case 'glitch': for (let i = 0; i < 5; i++)this.osc('square', rnd(150, 2200), rnd(100, 900), .04, .09, now + i * .04); break;
      case 'laser': this.osc('sawtooth', 1400, 1000, .6, .2); this.osc('sawtooth', 1412, 990, .6, .2); break;
      case 'charge': this.osc('sine', 150, 1300, .8, .14); break;
      case 'door': this.nz('bandpass', 300, 1500, .5, .4); this.osc('square', 80, 200, .4, .12); break;
      case 'beep': this.osc('square', 880, 880, .05, .06); break;
      case 'win': [392, 523, 659, 784, 1046].forEach((f, i) => { this.osc('sawtooth', f, f, .4, .12, now + i * .12); this.osc('triangle', f / 2, f / 2, .5, .14, now + i * .12); }); break;
    }
  },
  sched() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (!this.playing || Store.data.music < .01) { this.next = c.currentTime + .1; return; }
    if (this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    const sp = 60 / (this.boss ? 150 : 132) / 4;
    while (this.next < c.currentTime + .16) { this.note(this.step++, this.next, sp); this.next += sp; }
  },
  note(s, t, sp) {
    const m = this.mg, bar = (s / 16 | 0), st = s % 16, hot = this.intensity > .35 || this.boss;
    const prog = this.boss ? [0, 0, 1, 0, 0, 0, 6, 5] : [0, 0, 3, 5, 0, 0, -2, 1], root = 41.2 * Math.pow(2, prog[bar % 8] / 12);
    const riff = this.boss ? 'x.xxx.xxx.xxx.xx' : 'x..x..x.x..xx.x.', r2 = 'x.x.x.x.x.x.x.x.';
    // Gitarre / Bass
    if ((hot ? riff : r2)[st] === 'x') {
      const f = root * (st === 14 && bar % 2 ? 1.189 : 1); this.osc('sawtooth', f * 2, f * 2, hot ? sp * 1.5 : sp, hot ? .5 : .14, t, hot ? this.dist : m);
      if (hot) this.osc('sawtooth', f * 2.997, f * 2.997, sp * 1.5, .3, t, this.dist); this.osc('triangle', f, f, sp * 1.4, .3, t, m);
    }
    if (st % 8 === 0 || (hot && (st === 6 || st === 10)) || (this.boss && st % 4 === 0)) this.osc('sine', 150, 38, .18, .8, t, m);
    if (st === 4 || st === 12) { this.nz('highpass', 1200, 900, .16, .34, t, m); this.osc('triangle', 240, 120, .1, .3, t, m); }
    if (st % 2 === 0 || hot) this.nz('highpass', 8000, 7000, st % 4 === 2 ? .09 : .03, .12, t, m);
    const sc = [0, 3, 5, 7, 10, 12, 15], a = (s * 7 + (s >> 3) * 5 + bar * 3) % 11;
    if (a < sc.length && (bar % 4 > 1 || hot)) { const f = root * 8 * Math.pow(2, sc[a] / 12); this.osc('square', f, f, sp * 1.2, .035, t, m); this.osc('sine', f, f, sp, .03, t, this.echo); }
    if (st === 0 && bar % 2 === 0) for (const n of [0, 7, 12, 15]) { const f = root * 4 * Math.pow(2, n / 12); this.osc('triangle', f, f * 1.003, sp * 30, .035, t, m); }
  }
};
