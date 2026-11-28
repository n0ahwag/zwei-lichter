// Figuren Noah & Lauri (nach Fotos) und die Finale-Szene
(function () {
  'use strict';
  // Aussehen der Figuren (nach Fotos von Noah & Lauri)
  const LOOK = {
    noah: { skin: '#f0c4a0', hair: '#5e3f26', hair2: '#8a6340', eyes: '#4a2c17', pants: '#2a3040', shoes: '#f2f2f2' },
    lauri: { skin: '#f6d2b8', hair: '#b8925a', hair2: '#dcbd86', eyes: '#4a2c17', dress: '#d8323f', shoes: '#f2e6d8' }
  };
  const DEFS = `<defs>
    <pattern id="nStripe" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="7" fill="#1f2a44"/><rect y="4" width="8" height="2.2" fill="#f4f4f0"/></pattern>
    <pattern id="lFlower" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fbf4ee"/>
      <path d="M6,1 Q8,4 6,6 Q4,4 6,1 M11,6 Q8,8 6,6 Q8,4 11,6 M6,11 Q4,8 6,6 Q8,8 6,11 M1,6 Q4,4 6,6 Q4,8 1,6" fill="#d8323f"/></pattern>
  </defs>`;

  function face(L, smile) {
    return `<ellipse class="eye" cx="-7" cy="-116" rx="2.4" ry="2.8" fill="${L.eyes}"/><ellipse class="eye" cx="7" cy="-116" rx="2.4" ry="2.8" fill="${L.eyes}"/>
      <circle cx="-6.2" cy="-117" r=".8" fill="#fff"/><circle cx="7.8" cy="-117" r=".8" fill="#fff"/>
      <circle cx="-12" cy="-108" r="3.5" fill="#ff8a9a" opacity=".4"/><circle cx="12" cy="-108" r="3.5" fill="#ff8a9a" opacity=".4"/>
      <path class="mouth" d="M-6,-106 Q0,-99 6,-106" fill="${smile ? '#fff' : 'none'}" stroke="#7a3b2e" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  function person(who, o = {}) {
    const L = Object.assign({}, LOOK[who], o.look || {});
    const pose = o.pose || '';
    if (who === 'noah') {
      return `<g class="pp ${pose}" transform="scale(1.07)">
        <g class="leg ll"><rect x="-12" y="-52" width="10" height="50" rx="4" fill="${L.pants}"/><ellipse cx="-8" cy="-1" rx="9" ry="4" fill="${L.shoes}"/></g>
        <g class="leg lr"><rect x="2" y="-52" width="10" height="50" rx="4" fill="${L.pants}"/><ellipse cx="8" cy="-1" rx="9" ry="4" fill="${L.shoes}"/></g>
        <g class="arm al"><rect x="-27" y="-95" width="9" height="20" rx="4" fill="url(#nStripe)"/><rect x="-26" y="-78" width="7" height="27" rx="3.5" fill="${L.skin}"/><circle cx="-22.5" cy="-51" r="4.6" fill="${L.skin}"/></g>
        <rect x="-19" y="-98" width="38" height="50" rx="10" fill="url(#nStripe)"/>
        <g class="arm ar"><rect x="18" y="-95" width="9" height="20" rx="4" fill="url(#nStripe)"/><rect x="19" y="-78" width="7" height="27" rx="3.5" fill="${L.skin}"/>
          <rect x="18.5" y="-60" width="8" height="3.2" rx="1.5" fill="#151515"/><circle cx="22.5" cy="-51" r="4.6" fill="${L.skin}"/></g>
        <rect x="-5" y="-104" width="10" height="9" fill="${L.skin}"/>
        <ellipse cx="0" cy="-118" rx="18" ry="21" fill="${L.skin}"/>
        <ellipse cx="-18" cy="-116" rx="3" ry="5" fill="${L.skin}"/><ellipse cx="18" cy="-116" rx="3" ry="5" fill="${L.skin}"/>
        <path d="M-20,-117 Q-24,-132 -16,-140 Q-14,-150 -4,-148 Q2,-156 10,-149 Q20,-151 21,-140 Q27,-132 20,-118
                 Q18,-128 12,-130 Q14,-124 8,-122 Q8,-128 2,-128 Q-2,-122 -8,-123 Q-6,-129 -12,-129 Q-16,-126 -20,-117 Z" fill="${L.hair}"/>
        <path d="M-12,-142 Q-6,-147 0,-144 M4,-146 Q10,-149 14,-143 M-16,-133 Q-12,-138 -6,-136" stroke="${L.hair2}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M-12,-110 Q-6,-112 -2,-110 M2,-110 Q6,-112 12,-110" stroke="none" fill="none"/>
        <path d="M-10,-122 L-4,-121 M4,-121 L10,-122" stroke="${L.hair}" stroke-width="2" stroke-linecap="round"/>
        ${face(L, true)}
      </g>`;
    }
    // Lauri
    return `<g class="pp ${pose}">
      <g class="leg ll"><rect x="-10" y="-40" width="8" height="38" rx="4" fill="${L.skin}"/><ellipse cx="-7" cy="-1" rx="8" ry="3.5" fill="${L.shoes}"/></g>
      <g class="leg lr"><rect x="2" y="-40" width="8" height="38" rx="4" fill="${L.skin}"/><ellipse cx="7" cy="-1" rx="8" ry="3.5" fill="${L.shoes}"/></g>
      <path d="M-21,-124 Q-25,-90 -22,-68 Q-10,-62 0,-64 Q10,-62 22,-68 Q25,-90 21,-124 Q18,-142 0,-142 Q-18,-142 -21,-124 Z" fill="${L.hair}"/>
      <g class="arm al"><rect x="-25" y="-92" width="7" height="42" rx="3.5" fill="${L.skin}"/><circle cx="-21.5" cy="-50" r="4.3" fill="${L.skin}"/></g>
      <path d="M-15,-96 Q0,-99 15,-96 L17,-68 L27,-34 Q0,-28 -27,-34 L-17,-68 Z" fill="url(#lFlower)"/>
      <path d="M-27,-34 Q0,-28 27,-34 L27,-37 Q0,-31 -27,-37 Z" fill="${L.dress}"/>
      <line x1="-10" y1="-96" x2="-12" y2="-104" stroke="${L.dress}" stroke-width="1.6"/><line x1="10" y1="-96" x2="12" y2="-104" stroke="${L.dress}" stroke-width="1.6"/>
      <g class="arm ar"><rect x="18" y="-92" width="7" height="42" rx="3.5" fill="${L.skin}"/><circle cx="21.5" cy="-50" r="4.3" fill="${L.skin}"/></g>
      <path d="M-6,-104 L-6,-97 Q0,-94 6,-97 L6,-104 Z" fill="${L.skin}"/>
      <path d="M-6,-99 Q0,-92 6,-99" stroke="#e2b54a" stroke-width="1" fill="none"/><path d="M0,-94 v4 M-1.5,-92.5 h3" stroke="#e2b54a" stroke-width="1"/>
      <ellipse cx="0" cy="-118" rx="17" ry="20" fill="${L.skin}"/>
      <path d="M0,-140 Q-14,-139 -18,-126 Q-20,-110 -19,-92 L-15,-92 Q-15,-112 -12,-124 Q-7,-136 0,-136 Z" fill="${L.hair}"/>
      <path d="M0,-140 Q14,-139 18,-126 Q20,-110 19,-92 L15,-92 Q15,-112 12,-124 Q7,-136 0,-136 Z" fill="${L.hair}"/>
      <path d="M-15,-128 Q-18,-115 -17,-96 M15,-128 Q18,-115 17,-96 M-6,-139 Q-12,-137 -15,-130 M6,-139 Q12,-137 15,-130" stroke="${L.hair2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <line x1="0" y1="-140" x2="0" y2="-137" stroke="${L.skin}" stroke-width="1"/>
      <circle cx="-17.5" cy="-108" r="2.6" fill="#e2b54a"/><circle cx="17.5" cy="-108" r="2.6" fill="#e2b54a"/>
      <path d="M-11,-123 Q-7,-125 -3,-123 M3,-123 Q7,-125 11,-123" stroke="#8a6a44" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      ${face(L, true)}
    </g>`;
  }


  // Weihnachtsmütze, auf Kopfhöhe
  const hat = (dx = 0, tilt = -8) => `<g transform="translate(${dx},-146) rotate(${tilt})"><path d="M-20,6 Q-8,-30 18,-34 Q10,-14 20,6 Z" fill="#d8323f"/><rect x="-23" y="0" width="46" height="10" rx="5" fill="#fff"/><circle cx="19" cy="-34" r="6" fill="#fff"/></g>`;
  const scarf = c => `<path d="M-14,-100 Q0,-92 14,-100 L14,-94 Q0,-86 -14,-94 Z" fill="${c}"/><rect x="6" y="-96" width="7" height="22" rx="3" fill="${c}"/>`;
  function fig(who, x, y, s = 1, flip = false, cls = '') {
    return `<g transform="translate(${x},${y}) scale(${s * (flip ? -1 : 1)},${s})"><g class="${cls}">${person(who)}${who === 'noah' ? scarf('#2f8f5b') + hat(0, -6) : scarf('#e8c36a') + hat(0, 8)}</g></g>`;
  }

  function finale() {
    const flakes = Array.from({ length: 40 }, (_, i) => `<circle class="fl" style="animation-delay:${(i * 0.37) % 6}s;animation-duration:${5 + (i % 5)}s" cx="${(i * 61) % 600}" cy="-10" r="${1.2 + (i % 3)}" fill="#fff"/>`).join('');
    const lights = Array.from({ length: 22 }, (_, i) => { const t = i / 21; const y = 90 + t * 170; const w = 18 + t * 70; const x = 300 + Math.sin(i * 1.9) * w; return `<circle class="bl" style="animation-delay:${(i % 6) * 0.25}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${['#ffd76a', '#ff5a6e', '#7fd4ff', '#a6f08c'][i % 4]}"/>`; }).join('');
    return `<svg viewBox="0 0 600 360" class="fsvg" role="img" aria-label="Noah und Lauri unter dem Weihnachtsbaum">
      ${DEFS}
      <defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1430"/><stop offset="1" stop-color="#26335e"/></linearGradient></defs>
      <rect width="600" height="360" fill="url(#fsky)"/>
      ${Array.from({ length: 36 }, (_, i) => `<circle class="tw" style="animation-delay:${(i % 7) * 0.3}s" cx="${(i * 97) % 600}" cy="${(i * 53) % 150}" r="${0.8 + (i % 3) * 0.5}" fill="#fff"/>`).join('')}
      <circle cx="530" cy="60" r="24" fill="#f4efd0" opacity=".9"/>
      <!-- links Frankfurt -->
      <g fill="#162042">${[[0, 190, 30], [34, 150, 26], [64, 120, 22], [90, 170, 34], [128, 205, 30]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}"/>`).join('')}<path d="M64,120 L75,92 L86,120 Z"/></g>
      ${[[40, 165], [70, 140], [100, 190], [70, 200], [44, 220]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="6" fill="#ffd76b" opacity=".7"/>`).join('')}
      <text x="80" y="330" text-anchor="middle" font-size="12" font-family="Inter" font-weight="700" fill="#cfd8ff">Frankfurt</text>
      <!-- rechts Alicante -->
      <g transform="translate(520,300)"><path d="M0,0 Q6,-60 -4,-120" stroke="#3b2a1e" stroke-width="7" fill="none"/>
        <g fill="#1e6b45"><path d="M-4,-120 Q-40,-130 -62,-104 Q-36,-118 -4,-116Z"/><path d="M-4,-120 Q30,-138 58,-112 Q28,-122 -4,-116Z"/><path d="M-4,-120 Q-20,-150 -50,-150 Q-22,-140 -4,-118Z"/><path d="M-4,-120 Q14,-152 44,-150 Q16,-140 -4,-118Z"/></g></g>
      <text x="520" y="330" text-anchor="middle" font-size="12" font-family="Inter" font-weight="700" fill="#cfd8ff">Alicante</text>
      <!-- Boden -->
      <path d="M0,300 Q150,285 300,296 T600,292 V360 H0 Z" fill="#e9f0ff"/>
      <!-- Baum -->
      <path d="M300,62 L344,130 L326,130 L372,200 L350,200 L398,282 L202,282 L250,200 L228,200 L274,130 L256,130 Z" fill="#1f6b43"/>
      <rect x="288" y="282" width="24" height="20" fill="#6b4226"/>
      ${lights}
      <g class="fstar" transform="translate(300,60)"><path d="M0,-20 L6,-6 L20,-6 L9,3 L13,18 L0,9 L-13,18 L-9,3 L-20,-6 L-6,-6 Z" fill="#ffd76a"/></g>
      <g transform="translate(228,300)"><rect x="-14" y="-18" width="28" height="18" fill="#d8323f"/><rect x="-2" y="-18" width="4" height="18" fill="#e8c36a"/></g>
      <g transform="translate(370,300)"><rect x="-12" y="-22" width="24" height="22" fill="#4a7fd4"/><rect x="-12" y="-13" width="24" height="4" fill="#fff"/></g>
      <!-- Noah & Lauri -->
      <g class="walkL">${fig('noah', 0, 0, 0.78, false, 'sway')}</g>
      <g class="walkR">${fig('lauri', 0, 0, 0.78, true, 'sway2')}</g>
      ${[0, 1, 2].map(i => `<g class="fh" style="animation-delay:${3 + i * 0.9}s"><path transform="translate(300,180) scale(1.2)" d="M0,6 C-10,-4 -14,-12 -7,-16 C-3,-18 0,-15 0,-12 C0,-15 3,-18 7,-16 C14,-12 10,-4 0,6 Z" fill="#ff5a6e"/></g>`).join('')}
      ${flakes}
    </svg>`;
  }

  window.Figures = { person, fig, finale, DEFS };
})();
