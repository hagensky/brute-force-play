'use strict';
const SOLID_INV = 99;
const nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const THEMES = [
  { name: 'city', kind: 0, top: [.035, .03, .12], hor: [.3, .075, .17], bot: [.05, .035, .09], sunN: nrm([.35, .75, .6]), sunC: [2.6, 1.5, 1.25], acc: [.1, .85, 1.1], acc2: [1.2, .15, .7], liq: [.2, 1.1, .25], tint: [1.0, .98, 1.1], fog: .02, amb: .8, mat: 2, wall: 0 },
  { name: 'server', kind: 1, top: [.02, .05, .09], hor: [.05, .22, .32], bot: [.02, .05, .08], sunN: nrm([-.3, .8, .65]), sunC: [1.0, 1.5, 1.9], acc: [.1, 1.0, .75], acc2: [.25, .5, 1.4], liq: [.1, .8, 1.3], tint: [.9, 1.0, 1.12], fog: .05, amb: .85, mat: 1, wall: 9 },
  { name: 'forge', kind: 2, top: [.07, .02, .025], hor: [.27, .075, .025], bot: [.16, .04, .015], sunN: nrm([.3, .75, .65]), sunC: [2.3, 1.4, 1.0], acc: [1.3, .45, .08], acc2: [1.2, .12, .1], liq: [1.8, .45, .05], tint: [1.1, .95, .88], fog: .03, amb: .75, mat: 6, wall: 0 }
];
class Level {
  constructor(w, h, th, name, sub) { this.w = w; this.h = h; this.theme = th; this.name = name; this.sub = sub; this.g = new Uint8Array(w * h); this.things = []; this.ows = []; this.liqs = []; this.signs = []; this.start = [3, 8]; }
  at(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || x >= this.w) return SOLID_INV; if (y < 0 || y >= this.h) return 0; return this.g[y * this.w + x]; }
  fill(x0, y0, x1, y1, m = this.theme.mat) { for (let y = y0; y <= y1; y++)for (let x = x0; x <= x1; x++)if (x >= 0 && x < this.w && y >= 0 && y < this.h) this.g[y * this.w + x] = m; }
  gr(x0, x1, top, m) { this.fill(x0, 0, x1, top - 1, m); }
  ow(x, y, w) { this.ows.push({ x, y, w }); }
  liq(x0, x1, y) { this.liqs.push({ x0, x1: x1 + 1, y }); }
  add(t, x, y, o = {}) { this.things.push(Object.assign({ t, x, y }, o)); return this; }
  sign(t, x, y, h = .8, c, z = -2.2, mono) { this.signs.push({ t, x, y, z, h, c: c || this.theme.acc.map(v => v * 1.5), mono }); }
  tokens(x, y, n, dx = 1, dy = 0) { for (let i = 0; i < n; i++)this.add('token', x + i * dx, y + i * dy); }
}
const LEVELS = [
  () => {
    const L = new Level(192, 28, THEMES[0], 'PROMPT CITY', 'Wo jede Straßenlaterne eine Meinung hat');
    const P = [1.7, .25, 1.0], Y = [1.6, 1.1, .2];
    L.gr(0, 22, 5); L.sign('PROMPT CITY', 9, 11.2, 1.7, P, -3.4); L.sign('Einwohner: 0 Menschen, 4 Mio. Agenten', 9, 9.7, .62, null, -3.4);
    L.sign('A/D laufen · LEERTASTE springen (2x = Doppelsprung)', 8, 7.6, .5, Y, -2.5, 1); L.sign('MAUS / J schießen · SHIFT Dash', 18, 8.4, .5, Y, -2.5, 1);
    L.tokens(7, 6, 4); L.add('crate', 12, 5); L.add('crate', 13, 5); L.add('crate', 12.5, 6); L.add('walker', 19, 5);
    L.add('assist', 24, 4.8, { w: 2 });
    L.gr(27, 45, 5); L.ow(31, 8, 5); L.ow(36, 11, 4); L.tokens(31.5, 9, 4); L.tokens(36.5, 12, 3); L.add('heal', 38, 12); L.add('walker', 35, 5); L.add('walker', 34, 8, { min: .3 }); L.add('camera', 40, 10); L.add('barrel', 41, 5); L.add('clip', 40, 5, { min: .45 });
    L.sign('CAPTCHA CAFÉ', 33, 12.6, 1.1, P, -3); L.sign('Jetzt mit 7 % mehr Realität', 33, 11.7, .45, null, -3);
    L.ow(43, 7, 2); L.gr(46, 56, 9); L.add('drone', 51, 13); L.add('drone', 54, 14, { min: .4 }); L.tokens(48, 10, 4); L.add('shotgun', 53, 10);
    L.sign('WIR STELLEN EIN: MENSCHEN (als Deko)', 51, 13.2, .6, Y, -3);
    L.add('maybe', 59, 8, { w: 2.4 }); L.add('assist', 57.6, 8, { w: 1.3 }); L.sign('Diese Plattform wurde von KI generiert →', 56.5, 11.4, .42, Y, -2.5, 1);
    L.gr(63, 80, 7); L.add('check', 64, 7); L.fill(66, 12, 79, 13, 1); L.add('turret', 73, 12, { ceil: 1 }); L.add('clip', 76, 7); L.add('clip', 78, 7, { min: .25 }); L.add('walker', 71, 7, { min: .35 }); L.add('crate', 69, 7); L.add('ammo', 70, 8); L.ow(64, 10, 1.8);
    L.add('rocket', 74, 14); L.tokens(68, 14, 8); L.add('secret', 73, 14.5); L.sign('BITTE NICHT DIE BOTS FÜTTERN', 73, 10.4, .55, null, -3);
    L.gr(81, 92, 1); L.liq(81, 92, 3); L.add('mover', 83, 7, { w: 2.6, x2: 88, sp: 2.4 }); L.add('assist', 86, 9.5, { w: 2 }); L.add('drone', 88, 12); L.sign('Ungefilterte Kommentarspalte', 87, 5.2, .55, [.6, 1.6, .4], -2.5);
    L.gr(93, 120, 6); L.ow(97, 9, 3); L.ow(101, 12, 3); L.fill(105, 14, 111, 14, 1); L.add('key', 109, 15); L.add('halluz', 106, 15, { min: .5 }); L.add('walker', 103, 6); L.add('walker', 112, 6); L.add('clip', 114, 6, { min: .3 }); L.add('drone', 101, 15, { min: .25 }); L.add('barrel', 110, 6); L.add('heal', 98, 10); L.tokens(101.5, 13, 3);
    L.sign('API-KEY HIER OBEN ↑', 98, 12, .55, Y, -2.5, 1); L.fill(118, 10, 118, 27, 1); L.add('door', 118, 6, { h: 4 }); L.sign('401', 116.2, 9.2, 1.1, [1.8, .2, .2], -2.2);
    L.gr(121, 135, 6); L.add('check', 122, 6); L.add('heavy', 130, 6); L.add('walker', 133, 6, { min: .4 }); L.add('stream', 124, 7); L.add('heal', 126, 7); L.add('camera', 128, 11); L.sign('KOMMENTAR: // hier passiert später was', 128, 9.6, .5, null, -2.6, 1);
    L.ow(137, 8, 2.4); L.add('assist', 139.2, 8, { w: 1.6 }); L.gr(141, 150, 10); L.add('drone', 145, 14); L.add('drone', 148, 15, { min: .35 }); L.add('turret', 148, 10); L.tokens(142, 11, 5);
    L.gr(151, 158, 6); L.add('clip', 154, 6); L.add('clip', 156, 6); L.add('clip', 157, 6, { min: .5 }); L.add('crate', 152, 6); L.add('heal', 152, 7.5); L.add('barrel', 155, 6);
    L.add('maybe', 160.5, 7, { w: 2.2 }); L.add('maybe', 164, 8, { w: 2.2 }); L.add('assist', 162.4, 5.5, { w: 1.8 }); L.sign('404: BODEN NICHT GEFUNDEN', 163, 11, .75, [1.8, .3, .3], -2.8);
    L.gr(167, 191, 6); L.add('check', 168, 6); L.add('heavy', 178, 6); L.add('halluz', 175, 6, { min: .3 }); L.add('walker', 182, 6); L.add('drone', 180, 11, { min: .45 }); L.add('ammo', 171, 7); L.add('portal', 187, 6); L.sign('UPLOAD', 187, 11, 1.2, null, -2.4); L.sign('(du bist das Produkt)', 187, 10.1, .5, P, -2.4);
    return L;
  },
  () => {
    const L = new Level(202, 30, THEMES[1], 'DER KÜHLKELLER', 'Hier werden heiße Takes heruntergekühlt');
    const G = [.3, 1.6, .7], B = [.4, .8, 1.8], Y = [1.6, 1.1, .2]; L.fill(0, 24, 201, 29, 1);
    L.gr(0, 20, 5); L.sign('RECHENZENTRUM NORD', 9, 11, 1.2, G, -2.45); L.sign('Betreten auf eigene Wahrscheinlichkeitsverteilung', 9, 9.9, .5, B, -2.45); L.tokens(8, 6, 4); L.add('walker', 14, 5); L.add('clip', 17, 5); L.add('barrel', 19, 5); L.add('drone', 13, 11, { min: .5 });
    L.gr(21, 30, 1); L.liq(21, 30, 3); L.add('mover', 21.6, 5, { w: 2.6, x2: 27.4, sp: 2.4 }); L.add('assist', 25, 7.5, { w: 2 }); L.sign('KÜHLMITTEL – kein Energydrink', 26, 8.6, .55, B, -2.45);
    L.gr(31, 50, 5); L.ow(34, 9, 12); L.fill(38, 15, 42, 23); L.add('turret', 40, 15, { ceil: 1 }); L.add('walker', 37, 9); L.add('walker', 43, 9, { min: .3 }); L.add('walker', 40, 5); L.add('heal', 45, 10); L.tokens(35, 10, 5); L.add('crate', 33, 5); L.add('crate', 34, 5); L.add('camera', 36, 13);
    L.fill(50, 9, 50, 23); L.add('captcha', 50, 5, { h: 4 }); L.sign('☐ Ich bin kein Roboter', 45.5, 7.6, .6, [1.8, 1.8, 1.8], -2.2); L.sign('(Kästchen bitte erschießen)', 45.5, 6.9, .4, Y, -2.2);
    L.gr(51, 63, 5); L.add('check', 52, 5); L.ow(53, 8, 4); L.ow(58, 11, 4); L.ow(53, 14, 3); L.gr(64, 70, 16); L.ow(59, 14, 3); L.add('drone', 57, 11); L.add('drone', 61, 15, { min: .25 }); L.add('turret', 69, 16, { min: .3 }); L.tokens(58.5, 12, 3); L.add('shotgun', 54, 15); L.add('walker', 60, 5); L.sign('Aufzug außer Betrieb (er sucht noch nach Sinn)', 58, 18.2, .5, G, -2.45);
    L.gr(71, 90, 8); L.fill(74, 18, 90, 23); L.add('halluz', 82, 8); L.add('heavy', 87, 8); L.add('clip', 79, 8, { min: .3 }); L.add('ammo', 73, 9); L.add('heal', 90, 9); L.add('barrel', 84, 8); L.sign('Achtung: Halluzinationen! (vielleicht)', 80, 12.2, .62, [1.2, .4, 1.8], -2.45);
    L.add('maybe', 92.5, 9, { w: 2.2 }); L.add('maybe', 95.7, 10, { w: 2.2 }); L.add('maybe', 98.6, 9, { w: 2 }); L.add('assist', 94.4, 7, { w: 1.8 }); L.add('drone', 96, 15, { min: .4 });
    L.gr(101, 125, 8); L.add('check', 102, 8); L.ow(104, 11, 3); L.ow(108, 14, 3); L.fill(112, 17, 120, 17); L.add('key', 118, 18); L.add('walker', 115, 18); L.add('walker', 108, 8); L.add('halluz', 114, 8, { min: .35 }); L.add('clip', 112, 8); L.add('clip', 118, 8, { min: .2 }); L.add('turret', 116, 17, { ceil: 1, min: .3 }); L.add('stream', 105, 12); L.tokens(108.4, 15, 3); L.sign('Passwort: passwort123 (top secret)', 106, 18.6, .5, Y, -2.45, 1);
    L.fill(124, 12, 124, 23); L.add('door', 124, 8, { h: 4 });
    L.gr(126, 150, 8); L.add('check', 127, 8); L.add('clip', 133, 8); L.add('clip', 135, 8); L.add('clip', 137, 8, { min: .25 }); L.add('clip', 139, 8, { min: .5 }); L.add('heavy', 144, 8); L.add('drone', 138, 14); L.add('rocket', 130, 9); L.add('heal', 146, 9); L.add('barrel', 136, 8); L.ow(132, 12, 5); L.tokens(132.5, 13, 5); L.sign('Nest der Büroklammern – Artenschutzgebiet', 136, 11, .55, G, -2.45);
    L.add('pad', 148, 8); L.sign('SCALE UP ↑', 148, 12, .7, Y, -2.45); L.gr(151, 160, 16); L.add('walker', 156, 16); L.add('turret', 159, 16, { min: .3 }); L.add('secret', 152, 21); L.add('armor', 157, 17);
    L.gr(161, 170, 6); L.add('halluz', 167, 6); L.add('drone', 165, 12); L.add('drone', 169, 13, { min: .4 }); L.add('check', 162, 6); L.add('ammo', 164, 7);
    L.gr(171, 182, 1); L.liq(171, 182, 3); L.add('mover', 172, 7, { w: 2.6, x2: 175, sp: 2.2 }); L.add('maybe', 179, 8, { w: 2.4 }); L.add('assist', 181, 6, { w: 1.4 }); L.add('assist', 177.6, 8, { w: 1.4 });
    L.gr(183, 201, 6); L.add('heavy', 191, 6); L.add('walker', 188, 6); L.add('heavy', 194, 6, { min: .6 }); L.add('heal', 184, 7); L.add('portal', 198, 6); L.sign('DEPLOY ON FRIDAY', 196, 11, 1, G, -2.45);
    return L;
  },
  () => {
    const L = new Level(216, 30, THEMES[2], 'GPU-SCHMELZE', 'Trainingskosten: ein kleiner Kontinent');
    const F = [1.8, .6, .12], Y = [1.6, 1.1, .2], W = [1.7, 1.6, 1.4]; L.gr(0, 15, 6); L.sign('GPU-SCHMELZE', 8, 12, 1.6, F, -3.4); L.sign('Bitte Grafikkarten hier einwerfen', 8, 10.6, .55, Y, -3.4); L.add('walker', 12, 6); L.add('drone', 14, 11); L.add('heal', 5, 7);
    L.gr(16, 45, 0); L.liq(16, 45, 2); L.gr(19, 22, 6); L.gr(26, 29, 8); L.add('walker', 28, 8); L.add('mover', 31, 8, { w: 2.6, x2: 35.5, sp: 2.6 }); L.gr(39, 42, 7); L.add('turret', 41, 7); L.add('drone', 33, 13, { min: .25 }); L.tokens(20, 7, 3); L.add('assist', 23.4, 6.5, { w: 1.8 }); L.add('assist', 30.2, 8, { w: 1.2 }); L.add('assist', 43.6, 6, { w: 1.6 });
    L.gr(46, 70, 6); L.add('check', 47, 6); L.ow(51, 9, 5); L.ow(58, 11, 5); L.add('heavy', 60, 6); L.add('walker', 53, 9); L.add('walker', 65, 6, { min: .3 }); L.add('halluz', 60, 11, { min: .4 }); L.add('clip', 63, 6); L.add('clip', 66, 6, { min: .35 }); L.add('barrel', 57, 6); L.add('barrel', 64, 6); L.add('shotgun', 60, 12); L.tokens(51.5, 10, 4); L.sign('TAGE OHNE SINGULARITÄT: 0', 56, 14, .9, [1.8, .2, .1], -3);
    L.gr(71, 74, 10); L.gr(75, 82, 13); L.add('turret', 79, 13); L.add('drone', 76, 17); L.add('heal', 81, 14); L.add('camera', 73, 15);
    L.gr(83, 95, 0); L.liq(83, 95, 3); L.add('mover', 84, 9, { w: 2.6, x2: 84, y2: 14, sp: 2.2 }); L.add('mover', 89.5, 14, { w: 2.6, x2: 89.5, y2: 9.5, sp: 2.2 }); L.add('assist', 92.8, 11.5, { w: 2 }); L.add('drone', 89, 18, { min: .3 });
    L.gr(96, 115, 13); L.add('check', 97, 13); L.add('halluz', 104, 13); L.add('heavy', 110, 13); L.add('halluz', 112, 13, { min: .5 }); L.add('walker', 107, 13, { min: .25 }); L.add('stream', 99, 14); L.add('rocket', 101, 14); L.add('barrel', 108, 13); L.sign('Wir trainieren auf DEINEN Fehlern', 106, 18, .75, F, -3);
    L.add('maybe', 117, 13, { w: 2.2 }); L.add('maybe', 120, 12, { w: 2.2 }); L.add('maybe', 122.8, 10.5, { w: 2 }); L.add('assist', 118.6, 10, { w: 2 });
    L.gr(125, 145, 9); L.add('check', 126, 9); L.ow(128, 12, 3); L.ow(132, 15, 3); L.fill(136, 17, 141, 17, 1); L.add('key', 139, 18); L.add('turret', 138, 17, { ceil: 1 }); L.add('walker', 137, 18); L.add('clip', 133, 9); L.add('clip', 136, 9, { min: .3 }); L.add('heavy', 140, 9, { min: .4 }); L.add('drone', 130, 18); L.tokens(132.4, 16, 3); L.fill(144, 13, 144, 29, 1); L.add('door', 144, 9, { h: 4 });
    L.gr(146, 165, 9); L.add('check', 147, 9); L.add('walker', 154, 9); L.add('heavy', 158, 9); L.add('drone', 156, 14); L.add('halluz', 160, 9, { min: .45 }); L.add('heal', 163, 10); L.add('armor', 164, 10); L.add('ammo', 162, 10); L.add('ammo', 161, 10); L.sign('Letzte Tankstelle vor der Künstlichen Superintelligenz', 157, 13.6, .55, Y, -3);
    L.add('assist', 167.4, 8.6, { w: 1.8 }); L.gr(171, 215, 8); L.add('check', 172, 8); L.ow(181, 11, 4); L.ow(189, 13, 5); L.ow(198, 11, 4); L.fill(209, 8, 215, 29); L.add('boss', 202, 8); L.arena = { x0: 175, x1: 209, y: 8 }; L.sign('CONTEXT WINDOW: ∞', 192, 18.4, 1.4, [1.8, .25, .1], -3.2); L.sign('(Schätzung)', 192, 17.1, .6, W, -3.2);
    return L;
  }
];

// ---------- Geometrie & Deko ----------
function buildLevel(L) {
  const V = [], I = [], chunks = [], th = L.theme, ZF = .75, ZB = -2.4, at = (x, y) => { const v = L.at(x, y); return x < 0 || x >= L.w ? 1 : v && v !== SOLID_INV ? v : 0; };
  const dist = new Float32Array(L.w * L.h).fill(9); for (let y = 0; y < L.h; y++)for (let x = 0; x < L.w; x++)if (!L.g[y * L.w + x]) dist[y * L.w + x] = 0;
  const dg = (x, y) => x < 0 || x >= L.w || y < 0 || y >= L.h ? 9 : dist[y * L.w + x]; for (let k = 0; k < 7; k++)for (let y = 0; y < L.h; y++)for (let x = 0; x < L.w; x++) { const i = y * L.w + x; if (dist[i]) dist[i] = Math.min(dist[i], 1 + Math.min(dg(x - 1, y), dg(x + 1, y), dg(x, y - 1), dg(x, y + 1))); }
  const quad = (a, b, c, d, n, l, ao) => { const o = V.length / 8;[a, b, c, d].forEach((p, i) => V.push(p[0], p[1], p[2], n[0], n[1], n[2], l, ao[i])); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  const vao = (x, y) => { const m = Math.min(dg(x - 1, y - 1), dg(x, y - 1), dg(x - 1, y), dg(x, y)); return clamp(1 - Math.min(m, 6) * .17, .06, 1); };
  for (let cx = 0; cx < L.w; cx += 16) {
    const s = I.length; for (let x = cx; x < Math.min(L.w, cx + 16); x++) {
      for (let y = 0; y < L.h; y++) {
        const m = at(x, y); if (!m) continue; const l = m - 1;
        quad([x, y, ZF], [x + 1, y, ZF], [x + 1, y + 1, ZF], [x, y + 1, ZF], [0, 0, 1], l, [vao(x, y), vao(x + 1, y), vao(x + 1, y + 1), vao(x, y + 1)]);
        if (!at(x, y + 1) && y < L.h - 1) { const a = at(x - 1, y + 1) ? .4 : 1, b = at(x + 1, y + 1) ? .4 : 1; quad([x, y + 1, ZF], [x + 1, y + 1, ZF], [x + 1, y + 1, ZB], [x, y + 1, ZB], [0, 1, 0], th.kind === 2 ? 4 : l === 8 ? 4 : l, [a, b, b * .55, a * .55]); }
        if (y > 0 && !at(x, y - 1)) quad([x, y, ZB], [x + 1, y, ZB], [x + 1, y, ZF], [x, y, ZF], [0, -1, 0], l, [.3, .3, .6, .6]);
        if (!at(x - 1, y)) quad([x, y, ZB], [x, y, ZF], [x, y + 1, ZF], [x, y + 1, ZB], [-1, 0, 0], l, [.4, .7, 1, .6]);
        if (!at(x + 1, y)) quad([x + 1, y, ZF], [x + 1, y, ZB], [x + 1, y + 1, ZB], [x + 1, y + 1, ZF], [1, 0, 0], l, [.7, .4, .6, 1]);
      }
      if (th.wall) for (let y = 0; y < L.h; y += 2) { if (x % 2) continue; quad([x, y, -2.9], [x + 2, y, -2.9], [x + 2, y + 2, -2.9], [x, y + 2, -2.9], [0, 0, 1], (x >> 3) % 3 === 1 ? 2 : (x >> 3) % 3 === 2 ? 0 : 8, [.7, .7, .8, .8]); }
      for (const q of L.liqs) if (x >= q.x0 && x < q.x1) { const f = Math.max(0, 0); quad([x, q.y, ZF], [x + 1, q.y, ZF], [x + 1, q.y, -2.9], [x, q.y, -2.9], [0, 1, 0], 15, [1, 1, 1, 1]); quad([x, f, ZF], [x + 1, f, ZF], [x + 1, q.y, ZF], [x, q.y, ZF], [0, 0, 1], 15, [0, 0, 1, 1]); }
    }
    if (I.length > s) chunks.push({ x0: cx, x1: cx + 16, o: s, n: I.length - s });
  }
  // Deko
  const D = [], r = seeded(L.w * 7 + th.kind), rr = (a, b) => a + r() * (b - a), box = (x, y, z, hx, hy, hz, rad, m, q = Q.id, t) => D.push(R.mkProp('box', x, y, z, q, hx, hy, hz, rad, m, t)), cyl = (x, y, z, hx, hy, rad, m, q = Q.id, t) => D.push(R.mkProp('cyl', x, y, z, q, hx, hy, hx, rad, m, t));
  const metal = { c: [.3, .32, .36], r: .4, m: .8 }, dark = { c: [.06, .065, .08], r: .5, m: .5 }, plate = { c: [.45, .47, .5], r: .4, m: .8, l: 4 }, acc = { c: th.acc, e: 2.2 }, acc2 = { c: th.acc2, e: 2.2 }, haz = { c: [.7, .7, .7], l: 3 }, HZ = Q.z(Math.PI / 2);
  L.lights = []; L.cones = []; L.fans = []; const topAt = (x, yMax = L.h) => { for (let y = yMax - 1; y >= 0; y--) if (at(x, y) && !at(x, y + 1)) return y + 1; return 0; };
  const gtop = x => { let y = 0; while (y < L.h && at(x, y)) y++; return y; };
  // Kantenleisten
  for (let y = 0; y < L.h - 1; y++) { let s = -1; for (let x = 0; x <= L.w; x++) { const e = x < L.w && at(x, y) && !at(x, y + 1); if (e && s < 0) s = x; if ((!e || x - s >= 8) && s >= 0) { const w = x - s; box(s + w / 2, y + .9, ZF + .04, w / 2, .1, .07, .04, (s * 3 + y) % 5 < 2 ? haz : metal); if ((s + y) % 3 === 0) box(s + w / 2, y + .72, ZF + .03, Math.max(.2, w / 2 - .4), .03, .03, .02, (s + y) % 2 ? acc : acc2); s = e ? x : -1; } } }
  for (const o of L.ows) { box(o.x + o.w / 2, o.y - .13, -.35, o.w / 2, .13, 1.0, .05, plate); box(o.x + o.w / 2, o.y - .14, .68, o.w / 2 - .1, .035, .03, .02, acc); for (const s of [.25, o.w - .25]) { box(o.x + s, o.y - .5, -1.1, .07, .4, .07, .02, metal); } box(o.x + o.w / 2, o.y - .34, -1.1, o.w / 2, .06, .06, .03, dark); }
  for (const s of L.signs) { const w = s.t.length * s.h * .29; s.pw = w; }
  const isGround = x => gtop(x) >= 3;
  if (th.deco) th.deco({ L, D, r, rr, box, cyl, metal, dark, plate, acc, acc2, haz, HZ }); else if (th.kind === 0) {
    for (let x = -10; x < L.w + 20; x += rr(3.5, 6)) { const h = rr(5, 15), z = rr(-9, -6.5); box(x, h - 4, z - 2, rr(1.6, 2.8), h, 2, .06, { c: [.07, .065, .1], e: .9, l: 20 }, Q.y(rr(-.1, .1))); if (r() < .5) { box(x, 2 * h - 4 + .6, z - 2, .05, 1, .05, .02, metal); box(x, 2 * h - 3 + .7, z - 2, .09, .09, .09, .09, { c: [1.5, .1, .1], e: 2 }); } if (r() < .45) box(x + rr(-1, 1), rr(6, 16), z + .1, .12, rr(1, 2.4), .06, .04, r() < .5 ? acc : acc2); }
    for (let x = -50; x < L.w + 60; x += rr(5, 9)) { const h = rr(8, 22), z = rr(-40, -20); box(x, h - 8, z, rr(2, 5), h, 3, .1, { c: [.05, .045, .08], e: .8, l: 20 }); }
    for (let x = -100; x < L.w + 120; x += rr(9, 16)) { const h = rr(16, 38); box(x, h - 10, rr(-90, -60), rr(4, 9), h, 4, .1, { c: [.04, .035, .07], e: .6, l: 20 }); }
    for (let x = 5; x < L.w; x += 11) { const g = gtop(x); if (g < 3) continue; cyl(x, g + 2.2, -1.7, .07, 2.2, .03, metal); box(x + .5, g + 4.4, -1.6, .6, .06, .1, .04, metal); box(x + .9, g + 4.32, -1.6, .28, .04, .09, .03, { c: [1, .75, .45], e: 5 }); L.lights.push([x + .9, g + 3.8, -.6, 9, 9, 5.2, 2.4]); L.cones.push([x + .9, g + 2.2, -1.5, 1.6, 2.1, .16, .1, .05]); }
    for (let x = 1; x < L.w; x++) { const g = gtop(x); if (g < 3 || gtop(x + 1) !== g) continue; cyl(x, g + .45, -2.2, .04, .45, .02, metal); box(x + .5, g + .85, -2.2, .5, .035, .035, .02, metal); }
  } else if (th.kind === 1) {
    for (let x = 2; x < L.w; x += 6) { box(x, 12, -2.6, .35, 13, .4, .06, { c: [.5, .52, .56], l: 0 }); box(x, 12, -2.16, .05, 13, .04, .02, (x / 6 | 0) % 3 ? acc : acc2); }
    for (let x = 4; x < L.w; x += 3) { const g = gtop(x); if (g < 3 || r() < .3) continue; const h = rr(1.2, 2); box(x, g + h, -2.45, .85, h, .4, .05, { c: [.7, .75, .85], l: 2 }); }
    for (let y of [10.5, 14.2, 20.5]) { for (let x = 0; x < L.w; x += 12) { cyl(x + 6, y, -2.5, .22, 6, .05, { c: [.25, .34, .4], r: .35, m: .8 }, HZ); cyl(x + 6, y + .5, -2.5, .1, 6, .04, { c: [.45, .2, .12], r: .4, m: .8 }, HZ); cyl(x + .2, y, -2.5, .3, .14, .05, metal, HZ); } }
    for (let x = 5; x < L.w; x += 9) { let y = 23; const g = gtop(x); box(x, 23.7, -.8, 1, .12, .25, .05, metal); box(x, 23.55, -.8, .85, .05, .15, .04, { c: [.6, .95, 1], e: 5 }); const ly = Math.min(g + 6.5, 22); box(x, ly, -2.2, .7, .07, .2, .04, { c: [.6, .95, 1], e: 4 }); L.lights.push([x, ly - .4, -.6, 9.5, 2.2, 5.2, 6.4]); L.cones.push([x, ly - 2.4, -1.6, 2, 2.4, .04, .12, .15]); }
    for (let x = 11; x < L.w; x += 17) L.fans.push([x, 17, -2.55, 1.3]);
  } else {
    for (let x = -10; x < L.w + 20; x += rr(7, 12)) { const z = rr(-12, -7), h = rr(7, 16); cyl(x, h - 6, z, rr(1.2, 2.2), h, .2, { c: [.3, .24, .22], l: 8 }, Q.id, -.12); box(x, 2 * h - 6.5, z, 1.5, .08, 1.5, .05, acc2); if (r() < .5) { box(x + rr(-2, 2), 3, z + 2.4, rr(.2, .4), 7, .1, .05, { c: [1.6, .45, .06], e: 2.2 }); } }
    for (let x = -60; x < L.w + 60; x += rr(8, 15)) { const h = rr(10, 26); box(x, h - 9, rr(-60, -25), rr(3, 7), h, 4, .2, { c: [.09, .06, .05], e: .5, l: 20 }, Q.id, -.25); }
    for (let x = 4; x < L.w; x += 8) { const g = gtop(x); if (g < 3) continue; box(x, g + 2.6, -2.3, .3, 2.6, .3, .05, { c: [.4, .36, .34], l: 8 }); box(x, g + 5.3, -2.3, 2.6, .18, .25, .05, { c: [.35, .3, .28], l: 4 }); box(x, g + 4.7, -1.9, .14, .2, .14, .06, { c: [1.4, .6, .15], e: 4 }); L.lights.push([x, g + 4.2, -.8, 8.5, 8, 3.4, 1]); L.cones.push([x, g + 3, -1.7, 1.2, 1.7, .16, .07, .02]); }
    for (let x = 6; x < L.w; x += 9.5) for (let k = 0; k < 9; k++)box(x + .1 * Math.sin(k), 26 - k * .5, -1.8, .07, .22, .07, .06, dark, Q.y(k % 2 * 1.57));
  }
  for (const q of L.liqs) for (let x = q.x0 + 2; x < q.x1; x += 5) L.lights.push([x, q.y + 1, 0, 9, th.liq[0] * 6, th.liq[1] * 6, th.liq[2] * 6]);
  for (const s of L.signs) if (s.h > .7) L.lights.push([s.x, s.y, s.z + 1.6, 7, s.c[0] * 2.4, s.c[1] * 2.4, s.c[2] * 2.4]);
  L.props = D; R.setLevel(V, I, chunks, th, L.signs);
}
