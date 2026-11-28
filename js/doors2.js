// Türchen 13–24
(function () {
  'use strict';
  const DOORS = window.DOORS = window.DOORS || {};
  const L = window.LEVELS;
  const seeded = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const shuffleS = (a, seed) => { const r = seeded(seed); a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // gemeinsames Textfeld, das live synchronisiert wird
  function syncInput(api, inp, key, onVal) {
    inp.value = api.get(key, '') || '';
    inp.addEventListener('input', () => { api.set(key, inp.value.slice(0, 60)); onVal && onVal(inp.value); });
    api.on((k, v) => { if (k === key && document.activeElement !== inp) { inp.value = v || ''; onVal && onVal(inp.value); } });
    onVal && onVal(inp.value);
  }

  // ---------- 13: Wunschzettel-Anagramme ----------
  const MARK13 = [2, 1, 5, 1, 4, 1];
  DOORS[13] = {
    title: 'Der verwirbelte Wunschzettel', icon: '📝', mode: 'split',
    intro: `Ein Windstoß hat den Wunschzettel durcheinandergewirbelt! Jedes Wort ist ein Weihnachtswort mit vertauschten Buchstaben.
      <b>Noah</b> kennt die Buchstaben der Wörter 1, 3 und 5, <b>Lauri</b> die von 2, 4 und 6. Die <span class="goldtxt">goldenen Kästchen</span> ergeben von oben nach unten das Lösungswort.`,
    render(api) {
      const W = api.sec;
      api.el.innerHTML = `<div class="ana">${W.map((w, i) => {
        const mine = (i % 2 === 0) === api.isNoah;
        let sc = shuffleS(w.split(''), 13 + i * 7).join(''); if (sc === w) sc = w.slice(1) + w[0];
        return `<div class="arow"><div class="scr">${i + 1}. ${mine ? `<b>${sc.split('').join(' ')}</b>` : `<span class="muted">🔒 bei ${api.NAME[api.other]}</span>`}</div>
          <div class="boxes" data-i="${i}">${w.split('').map((_, j) => `<span class="${j === MARK13[i] ? 'mk' : ''}"></span>`).join('')}</div>
          <input data-i="${i}" maxlength="${w.length}" placeholder="${w.length} Buchstaben" autocomplete="off" autocapitalize="characters" spellcheck="false"><span class="ok" data-i="${i}"></span></div>`;
      }).join('')}</div><div id="ans"></div>`;
      api.$$('.arow input', api.el).forEach(inp => {
        const i = +inp.dataset.i;
        syncInput(api, inp, 'w' + i, v => {
          const u = api.norm(v).toUpperCase();
          api.$$(`.boxes[data-i="${i}"] span`, api.el).forEach((s, j) => { s.textContent = u[j] || ''; });
          api.$(`.ok[data-i="${i}"]`, api.el).textContent = u === W[i] ? '✅' : '';
        });
      });
      api.answer(api.$('#ans', api.el), 'Lösungswort');
    }
  };

  // ---------- 14: Emoji-Lieder ----------
  const REB = ['⭕ + 🌲', '🤫 + 🌙', '🔴 👃 🦌', '🔔 + 🎸🤘', '🎄 🎁❤️ … 💔', '😊 🎄 🇪🇸', '🌅 ➡️ 🚶 🎅', '❄️ ❄️ ❄️ 🙏'];
  DOORS[14] = {
    title: 'Die Emoji-Weihnachtslieder', icon: '🎵', mode: 'split',
    intro: `Acht Weihnachtslieder, versteckt in Emojis. <b>Noah</b> sieht die Rätsel 1, 3, 5, 7, <b>Lauri</b> die Rätsel 2, 4, 6, 8.
      Schreibt die Liedtitel in die Felder. Ein grüner Haken zeigt, dass ein Titel stimmt.`,
    render(api) {
      const K = api.sec;
      const ok = (i, v) => K[i].some(k => api.norm(v).includes(k));
      api.el.innerHTML = `<div class="rebus">${REB.map((r, i) => { const mine = (i % 2 === 0) === api.isNoah;
        return `<div class="rrow"><div class="remo">${i + 1}. ${mine ? r : `<span class="muted small">🔒 bei ${api.NAME[api.other]}</span>`}</div><input data-i="${i}" placeholder="Liedtitel" autocomplete="off" spellcheck="false"><span class="ok" data-i="${i}"></span></div>`; }).join('')}</div>
        <p class="center" id="rc"></p><div id="auto"></div>`;
      const check = () => { let c = 0; api.$$('.rrow input', api.el).forEach(inp => { const i = +inp.dataset.i, g = ok(i, inp.value); if (g) c++; api.$(`.ok[data-i="${i}"]`, api.el).textContent = g ? '✅' : ''; }); api.$('#rc', api.el).innerHTML = `<b>${c} von 8</b> Liedern erkannt`; if (c === 8) api.solve(); };
      api.$$('.rrow input', api.el).forEach(inp => syncInput(api, inp, 'a' + inp.dataset.i, check));
      api.autoButton(api.$('#auto', api.el), 'Auflösung eintragen', () => { api.D.d14full.forEach((t, i) => { api.set('a' + i, t); api.$(`.rrow input[data-i="${i}"]`, api.el).value = t; }); check(); });
    }
  };

  // ---------- 15: Nonogramm ----------
  DOORS[15] = {
    title: 'Das Pixel-Geheimnis', icon: '🧩', mode: 'split',
    intro: `Ein Bilderrätsel (Nonogramm). Die Zahlen sagen, wie viele Kästchen in dieser Zeile oder Spalte <b>hintereinander</b> ausgemalt sind.
      Zwischen zwei Blöcken ist immer mindestens ein leeres Kästchen. <b>Noah</b> sieht nur die Zahlen der Zeilen, <b>Lauri</b> nur die der Spalten.`,
    render(api) {
      const { N, rows, cols } = L.d15;
      let mode = 1;
      api.el.innerHTML = `<div class="nono-wrap"><div class="nono" style="--n:${N}"></div></div>
        <div class="center"><button class="btn small gold" id="m1">■ Ausmalen</button> <button class="btn small ghost" id="m2">✕ Markieren</button></div><div id="auto"></div>`;
      const box = api.$('.nono', api.el);
      const cell = i => api.get('c' + i, 0);
      function draw() {
        let s = '<div class="nc corner"></div>';
        for (let c = 0; c < N; c++) s += `<div class="nc ch">${api.isLauri ? cols[c].join('<br>') : '?'}</div>`;
        for (let r = 0; r < N; r++) {
          s += `<div class="nc rh">${api.isNoah ? rows[r].join(' ') : '?'}</div>`;
          for (let c = 0; c < N; c++) { const i = r * N + c, v = cell(i); s += `<button class="nc cell ${v === 1 ? 'f' : v === 2 ? 'x' : ''} ${c % 5 === 4 ? 'br' : ''} ${r % 5 === 4 ? 'bb' : ''}" data-i="${i}"></button>`; }
        }
        box.innerHTML = s;
        let ok = true; for (let i = 0; i < N * N; i++) if ((cell(i) === 1) !== (api.sec[i] === '#')) { ok = false; break; }
        if (ok) { box.classList.add('done'); api.solve(); }
      }
      box.addEventListener('click', e => { const b = e.target.closest('.cell'); if (!b) return; const i = +b.dataset.i; api.set('c' + i, cell(i) === mode ? 0 : mode); api.tone(mode === 1 ? 600 : 300, 0.04); draw(); });
      const m1 = api.$('#m1', api.el), m2 = api.$('#m2', api.el);
      m1.onclick = () => { mode = 1; m1.className = 'btn small gold'; m2.className = 'btn small ghost'; };
      m2.onclick = () => { mode = 2; m2.className = 'btn small gold'; m1.className = 'btn small ghost'; };
      api.on(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Automatisch lösen', () => { for (let i = 0; i < N * N; i++) api.set('c' + i, api.sec[i] === '#' ? 1 : 0); draw(); });
    }
  };

  // ---------- 16: Erinnerungs-Memory ----------
  const PAIRS = [['🏖️', 'Beachplatz', '🏐', 'Volleyball, wo alles anfing'], ['♠️', 'Pik Dame', '💃', 'Die erste Clubnacht'], ['🏠', 'Bei Luis', '🍹', 'Vortrinken'], ['🌳', 'Preungesheim', '🚶', 'Spaziergang am Dienstag'],
    ['🏙️', 'Bornheim', '🎱', 'Billard'], ['🏔️', 'Oberursel', '🎳', 'Bowling'], ['🌴', 'Alicante', '📚', 'Auslandssemester'], ['🍊', 'Valencia', '🍳', 'Shakshuka']];
  DOORS[16] = {
    title: 'Erinnerungs-Memory', icon: '🃏', mode: 'split',
    intro: `Ein Memory mit euren schönsten Erinnerungen! Ein Paar ist immer ein <b>Ort</b> und das, was ihr dort <b>erlebt</b> habt.
      Der Haken: Die Orte kann nur <b>Noah</b> lesen, die Erlebnisse nur <b>Lauri</b>. Deckt abwechselnd zwei Karten auf und sagt an, was ihr seht.`,
    render(api) {
      const cards = shuffleS([...Array(16).keys()], 1616); // Karte k: Paar k>>1, Typ k&1 (0=Ort, 1=Erlebnis)
      api.el.innerHTML = `<div class="memory"></div><p class="center" id="mm"></p><div id="auto"></div>`;
      const box = api.$('.memory', api.el);
      const face = k => { const p = PAIRS[k >> 1], t = k & 1; return t === 0 ? `<span class="e">${p[0]}</span><span>${p[1]}</span>` : `<span class="e">${p[2]}</span><span>${p[3]}</span>`; };
      const canSee = k => ((k & 1) === 0) === api.isNoah;
      let busy = false;
      function draw() {
        const open = api.get('open', []) || [];
        let found = 0;
        box.innerHTML = cards.map((k, pos) => { const m = api.get('m' + (k >> 1), 0); if (m) found++;
          const up = m || open.includes(pos);
          return `<button class="mc ${up ? 'up' : ''} ${m ? 'match' : ''}" data-p="${pos}"><div class="back">❄️</div><div class="front">${up ? (m || canSee(k) ? face(k) : `<span class="e">🔒</span><span class="small">nur ${api.NAME[api.other]} kann das lesen</span>`) : ''}</div></button>`; }).join('');
        api.$('#mm', api.el).innerHTML = `<b>${found / 2} von 8</b> Paaren gefunden · Züge: ${api.get('moves', 0)}`;
        if (found === 16) api.solve();
      }
      box.addEventListener('click', e => {
        const b = e.target.closest('.mc'); if (!b || busy) return;
        const pos = +b.dataset.p, k = cards[pos];
        if (api.get('m' + (k >> 1), 0)) return;
        let open = (api.get('open', []) || []).slice();
        if (open.length >= 2 || open.includes(pos)) return;
        open.push(pos); api.set('open', open); api.tone(660, 0.06); draw();
        if (open.length === 2) {
          busy = true; api.set('moves', api.get('moves', 0) + 1);
          const [a, c] = open.map(p => cards[p]);
          if ((a >> 1) === (c >> 1)) api.later(() => { api.set('m' + (a >> 1), 1); api.set('open', []); api.sndOk(); busy = false; draw(); }, 900);
          else api.later(() => { api.set('open', []); busy = false; draw(); }, 2600);
        }
      });
      api.on(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Automatisch lösen', () => { for (let i = 0; i < 8; i++) api.set('m' + i, 1); api.set('open', []); draw(); });
    }
  };

  // ---------- 17: Wortsuche ----------
  DOORS[17] = {
    title: 'Buchstabensalat im Schnee', icon: '🔤', mode: 'split',
    intro: `Im Schnee liegen lauter Buchstaben. <b>Noah</b> hat das Buchstabengitter, <b>Lauri</b> die Liste der versteckten Wörter.
      Die Wörter stehen waagerecht, senkrecht oder schräg, manche auch rückwärts. Noah markiert ein Wort, indem er auf den <b>ersten</b> und dann auf den <b>letzten</b> Buchstaben tippt.
      Wenn alle Wörter gefunden sind, bleiben ein paar Buchstaben übrig …`,
    render(api) {
      const { N, grid, words } = L.d17; const POS = api.sec;
      const found = () => POS.filter(p => api.get('w' + p[0], 0));
      const lineCells = (a, b) => { const ar = Math.floor(a / N), ac = a % N, br = Math.floor(b / N), bc = b % N; const dr = Math.sign(br - ar), dc = Math.sign(bc - ac); const len = Math.max(Math.abs(br - ar), Math.abs(bc - ac)); if (!(ar === br || ac === bc || Math.abs(br - ar) === Math.abs(bc - ac))) return null; return [...Array(len + 1).keys()].map(i => (ar + dr * i) * N + ac + dc * i); };
      if (api.isNoah) {
        let first = -1;
        api.el.innerHTML = `<div class="ws" style="--n:${N}"></div><p class="center" id="wc"></p><div id="ans"></div>`;
        const box = api.$('.ws', api.el);
        const draw = () => {
          const f = found(), used = new Set(); f.forEach(p => lineCells(p[1], p[2]).forEach(c => used.add(c)));
          const all = f.length === POS.length;
          box.innerHTML = grid.split('').map((ch, i) => `<button class="wsc ${used.has(i) ? 'u' : ''} ${i === first ? 'sel' : ''} ${all && !used.has(i) ? 'left' : ''}" data-i="${i}">${ch}</button>`).join('');
          api.$('#wc', api.el).innerHTML = `<b>${f.length} von ${POS.length}</b> Wörtern gefunden${all ? ' · Jetzt die übrigen Buchstaben lesen!' : ''}`;
        };
        box.addEventListener('click', e => {
          const b = e.target.closest('.wsc'); if (!b) return; const i = +b.dataset.i;
          if (first < 0) { first = i; draw(); return; }
          const a = first; first = -1;
          const hit = POS.find(p => (p[1] === a && p[2] === i) || (p[1] === i && p[2] === a));
          if (hit && !api.get('w' + hit[0], 0)) { api.set('w' + hit[0], 1); api.sndOk(); }
          else if (!hit) { api.sndBad(); }
          draw();
        });
        api.on(draw); draw();
      } else {
        api.el.innerHTML = `<div class="paper note wlist"></div><p class="small muted center">Noah sieht die Liste nicht. Er weiß nur, wie viele er schon gefunden hat.</p><div id="ans"></div>`;
        const draw = () => { api.$('.wlist', api.el).innerHTML = '<b>Versteckte Wörter:</b><ul>' + words.map(w => `<li class="${api.get('w' + w, 0) ? 'done' : ''}">${w}</li>`).join('') + '</ul>'; };
        api.on(draw); draw();
      }
      api.answer(api.$('#ans', api.el), 'Die übrigen Buchstaben');
    }
  };

  // ---------- 18: Zeitstrahl ----------
  const EV = [['🏐', 'Beachvolleyball – hier fing alles an'], ['🎲', 'Spieleabend'], ['♠️', 'Mit dem schwarzen Mercedes abgeholt, Nacht im Pik Dame'], ['📱', 'Die ersten Nachrichten auf Instagram'],
    ['🚶', 'Spaziergang in Preungesheim'], ['🎱', 'Billard in Bornheim'], ['🎳', 'Bowling in Oberursel'], ['✈️', 'Abflug nach Alicante'], ['🎁', 'Der Überraschungsbesuch'], ['🍳', 'Wochenende in Valencia']];
  DOORS[18] = {
    title: 'Eure Geschichte', icon: '📖', mode: 'split',
    intro: `Die Seiten eures Geschichtenbuchs sind durcheinandergeraten! Bringt eure Erlebnisse in die <b>richtige Reihenfolge</b>, vom ersten bis zum neuesten.
      Tippt zwei Karten nacheinander an, um sie zu tauschen. <b>Noah</b> sieht, was auf den Karten steht, <b>Lauri</b> sieht auf jeder Karte einen Buchstaben.`,
    render(api) {
      const start = shuffleS([...Array(10).keys()], 1818);
      let sel = -1;
      api.el.innerHTML = `<div class="timeline"></div><div id="ans"></div>`;
      const box = api.$('.timeline', api.el);
      const draw = () => {
        const ord = api.get('ord', start);
        box.innerHTML = ord.map((id, i) => `<button class="tl ${i === sel ? 'sel' : ''}" data-i="${i}"><span class="tn">${i + 1}</span><span class="te">${EV[id][0]}</span>${api.isNoah ? `<span class="tt">${EV[id][1]}</span>` : `<span class="tlet">${api.sec[id]}</span>`}</button>`).join('');
      };
      box.addEventListener('click', e => {
        const b = e.target.closest('.tl'); if (!b) return; const i = +b.dataset.i;
        if (sel < 0) { sel = i; draw(); return; }
        if (sel !== i) { const o = api.get('ord', start).slice();[o[sel], o[i]] = [o[i], o[sel]]; api.set('ord', o); api.tone(500, 0.05); }
        sel = -1; draw();
      });
      api.on(draw); draw();
      api.answer(api.$('#ans', api.el), 'Das Wort aus Lauris Buchstaben');
    }
  };

  // ---------- 19: Emoji-Gleichungen ----------
  DOORS[19] = {
    title: 'Weihnachtsmathe', icon: '➗', mode: 'split',
    intro: `Der Weihnachtsmann hat Mathe-Hausaufgaben verteilt. Jedes Symbol steht für eine Zahl. Jeder von euch hat zwei Gleichungen,
      und die letzte Aufgabe seht ihr beide. Was kommt heraus?`,
    render(api) {
      const eq = api.isNoah ? ['🎅 + 🎅 + 🎅 = 30', '🦌 + 🦌 + 🎅 = 20'] : ['🎄 + 🎄 + 🦌 = 13', '🔔 + 🔔 = 🎅 + 🎄 − 2'];
      api.el.innerHTML = `<div class="eqs">${eq.map(e => `<div class="eq">${e}</div>`).join('')}<div class="eq final">🎅 + 🦌 × 🎄 − 🔔 = <b>?</b></div></div><div id="ans"></div>`;
      api.answer(api.$('#ans', api.el), 'Ergebnis');
    }
  };

  // ---------- 20: Weihnachts-Pictionary ----------
  DOORS[20] = {
    title: 'Weihnachts-Pictionary', icon: '🎨', mode: 'split',
    intro: `<b>Noah</b> bekommt geheime Weihnachtswörter und malt sie. <b>Lauri</b> sieht die Zeichnung live und muss raten.
      Drei Wörter, keine Buchstaben malen!`,
    render(api) {
      const words = api.sec;
      const round = () => Math.min(api.get('^r', 0), 3);
      const gen = () => api.get('^c' + round(), 0);
      const COLORS = ['#1b1b1f', '#d8323f', '#2f8f5b', '#4a7fd4', '#e8a33a', '#8b5a2b'];
      api.el.innerHTML = `<div class="pic-info" id="pi"></div><div class="canvas-wrap"><canvas width="800" height="560" id="cv"></canvas></div>
        ${api.isNoah ? `<div class="center tools">${COLORS.map((c, i) => `<button class="col ${i === 0 ? 'sel' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')} <button class="btn small ghost" id="clr">🗑️ Leeren</button></div>` : '<div id="guess"></div>'}`;
      const cv = api.$('#cv', api.el), ctx = cv.getContext('2d');
      let color = COLORS[0], drawing = null, sid = 0;
      const strokes = () => api.keys(`s${round()}g${gen()}/`).map(k => api.get(k)).filter(Boolean);
      function paint() {
        ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, 800, 560); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const all = strokes(); if (drawing) all.push(drawing);
        all.forEach(s => { ctx.strokeStyle = s.c; ctx.lineWidth = 7; ctx.beginPath(); for (let i = 0; i < s.p.length; i += 2) { const x = s.p[i] * 0.8, y = s.p[i + 1] * 0.56; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } if (s.p.length === 2) ctx.lineTo(s.p[0] * 0.8 + 0.1, s.p[1] * 0.56); ctx.stroke(); });
      }
      function info() {
        const r = round();
        const pi = api.$('#pi', api.el);
        if (r >= 3) { pi.innerHTML = '🎉 Alle drei Wörter erraten!'; api.solve(); return; }
        pi.innerHTML = api.isNoah ? `Runde ${r + 1} von 3 · Male: <b class="secret">${words[r]}</b>` : `Runde ${r + 1} von 3 · Was malt Noah?`;
      }
      if (api.isNoah) {
        const pt = e => { const b = cv.getBoundingClientRect(); return [Math.round((e.clientX - b.left) / b.width * 1000), Math.round((e.clientY - b.top) / b.height * 1000)]; };
        let lastSend = 0;
        const send = (final) => { if (!drawing) return; const k = `s${round()}g${gen()}/${api.me}${Date.now().toString(36)}${sid}`; drawing.k = drawing.k || k; api.set(drawing.k, { c: drawing.c, p: drawing.p.slice(0, 600) }); if (final) drawing = null; };
        cv.addEventListener('pointerdown', e => { if (round() >= 3) return; cv.setPointerCapture(e.pointerId); sid++; drawing = { c: color, p: pt(e) }; paint(); });
        cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pt(e); const l = drawing.p.length; if (Math.hypot(p[0] - drawing.p[l - 2], p[1] - drawing.p[l - 1]) < 6) return; drawing.p.push(p[0], p[1]); paint(); if (Date.now() - lastSend > 250) { lastSend = Date.now(); send(false); } });
        const up = () => { if (drawing) { send(true); paint(); } };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        cv.style.touchAction = 'none';
        api.$$('.col', api.el).forEach(b => b.onclick = () => { color = b.dataset.c; api.$$('.col', api.el).forEach(x => x.classList.toggle('sel', x === b)); });
        api.$('#clr', api.el).onclick = () => { api.set('^c' + round(), gen() + 1); paint(); };
      } else {
        const g = api.$('#guess', api.el);
        g.innerHTML = `<form class="answer"><input placeholder="Dein Tipp" autocomplete="off" spellcheck="false"><button class="btn gold">Raten</button></form><div class="msg small"></div>`;
        api.$('form', g).onsubmit = e => {
          e.preventDefault(); const inp = api.$('input', g), v = api.norm(inp.value), w = api.norm(words[round()] || '');
          if (!v) return;
          if (v === w || v === w + 'n' || v === w + 's' || v === w + 'e' || v.replace(/n$/, '') === w) { api.sndOk(); api.toast(`Richtig: ${words[round()]}! 🎉`); api.set('^r', round() + 1); inp.value = ''; api.$('.msg', g).textContent = ''; }
          else { api.sndBad(); api.$('.msg', g).textContent = '❌ Nicht ganz …'; api.set('guess', { v: inp.value.slice(0, 30), t: Math.random() }); inp.value = ''; }
        };
      }
      api.on((k, v) => { if (k === 'guess' && api.isNoah && v) api.toast(`Lauri rät: „${api.esc(v.v)}“`); if (k.startsWith('^r')) { info(); } paint(); });
      paint(); info();
    }
  };

  // ---------- 21: Schneemann-Galgenraten ----------
  const SNOW_PARTS = 8;
  DOORS[21] = {
    title: 'Der schmelzende Schneemann', icon: '⛄', mode: 'shared',
    intro: `Ratet die gesuchten Wörter Buchstabe für Buchstabe! Aber Vorsicht: Bei jedem falschen Buchstaben scheint die Sonne
      ein bisschen stärker und der Schneemann schmilzt. Nach <b>${SNOW_PARTS} Fehlern</b> ist er weg.`,
    render(api) {
      const PH = api.sec, letters = new Set(PH.replace(/[^A-Z]/g, '').split(''));
      api.el.innerHTML = `<div class="hang"><svg viewBox="0 0 200 200" id="sn"></svg><div class="phrase"></div><div class="kb hkb"></div><div class="hmsg center"></div></div><div id="ans"></div>`;
      function draw() {
        const g = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => api.get('l' + c, 0));
        const wrong = g.filter(c => !letters.has(c)).length, won = [...letters].every(c => g.includes(c)), lost = wrong >= SNOW_PARTS;
        const parts = [
          '<circle cx="100" cy="150" r="38" fill="#fff"/>', '<circle cx="100" cy="94" r="28" fill="#fff"/>', '<circle cx="100" cy="52" r="20" fill="#fff"/>',
          '<rect x="84" y="20" width="32" height="18" fill="#222"/><rect x="78" y="36" width="44" height="5" fill="#222"/>', '<path d="M100,54 l18,4 l-18,3z" fill="#ff8a3d"/>',
          '<circle cx="93" cy="46" r="2.5" fill="#222"/><circle cx="107" cy="46" r="2.5" fill="#222"/>', '<line x1="72" y1="90" x2="40" y2="70" stroke="#6b4226" stroke-width="4"/><line x1="128" y1="90" x2="160" y2="70" stroke="#6b4226" stroke-width="4"/>',
          '<path d="M80,70 Q100,82 120,70 L122,78 Q100,90 78,78Z" fill="#d8323f"/>'];
        const keep = SNOW_PARTS - wrong;
        api.$('#sn', api.el).innerHTML = `<rect width="200" height="200" fill="#bfe0ff"/><circle cx="${170}" cy="${30}" r="${10 + wrong * 4}" fill="#ffd84d" opacity="${0.4 + wrong * 0.07}"/><ellipse cx="100" cy="188" rx="${60 + wrong * 5}" ry="10" fill="#fff"/>` + parts.slice(0, Math.max(0, keep)).reverse().join('');
        api.$('.phrase', api.el).innerHTML = PH.split(' ').map(w => `<span class="pw">${w.split('').map(c => `<span class="pc">${g.includes(c) || won || lost ? c : ''}</span>`).join('')}</span>`).join('');
        api.$('.hkb', api.el).innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => `<button data-c="${c}" ${g.includes(c) || won || lost ? 'disabled' : ''} class="${g.includes(c) ? (letters.has(c) ? 'g' : 'x') : ''}">${c}</button>`).join('');
        const m = api.$('.hmsg', api.el);
        if (won) { m.innerHTML = '⛄ Gerettet!'; api.solve(); }
        else if (lost) { m.innerHTML = 'Oh nein, der Schneemann ist geschmolzen! <button class="btn small gold" id="hre">Neuer Schneemann</button>'; api.$('#hre', api.el).onclick = () => api.restart(); }
        else m.innerHTML = `Fehler: ${wrong} von ${SNOW_PARTS}`;
      }
      api.$('.hkb', api.el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; api.set('l' + b.dataset.c, 1); letters.has(b.dataset.c) ? api.tone(880, 0.1) : api.sndBad(); draw(); });
      api.on(draw); draw();
      api.answer(api.$('#ans', api.el), 'Oder gleich alles raten');
    }
  };

  // ---------- 22: Wahr oder falsch ----------
  const ST22 = ['In Spanien bringen traditionell die Heiligen Drei Könige die Geschenke, und zwar am 6. Januar.',
    'An Silvester isst man in Spanien um Mitternacht zu jedem Glockenschlag eine Weintraube, also 12 Stück.',
    'Turrón, die spanische Weihnachtssüßigkeit, kommt ursprünglich aus der Gegend um Alicante.',
    'Die große spanische Weihnachtslotterie „El Gordo“ wird am 24. Dezember gezogen.',
    'Der Nikolaustag in Deutschland ist der 6. Dezember.',
    'Der Frankfurter Weihnachtsmarkt findet rund um den Römerberg statt.',
    'Das Lied „Stille Nacht“ wurde ursprünglich in Deutschland geschrieben.',
    'In Deutschland werden die Geschenke meistens am Morgen des 25. Dezember ausgepackt.'];
  DOORS[22] = {
    title: 'Navidad oder Weihnachten?', icon: '🇪🇸', mode: 'split',
    intro: `Frankfurt trifft Alicante! <b>Noah</b> bekommt vier Aussagen über Weihnachten in <b>Spanien</b>, <b>Lauri</b> vier über Weihnachten in <b>Deutschland</b>.
      Entscheidet jeweils: wahr oder falsch? Mit „Prüfen“ erfahrt ihr, wie viele von acht richtig sind.`,
    render(api) {
      api.el.innerHTML = `<div class="tf"></div><p class="center"><button class="btn gold" id="chk">Prüfen</button></p><p class="center" id="res"></p>`;
      const draw = () => {
        api.$('.tf', api.el).innerHTML = ST22.map((t, i) => { const mine = (i < 4) === api.isNoah, v = api.get('a' + i, -1);
          return `<div class="tfrow ${mine ? '' : 'other'}"><div class="tft"><b>${i + 1}.</b> ${mine ? t : `🔒 Aussage bei ${api.NAME[api.other]}${v >= 0 ? ' · beantwortet ✓' : ''}`}</div>${mine ? `<div class="tfb"><button data-i="${i}" data-v="1" class="${v === 1 ? 'on' : ''}">wahr</button><button data-i="${i}" data-v="0" class="${v === 0 ? 'on' : ''}">falsch</button></div>` : ''}</div>`; }).join('');
        const r = api.get('res'); api.$('#res', api.el).innerHTML = r ? `${api.NAME[r.by]} hat geprüft: <b>${r.n} von 8</b> richtig${r.n === 8 ? ' 🎉' : ''}` : '';
      };
      api.el.addEventListener('click', e => { const b = e.target.closest('.tfb button'); if (!b) return; api.set('a' + b.dataset.i, +b.dataset.v); draw(); });
      api.$('#chk', api.el).onclick = () => {
        const a = ST22.map((_, i) => api.get('a' + i, -1));
        if (a.some(x => x < 0)) { api.toast('Erst alle 8 Aussagen beantworten (auch die von ' + api.NAME[api.other] + ')!'); return; }
        const n = a.filter((x, i) => x === api.sec[i]).length;
        api.set('res', { n, by: api.me, t: Math.random() });
        if (n === 8) { api.sndOk(); api.solve(); } else api.sndBad();
        draw();
      };
      api.on(draw); draw();
    }
  };

  // ---------- 23: Tresor des Weihnachtsmanns (Mastermind) ----------
  const MC = { rot: '#e03246', gruen: '#2fae66', blau: '#4a86e8', gold: '#f2c14e', silber: '#c4cad6', lila: '#9b59d0' };
  DOORS[23] = {
    title: 'Der Tresor des Weihnachtsmanns', icon: '🔐', mode: 'split',
    intro: `Der Tresor mit den Geschenken hat ein Kugel-Schloss: <b>4 Kugeln</b>, jede Farbe höchstens einmal. <b>Noah</b> stellt die Kugeln ein,
      aber nur <b>Lauri</b> sieht, was das Schloss antwortet. Ihr habt 10 Versuche.`,
    render(api) {
      const code = api.sec, cols = Object.keys(MC);
      let cur = [];
      const fb = g => { let b = 0, w = 0; g.forEach((c, i) => { if (c === code[i]) b++; else if (code.includes(c)) w++; }); return [b, w]; };
      const rows = () => { const a = []; for (let i = 0; i < 10; i++) { const g = api.get('g' + i); if (!g) break; a.push(g); } return a; };
      const ball = (c, cls = '') => `<span class="mb ${cls}" style="background:${c ? MC[c] : 'transparent'}"></span>`;
      api.el.innerHTML = `<div class="mm"></div>${api.isNoah ? `<div class="mmpal">${cols.map(c => `<button data-c="${c}" style="background:${MC[c]}" aria-label="${c}"></button>`).join('')}<button data-c="del" class="del">⌫</button></div>
        <p class="center"><button class="btn gold" id="mset">Einstellen</button></p>` : ''}
        <p class="small muted center">${api.isLauri ? '🟡 Gold = richtige Farbe am richtigen Platz · ⚪ Silber = richtige Farbe, falscher Platz' : 'Die Antwort des Schlosses sieht nur Lauri.'}</p><div class="center" id="mmsg"></div>`;
      function draw() {
        const rs = rows(), won = rs.some(g => fb(g)[0] === 4), lost = !won && rs.length >= 10;
        let s = rs.map((g, i) => { const [b, w] = fb(g); return `<div class="mrow"><span class="mi">${i + 1}</span>${g.map(c => ball(c)).join('')}${api.isLauri ? `<span class="pegs">${'<i class="pg b"></i>'.repeat(b)}${'<i class="pg w"></i>'.repeat(w)}${'<i class="pg"></i>'.repeat(4 - b - w)}</span>` : ''}</div>`; }).join('');
        if (api.isNoah && !won && !lost) s += `<div class="mrow cur"><span class="mi">${rs.length + 1}</span>${[0, 1, 2, 3].map(i => ball(cur[i], 'empty')).join('')}</div>`;
        api.$('.mm', api.el).innerHTML = s;
        const m = api.$('#mmsg', api.el);
        if (won) { m.innerHTML = '🔓 Der Tresor ist offen!'; api.solve(); }
        else if (lost) { m.innerHTML = 'Alle Versuche verbraucht. <button class="btn small gold" id="mre">Nochmal</button>'; api.$('#mre', api.el).onclick = () => api.restart(); }
        else m.innerHTML = `Versuch ${rs.length + 1} von 10`;
      }
      if (api.isNoah) {
        api.$('.mmpal', api.el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const c = b.dataset.c; if (c === 'del') cur.pop(); else if (cur.length < 4 && !cur.includes(c)) cur.push(c); else if (cur.includes(c)) api.toast('Jede Farbe nur einmal!'); draw(); });
        api.$('#mset', api.el).onclick = () => { if (cur.length < 4) { api.toast('Erst 4 Kugeln wählen.'); return; } const rs = rows(); if (rs.some(g => fb(g)[0] === 4) || rs.length >= 10) return; api.set('g' + rs.length, cur); cur = []; api.beep([392, 523], 0.12); draw(); };
      }
      api.on(draw); draw();
    }
  };

  // ---------- 24: Der Stern ----------
  DOORS[24] = {
    title: 'Heiligabend: Der Stern', icon: '⭐', mode: 'split',
    intro: `Frohe Weihnachten! 🎄 Nur noch der Stern fehlt auf eurem Baum. Er leuchtet, sobald ihr die Botschaft aus allen Kugeln lest.
      <b>Lauri</b> sieht alle Kugeln mit ihren Buchstaben, <b>Noah</b> kennt die Reihenfolge der Lichterkette.`,
    render(api) {
      const D = api.D;
      if (api.isLauri) {
        const solvedN = n => window.Net.get('solved/' + n, 0) >= 1;
        api.el.innerHTML = `<div class="orngrid">${[...Array(23).keys()].map(i => { const n = i + 1; return `<div class="og">${api.ornament(n, solvedN(n) ? D.letter[n] : '?', 46)}<div class="small">Nr. ${n}</div></div>`; }).join('')}</div>
          <p class="small muted center">Kugeln mit „?“ habt ihr noch nicht gefunden. Ihr könnt das Türchen später lösen oder den Buchstaben erraten.</p><div id="ans"></div>`;
      } else {
        let k = 0;
        api.el.innerHTML = `<p class="center small muted">Die Lichterkette: Lest die Kugeln in dieser Reihenfolge. Jede Lücke trennt zwei Wörter.</p><div class="chain24">${D.words.map(len => `<div class="cw24">${[...Array(len)].map(() => `<span class="bulb24">${D.chain[k++]}</span>`).join('')}</div>`).join('')}</div><div id="ans"></div>`;
      }
      api.answer(api.$('#ans', api.el), 'Die Botschaft');
    }
  };
})();
