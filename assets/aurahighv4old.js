/*
Aura High - Style, Glam & Campus Life

What's new in this version
- Studio: skin tones, backgrounds, 40+ gem-priced items, Randomize / Reset, live "Style Score"
- Gem shop: spend gems earned in the mini-game to unlock items (progress is saved)
- Glam Catch mini-game: lives, combo multiplier, levels, power-ups, pause, high score,
  mouse + touch + keyboard controls, crisp HiDPI canvas
- Moodboard: saved daily goal, mood picker, to-do list with streak-friendly checkboxes
- Everything persists in localStorage; accessible buttons, keyboard-friendly, mobile-ready
*/

// hostname check - only run from jimothytracker.org domain
if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";
} else {
  initAuraHigh();
}

function initAuraHigh() {
  'use strict';

  /* ---------------------------------------------------------------
     DATA
  --------------------------------------------------------------- */
  const svgWrap = inner => `<svg viewBox="0 0 200 300" width="200" height="300">${inner}</svg>`;

  /* ---------- anime art helpers ---------- */
  const grad = (id, c1, c2) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`;
  const sparkle = (x, y, s = 1, c = '#fff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill="${c}"/>`;
  const star = (x, y, r, fill) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      p.push((x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1));
    }
    return `<polygon points="${p.join(' ')}" fill="${fill}" stroke="#f59e0b" stroke-width=".6" stroke-linejoin="round"/>`;
  };
  const sakura = (x, y, s = 1, c = '#fbcfe8') =>
    `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a =>
      `<ellipse cx="0" cy="-4.6" rx="3.5" ry="5" fill="${c}" stroke="#f472b6" stroke-width=".5" transform="rotate(${a})"/>`).join('')}<circle r="1.9" fill="#fde68a"/></g>`;
  const daisy = (x, y) => `<g transform="translate(${x} ${y})"><circle r="3.4" fill="#fff"/><circle r="1.4" fill="#f59e0b"/></g>`;

  // Hair building blocks (head spans x68-132, y30-108)
  const BANG = 'M65 74 C60 34 80 19 100 19 C120 19 140 34 135 74 L131 58 L126 64 L121 48 L113 60 L107 44 L100 58 L93 44 L87 60 L79 48 L74 64 L69 58 Z';
  const BLUNT = 'M65 74 C60 34 80 19 100 19 C120 19 140 34 135 74 L132 61 Q118 52 100 56 Q82 52 68 61 Z';
  const sideL = len => `M66 60 C59 80 60 ${len - 24} 63 ${len} C71 ${len - 12} 74 92 74 66 Z`;
  const sideR = len => `M134 60 C141 80 140 ${len - 24} 137 ${len} C129 ${len - 12} 126 92 126 66 Z`;
  const AHOGE = '<path d="M99 22 C95 10 103 2 112 8 C105 9 103 15 104 23 Z" fill="@"/>';

  const mkHair = (id, c1, c2, shade, o) => {
    const gb = `url(#${id}b)`, gf = `url(#${id}f)`;
    const sub = (s, g) => (s || '').split('@').join(g).split('%').join(c2);
    return {
      back: grad(id + 'b', c1, c2) + sub(o.back, gb),
      front: grad(id + 'f', c1, c2) + sub(o.pre, gf) +
        `<path d="${sideL(o.len || 100)}" fill="${gf}"/><path d="${sideR(o.len || 100)}" fill="${gf}"/>` +
        `<path d="${o.bang || BANG}" fill="${gf}"/>` +
        `<path d="${o.strands || 'M93 44 L96 30 M107 44 L104 30 M79 48 L86 32 M121 48 L114 32'}" stroke="${shade}" stroke-opacity=".35" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
        `<path d="M76 42 Q100 26 124 42" stroke="#fff" stroke-opacity=".5" stroke-width="5" fill="none" stroke-linecap="round"/>` +
        sub(o.post, gf)
    };
  };

  // Sleeves + cuffs (arms sit at x64-74 / x126-136)
  const slv = (kind, fill, trim) => {
    const long = kind === 'long';
    const L = long ? 'M80 117 C70 116 63 121 62 130 L62 172 L75 172 L78 138 Z' : 'M80 117 C70 116 63 121 62 128 L63 146 L76 146 L79 128 Z';
    const R = long ? 'M120 117 C130 116 137 121 138 130 L138 172 L125 172 L122 138 Z' : 'M120 117 C130 116 137 121 138 128 L137 146 L124 146 L121 128 Z';
    const y = long ? 169 : 146;
    return `<path d="${L}" fill="${fill}"/><path d="${R}" fill="${fill}"/>` +
      (trim ? `<path d="M62 ${y} L76 ${y} M124 ${y} L138 ${y}" stroke="${trim}" stroke-width="3" stroke-linecap="round"/>` : '');
  };
  const PLAID = (id, base, line, dark) => `<defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${base}"/><rect width="4" height="8" fill="${dark}" opacity=".22"/><path d="M0 4 H8 M4 0 V8" stroke="${line}" stroke-width=".9"/></pattern></defs>`;

  /* ---------- the wardrobe ---------- */
  const wardrobeData = {
    hair: [
      { id: 'h0', name: 'No Hair', icon: '🥚', price: 0, back: '', front: '' },
      { id: 'h1', name: 'Pastel Waves', icon: '💇‍♀️', price: 0, ...mkHair('gh1', '#f9a8d4', '#ec4899', '#9d174d', {
        len: 142,
        back: '<path d="M62 58 C50 30 150 30 138 58 C154 100 152 150 144 180 Q138 196 126 190 Q116 202 104 192 Q92 202 80 190 Q66 196 56 180 C48 150 46 100 62 58 Z" fill="@"/>',
        post: AHOGE }) },
      { id: 'h2', name: 'Cute Space Buns', icon: '👩‍🎤', price: 0, ...mkHair('gh2', '#c4b5fd', '#8b5cf6', '#5b21b6', {
        len: 114,
        back: '<path d="M64 58 C56 30 144 30 136 58 C144 84 142 112 134 134 Q100 144 66 134 C58 112 56 84 64 58 Z" fill="@"/>',
        post: '<circle cx="70" cy="26" r="16" fill="%"/><circle cx="130" cy="26" r="16" fill="%"/><path d="M60 22 Q70 12 80 20 M120 20 Q130 12 140 22" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="78" cy="38" rx="10" ry="4" transform="rotate(35 78 38)" fill="#f472b6"/><ellipse cx="122" cy="38" rx="10" ry="4" transform="rotate(-35 122 38)" fill="#f472b6"/>' }) },
      { id: 'h3', name: 'Sleek Bob', icon: '💁‍♀️', price: 0, ...mkHair('gh3', '#64748b', '#1e293b', '#0f172a', {
        len: 116, bang: BLUNT, strands: 'M88 52 L88 32 M112 52 L112 32 M76 54 L80 34 M124 54 L120 34',
        back: '<path d="M62 58 C52 30 148 30 138 58 C146 80 144 110 140 120 Q100 130 60 120 C56 110 54 80 62 58 Z" fill="@"/>' }) },
      { id: 'h4', name: 'Golden Ponytail', icon: '👱‍♀️', price: 60, ...mkHair('gh4', '#fde68a', '#f59e0b', '#b45309', {
        len: 102,
        back: '<path d="M62 58 C52 30 148 30 138 58 C142 70 140 84 136 90 L64 90 C60 84 58 70 62 58 Z" fill="@"/><path d="M126 36 C162 28 180 72 170 122 C166 152 152 172 142 182 C146 152 156 128 152 100 C148 72 138 58 122 48 Z" fill="@"/>',
        post: '<path d="M127 38 L114 30 L114 46 Z M127 38 L140 30 L140 46 Z" fill="#ef4444"/><circle cx="127" cy="38" r="4" fill="#dc2626"/>' }) },
      { id: 'h5', name: 'Mint Twin Tails', icon: '🧚‍♀️', price: 90, ...mkHair('gh5', '#6ee7b7', '#10b981', '#047857', {
        len: 106,
        back: '<path d="M62 58 C52 30 148 30 138 58 C142 70 140 84 136 92 L64 92 C60 84 58 70 62 58 Z" fill="@"/><path d="M62 46 C28 56 22 120 34 178 C42 196 56 184 54 170 C52 134 62 104 74 84 Z" fill="@"/><path d="M138 46 C172 56 178 120 166 178 C158 196 144 184 146 170 C148 134 138 104 126 84 Z" fill="@"/>',
        post: '<g fill="#f472b6"><path d="M62 50 L48 42 L48 58 Z M62 50 L76 42 L76 58 Z"/><path d="M138 50 L124 42 L124 58 Z M138 50 L152 42 L152 58 Z"/></g><circle cx="62" cy="50" r="4" fill="#db2777"/><circle cx="138" cy="50" r="4" fill="#db2777"/>' }) },
      { id: 'h6', name: 'Cherry Curls', icon: '🍒', price: 120, ...mkHair('gh6', '#fb7185', '#be123c', '#881337', {
        len: 118,
        back: '<path d="M62 58 C50 30 150 30 138 58 C154 90 152 124 142 138 L58 138 C48 124 46 90 62 58 Z" fill="@"/><circle cx="54" cy="132" r="13" fill="%"/><circle cx="74" cy="142" r="13" fill="%"/><circle cx="126" cy="142" r="13" fill="%"/><circle cx="146" cy="132" r="13" fill="%"/><circle cx="100" cy="144" r="12" fill="%"/>',
        post: '<circle cx="63" cy="120" r="9" fill="%"/><circle cx="137" cy="120" r="9" fill="%"/><path d="M58 118 Q63 113 67 119 M133 119 Q137 113 142 118" stroke="#fff" stroke-opacity=".4" stroke-width="2" fill="none" stroke-linecap="round"/>' }) },
      { id: 'h7', name: 'Galaxy Long', icon: '🌌', price: 160, ...mkHair('gh7', '#6366f1', '#ec4899', '#3730a3', {
        len: 156,
        back: '<path d="M62 58 C48 30 152 30 138 58 C156 110 154 190 146 238 L138 252 L124 238 L112 254 L100 240 L88 254 L76 238 L62 252 L54 238 C46 190 44 110 62 58 Z" fill="@"/>',
        post: sparkle(80, 40, 1.4) + sparkle(121, 35, 1, '#fde68a') + sparkle(66, 110, 1.2) + sparkle(136, 132, 1.4) + sparkle(68, 160, 1) }) },
      { id: 'h8', name: 'Silver Short', icon: '🐺', price: 100, ...mkHair('gh8', '#f1f5f9', '#94a3b8', '#475569', {
        len: 104,
        back: '<path d="M62 58 C52 30 148 30 138 58 C146 76 146 96 142 108 L132 100 L126 112 L116 102 L100 114 L84 102 L74 112 L68 100 L58 108 C54 96 54 76 62 58 Z" fill="@"/>',
        post: AHOGE })}
    ],
    outfit: [
      { id: 'o0', name: 'Sailor Uniform', icon: '⚓', price: 0, svg:
        '<path d="M80 150 Q100 156 120 150 L134 202 Q100 210 66 202 Z" fill="#1e3a8a"/>' +
        '<path d="M90 154 L84 206 M100 156 L100 208 M110 154 L116 206" stroke="#3b5bb8" stroke-width="1.2" fill="none"/>' +
        '<path d="M80 117 Q100 124 120 117 L118 152 Q100 157 82 152 Z" fill="#f8fafc"/>' +
        slv('short', '#f8fafc', '#1e3a8a') +
        '<path d="M79 117 L99 146 L90 151 L72 128 Z" fill="#1e3a8a"/><path d="M121 117 L101 146 L110 151 L128 128 Z" fill="#1e3a8a"/>' +
        '<path d="M76 125 L92 148 M124 125 L108 148" stroke="#fff" stroke-width="1.4" fill="none"/>' +
        '<path d="M100 146 L88 139 L88 154 Z M100 146 L112 139 L112 154 Z" fill="#ef4444"/><circle cx="100" cy="146" r="3" fill="#b91c1c"/><path d="M98 148 L94 164 L100 160 Z M102 148 L106 164 L100 160 Z" fill="#dc2626"/>' },
      { id: 'o1', name: 'Pop Idol Set', icon: '🎤', price: 0, svg:
        '<path d="M66 190 Q100 204 134 190 L138 200 Q120 212 100 204 Q80 212 62 200 Z" fill="#fff"/>' +
        '<path d="M80 148 Q100 154 120 148 L136 194 Q100 203 64 194 Z" fill="#60a5fa"/>' +
        '<g fill="#fff"><circle cx="80" cy="170" r="1.7"/><circle cx="96" cy="180" r="1.7"/><circle cx="112" cy="170" r="1.7"/><circle cx="124" cy="186" r="1.7"/><circle cx="88" cy="190" r="1.7"/><circle cx="104" cy="160" r="1.7"/></g>' +
        '<path d="M82 118 Q100 126 118 118 L117 146 Q100 151 83 146 Z" fill="#f472b6"/>' +
        slv('short', '#f9a8d4', '#fbbf24') + star(100, 133, 7, '#fde047') +
        '<rect x="81" y="145" width="38" height="5" rx="2" fill="#fbbf24"/>' +
        '<rect x="62" y="166" width="14" height="6" rx="2" fill="#fbbf24"/><rect x="124" y="166" width="14" height="6" rx="2" fill="#fbbf24"/>' },
      { id: 'o2', name: 'Academy Blazer', icon: '🏫', price: 0, svg:
        PLAID('plA', '#7f1d1d', '#fca5a5', '#000') +
        '<path d="M76 156 L124 156 L136 204 L64 204 Z" fill="url(#plA)"/>' +
        '<path d="M92 160 L86 206 M100 160 L100 206 M108 160 L114 206" stroke="#000" stroke-opacity=".25" stroke-width="1"/>' +
        '<path d="M78 117 Q100 122 122 117 L124 162 L76 162 Z" fill="#1e293b"/>' +
        '<path d="M78 117 L92 120 L100 154 L88 146 Z M122 117 L108 120 L100 154 L112 146 Z" fill="#334155"/>' +
        '<path d="M91 119 Q100 125 109 119 L100 154 Z" fill="#f8fafc"/>' +
        '<path d="M97 125 L103 125 L104 148 L100 156 L96 148 Z" fill="#dc2626"/>' +
        slv('long', '#1e293b', '#f8fafc') +
        '<path d="M83 134 L89 134 L89 140 Q86 144 83 140 Z" fill="#fbbf24"/>' },
      { id: 'o3', name: 'Streetwear Hoodie', icon: '🧢', price: 0, svg:
        '<path d="M80 176 L120 176 L124 202 L102 202 L100 190 L98 202 L76 202 Z" fill="#334155"/>' +
        '<path d="M72 117 Q100 124 128 117 L134 178 Q100 186 66 178 Z" fill="#6ee7b7"/>' +
        slv('long', '#6ee7b7', '#34d399') +
        '<path d="M82 156 L118 156 L122 173 L78 173 Z" fill="#34d399" opacity=".65"/>' +
        '<path d="M80 116 Q100 138 120 116 Q114 130 100 132 Q86 130 80 116 Z" fill="#34d399"/>' +
        '<path d="M94 130 L93 152 M106 130 L107 152" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="93" cy="153" r="1.8" fill="#fff"/><circle cx="107" cy="153" r="1.8" fill="#fff"/>' },
      { id: 'o4', name: 'Sunny Sundress', icon: '🌻', price: 80, svg:
        '<path d="M82 148 Q100 154 118 148 L146 214 Q100 224 54 214 Z" fill="#facc15"/>' +
        '<path d="M90 152 L74 216 M100 154 L100 220 M110 152 L126 216" stroke="#eab308" stroke-width="1.2" fill="none"/>' +
        daisy(78, 200) + daisy(120, 196) + daisy(98, 186) + daisy(138, 208) + daisy(62, 208) + daisy(106, 208) +
        '<path d="M54 214 Q100 224 146 214" stroke="#fff" stroke-width="2" fill="none"/>' +
        '<path d="M82 120 Q100 128 118 120 L117 150 Q100 154 83 150 Z" fill="#fde047"/>' +
        '<path d="M84 117 L90 117 L91 126 L83 126 Z M116 117 L110 117 L109 126 L117 126 Z" fill="#fde047"/>' +
        '<path d="M82 146 Q100 152 118 146 L118 152 Q100 158 82 152 Z" fill="#fb923c"/>' +
        '<path d="M118 150 L128 144 L128 158 Z M118 150 L130 160 L124 164 Z" fill="#fb923c"/>' },
      { id: 'o5', name: 'Harajuku Denim', icon: '🧵', price: 110, svg:
        '<path d="M80 150 Q100 156 120 150 L136 196 Q100 204 64 196 Z" fill="#f9a8d4"/>' +
        '<path d="M90 154 L84 198 M100 156 L100 200 M110 154 L116 198" stroke="#f472b6" stroke-width="1.2" fill="none"/>' +
        '<defs><clipPath id="cpT"><path d="M82 118 Q100 126 118 118 L117 152 Q100 156 83 152 Z"/></clipPath></defs>' +
        '<path d="M82 118 Q100 126 118 118 L117 152 Q100 156 83 152 Z" fill="#fff"/>' +
        '<g clip-path="url(#cpT)" fill="#f43f5e"><rect x="80" y="128" width="40" height="4"/><rect x="80" y="136" width="40" height="4"/><rect x="80" y="144" width="40" height="4"/></g>' +
        '<path d="M78 117 Q100 122 122 117 L128 170 L106 172 L103 128 L100 124 L97 128 L94 172 L72 170 Z" fill="#60a5fa"/>' +
        '<path d="M94 172 L97 128 M106 172 L103 128" stroke="#2563eb" stroke-width="1.2"/>' +
        '<rect x="76" y="148" width="12" height="9" rx="1" fill="#3b82f6"/><rect x="112" y="148" width="12" height="9" rx="1" fill="#3b82f6"/>' +
        slv('long', '#60a5fa', '#2563eb') },
      { id: 'o6', name: 'Pastel Cardigan', icon: '🧶', price: 140, svg:
        PLAID('plB', '#e9d5ff', '#a78bfa', '#7c3aed') +
        '<path d="M78 154 L122 154 L136 202 L64 202 Z" fill="url(#plB)"/>' +
        '<path d="M90 158 L84 204 M100 158 L100 204 M110 158 L116 204" stroke="#6d28d9" stroke-opacity=".25" stroke-width="1"/>' +
        '<path d="M83 118 Q100 126 117 118 L116 156 L84 156 Z" fill="#fff"/>' +
        '<path d="M78 117 L91 119 L92 162 L76 162 Z M122 117 L109 119 L108 162 L124 162 Z" fill="#c4b5fd"/>' +
        slv('long', '#c4b5fd', '#a78bfa') +
        '<ellipse cx="91" cy="125" rx="9" ry="5.5" transform="rotate(25 91 125)" fill="#fff" stroke="#ddd6fe"/><ellipse cx="109" cy="125" rx="9" ry="5.5" transform="rotate(-25 109 125)" fill="#fff" stroke="#ddd6fe"/>' +
        '<path d="M100 130 L92 125 L92 135 Z M100 130 L108 125 L108 135 Z" fill="#f472b6"/><circle cx="100" cy="130" r="2.5" fill="#db2777"/>' +
        '<g fill="#f472b6"><circle cx="88" cy="140" r="1.8"/><circle cx="88" cy="152" r="1.8"/><circle cx="112" cy="140" r="1.8"/><circle cx="112" cy="152" r="1.8"/></g>' +
        '<path d="M76 158 L92 158 L92 162 L76 162 Z M108 158 L124 158 L124 162 L108 162 Z" fill="#a78bfa"/>' },
      { id: 'o7', name: 'Magical Girl Dress', icon: '🪄', price: 220, svg:
        grad('gMg', '#fbcfe8', '#c084fc') +
        '<path d="M78 148 Q100 154 122 148 L160 232 Q100 246 40 232 Z" fill="url(#gMg)"/>' +
        '<path d="M92 152 L66 232 M108 152 L134 232 M100 154 L100 240" stroke="#a855f7" stroke-opacity=".3" stroke-width="1.2"/>' +
        '<path d="M44 226 Q56 242 68 234 Q80 246 92 238 Q100 248 108 238 Q120 246 132 234 Q144 242 156 226 L160 232 Q100 246 40 232 Z" fill="#fff"/>' +
        sparkle(70, 205, 1.4) + sparkle(130, 215, 1.2) + sparkle(100, 196, 1) + sparkle(52, 222, 1) +
        '<path d="M82 118 Q100 126 118 118 L117 150 Q100 154 83 150 Z" fill="#f472b6"/>' +
        '<rect x="80" y="147" width="40" height="6" rx="2" fill="#a855f7"/>' +
        '<ellipse cx="72" cy="124" rx="11" ry="9" fill="#fff"/><ellipse cx="128" cy="124" rx="11" ry="9" fill="#fff"/>' +
        '<path d="M63 128 Q72 134 81 128 M119 128 Q128 134 137 128" stroke="#f472b6" stroke-width="2" fill="none"/>' +
        '<rect x="62" y="152" width="14" height="30" rx="6" fill="#fff"/><rect x="124" y="152" width="14" height="30" rx="6" fill="#fff"/>' +
        '<rect x="61" y="149" width="16" height="5" rx="2" fill="#f472b6"/><rect x="123" y="149" width="16" height="5" rx="2" fill="#f472b6"/>' +
        '<path d="M96 140 L90 154 L98 150 Z M104 140 L110 154 L102 150 Z" fill="#7c3aed"/>' +
        '<ellipse cx="91" cy="136" rx="10" ry="6" transform="rotate(-25 91 136)" fill="#a855f7"/><ellipse cx="109" cy="136" rx="10" ry="6" transform="rotate(25 109 136)" fill="#a855f7"/>' +
        '<circle cx="100" cy="137" r="4.5" fill="#fbbf24"/>' + star(100, 137, 3, '#fff') },
      { id: 'o8', name: 'Shrine Maiden', icon: '⛩️', price: 180, svg:
        '<path d="M80 150 Q100 156 120 150 L136 214 Q100 222 64 214 Z" fill="#dc2626"/>' +
        '<path d="M90 154 L82 216 M100 156 L100 220 M110 154 L118 216" stroke="#991b1b" stroke-width="1.4" fill="none"/>' +
        '<path d="M80 117 Q100 124 120 117 L118 152 L82 152 Z" fill="#fff"/>' +
        '<path d="M80 118 C66 118 52 124 48 140 L50 170 L74 166 L76 134 Z" fill="#fff"/><path d="M120 118 C134 118 148 124 152 140 L150 170 L126 166 L124 134 Z" fill="#fff"/>' +
        '<path d="M50 170 L74 166 M150 170 L126 166" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M82 118 L100 148 L118 118" stroke="#e2e8f0" stroke-width="2.4" fill="none"/><path d="M85 118 L100 142 L115 118" stroke="#dc2626" stroke-width="1.2" fill="none"/>' +
        '<rect x="80" y="148" width="40" height="6" rx="2" fill="#fff"/><circle cx="100" cy="151" r="3.2" fill="#fbbf24"/>' }
    ],
    acc: [
      { id: 'a0', name: 'None', icon: '🚫', price: 0, svg: '' },
      { id: 'a1', name: 'Star Clip', icon: '⭐', price: 0, svg:
        '<g transform="rotate(15 124 46)">' + star(124, 46, 9, '#fbbf24') + '<circle cx="122" cy="43" r="1.6" fill="#fff" opacity=".85"/></g>' +
        '<g transform="translate(110 38) scale(.55)">' + star(0, 0, 9, '#fde047') + '</g>' },
      { id: 'a2', name: 'Cat Headphones', icon: '🎧', price: 0, svg:
        '<path d="M60 36 L62 8 L84 26 Z" fill="#f472b6"/><path d="M65 30 L66 16 L76 25 Z" fill="#fecdd3"/>' +
        '<path d="M140 36 L138 8 L116 26 Z" fill="#f472b6"/><path d="M135 30 L134 16 L124 25 Z" fill="#fecdd3"/>' +
        '<path d="M62 74 C54 -2 146 -2 138 74" stroke="#ec4899" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path d="M66 60 C62 16 138 16 134 60" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>' +
        '<ellipse cx="60" cy="76" rx="9" ry="13" fill="#ec4899"/><ellipse cx="60" cy="76" rx="5" ry="8.5" fill="#fb7185"/>' +
        '<ellipse cx="140" cy="76" rx="9" ry="13" fill="#ec4899"/><ellipse cx="140" cy="76" rx="5" ry="8.5" fill="#fb7185"/>' },
      { id: 'a3', name: 'Heart Glasses', icon: '😎', price: 70, svg:
        '<g fill="#fb7185" fill-opacity=".32" stroke="#be123c" stroke-width="1.8" stroke-linejoin="round">' +
        '<path d="M87 81 C76 74 74 66 79 63 C83 61 87 63 87 66 C87 63 91 61 95 63 C100 66 98 74 87 81 Z"/>' +
        '<path transform="translate(26 0)" d="M87 81 C76 74 74 66 79 63 C83 61 87 63 87 66 C87 63 91 61 95 63 C100 66 98 74 87 81 Z"/></g>' +
        '<path d="M97 66 Q100 64 103 66 M77 66 L69 64 M131 66 L123 66 L131 64" stroke="#be123c" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<path d="M80 66 Q82 63 85 64 M106 66 Q108 63 111 64" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>' },
      { id: 'a4', name: 'Heart Choker', icon: '💝', price: 100, svg:
        '<rect x="92" y="112" width="16" height="4" rx="2" fill="#1f2937"/>' +
        '<path d="M100 130 C92 124 92 117 96.5 117 C99 117 100 119 100 119 C100 119 101 117 103.5 117 C108 117 108 124 100 130 Z" fill="#f43f5e" stroke="#be123c" stroke-width=".7"/>' +
        '<circle cx="97.5" cy="120.5" r="1.1" fill="#fff" opacity=".8"/>' },
      { id: 'a5', name: 'Bow Ribbon', icon: '🎀', price: 120, svg:
        '<g transform="translate(120 28)"><ellipse cx="-12" cy="-2" rx="13" ry="9" transform="rotate(-20 -12 -2)" fill="#f472b6"/><ellipse cx="12" cy="-2" rx="13" ry="9" transform="rotate(20 12 -2)" fill="#f472b6"/>' +
        '<path d="M-2 4 L-10 24 L-2 18 Z M2 4 L10 24 L2 18 Z" fill="#ec4899"/><circle r="5" fill="#db2777"/>' +
        '<path d="M-20 -6 Q-12 -10 -6 -4 M6 -4 Q12 -10 20 -6" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/></g>' },
      { id: 'a6', name: 'Flower Crown', icon: '🌸', price: 150, svg:
        '<g fill="#86efac"><ellipse cx="79" cy="45" rx="5" ry="2.2" transform="rotate(-50 79 45)"/><ellipse cx="90" cy="35" rx="5" ry="2.2" transform="rotate(-20 90 35)"/><ellipse cx="102" cy="31" rx="5" ry="2.2"/><ellipse cx="113" cy="35" rx="5" ry="2.2" transform="rotate(20 113 35)"/><ellipse cx="124" cy="45" rx="5" ry="2.2" transform="rotate(50 124 45)"/></g>' +
        sakura(72, 52, 1.15) + sakura(84, 40, 1.2, '#fff') + sakura(96, 33, 1.25) + sakura(108, 33, 1.25, '#fff') + sakura(120, 40, 1.2) + sakura(130, 52, 1.15, '#fff') },
      { id: 'a7', name: 'Fox Ears', icon: '🦊', price: 130, svg:
        '<path d="M66 44 L60 2 L98 29 Z" fill="#fb923c"/><path d="M73 35 L68 16 L87 28 Z" fill="#fff7ed"/><path d="M60 2 L64 12 L55 9 Z" fill="#7c2d12"/>' +
        '<path d="M134 44 L140 2 L102 29 Z" fill="#fb923c"/><path d="M127 35 L132 16 L113 28 Z" fill="#fff7ed"/><path d="M140 2 L136 12 L145 9 Z" fill="#7c2d12"/>' }
    ],
    makeup: [
      { id: 'm1', name: 'Gloss Lip', icon: '💄', price: 0, color: '#f43f5e', blush: 0.0 },
      { id: 'm2', name: 'Soft Coral', icon: '💋', price: 0, color: '#fb923c', blush: 0.35 },
      { id: 'm3', name: 'Berry Plum', icon: '✨', price: 0, color: '#a855f7', blush: 0.25 },
      { id: 'm4', name: 'Rosy Glow', icon: '🌷', price: 50, color: '#fb7185', blush: 0.6 },
      { id: 'm5', name: 'Midnight Wine', icon: '🍷', price: 90, color: '#7f1d1d', blush: 0.3 }
    ],
    eyes: [
      { id: 'e1', name: 'Amethyst', icon: '💜', price: 0, stops: ['#4c1d95', '#8b5cf6', '#f472b6'] },
      { id: 'e2', name: 'Sky Blue', icon: '💙', price: 0, stops: ['#1e3a8a', '#38bdf8', '#a5f3fc'] },
      { id: 'e3', name: 'Emerald', icon: '💚', price: 0, stops: ['#064e3b', '#34d399', '#bef264'] },
      { id: 'e4', name: 'Ruby', icon: '❤️', price: 60, stops: ['#7f1d1d', '#f43f5e', '#fda4af'] },
      { id: 'e5', name: 'Golden', icon: '💛', price: 80, stops: ['#78350f', '#f59e0b', '#fde68a'] },
      { id: 'e6', name: 'Sakura Pink', icon: '🌸', price: 100, stops: ['#9d174d', '#f472b6', '#fbcfe8'] },
      { id: 'e7', name: 'Galaxy', icon: '🌌', price: 140, stops: ['#1e1b4b', '#6366f1', '#22d3ee'] }
    ],
    skin: [
      { id: 's1', name: 'Porcelain', icon: '🤍', price: 0, color: '#fbd5c6', shade: '#f8c3b0' },
      { id: 's2', name: 'Peach', icon: '🍑', price: 0, color: '#f5c4a1', shade: '#eab08a' },
      { id: 's3', name: 'Golden', icon: '🌞', price: 0, color: '#e0ac82', shade: '#cf9770' },
      { id: 's4', name: 'Caramel', icon: '🍯', price: 0, color: '#bd8157', shade: '#a96d46' },
      { id: 's5', name: 'Espresso', icon: '☕', price: 0, color: '#8a5a3c', shade: '#744a30' },
      { id: 's6', name: 'Deep Cocoa', icon: '🍫', price: 0, color: '#5f3b26', shade: '#4d2f1e' }
    ],
    bg: [
      { id: 'b1', name: 'Pink Aura', icon: '🌸', price: 0, css: 'radial-gradient(circle, #fbcfe8 0%, transparent 70%)' },
      { id: 'b2', name: 'Lavender Glow', icon: '💜', price: 0, css: 'radial-gradient(circle, #ddd6fe 0%, transparent 70%)' },
      { id: 'b3', name: 'Sunset', icon: '🌇', price: 60, css: 'radial-gradient(circle, #fdba74 0%, #f9a8d4 45%, transparent 72%)' },
      { id: 'b4', name: 'Mint Fresh', icon: '🍃', price: 60, css: 'radial-gradient(circle, #a7f3d0 0%, transparent 70%)' },
      { id: 'b5', name: 'Starry Night', icon: '🌙', price: 130, css: 'radial-gradient(circle, #818cf8 0%, #4338ca 40%, transparent 72%)' }
    ]
  };

  /* Thumbnails: tiny cropped previews of the real artwork */
  const HEAD_SHAPE = '<path d="M94 100 H106 V122 H94 Z" fill="#f8c3b0"/><path d="M68 66 C68 40 82 30 100 30 C118 30 132 40 132 66 C132 84 124 98 110 106 Q100 110 90 106 C76 98 68 84 68 66 Z" fill="#fbd5c6"/>';
  const BODY_SHAPE = '<path d="M82 118 Q100 126 118 118 L116 154 Q122 174 124 196 Q100 204 76 196 Q78 174 84 154 Z" fill="#fbd5c6"/><rect x="64" y="118" width="10" height="62" rx="5" fill="#fbd5c6"/><rect x="126" y="118" width="10" height="62" rx="5" fill="#fbd5c6"/><rect x="86" y="192" width="11" height="30" rx="5" fill="#fbd5c6"/><rect x="103" y="192" width="11" height="30" rx="5" fill="#fbd5c6"/>';
  function thumbSvg(cat, item) {
    if (cat === 'hair' && item.front) return `<svg viewBox="40 6 120 124">${item.back}${HEAD_SHAPE}${item.front}</svg>`;
    if (cat === 'outfit') return `<svg viewBox="38 106 124 116">${BODY_SHAPE}${item.svg}</svg>`;
    if (cat === 'acc' && item.svg) return `<svg viewBox="44 0 112 134">${HEAD_SHAPE}${item.svg}</svg>`;
    if (cat === 'eyes') return `<svg viewBox="0 0 40 40"><defs><linearGradient id="et_${item.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${item.stops[0]}"/><stop offset=".55" stop-color="${item.stops[1]}"/><stop offset="1" stop-color="${item.stops[2]}"/></linearGradient></defs><ellipse cx="20" cy="20" rx="13" ry="17" fill="#fff" stroke="#e2e8f0"/><ellipse cx="20" cy="21" rx="10" ry="14" fill="url(#et_${item.id})"/><ellipse cx="20" cy="22" rx="4.6" ry="8" fill="#1e1b4b"/><circle cx="16" cy="14" r="4" fill="#fff"/><circle cx="25" cy="28" r="2" fill="#fff"/></svg>`;
    return '';
  }

  const DEFAULTS = {
    gems: 250,
    owned: [],
    style: { hair: 'h1', outfit: 'o1', acc: 'a0', makeup: 'm1', eyes: 'e1', skin: 's1', bg: 'b1' },
    highScore: 0,
    goal: '',
    mood: '',
    tasks: [
      { text: 'Finish math homework', done: false },
      { text: 'Pick tomorrow\'s outfit', done: false }
    ]
  };

  /* ---------------------------------------------------------------
     STATE + STORAGE
  --------------------------------------------------------------- */
  const STORAGE_KEY = 'aurahigh.v2';
  let state = loadState();

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          ...structuredCloneSafe(DEFAULTS),
          ...raw,
          style: { ...DEFAULTS.style, ...(raw.style || {}) }
        };
      }
    } catch (e) { /* storage unavailable or corrupt: fall back */ }
    return structuredCloneSafe(DEFAULTS);
  }
  function structuredCloneSafe(o) { return JSON.parse(JSON.stringify(o)); }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  const $ = id => document.getElementById(id);
  const findItem = (cat, id) => (wardrobeData[cat] || []).find(i => i.id === id);
  const isOwned = item => item.price === 0 || state.owned.includes(item.id);

  /* ---------------------------------------------------------------
     SOUND: everything is synthesized with the Web Audio API
     (no audio files needed). Music uses the Japanese "yo" pentatonic
     scale (D E G A B) for that anime-opening feel.
  --------------------------------------------------------------- */
  const Sound = (() => {
    let ac = null, master = null, sfxGain = null, musicGain = null, noiseBuf = null;
    const pref = { sfx: true, music: true };
    try { Object.assign(pref, JSON.parse(localStorage.getItem('aurahigh.audio') || '{}')); } catch (e) { /* ignore */ }
    const savePref = () => { try { localStorage.setItem('aurahigh.audio', JSON.stringify(pref)); } catch (e) { /* ignore */ } };

    const midi = m => 440 * Math.pow(2, (m - 69) / 12);

    function ensure() {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ac = new C();
        master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
        sfxGain = ac.createGain(); sfxGain.gain.value = pref.sfx ? 1 : 0; sfxGain.connect(master);
        musicGain = ac.createGain(); musicGain.gain.value = pref.music ? 0.2 : 0; musicGain.connect(master);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }

    function tone(f, t0, dur, type = 'sine', vol = 0.3, dest = sfxGain, slideTo = null) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(dest);
      o.start(t0); o.stop(t0 + dur + 0.05);
    }

    function noise(t0, dur, vol, dest = sfxGain, hp = 800) {
      const s = ac.createBufferSource(); s.buffer = noiseBuf;
      const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
      const g = ac.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(dest);
      s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
    }

    // "Kira~" sparkle: quick rising pentatonic twinkle
    function kira(t, n = 4, base = 84, vol = 0.16) {
      const deg = [0, 2, 5, 7, 9, 12, 14];
      for (let i = 0; i < n; i++) {
        tone(midi(base + deg[i % deg.length] + (i >= 5 ? 12 : 0)), t + i * 0.055, 0.35, 'sine', vol);
        tone(midi(base + 12 + deg[i % deg.length]), t + i * 0.055, 0.2, 'triangle', vol * 0.4);
      }
    }

    const FX = {
      click()   { const t = ac.currentTime; tone(740, t, 0.07, 'triangle', 0.22, sfxGain, 520); },
      kira()    { kira(ac.currentTime, 4); },
      unlock()  {
        const t = ac.currentTime;
        [72, 76, 79, 84].forEach((m, i) => tone(midi(m), t + i * 0.09, 0.28, 'triangle', 0.28));
        kira(t + 0.38, 6, 88, 0.14);
      },
      error()   { const t = ac.currentTime; tone(220, t, 0.14, 'square', 0.16, sfxGain, 140); tone(165, t + 0.12, 0.2, 'square', 0.16, sfxGain, 100); },
      dice()    { const t = ac.currentTime; for (let i = 0; i < 5; i++) noise(t + i * 0.05, 0.04, 0.25, sfxGain, 1500 + i * 400); kira(t + 0.3, 3, 88, 0.14); },
      shutter() { const t = ac.currentTime; noise(t, 0.05, 0.35, sfxGain, 2500); noise(t + 0.09, 0.07, 0.3, sfxGain, 1200); kira(t + 0.15, 3, 91, 0.12); },
      gem(combo = 0) {
        const t = ac.currentTime;
        const steps = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24];
        const s = steps[Math.min(steps.length - 1, combo)];
        tone(midi(79 + s), t, 0.22, 'sine', 0.3);
        tone(midi(91 + s), t, 0.14, 'triangle', 0.12);
      },
      crown() {
        const t = ac.currentTime;
        [79, 83, 86, 91, 95].forEach((m, i) => tone(midi(m), t + i * 0.05, 0.3, 'triangle', 0.26));
        kira(t + 0.2, 5, 91, 0.12);
      },
      heart() { const t = ac.currentTime; tone(midi(76), t, 0.14, 'sine', 0.3); tone(midi(83), t + 0.12, 0.3, 'sine', 0.3); },
      slow()  { const t = ac.currentTime; tone(900, t, 0.5, 'sine', 0.25, sfxGain, 180); },
      double(){ const t = ac.currentTime; tone(400, t, 0.35, 'sawtooth', 0.09, sfxGain, 1600); kira(t + 0.25, 5, 86, 0.14); },
      miss()  { const t = ac.currentTime; tone(520, t, 0.16, 'sine', 0.12, sfxGain, 260); },
      hit()   { const t = ac.currentTime; noise(t, 0.2, 0.4, sfxGain, 400); tone(200, t, 0.28, 'sawtooth', 0.28, sfxGain, 55); },
      combo() { const t = ac.currentTime; [72, 76, 79, 84, 88].forEach((m, i) => tone(midi(m), t + i * 0.06, 0.2, 'square', 0.1)); kira(t + 0.3, 6, 90, 0.14); },
      levelup() { const t = ac.currentTime; [74, 77, 81, 86, 89, 93].forEach((m, i) => tone(midi(m), t + i * 0.08, 0.3, 'triangle', 0.26)); kira(t + 0.5, 6, 93, 0.12); },
      start() { const t = ac.currentTime; [69, 74, 81].forEach((m, i) => tone(midi(m), t + i * 0.12, 0.2, 'square', 0.12)); tone(midi(86), t + 0.38, 0.4, 'triangle', 0.28); },
      win()   { const t = ac.currentTime; [72, 76, 79, 84, 79, 84, 88, 91].forEach((m, i) => tone(midi(m), t + i * 0.11, 0.28, 'triangle', 0.26)); kira(t + 0.9, 7, 91, 0.14); },
      over()  { const t = ac.currentTime; [76, 72, 69, 64].forEach((m, i) => tone(midi(m), t + i * 0.18, 0.4, 'triangle', 0.26)); }
    };

    /* ---- Background music: yo-scale looping groove ---- */
    const SCALE = [0, 2, 5, 7, 9];
    const ROOTS = [0, 5, 7, 5];
    const scaleNote = i => SCALE[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
    let timer = null, step = 0, nextTime = 0, leadIdx = 6, bpm = 96;

    function stepDur() { return 60 / bpm / 4; }

    function scheduleStep(t, s) {
      const d = stepDur();
      const beat = s % 16;
      const bar = Math.floor(s / 16) % 4;
      const root = 50 + ROOTS[bar];
      if (beat % 4 === 0) tone(midi(root), t, d * 3.6, 'triangle', 0.5, musicGain);
      if (beat % 8 === 4) tone(midi(root + 7), t, d * 3, 'sine', 0.25, musicGain);
      if (beat % 2 === 0) noise(t, 0.035, beat % 4 === 0 ? 0.1 : 0.06, musicGain, 7000);
      // sparkly arpeggio
      if (beat % 2 === 1) {
        tone(midi(root + 24 + [0, 7, 12, 7][(beat >> 1) % 4]), t, d * 1.5, 'sine', 0.14, musicGain);
      }
      // lead melody wandering the pentatonic scale
      if ((beat % 2 === 0 && Math.random() < 0.6) || beat === 15) {
        leadIdx += [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)];
        leadIdx = Math.max(4, Math.min(12, leadIdx));
        tone(midi(62 + scaleNote(leadIdx)), t, d * (Math.random() < 0.3 ? 3.2 : 1.8), 'triangle', 0.36, musicGain);
      }
    }

    function tick() {
      if (!ac) return;
      while (nextTime < ac.currentTime + 0.25) {
        scheduleStep(nextTime, step++);
        nextTime += stepDur();
      }
    }
    function startMusic() {
      if (!ensure() || timer || !pref.music) return;
      nextTime = ac.currentTime + 0.08;
      timer = setInterval(tick, 60);
    }
    function stopMusic() { clearInterval(timer); timer = null; }

    return {
      pref,
      unlock() { if (ensure() && pref.music) startMusic(); },
      play(name, arg) {
        if (!pref.sfx || !ensure() || !FX[name]) return;
        try { FX[name](arg); } catch (e) { /* ignore audio errors */ }
      },
      setMode(mode) { bpm = mode === 'game' ? 132 : 96; },
      toggleSfx() {
        pref.sfx = !pref.sfx; savePref();
        if (ac) sfxGain.gain.value = pref.sfx ? 1 : 0;
        if (pref.sfx) FX.kira && ensure() && FX.kira();
        return pref.sfx;
      },
      toggleMusic() {
        pref.music = !pref.music; savePref();
        if (pref.music) { ensure(); if (musicGain) musicGain.gain.value = 0.2; startMusic(); }
        else { if (musicGain) musicGain.gain.value = 0; stopMusic(); }
        return pref.music;
      },
      suspend() { if (ac && ac.state === 'running') ac.suspend(); },
      resume() { if (ac && ac.state === 'suspended') ac.resume(); }
    };
  })();

  /* ---------------------------------------------------------------
     DIALOGUE: visual-novel style commentary from Mio
  --------------------------------------------------------------- */
  const DIALOGUE = {
    welcome: ['Konnichiwa~! Welcome to Aura High! Let\'s make you shine ✨', 'Ohayo! Ready for a brand new look? 🌸'],
    hair:    ['Kawaii~! That hairstyle is so you! 💕', 'Sugoi! You look like a manga heroine!', 'Hair flip! Kira~ ✨'],
    outfit:  ['Waaa, that outfit is totemo suteki! 😍', 'Fashion check: perfect! 10 out of 10!', 'School idol energy! ⭐'],
    acc:     ['The little details make the look! 🎀', 'Ooh, so sparkly! Kirakira~ ✨'],
    makeup:  ['Pretty lips! Mwah~ 💋', 'That color brings out your glow! 🌷'],
    eyes:    ['Those eyes sparkle like stars! ✨', 'Kyaa~ so dreamy! Kirakira eyes! 💫'],
    skin:    ['You\'re glowing! Natural beauty~ ✨', 'Looking radiant! 🌞'],
    bg:      ['A dramatic backdrop! Very anime opening~ 🎬', 'Ahh, the mood! Perfect scene! 🌙'],
    random:  ['Gacha time! What will we get?! 🎲', 'Surprise look! Let\'s gooo~!'],
    reset:   ['A fresh start! Ganbatte! 🌱'],
    unlock:  ['Yatta! New item unlocked! 💎✨', 'Shopping day! You have great taste! 🛍️'],
    poor:    ['Ehh? Not enough gems... play Glam Catch! 🎮', 'Gomen ne~ you need more gems! 💎'],
    save:    ['Say cheese! Pose! 📸 Kira~☆'],
    studio:  ['Back in the studio! Let\'s style~ 💄'],
    planner: ['Time to plan the day! Ganbarou! 📌'],
    minigame:['Catch the gems! Ganbatte! 🎮'],
    best:    ['NEW HIGH SCORE?! Sugoiiii! 🏆'],
    over:    ['Otsukare~! Good effort! Let\'s spend those gems! 💖']
  };
  const FACES = { hair: '💖', outfit: '😍', acc: '🤩', makeup: '😘', eyes: '🥹', skin: '😊', bg: '🎬', random: '🎲', reset: '🌱', unlock: '🎉', poor: '🥺', save: '📸', studio: '🌸', planner: '📌', minigame: '🎮', best: '🏆', over: '💖', welcome: '🌸' };

  const Dialogue = {
    timer: null,
    say(key) {
      const el = $('dialogueText');
      if (!el) return;
      const pool = DIALOGUE[key];
      const text = pool ? pool[Math.floor(Math.random() * pool.length)] : String(key);
      const face = $('dialogueFace');
      if (face) face.textContent = FACES[key] || '🌸';
      clearInterval(this.timer);
      el.textContent = '';
      let i = 0;
      const chars = Array.from(text);
      this.timer = setInterval(() => {
        el.textContent += chars[i++];
        if (i % 3 === 0) Sound.play('click');
        if (i >= chars.length) clearInterval(this.timer);
      }, 26);
    }
  };

  function sparkleBurst(n = 10) {
    const host = $('avatarDisplay');
    if (!host) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.textContent = ['✦', '✨', '★', '💖'][Math.floor(Math.random() * 4)];
      const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 90;
      s.style.setProperty('--dx', Math.cos(a) * r + 'px');
      s.style.setProperty('--dy', Math.sin(a) * r + 'px');
      host.appendChild(s);
      setTimeout(() => s.remove(), 950);
    }
  }

  function initPetals() {
    const host = $('petals');
    if (!host) return;
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.style.setProperty('--l', Math.random() * 100 + 'vw');
      p.style.setProperty('--s', (8 + Math.random() * 10) + 'px');
      p.style.setProperty('--d', (9 + Math.random() * 9) + 's');
      p.style.setProperty('--delay', (-Math.random() * 14) + 's');
      p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      host.appendChild(p);
    }
  }

  /* ---------------------------------------------------------------
     TOASTS
  --------------------------------------------------------------- */
  function toast(msg) {
    const host = $('toastHost');
    if (!host) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2700);
  }

  function setGems(n) {
    state.gems = Math.max(0, Math.floor(n));
    $('gemCount').textContent = state.gems;
    const badge = document.querySelector('.currency-badge');
    badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');
    saveState();
  }

  /* ---------------------------------------------------------------
     NAVIGATION
  --------------------------------------------------------------- */
  let activeTab = 'studio';
  function switchTab(tabId) {
    if (activeTab === 'minigame' && tabId !== 'minigame') pauseGame(true);
    activeTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const on = btn.dataset.tab === tabId;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on);
    });
    document.querySelectorAll('.view-pane').forEach(p => p.classList.toggle('active', p.id === `${tabId}-view`));
    $('wardrobePanel').classList.toggle('hidden-panel', tabId !== 'studio');
    document.querySelector('main').classList.toggle('single', tabId !== 'studio');
    if (tabId === 'minigame') { setupCanvas(); drawIdle(); }
    Sound.play('click');
    Sound.setMode(tabId === 'minigame' ? 'game' : 'chill');
    Dialogue.say(tabId);
  }

  /* ---------------------------------------------------------------
     STUDIO
  --------------------------------------------------------------- */
  let activeCategory = 'hair';

  function filterCategory(cat) {
    activeCategory = cat;
    Sound.play('click');
    document.querySelectorAll('.cat-chip').forEach(c => c.classList.toggle('active', c.dataset.cat === cat));
    renderOptions();
  }

  function renderOptions() {
    const grid = $('optionsGrid');
    grid.innerHTML = '';
    (wardrobeData[activeCategory] || []).forEach(item => {
      const owned = isOwned(item);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'item-card' +
        (state.style[activeCategory] === item.id ? ' selected' : '') +
        (owned ? '' : ' locked');
      card.setAttribute('aria-label', owned ? item.name : `${item.name}, locked, ${item.price} gems`);

      const prev = document.createElement('div');
      prev.className = 'item-preview';
      if (item.color && activeCategory === 'skin') prev.style.background = item.color;
      const thumb = thumbSvg(activeCategory, item);
      if (thumb) { prev.classList.add('thumb'); prev.innerHTML = thumb; }
      else prev.textContent = item.icon;

      const name = document.createElement('div');
      name.className = 'item-name';
      name.textContent = item.name;

      const tag = document.createElement('div');
      tag.className = 'price-tag ' + (owned ? 'owned' : '');
      tag.textContent = owned ? (state.style[activeCategory] === item.id ? 'Wearing' : 'Owned') : `💎 ${item.price}`;

      card.append(prev, name, tag);
      card.addEventListener('click', () => selectItem(activeCategory, item));
      grid.appendChild(card);
    });
  }

  function selectItem(category, item) {
    let justUnlocked = false;
    if (!isOwned(item)) {
      if (state.gems < item.price) {
        toast(`Need ${item.price - state.gems} more gems — play Glam Catch! 🎮`);
        Sound.play('error');
        Dialogue.say('poor');
        return;
      }
      setGems(state.gems - item.price);
      state.owned.push(item.id);
      toast(`Unlocked ${item.name}! ✨`);
      justUnlocked = true;
      Sound.play('unlock');
      Dialogue.say('unlock');
    }
    state.style[category] = item.id;
    saveState();
    applyStyle(category);
    renderOptions();
    updateStyleScore();
    if (!justUnlocked) { Sound.play('kira'); Dialogue.say(category); }
    sparkleBurst(justUnlocked ? 16 : 9);
  }

  function applyStyle(category) {
    const item = findItem(category, state.style[category]);
    if (!item) return;
    switch (category) {
      case 'makeup':
        $('avatar-lips').setAttribute('fill', item.color);
        $('blush-l').setAttribute('opacity', item.blush);
        $('blush-r').setAttribute('opacity', item.blush);
        break;
      case 'skin':
        document.querySelectorAll('[data-skin="main"]').forEach(el => el.setAttribute('fill', item.color));
        document.querySelectorAll('[data-skin="shade"]').forEach(el => el.setAttribute('fill', item.shade));
        break;
      case 'bg':
        $('bg-orb').style.background = item.css;
        break;
      case 'eyes':
        ['irisTop', 'irisMid', 'irisBot'].forEach((id, i) => $(id).setAttribute('stop-color', item.stops[i]));
        break;
      case 'hair':
        $('layer-hairback').innerHTML = item.back ? svgWrap(item.back) : '';
        $('layer-hair').innerHTML = item.front ? svgWrap(item.front) : '';
        break;
      default:
        $(`layer-${category}`).innerHTML = item.svg ? svgWrap(item.svg) : '';
    }
  }
  function applyAllStyles() { Object.keys(state.style).forEach(applyStyle); }

  function updateStyleScore() {
    // Fun "vibe" score: more premium pieces and complete looks score higher
    let score = 40;
    ['hair', 'outfit', 'acc', 'makeup', 'bg'].forEach(c => {
      const it = findItem(c, state.style[c]);
      if (!it) return;
      score += it.price > 0 ? 10 + Math.min(10, Math.round(it.price / 20)) : 4;
    });
    score = Math.min(100, score);
    $('styleScore').textContent = score;
    $('styleBar').style.width = score + '%';
    $('styleLabel').textContent =
      score >= 90 ? 'Icon status 👑' :
      score >= 75 ? 'Main character ✨' :
      score >= 60 ? 'Certified cute 💖' : 'Getting there 🌱';
  }

  function randomize() {
    ['hair', 'outfit', 'acc', 'makeup', 'eyes', 'bg'].forEach(c => {
      const ownedItems = wardrobeData[c].filter(isOwned);
      state.style[c] = ownedItems[Math.floor(Math.random() * ownedItems.length)].id;
    });
    saveState(); applyAllStyles(); renderOptions(); updateStyleScore();
    toast('New look! 🎲');
    Sound.play('dice');
    Dialogue.say('random');
    sparkleBurst(14);
  }

  function resetLook() {
    state.style = { ...DEFAULTS.style };
    Sound.play('click');
    Dialogue.say('reset');
    saveState(); applyAllStyles(); renderOptions(); updateStyleScore();
  }

  function downloadLook() {
    const svg = $('avatarSvgBase').cloneNode(true);
    const grab = id => { const inner = $(id).querySelector('svg'); return inner ? inner.innerHTML : ''; };
    const layers = ['layer-outfit', 'layer-hair', 'layer-acc'].map(grab).join('');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.innerHTML = `<rect width="200" height="300" fill="#fdf2f8"/>` + grab('layer-hairback') + svg.innerHTML + layers;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 600; c.height = 900;
      c.getContext('2d').drawImage(img, 0, 0, 600, 900);
      c.toBlob(b => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'my-aura-high-look.png';
        a.click();
        URL.revokeObjectURL(url);
      });
    };
    img.src = url;
    toast('Saving your look 📸');
    Sound.play('shutter');
    Dialogue.say('save');
  }

  /* ---------------------------------------------------------------
     MOOD BOARD / PLANNER
  --------------------------------------------------------------- */
  function initPlanner() {
    const goal = $('goalInput');
    goal.value = state.goal;
    goal.addEventListener('input', () => { state.goal = goal.value; saveState(); });

    document.querySelectorAll('.mood-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mood === state.mood);
      b.addEventListener('click', () => {
        state.mood = state.mood === b.dataset.mood ? '' : b.dataset.mood;
        document.querySelectorAll('.mood-btn').forEach(x => x.classList.toggle('active', x.dataset.mood === state.mood));
        saveState();
      });
    });

    $('taskForm').addEventListener('submit', e => {
      e.preventDefault();
      const input = $('taskInput');
      const text = input.value.trim();
      if (!text) return;
      state.tasks.push({ text: text.slice(0, 80), done: false });
      Sound.play('kira');
      input.value = '';
      saveState(); renderTasks();
    });
    renderTasks();
  }

  function renderTasks() {
    const list = $('taskList');
    list.innerHTML = '';
    state.tasks.forEach((t, i) => {
      const li = document.createElement('li');
      li.className = t.done ? 'done' : '';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = t.done; cb.id = 'task' + i;
      cb.addEventListener('change', () => {
        t.done = cb.checked;
        if (t.done) { setGems(state.gems + 10); toast('+10 💎 task done!'); Sound.play('crown'); }
        saveState(); renderTasks();
      });
      const label = document.createElement('label');
      label.htmlFor = cb.id; label.textContent = t.text;
      const del = document.createElement('button');
      del.type = 'button'; del.className = 'task-del'; del.setAttribute('aria-label', 'Delete task'); del.textContent = '✕';
      del.addEventListener('click', () => { state.tasks.splice(i, 1); saveState(); renderTasks(); });
      li.append(cb, label, del);
      list.appendChild(li);
    });
    const done = state.tasks.filter(t => t.done).length;
    $('taskProgress').textContent = state.tasks.length ? `${done}/${state.tasks.length} done` : 'Add your first task';
  }

  /* ---------------------------------------------------------------
     MINI-GAME: GLAM CATCH
  --------------------------------------------------------------- */
  const canvas = $('gameCanvas');
  const ctx = canvas.getContext('2d');
  let W = 600, H = 440, dpr = 1;

  const G = {
    playing: false, paused: false, raf: 0, last: 0,
    score: 0, lives: 3, combo: 0, level: 1, gemsEarned: 0,
    items: [], particles: [], popups: [], spawnTimer: 0,
    slowUntil: 0, doubleUntil: 0, time: 0,
    player: { x: 0, y: 0, w: 76, h: 20, vx: 0, targetX: null },
    keys: { left: false, right: false }
  };

  const ITEM_TYPES = [
    { emoji: '💎', kind: 'gem',    weight: 52, score: 10, gems: 3 },
    { emoji: '👑', kind: 'crown',  weight: 8,  score: 40, gems: 12 },
    { emoji: '💖', kind: 'heart',  weight: 4,  score: 5,  gems: 0 },
    { emoji: '⏳', kind: 'slow',   weight: 5,  score: 5,  gems: 0 },
    { emoji: '✨', kind: 'double', weight: 5,  score: 5,  gems: 0 },
    { emoji: '📚', kind: 'bad',    weight: 22, score: 0,  gems: 0 },
    { emoji: '📝', kind: 'bad',    weight: 10, score: 0,  gems: 0 }
  ];
  const totalWeight = ITEM_TYPES.reduce((s, t) => s + t.weight, 0);
  function pickType() {
    let r = Math.random() * totalWeight;
    for (const t of ITEM_TYPES) { if ((r -= t.weight) <= 0) return t; }
    return ITEM_TYPES[0];
  }

  function setupCanvas() {
    const wrap = canvas.parentElement;
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    G.player.y = H - 46;
    G.player.x = Math.min(Math.max(G.player.x || W / 2 - G.player.w / 2, 0), W - G.player.w);
  }

  function movePlayerTo(clientX) {
    const rect = canvas.getBoundingClientRect();
    G.player.targetX = clientX - rect.left - G.player.w / 2;
  }

  function bindGameInput() {
    canvas.addEventListener('pointermove', e => movePlayerTo(e.clientX));
    canvas.addEventListener('pointerdown', e => { movePlayerTo(e.clientX); canvas.setPointerCapture?.(e.pointerId); });
    window.addEventListener('keydown', e => {
      if (activeTab !== 'minigame') return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { G.keys.left = true; G.player.targetX = null; e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { G.keys.right = true; G.player.targetX = null; e.preventDefault(); }
      if (e.key === 'p' || e.key === 'Escape') { G.playing && (G.paused ? resumeGame() : pauseGame()); }
    });
    window.addEventListener('keyup', e => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') G.keys.left = false;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') G.keys.right = false;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(true); });
    window.addEventListener('resize', () => { if (activeTab === 'minigame') { setupCanvas(); if (!G.playing) drawIdle(); } });
  }

  function showOverlay(title, body, btnLabel, handler, showResume) {
    const o = $('gameOverlay');
    $('overlayTitle').textContent = title;
    $('overlayBody').textContent = body;
    const btn = $('overlayBtn');
    btn.textContent = btnLabel;
    btn.onclick = handler;
    o.style.display = 'flex';
    btn.focus();
  }

  function startGame() {
    setupCanvas();
    Object.assign(G, {
      playing: true, paused: false, score: 0, lives: 3, combo: 0, level: 1, gemsEarned: 0,
      items: [], particles: [], popups: [], spawnTimer: 0, slowUntil: 0, doubleUntil: 0, time: 0,
      banner: null, lastLevel: 1, comboTier: 0
    });
    G.player.x = W / 2 - G.player.w / 2;
    $('gameOverlay').style.display = 'none';
    Sound.play('start');
    Sound.setMode('game');
    updateHud();
    G.last = performance.now();
    cancelAnimationFrame(G.raf);
    G.raf = requestAnimationFrame(loop);
  }

  function pauseGame(silent) {
    if (!G.playing || G.paused) return;
    G.paused = true;
    cancelAnimationFrame(G.raf);
    if (!silent || activeTab === 'minigame') {
      showOverlay('Paused ⏸', 'Take a breath. Your gems are safe.', 'Resume', resumeGame);
    }
  }
  function resumeGame() {
    if (!G.playing || !G.paused) return;
    G.paused = false;
    $('gameOverlay').style.display = 'none';
    G.last = performance.now();
    G.raf = requestAnimationFrame(loop);
  }

  function endGame() {
    G.playing = false;
    cancelAnimationFrame(G.raf);
    const isBest = G.score > state.highScore;
    if (isBest) state.highScore = G.score;
    saveState();
    updateHud();
    Sound.play(isBest ? 'win' : 'over');
    Sound.setMode('chill');
    Dialogue.say(isBest ? 'best' : 'over');
    showOverlay(
      isBest ? 'New High Score! 🏆' : 'Class Dismissed 🔔',
      `Score ${G.score}  •  Level ${G.level}  •  +${G.gemsEarned} 💎 earned`,
      'Play Again', startGame
    );
  }

  function updateHud() {
    $('gameScore').textContent = G.score;
    $('gameBest').textContent = state.highScore;
    $('gameLives').textContent = '❤️'.repeat(Math.max(0, G.lives)) + '🖤'.repeat(Math.max(0, 3 - G.lives));
    $('gameLevel').textContent = G.level;
    const combo = $('gameCombo');
    combo.textContent = G.combo >= 3 ? `🔥 x${comboMult()}` : '';
    const buffs = [];
    if (G.time < G.slowUntil) buffs.push('⏳ Slow-mo');
    if (G.time < G.doubleUntil) buffs.push('✨ 2x');
    $('gameBuffs').textContent = buffs.join('  ');
  }

  function comboMult() { return 1 + Math.min(4, Math.floor(G.combo / 5)); }

  function burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 120;
      G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.6 + Math.random() * 0.4, age: 0, color });
    }
  }
  function popup(x, y, text, color) { G.popups.push({ x, y, text, color, age: 0 }); }

  function loop(now) {
    if (!G.playing || G.paused) return;
    const dt = Math.min(0.05, (now - G.last) / 1000);
    G.last = now;
    G.time += dt;
    update(dt);
    draw();
    if (G.playing) G.raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    const p = G.player;

    // Player movement: keyboard accelerates, pointer eases toward target
    if (G.keys.left || G.keys.right) {
      p.x += ((G.keys.right ? 1 : 0) - (G.keys.left ? 1 : 0)) * 520 * dt;
    } else if (p.targetX !== null) {
      p.x += (p.targetX - p.x) * Math.min(1, dt * 18);
    }
    p.x = Math.min(Math.max(p.x, 0), W - p.w);

    // Difficulty scales with level
    G.level = 1 + Math.floor(G.score / 200);
    if (G.level > G.lastLevel) {
      G.lastLevel = G.level;
      Sound.play('levelup');
      G.banner = { text: 'LEVEL UP!  レベルアップ!', age: 0 };
    }
    const slow = G.time < G.slowUntil ? 0.5 : 1;
    const spawnRate = Math.min(1.5, 0.75 + G.level * 0.08);
    G.spawnTimer -= dt;
    if (G.spawnTimer <= 0) {
      G.spawnTimer = (0.55 + Math.random() * 0.45) / spawnRate;
      const t = pickType();
      G.items.push({
        t, x: 20 + Math.random() * (W - 40), y: -30,
        vy: (110 + Math.random() * 70 + G.level * 14) , wob: Math.random() * 6, size: 28
      });
    }

    for (let i = G.items.length - 1; i >= 0; i--) {
      const it = G.items[i];
      it.y += it.vy * slow * dt;
      it.wob += dt * 3;
      const ix = it.x + Math.sin(it.wob) * 6;

      // Collision (AABB with a little forgiveness)
      const hitX = ix + 12 > p.x && ix - 12 < p.x + p.w;
      const hitY = it.y + 8 > p.y && it.y - 18 < p.y + p.h;
      if (hitX && hitY) {
        collect(it, ix);
        G.items.splice(i, 1);
        continue;
      }
      if (it.y > H + 40) {
        // Missing a good item breaks the combo (but costs no life)
        if (it.t.kind === 'gem' || it.t.kind === 'crown') {
          if (G.combo >= 3) Sound.play('miss');
          if (G.combo > 0) G.combo = 0;
        }
        G.items.splice(i, 1);
      }
    }

    for (let i = G.particles.length - 1; i >= 0; i--) {
      const q = G.particles[i];
      q.age += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt;
      if (q.age > q.life) G.particles.splice(i, 1);
    }
    for (let i = G.popups.length - 1; i >= 0; i--) {
      G.popups[i].age += dt;
      if (G.popups[i].age > 0.9) G.popups.splice(i, 1);
    }
    if (G.banner) {
      G.banner.age += dt;
      if (G.banner.age > 1.5) G.banner = null;
    }
    updateHud();
  }

  function collect(it, ix) {
    const k = it.t.kind;
    const x = ix, y = it.y;
    if (k === 'bad') {
      G.lives -= 1; G.combo = 0;
      G.score = Math.max(0, G.score - 15);
      burst(x, y, '#64748b', 8);
      popup(x, y - 10, 'あっ! -15', '#ef4444');
      Sound.play('hit');
      canvas.parentElement.classList.remove('shake'); void canvas.parentElement.offsetWidth;
      canvas.parentElement.classList.add('shake');
      if (G.lives <= 0) { updateHud(); endGame(); }
      return;
    }
    if (k === 'heart') {
      G.lives = Math.min(3, G.lives + 1);
      popup(x, y - 10, '+❤️', '#f43f5e'); burst(x, y, '#f43f5e', 10);
      Sound.play('heart');
    } else if (k === 'slow') {
      G.slowUntil = G.time + 6; popup(x, y - 10, 'ゆっくり~', '#0ea5e9'); burst(x, y, '#0ea5e9', 10);
      Sound.play('slow');
    } else if (k === 'double') {
      G.doubleUntil = G.time + 8; popup(x, y - 10, 'ダブル!', '#f59e0b'); burst(x, y, '#f59e0b', 12);
      Sound.play('double');
    } else {
      G.combo += 1;
    }
    const mult = comboMult() * (G.time < G.doubleUntil ? 2 : 1);
    const gained = it.t.score * mult;
    G.score += gained;
    if (it.t.gems) {
      const g = it.t.gems;
      G.gemsEarned += g;
      setGems(state.gems + g);
    }
    if (k === 'gem' || k === 'crown') {
      popup(x, y - 10, `+${gained}`, k === 'crown' ? '#f59e0b' : '#ec4899');
      burst(x, y, k === 'crown' ? '#fbbf24' : '#f472b6', k === 'crown' ? 16 : 8);
      if (k === 'crown') {
        Sound.play('crown');
        popup(x, y - 34, 'すごい!', '#f59e0b');
      } else {
        Sound.play('gem', G.combo - 1);
        if (G.combo % 7 === 0) popup(x, y - 34, 'キラッ!', '#ec4899');
      }
      // Combo milestone every 5 catches
      const tier = Math.floor(G.combo / 5);
      if (tier > G.comboTier) {
        G.banner = { text: `${G.combo} COMBO!  やったー!`, age: 0 };
        Sound.play('combo');
      }
      G.comboTier = tier;
    }
  }

  function drawBackdrop() {
    ctx.clearRect(0, 0, W, H);
    const t = G.time || 0;

    // Anime speed lines during a combo streak
    if (G.playing && G.combo >= 5) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + t * 0.3;
        const r1 = Math.max(W, H) * (0.35 + 0.1 * Math.sin(t * 9 + i));
        const r2 = Math.max(W, H) * 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Drifting sakura petals
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 97) + t * (18 + (i % 4) * 6)) % (W + 40) - 20;
      const sy = ((i * 61) + t * (28 + (i % 3) * 10)) % (H + 40) - 20;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 1.2 + i);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(249,168,212,0.85)';
      ctx.beginPath(); ctx.ellipse(1, 0, 5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Twinkling stars
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) {
      const sx = (i * 83 + 30) % W, sy = (i * 47 + 20) % (H * 0.6);
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i * 1.7);
      ctx.fillRect(sx - 1, sy - 4, 2, 8);
      ctx.fillRect(sx - 4, sy - 1, 8, 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawPlayer() {
    const p = G.player;
    const g = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
    g.addColorStop(0, '#ec4899'); g.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 12); ctx.fill();
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🛍️', p.x + p.w / 2, p.y + 4);
  }

  function draw() {
    drawBackdrop();
    ctx.textAlign = 'center';
    ctx.font = '28px sans-serif';
    G.items.forEach(it => {
      const ix = it.x + Math.sin(it.wob) * 6;
      if (it.t.kind === 'crown' || it.t.kind === 'heart' || it.t.kind === 'double' || it.t.kind === 'slow') {
        ctx.save(); ctx.shadowColor = 'rgba(251,191,36,0.9)'; ctx.shadowBlur = 14;
        ctx.fillText(it.t.emoji, ix, it.y); ctx.restore();
      } else {
        ctx.fillText(it.t.emoji, ix, it.y);
      }
    });
    drawPlayer();
    G.particles.forEach(q => {
      ctx.globalAlpha = Math.max(0, 1 - q.age / q.life);
      ctx.fillStyle = q.color;
      ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    G.popups.forEach(pp => {
      ctx.globalAlpha = Math.max(0, 1 - pp.age / 0.9);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y - pp.age * 40);
    });
    ctx.globalAlpha = 1;

    // Big manga-style banner (combo / level up)
    if (G.banner) {
      const b = G.banner;
      const k = Math.min(1, b.age / 0.2);
      ctx.save();
      ctx.globalAlpha = b.age > 1.1 ? Math.max(0, 1 - (b.age - 1.1) / 0.4) : 1;
      ctx.translate(W / 2, H * 0.32);
      ctx.rotate(-0.06);
      ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
      ctx.font = '900 32px "Zen Maru Gothic", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#fff';
      ctx.strokeText(b.text, 0, 0);
      ctx.fillStyle = '#ec4899';
      ctx.fillText(b.text, 0, 0);
      ctx.restore();
    }
  }

  function drawIdle() {
    G.time = G.time || 0;
    drawBackdrop();
    drawPlayer();
  }

  /* ---------------------------------------------------------------
     INIT / EVENT WIRING
  --------------------------------------------------------------- */
  document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  document.querySelectorAll('.cat-chip').forEach(c => c.addEventListener('click', () => filterCategory(c.dataset.cat)));
  $('btnRandom').addEventListener('click', randomize);
  $('btnReset').addEventListener('click', resetLook);
  $('btnSave').addEventListener('click', downloadLook);

  // Sound toggles
  const syncSoundButtons = () => {
    $('btnSfx').setAttribute('aria-pressed', Sound.pref.sfx);
    $('btnMusic').setAttribute('aria-pressed', Sound.pref.music);
  };
  $('btnSfx').addEventListener('click', () => { Sound.toggleSfx(); syncSoundButtons(); });
  $('btnMusic').addEventListener('click', () => { Sound.toggleMusic(); syncSoundButtons(); });
  syncSoundButtons();

  // Browsers only allow audio after a user gesture, so start on first interaction
  const unlockAudio = () => Sound.unlock();
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlockAudio, { passive: true }));
  document.addEventListener('visibilitychange', () => { document.hidden ? Sound.suspend() : Sound.resume(); });

  // Click sound on mini buttons / mood buttons
  document.querySelectorAll('.mini-btn, .mood-btn').forEach(b => b.addEventListener('click', () => Sound.play('click')));
  initPetals();
  setTimeout(() => Dialogue.say('welcome'), 500);

  bindGameInput();
  initPlanner();
  $('gemCount').textContent = state.gems;
  $('gameBest').textContent = state.highScore;
  applyAllStyles();
  renderOptions();
  updateStyleScore();
  showOverlay('Glam Catch', 'Catch 💎 and 👑, dodge homework 📚. Move with mouse, touch, or ← → keys. P to pause.', 'Start Rush', startGame);
}
