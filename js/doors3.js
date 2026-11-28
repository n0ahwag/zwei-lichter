// Neue Rätsel für die gemeinsamen Tage in Frankfurt (ein Gerät reicht)
(function () {
  'use strict';
  const DOORS = window.DOORS = window.DOORS || {};
  const L = window.LEVELS;
  const seeded = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };

  // ---------- Weihnachtsmarkt-Bingo (5.12.) ----------
  const BINGO = [['🍷', 'Glühwein oder Kinderpunsch zusammen trinken'], ['🎄', 'Ein Foto vor dem großen Baum auf dem Römerberg'], ['🥜', 'Eine Tüte gebrannte Mandeln teilen'],
    ['❤️', 'Ein Lebkuchenherz mit dem lustigsten Spruch finden'], ['🍇', 'Ein Quetschemännchen entdecken (Frankfurter Figürchen aus Trockenobst)'], ['🎠', 'Karussell fahren oder Riesenrad suchen'],
    ['🌭', 'Etwas Herzhaftes probieren'], ['☕', 'Den diesjährigen Glühweinbecher anschauen (oder mitnehmen)'], ['💋', 'Ein Kuss unter den Lichterketten']];
  DOORS.markt = {
    title: 'Weihnachtsmarkt-Bingo', icon: '🎡', mode: 'shared',
    intro: `Heute geht's auf den <b>Frankfurter Weihnachtsmarkt</b>! 🎡 Nehmt euer Handy mit und hakt alles auf eurer Bingo-Karte ab.
      Wenn die Karte voll ist, wartet noch eine letzte Frage auf euch, und die Antwort solltet ihr unbedingt auch probieren. 😋`,
    render(api) {
      api.el.innerHTML = `<div class="bingo"></div><p class="center" id="bc"></p><div id="riddle"></div>`;
      const draw = () => {
        const done = BINGO.map((_, i) => !!api.get('b' + i, 0));
        api.$('.bingo', api.el).innerHTML = BINGO.map((b, i) => `<button class="bg ${done[i] ? 'on' : ''}" data-i="${i}"><span class="e">${b[0]}</span><span>${b[1]}</span></button>`).join('');
        const n = done.filter(Boolean).length;
        api.$('#bc', api.el).innerHTML = n < 9 ? `<b>${n} von 9</b> erledigt` : '🎉 BINGO! Karte voll!';
        const r = api.$('#riddle', api.el);
        if (n === 9 && !r.dataset.on) {
          r.dataset.on = 1;
          r.innerHTML = `<div class="paper note"><b>Die letzte Frage:</b> Wie heißt das typische <b>Frankfurter Weihnachtsgebäck</b> aus Marzipan, das mit drei Mandelhälften verziert ist?
            Sucht es auf dem Markt und probiert es!</div><div id="ans"></div>`;
          api.answer(api.$('#ans', r), 'Name des Gebäcks');
        }
      };
      api.el.addEventListener('click', e => { const b = e.target.closest('.bg'); if (!b) return; const k = 'b' + b.dataset.i; api.set(k, api.get(k, 0) ? 0 : 1); api.tone(700, 0.08); draw(); });
      api.on(draw); draw();
    }
  };

  // ---------- Buzzer-Duell (8.12.) ----------
  const QUIZ = [
    ['Wie viele Kerzen hat ein klassischer Adventskranz?', ['3', '4', '5']],
    ['Aus welchem Land stammt der Brauch des Adventskalenders?', ['Österreich', 'Deutschland', 'Schweden']],
    ['Wie heißt das Rentier mit der roten Nase?', ['Rudolph', 'Blitzen', 'Comet']],
    ['Wann ist Nikolaustag?', ['5. Dezember', '6. Dezember', '24. Dezember']],
    ['Wie heißt der Weihnachtsmann in Spanien?', ['Papá Noel', 'Père Noël', 'Babbo Natale']],
    ['Woher kommen die klassischen Nussknacker aus Holz?', ['Erzgebirge', 'Tirol', 'Schwarzwald']],
    ['Wie viele Rentiere ziehen den Schlitten, Rudolph nicht mitgezählt?', ['6', '7', '8']],
    ['Welcher Tag wird am 26. Dezember gefeiert?', ['Stephanstag', 'Dreikönigstag', 'Nikolaustag']],
    ['Welches Lied wurde 1818 zum ersten Mal gesungen?', ['O Tannenbaum', 'Stille Nacht', 'Jingle Bells']],
    ['In welcher Stadt findet der Striezelmarkt statt, einer der ältesten Weihnachtsmärkte?', ['Nürnberg', 'Dresden', 'Frankfurt']]];
  DOORS.quiz = {
    title: 'Das Buzzer-Duell', icon: '🛎️', mode: 'shared',
    intro: `Revanche fürs Bowling! 🎳 Zehn Weihnachtsfragen, ein Handy, zwei Buzzer: <b>Noah</b> links, <b>Lauri</b> rechts (am Laptop: Taste <b>A</b> und <b>L</b>).
      Wer zuerst buzzert, darf antworten. Bei einer falschen Antwort ist der andere dran. Gelöst ist das Türchen nach allen zehn Fragen, egal wer gewinnt.`,
    render(api) {
      const A = api.sec;
      api.el.innerHTML = `<div class="quiz"></div><div id="auto"></div>`;
      const box = api.$('.quiz', api.el);
      const st = () => api.get('q', { i: 0, by: null, out: [], s: [0, 0] });
      const nm = { p1: 'Noah', p2: 'Lauri' }, idx = { p1: 0, p2: 1 };
      function draw() {
        const q = st();
        if (q.i >= QUIZ.length) {
          const [a, b] = q.s;
          box.innerHTML = `<div class="qend"><div class="score"><span>Noah <b>${a}</b></span> : <span><b>${b}</b> Lauri</span></div><h3>${a > b ? 'Noah gewinnt! 🏆' : b > a ? 'Lauri gewinnt! 🏆' : 'Unentschieden! 🤝'}</h3></div>`;
          api.solve(); return;
        }
        const [text, opts] = QUIZ[q.i];
        box.innerHTML = `<div class="score"><span>Noah <b>${q.s[0]}</b></span><span class="qn">Frage ${q.i + 1}/10</span><span><b>${q.s[1]}</b> Lauri</span></div>
          <div class="qq">${text}</div>
          ${q.by ? `<p class="center"><b>${nm[q.by]}</b> antwortet:</p><div class="qopts">${opts.map((o, j) => `<button class="btn ghost qa" data-j="${j}">${o}</button>`).join('')}</div>`
            : `<div class="buzzers"><button class="buzz n" data-p="p1" ${q.out.includes('p1') ? 'disabled' : ''}>🛎️<br>Noah</button><button class="buzz l" data-p="p2" ${q.out.includes('p2') ? 'disabled' : ''}>🛎️<br>Lauri</button></div>
               ${q.out.length ? `<p class="center small">${nm[q.out[0]]} lag daneben, jetzt ist ${nm[q.out[0] === 'p1' ? 'p2' : 'p1']} dran!</p>` : ''}`}
          ${api.hint() >= 3 ? `<p class="center small muted">Richtig wäre: <b>${opts[A[q.i]]}</b></p>` : ''}`;
      }
      const buzz = p => { const q = st(); if (q.by || q.out.includes(p) || q.i >= QUIZ.length) return; api.set('q', Object.assign({}, q, { by: p })); api.beep([880], 0.2); draw(); };
      const pick = j => {
        const q = Object.assign({}, st()); q.s = q.s.slice(); q.out = q.out.slice();
        if (!q.by) return;
        if (j === A[q.i]) { q.s[idx[q.by]]++; api.sndOk(); api.toast(`Richtig! Punkt für ${nm[q.by]}`); q.i++; q.by = null; q.out = []; }
        else { api.sndBad(); q.out.push(q.by); q.by = null; if (q.out.length >= 2) { api.toast('Beide daneben! Richtig war: ' + QUIZ[q.i][1][A[q.i]]); q.i++; q.out = []; } }
        api.set('q', q); draw();
      };
      box.addEventListener('click', e => { const b = e.target.closest('.buzz'); if (b) return buzz(b.dataset.p); const a = e.target.closest('.qa'); if (a) pick(+a.dataset.j); });
      const kd = e => { if (e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase(); if (k === 'a') buzz('p1'); if (k === 'l') buzz('p2'); };
      document.addEventListener('keydown', kd); api.cleanup(() => document.removeEventListener('keydown', kd));
      api.on(draw); api.onHint(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Quiz überspringen', () => { const q = st(); api.set('q', { i: QUIZ.length, by: null, out: [], s: q.s }); draw(); });
    }
  };

  // ---------- Schlittenfahrt auf dem Eis (19.12.) ----------
  DOORS.sled = {
    title: 'Die Schlittenfahrt', icon: '🛷', mode: 'shared',
    intro: `Der zugefrorene Weiher ist spiegelglatt! Bringt den Schlitten zur <b>Hütte</b> 🏠. Aber: Der Schlitten rutscht immer weiter, bis er an einen Baum oder an den Rand stößt.
      Und ihr müsst zusammenarbeiten: <b>Noah</b> lenkt nur nach links und rechts, <b>Lauri</b> nur nach oben und unten. (Am Laptop: Noah A/D, Lauri ↑/↓)`,
    render(api) {
      const { W, H, rock, start, goal } = L.sled;
      const pos = () => api.get('pos', start);
      api.el.innerHTML = `<div class="sled"><svg viewBox="0 0 ${W * 40} ${H * 40}" id="ice"></svg></div>
        <div class="sledctl"><div class="side"><div class="who">Noah</div><button data-d="L">←</button><button data-d="R">→</button></div>
        <div class="mid"><span id="mv"></span><button class="btn ghost small" id="sreset">↺ Neu</button></div>
        <div class="side"><div class="who">Lauri</div><button data-d="U">↑</button><button data-d="D">↓</button></div></div>`;
      const svg = api.$('#ice', api.el);
      function draw() {
        const p = pos(); let s = `<rect width="${W * 40}" height="${H * 40}" fill="#cfe8ff"/>`;
        for (let i = 0; i < W * H; i++) { const x = (i % W) * 40, y = Math.floor(i / W) * 40; s += `<rect x="${x + 1}" y="${y + 1}" width="38" height="38" rx="4" fill="#e6f3ff"/>`; if (rock[i] === '1') s += `<text x="${x + 20}" y="${y + 29}" text-anchor="middle" font-size="26">🌲</text>`; }
        s += `<text x="${(goal % W) * 40 + 20}" y="${Math.floor(goal / W) * 40 + 29}" text-anchor="middle" font-size="26">🏠</text>`;
        s += `<text x="${(p % W) * 40 + 20}" y="${Math.floor(p / W) * 40 + 29}" text-anchor="middle" font-size="26">🛷</text>`;
        svg.innerHTML = s; api.$('#mv', api.el).textContent = `Züge: ${api.get('moves', 0)}`;
        if (p === goal) api.solve();
      }
      const move = d => {
        const p = pos(); if (p === goal) return;
        const [dx, dy] = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d];
        let x = p % W, y = Math.floor(p / W);
        while (true) { const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= W || ny < 0 || ny >= H || rock[ny * W + nx] === '1') break; x = nx; y = ny; if (y * W + x === goal) break; }
        const np = y * W + x; if (np === p) { api.sndBad(); return; }
        api.set('pos', np); api.set('moves', api.get('moves', 0) + 1); api.tone(500, 0.12, 'triangle', 0.1); draw();
      };
      api.$$('.sledctl [data-d]', api.el).forEach(b => b.onclick = () => move(b.dataset.d));
      api.$('#sreset', api.el).onclick = () => { api.set('pos', start); api.set('moves', 0); draw(); };
      const kd = e => { const m = { a: 'L', d: 'R', A: 'L', D: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (m && e.target.tagName !== 'INPUT') { e.preventDefault(); move(m); } };
      document.addEventListener('keydown', kd); api.cleanup(() => document.removeEventListener('keydown', kd));
      api.on(draw); draw();
    }
  };

  // ---------- Wimmelbild (20.12.) ----------
  const TARGETS = [['🏐', 'Volleyball'], ['♠️', 'Pik-Ass'], ['🍳', 'Pfanne'], ['🎱', 'Billardkugel'], ['🎳', 'Bowlingkegel'], ['🚗', 'Auto'], ['🎲', 'Würfel'], ['🌴', 'Palme']];
  const DECOY = ['🎄', '⛄', '🎅', '🦌', '❄️', '🎁', '🔔', '⭐', '🕯️', '🍪', '🏠', '🧣', '🧤', '🍬', '🌟', '🦉', '🐿️', '🛷', '🎀', '🍭', '☃️', '🧸', '🌲', '🍊', '🥨', '🎶', '🪵', '🐦'];
  const WIMMEL = (() => {
    const r = seeded(2020), items = [];
    const cols = 15, rows = 9, cw = 600 / cols, ch = 400 / rows;
    const cells = []; for (let i = 0; i < cols * rows; i++) cells.push(i);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    cells.forEach((c, k) => {
      const x = Math.min(582, Math.max(18, (c % cols) * cw + cw / 2 + (r() - 0.5) * cw * 0.5)), y = Math.floor(c / cols) * ch + ch / 2 + 6 + (r() - 0.5) * ch * 0.4;
      if (k < TARGETS.length) items.push({ e: TARGETS[k][0], x, y, s: 19 + r() * 6, t: k, rot: (r() - 0.5) * 40 });
      else items.push({ e: DECOY[Math.floor(r() * DECOY.length)], x, y, s: 18 + r() * 16, t: -1, rot: (r() - 0.5) * 30 });
    });
    return items;
  })();
  DOORS.wimmel = {
    title: 'Das Wimmelbild', icon: '🔎', mode: 'shared',
    intro: `In diesem verschneiten Wimmelbild haben sich <b>acht Dinge</b> versteckt, die an eure gemeinsame Geschichte erinnern.
      Sucht sie zusammen und tippt sie an! (Tipp: Auf dem Laptop ist das Bild größer.)`,
    render(api) {
      api.el.innerHTML = `<div class="wlook">${TARGETS.map((t, i) => `<span class="wt" data-i="${i}">${t[0]} ${t[1]}</span>`).join('')}</div>
        <div class="wimmel"><svg viewBox="0 0 600 400" id="wm"><rect width="600" height="400" fill="#dbe9fb"/><path d="M0,300 Q150,270 300,295 T600,285 V400 H0Z" fill="#f4f8ff"/>
        ${WIMMEL.map((it, i) => `<text x="${it.x.toFixed(1)}" y="${it.y.toFixed(1)}" font-size="${it.s.toFixed(1)}" text-anchor="middle" transform="rotate(${it.rot.toFixed(0)} ${it.x.toFixed(1)} ${it.y.toFixed(1)})" data-k="${i}">${it.e}</text>`).join('')}
        <g id="wmk"></g></svg></div><p class="center" id="wc"></p><div id="auto"></div>`;
      const svg = api.$('#wm', api.el);
      const draw = () => {
        let n = 0;
        api.$('#wmk', api.el).innerHTML = TARGETS.map((_, t) => { if (!api.get('f' + t, 0)) return ''; n++; const it = WIMMEL.find(w => w.t === t); return `<circle cx="${it.x}" cy="${it.y - it.s * 0.35}" r="${it.s * 0.9}" fill="none" stroke="#e03246" stroke-width="3"/>`; }).join('');
        api.$$('.wt', api.el).forEach(s => s.classList.toggle('done', !!api.get('f' + s.dataset.i, 0)));
        api.$('#wc', api.el).innerHTML = `<b>${n} von 8</b> gefunden`;
        if (n === 8) api.solve();
      };
      svg.addEventListener('click', e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        const hit = WIMMEL.filter(it => it.t >= 0).find(it => Math.hypot(it.x - p.x, it.y - it.s * 0.35 - p.y) < it.s * 0.8 + 6);
        if (hit && !api.get('f' + hit.t, 0)) { api.set('f' + hit.t, 1); api.sndOk(); draw(); }
        else if (!hit) api.tone(200, 0.08, 'sine', 0.05);
      });
      api.on(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Alles zeigen', () => { TARGETS.forEach((_, t) => api.set('f' + t, 1)); draw(); });
    }
  };
})();
