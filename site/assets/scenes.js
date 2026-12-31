/* MNC Studios: isometric illustrations. Each <canvas data-scene="name"> is drawn by SCENES[name].
   Units are "blocks"; view = [left, top, right, bottom] of the drawing in projected units. */
(() => {
  // Spanish for the words drawn in the pictures (pages in /es/). Anything not listed stays as written.
  const ES = {
    'unpatched server': 'servidor sin parches', patched: 'actualizado', 'shared password': 'contraseña compartida', changed: 'cambiada',
    'old admin account': 'antigua cuenta de administrador', removed: 'eliminada', 'exposed API key': 'clave de API expuesta', revoked: 'revocada',
    'open storage': 'almacenamiento abierto', locked: 'protegido', 'Fix it': 'Corregirlo', 'Find the next one': 'Buscar el siguiente',
    'who are you?': '¿quién es usted?', risk: 'riesgo', roadmap: 'hoja de ruta', board: 'dirección', 'secure by design': 'seguro desde el diseño', 'day one': 'primer día',
    'reply sent': 'respuesta enviada', hour: 'hora', Governance: 'Gobernanza', 'Governance & Leadership': 'Gobernanza y liderazgo', 'Professional Services': 'Servicios profesionales',
    'Staff Augmentation': 'Refuerzo de equipos', 'Digital Marketing': 'Marketing digital', Europe: 'Europa', 'South America': 'Sudamérica'
  };
  const tr = s => (document.documentElement.lang === 'es' && ES[s]) || s;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAVY = '#0C1C3C', AQUA = '#49E0E4', BLUE = '#2371B5', CORAL = '#FF5B3E', WHITE = '#FFFFFF';
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = v => 1 - Math.pow(1 - clamp(v), 3), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixes = new Map(), mix = (a, b, f) => { const k = a + b + Math.round(clamp(f) * 200); let v = mixes.get(k); if (!v) { if (mixes.size > 4000) mixes.clear(); mixes.set(k, v = blend(a, b, f)); } return v; };
  const blend = (a, b, f) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(f)).toString(16).padStart(2, '0')).join(''); };
  const pr = (x, y, z) => [(x - y) * .866, (x + y) * .5 - z];
  const faces = c => [mix(c, WHITE, .28), c, mix(c, NAVY, .3)];   // top, left, right

  let g, K = 1, OX = 0, OY = 0, CW = 0;                                    // current context, pixels per unit, origin
  const path = pts => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); };
  const poly = (pts, fill, stroke, lw = 1.5) => {
    path(pts.map(p => pr(...p))); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); g.strokeStyle = fill; g.lineWidth = .7 / K; g.stroke(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw / K; g.stroke(); }
  };
  const line = (pts, stroke, lw = 1.5, dash) => { path(pts.map(p => pr(...p))); g.strokeStyle = stroke; g.lineWidth = lw / K; g.setLineDash((dash || []).map(d => d / K)); g.stroke(); g.setLineDash([]); };
  const box = (x, y, z, w, d, h, c) => {
    const [t, l, r] = Array.isArray(c) ? c : faces(c), X = x + w, Y = y + d, Z = z + h;
    poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], l);
    poly([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], r);
    poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], t);
  };
  const wire = (x, y, z, w, d, h, c, lw = 1.2, dash) => {
    const X = x + w, Y = y + d, Z = z + h;
    line([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], [x, y, Z]], c, lw, dash);
    line([[x, Y, Z], [x, Y, z], [X, Y, z], [X, y, z], [X, y, Z]], c, lw, dash); line([[X, Y, z], [X, Y, Z]], c, lw, dash);
  };
  const hull = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = Q => { const s = []; for (const p of Q) { while (s.length > 1 && cr(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } s.pop(); return s; };
    return half(P).concat(half(P.reverse())); };
  // long flat shadow cast to the right along the floor
  const shadow = (x, y, w, d, h, c, z = 0) => { const s = h * .95, t = -h * .45, b = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
    path(hull([...b, ...b.map(p => [p[0] + s, p[1] + t])].map(p => pr(p[0], p[1], z)))); g.fillStyle = c; g.fill(); };
  const dot = (x, y, z, r, c) => { const [a, b] = pr(x, y, z); g.beginPath(); g.arc(a, b, r, 0, TAU); g.fillStyle = c; g.fill(); };
  const oval = (x, y, z, r, c, stroke, lw = 1.5) => { const [a, b] = pr(x, y, z); g.beginPath(); g.ellipse(a, b, r, r * .577, 0, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw / K; g.stroke(); } };
  /* People. person(x, y, z, look, pose): look = one of CREW or your own {top, legs, skin, hair, hs, kit, ...}; about 2.5 blocks tall at s = 1.
     pose: s size, f 1 faces right / -1 left, back seen from behind, walk phase, t time (breathing, blinking, waving), arms = name in ARMS or [from, to, share]. */
  const ARMS = { idle: [.14, .3, -.14, -.05], wave: [2.35, 2.95, -.14, -.05], cheer: [2.35, 2.8, -2.35, -2.8], hold: [.2, -1.25, -.2, 1.25], point: [1.45, 1.6, -.6, 1], hips: [.75, -.85, -.75, .85], think: [.35, -2.5, -.25, 1.45], show: [.9, 2.2, -.14, -.05], carry: [.55, 1.35, .1, 1.3], fly: [2, 2.3, -2, -2.3] };
  const person = (x, y, z, L, o = {}) => {
    const { s = 1, f = 1, back = false, t = 0, walk = null, sit = false, spin = 0, floor = true } = o, [a, b] = pr(x, y, z), id = L.id || 0;
    const top = L.top, legs = L.legs || NAVY, skin = L.skin, hair = L.hair, dk = (c, n = .2) => mix(c, NAVY, n), breathe = Math.sin(t * 1.8 + id * 1.3) * .012;
    let A = o.arms || 'idle'; A = Array.isArray(A) ? ARMS[A[0]].map((v, i) => v + (ARMS[A[1]][i] - v) * clamp(A[2])) : ARMS[A].slice();
    const waving = o.arms === 'wave' || o.arms === 'cheer'; if (waving) { const w = Math.sin(t * 8 + id) * .28; A[1] += w; A[3] -= w; }
    if (walk !== null && !o.arms) { const w = Math.sin(walk) * .6; A = [w, w + .35, -w, -w + .35]; }
    g.save(); g.translate(a, b); if (floor) { g.beginPath(); g.ellipse(.04 * s, 0, .46 * s, .23 * s, 0, 0, TAU); g.fillStyle = 'rgba(12,28,60,.2)'; g.fill(); }
    g.scale(s, s); if (spin) { g.translate(0, -1.2); g.rotate(spin); g.translate(0, 1.2); } g.lineCap = g.lineJoin = 'round';
    const X = v => v * f, limb = (P, c, w) => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), p[1])); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
    const blob = (px, py, rx, ry, c, r = 0) => { g.beginPath(); g.ellipse(X(px), py, rx, ry, r * f, 0, TAU); g.fillStyle = c; g.fill(); };
    const shape = (P, c) => { g.beginPath(); P.forEach((p, i) => p.length === 2 ? g[i ? 'lineTo' : 'moveTo'](X(p[0]), p[1]) : g.quadraticCurveTo(X(p[0]), p[1], X(p[2]), p[3])); g.closePath(); g.fillStyle = c; g.fill(); };
    const right = (draw, c) => { g.save(); draw(); g.clip(); g.fillStyle = c; g.fillRect(.03, -3, 1, 4); g.restore(); };   // the side away from the light, always on the right
    // legs
    const shoe = L.shoe || (legs === NAVY ? '#5B6B8C' : NAVY), hipY = sit ? -.12 : -1.08, bob = walk === null ? 0 : -Math.abs(Math.cos(walk)) * .05;
    if (sit) for (const k of [-1, 1]) { const c = k < 0 ? dk(legs, .25) : legs, sw = Math.sin(t * 1.6 + k) * .05; limb([[k * .12, -.12], [k * .12 + .34, .06], [k * .12 + .36 + sw, .6]], c, .22); blob(k * .12 + .42 + sw, .68, .15, .08, shoe); }
    else for (const k of [-1, 1]) { const w = walk === null ? 0 : Math.sin(walk + (k > 0 ? 0 : Math.PI)), lift = walk === null ? 0 : Math.max(0, Math.cos(walk + (k > 0 ? 0 : Math.PI))) * .16, fx = k * .13 + w * .3, c = k < 0 ? dk(legs, .25) : legs;
      limb([[k * .12, hipY + bob], [(k * .12 + fx) / 2 + (walk === null ? .01 : .07), -.55 - lift * .6], [fx, -.12 - lift]], c, .225); blob(fx + (back ? .02 : .06), -.045 - lift, .15, .085, shoe); }
    g.translate(0, bob + breathe); if (sit) g.translate(0, .96);
    // arms
    const sleeve = L.sleeve || top, arm = (sx, u, v, c, w) => { const e = [sx + Math.sin(u) * .38, -1.72 + Math.cos(u) * .38], h = [e[0] + Math.sin(v) * .36, e[1] + Math.cos(v) * .36]; blob(h[0], h[1], .088, .088, w ? dk(skin, .12) : skin); if (L.short) { limb([e, h], w ? dk(skin, .12) : skin, .135); limb([[sx, -1.72], e], L.short, .19); limb([[sx + (e[0] - sx) * .86, -1.72 + (e[1] + 1.72) * .86], e], c, .2); } else limb([[sx, -1.72], e, [e[0] + (h[0] - e[0]) * .8, e[1] + (h[1] - e[1]) * .8]], c, .18); return h; };
    const held = Math.abs(A[3]) > .9 && Math.abs(A[3]) < 2; let hb, ha;
    if (!back && L.kit === 'pack') shape([[-.4, -1.75], [-.2, -1.85], [-.2, -1.1], [-.42, -1.1]], dk(CORAL, .15));
    if (back && (held || L.kit === 'laptop' || L.kit === 'tablet')) hb = arm(-.28, A[2], A[3], dk(sleeve, .16), 1);
    if (!held || back) hb = arm(-.28, A[2], A[3], dk(sleeve, .16), 1);
    // body
    const hem = L.coat ? -.72 : L.skirt ? -.62 : -1, wide = L.coat ? .33 : L.skirt ? .4 : .27;
    if (L.skirt && !sit) shape([[-.24, -1.2], [.24, -1.2], [wide, hem], [0, hem + .1, -wide, hem]], legs);
    const torso = () => { const hh = L.skirt ? -1.1 : hem, ww = L.skirt ? .26 : wide; g.beginPath(); g.moveTo(-.16, -1.9); g.quadraticCurveTo(-.36, -1.88, -.36, -1.68); g.quadraticCurveTo(-.29, -1.35, -ww, hh); g.quadraticCurveTo(0, hh + .1, ww, hh); g.quadraticCurveTo(.29, -1.35, .36, -1.68); g.quadraticCurveTo(.36, -1.88, .16, -1.9); g.closePath(); };
    torso(); g.fillStyle = top; g.fill();
    if (L.stripes) { g.save(); torso(); g.clip(); g.fillStyle = L.stripes; for (const v of [-.41, -.205, 0, .205, .41]) g.fillRect(v - .052, -2, .104, 1.2); g.restore(); }   // vertical stripes
    limb([[0, -1.8], [0, -2.02]], dk(skin, .14), .17);
    if (!back) {
      if (L.style === 'suit' || L.coat) { shape([[-.13, -1.91], [.13, -1.91], [.02, -1.38]], L.shirt || WHITE); if (L.tie) shape([[-.035, -1.84], [.045, -1.84], [.055, -1.55], [.01, -1.46], [-.03, -1.55]], L.tie); g.strokeStyle = dk(top, .4); g.lineWidth = .03; g.beginPath(); g.moveTo(X(.02), -1.38); g.lineTo(X(.02), hem + .04); g.stroke(); }
      else if (L.style === 'vest') { shape([[-.12, -1.91], [.12, -1.91], [.05, -1.08], [-.05, -1.08]], L.shirt || WHITE); }
      else if (L.style === 'hoodie') { g.beginPath(); g.ellipse(0, -1.86, .19, .1, 0, 0, TAU); g.fillStyle = dk(top, .25); g.fill(); shape([[-.15, -1.3], [.15, -1.3], [.2, -1.1], [-.2, -1.1]], dk(top, .14)); }
      else { g.beginPath(); g.ellipse(0, -1.9, .12, .07, 0, 0, Math.PI); g.fillStyle = dk(skin, .14); g.fill(); }
    }
    if (L.style === 'vest') { g.fillStyle = 'rgba(255,255,255,.85)'; g.save(); torso(); g.clip(); g.fillRect(-.4, -1.42, .8, .09); g.restore(); }
    right(torso, 'rgba(12,28,60,.17)');
    if (!back && L.kit === 'badge') { g.strokeStyle = AQUA; g.lineWidth = .03; g.beginPath(); g.moveTo(-.11, -1.88); g.lineTo(0, -1.5); g.lineTo(.11, -1.88); g.stroke(); g.fillStyle = WHITE; g.fillRect(-.075, -1.5, .15, .19); g.fillStyle = BLUE; g.fillRect(-.045, -1.46, .09, .06); }
    if (back && L.kit === 'pack') { g.fillStyle = CORAL; g.beginPath(); g.roundRect(-.23, -1.82, .46, .66, .1); g.fill(); g.fillStyle = dk(CORAL, .2); g.beginPath(); g.roundRect(-.16, -1.45, .32, .22, .05); g.fill(); }
    // head
    const hy = -2.2, face = () => { g.beginPath(); g.ellipse(X(.01), hy, .215, .245, 0, 0, TAU); }, hs = L.hs, mask = hs === 'mask', scarf = hs === 'scarf', shell = c => { g.beginPath(); g.ellipse(0, hy - .02, .265, .29, 0, 0, TAU); g.fillStyle = c; g.fill(); };
    if (hs === 'long') { g.beginPath(); g.roundRect(-.27, hy - .2, .54, .62, .16); g.fillStyle = hair; g.fill(); }
    if (hs === 'bob') { g.beginPath(); g.roundRect(-.275, hy - .22, .55, .43, .15); g.fillStyle = hair; g.fill(); }
    if (hs === 'curly') for (const [p, q, r] of [[-.2, -.12, .15], [.2, -.12, .15], [-.11, -.27, .16], [.11, -.27, .16], [0, -.18, .22], [-.25, .04, .1], [.25, .04, .1]]) blob(p, hy + q, r, r, hair);
    if (hs === 'tail') { const w = walk === null ? 0 : Math.sin(walk * 2) * .05; shape([[-.12, hy - .16], [-.44, hy - .16, -.4 + w, hy + .28], [-.24, hy + .1, -.12, hy + .02]], hair); }
    if (hs === 'bun') blob(-.04, hy - .33, .125, .115, hair);
    if (scarf) { shell(hair); shape([[-.24, hy + .08], [.24, hy + .08], [.27, -1.8], [0, -1.68, -.27, -1.8]], hair); }
    if (!back) {
      if (scarf) { g.beginPath(); g.ellipse(X(.045), hy + .03, .165, .195, 0, 0, TAU); g.fillStyle = skin; g.fill(); }
      else { blob(-.2, hy + .03, .05, .065, dk(skin, .12)); face(); g.fillStyle = skin; g.fill(); }
      if (L.beard) { g.save(); face(); g.clip(); g.fillStyle = hair; g.beginPath(); g.ellipse(X(.03), hy + .25, .24, .19, 0, 0, TAU); g.fill(); g.restore(); }
      right(face, 'rgba(12,28,60,.1)');
      const cap = () => { g.save(); face(); g.clip(); g.fillStyle = hair; g.beginPath(); g.moveTo(X(-.3), hy - .3); g.lineTo(X(.3), hy - .3); g.lineTo(X(.26), hy - .12); g.quadraticCurveTo(X(.05), hy - .1, X(-.1), hy - .16); g.quadraticCurveTo(X(-.13), hy + .02, X(-.3), hy + .04); g.closePath(); g.fill(); g.restore(); };
      if (!['bald', 'mask', 'scarf'].includes(hs)) { cap(); if (hs === 'short') shape([[-.225, hy - .02], [-.27, hy - .3, .0, hy - .3], [.25, hy - .3, .225, hy - .08], [.12, hy - .18, -.08, hy - .16], [-.16, hy - .1, -.16, hy + .02]], hair); if (hs === 'tail' || hs === 'bun' || hs === 'bob' || hs === 'long') shape([[-.225, hy + .02], [-.26, hy - .29, .01, hy - .29], [.26, hy - .29, .235, hy + .02], [.2, hy - .13, .04, hy - .17], [-.12, hy - .13, -.225, hy + .02]], hair); }
      if (mask) { g.save(); face(); g.clip(); g.fillStyle = NAVY; g.fillRect(-.3, hy - .075, .6, .15); g.restore(); }
      const shut = (t + id * 1.7) % 4.3 < .12, ink = mask ? WHITE : NAVY; for (const e of [-.025, .125]) shut ? limb([[e - .02, hy], [e + .02, hy]], ink, .02) : blob(e, hy, .024, .03, ink);
      if (L.glasses) { g.strokeStyle = NAVY; g.lineWidth = .025; for (const e of [-.03, .13]) { g.beginPath(); g.arc(X(e), hy, .062, 0, TAU); g.stroke(); } }
      if (!mask) { g.beginPath(); g.arc(X(.055), hy + .085, .05, .15 * Math.PI, .85 * Math.PI); g.strokeStyle = L.beard ? WHITE : dk(skin, .5); g.lineWidth = .024; g.stroke(); }
    } else if (!scarf) { face(); g.fillStyle = hs === 'bald' ? skin : hair; g.fill(); if (hs === 'short') { g.save(); face(); g.clip(); g.fillStyle = skin; g.fillRect(-.3, hy + .13, .6, .2); g.restore(); } right(face, 'rgba(12,28,60,.14)'); if (hs === 'tail') shape([[-.07, hy - .1], [.07, hy - .1], [.1, hy + .3, 0, hy + .42], [-.1, hy + .3, -.07, hy - .1]], dk(hair, .3)); }
    if (L.hat) { const hc = L.hat; g.beginPath(); g.ellipse(0, hy - .1, .265, .25, 0, Math.PI, TAU); g.fillStyle = hc; g.fill(); g.beginPath(); g.ellipse(X(.05), hy - .1, .32, .06, 0, 0, TAU); g.fillStyle = dk(hc, .12); g.fill(); g.strokeStyle = mix(hc, WHITE, .5); g.lineWidth = .04; g.beginPath(); g.moveTo(X(.03), hy - .34); g.lineTo(X(.05), hy - .17); g.stroke(); }
    if (mask) { g.save(); g.beginPath(); g.rect(-.4, hy - .5, .8, .44); g.clip(); g.beginPath(); g.ellipse(0, hy - .02, .245, .285, 0, 0, TAU); g.fillStyle = '#7A2417'; g.fill(); g.restore(); limb([[-.215, hy - .09], [.215, hy - .09]], '#9C3322', .075); }
    if (L.headset) { g.strokeStyle = NAVY; g.lineWidth = .045; g.beginPath(); g.arc(0, hy, .27, Math.PI * 1.02, TAU * .99); g.stroke(); blob(-.24, hy + .03, .055, .085, AQUA); limb([[-.22, hy + .1], [-.08, hy + .17], [.02, hy + .16]], NAVY, .025); }
    // front arm and what it holds
    if (!back && held) hb = arm(-.28, A[2], A[3], dk(sleeve, .1), 1);
    ha = arm(.28, A[0], A[1], dk(sleeve, .06), 0);
    const kit = o.kit || L.kit, para = (cx, cy, w, h, k, c) => shape([[cx - w, cy - h - k], [cx + w, cy - h + k], [cx + w, cy + h + k], [cx - w, cy + h - k]], c);
    if (!back && held && kit === 'laptop') { para(.02, -1.34, .25, .17, .02, '#2B3A5C'); para(.02, -1.34, .2, .12, .02, '#9BB4D0'); blob(.02, -1.34, .045, .045, WHITE); shape([[-.24, -1.17], [.28, -1.13], [.24, -1.07], [-.28, -1.11]], '#C6D4E3'); }
    if (!back && held && (kit === 'tablet' || kit === 'plan')) { const c = kit === 'plan' ? WHITE : NAVY; para(.03, -1.36, kit === 'plan' ? .27 : .16, .2, .02, c); kit === 'plan' ? [-.1, 0, .1].forEach((v, i) => limb([[-.17, -1.36 + v], [i === 1 ? .1 : .2, -1.35 + v]], BLUE, .03)) : para(.03, -1.36, .125, .155, .02, AQUA); }
    if (kit === 'case') { g.fillStyle = '#8A4B2A'; g.beginPath(); g.roundRect(X(ha[0]) - .2, ha[1] + .06, .4, .28, .04); g.fill(); g.fillStyle = 'rgba(12,28,60,.25)'; g.fillRect(X(ha[0]), ha[1] + .06, .2, .28); g.strokeStyle = '#5E3019'; g.lineWidth = .035; g.strokeRect(X(ha[0]) - .06, ha[1], .12, .07); }
    if (kit === 'card') { g.fillStyle = WHITE; g.beginPath(); g.roundRect(X(ha[0]) - .13, ha[1] - .28, .26, .2, .03); g.fill(); g.fillStyle = AQUA; g.fillRect(X(ha[0]) - .09, ha[1] - .24, .08, .12); g.fillStyle = BLUE; g.fillRect(X(ha[0]) + .02, ha[1] - .22, .08, .03); g.fillRect(X(ha[0]) + .02, ha[1] - .16, .08, .03); }
    if (kit === 'lens') { limb([[ha[0], ha[1]], [ha[0] + .12, ha[1] - .16]], NAVY, .06); g.beginPath(); g.arc(X(ha[0] + .24), ha[1] - .32, .17, 0, TAU); g.fillStyle = 'rgba(139,232,236,.55)'; g.fill(); g.strokeStyle = NAVY; g.lineWidth = .05; g.stroke(); }
    if (kit === 'horn') { shape([[ha[0] - .06, ha[1] - .08], [ha[0] + .42, ha[1] - .34], [ha[0] + .42, ha[1] + .16], [ha[0] - .06, ha[1] + .04]], AQUA); shape([[ha[0] + .36, ha[1] - .31], [ha[0] + .44, ha[1] - .35], [ha[0] + .44, ha[1] + .17], [ha[0] + .36, ha[1] + .13]], CORAL); }
    g.restore();
  };
  const INKS = ['#1C1A2B', '#4A2C1D', '#7B4A22', '#C98A3B', '#8E95A8', '#B4482A'], SKIN = ['#F6D3B8', '#E8B48E', '#C98B5F', '#9A6240', '#6B4029'];
  const CREW = [
    { top: NAVY, style: 'suit', tie: CORAL, legs: '#22365F', skin: SKIN[1], hair: INKS[1], hs: 'short', kit: 'badge' },
    { top: '#7C68D6', style: 'hoodie', legs: NAVY, skin: SKIN[3], hair: INKS[0], hs: 'curly', headset: 1 },
    { top: WHITE, legs: BLUE, skin: SKIN[0], hair: INKS[5], hs: 'bob', kit: 'laptop', glasses: 1 },
    { top: BLUE, legs: '#17396F', skin: SKIN[2], hair: INKS[0], hs: 'short', beard: 1, kit: 'tablet' },
    { top: '#FFC845', legs: '#17396F', skin: SKIN[1], hair: INKS[0], hs: 'long', kit: 'badge' },
    { top: '#17396F', style: 'suit', legs: '#17396F', skirt: 1, skin: SKIN[4], hair: INKS[0], hs: 'bun', kit: 'tablet' },
    { top: '#5C9FE0', style: 'hoodie', legs: NAVY, skin: SKIN[0], hair: INKS[4], hs: 'short', glasses: 1, beard: 1 },
    { top: '#2F8FC6', legs: NAVY, coat: 1, skin: SKIN[2], hair: '#CDEFF3', hs: 'scarf', kit: 'laptop' },
    { top: '#F2EEFF', legs: '#7C68D6', skin: SKIN[4], hair: INKS[0], hs: 'bald', beard: 1, kit: 'badge' },
    { top: CORAL, legs: NAVY, skin: SKIN[1], hair: INKS[2], hs: 'tail', kit: 'tablet' },
    { top: '#3E4F78', style: 'suit', shirt: '#CDEFF3', legs: '#3E4F78', skin: SKIN[3], hair: INKS[0], hs: 'short', kit: 'laptop' },
    { top: '#A99BEF', legs: NAVY, skirt: 1, skin: SKIN[0], hair: INKS[3], hs: 'bun', kit: 'badge' }
  ].map((c, id) => ({ id, ...c }));
  const NEWCOMER = { id: 20, top: '#FFD200', stripes: '#15151A', short: '#15151A', legs: '#15151A', shoe: '#FFD200', skin: SKIN[1], hair: INKS[1], hs: 'short', beard: 1 }, INTRUDER = { id: 21, top: CORAL, style: 'hoodie', legs: '#7A2417', shoe: NAVY, skin: SKIN[1], hs: 'mask', hair: '#7A2417' };
  const builder = (id, more) => ({ ...CREW[id], style: 'vest', top: '#FFC845', sleeve: '#CDEFF3', legs: NAVY, coat: 0, skirt: 0, headset: 0, hat: WHITE, kit: '', ...more });
  const work = L => L.kit === 'laptop' || L.kit === 'tablet' || L.kit === 'plan' ? 'hold' : 'idle';
  const label = (txt, x, y, z, c, o = {}) => {
    txt = tr(txt);
    const [a, b] = pr(x, y, z), px = Math.max(13, Math.min(17, K * .5)), dx = o.dx || 0, dy = o.dy || 0;
    g.save(); g.globalAlpha *= o.a ?? 1; g.translate(a, b);
    if (dx || dy) { g.strokeStyle = c; g.lineWidth = 1.2 / K; g.beginPath(); g.moveTo(0, 0); g.lineTo(dx, dy); g.stroke(); }
    g.translate(dx, dy); g.scale(1 / K, 1 / K); g.font = `500 ${px}px Outfit, sans-serif`; g.textBaseline = 'middle'; g.textAlign = o.align || 'left';
    { const w = g.measureText(txt).width + 16, X = OX + (a + dx) * K, l = X - (o.align === 'right' ? w : o.align === 'center' ? w / 2 : 0); g.translate(clamp(l, 4, Math.max(4, CW - w - 4)) - l, 0); }   // keep labels on screen
    const pad = o.align === 'center' ? 0 : o.align === 'right' ? -8 : 8;
    if (o.tag) { const w = g.measureText(txt).width; g.fillStyle = o.tag; g.fillRect(o.align === 'right' ? -w - 16 : o.align === 'center' ? -w / 2 - 8 : 0, -px * .85, w + 16, px * 1.7); }
    g.fillStyle = o.tag ? (o.ink || NAVY) : c; g.fillText(txt, pad, 1); g.restore();
  };
  // colours of the MNC logo cube, sampled across each face (u, v in 0..1)
  const logoTop = u => mix(AQUA, BLUE, u), logoL = v => mix(BLUE, AQUA, v * 1.35), logoR = u => mix(AQUA, BLUE, .12 + u);
  const logoCube = (x, y, z, s) => { const n = 5, q = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      poly([[x + i * q, y + s, z + j * q], [x + i * q + q, y + s, z + j * q], [x + i * q + q, y + s, z + j * q + q], [x + i * q, y + s, z + j * q + q]], logoL((j + .5) / n));
      poly([[x + s, y + i * q, z + j * q], [x + s, y + i * q + q, z + j * q], [x + s, y + i * q + q, z + j * q + q], [x + s, y + i * q, z + j * q + q]], logoR(1 - (i + .5) / n));
      poly([[x + i * q, y + j * q, z + s], [x + i * q + q, y + j * q, z + s], [x + i * q + q, y + j * q + q, z + s], [x + i * q, y + j * q + q, z + s]], logoTop((i - j + n) / (2 * n)));
    } };

  const SCENES = {
    /* Home hero: the MNC cube assembles, a scan finds one weak block, the visitor (or time) fixes it.
       m.n = which weak point, m.s = when this round started. `act` is called by the button and by clicking the block. */
    cube: { still: 6.4, view: [-5.8, -7.6, 6.8, 10], wide: [.735, .5, 1.12], FIX: 7.6, CYC: 10,
      WEAK: [['l', 2, 3, 'unpatched server', 'patched'], ['r', 1, 2, 'shared password', 'changed'], ['l', 0, 2, 'old admin account', 'removed'], ['r', 3, 3, 'exposed API key', 'revoked'], ['t', 3, 3, 'open storage', 'locked']],
      act(o) { const m = o.m, tt = (reduce ? this.still : o.t) - 2.4; if (tt < 0) { o.t = 2.4; m.s = -this.hit; return; }
        const c = tt - m.s, to = c < this.hit ? this.hit : c < this.FIX ? this.FIX : 0;   // skip to the find, fix it, or start the next round
        if (to) m.s = tt - to - (reduce ? 1 : 0); else { m.n++; m.s = reduce ? tt - this.hit - 1 : tt; } },
      draw(t, p, m) {
      const N = 5, z0 = Math.sin(t * .9) * .12, L = [.9, -1, 2.3, -1, 1.1], FIX = this.FIX;
      poly([[.3, .3, -4.2], [5.3, .3, -4.2], [5.3, 5.3, -4.2], [.3, 5.3, -4.2]], '#081530');
      const tt = t - 2.4; if (tt >= 0 && tt - m.s >= this.CYC) { m.s = tt; m.n++; }
      const c = tt < 0 ? -1 : tt - m.s, w = this.WEAK[m.n % this.WEAK.length];
      const wz = w[0] === 't' ? N : w[2] + .5, scanZ = N + .4 - Math.max(c, 0) / 3 * (N + .6), hit = (N + .4 - wz) / (N + .6) * 3;
      const out = c < 0 ? 0 : ease((c - hit) / .5) * (1 - smooth((c - FIX) / .5)), fixed = c > FIX + .25; this.hit = hit; m.state = c > hit && c < FIX ? 'weak' : 'ok';
      g.save(); const b = pr(0, 0, 0); g.translate(b[0], b[1] - z0);
      // dark inside
      if (t > .5) { const a = smooth((t - .5) / 1.2); g.globalAlpha = a; poly([[0, N, 0], [N, N, 0], [N, N, N], [0, N, N]], '#0E3157'); poly([[N, 0, 0], [N, N, 0], [N, N, N], [N, 0, N]], '#0B2748'); poly([[0, 0, N], [N, 0, N], [N, N, N], [0, N, N]], '#123A66'); g.globalAlpha = 1; }
      const cells = [];
      for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { if (!(k === 0 && L[i] < 0)) cells.push(['l', i, k]); cells.push(['r', i, k]); cells.push(['t', i, k]); }
      cells.sort((a, b) => (a[0] === 't' ? 90 : 0) + a[1] + a[2] - (b[0] === 't' ? 90 : 0) - b[1] - b[2]);
      let late = null;
      const cell = ([f, i, k], isWeak) => {
        const r = rnd(i * 7 + k * 13 + (f === 'l' ? 1 : f === 'r' ? 50 : 99)), q = ease((t - .1 - r * 1.1) / 1.1); if (q <= 0) return;
        const mid = f === 'l' ? pr(i + .5, N, k + .5) : f === 'r' ? pr(N, i + .5, k + .5) : pr(i + .5, k + .5, N);
        const near = m.on ? clamp(1 - Math.hypot(m.x - mid[0], m.y + z0 - mid[1]) / 1.7) * .4 : 0;
        const e = isWeak ? Math.max(out * 1.15, near) : near, o = (1 - q) * (4 + r * 7);
        let col = f === 'l' ? logoL((k + .5) / N) : f === 'r' ? logoR(1 - (i + .5) / N) : logoTop((i - k + N) / (2 * N));
        if (isWeak) col = mix(col, CORAL, clamp(out * 3)); else if (c >= 0 && c < 3 && f !== 't') col = mix(col, WHITE, clamp(1 - Math.abs(scanZ - k - .5) / .8) * .5);
        const F = [mix(col, WHITE, .3), col, mix(col, NAVY, .3)]; g.globalAlpha = q;
        if (f === 'l') e > .01 ? box(i, N, k, 1, e, 1, F) : poly([[i, N + o, k], [i + 1, N + o, k], [i + 1, N + o, k + 1], [i, N + o, k + 1]], col, 'rgba(12,28,60,.22)', 1);
        else if (f === 'r') e > .01 ? box(N, i, k, e, 1, 1, [F[0], mix(col, WHITE, .12), col]) : poly([[N + o, i, k], [N + o, i + 1, k], [N + o, i + 1, k + 1], [N + o, i, k + 1]], col, 'rgba(12,28,60,.22)', 1);
        else e > .01 ? box(i, k, N, 1, 1, e, [col, mix(col, NAVY, .15), mix(col, NAVY, .35)]) : poly([[i, k, N + o], [i + 1, k, N + o], [i + 1, k + 1, N + o], [i, k + 1, N + o]], col, 'rgba(12,28,60,.22)', 1);
        g.globalAlpha = 1;
      };
      // drips hanging from the left face, like the logo
      L.forEach((l, i) => { if (l < 0) return; const q = ease((t - 1.5 - i * .12) / 1.2), len = (l + Math.sin(t * .8 + i * 2) * .14) * q, pts = [[i, N, 0], [i, N, -len]];
        for (let a = 0; a <= 12; a++) pts.push([i + .5 - .5 * Math.cos(a / 12 * Math.PI), N, -len - .5 * Math.sin(a / 12 * Math.PI) * q]); pts.push([i + 1, N, 0]); if (q > 0) poly(pts, mix(BLUE, NAVY, .06)); });
      const f = (t * .35) % 1; if (t > 3) { const [a, d] = pr(2.5, N, -2.9 - f * f * 3.4); g.globalAlpha = 1 - f; g.beginPath(); g.ellipse(a, d, .2, .28, 0, 0, TAU); g.fillStyle = BLUE; g.fill(); g.globalAlpha = 1; }
      cells.forEach(k => { if (k[0] === w[0] && k[1] === w[1] && k[2] === w[2]) late = k; else cell(k); }); if (late) cell(late, true);
      if (t > 1.9) { const bad = m.state === 'weak', done = fixed && c < FIX + 1.8, side = w[0] === 'l' ? -1 : 1; g.globalAlpha = clamp((t - 1.9) * 3); person(1.5, 1.5, N + (1 - ease((t - 1.9) / .6)) * 2, CREW[2], { s: .92, t, f: bad || done ? side : 1, arms: done ? 'cheer' : bad ? ['hold', 'point', (c - hit) * 5] : 'hold', kit: bad || done ? 'none' : 'laptop' }); g.globalAlpha = 1; }
      if (c >= 0 && c < 3) { g.globalAlpha = Math.min(1, c * 4, (3 - c) * 4); line([[-.5, N + .06, scanZ], [N + .06, N + .06, scanZ], [N + .06, -.5, scanZ]], WHITE, 2.5); g.globalAlpha = 1; }
      if (c > hit && c < this.CYC - .3) { const at = w[0] === 'l' ? [w[1] + .5, N + out, w[2] + .5] : w[0] === 'r' ? [N + out, w[1] + .5, w[2] + .5] : [w[1] + .5, w[2] + .5, N + out], [hx, hy] = pr(...at); m.hx = hx; m.hy = hy - z0;
        label(fixed ? w[4] : w[3], ...at, NAVY, { dx: w[0] === 'r' ? -.9 : .9, dy: -1.7, align: w[0] === 'r' ? 'right' : 'left', tag: fixed ? WHITE : CORAL, a: Math.min(1, (c - hit) * 4, (this.CYC - .3 - c) * 4) }); }
      g.restore();
    } },

    /* Zero Trust: rings of walls. Orange visitors bounce off; the verified one is checked at every gate. */
    walls: { still: 7.2, view: [-13.2, -3.2, 14.6, 15.6], wide: [.785, .51, 1.2], svc: [.74, 0, 1], draw(t) {
      const SH = '#A9D9E2', T = 11, q = t % T, R = [[0, 12, 1.1, '#17396F'], [2.3, 9.7, 1.7, BLUE], [4.3, 7.7, 2.3, AQUA]], grow = i => ease((t - .2 - i * .3) / .9);
      shadow(-1.2, -1.2, 14.4, 14.4, 2.4, SH, -.7); box(-1.2, -1.2, -.7, 14.4, 14.4, .7, [WHITE, '#D3E3EE', '#B4CBDD']);
      // journey of the verified visitor
      const stops = [[0, 15.5], [1.2, 12.9], [2.4, 12.9], [3.6, 10.5], [4.8, 10.5], [6, 8.5], [7.2, 8.5], [8.4, 7.2], [T, 7.2]];
      let vx = 15.5; for (let i = 1; i < stops.length; i++) if (q >= stops[i - 1][0]) vx = stops[i - 1][1] + (stops[i][1] - stops[i - 1][1]) * smooth((q - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
      const open = [q > 2 && q < 4, q > 4.4 && q < 6.4, q > 6.8 && q < 9], va = Math.min(1, q * 2, (T - q) * 2), moving = stops.some((p, i) => i && q >= stops[i - 1][0] && q < p[0] && p[1] !== stops[i - 1][1]), inside = q > 8.5, me = () => { g.globalAlpha = va; person(vx, 6, 0, CREW[4], { s: .95, t, f: inside ? 1 : -1, back: moving && !inside, walk: moving ? t * 9 : null, arms: inside ? 'wave' : moving ? 0 : 'show', kit: moving || inside ? 0 : 'card' }); g.globalAlpha = 1; };
      R.forEach(([a, b, h, c], i) => { h *= grow(i); box(a, a, 0, .4, b - a, h, c); box(a + .4, a, 0, b - a - .4, .4, h, c); });
      const glow = q > 8 ? smooth(q - 8) * (1 - smooth((q - 10.2) / .8)) : 0; oval(6, 6, .02, 1.5 + glow * .5, `rgba(73,224,228,${.25 + glow * .4})`);
      logoCube(5.15, 5.15, .5 + Math.sin(t * 1.4) * .12 + glow * .5, 1.7 * grow(2)); if (vx < 7.7) me();
      [2, 1, 0].forEach(i => { let [a, b, h, c] = R[i]; h *= grow(i); const gate = .75, L = 6 - gate - a;
        box(b - .4, a, 0, .4, L, h, c); box(a, b - .4, 0, b - a - .4, .4, h, c);
        const up = open[i] ? 1 : 0; if (!up) box(b - .28, 6 - gate, 0, .16, gate * 2, h * .72, WHITE); box(b - .4, 6 + gate, 0, .4, b - 6 - gate, h, c);
        dot(b, 6 + gate + .35, h * .7, .16, up ? '#B9FF7A' : WHITE);
        if (vx >= b && (i === 0 || vx < R[i - 1][1])) me(); });
      if (vx > 11.8 && q < 2.4) label('who are you?', 13, 6, 1.7, NAVY, { dx: .8, dy: -1.3, tag: WHITE, a: va });
      [[2.2, 0], [5.4, 1.3], [8.8, 2.5]].forEach(([x, d]) => { const u = ((t + 5 - d) % 3.9) / 3.9, y = u < .4 ? 17.5 - (u / .4) ** 2 * 5 : 12.5 + (u - .4) * 7, z = u < .4 ? 0 : Math.abs(Math.sin((u - .4) * 9)) * .9 * (1 - u); g.globalAlpha = Math.min(1, u * 6, (1 - u) * 3);
        const hitBack = u >= .4, fall = clamp((u - .4) * 5) * (1 - smooth((u - .72) / .1)); person(x, y, z - (y > 13.2 ? .5 : 0), INTRUDER, { s: .92, t, id: d, f: hitBack ? -1 : 1, back: !hitBack, walk: hitBack ? null : t * 13, arms: hitBack && u < .75 ? 'fly' : hitBack ? 'hips' : 0, spin: fall * -.5 });
        if (u > .4 && u < .55) { const [a, b] = pr(x, 12, .6); g.strokeStyle = CORAL; g.lineWidth = 2.5 / K; for (let k = 0; k < 5; k++) { const an = Math.PI * (.35 + k * .17), r = .5 + (u - .4) * 5; g.beginPath(); g.moveTo(a + Math.cos(an) * r, b - Math.sin(an) * r); g.lineTo(a + Math.cos(an) * (r + .4), b - Math.sin(an) * (r + .4)); g.stroke(); } } g.globalAlpha = 1; });
    } },

    /* Governance: a leader walks the roadmap to the top. */
    stairs: { still: 6.6, view: [-4.4, -12.6, 12.2, 3.8], wide: [.74, .53, 1.12], svc: [.74, 0, 1], draw(t) {
      const SH = '#DFA828', n = 6, H = i => .7 + i * .95, W = 2.4, D = 1.5, cols = [CORAL, WHITE, AQUA, BLUE, '#17396F', NAVY].reverse(), up = i => ease((t - i * .16) / .9);
      for (let i = n - 1; i >= 0; i--) shadow(0, -i * D, W, D, H(i) * up(i) * .8, SH);
      const T = 9.5, q = t % T, s = clamp((q - 1.2) / 6, 0, 1) * (n - 1), k = Math.floor(s), f = s - k, y = -s * D + D / 2;
      const z = H(k) + (H(Math.min(k + 1, n - 1)) - H(k)) * smooth((f - .3) / .3) + Math.sin(clamp((f - .3) / .3) * Math.PI) * .35, on = Math.min(n - 1, Math.floor(s + .55));
      for (let i = n - 1; i >= 0; i--) {
        box(0, -i * D, 0, W, D, H(i) * up(i), cols[i]);
        if (i === n - 1 && t > 1) { const fz = H(i), wv = v => Math.sin(t * 4 + v * 3) * .1; line([[.5, -i * D + .4, fz], [.5, -i * D + .4, fz + 2.6]], NAVY, 3); const [a, b] = pr(.5, -i * D + .4, fz + 2.6); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + .8, b + .25 + wv(1), a + 1.6, b + wv(2)); g.lineTo(a + 1.6, b + .95 + wv(2)); g.quadraticCurveTo(a + .8, b + 1.2 + wv(1), a, b + .95); g.fillStyle = q > 7.2 ? AQUA : CORAL; g.fill(); }
        if (i === on && t > 1) { g.globalAlpha = Math.min(1, q * 2, (T - q) * 2); { const end = s >= n - 1, go = q > 1.2 && !end; person(W / 2 + .25, y, z, CREW[5], { s: 1.02, t, back: go, f: 1, walk: go ? t * 8 : null, arms: end ? 'wave' : go ? 0 : 'hold', kit: go ? 'case' : end ? 'none' : 'tablet' }); } g.globalAlpha = 1; }
      }
      if (t > 1.2) { g.globalAlpha = clamp((t - 1.2) * 3); const yay = q > 7.2; person(-2.4, -.2, 0, CREW[10], { s: .98, t, arms: yay ? 'cheer' : 'hold', kit: yay ? 'none' : 'laptop' }); person(.1, 3.4, 0, CREW[9], { s: .95, t, arms: yay ? 'cheer' : 'point', kit: 'none' }); g.globalAlpha = 1; }
      [['risk', 1], ['roadmap', 3], ['board', 5]].forEach(([w, i]) => label(w, W, -i * D + D / 2, .25, NAVY, { dx: 1.5, dy: .55, a: clamp((t - 1 - i * .2) * 2) * (s > i - .4 ? 1 : .8) }));
    } },

    /* Architecture: the drawing becomes the building. */
    blueprint: { still: 9, view: [-10.2, -5.8, 10.2, 12.2], wide: [.72, .53, 1.12], svc: [.74, 0, 1], draw(t, p, m) {
      const ln = m.wide ? g.createLinearGradient(-11, 0, -4, 0) : 'rgba(255,255,255,.2)', far = m.wide ? 14 : 0; if (far) { ln.addColorStop(0, 'rgba(255,255,255,0)'); ln.addColorStop(1, 'rgba(255,255,255,.17)'); }
      const B = [[1, 1, 3, 3, 5.6, WHITE], [5, 1, 4, 2, 3, AQUA], [1, 5, 2, 4, 3.8, '#5C9FE0'], [4, 4.2, 3, 3, 2.2, WHITE], [8, 4.2, 2, 3, 4.4, '#5C9FE0'], [4, 8.2, 3.4, 1.8, 1.4, AQUA], [8.2, 8.2, 1.8, 1.8, .9, CORAL]];
      const g1 = ease(t / 1.4); for (let i = -far; i <= 11 + far; i++) { line([[i, -far, 0], [i, -far + (11 + far * 2) * g1, 0]], ln, 1); line([[-far, i, 0], [-far + (11 + far * 2) * g1, i, 0]], ln, 1); }
      const T = 13, q = t < 2 ? -1 : (t - 2) % T;
      B.slice().sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y, w, d, h, c], i) => {
        const a = clamp((t - .6 - i * .12) * 2); g.globalAlpha = a; line([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0], [x, y, 0]], WHITE, 2);
        const r = q < 0 ? 0 : ease((q - i * .55) / 1.5) * (1 - smooth((q - 11.3 - i * .1) / .9)), col = c === CORAL ? mix(CORAL, AQUA, smooth((q - 6) / .6)) : c;
        if (r > .001) { if (r > .3) shadow(x, y, w, d, h * r * .7, '#0D2F69'); box(x, y, 0, w, d, h * r, c === WHITE ? [WHITE, '#D5E4F2', '#9FBBD6'] : col);
          if (r > .9) { g.globalAlpha = a * (r - .9) * 10; const v = c === WHITE ? '#2B5FA5' : 'rgba(12,28,60,.45)'; for (let z = .5; z < h - .4; z += .7) { for (let u = .35; u < w - .4; u += .7) poly([[x + u, y + d, z], [x + u + .35, y + d, z], [x + u + .35, y + d, z + .3], [x + u, y + d, z + .3]], v); for (let u = .35; u < d - .4; u += .7) poly([[x + w, y + u, z], [x + w, y + u + .35, z], [x + w, y + u + .35, z + .3], [x + w, y + u, z + .3]], v); } } }
        if (r < .98) { g.globalAlpha = a * .75; wire(x, y, h * r, w, d, h * (1 - r), WHITE, 1.1, [5, 4]); } g.globalAlpha = 1; });
      if (t > 1.4) { const up = q > 6 && q < 11.3; [[10.9, 6.1, builder(0, { hat: '#FFC845', top: CORAL, tie: 0 }), { f: -1, arms: up ? 'cheer' : 'point' }], [6.6, 11.3, builder(5, { kit: 'plan', skirt: 0 }), { arms: 'hold' }], [8.2, 11.9, builder(3), { f: -1, arms: up ? 'hips' : 'think' }], [1.4, 11, builder(9), { arms: up ? 'wave' : 'hold', kit: up ? 'none' : 'tablet' }]].forEach(([x, y, L, o], i) => { g.globalAlpha = clamp((t - 1.4 - i * .15) * 3); person(x, y, 0, L, { s: .92, t, ...o }); }); g.globalAlpha = 1; }
      if (q > 6 && q < 11) label('secure by design', 10, 9.1, .5, WHITE, { dx: 1, dy: .5, tag: AQUA, a: Math.min(1, (q - 6) * 2, (11 - q) * 2) });
    } },

    /* Staff augmentation: the missing person drops into place. */
    team: { still: 3.2, view: [-10.9, -3.8, 11.3, 12.8], wide: [.72, .55, 1.12], svc: [.74, 0, 1], draw(t, p, m) {
      const SH = '#AB9BE8', S = 3, P = 2.4, C = P / 2, gap = [[2, 2], [1, 3], [3, 1], [1, 1]], T = 5.5, n = Math.floor(t / T), q = t % T, v = gap[n % gap.length], pal = [NAVY, '#7C68D6', BLUE, NAVY, '#17396F'];
      const crowd = m.wide && !m.svc, lo = crowd ? -7 : 0, hi = crowd ? 11 : 3, has = (i, j) => crowd ? i - j >= -3 && i - j <= 8 && i + j >= -4 && i + j <= 11 : i >= 0 && j >= 0 && i < 4 && j < 4;
      if (crowd) { for (let i = lo; i <= hi; i++) for (let j = lo; j <= hi; j++) if (has(i, j)) shadow(i * S, j * S, P, P, .5, SH); } else shadow(-.4, -.4, 4 * S + .3, 4 * S + .3, 1, SH, -.5); if (!crowd) box(-.4, -.4, -.5, 4 * S + .3, 4 * S + .3, .5, ['#EEEAFF', '#B9ABF2', '#9C8CE0']);
      for (let i = lo; i <= hi; i++) for (let j = lo; j <= hi; j++) { if (!has(i, j)) continue; const x = i * S, y = j * S, here = i === v[0] && j === v[1], a = ease((t - Math.max(0, i + j) * .08) / .6);
        if (!here) { box(x, y, 0, P, P, .28 * a, [WHITE, '#DAD2FF', '#BDB0F0']); } else { const on = q > 2; if (on) box(x, y, 0, P, P, .28, [AQUA, mix(AQUA, BLUE, .35), BLUE]); else line([[x, y, 0], [x + P, y, 0], [x + P, y + P, 0], [x, y + P, 0], [x, y, 0]], NAVY, 2, [6, 5]); } }
      for (let d = lo * 2; d <= hi * 2; d++) for (let i = lo; i <= hi; i++) { const j = d - i; if (!has(i, j)) continue; const x = i * S + C, y = j * S + C;
        if (i === v[0] && j === v[1]) { const dz = q < 2 ? (1 - smooth((q - .6) / 1.4)) * 7 : Math.abs(Math.sin((q - 2) * 9)) * .5 * Math.exp(-(q - 2) * 4), fz = q > 5 ? (q - 5) * 2 : 0; g.globalAlpha = Math.min(clamp((q - .5) * 3), 1 - fz); oval(x, y, .3, .5, 'rgba(12,28,60,.22)'); const chute = 1 - smooth((q - 1.9) / .35);
          if (chute > 0) { const [a, b] = pr(x, y, .28 + dz); g.save(); g.globalAlpha *= chute; g.translate(a, b - 1.6); g.strokeStyle = NAVY; g.lineWidth = .04; for (const v of [-1.3, -.45, .45, 1.3]) { g.beginPath(); g.moveTo(v < 0 ? -.3 : .3, -.1); g.lineTo(v, -2.2); g.stroke(); } [[-1.35, AQUA], [-.45, WHITE], [.45, '#3DB9D5']].forEach(([v, c]) => { g.beginPath(); g.moveTo(v, -2.2); g.bezierCurveTo(v * .95, -3, v * .4, -3.5, 0, -3.5); g.bezierCurveTo((v + .9) * .4, -3.5, (v + .9) * .95, -3, v + .9, -2.2); g.quadraticCurveTo(v + .45, -2.45, v, -2.2); g.fillStyle = c; g.fill(); }); g.restore(); }
          person(x, y, .28 + dz, NEWCOMER, { s: 1.08, t, floor: false, arms: q < 2 ? 'cheer' : ['cheer', 'wave', (q - 2) * 3], spin: q < 2 ? Math.sin(t * 3) * .06 : 0 }); g.globalAlpha = 1;
          if (q > 2.3 && q < 5) label('day one', x, y, 3, NAVY, { dx: 1, dy: -1, tag: WHITE, a: Math.min(1, (q - 2.3) * 3, (5 - q) * 3) }); continue; }
        const h = ease((t - .3 - Math.max(0, d) * .08) / .6), hop = q > 2.1 && q < 2.8 ? Math.sin((q - 2.1) / .7 * Math.PI) * .3 * rnd(i * 5 + j) : 0; g.globalAlpha = h; const id = (i * 5 + j * 2 + 120) % 12, L = CREW[id], near = Math.abs(i - v[0]) + Math.abs(j - v[1]) < 3 && q > 2.2 && q < 4.6; person(x, y, .28 + hop + (1 - h) * 2, L, { s: .98 + rnd(i * 9 + j * 4) * .12, t: t + i * 3 + j, f: near ? (i - j > v[0] - v[1] ? -1 : 1) : rnd(i * 3 + j * 8) > .5 ? 1 : -1, arms: near && rnd(i + j * 3) > .35 ? 'wave' : work(L) }); g.globalAlpha = 1; }
    } },

    /* How we work: loose blocks, then a plan, then the finished cube. */
    steps: { still: 6, view: [-14.55, -4.7, 14.55, 3.3], draw(t) {
      const SH = '#DDE3EC', at = [[-5.6, 5.6], [0, 0], [5.6, -5.6]], q = clamp(t / 1.2);
      line([[-4, 4, -.02], [4, -4, -.02]], NAVY, 1.5, [2, 7]); { const u = (t * .16) % 1; dot(-4 + u * 8, 4 - u * 8, 0, .16, CORAL); }
      at.forEach(([x, y], k) => { shadow(x - 2, y - 2, 4, 4, .8, SH, -.4); box(x - 2, y - 2, -.4, 4, 4, .4, [['#FFE3A3', '#F0B93A', '#CE9820'], ['#DCD4FF', '#B3A5F0', '#9585DC'], ['#C9F5F6', '#7FDDE2', '#4DB9C6']][k]); });
      [[-1.3, -1.1, 0], [.3, -1.4, 0], [-.6, .3, 0], [.7, .5, 0], [-1.6, .9, 0], [-.2, -.9, 1]].forEach(([a, b, z], i) => { const w = i === 3 ? Math.sin(t * 5) * .06 : 0; box(-5.6 + a + w, 5.6 + b, z * .9 * q, .9, .9, .9 * q, i === 3 ? CORAL : i % 2 ? BLUE : NAVY); });
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const r = ((t * .9 - (i + j) * .35) % 6 + 6) % 6 < 4 ? 1 : 0; box(-1.5 + i * 1.05, -1.5 + j * 1.05, 0, .9, .9, .16 + r * .12, r ? AQUA : WHITE); }
      logoCube(4.2, -7, .15 + Math.sin(t) * .1, 2.8 * ease((t - .4) / 1));
      if (t > .6) { g.globalAlpha = clamp((t - .6) * 3); person(-7.2, 7.4, 0, CREW[6], { s: .95, t, arms: 'think', kit: 'lens' }); person(-3.9, 5, 0, CREW[4], { s: .92, t, f: -1, arms: ['idle', 'point', Math.sin(t * .8) * 2] }); person(-1.7, 2, 0, CREW[5], { s: .95, t, arms: 'hold' }); person(1.8, .6, 0, CREW[3], { s: .95, t, f: -1, arms: 'hold', kit: 'plan' }); person(3.9, -3.7, 0, CREW[9], { s: .95, t, arms: Math.sin(t * .9) > 0 ? 'cheer' : 'hips', kit: 'none' }); person(7.2, -5, 0, CREW[0], { s: .95, t, f: -1, arms: Math.sin(t * .9) > .2 ? 'cheer' : 'idle' }); g.globalAlpha = 1; }
    } },

    /* Contact: 48 blocks, one for each hour. */
    hours: { still: 7.9, view: [-6.4, -4.8, 8, 6.6], wide: [.72, .53, 1.02], draw(t) {
      const SH = '#62CBD2', S = 1.35, T = 11, q = t % T, done = q > 8.6 ? 48 : Math.min(48, Math.floor(q / 7.6 * 48)), fade = q > 10.4 ? 1 - (q - 10.4) / .6 : 1;
      shadow(-.5, -.5, 4 * S + 1, 4 * S + 1, 1.2 + done / 48 * 3, SH, -.4); box(-.5, -.5, -.4, 4 * S + 1, 4 * S + 1, .4, [WHITE, '#D3EDF1', '#A9D3DC']);
      wire(0, 0, 0, 4 * S, 4 * S, 3 * S, 'rgba(12,28,60,.45)', 1.2, [4, 5]);
      g.globalAlpha = fade; for (let n = 0; n < done; n++) { const z = Math.floor(n / 16), r = n % 16, i = Math.floor(r / 4), j = r % 4, age = clamp((q / 7.6 * 48 - n) / 3), last = n === 47, f = (i - j + 4) / 8;
        box(i * S, j * S, z * S + (1 - ease(age)) * 1.6, S * .97, S * .97, S * .97, last ? CORAL : [mix(WHITE, AQUA, f * .8), logoL((z + .6) / 3.4), logoR(1 - (j + .5) / 4)]); }
      g.globalAlpha = 1; { const sent = done >= 48, [bx, by] = [4 * S + .5, 4 * S - 1.1]; person(bx, by, 0, CREW[1], { s: 1, t, f: 1, sit: true, floor: false, arms: sent ? 'wave' : 'hold', kit: sent ? 'none' : 'laptop' }); }
      label(done >= 48 ? 'reply sent' : tr('hour') + ' ' + Math.max(1, done), 4 * S, 0, 3 * S, NAVY, { dx: .35, dy: -1.3, tag: WHITE, align: 'left' });
      
    } },

    /* Services hero: security in the middle, everything else connected to it. */
    core: { still: 5, view: [-12.8, -9.8, 12.8, 9.2], wide: [.69, .53, .92], draw(t, p, m) {
      const N = [[5.8, -5.6, 1.9, WHITE, 'Governance & Leadership', 1], [5.8, 5.8, 1.4, '#FFC845', 'Professional Services', 1], [-5.8, 5.8, 1.9, '#CBBFFF', 'Staff Augmentation', -1], [-5.8, -5.4, 1, CORAL, 'Digital Marketing', -1]], a = ease(t / 1);
      oval(0, 0, 0, 13.4 * a, null, 'rgba(255,255,255,.09)'); oval(0, 0, 0, 9.4 * a, null, 'rgba(255,255,255,.14)'); oval(0, 0, 0, 6.2 * a, null, 'rgba(255,255,255,.14)'); shadow(-2, -2, 4, 4, 2.6, '#081530');
      const who = [[CREW[0], 'hold', 'tablet'], [builder(3), 'hold', 'plan'], [NEWCOMER, 'wave', 0], [CREW[4], 'point', 'horn']], node = ([x, y, h, c], i) => { shadow(x - 1.2, y - 1.2, 2.4, 2.4, h * .8, '#081530'); box(x - 1.2, y - 1.2, 0, 2.4, 2.4, h * ease((t - .5 - i * .15) / .8), c); if (t > 1) { g.globalAlpha = clamp((t - 1 - i * .15) * 3); person(x, y, h, who[i][0], { s: 1, t, f: x > 0 ? -1 : 1, arms: who[i][1], kit: who[i][2] }); g.globalAlpha = 1; } };
      N.forEach(([x, y], i) => { line([[0, 0, 0], [x * a, 0, 0], [x * a, y * a, 0]], AQUA, 2); });
      node(N[3], 3); node(N[0], 0);
      N.forEach(([x, y], i) => [0, .5].forEach(o => { const u = (t * .32 + o + i * .13) % 1, L = Math.abs(x) + Math.abs(y), d = u * L; if (t > 1) dot(d < Math.abs(x) ? Math.sign(x) * d : x, d < Math.abs(x) ? 0 : Math.sign(y) * (d - Math.abs(x)), 0, .15, WHITE); }));
      logoCube(-2, -2, .5 + Math.sin(t * 1.1) * .18, 4 * a); node(N[2], 2); node(N[1], 1);
      N.forEach(([x, y, h, c, w, s], i) => label(i || m.wide ? w : 'Governance', x, y, i === 1 || (!i && m.wide) ? -2.1 : h + 3.4, WHITE, { align: 'center', a: clamp((t - 1.2 - i * .15) * 2) }));
    } },

    /* About hero: two block continents, one team. */
    islands: { still: 5, view: [-12.6, -8.6, 14.6, 8.6], wide: [.72, .5, 1], draw(t) {
      const EU = ['....##.', '...##.#', '#..#.##', '#.#####', '.######', '.#####.', '##.#.##', '#..#...'], SA = ['.###..', '#####.', '######', '#####.', '.####.', '.###..', '.##...', '.#....'], SH = '#E0AA2C';
      const land = (M, ox, oy, c, d) => { for (const pass of [0, 1]) M.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '#') return; const h = (.5 + rnd(i * 3 + j * 11) * .5) * ease((t - d - (i + j) * .06) / .8); pass ? box(ox + i, oy + j, 0, 1, 1, h, rnd(i + j * 5) > .72 ? c[1] : c[0]) : shadow(ox + i, oy + j, 1, 1, .8, SH); })); };
      land(EU, .4, -8.6, [WHITE, AQUA], 0); land(SA, -3, 3, [BLUE, '#17396F'], .3);
      const E = [[4.9, -4.1], [5.9, -5.1], [2.9, -3.1], [5.9, -3.1]], S = [[-.5, 4.5], [-1.5, 5.5], [.5, 5.5], [-.5, 7.5]];
      E.forEach((e, i) => { const s = S[i], a = pr(...s, 1), b = pr(...e, 1), hi = -3.4 - i * .9, q = ease((t - 1 - i * .2) / 1.2); if (q <= 0) return;
        const at = u => { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + hi * 1.5], v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };
        path(Array.from({ length: 31 }, (_, k) => at(k / 30 * q))); g.strokeStyle = NAVY; g.lineWidth = 2 / K; g.stroke();
        if (q >= 1) { let u = (t * .22 + i * .27) % 2; if (u > 1) u = 2 - u; const [x, y] = at(smooth(u)); g.beginPath(); g.arc(x, y, .2, 0, TAU); g.fillStyle = CORAL; g.fill(); } });
      if (t > .8) [...E, ...S].sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y], i) => { g.globalAlpha = clamp((t - .8 - i * .08) * 3); { const L = CREW[[3, 4, 10, 2, 9, 1, 5, 11][i]]; person(x, y, .85, L, { s: .84, t: t + i, f: i % 2 ? 1 : -1, arms: Math.sin(t * .7 + i * 2.1) > .75 ? 'wave' : work(L), kit: Math.sin(t * .7 + i * 2.1) > .75 ? 'none' : 0 }); } g.globalAlpha = 1; });
      label('Europe', 7.4, -3, 0, NAVY, { dx: .6, dy: .8 }); label('South America', 2, 7.6, 0, NAVY, { dx: .5, dy: .5 });
    } },

    /* Proof: ten certifications, ten blocks. The names are lettered along the front face. */
    certs: { still: 4, view: [-2.6, -6.6, 13, 8.2], wide: [.7, 0, 1.1], draw(t) {
      const R = [['ISO 27001', 'ISO 27032', 'COBIT', 'ITIL'], ['CISM', 'CISA', 'CDPSE'], ['CEH', 'CISSP'], ['OSCP']], W = 3, D = 1.9, H = 1.5, SH = '#081530';
      shadow(0, 0, 12, D, 3.4 * clamp(t), SH); let k = 0;
      R.forEach((r, z) => r.forEach((w, i) => { const q = clamp((t - .2 - k++ * .13) / .55), dz = (1 - q * q) * 5, x = z * W / 2 + i * W, zz = z * H + dz; if (q <= 0) return;
        const c = [BLUE, '#2F8FC6', '#3DB9D5', AQUA][z]; g.globalAlpha = Math.min(1, q * 3); box(x + .04, 0, zz, W - .08, D, H - .06, [mix(c, WHITE, .4), c, mix(c, NAVY, .35)]);
        const [a, b] = pr(x + W / 2, D, zz + H / 2 - .02); g.save(); g.transform(.866, .5, 0, 1, a, b); g.scale(.01, .01); g.font = '650 58px Outfit, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = z ? NAVY : WHITE; g.fillText(w, 0, 3); g.restore(); g.globalAlpha = 1; }));
      if (t > 1.6) { g.globalAlpha = clamp((t - 1.6) * 3); person(6, 1, 4 * H - .06, CREW[9], { s: .9, t, arms: Math.sin(t * .8) > .3 ? 'cheer' : 'hips', kit: 'none' }); person(1.6, 3.6, 0, CREW[2], { s: .95, t, arms: 'hold' }); person(10.6, 3.6, 0, CREW[8], { s: .95, t, f: -1, arms: ['idle', 'point', Math.sin(t * .8) * 2], kit: 'none' }); g.globalAlpha = 1; }
    } },

    /* Digital marketing: getting seen. */
    bars: { still: 3, view: [-4.4, -13, 12, 3], wide: [.76, .5, .62], svc: [.76, 0, 1], draw(t) {
      const H = [1, 1.7, 1.4, 2.8, 3.9, 5.6], c = [BLUE, AQUA, '#17396F', BLUE, AQUA, CORAL], h = i => Math.max(.05, H[i] * ease((t - i * .15) / 1) + Math.sin(t * 1.2 + i) * .12);
      for (let i = 5; i >= 0; i--) shadow(0, -i * 1.6, 1.3, 1.3, h(i) * .7, '#DDE3EC'); for (let i = 5; i >= 0; i--) box(0, -i * 1.6, 0, 1.3, 1.3, h(i), c[i]);
      if (t > .8) { g.globalAlpha = clamp((t - .8) * 3); person(.65, -7.35, h(5), CREW[11], { s: .9, t, f: -1, arms: 'wave' }); person(-1.6, .8, 0, CREW[4], { s: 1, t, arms: 'point', kit: 'horn' }); g.globalAlpha = 1; }
    } }
  };

  const mounts = [...document.querySelectorAll('canvas[data-scene]')].map(cv => ({ cv, S: SCENES[cv.dataset.scene], t: 0, seen: false, vis: false, m: { on: false, x: 0, y: 0, n: 0, s: 0 } })).filter(o => o.S);
  const paint = o => {
    const { cv, S } = o, W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!W || !H) return;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    const [a, b, c, e] = S.view; g = cv.getContext('2d'); // On wide screens the canvas covers the whole scene. wide / svc = [centre x, centre y, zoom] as shares of it
    // (with a list below, the picture is centred in the room above it, so centre y is ignored).
    const svc = !!cv.closest('.svc'), list = cv.parentElement.querySelector('.inc,.facts'), low = list && list.offsetHeight ? list : null, pos = getComputedStyle(cv).position === 'absolute' && ((svc && S.svc) || S.wide), [cx, cy, z] = pos || [.5, .5, 1];
    const room = low ? low.offsetTop - 6 : Math.min(H, innerHeight);   // stay above a list at the foot of the scene
    o.m.wide = !!pos; o.m.svc = svc;
    K = Math.min(W * (pos ? .6 : 1) / (c - a), (pos ? room - 86 : H) / (e - b)) * z; OX = W * cx - (a + c) / 2 * K; CW = W; OY = (pos && low ? 86 + (room - 86) / 2 : H * (cy || .5) + (pos ? 26 : 0)) - (b + e) / 2 * K; o.k = K; o.ox = OX; o.oy = OY;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(K * d, 0, 0, K * d, OX * d, OY * d); g.lineJoin = 'round'; g.globalAlpha = 1;
    S.draw(reduce ? S.still : o.t, 0, o.m); if (S.act && fixBtn) name();
  };
  // Fixing the weak block: click it, or use the button in the caption
  const onWeak = ({ m }) => m.state === 'weak' && Math.hypot(m.x - m.hx, m.y - m.hy) < 1.1;
  const fixBtn = document.querySelector('[data-fix]'), cube = mounts.find(o => o.S.act);
  const name = () => { const w = cube.m.state === 'weak' ? tr('Fix it') : tr('Find the next one'); if (fixBtn.textContent !== w) fixBtn.textContent = w; };
  if (cube && fixBtn) {
    const act = () => { cube.S.act(cube); paint(cube); name(); };
    fixBtn.addEventListener('click', act);
    cube.cv.addEventListener('click', e => { const r = cube.cv.getBoundingClientRect(); cube.m.x = (e.clientX - r.left - cube.ox) / cube.k; cube.m.y = (e.clientY - r.top - cube.oy) / cube.k; if (onWeak(cube)) act(); });
  }
  mounts.forEach(o => {
    const host = o.cv.closest('section') || o.cv;
    host.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !o.k) return; const r = o.cv.getBoundingClientRect(); Object.assign(o.m, { on: true, x: (e.clientX - r.left - o.ox) / o.k, y: (e.clientY - r.top - o.oy) / o.k }); if (o.S.act) o.cv.style.cursor = onWeak(o) ? 'pointer' : ''; });
    host.addEventListener('pointerleave', () => { o.m.on = false; });
  });
  const io = new IntersectionObserver(es => es.forEach(e => { const o = mounts.find(m => m.cv === e.target); o.vis = e.isIntersecting; if (e.intersectionRatio > .25) o.seen = true; }), { threshold: [0, .26] });
  mounts.forEach(o => io.observe(o.cv));
  const all = () => mounts.forEach(paint);
  if (reduce) { all(); addEventListener('resize', all); document.fonts?.ready.then(all); }
  else { let last = performance.now(); const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; for (const o of mounts) if (o.vis) { if (o.seen) o.t += dt; paint(o); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  // used by tests: jump every picture to a given second
  window.mncScenes = { at: t => mounts.forEach(o => { o.t = t; o.seen = true; paint(o); }) };
})();
