'use strict';
// ---------- Training für neue Spieler ----------
// Läuft am Anfang von Level 1: Schritt für Schritt, jeder Schritt wartet, bis man ihn wirklich gemacht hat.
// Startet automatisch beim allerersten Spiel; jederzeit wieder über "Steuerung" → "Training starten".
const Tut = {
  on: false, i: 0, t: 0, ok: 0, forced: false, saw: {},
  dev() { if (TOUCH) return 't'; try { if ([...navigator.getGamepads()].some(g => g && g.connected)) return 'g'; } catch (e) { } return 'k'; },
  // txt: [Touch, Tastatur/Maus, Gamepad] · hl: Touch-Element zum Hervorheben · done: erledigt? · info: Sekunden, nach denen es von selbst weitergeht
  steps: [
    { txt: ['Links auf den Bildschirm tippen und nach rechts ziehen: laufen.', '<kbd>D</kbd> oder <kbd>→</kbd> halten: laufen.', 'Linker Stick: laufen.'], hl: 'sm', done: (p, T) => Math.abs(p.x - T.x0) > 4 },
    { txt: ['▲ antippen: springen. Spring auf die Kisten!', '<kbd>Leertaste</kbd>: springen. Spring auf die Kisten!', '<kbd>A</kbd>: springen. Spring auf die Kisten!'], hl: 'tj', done: p => !p.ground && p.vy > 6 },
    { txt: ['In der Luft noch einmal ▲: Doppelsprung.', 'In der Luft noch einmal <kbd>Leertaste</kbd>: Doppelsprung.', 'In der Luft noch einmal <kbd>A</kbd>: Doppelsprung.'], hl: 'tj', done: p => p.flip > .5 },
    { txt: ['Geschossen wird automatisch, sobald ein Gegner in Sicht ist. Zum Zielen rechts tippen und ziehen. Erledige den Bot!', 'Mit der Maus zielen, linke Maustaste halten: schießen. Erledige den Bot!', 'Rechter Stick: zielen, <kbd>RT</kbd>: schießen. Erledige den Bot!'], hl: 'sa', done: () => Game.st.kills > 0 || Game.st.shots > 25 },
    { txt: ['DASH: kurzer Sprint – solange er dauert, trifft dich nichts.', '<kbd>Shift</kbd> oder rechte Maustaste: Dash – solange er dauert, trifft dich nichts.', '<kbd>B</kbd>: Dash – solange er dauert, trifft dich nichts.'], hl: 'td', done: p => p.dash > 0 },
    { txt: ['Stampfer: Spring, lass den Stick los und tipp in der Luft auf STAMPF.', 'Stampfer: Spring und drück in der Luft <kbd>Strg</kbd>.', 'Stampfer: Spring, dann in der Luft Stick nach unten + <kbd>B</kbd>.'], hl: 'td', done: p => !!p.slam },
    { txt: ['WAFFE (links oben) schaltet durch deine Waffen. Neue findest du im Level.', '<kbd>1</kbd>–<kbd>5</kbd>, <kbd>Q</kbd> oder Mausrad: Waffe wechseln. Neue findest du im Level.', '<kbd>Y</kbd>: Waffe wechseln. Neue findest du im Level.'], hl: 'tw', done: (p, T) => T.saw.w, info: 9 },
    { txt: ['Geschafft! ❚❚ oben rechts pausiert. Alles Weitere steht im Menü unter „Steuerung“.', 'Geschafft! <kbd>Esc</kbd> pausiert. Alles Weitere steht im Menü unter „Steuerung“.', 'Geschafft! <kbd>Start</kbd> pausiert. Alles Weitere steht im Menü unter „Steuerung“.'], end: 1, info: 6 }
  ],
  init() {
    const css = document.createElement('style');
    css.textContent = `#tut{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:15;width:min(560px,80vw);background:rgba(6,10,18,.9);border:1px solid #ff8a2b88;border-top:3px solid #ff8a2b;padding:10px 14px 10px;display:none;font-size:16px;line-height:1.35;box-shadow:0 6px 24px #0008;pointer-events:none}
#tut.on{display:block}#tut .h{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:2px;color:#ff9a3c;font-weight:800;margin-bottom:5px}
#tut .d{display:flex;gap:4px}#tut .d i{width:14px;height:4px;background:#fff3}#tut .d i.a{background:#ff8a2b}#tut .d i.f{background:#2be0ff}
#tut button{min-width:0;margin:0;padding:3px 10px;font-size:11px;border-left-width:2px;pointer-events:auto}
#tut kbd{font:inherit;font-size:.85em;padding:0 5px;border:1px solid #fff6;border-bottom-width:2px;border-radius:4px;background:#ffffff14}
#tut.ok{border-top-color:#2be0ff}#tut.ok #tutx::before{content:'✓ ';color:#2be0ff;font-weight:900}
.touch #tut{top:auto;bottom:10px;width:min(430px,40vw);font-size:13px;padding:7px 10px}
.tuthl{animation:tuthl .9s ease-in-out infinite alternate!important;opacity:1!important}
@keyframes tuthl{from{box-shadow:0 0 0 0 #ff8a2bcc;border-color:#ff8a2b}to{box-shadow:0 0 0 14px #ff8a2b00;border-color:#fff}}`;
    document.head.appendChild(css);
    const d = document.createElement('div'); d.id = 'tut';
    d.innerHTML = '<div class="h"><span>TRAINING <span id="tutn"></span></span><span class="d" id="tutd"></span><button id="tutskip" type="button">Überspringen</button></div><div id="tutx"></div>';
    document.body.appendChild(d);
    // auf Touch-Geräten sofort reagieren (die Touch-Fläche liegt sonst darüber)
    $('tutskip').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.finish(true); });
    $('tutskip').onclick = () => this.finish(true);
    // Waffenwechsel mitbekommen (Spieler setzt die Eingabe danach zurück)
    const poll = Input.poll; Input.poll = function () { poll.call(this); if (Tut.on && (this.nextW || this.wSel)) Tut.saw.w = true; };
    const play = UI.play; UI.play = function (l, fresh) {
      play.call(UI, l, fresh);
      if (Game.state !== 'play') return; // z. B. Vollversion nötig
      if (l === 0 && fresh && (Tut.forced || (!Store.data.tut && !Store.data.best[0]))) Tut.start(); else if (l !== 0) Tut.stop();
      Tut.forced = false; if (Tut.on) Tut.x0 = null;
    };
    const hud = UI.hud; UI.hud = function (dt) { hud.call(UI, dt); Tut.update(dt); };
    const vis = () => { $('tut').classList.toggle('on', this.on && Game.state === 'play' && this.t > 0); requestAnimationFrame(vis); }; vis();
  },
  start() { this.on = true; this.i = 0; this.t = -2.6; this.ok = 0; this.saw = {}; this.x0 = null; this.show(); }, // erst nach der Level-Titelkarte
  stop() { this.on = false; this.hl(null); },
  finish(skip) {
    this.stop(); Store.data.tut = 1; Store.save();
    if (skip) return; const t = pick(['Training abgeschlossen. Du bist jetzt offiziell gefährlicher als ein Toaster.', 'Tutorial bestanden. Ab jetzt passe ich die Schwierigkeit an dich an. Viel Glück. Du wirst es brauchen.', 'Grundausbildung erledigt. Der Rest ist Erfahrung. Und Leid.']);
    UI.karl(t); Karl.speak(t);
  },
  show() {
    const s = this.steps[this.i], k = { t: 0, k: 1, g: 2 }[this.dev()];
    $('tutx').innerHTML = s.txt[k]; $('tutn').textContent = s.end ? '' : `${this.i + 1}/${this.steps.length - 1}`;
    $('tutd').innerHTML = this.steps.slice(0, -1).map((_, j) => `<i class="${j < this.i ? 'f' : j === this.i ? 'a' : ''}"></i>`).join('');
    $('tut').classList.remove('ok'); this.hl(s.hl);
  },
  hl(id) { for (const e of document.querySelectorAll('.tuthl')) e.classList.remove('tuthl'); if (id && TOUCH && $(id)) $(id).classList.add('tuthl'); },
  update(dt) {
    if (!this.on || Game.state !== 'play') return; const p = Game.player; if (!p || p.dead) return;
    this.t += dt; if (this.t < 0) return; if (this.x0 == null) this.x0 = p.x;
    const s = this.steps[this.i];
    if (this.ok) { this.ok -= dt; if (this.ok <= 0) { this.ok = 0; this.i++; this.t = 0; this.x0 = p.x; this.show(); } return; }
    if ((s.done && s.done(p, this)) || (s.info && this.t > s.info)) {
      if (s.end) { this.finish(false); return; }
      this.ok = .9; $('tut').classList.add('ok'); this.hl(null); Audio2.sfx('token');
    }
  }
};
addEventListener('load', () => {
  Tut.init();
  // Knopf im Steuerungs-Bildschirm
  const b = document.createElement('button'); b.id = 'tutgo'; b.textContent = 'Training starten'; b.style.marginLeft = '10px';
  $('helpback').after(b); b.onclick = () => { Tut.forced = true; UI.play(0, true); };
});
