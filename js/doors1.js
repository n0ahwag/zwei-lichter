// Türchen 1–12
(function () {
  'use strict';
  const DOORS = window.DOORS = window.DOORS || {};
  const L = window.LEVELS;
  const lock = (api, what) => `<div class="locked-info">🔒 ${what || 'Das'} sieht nur ${api.NAME[api.other]}.</div>`;
  const KB = ['QWERTZUIOP', 'ASDFGHJKL', 'YXCVBNM'];

  // ---------- 1: Wordle ----------
  DOORS[1] = {
    title: 'Schneeflocken-Wordle', icon: '❄️', mode: 'shared',
    intro: `Der erste Dezember! Der Schnee hat ein Wort aus fünf Buchstaben unter sich begraben.
      Ihr habt <b>6 Versuche</b>. Nach jedem Versuch färben sich die Felder: <span class="wl g">grün</span> = richtiger Buchstabe am richtigen Platz,
      <span class="wl y">gelb</span> = kommt vor, aber woanders, <span class="wl x">grau</span> = kommt nicht vor. Ihr könnt beide tippen.`,
    render(api) {
      const W = api.sec, el = api.el; let cur = '';
      el.innerHTML = `<div class="wordle"><div class="wgrid"></div><div class="wmsg small"></div><div class="kb"></div></div>`;
      const score = g => { const r = Array(5).fill('x'), cnt = {}; for (let i = 0; i < 5; i++) { if (g[i] === W[i]) r[i] = 'g'; else cnt[W[i]] = (cnt[W[i]] || 0) + 1; } for (let i = 0; i < 5; i++) if (r[i] !== 'g' && cnt[g[i]]) { r[i] = 'y'; cnt[g[i]]--; } return r; };
      const guesses = () => { const a = []; for (let i = 0; i < 6; i++) { const g = api.get('g' + i); if (!g) break; a.push(g); } return a; };
      function draw() {
        const gs = guesses(), won = gs.includes(W), lost = !won && gs.length >= 6;
        const ty = api.get('typing'); const other = ty && ty.by !== api.me ? ty.v : '';
        let s = '';
        for (let r = 0; r < 6; r++) {
          const g = gs[r]; const sc = g ? score(g) : null;
          const t = !g && r === gs.length ? (cur || other) : '';
          s += '<div class="wrow">' + [0, 1, 2, 3, 4].map(i => `<div class="wc ${sc ? sc[i] : ''} ${!g && t[i] ? 'f' : ''} ${!g && !cur && other ? 'ghost' : ''}">${g ? g[i] : (t[i] || '')}</div>`).join('') + '</div>';
        }
        el.querySelector('.wgrid').innerHTML = s;
        const st = {}; gs.forEach(g => score(g).forEach((c, i) => { const k = g[i]; if (st[k] !== 'g') st[k] = c === 'g' ? 'g' : (st[k] === 'y' ? 'y' : c); }));
        el.querySelector('.kb').innerHTML = KB.map((row, i) => `<div class="kbr">${i === 2 ? '<button data-k="ENTER" class="wide">↵</button>' : ''}${row.split('').map(k => `<button data-k="${k}" class="${st[k] || ''}">${k}</button>`).join('')}${i === 2 ? '<button data-k="DEL" class="wide">⌫</button>' : ''}</div>`).join('');
        const m = el.querySelector('.wmsg');
        if (won) { m.innerHTML = '✨ Gefunden!'; api.solve(); }
        else if (lost) { m.innerHTML = 'Leider keine Versuche mehr. <button class="btn small gold" id="wre">Neuer Versuch</button>'; el.querySelector('#wre').onclick = () => api.restart(); }
        else m.innerHTML = `Versuch ${gs.length + 1} von 6`;
      }
      function key(k) {
        const gs = guesses(); if (gs.includes(W) || gs.length >= 6) return;
        if (k === 'ENTER') {
          if (cur.length < 5) { api.toast('Das Wort braucht 5 Buchstaben.'); return; }
          api.set('g' + gs.length, cur); cur = ''; api.set('typing', { by: api.me, v: '' });
          if (gs.concat([cur]).length) api.beep([523, 659], 0.1);
        } else if (k === 'DEL') { cur = cur.slice(0, -1); api.set('typing', { by: api.me, v: cur }); }
        else if (/^[A-Z]$/.test(k) && cur.length < 5) { cur += k; api.set('typing', { by: api.me, v: cur }); }
        draw();
      }
      el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) key(b.dataset.k); });
      const kd = e => { if (e.target.tagName === 'INPUT') return; const k = e.key.toUpperCase(); if (k === 'ENTER') key('ENTER'); else if (k === 'BACKSPACE') key('DEL'); else if (/^[A-ZÄÖÜ]$/.test(k) && k.length === 1) key(k); };
      document.addEventListener('keydown', kd); api.cleanup(() => document.removeEventListener('keydown', kd));
      api.on(draw); draw();
    }
  };

  // ---------- 2: Kreuzworträtsel ----------
  const CW = [
    ['Brennt am Adventskranz', 5, 3], ['Hier studiert Noah gerade', 8, 2], ['Lauris schwarzes Auto ist ein …', 8, 0],
    ['Klassischer Weihnachtsbaum', 5, 0], ['Euer Frühstück im Café in Valencia', 9, 0], ['Geheimer Geschenkebringer im Freundeskreis', 7, 4],
    ['Hier wart ihr an einem Dienstag spazieren', 12, 2], ['Zieht den Schlitten des Weihnachtsmanns', 7, 0], ['Lauris Stadt', 9, 3]];
  DOORS[2] = {
    title: 'Das Tannen-Kreuzworträtsel', icon: '✏️', mode: 'split',
    intro: `Ein Kreuzworträtsel voller Weihnachten und voller euch. <b>Noah</b> hat die Fragen mit ungeraden Nummern, <b>Lauri</b> die mit geraden.
      Tragt die Wörter gemeinsam ein. Die <span class="goldtxt">goldene Spalte</span> verrät von oben nach unten das Lösungswort.`,
    render(api) {
      const left = Math.max(...CW.map(r => r[2])), right = Math.max(...CW.map(r => r[1] - 1 - r[2])), W = left + right + 1;
      const mine = i => (i % 2 === 0) === api.isNoah;
      api.el.innerHTML = `<div class="cw" style="--w:${W + 1}">${CW.map((r, i) => {
        const off = left - r[2];
        let s = `<div class="cwrow"><span class="cwn">${i + 1}</span>`;
        for (let c = 0; c < W; c++) { const j = c - off; s += j >= 0 && j < r[1] ? `<input class="cwc ${j === r[2] ? 'sol' : ''}" maxlength="1" data-r="${i}" data-j="${j}" autocomplete="off" autocapitalize="characters">` : '<span class="cwe"></span>'; }
        return s + '</div>';
      }).join('')}</div>
      <ol class="clues">${CW.map((r, i) => `<li value="${i + 1}" class="${mine(i) ? '' : 'other'}">${mine(i) ? `${r[0]} <span class="muted">(${r[1]})</span>` : `<span class="muted">🔒 Frage bei ${api.NAME[api.other]}</span>`}</li>`).join('')}</ol>
      <div id="ans"></div>`;
      const cells = api.$$('.cwc', api.el);
      cells.forEach(c => {
        c.value = api.get(`c${c.dataset.r}_${c.dataset.j}`, '') || '';
        c.addEventListener('input', () => {
          const v = c.value.toUpperCase().replace(/[^A-ZÄÖÜ]/g, '').slice(-1); c.value = v;
          api.set(`c${c.dataset.r}_${c.dataset.j}`, v);
          if (v) { const nx = api.$(`.cwc[data-r="${c.dataset.r}"][data-j="${+c.dataset.j + 1}"]`, api.el); if (nx) nx.focus(); }
        });
        c.addEventListener('keydown', e => { if (e.key === 'Backspace' && !c.value) { const pv = api.$(`.cwc[data-r="${c.dataset.r}"][data-j="${+c.dataset.j - 1}"]`, api.el); if (pv) { pv.focus(); } } });
        c.addEventListener('focus', () => c.select());
      });
      api.on((k, v) => { const m = k.match(/^c(\d+)_(\d+)$/); if (m) { const c = api.$(`.cwc[data-r="${m[1]}"][data-j="${m[2]}"]`, api.el); if (c && document.activeElement !== c) c.value = v || ''; } });
      api.answer(api.$('#ans', api.el), 'Lösungswort');
    }
  };

  // ---------- 3: Lichterkette (Simon) ----------
  const COL = { rot: '#ff4b5c', gruen: '#46d17a', gold: '#ffd25a', blau: '#5aa8ff', weiss: '#f4f7ff' };
  const COLN = { rot: 'Rot', gruen: 'Grün', gold: 'Gold', blau: 'Blau', weiss: 'Weiß' };
  const ROUNDS = [4, 6, 8];
  DOORS[3] = {
    title: 'Die flackernde Lichterkette', icon: '💡', mode: 'split',
    intro: `Die Lichterkette am Fenster blinkt eine geheime Reihenfolge. Nur <b>Lauri</b> sieht sie. Nur <b>Noah</b> hat die Schalter.
      Lauri sagt die Farben an, Noah drückt sie nach. Drei Runden, und jede wird länger.`,
    render(api) {
      const seq = api.sec, keys = Object.keys(COL);
      const round = () => api.get('^round', 0);
      const bulb = (k, id) => `<svg viewBox="0 0 40 60" class="bulb" data-c="${k}" ${id ? `id="${id}"` : ''}><rect x="14" y="2" width="12" height="10" rx="2" fill="#3b3b44"/><path d="M20,12 C6,16 6,40 20,56 C34,40 34,16 20,12 Z" fill="${COL[k]}"/></svg>`;
      if (api.isLauri) {
        api.el.innerHTML = `<div class="simon"><div class="wire"></div><div class="chain">${keys.map(k => bulb(k)).join('')}</div>
          <p class="center"><button class="btn gold" id="play">▶ Runde <span id="rn"></span> abspielen</button></p>
          <p class="center small muted" id="prog"></p></div>`;
        const chain = api.$$('.chain .bulb', api.el);
        let playing = false;
        api.$('#play', api.el).onclick = () => {
          if (playing) return; playing = true;
          const len = ROUNDS[Math.min(round(), 2)];
          seq.slice(0, len).forEach((c, i) => {
            api.later(() => { const b = chain.find(x => x.dataset.c === c); b.classList.add('on'); api.tone(400 + keys.indexOf(c) * 120, 0.35); api.later(() => b.classList.remove('on'), 550); }, 500 + i * 800);
          });
          api.later(() => { playing = false; }, 600 + len * 800);
        };
        const upd = () => { api.$('#rn', api.el).textContent = Math.min(round() + 1, 3) + ' von 3'; const inp = api.get('in', []) || []; api.$('#prog', api.el).innerHTML = `Noah hat schon ${inp.length} von ${ROUNDS[Math.min(round(), 2)]} gedrückt ${'●'.repeat(inp.length)}`; };
        api.on((k, v) => { if (k === 'press' && v) { const b = chain.find(x => x.dataset.c === v.c); if (b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 300); } } upd(); });
        upd();
      } else {
        api.el.innerHTML = `<div class="simon"><p class="center small muted">Deine Schalter (Lauri sieht, was du drückst):</p><div class="chain pads">${keys.map(k => `<button class="pad" data-c="${k}" aria-label="${COLN[k]}">${bulb(k)}<span>${COLN[k]}</span></button>`).join('')}</div>
          <p class="center" id="st"></p></div>`;
        const upd = () => { const inp = api.get('in', []) || []; api.$('#st', api.el).innerHTML = `Runde ${Math.min(round() + 1, 3)} von 3 · ${inp.length} von ${ROUNDS[Math.min(round(), 2)]} gedrückt`; };
        api.$$('.pad', api.el).forEach(b => b.onclick = () => {
          if (round() >= 3) return;
          const c = b.dataset.c; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 250);
          api.tone(400 + keys.indexOf(c) * 120, 0.3);
          api.set('press', { c, t: Math.random() });
          const inp = (api.get('in', []) || []).concat([c]);
          const r = round(), len = ROUNDS[r];
          if (seq[inp.length - 1] !== c) { api.sndBad(); api.set('in', []); api.toast('Falsche Farbe! Die Runde beginnt von vorn.'); }
          else if (inp.length === len) {
            api.set('in', []); api.set('^round', r + 1); api.sndOk();
            if (r + 1 >= 3) api.solve(); else api.toast(`Runde ${r + 1} geschafft! Lauri spielt jetzt Runde ${r + 2} ab.`);
          } else api.set('in', inp);
          upd();
        });
        api.on(upd); upd();
      }
    }
  };

  // ---------- 4: Omas Rezept ----------
  DOORS[4] = {
    title: 'Omas Vanillekipferl', icon: '🍪', mode: 'split',
    intro: `Weihnachtsbäckerei! <b>Lauri</b> hat Omas altes Rezept, aber Oma hat nie in Gramm gemessen. <b>Noah</b> hat die Umrechnungstabelle aus Omas Küche.
      Wie viel Gramm Teig braucht ihr <b>insgesamt</b>?`,
    render(api) {
      api.el.innerHTML = (api.isLauri ? `<div class="paper recipe"><h3>Omas Vanillekipferl</h3><div class="small">(reicht für 20 Kipferl)</div><ul>
          <li>2 Tassen Mehl</li><li>1 Becher Butter</li><li>3 Hände gemahlene Mandeln</li><li>6 Löffel Zucker</li><li>2 Päckchen Vanillezucker</li><li>1 Prise Salz</li></ul>
          <p class="hand">Dieses Jahr backen wir <b>30 Kipferl</b>: 15 für Frankfurt und 15 für Alicante! 💛</p></div>`
        : `<div class="paper table"><h3>Omas Küchentabelle</h3><table>
          <tr><td>1 Tasse Mehl</td><td>125 g</td></tr><tr><td>1 Tasse Zucker</td><td>200 g</td></tr>
          <tr><td>1 Becher Butter</td><td>250 g</td></tr><tr><td>1 Becher Sahne</td><td>200 g</td></tr>
          <tr><td>1 Hand Mandeln</td><td>30 g</td></tr><tr><td>1 Hand Haselnüsse</td><td>40 g</td></tr>
          <tr><td>1 Löffel Zucker</td><td>15 g</td></tr><tr><td>1 Löffel Mehl</td><td>10 g</td></tr>
          <tr><td>1 Päckchen Vanillezucker</td><td>8 g</td></tr><tr><td>1 Päckchen Backpulver</td><td>15 g</td></tr>
          <tr><td>1 Prise</td><td>zählt nicht</td></tr></table></div>`) + '<div id="ans"></div>';
      api.answer(api.$('#ans', api.el), 'Gramm insgesamt');
    }
  };

  // ---------- 5: Geschenke-Logik ----------
  DOORS[5] = {
    title: 'Vier Pakete unterm Baum', icon: '🎁', mode: 'split',
    intro: `Unter dem Baum liegen vier Pakete nebeneinander: für <b>Luis, Papa, Oma und Lauri</b>, eingepackt in <b>rot, grün, gold und blau</b>.
      Drin sind ein <b>Schal, ein Buch, eine Kerze und ein Puzzle</b>. Jeder von euch kennt nur die Hälfte der Hinweise.
      <br><b>Was ist im goldenen Paket?</b>`,
    render(api) {
      const P = ['?', 'Luis', 'Papa', 'Oma', 'Lauri'], C = ['?', 'rot', 'grün', 'gold', 'blau'], G = ['?', 'Schal', 'Buch', 'Kerze', 'Puzzle'];
      const sel = (k, opts, i) => `<select data-k="${k}${i}">${opts.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select>`;
      api.el.innerHTML = `<div class="paper note"><b>Deine Hinweise:</b><ol>${(api.isNoah ? L.d5.noah : L.d5.lauri).map(t => `<li>${t}</li>`).join('')}</ol></div>
        <p class="small muted">Euer gemeinsamer Notizzettel (von links nach rechts):</p>
        <div class="gifts">${[0, 1, 2, 3].map(i => `<div class="gift"><div class="gnum">Platz ${i + 1}</div><div class="box">🎁</div>${sel('p', P, i)}${sel('c', C, i)}${sel('g', G, i)}</div>`).join('')}</div>
        <div id="ans"></div>`;
      const sels = api.$$('select', api.el);
      const fill = () => sels.forEach(s => { s.value = api.get(s.dataset.k, 0); const col = s.dataset.k[0] === 'c' ? ['', '#d8323f', '#2f8f5b', '#c9a24a', '#4a7fd4'][+s.value] : ''; s.closest('.gift').querySelector('.box').style.background = s.dataset.k[0] === 'c' ? (col || '') : s.closest('.gift').querySelector('.box').style.background; });
      sels.forEach(s => s.onchange = () => { api.set(s.dataset.k, +s.value); fill(); });
      api.on(fill); fill();
      api.answer(api.$('#ans', api.el), 'Was ist im goldenen Paket?');
    }
  };

  // ---------- 6: Schiebepuzzle (Nikolaus + 5 Monate) ----------
  const PIC6 = `<rect width="300" height="300" fill="#7d1424"/>
    ${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 67) % 300}" cy="${(i * 41) % 200}" r="${1.5 + (i % 3)}" fill="#fff" opacity=".7"/>`).join('')}
    <path d="M0,250 Q75,232 150,246 T300,240 V300 H0Z" fill="#f2f5ff"/>
    <text x="150" y="58" text-anchor="middle" font-family="Mountains of Christmas,Playfair Display,serif" font-size="34" font-weight="700" fill="#ffd76a">Nikolaus</text>
    <g transform="translate(70,90)"><path d="M30,0 H90 V110 Q90,140 120,140 H150 Q170,140 170,160 V175 H30 Z" fill="#d8323f" stroke="#fff" stroke-width="3"/>
      <rect x="22" y="-14" width="76" height="24" rx="8" fill="#fff"/><circle cx="55" cy="-28" r="13" fill="#ff8a3d"/><rect x="66" y="-44" width="10" height="34" rx="4" fill="#f4f4f4" transform="rotate(20 70 -30)"/><path d="M70,-44 l8,0" stroke="#d8323f" stroke-width="4"/>
      <path d="M38,-20 l8,-30 l6,30Z" fill="#2f8f5b"/></g>
    <g transform="translate(225,135)"><path d="M0,12 C-18,-4 -24,-20 -12,-27 C-5,-31 0,-26 0,-21 C0,-26 5,-31 12,-27 C24,-20 18,-4 0,12Z" fill="#ff5a6e"/></g>
    <text x="225" y="190" text-anchor="middle" font-family="Playfair Display,serif" font-size="30" font-weight="800" fill="#fff">5</text>
    <text x="225" y="212" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="#fff">Monate</text>
    <text x="150" y="285" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="#7d1424">6.12. · Lauri &amp; Noah</text>`;
  DOORS[6] = {
    title: 'Der Nikolausstiefel', icon: '👢', mode: 'shared',
    intro: `Heute ist Nikolaus, und es ist euer <b>5-Monats-Tag</b>! 🎉 Jemand hat das Bild in Stücke geschnitten.
      Schiebt die Teile zurück an ihren Platz: Tippt auf ein Teil neben der Lücke. Ihr könnt beide schieben.`,
    render(api) {
      const start = (() => { let s = 6; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s; }; let t = [1, 2, 3, 4, 5, 6, 7, 8, 0], prev = -1; for (let i = 0; i < 80; i++) { const z = t.indexOf(0); const nb = [z - 3, z + 3, z % 3 ? z - 1 : -1, z % 3 < 2 ? z + 1 : -1].filter(x => x >= 0 && x < 9 && x !== prev); const m = nb[r() % nb.length]; prev = z; [t[z], t[m]] = [t[m], t[z]]; } return t; })();
      const get = () => api.get('tiles', start);
      api.el.innerHTML = `<div class="slider-wrap"><div class="slider"></div><div class="preview"><div class="small muted">Vorschau</div><svg viewBox="0 0 300 300">${PIC6}</svg></div></div><div id="auto"></div>`;
      const box = api.$('.slider', api.el);
      function draw() {
        const t = get();
        box.innerHTML = t.map((v, i) => v ? `<button class="tile" data-i="${i}" style="grid-area:${Math.floor(i / 3) + 1}/${i % 3 + 1}"><svg viewBox="${((v - 1) % 3) * 100} ${Math.floor((v - 1) / 3) * 100} 100 100">${PIC6}</svg></button>` : '').join('');
        if (t.every((v, i) => v === (i + 1) % 9)) { box.classList.add('whole'); api.solve(); }
      }
      box.addEventListener('click', e => {
        const b = e.target.closest('.tile'); if (!b) return;
        const t = get().slice(), i = +b.dataset.i, z = t.indexOf(0);
        const adj = (Math.abs(i - z) === 3) || (Math.abs(i - z) === 1 && Math.floor(i / 3) === Math.floor(z / 3));
        if (!adj) return;
        [t[i], t[z]] = [t[z], t[i]]; api.set('tiles', t); api.tone(300 + Math.random() * 80, 0.08, 'triangle', 0.08); draw();
      });
      api.on(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Automatisch lösen', () => { api.set('tiles', [1, 2, 3, 4, 5, 6, 7, 8, 0]); draw(); });
    }
  };

  // ---------- 7: Glockenspiel ----------
  const NOTES = [['C', 261.63], ['D', 293.66], ['E', 329.63], ['F', 349.23], ['G', 392.0], ['A', 440.0], ['H', 493.88], ['C′', 523.25]];
  const BARCOL = ['#ff5a6e', '#ff9b45', '#ffd25a', '#7ad66a', '#4fc3c8', '#5a8dff', '#9b6bff', '#ff6fc0'];
  DOORS[7] = {
    title: 'Das Glockenspiel', icon: '🎶', mode: 'split',
    intro: `Auf dem Weihnachtsmarkt steht ein altes Glockenspiel. <b>Lauri</b> hat das Notenblatt, <b>Noah</b> das Glockenspiel.
      Spielt die Melodie richtig und ihr hört, welches Lied es ist. (Ton an! 🔊)`,
    render(api) {
      const seq = api.sec;
      if (api.isLauri) {
        const step = { C: -2, D: -1, E: 0, F: 1, G: 2 };
        const notes = seq.map((n, i) => { const x = 70 + i * 40 + (i >= 3 ? 14 : 0) + (i >= 6 ? 14 : 0); const y = 100 - step[n] * 7; return `${n === 'C' ? `<line x1="${x - 13}" x2="${x + 13}" y1="114" y2="114" stroke="#222" stroke-width="2"/>` : ''}<ellipse cx="${x}" cy="${y}" rx="8.5" ry="6.5" fill="#222" transform="rotate(-20 ${x} ${y})"/><line x1="${x + 7.5}" y1="${y - 2}" x2="${x + 7.5}" y2="${y - 42}" stroke="#222" stroke-width="2"/>`; }).join('');
        api.el.innerHTML = `<div class="paper sheet"><svg viewBox="0 0 560 140" class="staff">${[0, 1, 2, 3, 4].map(i => `<line x1="10" x2="550" y1="${100 - i * 14}" y2="${100 - i * 14}" stroke="#222" stroke-width="1.5"/>`).join('')}
          <text x="14" y="104" font-size="72" font-family="serif" fill="#222">𝄞</text>
          <line x1="${70 + 3 * 40 - 6}" x2="${70 + 3 * 40 - 6}" y1="44" y2="100" stroke="#222" stroke-width="1.5"/><line x1="${70 + 6 * 40 + 8}" x2="${70 + 6 * 40 + 8}" y1="44" y2="100" stroke="#222" stroke-width="1.5"/>
          ${notes}</svg></div>
          <div class="paper note"><b>Spickzettel</b> (die Linien von unten nach oben):<br>
          Unterste Linie = <b>E</b> · Zwischenraum darüber = <b>F</b> · 2. Linie = <b>G</b> · darüber A, H, C …<br>
          Direkt <i>unter</i> der untersten Linie = <b>D</b> · auf einer kleinen Hilfslinie darunter = <b>C</b></div>
          <p class="small muted center" id="heard">Wenn Noah spielt, hörst und siehst du es hier: <span id="last"></span></p>`;
        api.on((k, v) => { if (k === 'tap' && v && v.by !== api.me) { const n = NOTES[v.i]; api.tone(n[1] * 2, 0.6, 'sine', 0.12); const s = api.$('#last', api.el); s.innerHTML += `<b style="color:${BARCOL[v.i]}">${n[0]}</b> `; if (s.children.length > 14) s.removeChild(s.firstChild); } });
      } else {
        api.el.innerHTML = `<div class="xylo">${NOTES.map((n, i) => `<button class="bar" data-i="${i}" style="background:${BARCOL[i]};height:${200 - i * 12}px">${n[0]}</button>`).join('')}</div>
          <p class="center small muted">Gespielt: <span id="pl"></span></p><p class="center"><button class="btn ghost small" id="clr">Von vorn</button></p>`;
        let played = [];
        const pl = api.$('#pl', api.el);
        api.$$('.bar', api.el).forEach(b => b.onclick = () => {
          const i = +b.dataset.i, n = NOTES[i];
          api.tone(n[1] * 2, 0.8, 'sine', 0.2); api.tone(n[1] * 4, 0.4, 'sine', 0.05);
          b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 150);
          played.push(n[0]); if (played.length > 20) played.shift();
          pl.textContent = played.join(' ');
          api.set('tap', { i, by: api.me, t: Math.random() });
          const tail = played.slice(-seq.length);
          if (tail.length === seq.length && tail.every((x, j) => x === seq[j])) { api.toast('🔔 Jingle Bells! 🔔', 3500); api.later(() => api.solve(), 900); }
        });
        api.$('#clr', api.el).onclick = () => { played = []; pl.textContent = ''; };
      }
    }
  };

  // ---------- 8: Symbol-Sudoku ----------
  const SYM = ['', '⭐', '❄️', '🔔', '🎁', '🌲', '🕯️'];
  DOORS[8] = {
    title: 'Das Sterne-Sudoku', icon: '⭐', mode: 'split',
    intro: `Ein Sudoku mit sechs Weihnachtssymbolen. In jeder Zeile, jeder Spalte und jedem umrandeten 2×3-Feld kommt jedes Symbol genau einmal vor.
      Jeder von euch sieht nur <b>die Hälfte</b> der vorgegebenen Symbole. Alles, was ihr eintragt, sieht der andere sofort.`,
    render(api) {
      const mineG = {}, allG = {};
      (api.isNoah ? L.d8.noah : L.d8.lauri).forEach(([i, v]) => { mineG[i] = v; });
      L.d8.noah.concat(L.d8.lauri).forEach(([i, v]) => { allG[i] = v; });
      let sel = -1;
      api.el.innerHTML = `<div class="sudoku"></div><div class="palette">${SYM.map((s, v) => `<button data-v="${v}">${v ? s : '⌫'}</button>`).join('')}</div><p class="small muted center">Feld antippen, dann Symbol wählen.</p><div id="auto"></div>`;
      const grid = api.$('.sudoku', api.el);
      const val = i => mineG[i] || api.get('c' + i, 0);
      function draw() {
        grid.innerHTML = [...Array(36).keys()].map(i => { const r = Math.floor(i / 6), c = i % 6; return `<button class="sc ${mineG[i] ? 'given' : ''} ${i === sel ? 'sel' : ''} ${c === 2 ? 'br' : ''} ${r % 2 === 1 && r < 5 ? 'bb' : ''}" data-i="${i}">${SYM[val(i)] || ''}</button>`; }).join('');
        const full = [...Array(36).keys()].map(i => allG[i] || api.get('c' + i, 0)).join('');
        if (full === api.sec) api.solve();
      }
      grid.addEventListener('click', e => { const b = e.target.closest('.sc'); if (!b || mineG[b.dataset.i]) return; sel = +b.dataset.i; draw(); });
      api.$('.palette', api.el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || sel < 0) return; api.set('c' + sel, +b.dataset.v); api.tone(500 + +b.dataset.v * 60, 0.1); draw(); });
      api.on(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Automatisch lösen', () => { for (let i = 0; i < 36; i++) if (!allG[i]) api.set('c' + i, +api.sec[i]); for (let i = 0; i < 36; i++) if (allG[i] && !mineG[i]) api.set('c' + i, allG[i]); draw(); });
    }
  };

  // ---------- 9: Geheimbrief (Caesar) ----------
  DOORS[9] = {
    title: 'Knecht Ruprechts Geheimbrief', icon: '📜', mode: 'split',
    intro: `Knecht Ruprecht hat einen Brief geschickt, aber er ist verschlüsselt! <b>Lauri</b> hat den Brief, <b>Noah</b> die Entschlüsselungsscheibe.`,
    render(api) {
      const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (api.isLauri) {
        api.el.innerHTML = `<div class="paper letter9"><div class="small">Von: Knecht Ruprecht 🎅 · An: Lauri &amp; Noah</div><p class="cipher">${api.sec}</p><div class="seal">🔴</div></div><div id="ans"></div>`;
      } else {
        let k = 0;
        api.el.innerHTML = `<div class="paper note">Ruprechts Notiz: <i>„Dreh die innere Scheibe um so viele Stellen weiter, wie der <b>Tag im Monat</b> zählt, an dem ihr zwei offiziell zusammengekommen seid.“</i></div>
          <div class="wheel-wrap"><svg viewBox="-150 -150 300 300" class="wheel"><circle r="145" fill="#2a1d14"/><circle r="140" fill="#f3e3c3"/>
            ${A.split('').map((c, i) => { const a = (i / 26) * Math.PI * 2 - Math.PI / 2; return `<text x="${(Math.cos(a) * 122).toFixed(1)}" y="${(Math.sin(a) * 122 + 6).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" fill="#7d1424">${c}</text>`; }).join('')}
            <g id="inner"><circle r="102" fill="#e2c58e"/>${A.split('').map((c, i) => { const a = (i / 26) * Math.PI * 2 - Math.PI / 2; return `<text x="${(Math.cos(a) * 84).toFixed(1)}" y="${(Math.sin(a) * 84 + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#1f4a32" transform="rotate(${(i / 26) * 360} ${(Math.cos(a) * 84).toFixed(1)} ${(Math.sin(a) * 84).toFixed(1)})">${c}</text>`; }).join('')}<circle r="58" fill="#2f8f5b"/><text y="-6" text-anchor="middle" font-size="11" fill="#fff">außen: Geheimtext</text><text y="10" text-anchor="middle" font-size="11" fill="#fff">innen: Klartext</text></g></svg></div>
          <div class="center"><button class="btn ghost" id="l">⟲</button> <span class="kshow">Drehung: <b id="k">0</b></span> <button class="btn ghost" id="r">⟳</button></div>
          <div id="ans"></div>`;
        const inner = api.$('#inner', api.el);
        const upd = () => { inner.style.transform = `rotate(${(k / 26) * 360}deg)`; api.$('#k', api.el).textContent = k; };
        api.$('#l', api.el).onclick = () => { k = (k + 25) % 26; upd(); api.tone(700, 0.05); };
        api.$('#r', api.el).onclick = () => { k = (k + 1) % 26; upd(); api.tone(700, 0.05); };
        upd();
      }
      api.answer(api.$('#ans', api.el), 'Das Lösungswort aus dem Brief');
    }
  };

  // ---------- 10: Unterschiede ----------
  const DIFFS = [[95, 50, 22], [358, 150, 22], [300, 44, 22], [190, 248, 26], [58, 266, 16], [270, 102, 16]];
  function room10(v) {
    const a = v === 'a';
    return `<rect width="400" height="300" fill="#5a2430"/><rect y="215" width="400" height="85" fill="#7a5134"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${i * 60}" y1="215" x2="${i * 60 - 30}" y2="300" stroke="#5f3e28" stroke-width="2"/>`).join('')}
      <!-- Fenster -->
      <rect x="250" y="20" width="110" height="80" fill="#0e1a3a" stroke="#e8dcc6" stroke-width="6"/><line x1="305" y1="20" x2="305" y2="100" stroke="#e8dcc6" stroke-width="4"/><line x1="250" y1="60" x2="360" y2="60" stroke="#e8dcc6" stroke-width="4"/>
      ${a ? '<circle cx="300" cy="44" r="11" fill="#f4efd0"/>' : ''}<circle cx="270" cy="35" r="1.6" fill="#fff"/><circle cx="340" cy="80" r="1.6" fill="#fff"/><circle cx="330" cy="38" r="1.3" fill="#fff"/>
      <!-- Baum -->
      <path d="M95,60 L140,130 L122,130 L160,200 L30,200 L68,130 L50,130 Z" fill="#1f6b43"/><rect x="85" y="200" width="20" height="18" fill="#6b4226"/>
      ${a ? '<path d="M95,34 L100,46 L113,46 L103,54 L107,67 L95,59 L83,67 L87,54 L77,46 L90,46 Z" fill="#ffd76a"/>' : '<path d="M95,64 C82,52 78,42 86,37 C90,35 95,38 95,42 C95,38 100,35 104,37 C112,42 108,52 95,64Z" fill="#ff5a6e"/>'}
      <circle cx="80" cy="150" r="6" fill="#d8323f"/><circle cx="112" cy="168" r="6" fill="#4a7fd4"/><circle cx="70" cy="185" r="6" fill="#e8c36a"/><circle cx="120" cy="110" r="5" fill="#e8c36a"/>
      <!-- Geschenke -->
      <rect x="30" y="222" width="44" height="34" fill="#d8323f"/><rect x="48" y="222" width="8" height="34" fill="#e8c36a"/>
      <rect x="168" y="228" width="44" height="40" fill="${a ? '#4a7fd4' : '#a24fc6'}"/><rect x="168" y="244" width="44" height="7" fill="#fff"/>
      <!-- Kamin -->
      <rect x="235" y="130" width="150" height="90" fill="#8c8c96"/><rect x="225" y="122" width="170" height="12" fill="#6e6e78"/><rect x="270" y="160" width="80" height="60" fill="#241414"/>
      <path d="M290,218 Q300,178 310,218 Q318,188 330,218Z" fill="#ff9b45"/>
      ${[0, 1, 2].filter(i => a || i < 2).map(i => `<path d="M${300 + i * 26},134 v22 q0,8 8,8 h8 v-6 h-6 v-24Z" fill="${['#d8323f', '#2f8f5b', '#e8c36a'][i]}"/><rect x="${298 + i * 26}" y="134" width="12" height="5" fill="#fff"/>`).join('')}
      <!-- Kerzen auf dem Sims -->
      <rect x="244" y="104" width="8" height="18" fill="#f4efe4"/><path d="M248,92 q5,6 0,12 q-5,-6 0,-12Z" fill="#ffb13d"/>
      <rect x="266" y="104" width="8" height="18" fill="#f4efe4"/>${a ? '<path d="M270,92 q5,6 0,12 q-5,-6 0,-12Z" fill="#ffb13d"/>' : ''}
      <!-- Teller mit Plätzchen -->
      <ellipse cx="52" cy="270" rx="34" ry="9" fill="#e8e8f0"/>${[0, 1, 2, 3].filter(i => a || i !== 2).map(i => `<circle cx="${32 + i * 13}" cy="266" r="6" fill="#c8894a"/>`).join('')}`;
  }
  DOORS[10] = {
    title: 'Finde die Unterschiede', icon: '🔍', mode: 'split',
    intro: `Ihr habt beide ein Foto vom selben Wohnzimmer, aber es sind <b>6 Unterschiede</b> drin. Ihr seht nur euer eigenes Bild!
      Beschreibt euch gegenseitig, was ihr seht, und tippt auf die Stellen, die anders sind.`,
    render(api) {
      api.el.innerHTML = `<div class="spot"><svg viewBox="0 0 400 300" id="sp">${room10(api.isNoah ? 'a' : 'b')}<g id="marks"></g></svg></div><p class="center" id="cnt"></p><div id="auto"></div>`;
      const svg = api.$('#sp', api.el), marks = api.$('#marks', api.el);
      const draw = () => {
        let f = 0; marks.innerHTML = DIFFS.map((d, i) => { if (!api.get('f' + i)) return ''; f++; return `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="none" stroke="#7dff9a" stroke-width="4"/>`; }).join('');
        api.$('#cnt', api.el).innerHTML = `Gefunden: <b>${f} von 6</b>`;
        if (f === 6) api.solve();
      };
      svg.addEventListener('click', e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        const i = DIFFS.findIndex(d => Math.hypot(d[0] - p.x, d[1] - p.y) < d[2] + 10);
        if (i >= 0 && !api.get('f' + i)) { api.set('f' + i, 1); api.sndOk(); draw(); }
        else if (i < 0) { api.sndBad(); const x = document.createElementNS('http://www.w3.org/2000/svg', 'text'); x.setAttribute('x', p.x); x.setAttribute('y', p.y + 6); x.setAttribute('text-anchor', 'middle'); x.setAttribute('font-size', '18'); x.setAttribute('fill', '#ff5a6e'); x.textContent = '✕'; svg.appendChild(x); setTimeout(() => x.remove(), 700); }
      });
      api.on(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Unterschiede zeigen', () => { DIFFS.forEach((_, i) => api.set('f' + i, 1)); draw(); });
    }
  };

  // ---------- 11: Lichterkette verlegen (Rohre) ----------
  DOORS[11] = {
    title: 'Die Lichterkette verlegen', icon: '🔌', mode: 'shared',
    intro: `Der Baum soll leuchten! Verbindet den <b>Stecker</b> links mit dem <b>Baum</b> rechts. Tippt auf ein Kabelstück, um es zu drehen.
      Leuchtende Stücke sind schon mit dem Strom verbunden. Ihr könnt beide drehen.`,
    render(api) {
      const { W, H, sr, er, base, start } = L.d11;
      const rot = (m, n) => { for (let i = 0; i < n; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
      const rots = () => api.get('rot', start);
      api.el.innerHTML = `<div class="pipes"><div class="plug" style="top:${(sr + 0.5) / H * 100}%">🔌</div><div class="pgrid" style="--w:${W}"></div><div class="ptree" style="top:${(er + 0.5) / H * 100}%">🎄</div></div><p class="center" id="pst"></p><div id="auto"></div>`;
      const grid = api.$('.pgrid', api.el);
      function lit() {
        const r = rots(), m = base.map((b, i) => rot(b, r[i])), on = new Set();
        if (!(m[sr * W] & 8)) return { on, done: false };
        const q = [sr * W]; on.add(sr * W);
        while (q.length) { const k = q.shift(), y = Math.floor(k / W), x = k % W;
          [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]].forEach(([b, dy, dx, ob]) => { if (!(m[k] & b)) return; const ny = y + dy, nx = x + dx; if (ny < 0 || ny >= H || nx < 0 || nx >= W) return; const nk = ny * W + nx; if ((m[nk] & ob) && !on.has(nk)) { on.add(nk); q.push(nk); } }); }
        return { on, done: on.has(er * W + W - 1) && (m[er * W + W - 1] & 2) > 0 };
      }
      function draw() {
        const r = rots(), { on, done } = lit();
        grid.innerHTML = base.map((b, i) => { const m = rot(b, r[i]); const c = on.has(i) ? '#ffd76a' : '#8a93a8';
          const seg = [[1, '50,50 50,0'], [2, '50,50 100,50'], [4, '50,50 50,100'], [8, '50,50 0,50']].filter(s => m & s[0]).map(s => `<polyline points="${s[1]}" stroke="${c}" stroke-width="14" stroke-linecap="round" fill="none"/>`).join('');
          return `<button class="pt ${on.has(i) ? 'on' : ''}" data-i="${i}"><svg viewBox="0 0 100 100">${seg}<circle cx="50" cy="50" r="9" fill="${c}"/></svg></button>`; }).join('');
        api.$('#pst', api.el).innerHTML = done ? '🎄✨ Der Baum leuchtet!' : `${on.size} Kabelstücke haben Strom`;
        api.el.querySelector('.ptree').classList.toggle('on', done);
        if (done) api.solve();
      }
      grid.addEventListener('click', e => { const b = e.target.closest('.pt'); if (!b) return; const r = rots().slice(); r[+b.dataset.i] = (r[+b.dataset.i] + 1) % 4; api.set('rot', r); api.tone(520, 0.05); draw(); });
      api.on(draw); draw();
      api.autoButton(api.$('#auto', api.el), 'Automatisch lösen', () => { api.set('rot', api.sec); draw(); });
    }
  };

  // ---------- 12: Labyrinth im Schneesturm ----------
  DOORS[12] = {
    title: 'Schneesturm auf dem Weihnachtsmarkt', icon: '🦌', mode: 'split',
    intro: `Ein kleines Rentier hat sich im Schneesturm auf dem Weihnachtsmarkt verlaufen und will zum <b>Glühweinstand</b> 🍷.
      <b>Lauri</b> sieht den ganzen Plan. <b>Noah</b> steuert das Rentier, sieht aber im Schneesturm nur die Felder direkt um sich herum.`,
    render(api) {
      const { N, open, goal } = L.d12;
      const pos = () => api.get('pos', 0);
      const wallSVG = (k, x, y, s) => { const o = open[k]; let w = ''; if (!(o & 1)) w += `<line x1="${x}" y1="${y}" x2="${x + s}" y2="${y}"/>`; if (!(o & 2)) w += `<line x1="${x + s}" y1="${y}" x2="${x + s}" y2="${y + s}"/>`; if (!(o & 4)) w += `<line x1="${x}" y1="${y + s}" x2="${x + s}" y2="${y + s}"/>`; if (!(o & 8)) w += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + s}"/>`; return w; };
      if (api.isLauri) {
        api.el.innerHTML = `<div class="maze"><svg viewBox="-4 -4 ${N * 40 + 8} ${N * 40 + 8}" id="mz"></svg></div><p class="center small muted">🦌 = Noahs Rentier · 🍷 = Ziel. Sag Noah, wohin er gehen soll!</p>`;
        const svg = api.$('#mz', api.el);
        const draw = () => { const p = pos(); svg.innerHTML = `<rect x="-4" y="-4" width="${N * 40 + 8}" height="${N * 40 + 8}" fill="#eef3ff"/><g stroke="#24324f" stroke-width="3" stroke-linecap="round">${open.map((_, k) => wallSVG(k, (k % N) * 40, Math.floor(k / N) * 40, 40)).join('')}</g>
          <text x="${(goal % N) * 40 + 20}" y="${Math.floor(goal / N) * 40 + 28}" text-anchor="middle" font-size="22">🍷</text><text x="${(p % N) * 40 + 20}" y="${Math.floor(p / N) * 40 + 28}" text-anchor="middle" font-size="24">🦌</text>`; if (p === goal) api.solve(); };
        api.on(draw); draw();
      } else {
        api.el.innerHTML = `<div class="fog"><svg viewBox="0 0 120 120" id="fg"></svg></div>
          <div class="arrows"><button data-d="1">↑</button><div><button data-d="8">←</button><button data-d="4">↓</button><button data-d="2">→</button></div></div><p class="center small muted">Pfeiltasten gehen auch.</p>`;
        const svg = api.$('#fg', api.el);
        const draw = () => {
          const p = pos(), pr = Math.floor(p / N), pc = p % N, path = api.hint() >= 3 ? new Set(api.sec) : null; let s = '<rect width="120" height="120" fill="#c9d3e6"/>';
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const r = pr + dr, c = pc + dc, x = (dc + 1) * 40, y = (dr + 1) * 40;
            if (r < 0 || r >= N || c < 0 || c >= N) { s += `<rect x="${x}" y="${y}" width="40" height="40" fill="#24324f"/>`; continue; }
            const k = r * N + c; s += `<rect x="${x}" y="${y}" width="40" height="40" fill="${path && path.has(k) ? '#ffe7a0' : '#f4f7ff'}"/><g stroke="#24324f" stroke-width="3" stroke-linecap="round">${wallSVG(k, x, y, 40)}</g>`; if (k === goal) s += `<text x="${x + 20}" y="${y + 28}" text-anchor="middle" font-size="20">🍷</text>`; }
          s += '<text x="60" y="69" text-anchor="middle" font-size="24">🦌</text><rect width="120" height="120" fill="url(#fogg)"/><defs><radialGradient id="fogg"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></radialGradient></defs>';
          svg.innerHTML = s; if (p === goal) api.solve();
        };
        const move = d => { const p = pos(); if (!(open[p] & d)) { api.sndBad(); svg.classList.add('bump'); setTimeout(() => svg.classList.remove('bump'), 200); return; } const np = p + (d === 1 ? -N : d === 4 ? N : d === 2 ? 1 : -1); api.set('pos', np); api.tone(440, 0.05); draw(); };
        api.$$('.arrows button', api.el).forEach(b => b.onclick = () => move(+b.dataset.d));
        const kd = e => { const m = { ArrowUp: 1, ArrowRight: 2, ArrowDown: 4, ArrowLeft: 8 }[e.key]; if (m) { e.preventDefault(); move(m); } };
        document.addEventListener('keydown', kd); api.cleanup(() => document.removeEventListener('keydown', kd));
        api.on(draw); api.onHint(draw); draw();
      }
    }
  };
})();
