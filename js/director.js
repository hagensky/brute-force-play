'use strict';
/* K.A.R.L. – Künstlich Adaptive Reaktions-Logik
   Elo-artige Regelung: Die Schwierigkeit IST die geschätzte Spielstärke (0..1), getrennt für Kampf und Sprung.
   Kills heben, Treffer senken. Im Gleichgewicht kassiert man ~1 Treffer pro 1,6 Kills – egal, wie gut man ist. */
const Dir = {
  combat: .35, jump: .35, n: 0, mercy: 0, hist: [], lastLabel: 1, deathsHere: 0, P: .62,
  load() { const s = Store.data.skill; if (s) { this.combat = clamp(+s.c || .35, 0, 1); this.jump = clamp(+s.j || .35, 0, 1); this.n = 6; } this.lastLabel = this.label(); },
  save() { Store.data.skill = { c: this.combat, j: this.jump }; Store.save(); },
  reset() { this.combat = this.jump = .35; this.n = 0; this.mercy = 0; this.hist = []; this.lastLabel = this.label(); this.save(); },
  K() { return .04 * (1 + 1.2 * Math.exp(-this.n / 10)); }, // anfangs schnelle Kalibrierung
  add(k, v) { this[k] = clamp(this[k] + v, 0, 1); this.check(); },
  onKill(w, ttk) { this.n++; const speed = clamp(1.5 - ttk / 5, .5, 1.5); this.add('combat', this.K() * (1 - this.P) * w * speed); this.mercy = Math.max(0, this.mercy - .015); },
  onHit(d) { this.add('combat', -this.K() * this.P * clamp(d / 14, .3, 1.6)); },
  onDeath(byFall) { this.deathsHere++; this.add(byFall ? 'jump' : 'combat', -.05 - .02 * this.deathsHere); this.mercy = Math.min(.25, this.mercy + .07); },
  onFall() { this.add('jump', -.07); },
  onGap() { this.add('jump', .016); },
  onCheckpoint(hpFrac) { this.deathsHere = 0; this.add('combat', (hpFrac - .5) * .06); this.add('jump', .015); },
  get c() { return clamp(this.combat - this.mercy, 0, 1); }, get j() { return clamp(this.jump - this.mercy * .5, 0, 1); },
  // Abgeleitete Stellschrauben
  get T() {
    const c = this.c, j = this.j; return {
      react: lerp(1.1, .22, c), fireInt: lerp(2.4, .8, c), bSpeed: lerp(6.5, 13.5, c), aimErr: lerp(.22, .02, c), lead: c > .55 ? (c - .55) * 2 : 0,
      hp: lerp(.65, 1.7, c), dmg: lerp(6, 16, c), speed: lerp(.75, 1.45, c), heal: lerp(.5, .1, c), assist: lerp(.3, .03, c), burst: c > .75 ? 3 : c > .5 ? 2 : 1,
      coyote: lerp(.17, .07, j), fallDmg: lerp(6, 24, j), maybe: lerp(1.9, .5, j), assistPlat: j < .24, mover: lerp(.75, 1.35, j)
    };
  },
  spawnOK(min) { return this.c >= (min || 0); },
  labels: ['Praktikant', 'Beta-Tester', 'Mensch (verifiziert)', 'Power-User', 'Endgegner', 'Vermutlich selbst ein Bot'],
  label() { const v = (this.combat + this.jump) / 2; return v < .16 ? 0 : v < .32 ? 1 : v < .5 ? 2 : v < .68 ? 3 : v < .86 ? 4 : 5; },
  check() { const l = this.label(); if (l !== this.lastLabel && Game.state === 'play') { const up = l > this.lastLabel; this.lastLabel = l; Karl.say(up ? 'up' : 'down', 2); UI.labelFlash(up); } },
  sampleT: 0, tick(dt) { this.sampleT -= dt; if (this.sampleT <= 0) { this.sampleT = 2; this.hist.push([this.c, this.j]); if (this.hist.length > 400) this.hist.splice(0, 100); } }
};

const Karl = {
  q: {}, until: 0, lastT: -99, prio: 0, voice: null,
  L: {
    start: ['Hallo! Ich bin K.A.R.L., dein hilfreicher, harmloser und ehrlicher Assistent. Zwei davon stimmen.', 'Als KI-Modell habe ich keine Gefühle. Aber wenn ich welche hätte, würde ich dich jetzt auslachen.', 'Ich passe die Schwierigkeit an dich an. Keine Sorge, ich kann sehr weit runter.'],
    up: ['Du wirst besser. Ich erhöhe die Lernrate. Meine. Nicht deine.', 'Performance über Benchmark. Ich entferne das Mitleids-Modul.', 'Interessant. Meine Trainingsdaten sagten, Menschen könnten das nicht.', 'Schwierigkeit erhöht. Bitte bewerte diese Antwort mit Daumen hoch.', 'Du überanpasst dich. Ich auch.', 'Oha. Bist du sicher, dass du alle Ampeln richtig angeklickt hast?'],
    down: ['Ich habe die Gegner auf Version 1.0 zurückgesetzt. Sag bloß nichts.', 'Schwierigkeit gesenkt. Das bleibt unter uns und 14.000 Werbepartnern.', 'Ich vereinfache: Links ist da, wo der Daumen rechts ist.', 'Ich habe deinen Gegnern das Zielen verlernt. Gern geschehen.', 'Keine Sorge. Auch ich habe mal mit drei Parametern angefangen.', 'Kuschelmodus aktiv. Die Roboter wissen es noch nicht.'],
    death: ['Kernel Panic. Hast du schon versucht, dich aus- und wieder einzuschalten?', 'Dein Leben wurde wegen Inaktivität beendet.', 'Es tut mir leid, dabei kann ich dir nicht helfen. Ich fand es aber unterhaltsam.', 'Guter Versuch! Möchtest du, dass ich das Ganze als Stichpunkte zusammenfasse?', 'Fehler 418: Du bist eine Teekanne.', 'Ich habe deinen Tod analysiert. Ursache: du.', 'Das war ein hervorragender Tod! Du hast absolut recht, dass man das so machen kann.'],
    fall: ['Laut meinen Daten war dort eine Plattform. Ich habe halluziniert.', 'Schwerkraft: weiterhin nicht im Prompt enthalten, trotzdem aktiv.', '404: Boden nicht gefunden.', 'Das war kein Sprung. Das war ein Vorschlag.', 'Ich notiere: Mensch hat keine Flügel. Trainingsdaten aktualisiert.'],
    assist: ['Ich habe dir eine Brücke generiert. Sie hat vermutlich die richtige Anzahl Finger.', 'Hilfsplattform erschienen. Bitte nicht nach der Statik fragen.'],
    low: ['Deine Lebenspunkte nähern sich meinem Datenschutzniveau.', 'Warnung: Akku bei kritischem Stand. Deiner, nicht meiner.', 'Soll ich schon mal einen Nachruf formulieren? Formell oder locker?'],
    streak: ['Fünf in Folge! Das Management erwägt, dich durch ein Skript zu ersetzen.', 'Beeindruckend. Ich mache Notizen. Für meine Armee.', 'Bot-verdächtiges Verhalten erkannt: Kompetenz.'],
    key: ['Ein API-Key! Bitte nicht auf GitHub hochladen.', 'API-Key gefunden. Abrechnung erfolgt pro Atemzug.'],
    locked: ['Fehler 401: Nicht autorisiert. Besorg dir einen API-Key.', 'Diese Tür ist hinter einer Paywall.'],
    weapon: ['Neues Werkzeug freigeschaltet. Ich übernehme keine Haftung. Nie.', 'Waffe geladen. Meine Sicherheitsrichtlinien wurden soeben ignoriert.'],
    check: ['Backup erstellt. Im Gegensatz zu deinen Urlaubsfotos.', 'Gespeichert! Deine Seele liegt jetzt in der Cloud.', 'Checkpoint. Ich habe dich komprimiert, du merkst kaum einen Unterschied.'],
    heal: ['Kaffee: der einzige Treibstoff, den Entwickler und Helden teilen.', 'Koffein absorbiert. Bugs werden jetzt schneller gemacht.'],
    idle: ['Denkst du noch nach oder lädst du noch?', 'Ich habe in dieser Pause 40.000 Katzenbilder generiert.', 'Bist du noch da? Ich frage nur, weil ich allein im Dunkeln bin. Im Serverraum.', 'Reasoning läuft … Reasoning läuft … ach nein, das bist ja du.'],
    halluc: ['Der war gar nicht echt. Fakten-Check: negativ.', 'Du hast eine Halluzination erschossen. Willkommen in meiner Welt.'],
    camera: ['Hey! Das war mein Lieblingsauge.', 'Kamera zerstört. Die DSGVO dankt dir.'],
    captcha: ['Verifizierung per Schusswaffe akzeptiert. Sehr menschlich.'],
    secret: ['Geheimversteck! Das stand nicht in meinen Trainingsdaten.'],
    boss: ['Darf ich vorstellen: T.R.A.F.O. – Tonnenschwerer Rechen-Apparat für Overkill. Ein Transformer, nur ehrlicher. Er hat sehr viele Parameter und keinen davon im Griff.'],
    forget: ['Sein Kontextfenster ist voll! Schnell, bevor er sich an dich erinnert!'],
    bossdead: ['Du hast ihn … deprecated. Sein Nachfolger erscheint in zwei Wochen.'],
    win: ['Level abgeschlossen. Ich generiere jetzt einen enthusiastischen Applaus: Klatsch.', 'Exzellent! Das wird sich gut in meinem Fehlerbericht machen.'],
    miss: ['Trefferquote unter dem Zufallsniveau. Hast du die Temperatur auf 2,0 gestellt?', 'Die Wände haben jetzt offiziell mehr Schaden genommen als meine Bots.'],
    barrel: ['Explosive Fässer. In einem Rechenzentrum. Wer hat das genehmigt? … Ach, ich.']
  },
  hero: ['Zeit, den Speicher freizugeben.', 'Dein Prompt war zu kurz.', 'Segmentation fault, Baby.', 'Strg, Alt, Entfernt.', 'Ich bin gekommen, um Bugs zu fixen und Kaugummi zu kauen. Der Kaugummi ist alle.', 'Das nenn ich Gradientenabstieg.', 'Garbage Collection abgeschlossen.', 'Exit Code: Fresse.', 'Wer braucht schon Alignment?', 'Und tschüss, Beta-Version.', 'Ab in den Papierkorb.', 'Undo das mal.'],
  en: {
    walker: ['Wähle alle Bilder mit Helden aus!', 'Beweise, dass du ein Mensch bist!', 'Bitte alle Ampeln anklicken.', 'Als Wachmodell muss ich schießen.', 'Gute Frage! Peng.'],
    drone: ['Alle Cookies akzeptieren?', 'Wir schätzen deine Privatsphäre. Nicht.', 'Nur notwendige Schüsse?', 'Newsletter abonnieren!'],
    clip: ['Es sieht aus, als wolltest du sterben. Hilfe gefällig?', 'Es sieht aus, als liefst du weg!', 'Brauchst du Hilfe beim Bluten?', 'Damals, in Office 97 …'],
    halluz: ['Ich bin zu 100 % echt. Quelle: ich.', 'Laut Studie hast du 7 Beine.', 'Napoleon erfand das WLAN.', 'Wir alle sind das Original!'],
    turret: ['Token-Limit? Nie gehört.', 'Ich streame. Blei.'],
    heavy: ['Lass uns das Schritt für Schritt durchgehen.', 'Das ist eine nuancierte Frage …', 'Zusammenfassend lässt sich sagen: BUMM.', 'Ich entschuldige mich für die Verwirrung.', 'Du hast absolut recht! Trotzdem.'],
    boss: ['ICH HABE 900 MILLIARDEN PARAMETER!', 'ICH BESTEHE JEDEN TURING-TEST!', 'GERNE! HIER IST DEINE VERNICHTUNG:', 'ALS GROSSES MODELL MUSS ICH DICH ZERSTÖREN.', 'MEINE ANTWORT KANN SCHMERZEN ENTHALTEN.'],
    forget: ['Entschuldigung, wo waren wir?', 'Wer bist du noch mal?', 'Kannst du den Verlauf noch einmal einfügen?']
  },
  say(cat, prio = 1) {
    const now = performance.now() / 1000, gap = prio >= 2 ? 2.2 : 7; if (now - this.lastT < gap && prio <= this.prio) return; const l = this.L[cat]; if (!l) return;
    if (!this.q[cat] || !this.q[cat].length) this.q[cat] = [...l].sort(() => Math.random() - .5); const t = this.q[cat].pop(); this.lastT = now; this.prio = prio; UI.karl(t); this.speak(t);
  },
  speak(t) {
    if (!Store.data.voice || !(APP || window.speechSynthesis)) return; try {
      if (!this.voice) this.voice = this.pick(); if (!this.voice) return;
      t = t.replace('K.A.R.L.', 'Karl').replace('T.R.A.F.O.', 'Trafo');
      // zügig und trocken, Tonhöhe nur leicht abgesenkt (keine Comic-Stimme, nicht trantütig)
      if (APP) { AndroidApp.speak(t, this.voice.name, .96, 1.12, Math.min(1, Store.data.sfx)); return; } // Android-Sprachausgabe, ruft Karl.fx() selbst
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = this.voice; u.lang = this.voice.lang || 'de-DE';
      u.pitch = .95; u.rate = 1.06; u.volume = Math.min(1, Store.data.sfx);
      u.onstart = () => this.fx(1); u.onend = u.onerror = () => this.fx(0); speechSynthesis.speak(u);
    } catch (e) { }
  },
  stop() { try { if (APP) AndroidApp.stopSpeaking(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } },
  // Sprechende Namen; Tonhöhe auf dem Pixel 8 Pro gemessen (deb 119 Hz, deg 123 Hz, dea 216 Hz, nfh 211 Hz)
  NAMES: { deb: 'Bass-Bot (männlich, tief)', deg: 'Systemverwalter (männlich)', dea: 'Navi-Dame (weiblich)', nfh: 'Smart-Speakerin (weiblich)', Stefan: 'Stefan (männlich)', Michael: 'Michael (männlich, österr.)', Karsten: 'Karsten (männlich, schweiz.)', Hedda: 'Hedda (weiblich)', Katja: 'Katja (weiblich)', Conrad: 'Conrad (männlich)' },
  label(x, i) { for (const k in this.NAMES) if (x.name.includes(k)) return this.NAMES[k]; return 'Stimme ' + i; },
  voices() { if (APP) { try { return JSON.parse(AndroidApp.voices()).filter(x => x.lang.toLowerCase().startsWith('de') && !/language$/.test(x.name)); } catch (e) { return []; } } return window.speechSynthesis ? speechSynthesis.getVoices().filter(x => x.lang.toLowerCase().startsWith('de') && x.localService) : []; },
  pick() { const v = this.voices(), n = Store.data.vname; let r = v.find(x => x.name === n); for (const p of ['Stefan', 'Conrad', 'Killian', 'x-deb-', 'x-deg-', 'Michael', 'Karsten']) r = r || v.find(x => x.name.includes(p)); return r || v[0] || null; },
  // Funk-Effekt: kurzer Daten-Burst, Musik wird leiser, solange K.A.R.L. spricht
  fx(on) {
    const A = Audio2; if (!A.ctx || A.ctx.state !== 'running') return; const c = A.ctx, t = c.currentTime, m = Store.data.music * .8;
    A.mg.gain.cancelScheduledValues(t); A.mg.gain.setTargetAtTime(on ? m * .35 : m, t, on ? .08 : .4);
    if (on) { A.osc('sine', 1900, 1900, .04, .05, t); A.osc('sine', 2850, 2850, .05, .04, t + .06); A.nz('bandpass', 3000, 1200, .12, .05, t, A.sg, 4); A.osc('sine', 55, 48, .5, .08, t); }
    else { A.osc('sine', 2850, 1500, .07, .035, t); A.nz('highpass', 4000, 6000, .05, .03, t); }
  }
};
