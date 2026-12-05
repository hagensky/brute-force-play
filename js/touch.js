'use strict';
// Handy-Modus: Touch-Steuerung, kompaktes HUD, Querformat, Pause beim App-Wechsel (TOUCH und LITE werden in core.js erkannt)
const Touch = { mv: null, am: null, jump: 0, jumpHeld: false, dash: 0, oc: 0, weapon: 0, pause: 0, moveX: 0, moveY: 0, ax: 0, ay: 0, autoLock: null };
if (TOUCH) {
  document.body.classList.add('touch');
  if (Store.data.autofire === undefined) Store.data.autofire = true;
  const css = document.createElement('style'); css.textContent = `
html,body{overscroll-behavior:none;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.touch .screen,.touch .box{touch-action:pan-y;overflow-y:auto}
#tc{position:fixed;inset:0;display:none;touch-action:none}.playing #tc{display:block}
#tc .b{position:absolute;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#fff;background:rgba(20,28,50,.42);border:2px solid #fff6;text-shadow:0 1px 4px #000;font-size:13px;letter-spacing:.5px}
#tc .b.on{background:#ff8a2bcc;transform:scale(.94)}
#tj{width:92px;height:92px;right:calc(22px + max(env(safe-area-inset-right,0px),var(--sar,0px)));bottom:22px;font-size:34px!important;border-color:#2be0ff!important}
#td.stampf{color:#ff9a3c;border-color:#ff9a3c;font-size:12px}#td{width:68px;height:68px;right:calc(128px + max(env(safe-area-inset-right,0px),var(--sar,0px)));bottom:20px}
#to{width:68px;height:68px;right:calc(30px + max(env(safe-area-inset-right,0px),var(--sar,0px)));bottom:130px;background:#b31bd0aa!important;border-color:#ff2bd0!important;display:none!important}#to.rdy{display:grid!important;animation:bl .4s infinite alternate}
#tw{width:76px;height:76px;left:calc(14px + max(env(safe-area-inset-left,0px),var(--sal,0px)));top:104px;border-radius:14px!important;border-color:#ff8a2b!important;line-height:1}#tw small{font-size:9px;letter-spacing:1px;display:block;text-align:center}#tw b{font-size:30px;color:#ffd34d;display:block;text-align:center}#tp{width:40px;height:40px;right:calc(10px + max(env(safe-area-inset-right,0px),var(--sar,0px)));top:8px;border-radius:8px!important}
.stk{position:absolute;width:116px;height:116px;margin:-58px 0 0 -58px;border-radius:50%;border:2px solid #fff5;background:#0a102055;opacity:.35}.stk.on{opacity:.9}.stk i{position:absolute;left:36px;top:36px;width:44px;height:44px;border-radius:50%;background:#fff8;border:2px solid #fff}
#sa.stk{border-color:#ff8a2b99}#sa i{background:#ff8a2bcc}
.touch #pl{left:calc(10px + max(env(safe-area-inset-left,0px),var(--sal,0px)));top:8px;width:200px;padding:6px 10px}.touch #hpw{height:15px}.touch #hpn{font-size:12px;top:-2px}.touch .row{margin-top:3px;font-size:13px}.touch #ammo{font-size:17px}.touch #ocw{margin-top:4px;height:12px}.touch #oct{line-height:12px}
.touch #sc{top:8px;padding:3px 12px;font-size:17px}.touch #key{font-size:11px}
.touch #ai{right:calc(58px + max(env(safe-area-inset-right,0px),var(--sar,0px)));top:8px;width:150px;padding:5px 10px;font-size:10px}.touch #label{font-size:12px;margin-bottom:2px}.touch #spark{display:none!important}.touch .bar{height:4px;margin:1px 0 3px}.touch #fps{margin-top:0}
.touch #karl{bottom:auto;top:62px;max-width:46vw;padding:5px 12px 5px 8px;gap:8px;background:rgba(6,10,18,.72)}.touch #eye{width:30px;height:30px}.touch #ktext{font-size:13px;line-height:1.2}.touch #karl b{display:none}
.touch #combo{top:34%;right:calc(130px + max(env(safe-area-inset-right,0px),var(--sar,0px)))}.touch #crank{font-size:25px}.touch #cnum{font-size:17px}.touch #boss{top:44px;font-size:11px}.touch #boss>div{height:9px;margin-top:2px}
.touch #titlecard h2{font-size:40px}.touch .bub{font-size:12px;padding:4px 9px;max-width:200px}.touch .pop{font-size:14px}.touch #cross{display:none!important}
.touch .screen{padding:2vh calc(5vw + max(env(safe-area-inset-left,0px),var(--sal,0px)))}.touch h1{font-size:min(13.5vh,80px)}.touch h1 br{display:none}.touch #menu{overflow:hidden}.touch #levels{max-width:88vw}.touch #mskill{margin-top:6px;font-size:12px}.touch #sub0{}.touch .sub{margin:4px 0 6px;font-size:13px}.touch #menu button{padding:9px 18px;margin:3px 0;font-size:15px}.touch #levels button{font-size:12px!important;padding:9px 12px!important;min-height:40px}.touch .box{padding:12px 22px}.touch .box h2{font-size:24px}.touch .box label{margin:9px 0}.touch .box button{padding:10px 16px;font-size:15px}
#rot{display:none;position:fixed;inset:0;z-index:20;background:#05050a;place-items:center;text-align:center;padding:30px;font-size:20px}@media(orientation:portrait){.touch #rot{display:grid}}`;
  document.head.appendChild(css);
  const add = (h) => { const d = document.createElement('div'); d.innerHTML = h; const e = d.firstElementChild; document.body.appendChild(e); return e; };
  const tc = add(`<div id="tc"><div class="stk" id="sm"><i></i></div><div class="stk" id="sa"><i></i></div><div class="b" id="tj">▲</div><div class="b" id="td">DASH</div><div class="b" id="to">TAKT</div><div class="b" id="tw"><small>WAFFE</small><b>1</b></div><div class="b" id="tp">❚❚</div></div>`);
  add('<div id="rot"><div>Bitte Handy quer halten.<br><small>K.A.R.L. hat Nackenschmerzen. Er hat keinen Nacken.</small></div></div>');
  document.body.insertBefore(tc, $('menu'));
  const R0 = 52, rest = () => { const w = innerWidth, h = innerHeight; if (!Touch.mv) place('sm', Math.min(150, w * .15), h - 100, 0, 0, false); if (!Touch.am) place('sa', w - Math.min(285, w * .33), h - 112, 0, 0, false); };
  const place = (id, x, y, dx, dy, on) => { const e = $(id); e.style.left = x + 'px'; e.style.top = y + 'px'; e.classList.toggle('on', on); e.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; };
  const btn = { tj: 1, td: 1, to: 1, tp: 1, tw: 1 }, held = {};
  const tap = id => { if (id === 'tj') { Touch.jump = 1; Touch.jumpHeld = true; } else if (id === 'td') Touch.dash = 1; else if (id === 'to') Touch.oc = 1; else if (id === 'tp') Touch.pause = 1; else if (id === 'tw') Touch.weapon = 1; if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } };
  tc.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  tc.addEventListener('pointerdown', e => {
    e.preventDefault(); Audio2.resume(); const id = e.target.id; try { tc.setPointerCapture(e.pointerId); } catch (x) { }
    if (btn[id]) { held[e.pointerId] = id; $(id).classList.add('on'); tap(id); return; }
    const s = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (e.clientX < innerWidth * .45) { if (!Touch.mv) { Touch.mv = s; move(e); } } else if (!Touch.am) { Touch.am = s; move(e); }
  });
  const move = e => {
    for (const [k, id] of [['mv', 'sm'], ['am', 'sa']]) { const s = Touch[k]; if (!s || s.id !== e.pointerId) continue; let dx = e.clientX - s.x, dy = e.clientY - s.y; const d = Math.hypot(dx, dy); if (d > R0) { const f = (d - R0) / d; if (k === 'mv') { s.x += dx * f; } dx *= R0 / d; dy *= R0 / d; } place(id, s.x, s.y, dx, dy, true); if (k === 'mv') { Touch.moveX = dx / R0; Touch.moveY = -dy / R0; } else { Touch.ax = dx / R0; Touch.ay = -dy / R0; } }
  };
  tc.addEventListener('pointermove', move);
  const up = e => { const b = held[e.pointerId]; if (b) { delete held[e.pointerId]; $(b).classList.remove('on'); if (b === 'tj') Touch.jumpHeld = false; } if (Touch.mv && Touch.mv.id === e.pointerId) { Touch.mv = null; Touch.moveX = Touch.moveY = 0; rest(); } if (Touch.am && Touch.am.id === e.pointerId) { Touch.am = null; Touch.ax = Touch.ay = 0; rest(); } };
  tc.addEventListener('pointerup', up); tc.addEventListener('pointercancel', up); addEventListener('resize', rest);
  Touch.clear = () => { Touch.mv = Touch.am = null; Touch.moveX = Touch.moveY = Touch.ax = Touch.ay = 0; Touch.jumpHeld = false; Touch.jump = Touch.dash = Touch.oc = Touch.weapon = Touch.pause = 0; for (const k in held) { $(held[k]).classList.remove('on'); delete held[k]; } rest(); };
    // Eingabe einspeisen
  const poll = Input.poll; Input.poll = function () {
    poll.call(this); this.mb = false; this.mouseT = -1e6; if (Game.bot) return; const T = Touch, p = Game.player;
    if (Math.abs(T.moveX) > .22) this.moveX = clamp(T.moveX * 1.5, -1, 1); if (T.moveY < -.6) this.down = true; if (T.moveY > .65) this.up = true;
    if (T.jump) this.jumpP = true; if (T.jumpHeld) this.jumpHeld = true;
    // In der Luft: DASH mit Stick seitlich = Luft-Dash, sonst (neutral/unten) = Stampfer
    const air = p && !p.ground && !p.slam && Game.state === 'play', st = air && (Math.abs(T.moveX) < .5 || T.moveY < -.6); if (st !== T.stLbl) { T.stLbl = st; const d = $('td'); d.textContent = st ? 'STAMPF' : 'DASH'; d.classList.toggle('stampf', st); }
    if (T.dash) { if (st) this.slamP = true; else this.dashP = true; } if (T.oc) this.ocP = true; if (T.weapon) this.nextW = 1; if (T.pause) this.pauseP = true;
    T.jump = T.dash = T.oc = T.weapon = T.pause = 0;
    if (Math.hypot(T.ax, T.ay) > .3) { this.aim = [T.ax, T.ay]; this.fire = true; }
    else if (T.am) { this.aim = [p && p.f || 1, 0]; this.fire = true; } // nur angetippt: geradeaus
    else if (Store.data.autofire && Game.state === 'play' && p && !p.dead) { // automatisch aufs nächste sichtbare Ziel
      const sx = p.x, sy = p.y + 1.2; let best = null, bd = 10.5; for (const e of Game.enemies) { if (e.dead || e.sleep) continue; let d = Math.hypot(e.x - sx, e.y + e.h / 2 - sy); if (e === T.autoLock) d -= 2; if (d < bd && Game.los(sx, sy, e.x, e.y + e.h * .55)) { bd = d; best = e; } } T.autoLock = best;
      if (best) { this.aim = [best.x - sx, best.y + best.h * .5 - sy]; this.fire = true; }
      else { const c = Game.objs.find(o => !o.gone && (o.t === 'captcha' || o.t === 'camera') && Math.abs(o.x - sx) < 6 && Math.abs(o.y + o.h / 2 - sy) < 4); if (c) { this.aim = [c.x - sx, (c.t === 'captcha' ? sy : c.y + c.h / 2) - sy]; this.fire = true; } }
    }
  };
  // Vollbild + Querformat
  const goFull = () => { if (APP) return; try { const r = document.fullscreenElement ? Promise.resolve() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }); r.then(() => screen.orientation.lock('landscape')).catch(() => { }); } catch (e) { } };
  for (const k of ['play', 'resume']) { const f = UI[k]; UI[k] = function (...a) { goFull(); Touch.clear(); f.apply(UI, a); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { Touch.wl = w; }).catch(() => { }); }; }
  const pause = UI.pause; UI.pause = function () { pause.call(UI); Touch.clear(); };
  document.addEventListener('fullscreenchange', () => { if (!APP && !document.fullscreenElement) UI.pause(); }); // Zurück-Taste
  document.addEventListener('visibilitychange', () => { if (!Audio2.ctx) return; if (document.hidden) { UI.pause(); Audio2.ctx.suspend(); } else Audio2.ctx.resume(); });
  const hud = UI.hud; UI.hud = function (dt) { hud.call(UI, dt); const p = Game.player; if (p) { const w = String(p.weapon), e = $('tw').lastElementChild; if (e.textContent !== w) e.textContent = w; } if (p) $('to').classList.toggle('rdy', (p.oc || 0) >= 100 && Game.oc <= 0); };
  // Texte und Optionen fürs Handy
  const sg = Level.prototype.sign; Level.prototype.sign = function (t, ...a) { t = t.replace(/^A\/D laufen.*/, 'Links ziehen: laufen · ▲ springen (2x)').replace(/^MAUS .*/, 'Schießt allein · rechts ziehen: zielen').replace(/^In der Luft STRG.*/, 'Springen, dann STAMPF: Stampfer'); return sg.call(this, t, ...a); };
  Karl.L.ocready = ['Overclock bereit. Drück auf TAKT, bevor du überhitzt.'];
  addEventListener('load', () => {
    rest(); Game.dist = 22.5; const lab = (t, id, on, f) => { const l = document.createElement('label'); l.innerHTML = t + `<input type="checkbox" id="${id}" style="width:24px;height:24px">`; $('ovoice').parentElement.after(l); $(id).checked = !!on; $(id).onchange = e => { f(e.target.checked); Store.save(); }; };
    const oq = $('oq'); oq.options[0].text = 'Handy-Grafik (empfohlen)'; oq.options[1].text = 'Maximal (volle PC-Grafik)'; oq.options[2].text = 'Sparsam (Akku schonen)';
    oq.addEventListener('change', () => { // Shader werden beim Start gebaut: Wechsel von/zu "Maximal" braucht einen Neustart
      if ((oq.value !== 'high') === LITE) return; Store.save(); if (Game.state === 'menu') { $('omsg').textContent = 'Grafik wird neu geladen …'; setTimeout(() => location.reload(), 150); } else $('omsg').textContent = 'Wird beim nächsten Start des Spiels aktiv.'; });
    lab('Automatisch schießen', 'oauto', Store.data.autofire, v => Store.data.autofire = v); lab('30 FPS (schont den Akku)', 'o30', Store.data.fps30, v => { Store.data.fps30 = v; R.resetScale(); });
    $('helps').querySelector('table').innerHTML = [['Laufen', 'Links ziehen'], ['Springen', '▲ (zweimal = Doppelsprung)'], ['Schießen', 'Automatisch, rechts antippen (geradeaus) oder ziehen (zielen)'], ['Dash', 'DASH'], ['Stampfer', 'Springen, dann DASH (ohne Seitwärts-Richtung) – der Knopf zeigt dann STAMPF'], ['Durch Plattform fallen', 'Links nach unten ziehen + ▲'], ['Overclock', 'TAKT (erscheint, wenn geladen)'], ['Waffe wechseln', 'WAFFE (links oben) schaltet 1 bis 5 durch'], ['Dash-Sprung', 'DASH, dann sofort ▲: weiter Sprung']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  });
}
