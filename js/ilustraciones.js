/* =========================================================
   Ilustraciones SVG de los productos demo.
   Cada función recibe el color elegido y devuelve el SVG,
   así la imagen cambia al tocar las burbujas de color.
   Se reemplazan por fotos reales cuando existan.
   ========================================================= */

const Ilus = (() => {
  // Utilidades de color
  const hexToRgb = h => {
    const n = parseInt(h.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgbToHex = (r, g, b) =>
    "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => {
    const A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  };
  const dark = (c, t = 0.25) => mix(c, "#000000", t);
  const light = (c, t = 0.35) => mix(c, "#ffffff", t);
  const isLight = c => { const [r, g, b] = hexToRgb(c); return (r * 299 + g * 587 + b * 114) / 1000 > 200; };
  const outline = c => (isLight(c) ? "#BDBDB8" : dark(c, 0.3));

  let uid = 0;
  const wrap = (inner, c) => {
    const id = "s" + (++uid);
    return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img">
      <defs><radialGradient id="${id}" cx="50%" cy="45%" r="55%">
        <stop offset="0" stop-color="${light(c, 0.82)}"/><stop offset="1" stop-color="${light(c, 0.93)}"/>
      </radialGradient></defs>
      <circle cx="150" cy="150" r="128" fill="url(#${id})"/>
      <ellipse cx="150" cy="252" rx="88" ry="10" fill="#000" opacity=".08"/>
      ${inner}
    </svg>`;
  };

  const balon = c => {
    const s = outline("#ffffff");
    return wrap(`
      <defs><clipPath id="bc${uid + 1}"><circle cx="150" cy="150" r="92"/></clipPath></defs>
      <circle cx="150" cy="150" r="92" fill="#fff" stroke="${s}" stroke-width="3"/>
      <g clip-path="url(#bc${uid + 1})" fill="${c}" stroke="${dark(c, .25)}" stroke-width="2.5">
        <polygon points="150,112 186,138 172,180 128,180 114,138"/>
        <polygon points="150,40 176,58 166,86 134,86 124,58"/>
        <polygon points="232,118 252,150 238,186 214,170 212,134"/>
        <polygon points="68,118 88,134 86,170 62,186 48,150"/>
        <polygon points="110,232 128,206 172,206 190,232 150,256"/>
      </g>
      <g stroke="${s}" stroke-width="2.5" fill="none" clip-path="url(#bc${uid + 1})">
        <line x1="150" y1="112" x2="150" y2="86"/><line x1="186" y1="138" x2="212" y2="134"/>
        <line x1="172" y1="180" x2="186" y2="208"/><line x1="128" y1="180" x2="114" y2="208"/>
        <line x1="114" y1="138" x2="88" y2="134"/>
      </g>
      <ellipse cx="122" cy="110" rx="26" ry="16" fill="#fff" opacity=".45" transform="rotate(-30 122 110)"/>
    `, c);
  };

  const camion = c => wrap(`
    <rect x="58" y="176" width="190" height="22" rx="8" fill="#5b5b5f"/>
    <path d="M62 120 L170 120 L184 176 L62 176 Z" fill="${c}" stroke="${dark(c)}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M62 120 L50 104 L160 104 L170 120 Z" fill="${light(c, .2)}" stroke="${dark(c)}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="88" y1="132" x2="88" y2="166" stroke="${dark(c, .15)}" stroke-width="4" stroke-linecap="round"/>
    <line x1="116" y1="132" x2="116" y2="166" stroke="${dark(c, .15)}" stroke-width="4" stroke-linecap="round"/>
    <line x1="144" y1="132" x2="148" y2="166" stroke="${dark(c, .15)}" stroke-width="4" stroke-linecap="round"/>
    <path d="M190 128 L226 128 Q240 128 244 142 L250 176 L190 176 Z" fill="${c}" stroke="${dark(c)}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M200 138 L224 138 Q232 138 234 146 L238 160 L200 160 Z" fill="#cfeef3" stroke="${dark(c)}" stroke-width="2.5"/>
    <rect x="240" y="166" width="12" height="8" rx="3" fill="#F4C542"/>
    ${[94, 150, 218].map(x => `
      <circle cx="${x}" cy="200" r="22" fill="#2f2f33"/><circle cx="${x}" cy="200" r="10" fill="#d9d9d6"/>
      <circle cx="${x}" cy="200" r="4" fill="#9a9a96"/>`).join("")}
  `, c);

  const camiseta = c => {
    const o = outline(c);
    return wrap(`
      <path d="M112 62 Q150 84 188 62 L240 88 L222 132 L200 124 L200 238 Q150 246 100 238 L100 124 L78 132 L60 88 Z"
        fill="${c}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M112 62 Q150 98 188 62" fill="none" stroke="${o}" stroke-width="3"/>
      <path d="M118 66 Q150 90 182 66" fill="none" stroke="${dark(c, .12)}" stroke-width="5" opacity=".5"/>
      <path d="M78 132 L100 124 M222 132 L200 124" stroke="${o}" stroke-width="3"/>
      <path d="M100 124 L100 180" stroke="${dark(c, .08)}" stroke-width="6" opacity=".35"/>
      <path d="M128 120 Q150 130 172 120" stroke="#fff" stroke-width="6" opacity=".18" fill="none"/>
    `, c);
  };

  const gorra = c => {
    const o = outline(c);
    return wrap(`
      <path d="M70 176 Q72 92 150 86 Q226 90 230 176 Z" fill="${c}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M150 86 Q130 120 128 176 M150 86 Q172 120 174 176" fill="none" stroke="${dark(c, .2)}" stroke-width="2.5"/>
      <circle cx="150" cy="88" r="7" fill="${dark(c, .15)}"/>
      <path d="M150 176 Q200 172 262 186 Q262 204 236 206 Q190 196 150 196 Z" fill="${dark(c, .12)}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M70 176 Q150 186 230 176 L230 186 Q150 196 70 186 Z" fill="${dark(c, .22)}"/>
      <path d="M96 128 Q120 104 146 100" stroke="#fff" stroke-width="7" opacity=".22" fill="none" stroke-linecap="round"/>
    `, c);
  };

  const plato = (cx, cy, rx, ry, c) => `
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" stroke="#d8d8d4" stroke-width="2"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx - 6}" ry="${ry - 3}" fill="none" stroke="${c}" stroke-width="5"/>
    <ellipse cx="${cx}" cy="${cy + 1}" rx="${rx * .55}" ry="${ry * .5}" fill="#f4f4f1"/>`;

  const vajilla = c => wrap(`
    ${[0, 1, 2, 3].map(i => `<path d="M50 ${200 - i * 9} q100 26 200 0 v6 q-100 26 -200 0z" fill="#fff" stroke="#d8d8d4" stroke-width="1.5"/>
      <path d="M50 ${203 - i * 9} q100 26 200 0" fill="none" stroke="${c}" stroke-width="3"/>`).join("")}
    ${plato(150, 170, 100, 26, c)}
    <path d="M86 132 q22 40 64 40 q42 0 64 -40 z" fill="#fff" stroke="#d8d8d4" stroke-width="2"/>
    <ellipse cx="150" cy="132" rx="64" ry="14" fill="#f4f4f1" stroke="#d8d8d4" stroke-width="2"/>
    <path d="M88 138 q62 22 124 0" fill="none" stroke="${c}" stroke-width="5"/>
    <path d="M196 64 h40 v44 q0 16 -20 16 q-20 0 -20 -16 z" fill="${c}" stroke="${dark(c)}" stroke-width="2.5"/>
    <path d="M236 74 q16 0 16 14 q0 14 -16 14" fill="none" stroke="${dark(c)}" stroke-width="5"/>
    <ellipse cx="216" cy="64" rx="20" ry="5" fill="${light(c, .3)}" stroke="${dark(c)}" stroke-width="2"/>
  `, c);

  const coca = (x, y, s, c) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-50 0 q0 50 50 50 q50 0 50 -50 z" fill="${c}" stroke="${dark(c)}" stroke-width="2.5"/>
      <ellipse cx="0" cy="0" rx="50" ry="12" fill="#fff" stroke="${dark(c)}" stroke-width="2.5"/>
      <ellipse cx="0" cy="2" rx="40" ry="8" fill="#f2f2ee"/>
      <path d="M-34 18 q8 18 24 24" stroke="#fff" stroke-width="5" opacity=".3" fill="none" stroke-linecap="round"/>
      <rect x="-16" y="48" width="32" height="6" rx="3" fill="${dark(c, .2)}"/>
    </g>`;

  const cocas = c => wrap(`
    ${coca(104, 116, .85, c)}${coca(196, 116, .85, c)}
    ${coca(150, 168, 1.05, c)}
  `, c);

  const cobija = c => {
    const d = dark(c, .18), l = light(c, .35);
    return wrap(`
      ${[0, 1, 2].map(i => {
        const y = 188 - i * 40;
        return `<rect x="62" y="${y}" width="176" height="40" rx="14" fill="${i % 2 ? l : c}" stroke="${d}" stroke-width="2.5"/>
          <path d="M70 ${y + 20} h160" stroke="#fff" stroke-width="3" opacity=".35" stroke-dasharray="10 8"/>`;
      }).join("")}
      <path d="M62 108 q-14 20 0 40" fill="none" stroke="${d}" stroke-width="2.5"/>
      <path d="M238 148 q14 20 0 40" fill="none" stroke="${d}" stroke-width="2.5"/>
      <g opacity=".9">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="${84 + i * 20}" y1="228" x2="${84 + i * 20}" y2="240" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`).join("")}</g>
      <rect x="196" y="74" width="34" height="18" rx="4" fill="#fff" stroke="${d}" stroke-width="2"/>
    `, c);
  };

  const sabanas = c => {
    const d = dark(c, .2);
    return wrap(`
      <rect x="56" y="176" width="188" height="44" rx="8" fill="${c}" stroke="${d}" stroke-width="2.5"/>
      <rect x="56" y="196" width="188" height="6" fill="#fff" opacity=".6"/>
      <rect x="68" y="136" width="164" height="42" rx="8" fill="${light(c, .45)}" stroke="${d}" stroke-width="2.5"/>
      <rect x="68" y="154" width="164" height="5" fill="${c}" opacity=".6"/>
      <path d="M86 70 h128 q14 0 14 14 v36 q0 14 -14 14 h-128 q-14 0 -14 -14 v-36 q0 -14 14 -14z" fill="#fff" stroke="${d}" stroke-width="2.5"/>
      <path d="M86 70 h128 q14 0 14 14 v6 h-156 v-6 q0 -14 14 -14z" fill="${c}"/>
      <path d="M100 108 q50 14 100 0" stroke="${light(c, .3)}" stroke-width="3" fill="none"/>
    `, c);
  };

  const termo = c => {
    const d = dark(c, .22);
    return wrap(`
      <rect x="112" y="92" width="76" height="152" rx="22" fill="${c}" stroke="${d}" stroke-width="3"/>
      <rect x="122" y="104" width="12" height="124" rx="6" fill="#fff" opacity=".28"/>
      <rect x="112" y="150" width="76" height="34" fill="${light(c, .55)}"/>
      <rect x="120" y="62" width="60" height="34" rx="8" fill="#ececea" stroke="#bdbdb8" stroke-width="2.5"/>
      <rect x="128" y="46" width="44" height="20" rx="6" fill="${d}"/>
      <path d="M188 112 q22 0 22 22 v34 q0 22 -22 22" fill="none" stroke="${d}" stroke-width="8" stroke-linecap="round"/>
    `, c);
  };

  const canasta = c => {
    const d = dark(c, .22);
    let holes = "";
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) {
      const x = 92 + k * 18 + r * 1.5, y = 144 + r * 22;
      holes += `<rect x="${x - r * 3 + 3}" y="${y}" width="10" height="14" rx="4" fill="${light(c, .78)}"/>`;
    }
    return wrap(`
      <path d="M70 126 L230 126 L212 236 Q150 244 88 236 Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
      ${holes}
      <rect x="62" y="114" width="176" height="18" rx="9" fill="${dark(c, .08)}" stroke="${d}" stroke-width="3"/>
      <rect x="84" y="118" width="26" height="9" rx="4.5" fill="${light(c, .8)}"/>
      <rect x="190" y="118" width="26" height="9" rx="4.5" fill="${light(c, .8)}"/>
    `, c);
  };

  const mapa = { balon, camion, camiseta, gorra, vajilla, cocas, cobija, sabanas, termo, canasta };

  return {
    render(tipo, color) { return (mapa[tipo] || balon)(color); },
    light, dark, mix
  };
})();
