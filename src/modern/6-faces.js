// Costume faces: masks, ears, horns, marks, more hair, and whole other heads (robot, skull, pumpkin, beast).
// Same drawing space as 6-head.js: head radius 100 round 0,0, the face looks toward +x. drawHead calls the fx* hooks; all do
// nothing unless a new field is present.
const FX_BEARD = { full: 1, long: 1, braided: 1 };                                   // beards the mouth is drawn over
const FX_EARS = { elf: 1, long: 1, goblin: 1 }, FX_TOPEARS = { cat: 1, wolf: 1, fox: 1, bunny: 1 };
const FX_BEHIND = ['long', 'wavy', 'ponytail', 'braid', 'locs', 'twintails'];        // back hair that still shows out of a cowl
const FX_NOEARS = ['bob', 'long', 'wavy', 'locs', 'bowl', 'drill', 'snakes'];
const fxCowl = st => !!(st.mask && st.mask.type === 'cowl');
const fxToned = (c, o = {}) => ({ fill: c, shade: mixC(mulC(c, 0.68), '#4a2a62', 0.24), shade2: mixC(mulC(c, 0.84), '#5a3a72', 0.16), rim: mixC(c, '#ffe6b4', 0.62), ...o });
const fxForm = (k, paths, c, o = {}) => form(paths, { ...fxToned(c), sh: 12, rw: 3.6, lw: k.h.lw, ...o });
const fxAt = (k, l, a, r = 1) => { const v = k.B(l, a, r); return [v[0], v[1]]; };
const fxQ = (k, list, r = 1.05) => list.map(([l, a, c]) => [...k.q(l, a, r), c || 0]);
const fxFill = (c, P) => { g.fillStyle = c; g.fill(P); };
const fxDot = (c, x, y, a, b = a, r = 0) => fxFill(c, ell(x, y, a, b, r));
const fxLine = (P, w, c) => { g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(P); };
const fxShape = (k, pts, fill, w = 0.75) => { const P = curve(pts); fxLine(P, k.h.lw * w * 2, INK); fxFill(fill, P); return P; };   // small flat thing with an ink edge

// ---------- eyes: a coloured white, a narrow pupil, or a lamp with no pupil at all
function fxGlowEye(c, w, h, o) {
  const [x, y] = c, col = o.glow, open = 1 - clamp(o.blink || 0), H = h * (1 + 0.14 * (o.wide || 0)) * 0.86, X = x + o.look[0] * w * 0.28, Y = y + o.look[1] * h * 0.2;
  if (open < 0.16 || (o.happy || 0) > 0.3) { const up = (o.happy || 0) > 0.3 ? -1 : 0.35, P = [[X - w, Y + 4], [X, Y + 4 + h * 0.34 * up], [X + w, Y + 4]]; stroke(P, h * 0.36, INK, 0.45); stroke(P, h * 0.17, col, 0.35); return; }
  g.save(); g.globalAlpha = 0.3; fxDot(col, X, Y, w * 1.34, H * open * 1.3); g.restore();
  const E = ell(X, Y, w * 0.96, Math.max(3, H * open)); fxLine(E, h * 0.2, INK); fxFill(col, E);
  g.save(); g.clip(E); fxDot(mixC(col, '#ffffff', 0.6), X + w * 0.12, Y - H * open * 0.12, w * 0.6, H * open * 0.58); g.restore();
  fxDot('#ffffff', X + w * 0.34, Y - H * open * 0.42, w * 0.2, H * open * 0.17, -0.4);
}
function fxEye(e, c, w, h, o) {
  if (e.glow) return fxGlowEye(c, w, h, { ...o, glow: typeof e.glow === 'string' ? e.glow : e.c[2] });
  if (e.slit) Object.assign(o, { pupil: 0.76, slit: e.slit * 0.64 });
  const n = g.o.length; eye(c, w, h, o);
  if (e.white) for (let i = n; i < g.o.length; i++) g.o[i] = g.o[i].replace('fill="#fff6ea"', `fill="${e.white}"`);
}

// ---------- ears and horns
function fxPointEar(k, st, v, sd) {   // elf, long, goblin: a skin ear with a point, in place of the round one
  const t = st.ears, x = clamp(v[0], -90, 90), y = v[1], q = (a, b, c) => [x + a * sd, y + b, c || 0];
  const P = t === 'goblin' ? [q(-6, -18), q(20, -28), q(48, -36), q(86, -34, 1), q(62, -12), q(34, 6), q(14, 22), q(-4, 20), q(-10, 6)] : t === 'long' ? [q(-6, -18), q(14, -30), q(36, -48), q(68, -76, 1), q(46, -34), q(24, 4), q(6, 24), q(-8, 8)] : [q(-6, -19), q(12, -30), q(40, -52, 1), q(29, -20), q(17, 8), q(3, 24), q(-9, 8)];
  form([curve(P)], { fill: C.skin, shade: C.skinS, sh: 10, rim: C.rim, rw: 3.4, lw: k.h.lw });
  const tip = t === 'goblin' ? [66, -29] : t === 'long' ? [46, -52] : [28, -35];
  stroke([[x + 4 * sd, y + 8], [x + 6 * sd, y - 9], [x + tip[0] * sd * 0.6, y + tip[1] * 0.6], [x + tip[0] * sd, y + tip[1]]], 4.2, rgba(mixC(C.skinD, '#40101e', 0.3), 0.8), 0.05);
}
function fxSideEars(k, st, pass) {   // pass 'back' draws the ear round the far side, 'front' those in view
  if (!FX_EARS[st.ears]) return;
  for (const sd of [1, -1]) { const v = k.B(sd * 92, -6, 1.02), behind = v[2] < -0.2; if (behind === (pass === 'back') && v[2] > -0.62) fxPointEar(k, st, v, sd); }
}
function fxTopEar(k, st, sd) {
  const t = st.ears, c = st.earColor || k.H.fill, bunny = t === 'bunny', Bk = HB ? ball(k.h.yaw, k.h.pitch || 0, 100) : k.B, v = bunny ? Bk(sd * lerp(sd > 0 ? 38 : 50, 68, VW), 70, 1.04) : Bk(sd * lerp(sd > 0 ? 62 : 74, 68, VW), 52, 0.98), x = v[0], y = v[1] + 6;
  const L = bunny ? 122 : t === 'fox' ? 104 : t === 'wolf' ? 98 : 88, W = bunny ? 21 : t === 'fox' ? 38 : 33, lean = bunny ? Math.atan2(x, 130) - (sd < 0 ? 0.18 : -0.04) + k.sway * 0.003 : Math.atan2(x, -y) * 0.95;
  const d = [Math.sin(lean), -Math.cos(lean)], n = [-d[1], d[0]], at = (u, a, q) => [x + n[0] * u + d[0] * a, y + n[1] * u + d[1] * a, q || 0];
  const out = bunny ? [at(-W * 0.7, -6), at(-W, L * 0.5), at(-W * 0.78, L * 0.9), at(0, L + 4), at(W * 0.78, L * 0.9), at(W, L * 0.5), at(W * 0.7, -6)] : [at(-W, -10), at(-W * 0.88, L * 0.42), at(0, L, 1), at(W * 0.88, L * 0.42), at(W, -10), at(0, -20)];
  const P = curve(out); fxForm(k, [P], c, { sh: 10 });
  if (HB) return; g.save(); g.clip(P);
  fxFill(st.earInner || mixC(c, '#ffb4a8', 0.62), curve(bunny ? [at(-W * 0.4, 14), at(-W * 0.52, L * 0.55), at(0, L * 0.9), at(W * 0.52, L * 0.55), at(W * 0.4, 14)] : [at(-W * 0.54, 2), at(-W * 0.42, L * 0.4), at(0, L * 0.74, 1), at(W * 0.42, L * 0.4), at(W * 0.54, 2)]));
  if (t === 'fox') fxFill(mulC(c, 0.42), curve([at(-W, L * 0.64), at(0, L * 0.74), at(W, L * 0.64), at(W, L * 1.3), at(-W, L * 1.3)]));
  g.restore();
  if (!bunny) for (const u of [-0.3, 0.14]) stroke([at(W * u, 0), at(W * (u + 0.08), L * 0.14), at(W * (u + 0.26), L * 0.24)], 5, mixC(c, '#fff2de', 0.55), 0.05);
}
function fxHorn(k, st, sd) {
  const t = st.horns, c = st.hornColor || (t === 'antennae' ? '#5a4668' : '#efe2c2'), S = k.sway;
  const rings = (P, list) => { const s = sample(P, 20); for (const i of list) { const a = s[i - 1], b = s[i + 1], p = s[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = p[2] * 0.8, n = [-dy / d * r, dx / d * r]; stroke([[p[0] - n[0], p[1] - n[1]], [p[0] + dx / d * 4, p[1] + dy / d * 4], [p[0] + n[0], p[1] + n[1]]], 3.4, rgba(mixC(c, '#5a2a40', 0.6), 0.6), 0.05); } };
  if (t === 'antennae') { const v = k.B(sd * 26, 66, 1.02), o = v[0] < 0 ? -1 : 1, e = [v[0] + o * 34 + S * 0.7, v[1] - 66], P = [[v[0], v[1] + 8], [v[0] + o * 6, v[1] - 40], [e[0], e[1]]]; stroke(P, 13, INK, 0.75); stroke(P, 6.5, c, 0.7); fxForm(k, [ell(e[0], e[1], 15, 15)], st.hornColor || '#f2b63c', { sh: 6 }); fxDot('rgba(255,255,255,.8)', e[0] + 5 * LX, e[1] - 6, 4, 3); return; }
  if (t === 'oni') { const v = k.B(sd * 25, 46, 1.07), x = v[0], y = v[1]; if (v[2] < 0.15) return; fxForm(k, [curve([[x - 17, y + 8], [x - 10, y - 24], [x + sd * 5, y - 54, 1], [x + 12, y - 22], [x + 17, y + 8], [x, y + 15]])], c, { sh: 8 }); stroke([[x - 13, y - 6], [x, y - 2], [x + 13, y - 7]], 3.4, rgba(mixC(c, '#5a2a40', 0.6), 0.6), 0.05); return; }
  if (t === 'ram') { const v = k.B(sd * 56, 48, 1.06), back = sd < 0 ? -1 : 1, cx = clamp(v[0], -84, 84) + back * 14, cy = v[1] + 34, P = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, a = -Math.PI / 2 + back * (-0.7 + u * 5.1), r = 56 * (1 - 0.62 * u); P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, lerp(23, 5, u)]); }
    fxForm(k, [tube(P, 56)], c, { sh: 9 }); rings(P, [3, 6, 9, 12, 15]); return; }
  const big = t === 'curved', v = k.B(sd * (big ? 46 : 30), big ? 55 : 52, 1.07), o = v[0] < 0 ? -1 : 1, x = v[0], y = v[1] + 8;
  const P = big ? [[x, y + 6, 20], [x + o * 24, y - 22, 17], [x + o * 36, y - 54, 11], [x + o * 24, y - 82, 2.5]] : [[x, y + 4, 14], [x + o * 8, y - 18, 10], [x + o * 8, y - 36, 2.5]];
  fxForm(k, [tube(P, 40)], c, { sh: 7 }); rings(P, big ? [5, 8, 11] : [7, 11]);
}
const fxOnTop = (st, sd) => st.horns === 'oni' || st.horns === 'small' || sd < 0 || VW > 0.5;
// ---------- what hangs behind the head
function fxBack(k, h, st) {
  if (st.horns && !fxOnTop(st, 1)) fxHorn(k, st, 1);
  fxSideEars(k, st, 'back');
  if (st.mask) { const t = st.mask.type, c = st.mask.color || '#2c2a48', S = k.sway, p = k.q(-92, t === 'ninja' ? 26 : -2, 1.02);
    if (t === 'domino' || t === 'ninja' || t === 'bandana') for (const [dx, dy] of t === 'bandana' ? [[-44, 6], [-36, 30]] : [[-52, 10], [-40, 36]]) fxForm(k, [curve([[p[0] + 8, p[1] - 6], [p[0] + dx * 0.5 + S * 0.4, p[1] + dy * 0.2], [p[0] + dx + S, p[1] + dy - 6], [p[0] + dx + S * 1.1 + 8, p[1] + dy + 12], [p[0] + dx * 0.45, p[1] + dy * 0.5 + 8], [p[0] + 6, p[1] + 8]])], mulC(c, 0.88), { sh: 6 }); }
}
// ---------- under the eyes: paint and the masks the eyes look out of
function fxUnder(k, h, st, face) {
  const e = st.eyes, G = e.gap, Y = e.y;
  if (st.paint) { const t = st.paint.type || 'stripes', c = st.paint.color || '#d8433f'; g.save(); g.clip(face);
    if (t === 'tilak' || t === 'naam') indiaMark(k, st); else if (t === 'bar') fxFill(c, curve(fxQ(k, [[-92, Y + 10], [-40, Y + 15], [0, Y + 9], [40, Y + 15], [92, Y + 10], [92, Y - 14], [40, Y - 17], [0, Y - 9], [-40, Y - 17], [-92, Y - 14]], 1.02)));
    else if (t === 'star') { const p = k.B(-G, Y, 1), z = Math.cos((h.yaw - G) * D), P = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i & 1 ? 23 : 52; P.push([p[0] + Math.cos(a) * r * z, p[1] + Math.sin(a) * r, 1]); } fxFill(c, curve(P)); }
    else for (const sd of [-1, 1]) { const p = k.B(sd * 36, -24, 1); if (p[2] < 0.12) continue; const z = Math.max(0.55, p[2]); if (t === 'dots') for (const [a, b, r] of [[-18, -3, 6.6], [0, 4, 8], [18, -2, 6]]) fxDot(c, p[0] + a * z, p[1] + b, r * z, r); else for (const dy of [-6, 11]) stroke([[p[0] - sd * 20 * z, p[1] + dy + 3], [p[0] + sd * 8 * z, p[1] + dy], [p[0] + sd * 38 * z, p[1] + dy - 8]], 12, c, 0.3); }
    g.restore(); }
  if (!st.mask) return; const m = st.mask, t = m.type, c = m.color || (t === 'half' ? '#f4efe4' : '#2c2a48');
  if (t === 'domino') { const P = curve(fxQ(k, [[-G - 42, Y + 20, 1], [-G - 12, Y + 21], [-G + 12, Y + 18], [0, Y + 9], [G - 12, Y + 18], [G + 12, Y + 21], [G + 42, Y + 20, 1], [G + 24, Y - 8], [G + 5, Y - 20], [9, Y - 9], [0, Y - 5], [-9, Y - 9], [-G - 5, Y - 20], [-G - 24, Y - 8]], 1.04)); fxForm(k, [P], c, { sh: 8, rw: 3 }); }
  if (t === 'half') { const P = curve([...fxQ(k, [[4, 62], [-30, 58], [-62, 42], [-82, 16], [-72, -10], [-50, -30], [-28, -30], [-14, -20], [-7, -4], [0, Y + 4], [3, 30]], 1.02)]); fxForm(k, [P], c, { sh: 9, shade: mixC(c, '#8a6aa0', 0.3), shade2: null, rw: 3 }); }
  if (t === 'cowl') { const pts = [HX(-0.72, 0.8), HX(-1.06, 0.3), HX(-1.17, -0.4), HX(-0.88, -0.98), HX(-0.02, -1.22), HX(0.76, -1.0), HX(1.07, -0.5), HX(1.04 - 0.06 * k.s, -0.02), ...fxQ(k, [[68, -8], [G + 12, -20], [11, -11], [0, Y + 6], [-11, -11], [-G - 6, -21], [-54, -15], [-70, -28], [-70, -48]], 1.02), HX(-0.44, 0.7)];
    fxForm(k, [curve(pts)], c, { sh: 18, rw: 4.4 });
    fxForm(k, [curve(fxQ(k, [[-70, 26, 1], [-48, 50], [-20, 62], [0, 65], [20, 62], [48, 50], [70, 26, 1], [40, 41], [16, 46], [0, 45], [-16, 46], [-40, 41]], 1.1))], m.trim || '#f2c14e', { sh: 6, rw: 3 });
    stroke(fxQ(k, [[-86, 12], [-78, -18], [-66, -38]], 1.05), 4, rgba(mixC(c, '#100820', 0.5), 0.6), 0.1); }
}
// ---------- on the skin, over the eyes
function fxMarks(k, h, st) { amFaceCracks(k);
  const e = st.eyes, G = e.gap, Y = e.y;
  if (st.bags) for (const sd of [-1, 1]) { const p = k.B(sd * G, Y - 17, 1); if (p[2] < 0.15) continue; const w = 100 * e.w * p[2] ** 0.6; for (const [d, a] of [[0, 0.75], [8, 0.35]]) stroke([[p[0] - w, p[1] + d - 2], [p[0], p[1] + d + 6], [p[0] + w, p[1] + d - 2]], 4.6, rgba(mixC(C.skinD, '#4a2a72', 0.5), a), 0.1); }
  if (st.scar) { const c = mixC(C.skin, '#8a1c3a', 0.66); for (const P of [[[-G - 15, Y + 30], [-G - 11, Y + 23], [-G - 9, Y + 16]], [[-G - 6, Y - 17], [-G - 1, Y - 28], [-G + 8, Y - 40]]]) stroke(P.map(([l, a]) => fxAt(k, l, a, 1.04)), 9, c, 0.2);
    for (const [l, a] of [[-G - 12, Y + 23], [-G - 3, Y - 23], [-G + 2, Y - 32]]) stroke([fxAt(k, l - 8, a - 3, 1.05), fxAt(k, l + 8, a + 3, 1.05)], 4.4, c, 0.15); }
  if (st.stitches) for (const [a, b, n] of [[[-64, -10], [-32, -33], 4], [[14, 46], [46, 34], 3]]) { const P = [0, 0.5, 1].map(u => fxAt(k, lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 3 * Math.sin(Math.PI * u), 1.03)); stroke(P, 4.4, INK, 0.4);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, l = lerp(a[0], b[0], u), q = lerp(a[1], b[1], u) - 3 * Math.sin(Math.PI * u); stroke([fxAt(k, l - 3, q - 5, 1.03), fxAt(k, l + 3, q + 5, 1.03)], 4, INK, 0.35); } }
}
// ---------- moustaches by name
function fxMoustache(k, H, h, type) {
  const n = fxAt(k, 0, -31, 1.12), z = sd => Math.max(0.6, 1 - Math.max(0, sd * k.s) * 0.55), c = mixC(H.fill, '#ffc080', 0.15), o = { fill: c, shade: H.shade, sh: 8, rim: H.rim, rw: 3, lw: h.lw };
  if (type === 'curl') { const half = sd => { const w = z(sd), P = [[0, 0, 7], [26, 5, 8], [52, 3, 6], [68, -10, 4.5], [64, -24, 3.5], [52, -20, 2.5]].map(([x, y, r]) => [n[0] + sd * x * w, n[1] + y, r]); return tube(P, 44); }; form([half(-1), half(1)], o); return; }
  n[1] -= 4; const half = sd => { const w = z(sd) * 1.08; return curve([[n[0], n[1] - 13], [n[0] + sd * 30 * w, n[1] - 14], [n[0] + sd * 54 * w, n[1] + 2], [n[0] + sd * 72 * w, n[1] + 34, 1], [n[0] + sd * 54 * w, n[1] + 25], [n[0] + sd * 48 * w, n[1] + 40, 1], [n[0] + sd * 30 * w, n[1] + 17], [n[0] + sd * 2, n[1] + 9]]); };
  form([half(-1), half(1)], o); for (const sd of [-1, 1]) stroke([[n[0] + sd * 8, n[1] - 3], [n[0] + sd * 30 * z(sd), n[1]], [n[0] + sd * 52 * z(sd), n[1] + 20]], 4, rgba(H.line, 0.5), 0.05);
}
// ---------- at the mouth: teeth that poke out, and cloth that covers it
function fxAtMouth(k, h, st, m) {
  const mw = 100 * (0.17 + 0.09 * Math.max(0, h.smile || 0)) * Math.cos(h.yaw * D * 0.9) * (st.mouth || 1), sm = (h.smile || 0) * 10, op = h.open || 0;
  if (st.fangs) for (const sd of [-1, 1]) { const x = m[0] + sd * mw * 0.5, y = m[1] - sm * 0.05 + 1; fxShape(k, [[x - 6.5, y - 1], [x + 6.5, y - 1], [x + sd * 0.5, y + 17, 1]], '#fffaf0', 0.5); }
  if (st.tusks) for (const sd of [-1, 1]) { const x = m[0] + sd * mw * 0.82, y = m[1] - sm * 0.4 + 7 + op * 22; fxShape(k, [[x - 6 * sd, y + 2], [x - 1 * sd, y - 9], [x + 8 * sd, y - 18, 1], [x + 8 * sd, y - 5], [x + 6 * sd, y + 4], [x, y + 6]], '#fff4dc', 0.6); }
  const mt = st.mask && st.mask.type; if (mt !== 'ninja' && mt !== 'bandana') return;
  const c = st.mask.color || (mt === 'ninja' ? '#2c2a48' : '#d8433f'), jy = 76, ch = st.chin * 100 + op * 12, s = k.s;
  const top = fxQ(k, [[-92, -6], [-48, -15], [-14, -12], [0, -9], [14, -12], [48, -15], [92, -6]], 1.07);
  const low = mt === 'ninja' ? [HX(0.99 - 0.04 * s, 0.34), [(st.jaw + 0.28 * s) * 100, jy + 9 + 5 * s], [34 * s, ch + 9], [(-st.jaw + 0.23 * s) * 100, jy + 9 - 5 * s], HX(-st.cheek - 0.04 + 0.05 * s, 0.38)]
    : [HX(0.96 - 0.05 * s, 0.3), [(0.6 + 0.3 * s) * 100, jy + 8], [44 * s + 14, ch + 14], [36 * s, ch + 44, 1], [34 * s - 18, ch + 14], [(-0.6 + 0.3 * s) * 100, jy + 6], HX(-0.98, 0.26)];
  const P = curve([...top, ...low]); fxForm(k, [P], c, { sh: 14 });
  g.save(); g.clip(P);
  if (mt === 'bandana') { const r = rnd(5); for (let i = 0; i < 16; i++) fxDot(mixC(c, '#fff6e6', 0.7), -90 + (i % 6) * 36 + r() * 12, 26 + Math.floor(i / 6) * 36 + r() * 10, 4.4); }
  stroke([[top[0][0], top[0][1] + 13], [top[3][0], top[3][1] + 13], [top[6][0], top[6][1] + 13]], 3.6, rgba(mixC(c, '#100820', 0.55), 0.55), 0.1);
  g.restore();
  const y = m[1] + 4, dk = mixC(c, '#100820', 0.6);   // the mouth shows through the cloth as a fold that opens when talking
  if (op > 0.08) fxFill(dk, curve([[m[0] - mw * 0.9, y - sm * 0.4, 1], [m[0], y - 2], [m[0] + mw * 0.9, y - sm * 0.4, 1], [m[0], y + 5 + op * 20]]));
  else stroke([[m[0] - mw * 0.9, y - sm * 0.5], [m[0], y + sm * 0.25], [m[0] + mw * 0.9, y - sm * 0.5]], 4.6, dk, 0.1);
}
// cat, wolf and fox ears grow out from under the hair
function fxUnderHair(k, st) { if (FX_TOPEARS[st.ears] && st.ears !== 'bunny') for (const sd of [1, -1]) fxTopEar(k, st, sd); }
// ---------- over the hair
function fxTop(k, h, st) {
  const e = st.eyes, G = e.gap, Y = e.y, m = st.mask;
  if (m && m.type === 'ninja') { const c = m.color || '#2c2a48', P = curve(fxQ(k, [[-92, 40], [-45, 42], [0, 43], [45, 42], [92, 40], [92, 24], [45, 26], [0, 27], [-45, 26], [-92, 23]], 1.13)); fxForm(k, [P], c, { sh: 7 }); const p = k.q(-92, 31, 1.13); fxForm(k, [ell(p[0] + 3, p[1], 12, 14, -0.3)], c, { sh: 4 }); }
  if (m && m.type === 'visorband') { const c = m.color || '#3fd0e8', P = curve(fxQ(k, [[-92, Y + 14], [-40, Y + 18], [0, Y + 17], [40, Y + 18], [92, Y + 14], [92, Y - 14], [40, Y - 18], [10, Y - 16], [0, Y - 12], [-10, Y - 16], [-40, Y - 18], [-92, Y - 14]], 1.09));
    g.save(); g.globalAlpha = 0.38; fxFill(c, P); g.restore(); fxLine(P, k.h.lw * 2.2, INK); fxLine(P, k.h.lw * 0.9, c); stroke(fxQ(k, [[-52, Y + 4], [-40, Y + 11], [-14, Y + 12]], 1.1), 6, 'rgba(255,255,255,.8)', 0.1); }
  if (st.horns) for (const sd of [1, -1]) if (fxOnTop(st, sd)) fxHorn(k, st, sd);
  if (st.ears === 'bunny') for (const sd of [1, -1]) fxTopEar(k, st, sd);
  fxSideEars(k, st, 'front');
  if (st.sunglasses) { const c = st.sunglasses === true ? '#1b1a30' : st.sunglasses, lens = sd => { const p = k.B(sd * G, Y, 1.1), w = 37 * Math.max(0.4, Math.cos((sd * G + h.yaw) * D)) ** 0.8; return { p, w, P: curve([[p[0] - w, p[1] - 22], [p[0], p[1] - 26], [p[0] + w, p[1] - 22], [p[0] + w * 0.9, p[1] + 12], [p[0] + w * 0.3, p[1] + 27], [p[0] - w * 0.6, p[1] + 24], [p[0] - w * 0.98, p[1] + 4]]) }; }, a = lens(-1), b = lens(1);
    const bar = [[a.p[0] + a.w, a.p[1] - 15], [(a.p[0] + a.w + b.p[0] - b.w) / 2, a.p[1] - 21], [b.p[0] - b.w, b.p[1] - 15]]; stroke(bar, 11, INK, 0.9); stroke([[a.p[0] - a.w, a.p[1] - 16], [(a.p[0] - a.w - 92) / 2, -13], [-94, -12]], 10, INK, 0.8);
    for (const L of [a, b]) { fxFill(c, L.P); g.save(); g.clip(L.P); fxFill('rgba(150,190,255,.28)', curve([[L.p[0] - L.w * 1.2, L.p[1] + 8], [L.p[0] + L.w * 1.2, L.p[1] - 14], [L.p[0] + L.w, L.p[1] + 34], [L.p[0] - L.w, L.p[1] + 34]])); g.restore(); fxLine(L.P, 6.5, INK); stroke([[L.p[0] - L.w * 0.6, L.p[1] - 4], [L.p[0] - L.w * 0.46, L.p[1] - 16], [L.p[0] - L.w * 0.08, L.p[1] - 19]], 5.5, 'rgba(255,255,255,.9)', 0.1); } }
  if (st.eyepatch) { const c = typeof st.eyepatch === 'string' ? st.eyepatch : '#222038', p = k.B(G, Y, 1.08), w = 30 * Math.max(0.55, Math.cos((G + h.yaw) * D));
    for (const P of [[[G, Y + 12], [-6, Y + 34], [-48, Y + 38], [-92, Y + 26]], [[G + 8, Y - 6], [G + 30, Y - 12], [92, Y - 14]]]) stroke(fxQ(k, P, 1.1), 9, c, 0.85);
    fxForm(k, [curve([[p[0] - w, p[1] - 18], [p[0], p[1] - 25], [p[0] + w, p[1] - 16], [p[0] + w * 0.86, p[1] + 14], [p[0], p[1] + 28], [p[0] - w * 0.9, p[1] + 12]])], c, { sh: 8 }); }
  if (st.monocle) { const c = typeof st.monocle === 'string' ? st.monocle : '#f2c14e', p = k.B(-G, Y, 1.1), w = 33 * Math.max(0.4, Math.cos((h.yaw - G) * D)) ** 0.6, E = ell(p[0], p[1], w, 34), ch = [[p[0] - w * 0.8, p[1] + 24], [p[0] - w - 16, p[1] + 66], [p[0] - w - 8, p[1] + 104], [p[0] - w - 22, p[1] + 132]];
    stroke(ch, 7, INK, 0.9); stroke(ch, 3.6, c, 0.9); fxFill('rgba(200,240,255,.16)', E); fxLine(E, 12, INK); fxLine(E, 6, c); stroke([[p[0] - w * 0.55, p[1] - 5], [p[0] - w * 0.38, p[1] - 20], [p[0] - w * 0.02, p[1] - 25]], 5, 'rgba(255,255,255,.85)', 0.1); }
  if (st.bindi || st.tikka || st.nosering) indiaFace(k, h, st); if (st.thirdeye) dvThirdEye(k);
  if (st.gem) { const c = typeof st.gem === 'string' ? st.gem : '#8fd0ff', p = fxAt(k, 0, 37, 1.14), z = Math.max(0.6, Math.cos(h.yaw * D)), [x, y] = p;
    fxShape(k, [[x, y - 23, 1], [x + 17 * z, y, 1], [x, y + 23, 1], [x - 17 * z, y, 1]], '#f2c14e', 0.7); fxFill(c, curve([[x, y - 16, 1], [x + 11 * z, y, 1], [x, y + 16, 1], [x - 11 * z, y, 1]])); fxFill(mixC(c, '#ffffff', 0.55), curve([[x, y - 16, 1], [x + 11 * z, y, 1], [x, y, 1]])); fxDot('#ffffff', x + 3 * LX, y - 6, 3, 3.6); }
}
function fxPipe(k, h, st) {
  const m = fxAt(k, 0, st.moustache ? -46 : -40, 1.04), x = m[0] + 14 * Math.cos(h.yaw * D), y = m[1] + 3, S = [[x - 3, y], [x + 24, y + 10], [x + 42, y + 36], [x + 66, y + 34]], wood = typeof st.pipe === 'string' ? st.pipe : '#8a4a28';
  stroke(S, 15, INK, 0.85); stroke(S, 8.5, '#3a2430', 0.85);
  fxForm(k, [curve([[x + 52, y + 4], [x + 92, y + 4], [x + 90, y + 30], [x + 78, y + 46], [x + 58, y + 46], [x + 50, y + 30]])], wood, { sh: 9 });
  fxForm(k, [ell(x + 72, y + 5, 22, 7.5)], '#efd9a8', { sh: 4 }); fxDot('#4a2a30', x + 72, y + 5, 13, 3.8);
}
function fxLast(k, h, st, hat) {
  if (st.pipe) fxPipe(k, h, st);
  if (st.halo) { const c = typeof st.halo === 'string' ? st.halo : '#ffe08a', y = hat ? -186 : -160, E = ell(-4, y, 68, 19, -0.06); g.save(); g.globalAlpha = 0.28; fxLine(E, 30, c); g.restore(); fxLine(E, 17, INK); fxLine(E, 10, c); stroke([[-46, y - 9], [-6, y - 17], [34, y - 14]], 4, '#fffdf2', 0.05); }
}

// what hangs stays near upright when the head rolls (h.roll, radians, as the head is rotated): p turns about o by w
const fxHang = (k, p, o, w = 1) => { const a = -0.7 * (k.h.roll || 0) * clamp(w), c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c, ...p.slice(2)]; };
// ---------- long beards
const fxBeardTop = (k, h) => { const q = (l, t, r) => { const p = k.B(clamp(l, -118, 92 - h.yaw), t, r); return [p[0], p[1]]; }; return [q(-86, 12, 1.03), q(-84, -14, 1.10)]; };
const fxBeardRim = (k, h) => { const q = (l, t, r) => { const p = k.B(clamp(l, -118, 92 - h.yaw), t, r); return [p[0], p[1]]; }; return [q(76, -12, 1.06), q(72, 12, 1.0), q(58, -18, 1.0), q(32, -28, 1.02), q(0, -26, 1.04), q(-32, -28, 1.02), q(-62, -18, 1.0)]; };
BEARDS.long = (k, H, h) => { const s = k.s, x = 36 * s, o = (h.open || 0) * 14, S = k.sway, L = h.beardLength || 1;
  const hg = p => fxHang(k, L > 1 ? [p[0], p[1] > 100 ? 100 + (p[1] - 100) * L : p[1], ...p.slice(2)] : p, [x, 80], (p[1] - 80) / 90);
  form([curve([...fxBeardTop(k, h), [-102, 62], ...[[-96, 110 + o], [x - 70 + S * 0.3, 158 + o], [x - 46 + S * 0.6, 206 + o], [x - 14 + S * 0.8, 214 + o], [x + 6 + S, 252 + o, 1], [x + 24 + S * 0.8, 210 + o], [x + 52 + S * 0.6, 194 + o], [x + 64 + S * 0.3, 148 + o], [100, 108 + o]].map(hg), [106 - 10 * s, 58], ...fxBeardRim(k, h)])], { fill: H.fill, shade: H.shade, shade2: H.shade2, sh: 24, rim: H.rim, rw: 4.4, lw: h.lw });
  for (const [a, b, e] of [[-66, 64, -1], [-36, 110, -1], [14, 126, 1], [52, 92, 1], [-6, 164, 1], [24, 176, 0]]) stroke([[a + x * 0.4 - e * 4, b - 24 + o * 0.5], [a + x * 0.5 + e * 9, b + o * 0.5], [a + x * 0.6 + S * 0.4, b + 30 + o]].map(hg), 4.6, rgba(H.line, 0.55), 0.05); };
BEARDS.braided = (k, H, h) => { const s = k.s, x = 34 * s, o = (h.open || 0) * 12, S = k.sway;
  form([curve([...fxBeardTop(k, h), [-106, 66], [-98, 104 + o], [x - 52, 132 + o], [x - 12, 130 + o], [x, 146 + o, 1], [x + 12, 130 + o], [x + 54, 128 + o], [101, 100 + o], [108 - 12 * s, 58], ...fxBeardRim(k, h)])], { fill: H.fill, shade: H.shade, shade2: H.shade2, sh: 22, rim: H.rim, rw: 4.4, lw: h.lw });
  for (const [a, b, e] of [[-64, 68, -1], [-28, 102, -1], [30, 102, 1], [66, 70, 1]]) stroke([[a - e * 5, b - 22], [a + e * 8, b], [a, b + 20]], 4.4, rgba(H.line, 0.55), 0.05);
  const fk = { put: (P, p = {}) => form(P, { fill: H.fill, shade: H.shade, sh: 8, rim: H.rim, rw: 3, lw: h.lw, ...p }), sway: S, h };
  for (const sd of [-1, 1]) plait(fk, [[x + sd * 34, 116 + o], [x + sd * 46 + S * 0.4, 158 + o], [x + sd * 46 + S * 0.8, 194 + o]].map(p => fxHang(k, p, [x + sd * 34, 116 + o])), 19, '#f2b63c'); };
// 7-body.js calls this in the head frame after the near arm, so a long beard lies over it. Nothing for any other face.
function beardOver(h, st, hr) {
  if ((st.beard !== 'long' && st.beard !== 'braided') || st.kind || st.beast) return;
  const k = hairKit(h, hr), H = HAIRC(st.beardColor || hr.color || '#5a3420'), m = fxAt(k, 0, -49, 1.06), a = h.roll || 0, c = Math.cos(a), s = Math.sin(a);
  g.save(); g.clip(curve([[-400, 46], [400, 46], [400, st.beardLength > 1 ? 900 : 500], [-400, st.beardLength > 1 ? 900 : 500]].map(([x, y]) => [x * c + y * s, y * c - x * s, 1])));   // below the nose only
  // hair that hangs in front of the beard stays in front: its outlines are collected (the drawing is thrown away) and cut out
  const low = [], n = g.o.length, front = (HAIR[hr.style] || HAIR.short).front; if (front) front({ ...k, put: P => low.push(...P), glints() {}, part() {} }); g.o.length = n;
  for (const P of low) if (P.bb && P.bb[3] > 46) g.clip({ d: HUGE + P.d }, 'evenodd');
  BEARDS[st.beard](k, H, st.beardLength ? { ...h, beardLength: st.beardLength } : h);
  (typeof st.moustache === 'string' ? fxMoustache : moustache)(k, H, h, typeof st.moustache === 'string' ? st.moustache : 1);
  mouthOn(m, { ...h, open: Math.max(h.open || 0, 0.16) }, { ...st, lips: null, mouth: 0.9 }, h.lw); fxAtMouth(k, h, st, m); if (st.pipe) fxPipe(k, h, st);
  g.restore();
}

// ---------- more hair
const fxScalp = () => curve([HX(0, -1.01), HX(-0.73, -0.73), HX(-0.99, -0.08), HX(-0.8, 0.34), HX(0, 0.5), HX(0.97, -0.02), HX(0.98, -0.3), HX(0.73, -0.73)]);   // a shaved head shows no hair outside the skull
const fxTail = (k, pts) => { k.put([curve(pts)]); };
Object.assign(HAIR, {
  bowl: { back(k) { headBack(k, 0.4); }, front(k) { const q = k.q, P = [curve([HX(-0.98, 0.5), HX(-1.19, 0.1), HX(-1.14, -0.55), HX(-0.72, -1.08), HX(0.02, -1.25), HX(0.74, -1.06), HX(1.13, -0.52), [...q(70, 12, 1.09), 1], q(46, 28, 1.11), q(16, 30, 1.12), q(-14, 30, 1.12), q(-44, 26, 1.11), q(-62, 12, 1.1), q(-72, -20, 1.09), HX(-0.78, 0.5)])]; k.put(P); k.glints(P); k.part([[30, 24, 34], [-4, -8, 34], [-38, -46, 30]]); } },
  topknot: { back(k) { headBack(k, 0.2); }, front(k) { const q = k.q, S = k.sway * 0.5, v = VW * 26, P = [curve([HX(-1.07, 0.18), HX(-1.1, -0.45), HX(-0.72, -0.98), HX(0, -1.14), HX(0.7, -0.96), HX(1.03, -0.45), q(64, 22, 1.04), q(36, 46, 1.05), q(8, 50, 1.06), q(-20, 47, 1.05), q(-46, 38, 1.05), q(-64, 14, 1.04), q(-76, -18, 1.04), HX(-0.84, 0.3)])];
      k.put(P); for (const l of [-46, -16, 16, 44]) stroke([q(l, 48, 1.08), q(l * 0.6 - 16, 68, 1.1), [-26 + v, -108]], 3.4, rgba(k.H.line, 0.55), 0.05);
      k.put([curve([[-40 + v, -120], [-74 + v, -138], [-86 + v + S, -168], [-58 + v + S, -178], [-26 + v, -162], [-12 + v, -134], [-18 + v, -114]])]);
      const c = fabric(k.st.tie || '#e8623f'); form([ell(-30 + v, -116, 25, 11, -0.16)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); stroke([[-58 + v, -150], [-46 + v, -146], [-34 + v, -130]], 4, rgba(k.H.line, 0.6), 0.1); } },
  sidecut: { back(k) { k.put([k.backMass(0.55, 1.08)], { fill: k.H.shade, shade: k.H.line, shade2: null }); }, front(k) { const q = k.q, S = k.sway;
      const sh = curve([HX(-1.04, 0.05), HX(-1.06, -0.52), HX(-0.66, -1.0), HX(0, -1.12), q(10, 66, 1.05), q(-14, 50, 1.02), q(-48, 40, 1.02), q(-66, 14, 1.02), q(-78, -14, 1.02), HX(-0.88, 0.22)]); g.save(); g.clip(fxScalp()); g.globalAlpha = 0.5; fxFill(k.H.fill, sh); g.restore();
      const r = rnd(3); g.save(); g.clip(fxScalp()); g.clip(sh); for (let i = 0; i < 44; i++) { const x = -108 + r() * 96, y = -104 + r() * 112; stroke([[x, y], [x + 4, y - 5]], 2.6, rgba(k.H.line, 0.55), 0.3); } g.restore();
      const P = [curve([[-62, -104], [-10, -134], [52, -128], [98, -96], [116, -42], [110 + S * 0.3, 14], [120 + S, 66, 1], [88 + S * 0.5, 40], [76, 2], q(46, 22, 1.1), q(12, 34, 1.11), q(-20, 48, 1.11), q(-30, 66, 1.08)])]; k.put(P);
      for (const [a, b, c] of [[[-46, -106], [30, -112], [98, -44]], [[-34, -88], [28, -78], [80, -30]], [[0, -126], [74, -108], [108, -20]]]) stroke([a, b, c], 3.4, rgba(k.H.line, 0.55), 0.05); stroke([[0, -117], [42, -106], [68, -84]], 9, k.H.glint, 0.05); } },
  flame: { tongue(x, y, tx, ty, w, lean = 0) { const dx = tx - x, dy = ty - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w; return curve([[x + nx, y + ny], [x + dx * 0.4 + nx * (1 + lean), y + dy * 0.4 + ny * (1 + lean)], [tx, ty, 1], [x + dx * 0.5 - nx * (0.55 - lean), y + dy * 0.5 - ny * (0.55 - lean)], [x - nx, y - ny]]); },
    cols(k) { const a = k.st.color && k.st.color !== '#4a2c22' ? k.st.color : '#f2622a'; return [a, k.st.tie || '#ffd04a']; },
    back(k) { const [a] = HAIR.flame.cols(k), T = HAIR.flame.tongue, S = k.sway; fxForm(k, [T(-70, -30, -168 + S, -86, 40, 0.5), T(-80, 6, -158 + S, -4, 32, 0.4), T(-30, -80, -112 + S * 0.8, -178, 42, 0.4), T(20, -90, -10 + S * 0.6, -206, 44, -0.4), T(60, -70, 112 + S * 0.4, -150, 32, -0.3)], a, { shade: mixC(mulC(a, 0.82), '#a02060', 0.3), shade2: null }); },
    front(k) { const [a, b] = HAIR.flame.cols(k), T = HAIR.flame.tongue, S = k.sway, q = k.q;
      fxForm(k, [k.cap(46, -0.06), T(-62, -80, -112 + S * 0.7, -152, 34, 0.4), T(-14, -96, -38 + S * 0.8, -196, 40, 0.45), T(36, -94, 52 + S * 0.6, -178, 36, -0.4), T(70, -74, 108 + S * 0.4, -126, 24, -0.3)], a, { shade: mixC(mulC(a, 0.84), '#a02060', 0.25), shade2: null, rim: mixC(a, '#ffe070', 0.7) });
      fxFill(b, curve([q(50, 56, 1.1), [52 + S * 0.4, -130, 1], q(24, 60, 1.1), [0 + S * 0.6, -162, 1], [-16, -108], [-46 + S * 0.6, -146, 1], q(-34, 54, 1.1), [-86 + S * 0.4, -112, 1], q(-62, 40, 1.08), q(-30, 50, 1.09), q(0, 46, 1.09), q(30, 52, 1.09)])); } },
  drill: { curl(k, x, y, z) { const S = k.sway, P = []; for (let i = 0; i < 5; i++) { const u = i / 4, w = (34 - 17 * u) * z, cx = x + S * u * 0.9, cy = y + i * 33 * z; P.push(curve([[cx - w, cy - 14], [cx - w * 0.2, cy - 17], [cx + w * 0.9, cy - 2], [cx + w, cy + 16], [cx + w * 0.2, cy + 26], [cx - w * 0.85, cy + 12]])); } for (let i = 4; i >= 0; i--) k.put([P[i]], { sh: 10 }); const e = [x + S * 0.9, y + 148 * z]; k.put([curve([[e[0] - 11, e[1]], [e[0] + 12, e[1]], [e[0] + 3 + S * 0.2, e[1] + 30 * z, 1]])], { sh: 5 }); },
    place(k, sd) { const b = k.B(sd * 94, 10, 1.1); HAIR.drill.curl(k, clamp(b[0], -106, 106) + (sd < 0 ? -10 : 10), b[1] + 12, 1); },
    back(k) { headBack(k, 0.3); HAIR.drill.place(k, 1); if (VW > 0.5) HAIR.drill.place(k, -1); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 13, 20), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); if (VW <= 0.5) HAIR.drill.place(k, -1); const c = fabric(k.st.tie || '#e8623f'); for (const sd of VW > 0.5 ? [-1, 1] : [-1]) { const b = k.B(sd * 94, 10, 1.1); form([ell(clamp(b[0], -106, 106) + sd * 8, b[1] + 6, 19, 11, sd * 0.4)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); } } },
  heroic: { back(k) { const S = k.sway; k.put([curve([[-20, -112], [-92, -150], [-196 + S, -146, 1], [-138, -96], [-214 + S, -52, 1], [-134, -40], [-184 + S * 1.2, 40, 1], [-104, 8], [-118 + S * 0.8, 88, 1], [-66, 30], [-30, -30]])], { fill: k.H.shade, shade: k.H.line, shade2: null }); },
    front(k) { const S = k.sway * 0.7, q = k.q, P = [curve([HX(-0.9, 0.28), HX(-1.1, -0.1), [-158 + S, -40, 1], [-112, -68], [-190 + S, -112, 1], [-104, -112], [-140 + S, -182, 1], [-52, -142], [-34 + S, -214, 1], [18, -146], [96 + S, -184, 1], [82, -118], [128 + S * 0.5, -96, 1], [98, -66], HX(1.02, -0.3), q(66, 26, 1.08), [...q(46, 52, 1.1), 1], q(30, 40, 1.1), [...q(8, 20, 1.13), 1], q(-4, 46, 1.11), [...q(-34, 34, 1.11), 1], q(-42, 52, 1.09), q(-62, 26, 1.06), q(-70, -6, 1.06), q(-82, -26, 1.04)])];
      k.put(P); k.glints(P); for (const L of [[[28, -116], [-30, -126], [-88, -156]], [[0, -84], [-60, -92], [-136, -108]], [[-30, -54], [-82, -54], [-134, -46]], [[52, -112], [52, -138], [76, -156]]]) stroke(L, 4, rgba(k.H.line, 0.6), 0.05); } },
  twintails: { tail(k, sd) { const b = k.B(sd * 88, 34, 1.08), o = sd < 0 ? -1 : 1, x = clamp(b[0], -104, 104), y = b[1], S = k.sway, L = (k.st.length || 2.5) * 100;
      fxTail(k, [[x - o * 12, y - 22], [x + o * 34, y - 26], [x + o * 72 + S * 0.3, y + 24], [x + o * 68 + S * 0.7, y + L * 0.45], [x + o * 86 + S * 1.1, y + L * 0.78], [x + o * 74 + S * 1.5, y + L, 1], [x + o * 48 + S, y + L * 0.74], [x + o * 30 + S * 0.6, y + L * 0.4], [x + o * 20 + S * 0.2, y + 34], [x - o * 8, y + 16]].map(p => fxHang(k, p, [x, y], (p[1] - y) / 70)));
      stroke([[x + o * 34, y], [x + o * 52 + S * 0.5, y + L * 0.3], [x + o * 56 + S, y + L * 0.62]].map(p => fxHang(k, p, [x, y], (p[1] - y) / 70)), 4.4, rgba(k.H.line, 0.55), 0.05); const c = fabric(k.st.tie || '#e8623f'); form([ell(x + o * 8, y - 6, 14, 20, o * 0.6)], { fill: c[0], shade: c[1], sh: 6, lw: k.h.lw }); },
    back(k) { headBack(k); HAIR.twintails.tail(k, 1); if (VW > 0.5) HAIR.twintails.tail(k, -1); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 11, 30), k.side(74, 4, 9, 40), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); if (VW <= 0.5) HAIR.twintails.tail(k, -1); } },
  odango: { bun(k, sd) { const v = k.B(sd * lerp(56, 62, VW), 58, 1.2), x = v[0], y = v[1] - 6, e = ell(x, y, 39, 37); k.put([e], { sh: 12 }); stroke([[x - 24, y - 6], [x - 4, y - 24], [x + 20, y - 12], [x + 16, y + 12], [x - 4, y + 12], [x - 8, y - 2]], 4.4, rgba(k.H.line, 0.55), 0.1); const c = fabric(k.st.tie || '#e8623f'), a = Math.atan2(y, x); form([ell(x - Math.cos(a) * 30, y - Math.sin(a) * 30, 9, 27, a)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); },
    back(k) { headBack(k, 0.2); if (VW <= 0.5) HAIR.odango.bun(k, 1); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 10, 34), k.side(74, 4, 8, 34), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); if (VW > 0.5) HAIR.odango.bun(k, 1); HAIR.odango.bun(k, -1); } },
  mohawk: { back(k) { }, front(k) { const q = k.q, S = k.sway * 0.6;
      const sh = curve([HX(-1.03, 0.02), HX(-1.04, -0.5), HX(-0.64, -0.96), HX(0.02, -1.08), HX(0.66, -0.92), HX(0.98, -0.46), q(56, 34, 1.01), q(14, 50, 1.01), q(-30, 46, 1.01), q(-62, 18, 1.01), q(-78, -16, 1.01), HX(-0.86, 0.18)]); g.save(); g.clip(fxScalp()); g.globalAlpha = 0.34; fxFill(k.H.fill, sh); g.restore();
      const side = [[...q(2, 46, 1.04), 0], [76 + S * 0.3, -150, 1], [38, -116], [32 + S, -196, 1], [-4, -124], [-44 + S, -204, 1], [-52, -118], [-118 + S, -168, 1], [-88, -92], [-160 + S, -84, 1], [-100, -48], [-138 + S, -4, 1], [-90, -6], [-84, -44], [-62, -82], [-20, -100], q(-6, 58, 1.06)];
      const front = [[...q(-13, 46, 1.04), 0], [-44 + S, -130, 1], [-22, -128], [-36 + S, -178, 1], [-10, -152], [0 + S, -212, 1], [12, -152], [36 + S, -178, 1], [22, -128], [44 + S, -130, 1], q(13, 46, 1.04), q(6, 52, 1.05), q(0, 50, 1.05), q(-6, 52, 1.05), q(-8, 50, 1.05), q(-10, 48, 1.05), q(-12, 46, 1.05)];
      const P = [curve(side.map((p, i) => [lerp(p[0], front[i][0], VW), lerp(p[1], front[i][1], VW), p[2] || 0]))]; k.put(P, { sh: 12 }); for (const i of [3, 5, 7]) stroke([[side[i][0] * (1 - VW) * 0.9 + front[i][0] * VW * 0.8, lerp(side[i][1], front[i][1], VW) * 0.92], [lerp(side[i + 1][0] * 0.8, 0, VW), lerp(side[i + 1][1], -110, VW) * 0.95]], 4, k.H.glint, 0.05); } },
  snakes: { col(k) { return k.st.color && k.st.color !== '#4a2c22' ? k.st.color : '#5cb466'; },
    snake(k, pts, c, look) { const P = pts.map((p, i) => [p[0] + k.sway * 0.12 * i, p[1], lerp(16, 10.5, i / (pts.length - 1))]); fxForm(k, [tube(P, 40)], c, { sh: 7 });
      const e = P[P.length - 1], a = P[P.length - 2], d = Math.atan2(e[1] - a[1], e[0] - a[0]) * 0.4 + (e[0] < a[0] ? (Math.atan2(e[1] - a[1], e[0] - a[0]) > 0 ? 1 : -1) * Math.PI * 0.6 : 0), hx = e[0] + Math.cos(d) * 9, hy = e[1] + Math.sin(d) * 9, f = Math.cos(d) < 0 ? -1 : 1;
      if (look) { stroke([[hx + f * 16, hy + 5], [hx + f * 29, hy + 8], [hx + f * 36, hy + 5]], 4.4, '#e8485a', 0.3); }
      fxForm(k, [ell(hx, hy, 19, 15, d * 0.3)], c, { sh: 6 }); if (!look) return; for (const [dx, r] of [[-4, 6.4], [10, 5.8]]) { fxDot(INK, hx + f * dx, hy - 5, r + 1.6); fxDot('#fff6ea', hx + f * dx, hy - 5, r); fxDot(INK, hx + f * (dx + 1.6), hy - 4.4, r * 0.55); fxDot('#ffffff', hx + f * (dx + 2.6), hy - 6, 1.7); } stroke([[hx + f * 2, hy + 7], [hx + f * 10, hy + 10], [hx + f * 17, hy + 5]], 2.6, INK, 0.1); },
    back(k) { const c = HAIR.snakes.col(k), d = mixC(mulC(c, 0.8), '#20506a', 0.2), N = HAIR.snakes.snake; k.put([curve([HX(-0.3, -1.1), HX(-1.1, -0.6), HX(-1.16, 0.2), HX(-0.6, 0.6), HX(0.2, -0.2)])], { fill: mulC(c, 0.66), shade: mulC(c, 0.5), shade2: null });
      N(k, [[-80, 10], [-134, 34], [-132, 80], [-166, 100]], d, 1); N(k, [[-90, -30], [-148, -34], [-156, 10], [-192, 16]], d, 1); N(k, [[-70, -70], [-104, -122], [-150, -108], [-176, -136]], d, 1); N(k, [[60, -70], [110, -96], [112, -144], [148, -156]], d, 1); N(k, [[86, -20], [128, 0], [120, 48], [150, 66]], d, 1); },
    front(k) { const c = HAIR.snakes.col(k), N = HAIR.snakes.snake, P = [k.cap(46, -0.04)]; fxForm(k, P, c, { sh: 16 });
      N(k, [[20, -104], [24, -150], [62, -160], [66, -190]], c, 1); N(k, [[-34, -104], [-60, -146], [-30, -176], [-52, -206]], c, 1); N(k, [[64, -84], [104, -96], [112, -68], [130, -74]], c, 1); N(k, [[-70, -74], [-112, -90], [-112, -52], [-138, -54]], c, 1);
      for (const [l, a] of [[-44, 62], [-12, 70], [22, 62], [-62, 44], [46, 50], [4, 56]]) { const p = k.q(l, a, 1.12); stroke([[p[0] - 9, p[1] - 3], [p[0], p[1] + 5], [p[0] + 9, p[1] - 3]], 3.4, rgba(mulC(c, 0.45), 0.7), 0.1); }
      N(k, [[-72, -12], [-100, 16], [-88, 52], [-106, 80]], c, 1); } },
});

// ---------- whole other heads. All keep eyes that blink and look, brows and a mouth that talks
const fxEyes = (k, h, e, fn, gap = e.gap, lat = e.y) => { for (const sd of [1, -1]) { const L = gap * sd, p = k.B(L, lat, 0.98), z = Math.cos((L + h.yaw) * D); if (p[2] < 0.12) continue; fn(p, sd, z, { side: sd, blink: h.blink || 0, happy: h.happy || 0, wide: h.wide || 0, look: h.look || [0, 0], pupil: 0.5, c1: e.c[0], c2: e.c[1], c3: e.c[2] }); } };
const fxBrows = (k, h, st, c, o = {}) => { const up = (h.brow || 0) * 8, tl = h.browTilt || 0, b = st.brow, lift = o.lift || 0; for (const sd of o.sides || [-1, 1]) { const L = st.eyes.gap * sd, p = k.B(L, st.eyes.y, 0.98); if (p[2] < 0.12) continue; const bl = b.y + up + lift, d = o.w || b.w; stroke([fxAt(k, L - d * sd, bl - 1 + 6 * tl, o.r || 1.04), fxAt(k, L, bl + 3, (o.r || 1.04) + 0.01), fxAt(k, L + d * sd, bl - 3 - 5 * tl, o.r || 1.04)], o.t || b.t, c, 0.3); } };
const fxSkew = k => curve([HX(0, -1), HX(-0.74, -0.74), HX(-1.02, -0.06), HX(-0.92 + 0.05 * k.s, 0.4), HX(-0.54 + 0.26 * k.s, 0.78), [34 * k.s, 100], HX(0.56 + 0.24 * k.s, 0.8), HX(0.92 + 0.03 * k.s, 0.38), HX(0.98 - 0.05 * k.s, -0.05), HX(0.74, -0.74)]);
const fxBlush = (k, c, a) => { for (const l of [-44, 44]) { const p = k.B(l, -22); if (p[2] < 0.1) continue; const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 26); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(p[0] - 30, p[1] - 30, 60, 60); } };
const HEADS = {
  skull(k, h, st) {
    const c = st.color || '#f4ebd8', T = fxToned(c, { shade: mixC(c, '#8a5a86', 0.34), shade2: mixC(c, '#a87898', 0.18) }), s = k.s, op = h.open || 0, drop = op * 24, e = st.eyes, glow = typeof e.glow === 'string' ? e.glow : st.glow || '#8ff0ff', mx = 40 * s;
    const jaw = curve([[mx - 58, 62 + drop * 0.4], [mx - 52, 98 + drop], [mx - 26, 116 + drop], [mx + 26, 116 + drop], [mx + 52, 98 + drop], [mx + 58, 62 + drop * 0.4], [mx, 78 + drop * 0.5]]);
    fxForm(k, [jaw], c, { ...T, sh: 10 });
    if (op > 0.05) fxFill('#3a1c3c', curve([[mx - 44, 66], [mx, 62], [mx + 44, 66], [mx + 38, 84 + drop], [mx, 90 + drop], [mx - 38, 84 + drop]]));
    fxForm(k, [curve([HX(0, -1.12), HX(-0.76, -0.86), HX(-1.08, -0.2), HX(-0.98, 0.3), [(-0.7 + 0.3 * s) * 100, 46], [mx - 54, 62], [mx - 46, 78], [mx, 80], [mx + 46, 78], [mx + 54, 62], [(0.78 + 0.22 * s) * 100, 46], HX(1.02 - 0.03 * s, 0.14), HX(1.04 - 0.02 * s, -0.3), HX(0.76, -0.86)])], c, { ...T, sh: 24, rw: 4.4 });
    if (HB) { const L = rgba('#7a5a7a', 0.6); stroke([[-8, -108], [2, -84], [-7, -66], [3, -46], [-3, -30]], 3.8, L, 0.1); stroke([[-82, -2], [-52, -18], [-26, -14], [-3, -30], [24, -14], [52, -18], [84, -2]], 3.8, L, 0.1); return; }
    const teeth = (y, hh, dy) => { const sm = (h.smile || 0) * 7; for (let i = -2; i <= 2; i++) { const x = mx + i * 17, yy = y - sm * (i * i) / 4 + dy; fxShape(k, [[x - 7.6, yy, 1], [x + 7.6, yy, 1], [x + 7, yy + hh], [x, yy + hh + 3], [x - 7, yy + hh]], '#fffaf0', 0.45); } };
    teeth(66, 13, 0); teeth(96, -13, drop * 0.92 - 2);
    const n = k.B(0, -19, 1.04); fxFill('#3a2448', curve([[n[0], n[1] - 7], [n[0] + 6, n[1] - 12], [n[0] + 13, n[1] - 3], [n[0], n[1] + 14, 1], [n[0] - 13, n[1] - 3], [n[0] - 6, n[1] - 12]]));
    fxEyes(k, h, e, (p, sd, z, o) => { const w = 31 * z ** 0.7, H = 34 * (1 + 0.1 * o.wide), x = p[0], y = p[1], E = ell(x, y, w, H, sd * -0.08); fxFill('#2a1a3e', E); fxLine(E, k.h.lw * 1.1, INK);
      g.save(); g.clip(E);
      const ix = x + o.look[0] * w * 0.4, iy = y + o.look[1] * H * 0.3 + 3;
      if (o.happy > 0.3) stroke([[ix - w * 0.6, iy + 6], [ix, iy - 10], [ix + w * 0.6, iy + 6]], 9, glow, 0.3);
      else { g.globalAlpha = 0.34; fxDot(glow, ix, iy, w * 0.62, H * 0.56); g.globalAlpha = 1; fxDot(glow, ix, iy, w * 0.37, H * 0.34); fxDot('#ffffff', ix + w * 0.12, iy - H * 0.11, w * 0.13, H * 0.11); }
      if (o.blink > 0.04) { const yy = y - H - 4 + o.blink * H * 1.45; fxFill(c, curve([[x - w - 8, y - H - 12, 1], [x + w + 8, y - H - 12, 1], [x + w + 8, yy - 6], [x, yy + 6], [x - w - 8, yy - 6]])); stroke([[x - w - 4, yy - 6], [x, yy + 6], [x + w + 4, yy - 6]], 6, INK, 0.5); }
      g.restore(); });
    fxBrows(k, h, st, mixC(c, '#3a1c4a', 0.62), { t: 7.5, lift: 6, w: 14 });
    stroke([fxAt(k, -20, 66, 1.08), fxAt(k, -12, 54, 1.08), fxAt(k, -18, 48, 1.08), fxAt(k, -11, 38, 1.08)], 3.6, rgba('#6a4a6a', 0.7), 0.1);
    for (const sd of [-1, 1]) { const p = k.B(sd * 56, -26, 1.02); if (p[2] > 0.1) stroke([[p[0] - 9 * sd, p[1] + 7], [p[0] + 2 * sd, p[1] + 3], [p[0] + 9 * sd, p[1] - 6]], 3.6, rgba('#7a5a7a', 0.6), 0.1); }
  },
  pumpkin(k, h, st) {
    const c = st.color || '#f08a2a', T = fxToned(c, { shade: mixC(mulC(c, 0.8), '#a02a50', 0.3), shade2: mixC(mulC(c, 0.92), '#c04a40', 0.2), rim: mixC(c, '#ffe27a', 0.75) }), s = k.s, lit = st.glow || '#ffe27a', op = h.open || 0, mx = 46 * s, dark = '#8a3418';
    fxForm(k, [curve([[-14, -100], [-20, -136], [-6 + k.sway * 0.2, -158], [14 + k.sway * 0.2, -152], [8, -132], [16, -100]])], st.stem || '#6f8f3a', { sh: 7 });
    fxForm(k, [curve([[10, -110], [40, -134], [74, -126], [60, -112], [72, -98], [40, -100]])], '#5fa04a', { sh: 6 });
    fxForm(k, [curve([[0, -100], [-48, -113], [-96, -86], [-120, -22], [-112, 50], [-72, 96], [-28, 104], [0, 97], [28, 104], [72, 96], [112, 50], [120, -22], [96, -86], [48, -113]])], c, { ...T, sh: 26, rw: 4.6 });
    for (const [a, b] of [[-48, -88], [48, -88], [-4, -22], [-2, 24]]) { const x = a + 14 * s; stroke(Math.abs(a) > 20 ? [[x * 0.8, -103], [x * 1.6, -46], [x * 1.75, 24], [x, 92]] : [[b * 0.5 + 10 * s, -98], [b * 0.8 + 12 * s, -74], [b * 0.7 + 14 * s, -56]], 4.6, rgba(dark, 0.45), 0.05); }
    if (HB) { stroke([[2, -98], [-4, -40], [-4, 30], [0, 94]], 4.6, rgba(dark, 0.45), 0.05); fxDot('rgba(255,250,210,.55)', 58, -76, 16, 8, 0.6); return; }
    for (const a of [-1, 1]) stroke([[a * 4 + mx * 0.5, 82], [a * 8 + mx * 0.4, 96]], 4, rgba(dark, 0.45), 0.1);
    const carve = (pts, fill) => { const P = curve(pts); fxLine(P, 12, dark); fxLine(P, 3.4, INK); fxFill(fill, P); return P; };
    fxEyes(k, h, st.eyes, (p, sd, z, o) => { const w = 27 * z ** 0.7, x = p[0], y = p[1] + 2, open = 1 - o.blink, H = 30 * (1 + 0.12 * o.wide) * Math.max(0.08, open);
      if (open < 0.18 || o.happy > 0.3) { const P = [[x - w, y + 8], [x, y + (o.happy > 0.3 ? -10 : 14)], [x + w, y + 8]]; stroke(P, 15, dark, 0.5); stroke(P, 7, lit, 0.4); return; }
      const P = carve([[x - w, y + H * 0.66, 1], [x - w * 0.62, y - H * 0.38], [x, y - H, 1], [x + w * 0.62, y - H * 0.38], [x + w, y + H * 0.66, 1], [x, y + H * 0.86]], lit);
      g.save(); g.clip(P); const ix = x + o.look[0] * w * 0.45, iy = y + o.look[1] * H * 0.3 + H * 0.14; fxDot('#fff6c0', ix, iy, w * 0.66, H * 0.62); fxDot('#4a1c28', ix, iy, w * 0.34, H * 0.4); fxDot('#ffffff', ix + w * 0.14, iy - H * 0.14, w * 0.12, H * 0.12); g.restore(); });
    const n = k.B(0, -17, 1.08); carve([[n[0], n[1] - 10, 1], [n[0] + 11, n[1] + 9, 1], [n[0] - 11, n[1] + 9, 1]], lit);
    const sm = (h.smile || 0) * 14, mw = 56 * Math.cos(h.yaw * D * 0.8), y = 56, o2 = op * 30, M = carve([[mx - mw - 8, y - sm, 1], [mx - mw * 0.5, y + 2 - sm * 0.2], [mx - mw * 0.3, y + 4, 1], [mx - mw * 0.18, y + 13, 1], [mx - mw * 0.02, y + 5, 1], [mx + mw * 0.4, y + 2 - sm * 0.2], [mx + mw + 8, y - sm, 1], [mx + mw * 0.62, y + 17 + o2 * 0.7], [mx + mw * 0.3, y + 22 + o2, 1], [mx + mw * 0.18, y + 13 + o2, 1], [mx + mw * 0.02, y + 24 + o2, 1], [mx - mw * 0.62, y + 17 + o2 * 0.7]], lit);
    g.save(); g.clip(M); fxDot('#fff6c0', mx, y + 20 + o2 * 0.6, mw * 0.7, 10 + o2 * 0.4); g.restore();
    fxBrows(k, h, st, dark, { t: 9, lift: 4, r: 1.08 });
    fxDot('rgba(255,250,210,.55)', 58 + 14 * s, -76, 16, 8, 0.6);
  },
  robot(k, h, st) {
    const c = st.color || '#a8bcd0', scr = st.screen || '#20264a', lit = st.glow || (typeof st.eyes.glow === 'string' ? st.eyes.glow : '#6ff5e0'), dome = st.shape === 'dome', s = k.s, T = { shade: mixC(mulC(c, 0.68), '#3a2a72', 0.3), shade2: mixC(mulC(c, 0.84), '#4a3a82', 0.2), rim: mixC(c, '#fff0c8', 0.7) };
    const ant = [[0, -100], [-2 + k.sway * 0.35, -128], [-6 + k.sway * 0.8, -150]]; stroke(ant, 13, INK, 0.9); stroke(ant, 6.5, mixC(c, '#3a2a62', 0.3), 0.9); fxForm(k, [ell(ant[2][0], ant[2][1] - 6, 15, 15)], st.antenna || '#ff6a5a', { sh: 6 }); fxDot('rgba(255,255,255,.85)', ant[2][0] + 5 * LX, ant[2][1] - 11, 4, 3);
    const ear = sd => { const v = k.B(sd * 98, -4, 1.07), x = clamp(v[0], -112, 112); return ell(x, v[1], 17, 29); };
    for (const sd of [-1, 1]) { const v = k.B(sd * 98, -4, 1); if (v[2] < -0.05 || VW > 0.5) fxForm(k, [ear(sd)], mixC(c, '#3a2a62', 0.18), { ...{}, sh: 7 }); }
    const shell = dome ? [[-100, 62, 1], [-105, -2], [-90, -68], [-52, -104], [0, -116], [52, -104], [90, -68], [105, -2], [100, 62, 1], [60, 88], [0, 94], [-60, 88]] : [[-104, -60], [-90, -96], [-50, -108], [0, -110], [50, -108], [90, -96], [104, -60], [106, 20], [100, 68], [78, 92], [0, 96], [-78, 92], [-100, 68], [-106, 20]];
    const S = curve(shell); form([S], { fill: c, ...T, sh: 22, rw: 4.6, lw: k.h.lw });
    for (const sd of [-1, 1]) { const v = k.B(sd * 98, -4, 1); if (v[2] >= -0.05 && VW <= 0.5 && sd < 0) { fxForm(k, [ear(sd)], mixC(c, '#3a2a62', 0.18), { sh: 7 }); const x = clamp(k.B(sd * 98, -4, 1.07)[0], -112, 112); fxDot(rgba(lit, 0.9), x, k.B(sd * 98, -4, 1.07)[1], 6, 9); } }
    stroke([[-64, -92], [-20, -100], [28, -99]], 6, 'rgba(255,252,236,.65)', 0.05);
    const F = curve(fxQ(k, [[-62, 30], [-30, 37], [0, 38], [30, 37], [62, 30], [66, 2], [62, -34], [34, -45], [0, -47], [-34, -45], [-62, -34], [-66, 2]], 1.06));
    fxLine(F, 16, INK); fxLine(F, 8, mixC(c, '#3a2a62', 0.35)); fxFill(scr, F);
    g.save(); g.clip(F); fxFill('rgba(255,255,255,.08)', curve(fxQ(k, [[10, 44], [44, 40], [-14, -52], [-40, -50]], 1.07)));
    fxEyes(k, h, st.eyes, (p, sd, z, o) => { const w = 16 * z ** 0.6, open = 1 - o.blink, H = 23 * (1 + 0.16 * o.wide) * open, x = p[0] + o.look[0] * 11, y = p[1] + o.look[1] * 8;
      if (open < 0.18 || o.happy > 0.3) { const P = [[x - w - 3, y + 4], [x, y + (o.happy > 0.3 ? -13 : 7)], [x + w + 3, y + 4]]; stroke(P, 9, lit, 0.45); return; }
      g.save(); g.globalAlpha = 0.28; fxDot(lit, x, y, w * 1.5, H * 1.35 + 2); g.restore(); const E = curve([[x - w, y - H * 0.5], [x, y - H], [x + w, y - H * 0.5], [x + w, y + H * 0.5], [x, y + H], [x - w, y + H * 0.5]]); fxFill(lit, E); fxDot('#ffffff', x + w * 0.32, y - H * 0.44, w * 0.28, H * 0.2); }, st.eyes.gap, 0);
    const m = fxAt(k, 0, -28, 1.08), mw = 25 * Math.cos(h.yaw * D), sm = (h.smile || 0) * 9, op = h.open || 0;
    if (op > 0.05) { const M = curve([[m[0] - mw, m[1] - sm * 0.5, 1], [m[0], m[1] - 2], [m[0] + mw, m[1] - sm * 0.5, 1], [m[0] + mw * 0.6, m[1] + 4 + op * 17], [m[0], m[1] + 6 + op * 22], [m[0] - mw * 0.6, m[1] + 4 + op * 17]]); g.globalAlpha = 0.35; fxFill(lit, M); g.globalAlpha = 1; fxLine(M, 6, lit); }
    else stroke([[m[0] - mw, m[1] - sm * 0.5], [m[0] - mw * 0.4, m[1] + sm * 0.3], [m[0] + mw * 0.4, m[1] + sm * 0.3], [m[0] + mw, m[1] - sm * 0.5]], 7.5, lit, 0.45);
    for (const sd of [-1, 1]) { const tl = h.browTilt || 0, up = (h.brow || 0) * 5, L = st.eyes.gap * sd; stroke([fxAt(k, L - 11 * sd, 20 + up + 7 * tl, 1.09), fxAt(k, L, 22 + up, 1.1), fxAt(k, L + 11 * sd, 20 + up - 5 * tl, 1.09)], 6.5, lit, 0.45); }
    g.restore();
    for (const sd of [-1, 1]) { const p = k.B(sd * 40, -55, 1.04); if (p[2] > 0.15) { fxDot(INK, p[0], p[1], 7.6 * p[2], 7.6); fxDot(sd < 0 ? '#ffcf4a' : '#ff6a5a', p[0], p[1], 4.8 * p[2], 4.8); } }
  },
  sack(k, h, st) {
    const c = st.color || '#d3a868', s = k.s, rope = st.rope || '#8a5a34', dk = mixC(mulC(c, 0.45), '#3a1c3c', 0.4);
    const P = curve([HX(-0.1, -1.04), [-70, -100], [-96, -118, 1], [-96, -68], HX(-1.06, -0.1), HX(-0.94, 0.46), [-64 + 20 * s, 86], [-34 + 26 * s, 94], [34 + 26 * s, 94], [64 + 20 * s, 86], HX(0.98, 0.42), HX(1.02 - 0.05 * s, -0.12), [94, -66], [100, -116, 1], [68, -98]]);
    fxForm(k, [P], c, { sh: 24, rw: 4.4 });
    g.save(); g.clip(P); const r = rnd(9); for (let i = 0; i < 46; i++) { const x = -105 + r() * 210, y = -105 + r() * 195; stroke(i & 1 ? [[x - 7, y], [x + 7, y + 1]] : [[x, y - 7], [x + 1, y + 7]], 2.6, rgba(dk, 0.34), 0.3); }
    const q = k.q, pc = [q(-30, 70, 1.05), q(8, 66, 1.05), q(4, 40, 1.05), q(-34, 44, 1.05)].map(p => [p[0], p[1], 1]); fxFill(mixC(c, '#8a5a34', 0.38), curve(pc)); for (let i = 0; i < 4; i++) { const a = pc[i], b = pc[(i + 1) % 4]; for (const u of [0.25, 0.7]) { const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), nx = i & 1 ? 8 : 0, ny = i & 1 ? 0 : 8; stroke([[x - nx, y - ny], [x + nx, y + ny]], 3.6, dk, 0.3); } } g.restore();
    fxBlush(k, '#e8603c', 0.5);
    fxEyes(k, h, st.eyes, (p, sd, z, o) => { const ring = ell(p[0], p[1] - 1, 100 * st.eyes.w * z ** 0.85 * 1.26, 100 * st.eyes.h * 1.16); fxFill(mixC(c, '#fff0c8', 0.45), ring); fxEye(st.eyes, [p[0], p[1]], 100 * st.eyes.w * z ** 0.85, 100 * st.eyes.h, o); });
    fxBrows(k, h, st, dk, { t: 6.5, lift: 3 });
    const n = k.B(0, -17, 1.1); fxShape(k, [[n[0] - 12, n[1] - 7, 1], [n[0] + 12, n[1] - 7, 1], [n[0] + 1, n[1] + 12, 1]], '#e8732f', 0.6);
    const m = fxAt(k, 0, -40, 1.02); if ((h.open || 0) > 0.05) mouthOn(m, h, { ...st, lips: null }, h.lw);
    else { const mw = 32 * Math.cos(h.yaw * D * 0.9), sm = (h.smile || 0) * 13, pts = [[m[0] - mw, m[1] - sm * 0.6], [m[0] - mw * 0.4, m[1] + sm * 0.2], [m[0] + mw * 0.4, m[1] + sm * 0.2], [m[0] + mw, m[1] - sm * 0.6]]; stroke(pts, 5.4, INK, 0.5); for (const q2 of sample(pts, 5)) stroke([[q2[0] - 1.5, q2[1] - 8], [q2[0] + 1.5, q2[1] + 8]], 3.6, INK, 0.4); }
    const rp = [[-62 + 22 * s, 84], [-20 + 30 * s, 98], [30 + 30 * s, 98], [66 + 20 * s, 83]]; stroke(rp, 21, INK, 0.85); stroke(rp, 13, rope, 0.85);
    for (const d of [-1, 1]) { const x = 28 * s - 8, t = [[x, 98], [x + d * 16 + k.sway * 0.3, 118], [x + d * 20 + k.sway * 0.5, 136]]; stroke(t, 14, INK, 0.7); stroke(t, 7.5, rope, 0.7); } fxForm(k, [ell(28 * s - 8, 98, 11, 9)], rope, { sh: 4 });
  },
  alien(k, h, st) {
    const c = st.color || '#8fd86a', s = k.s, e = st.eyes, dk = mixC(mulC(c, 0.45), '#104050', 0.3), sk = curve([HX(0, -1.3), HX(-0.84, -1.08), HX(-1.19, -0.45), HX(-1.02, 0.14), [(-0.62 + 0.22 * s) * 100, 58], [(-0.24 + 0.34 * s) * 100, 94], [34 * s, 102], [(0.24 + 0.34 * s) * 100, 94], [(0.66 + 0.22 * s) * 100, 58], HX(1.05 - 0.04 * s, 0.1), HX(1.18 - 0.06 * s, -0.46), HX(0.84, -1.08)]);
    fxForm(k, [sk], c, { sh: 26, rw: 4.6, shade: mixC(mulC(c, 0.72), '#205a6a', 0.3), shade2: mixC(mulC(c, 0.86), '#2a6a70', 0.2), rim: mixC(c, '#ffffd0', 0.7) });
    fxDot('rgba(255,255,240,.5)', 36 + 20 * s, -96, 22, 11, 0.45);
    for (const [x, y, r] of [[-58, -92, 9], [-78, -66, 6], [-38, -108, 5]]) fxDot(rgba(dk, 0.3), x, y, r);
    fxBlush(k, '#e87a8a', 0.4);
    fxEyes(k, h, e, (p, sd, z, o) => { const w = 35 * z ** 0.8, H = 33 * (1 + 0.1 * o.wide), x = p[0], y = p[1] + 3, a = -sd * 0.3, rot = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
      const E = curve([rot(-w, -2), rot(-w * 0.55, -H * 0.86), rot(w * 0.55, -H * 0.86), rot(w, -2), rot(w * 0.5, H * 0.8), rot(-w * 0.5, H * 0.8)]);
      if (o.blink > 0.85 || o.happy > 0.3) { const P = [rot(-w, 2), rot(0, o.happy > 0.3 ? -12 : 13), rot(w, 2)]; stroke(P, 8, INK, 0.4); return; }
      fxFill(e.white || '#1c1838', E); g.save(); g.clip(E); const ix = x + o.look[0] * w * 0.4, iy = y + o.look[1] * H * 0.3;
      fxDot(e.c[1], ix, iy + H * 0.14, w * 0.62, H * 0.62); fxDot('#14102a', ix, iy + H * 0.06, w * 0.44, H * 0.46); fxDot('#ffffff', ix + w * 0.28, iy - H * 0.32, w * 0.25, H * 0.2, -0.4); fxDot('rgba(255,255,255,.8)', ix - w * 0.3, iy + H * 0.34, w * 0.11, H * 0.09);
      if (o.blink > 0.04) { const yy = -H - 2 + o.blink * H * 1.7; fxFill(c, curve([rot(-w - 8, -H - 14), rot(w + 8, -H - 14), rot(w + 8, yy - 6), rot(0, yy + 5), rot(-w - 8, yy - 6)])); stroke([rot(-w - 4, yy - 6), rot(0, yy + 5), rot(w + 4, yy - 6)], 5, INK, 0.5); }
      g.restore(); fxLine(E, k.h.lw * 1.4, INK); }, 30, e.y - 3);
    fxBrows(k, h, st, dk, { t: 5.5, lift: 9, w: 11 });
    for (const sd of [-1, 1]) { const n = fxAt(k, sd * 4, -25, 1.1); fxDot(dk, n[0], n[1], 2.6, 3.4); }
    mouthOn(fxAt(k, 0, -45, 1.01), h, { ...st, lips: null, mouth: 0.62 }, h.lw);
  },
  mummy(k, h, st) {
    const c = st.color || '#ece2c6', s = k.s, e = st.eyes, G = e.gap, Y = e.y, ln = mixC(mulC(c, 0.62), '#5a2a5a', 0.3), P = fxSkew(k), q = (l, a) => k.q(l, a, 1.1);
    const tail = [[-86, -20], [-132 + k.sway * 0.5, 6], [-146 + k.sway, 56], [-168 + k.sway * 1.3, 72]].map(p => fxHang(k, p, [-86, -20])); stroke(tail, 30, INK, 0.95); stroke(tail, 21, mulC(c, 0.9), 0.95);
    fxForm(k, [P], c, { sh: 22, rw: 4.4, shade: mixC(mulC(c, 0.72), '#6a3a72', 0.25), shade2: mixC(mulC(c, 0.86), '#7a5a82', 0.18) });
    g.save(); g.clip(P);
    [[[-100, 66], [-30, 56], [40, 60], [100, 74]], [[-100, 34], [-30, 40], [40, 40], [100, 44]], [[-100, -24], [-40, -16], [30, -18], [100, -6]], [[-100, -30], [-30, -48], [40, -50], [100, -34]], [[-100, -52], [-20, -66], [50, -60], [100, -54]]].forEach((L, i) => { const pts = L.map(([l, a]) => q(l, a)); stroke(pts.map(p => [p[0], p[1] + 5]), 9, rgba(ln, 0.45), 0.55); stroke(pts, 4.6, ln, 0.4); });
    stroke([q(-60, 78), q(-10, 56), q(50, 46)], 4.4, ln, 0.3); stroke([q(-86, 10), q(-60, -34), q(-30, -74)], 4.4, ln, 0.3);
    const slot = curve(fxQ(k, [[-100, Y + 18], [-G - 14, Y + 21], [-G + 12, Y + 16], [-2, Y + 2], [-G + 14, Y - 17], [-G - 14, Y - 18], [-100, Y - 10]], 1.06)); fxFill('#3a2448', slot); fxLine(slot, 5, ln);
    g.restore();
    fxEyes(k, h, e, (p, sd, z, o) => { if (sd < 0) { const gl = e.glow || '#ffd24a'; const o2 = { ...o, c1: '#7a3a10', c2: '#e0921c', c3: '#ffe27a' }; fxEye(e.glow ? e : { ...e, white: e.white || '#fff6c8' }, [p[0], p[1]], 100 * e.w * z ** 0.85 * 1.04, 100 * e.h * 0.98, o2); if (o.blink > 0.85) stroke([[p[0] - 100 * e.w * z, p[1] + 6], [p[0], p[1] + 13], [p[0] + 100 * e.w * z, p[1] + 6]], 6, '#ffd24a', 0.3); }
      else { const x = p[0], y = p[1] + 2, w = 16 * z ** 0.5, open = 1 - o.blink; if (open < 0.3 || o.happy > 0.3) stroke([[x - w, y + 3], [x, y + (o.happy > 0.3 ? -7 : 8)], [x + w, y + 3]], 6, INK, 0.4); else { const E = ell(x, y, w, 9 * open + 2); fxFill('#3a2448', E); fxDot('#ffd24a', x + o.look[0] * 5, y + o.look[1] * 3, 5.6, 5.6 * open); fxDot('#fffdf0', x + o.look[0] * 5 + 2, y - 2, 1.8, 1.8 * open); fxLine(E, 3.6, ln); } } });
    fxBrows(k, h, st, mixC(c, '#3a1c4a', 0.7), { t: 7, lift: 2 });
    const m = fxAt(k, 0, -40, 1.02), mw = 33 * Math.cos(h.yaw * D); if ((h.open || 0) > 0.05) mouthOn(m, h, { ...st, lips: null }, h.lw); else { fxFill('#3a2448', curve([[m[0] - mw, m[1] - 3 - (h.smile || 0) * 5, 1], [m[0], m[1] - 1], [m[0] + mw, m[1] - 3 - (h.smile || 0) * 5, 1], [m[0], m[1] + 6 + (h.smile || 0) * 7]])); }
    g.save(); g.clip(P); const over = [q(-104, 46), q(-44, 52), q(20, 57), q(100, 56)]; stroke(over, 20, ln, 0.8); stroke(over, 15, mixC(c, '#fff8e0', 0.35), 0.8); g.restore();
  },
  ghost(k, h, st) {
    const c = st.color || '#eaf2ff', s = k.s, S = k.sway, x = 22 * s;
    const P = curve([HX(0, -1.14), HX(-0.78, -0.92), HX(-1.1, -0.24), HX(-1.07, 0.4), [-112 + S * 0.3, 96], [-146 + S, 146], [-108 + S * 0.8, 150], [-90 + S * 0.7, 172, 1], [-54 + S * 0.4, 146], [x - 20 + S * 0.4, 176, 1], [x + 14, 144], [70 + S * 0.3, 164, 1], [92, 138], [132 + S * 0.4, 134], [106, 90], HX(1.05 - 0.04 * s, 0.36), HX(1.07 - 0.03 * s, -0.26), HX(0.78, -0.92)]);
    fxForm(k, [P], c, { sh: 30, rw: 5, shade: mixC(c, '#7a7ad8', 0.34), shade2: mixC(c, '#8a9ae0', 0.18), rim: '#fff6dc' });
    fxDot('rgba(255,255,255,.8)', 50 + 14 * s, -82, 18, 9, 0.6);
    fxBlush(k, st.blushColor || '#f0749a', 0.6 * (st.blush === undefined ? 1 : st.blush));
    fxEyes(k, h, st.eyes, (p, sd, z, o) => fxEye(st.eyes, [p[0], p[1]], 100 * st.eyes.w * z ** 0.85, 100 * st.eyes.h, { ...o, c1: '#1c1a40', c2: '#3a4a9a', c3: '#8fc0ff' }));
    fxBrows(k, h, st, mixC(c, '#2a2a6a', 0.66), { t: 6, lift: 3 });
    mouthOn(fxAt(k, 0, -38, 1.03), h, { ...st, lips: null }, h.lw);
  },
};
// an animal's head on a person, drawn by the animals' own head code (8-beast.js)
function fxBeast(k, h, st) { if (st.beast && AM_BEASTS[st.beast.type]) return AM_BEASTS[st.beast.type](k, h, st); if (st.beast && (st.beast.trunk || (st.beast.ears || {}).type === 'fan')) return dvElephant(k, h, st);
  const V = st.beast || {}, pal = Object.assign({ coat: C.skin, inner: '#f0b9a6', mark: '#3a2430' }, V.palette), E = Object.assign({}, V.eyes), br = Object.assign({ up: 24, color: pal.mark }, E.brow), z = V.size || 1.07;
  E.brow = Object.assign(br, { up: br.up + ((h.brow || 0) - 0.25) * 7 });
  const HP = Object.assign({}, V, { pal, eyes: Object.assign(E, { c: E.c || st.eyes.c }) }), blink = h.blink || 0;
  // animals are never seen head-on, so facing the camera the muzzle drops and narrows and the eyes move apart, to keep both clear
  if (VW) { const m = Object.assign({ w0: 0.46, w1: 0.34, u0: -0.28, u1: -0.30 }, HP.muzzle); HP.muzzle = Object.assign(m, { w0: m.w0 * (1 - 0.16 * VW), w1: m.w1 * (1 - 0.1 * VW), u0: m.u0 - 0.12 * VW, u1: m.u1 - 0.12 * VW }); Object.assign(E, { lat: (E.lat === undefined ? 8 : E.lat) + 9 * VW, lon: (E.lon === undefined ? 31 : E.lon) + 5 * VW }); br.up -= 3 * VW; }
  const yaw = h.yaw + (V.yaw === undefined ? 10 : V.yaw) * (1 - VW), pitch = h.pitch || 0;
  g.save(); g.scale(z, z);
  beastHead(HP, { yaw, pitch, lw: h.lw / z, blink, squint: (h.happy || 0) * 0.8, jaw: clamp((h.open || 0) * 0.85), tongue: 0, ear: 0, earFar: 0, wide: h.wide || 0, brow: -(h.browTilt || 0), look: h.look || [0.15, 0], sway: (h.sway || 0) * 0.05, happy: 0, t: 0, smile: h.smile, floor: 1e9 });
  if (blink > 0.85 && lum(pal.coat) < 0.34) { const H = headFrame(yaw, pitch), lon = E.lon === undefined ? 31 : E.lon, lat = E.lat === undefined ? 8 : E.lat, w = E.w || 21; for (const sd of [1, -1]) { const d = H.dep(lon * sd, lat); if (d < 0.35) continue; const p = H.q(H.surf(lon * sd, lat, 0.99)), x = w * Math.min(1, d * 1.1) ** 0.8; stroke([[p[0] - x, p[1] + 4], [p[0], p[1] + 12], [p[0] + x, p[1] + 4]], 6, mixC(pal.coat, '#ffe6b4', 0.7), 0.2); } }   // closed eyes still show on a dark coat
  g.restore();
}
// drawHead hands a special head over to this
function fxOther(k, h, st, hat, hatY, part) {
  if (part === 'back') { fxBack(k, h, { ...st, mask: null }); return; }
  if (st.beast || st.kind === 'beast') fxBeast(k, h, st); else (HEADS[st.kind] || HEADS.skull)(k, h, st);
  fxUnderHair(k, st);
  fxTop(k, h, { ...st, mask: st.mask && st.mask.type === 'visorband' ? st.mask : null });
  if (hat && HATS[hat.type]) { g.save(); g.translate(0, hatY); HATS[hat.type](k, hat); g.restore(); }
  fxLast(k, h, st, hat);
}
