// Zwei Lichter – Adventskalender für Lauri & Noah
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const NAME = { p1: 'Noah', p2: 'Lauri' };
  const norm = s => String(s).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Geheimdaten entschlüsseln
  let D;
  (function () {
    const key = new TextEncoder().encode('zwei-lichter:lauri+noah');
    const raw = Uint8Array.from(atob(window.__ZL), c => c.charCodeAt(0));
    const out = raw.map((b, i) => b ^ key[i % key.length] ^ ((i * 13) & 255));
    D = JSON.parse(new TextDecoder().decode(out));
  })();

  const LS = {
    get(k, d) { try { const v = localStorage.getItem('zl_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('zl_' + k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---------- Sound ----------
  let actx = null;
  function tone(f, dur = 0.4, type = 'sine', vol = 0.18, when = 0) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime + when;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  const beep = (fs, d = 0.15, type = 'triangle', vol = 0.15) => fs.forEach((f, i) => tone(f, d, type, vol, i * d * 0.9));
  const sndOk = () => beep([784, 988, 1319], 0.16);
  const sndBad = () => beep([220, 165], 0.16, 'sawtooth', 0.06);
  const sndBell = () => [1568, 2093, 2637].forEach((f, i) => tone(f, 1.2, 'sine', 0.08, i * 0.12));

  // ---------- Datum (deutsche Zeit) ----------
  function today() {
    const q = new URLSearchParams(location.search).get('heute');
    if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return q;
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  const YEAR = 2026;
  const doorDate = n => `${YEAR}-12-${String(n).padStart(2, '0')}`;
  const available = n => today() >= doorDate(n);

  // ---------- Zustand ----------
  const S = { me: LS.get('me', null), room: LS.get('room', 'lauri-noah-advent'), view: 'cal', cleanups: [], updaters: [] };
  const other = () => (S.me === 'p1' ? 'p2' : 'p1');
  const app = $('#app');

  function addCleanup(fn) { S.cleanups.push(fn); }
  function runCleanups() { S.cleanups.forEach(f => { try { f(); } catch (e) {} }); S.cleanups = []; S.updaters = []; }

  const solved = n => Net.get('solved/' + n, 0) >= 1;
  const solvedCount = () => { let c = 0; for (let i = 1; i <= 24; i++) if (solved(i)) c++; return c; };

  // ---------- Kleinigkeiten ----------
  function toast(msg, ms = 2600) {
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg;
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
  }
  function ask(text, yes = 'Ja', no = 'Abbrechen') {
    return new Promise(res => {
      const ov = $('#overlay'); ov.hidden = false;
      ov.innerHTML = `<div class="modal"><p>${text}</p><div class="row"><button class="btn ghost" id="mno">${no}</button><button class="btn red" id="myes">${yes}</button></div></div>`;
      $('#mno').onclick = () => { ov.hidden = true; ov.innerHTML = ''; res(false); };
      $('#myes').onclick = () => { ov.hidden = true; ov.innerHTML = ''; res(true); };
    });
  }

  // ---------- Schnee ----------
  (function snow() {
    const c = document.createElement('canvas'); c.id = 'snow'; document.body.prepend(c);
    const x = c.getContext('2d'); let W, H, flakes = [];
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; flakes = Array.from({ length: Math.min(140, Math.floor(W * H / 9000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 2.2, s: 0.3 + Math.random() * 0.9, w: Math.random() * 6 })); };
    resize(); addEventListener('resize', resize);
    let t = 0;
    const step = () => {
      t += 0.01; x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.8)';
      flakes.forEach(f => { f.y += f.s; f.x += Math.sin(t + f.w) * 0.35; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill(); });
      if (!reduce) requestAnimationFrame(step);
    };
    step();
  })();

  // ---------- Start ----------
  function renderStart() {
    runCleanups();
    app.innerHTML = `
      <div class="start">
        <div class="logo"><span class="c1">🕯️</span><span class="c2">🕯️</span></div>
        <h1>Zwei Lichter</h1>
        <div class="sub">Ein Adventskalender für zwei · Lauri &amp; Noah · Advent 2026</div>
        <div class="pick">
          <button data-p="p1" class="${S.me === 'p1' ? 'sel' : ''}"><span class="ico">🦌</span><div class="p">Spieler 1</div><div class="n">Noah</div></button>
          <button data-p="p2" class="${S.me === 'p2' ? 'sel' : ''}"><span class="ico">⭐</span><div class="p">Spieler 2</div><div class="n">Lauri</div></button>
        </div>
        <details class="roombox"><summary class="muted small">Raumcode (muss bei euch beiden gleich sein)</summary><input id="room" value="${esc(S.room)}" maxlength="32"></details>
        <button class="btn gold" id="go" ${S.me ? '' : 'disabled'}>Zum Kalender →</button>
        <p class="muted small" style="margin-top:26px">Ruft euch an und öffnet die Türchen zusammen. 📞<br>Ab dem 1. Dezember geht jeden Tag ein Türchen auf. Verpasste Tage könnt ihr nachholen.</p>
      </div>`;
    $$('.pick button').forEach(b => b.onclick = () => { S.me = b.dataset.p; $$('.pick button').forEach(x => x.classList.toggle('sel', x === b)); $('#go').disabled = false; });
    $('#go').onclick = () => {
      const r = $('#room').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      S.room = r || 'lauri-noah-advent';
      LS.set('me', S.me); LS.set('room', S.room);
      join();
    };
  }

  let joined = false;
  function join() {
    if (!joined) {
      joined = true;
      Net.connect(S.room, S.me, updateStatus);
      Net.on(onNet);
    }
    const h = location.hash.match(/^#t(\d+)$/);
    if (h && +h[1] >= 1 && +h[1] <= 24 && available(+h[1])) openDoor(+h[1], true); else renderCalendar();
  }

  function onNet(key, v, msg) {
    if (S.view === 'cal') {
      if (/^(solved|open)\//.test(key)) scheduleCal();
      if (key === 'at/' + other() && msg.from === other()) maybeFollow();
    } else if (S.view === 'door') {
      if (key === 'ver/' + S.door) { renderDoor(S.door); return; }
      if (key === 'solved/' + S.door && v >= 1) { onSolved(S.door); return; }
      if (key === 'hint/' + S.door) refreshHints();
      if (key === 'at/' + other()) updatePartnerBar();
      S.updaters.forEach(f => { try { f(key, v, msg); } catch (e) { console.error(e); } });
    } else if (S.view === 'finale') { /* nichts */ }
  }
  let calT = null;
  function scheduleCal() { clearTimeout(calT); calT = setTimeout(() => { if (S.view === 'cal') renderCalendar(true); }, 120); }

  // Partner geht in ein Türchen -> mitgehen, wenn man selbst im Kalender ist
  function maybeFollow() {
    const at = Net.get('at/' + other(), 'cal');
    const m = String(at).match(/^t(\d+)$/);
    if (m && S.view === 'cal' && available(+m[1]) && Net.partnerOnline()) {
      toast(`${NAME[other()]} öffnet Türchen ${m[1]} …`);
      openDoor(+m[1], true);
    }
  }

  function updateStatus() {
    const el = $('#status'); if (!el) return;
    const c = Net.connectedCount(), po = Net.partnerOnline();
    el.innerHTML = `<span class="dot ${c ? 'on' : 'warn'}"></span>${c ? '' : 'verbinde … '}<span class="dot ${po ? 'on' : ''}"></span>${NAME[other()]} ${po ? 'online' : 'offline'}`;
  }

  function topbar(back) {
    return `<div class="top">
      ${back ? '<button class="back" id="back">← Kalender</button>' : '<div class="brand">🕯️ Zwei Lichter</div>'}
      <div class="spacer"></div>
      <div class="status" id="status"></div>
      <button class="menu-btn" id="menu" aria-label="Menü">☰</button>
    </div>`;
  }
  function bindTop() {
    updateStatus();
    const iv = setInterval(updateStatus, 2000); addCleanup(() => clearInterval(iv));
    const b = $('#back'); if (b) b.onclick = () => { location.hash = ''; renderCalendar(); };
    $('#menu').onclick = async () => {
      const ov = $('#overlay'); ov.hidden = false;
      ov.innerHTML = `<div class="modal"><h3>Menü</h3><p class="small muted">Du spielst als <b>${NAME[S.me]}</b> · Raum „${esc(S.room)}“</p>
        <div class="col">
          ${S.view === 'door' && !solved(S.door) ? '<button class="btn ghost" id="mrestart">🔄 Dieses Rätsel neu starten (für beide)</button>' : ''}
          <button class="btn ghost" id="mswitch">👥 Spieler wechseln</button>
          <button class="btn" id="mclose">Schließen</button></div></div>`;
      $('#mclose').onclick = () => { ov.hidden = true; ov.innerHTML = ''; };
      $('#mswitch').onclick = () => { ov.hidden = true; ov.innerHTML = ''; Net.disconnect(); joined = false; location.hash = ''; renderStart(); };
      const r = $('#mrestart');
      if (r) r.onclick = async () => { ov.hidden = true; ov.innerHTML = ''; if (await ask('Rätsel für euch beide zurücksetzen? Euer Fortschritt in diesem Türchen geht verloren.', 'Neu starten')) restartDoor(S.door); };
    };
  }

  // ---------- Kalender ----------
  // Feste, „zufällige“ Anordnung der Türchen wie bei einem echten Kalender
  const LAYOUT = [14, 3, 22, 9, 17, 1, 6, 20, 11, 24, 4, 15, 8, 19, 2, 13, 23, 7, 10, 18, 5, 21, 12, 16];
  const DOORSTYLE = n => ['red', 'green', 'cream', 'blue'][(n * 7) % 4];
  // Welcher Tag welches Rätsel bekommt. duo = ihr seid zusammen in Frankfurt (ein Gerät reicht)
  const SCHEDULE = {
    1: 'wordle', 2: 'kreuz', 3: 'pictionary', 4: 'rezept', 5: 'markt', 6: 'slider', 7: 'glocke', 8: 'quiz',
    9: 'caesar', 10: 'diff', 11: 'logik', 12: 'maze', 13: 'anagramm', 14: 'rebus', 15: 'master', 16: 'memory', 17: 'tf',
    18: 'zeit', 19: 'sled', 20: 'wimmel', 21: 'hangman', 22: 'pipes', 23: 'nono', 24: 'finale'
  };
  const DUO = n => (n >= 4 && n <= 8) || n >= 18;
  const PZ = n => window.DOORS[SCHEDULE[n]];
  const ICON = n => (PZ(n) && PZ(n).icon) || '🎁';

  function renderCalendar(soft) {
    runCleanups();
    S.view = 'cal'; S.door = 0;
    Net.set('at/' + S.me, 'cal');
    const td = today();
    const pre = td < doorDate(1);
    const cnt = solvedCount();
    const scroll = soft ? window.scrollY : 0;
    app.innerHTML = `${topbar(false)}
      <div class="cal-wrap">
        <header class="cal-head">
          <h1>Zwei Lichter</h1>
          <p class="sub">${pre ? `Noch ${daysUntil(doorDate(1))} bis zum ersten Türchen. ✨` : `${cnt} von 24 Türchen gelöst · Heute ist der ${fmtDate(td)}`}</p>
        </header>
        <div class="calendar">
          ${LAYOUT.map(n => {
            const av = available(n), sv = solved(n), op = Net.get('open/' + n, 0) >= 1;
            const isToday = td === doorDate(n);
            return `<button class="door ${DOORSTYLE(n)} ${n === 24 ? 'big' : ''} ${av ? 'av' : 'locked'} ${sv ? 'solved' : ''} ${op ? 'opened' : ''} ${isToday ? 'today' : ''} ${DUO(n) ? 'duo' : ''}" data-n="${n}" aria-label="Türchen ${n}">
              <div class="inside">${sv ? `<div class="orn">${ornament(n, D.letter[n])}</div>` : `<div class="ico">${av ? ICON(n) : '🔒'}</div>`}</div>
              <div class="leaf">${DUO(n) ? '<span class="duob" title="Zusammen in Frankfurt">🫶</span>' : ''}<span class="num">${n}</span>${av ? '' : `<span class="when">${n}.12.</span>`}</div>
            </button>`;
          }).join('')}
        </div>
        <section class="treebox">
          <h2>Euer Baum</h2>
          <p class="small muted">Jedes gelöste Türchen hängt eine Kugel mit einem Buchstaben an den Baum.</p>
          ${treeSVG()}
        </section>
      </div>`;
    bindTop();
    window.scrollTo(0, scroll);
    $$('.door').forEach(b => b.onclick = () => {
      const n = +b.dataset.n;
      if (!available(n)) { sndBad(); toast(`Türchen ${n} geht erst am ${n}. Dezember auf. 🤫`); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500); return; }
      b.classList.add('opening'); sndBell();
      setTimeout(() => openDoor(n), 650);
    });
  }
  function daysUntil(d) {
    const ms = new Date(d + 'T00:00:00') - new Date(today() + 'T00:00:00');
    const n = Math.round(ms / 86400000);
    return n === 1 ? '1 Tag' : n + ' Tage';
  }
  function fmtDate(d) { const [y, m, dd] = d.split('-'); const M = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']; return `${+dd}. ${M[+m - 1]}`; }

  const ORN_COL = ['#d8323f', '#e8c36a', '#2f8f5b', '#4a7fd4', '#c9c9d9', '#a24fc6'];
  function ornament(n, letter, size = 44) {
    const c = ORN_COL[n % ORN_COL.length];
    return `<svg viewBox="0 0 44 50" width="${size}" height="${size * 50 / 44}" class="ornsvg"><rect x="17" y="2" width="10" height="6" rx="2" fill="#c9a24a"/><circle cx="22" cy="28" r="19" fill="${c}"/><circle cx="15" cy="21" r="5" fill="#fff" opacity=".35"/>
      ${letter ? `<text x="22" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Playfair Display,serif">${letter}</text>` : ''}</svg>`;
  }

  // Baum mit 23 Kugelplätzen + Stern (Tür 24)
  const SLOTS = (() => { const s = []; [[84, 2], [124, 3], [164, 4], [204, 4], [244, 5], [280, 5]].forEach(([y, n], i) => { const half = (y - 30) * 0.36; for (let j = 0; j < n; j++) s.push([160 - half + (2 * half) * j / (n - 1) + (i % 2 ? 5 : -5), y]); }); return s; })();
  function treeSVG(lit) {
    const all = solvedCount() >= 24 || lit;
    return `<svg viewBox="0 0 320 340" class="tree ${all ? 'lit' : ''}">
      <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8f5b"/><stop offset="1" stop-color="#16502f"/></linearGradient></defs>
      <rect x="146" y="290" width="28" height="34" rx="3" fill="#6b4226"/>
      <path d="M160,30 L210,110 L190,110 L240,190 L218,190 L270,290 L50,290 L102,190 L80,190 L130,110 L110,110 Z" fill="url(#tg)"/>
      <path class="garland" d="M118,120 Q160,140 202,118 M95,200 Q160,226 225,198 M70,282 Q160,306 250,280" stroke="#e8c36a" stroke-width="2" fill="none" stroke-dasharray="4 5" opacity=".7"/>
      ${SLOTS.map((p, i) => {
        // Kugelplatz i gehört zu Türchen i+1
        const n = i + 1;
        return solved(n) ? `<g class="hang" style="animation-delay:${(i % 5) * 0.2}s"><g transform="translate(${p[0] - 13},${p[1] - 14})">${ornament(n, D.letter[n], 26)}</g></g>`
          : `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="none" stroke="rgba(255,255,255,.25)" stroke-dasharray="3 3"/><text x="${p[0]}" y="${p[1] + 4}" text-anchor="middle" font-size="9" fill="rgba(255,255,255,.4)">${n}</text>`;
      }).join('')}
      <g class="star ${solved(24) ? 'on' : ''}" transform="translate(160,30)"><path d="M0,-22 L6,-7 L22,-7 L9,3 L14,19 L0,9 L-14,19 L-9,3 L-22,-7 L-6,-7 Z" fill="${solved(24) ? '#ffd76a' : 'rgba(255,255,255,.15)'}" stroke="#e8c36a" stroke-width="1.5"/></g>
    </svg>`;
  }

  // ---------- Türchen ----------
  function openDoor(n, quiet) {
    if (!quiet) Net.set('open/' + n, 1);
    else if (Net.get('open/' + n, 0) < 1) Net.set('open/' + n, 1);
    location.hash = 't' + n;
    renderDoor(n);
  }
  function restartDoor(n) {
    Net.set('ver/' + n, Net.get('ver/' + n, 0) + 1);
    renderDoor(n);
  }

  function makeApi(n, el) {
    const ver = Net.get('ver/' + n, 0);
    const P = `d${n}v${ver}/`;
    const api = {
      n, el, me: S.me, other: other(), NAME, D, norm, esc, $, $$,
      isNoah: S.me === 'p1', isLauri: S.me === 'p2',
      id: SCHEDULE[n], duo: DUO(n),
      sec: D.p[SCHEDULE[n]],
      key: k => P + k,
      get: (k, d) => Net.get(P + k, d),
      set: (k, v) => Net.set(P + k, v),
      keys: pre => Net.keys(P + (pre || '')).map(k => k.slice(P.length)),
      on: fn => S.updaters.push((key, v, msg) => { if (key.startsWith(P)) fn(key.slice(P.length), v, msg); }),
      hint: () => Net.get('hint/' + n, 0),
      onHint: fn => S.updaters.push(key => { if (key === 'hint/' + n) fn(Net.get('hint/' + n, 0)); }),
      solve: () => { if (!solved(n)) Net.set('solved/' + n, 1); },
      restart: () => restartDoor(n),
      cleanup: addCleanup,
      toast, sndOk, sndBad, beep, tone, sndBell, ask, ornament,
      later: (fn, ms) => { const t = setTimeout(fn, ms); addCleanup(() => clearTimeout(t)); return t; },
      check: v => (D.ans[SCHEDULE[n]] || []).includes(norm(v)),
      // Antwortfeld mit Prüfung; Versuche werden synchronisiert
      answer(box, placeholder = 'Lösung eingeben', label = 'Prüfen') {
        box.innerHTML = `<form class="answer"><input autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${placeholder}"><button class="btn gold">${label}</button></form><div class="msg small"></div>`;
        const f = $('form', box), inp = $('input', box), msg = $('.msg', box);
        f.onsubmit = e => {
          e.preventDefault();
          const v = inp.value; if (!norm(v)) return;
          api.set('try', { v: v.slice(0, 40), by: S.me, t: Math.random() });
          if (api.check(v)) { sndOk(); api.solve(); }
          else { sndBad(); inp.classList.add('wrong'); setTimeout(() => inp.classList.remove('wrong'), 500); msg.innerHTML = '❌ Das stimmt leider nicht.'; }
        };
        api.on((k, v) => { if (k === 'try' && v && v.by !== S.me) msg.innerHTML = `${NAME[v.by]} hat „${esc(v.v)}“ probiert ${(D.ans[SCHEDULE[n]] || []).includes(norm(v.v)) ? '✅' : '❌'}`; });
      },
      // Knopf, der erst bei Lösungs-Tipp erscheint
      autoButton(box, label, fn) {
        const draw = () => { box.innerHTML = api.hint() >= 3 && !solved(n) ? `<button class="btn ghost auto">✨ ${label}</button>` : ''; const b = $('button', box); if (b) b.onclick = fn; };
        draw(); api.onHint(draw);
      }
    };
    return api;
  }

  function renderDoor(n) {
    runCleanups();
    S.view = 'door'; S.door = n;
    Net.set('at/' + S.me, 't' + n);
    const Dd = PZ(n);
    const duo = DUO(n), split = Dd.mode === 'split' && !duo;
    app.innerHTML = `${topbar(true)}
      <div class="door-page">
        <div class="door-head">
          <div class="dnum ${DOORSTYLE(n)}">${n}</div>
          <div><div class="small muted">Türchen ${n} · ${fmtDate(doorDate(n))}</div><h2>${Dd.title}</h2></div>
        </div>
        <div class="partnerbar" id="pbar"></div>
        <div class="card story">${Dd.intro}</div>
        <div class="mode ${duo ? 'duo' : split ? 'split' : 'shared'}">${duo
          ? `🫶 <b>Zusammen in Frankfurt:</b> Ihr sitzt nebeneinander, ein Gerät reicht. Internet braucht ihr dafür nicht unbedingt.`
          : split
          ? `🔐 <b>Geteilte Infos:</b> Du siehst als <b>${NAME[S.me]}</b> etwas anderes als ${NAME[other()]}. Redet miteinander!`
          : `👀 <b>Gemeinsam:</b> Ihr seht beide dasselbe, live synchronisiert.`}</div>
        <div class="card puzzle" id="pz"></div>
        <div id="hints"></div>
      </div>`;
    bindTop();
    updatePartnerBar();
    window.scrollTo(0, 0);
    const api = makeApi(n, $('#pz'));
    try { Dd.render(api); } catch (e) { console.error(e); $('#pz').innerHTML = '<p>Hoppla, da ist etwas schiefgelaufen. Bitte neu laden.</p>'; }
    refreshHints();
    if (solved(n)) showSolvedBanner(n, false);
  }

  function updatePartnerBar() {
    const el = $('#pbar'); if (!el) return;
    const at = Net.get('at/' + other(), '');
    if (at === 't' + S.door) el.innerHTML = `<span class="ok">● ${NAME[other()]} ist auch hier</span>`;
    else if (/^t\d+$/.test(at)) el.innerHTML = `<span class="muted">${NAME[other()]} ist gerade bei Türchen ${at.slice(1)}</span>`;
    else el.innerHTML = `<span class="muted">${NAME[other()]} ist ${Net.partnerOnline() ? 'im Kalender' : 'noch nicht da'}</span>`;
  }

  function refreshHints() {
    const box = $('#hints'); if (!box) return;
    const n = S.door, lvl = Net.get('hint/' + n, 0), H = D.hints[SCHEDULE[n]] || [];
    const labels = ['Tipp 1', 'Tipp 2', 'Lösung'];
    let s = `<div class="card hints"><h3>💡 Tipps</h3><p class="small muted" style="margin-top:0">Tipps seht ihr beide. Erst probieren, dann nachschauen!</p>`;
    for (let i = 0; i < lvl && i < 3; i++) s += `<div class="hint ${i === 2 ? 'sol' : ''}"><div class="lbl">${labels[i]}</div>${H[i]}</div>`;
    if (lvl < 3 && !solved(n)) s += `<button class="btn ghost small" id="hintbtn">${labels[lvl]} anzeigen</button>`;
    box.innerHTML = s + '</div>';
    const b = $('#hintbtn');
    if (b) b.onclick = async () => {
      if (lvl === 2 && !(await ask('Wirklich die Lösung anzeigen?', 'Ja, zeigen'))) return;
      Net.set('hint/' + n, lvl + 1); refreshHints();
      S.updaters.forEach(f => { try { f('hint/' + n, lvl + 1, {}); } catch (e) {} });
    };
  }

  function onSolved(n) {
    sndOk(); setTimeout(sndBell, 400);
    showSolvedBanner(n, true);
    refreshHints();
  }
  function showSolvedBanner(n, anim) {
    if (n === 24) { if (anim) setTimeout(renderFinale, 1200); else showFinaleLink(); return; }
    if ($('#solvedbox')) return;
    const box = document.createElement('div');
    box.id = 'solvedbox'; box.className = 'card solvedbox' + (anim ? ' pop' : '');
    box.innerHTML = `<div class="big-orn">${ornament(n, D.letter[n], 90)}</div>
      <h3>Geschafft! 🎉</h3><p>Ihr habt Kugel Nr. ${n} gefunden. Ihr Buchstabe: <b class="L">${D.letter[n]}</b></p>
      <p class="small muted">Sie hängt jetzt an eurem Baum. Merkt euch die Buchstaben gut …</p>
      <button class="btn gold" id="tocal">Zum Kalender →</button>`;
    const pz = $('#pz'); pz.parentNode.insertBefore(box, pz);
    $('#tocal').onclick = () => { location.hash = ''; renderCalendar(); };
    pz.classList.add('done');
    if (anim) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function showFinaleLink() {
    if ($('#solvedbox')) return;
    const box = document.createElement('div'); box.id = 'solvedbox'; box.className = 'card solvedbox';
    box.innerHTML = `<h3>Der Baum leuchtet! ⭐</h3><button class="btn gold" id="fin">Zum Finale →</button>`;
    const pz = $('#pz'); pz.parentNode.insertBefore(box, pz);
    $('#fin').onclick = renderFinale;
  }

  // ---------- Finale ----------
  function renderFinale() {
    runCleanups();
    S.view = 'finale';
    Net.set('at/' + S.me, 'fin');
    const words = D.phrase.split(' ');
    app.innerHTML = `${topbar(true)}
      <div class="finale">
        <div class="fin-scene">${window.Figures ? window.Figures.finale() : ''}</div>
        <h1 class="fin-title">${words.map((w, i) => `<span class="w" style="animation-delay:${1 + i * 0.6}s">${w}</span>`).join(' ')}</h1>
        <p class="fin-sub">24 Türchen, 23 Kugeln und ein leuchtender Stern. Zwei Lichter, die den ganzen Herbst über 1.500 Kilometer hinweg füreinander geleuchtet haben und jetzt endlich wieder zusammen in Frankfurt sind. ✨</p>
        ${window.NACHRICHT && window.NACHRICHT.trim() ? `<div class="card letter">${esc(window.NACHRICHT).replace(/\n/g, '<br>')}</div>` : ''}
        <div class="fin-tree">${treeSVG(true)}</div>
        <button class="btn gold" id="again">Zurück zum Kalender</button>
      </div>`;
    bindTop();
    window.scrollTo(0, 0);
    $('#again').onclick = () => { location.hash = ''; renderCalendar(); };
    // kleine Melodie
    const mel = [[659, 0], [659, .3], [659, .6], [659, 1.2], [659, 1.5], [659, 1.8], [659, 2.4], [784, 2.7], [523, 3.0], [587, 3.3], [659, 3.6]];
    mel.forEach(([f, t]) => tone(f, 0.5, 'triangle', 0.12, t + 0.5));
  }

  // ---------- Zugangscode ----------
  const GATE_HASH = 'ce2f05e39665ab8dfce03d580f18e66e379cc4bab4cdd6110b969918191e8083';
  async function sha(t) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('pikdame:' + t));
    return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  function boot() { if (S.me && new URLSearchParams(location.search).get('auto') === '1') join(); else if (S.me && LS.get('auto', 0)) join(); else renderStart(); }
  function renderGate() {
    app.innerHTML = `<div class="start gate"><div class="logo">🔒</div><h1>Zwei Lichter</h1><div class="sub">Dieser Adventskalender ist privat.</div>
      <form id="gate" class="answer" style="max-width:340px;margin:20px auto"><input id="gcode" type="password" inputmode="numeric" placeholder="Zugangscode" autocomplete="off"><button class="btn gold">Öffnen</button></form><div class="msg small"></div></div>`;
    $('#gate').onsubmit = async e => {
      e.preventDefault();
      const h = await sha(norm($('#gcode').value));
      if (h === GATE_HASH) { LS.set('gate', h); boot(); }
      else { $('.msg').textContent = 'Falscher Code.'; $('#gcode').value = ''; sndBad(); }
    };
  }

  window.__ZLT = { S, D, Net: window.Net, today };
  window.addEventListener('hashchange', () => {
    if (!joined) return;
    const h = location.hash.match(/^#t(\d+)$/);
    if (h && +h[1] !== S.door && available(+h[1])) renderDoor(+h[1]);
    else if (!h && S.view !== 'cal') renderCalendar();
  });
  if (LS.get('gate', '') === GATE_HASH) {
    // nach dem ersten Betreten direkt in den Kalender
    if (S.me) join(); else renderStart();
  } else renderGate();
  window.__ZLboot = boot;
})();
