// Gods, goddesses and epic heroes: tall crown, peacock feather, elephant head, extra faces, aura, third eye, crescent,
// garland, snake, stole, waist cloth, anklets and animal-skin cloth. Runs only when one of its fields is present.
// Head parts use the drawing space of 6-head.js (head radius 100 round 0,0, the face looks toward +x); clothes use metres.
const DV_GOLD = '#f2b632';
TALLHATS.mukut = 1; HATPRESS.mukut = 1; TUCKED.mukut = 1; HATLIGHT.mukut = 1; FX_NOEARS.push('curls'); FX_BEHIND.push('curls');
const dvColor = (v, d) => typeof v === 'string' ? v : d, dvObj = v => typeof v === 'string' ? { color: v } : v === true ? {} : v;

// ---------- a peacock feather: grows from (x, y), leans a degrees from upright, l long
function dvFeather(k, x, y, a, l = 150) {
  const S = k.sway * 0.35, t = a * D, u = [Math.sin(t), -Math.cos(t)], n = [Math.cos(t), Math.sin(t)], P = (v, w) => { const b = 16 * Math.sin(v * Math.PI * 0.6); return [x + u[0] * l * v + n[0] * (w + b) + S * v * v, y + u[1] * l * v + n[1] * (w + b)]; }, W = l / 150;
  const eye_ = (c, w, lo, hi) => curve([[...P(lo, 0), 1], P(lerp(lo, hi, 0.30), -w * 0.80), P(lerp(lo, hi, 0.68), -w), P(hi, -w * 0.16), P(hi, w * 0.16), P(lerp(lo, hi, 0.68), w), P(lerp(lo, hi, 0.30), w * 0.80)]);
  stroke([P(-0.02, 0), P(0.25, 0), P(0.6, 0)], 10 * W, INK, 0.8); stroke([P(-0.02, 0), P(0.25, 0), P(0.6, 0)], 5 * W, '#d8c06a', 0.8);
  // the vane: a round leaf with soft notched barbs along both sides, then the eye
  const side = m => { const row = [], prof = [[0.24, 7], [0.36, 19], [0.50, 30], [0.65, 38], [0.80, 41], [0.94, 35], [1.05, 21]]; for (let i = 0; i < prof.length; i++) { const [v, w] = prof[i]; row.push([...P(v + 0.045, m * (w + 4) * W), 1], P(v + 0.055, m * (w - 2) * W)); } return row; };
  fxForm(k, [curve([[...P(0.16, 0), 1], ...side(-1), P(1.15, 0), ...side(1).reverse()])], '#2f8f5b', { sh: 7, rw: 3 });
  for (const m of [-1, 1]) for (const v of [0.36, 0.50, 0.64]) stroke([P(v, 0), P(v + 0.06, m * 14 * W), P(v + 0.13, m * 27 * W)], 3, 'rgba(16,64,52,.5)', 0.1);
  fxFill('#d9a83a', eye_(0, 29 * W, 0.46, 1.03)); fxFill('#2bb3c0', eye_(0, 21 * W, 0.55, 0.98)); const c = P(0.80, 0), r = 13 * W, h = (a0, b0) => [c[0] + n[0] * a0 * r + u[0] * b0 * r, c[1] + n[1] * a0 * r + u[1] * b0 * r];
  fxFill('#22307c', curve([[...h(0, -1.25), 0], h(-0.95, -0.35), h(-0.75, 0.75), [...h(0, 0.42), 1], h(0.75, 0.75), h(0.95, -0.35)])); fxDot('rgba(255,255,255,.8)', c[0] + 5 * W * LX, c[1] - 5 * W, 2.6 * W);
}

// ---------- the tall crown
HATS.mukut = (k, w) => {
  const col = w.color || DV_GOLD, c = fabric(col), gem = w.gem || '#d8304a', gem2 = w.trim || '#2f9e8f', t = clamp(w.tall === undefined ? 1 : w.tall, 0.6, 1.6), yaw = k.h.yaw, line = rgba(c[2], 0.7), lw = k.h.lw;
  // where something on the front of the band sits: lon round the head, e = height above the band's lower edge
  const at = (lon, e, r = 97) => { const a = (lon + yaw) * D; return { x: r * Math.sin(a), y: -51 - 25 * Math.max(0, Math.cos(a)) - e, z: Math.cos(a) }; };
  const Y = v => -96 - v * (60 + 106 * t);   // 0 the top of the band, 1 the tip
  if (w.rays) { const rc = w.rays === true ? mixC(col, '#fff0b0', 0.25) : w.rays, R0 = 84, cy = Y(0.36), sy = lerp(0.92, 1.22, (t - 0.6)), P = []; for (let i = 0; i <= 24; i++) { const a = lerp(194, -14, i / 24) * D, r = i & 1 ? R0 * 1.02 : (i % 4 ? 126 : 152); P.push([Math.cos(a) * r, cy - Math.sin(a) * r * sy, 1]); } hatPart(k, [...P, [40, -84, 1], [-40, -84, 1]], rc, { sh: 6, rw: 3 }); }
  // side fans, behind the crown and over the ears
  for (const sd of [1, -1]) { const z = sd > 0 ? lerp(0.8, 1, VW) : 1, x = sd * 98, y = -66, lf = (deg, l, wd) => { const b = (90 - sd * deg) * D, u = [Math.cos(b), -Math.sin(b)], n = [-u[1], u[0]], q = (v, m) => [x + (u[0] * l * v + n[0] * wd * m) * z, y + u[1] * l * v + n[1] * wd * m]; return curve([[...q(-0.05, -0.55), 0], q(0.45, -1.05), q(0.82, -0.72), [...q(1.06, 0), 1], q(0.82, 0.72), q(0.45, 1.05), q(-0.05, 0.55)]); };
    for (const [d, l, wd] of [[86, 46, 12], [18, 58, 13], [52, 64, 15]]) hatForm(k, [lf(d, l, wd)], col, { sh: 5, rw: 3 });
    for (const [d, l] of [[86, 34], [18, 46], [52, 50]]) { const b = (90 - sd * d) * D; stroke([[x + Math.cos(b) * l * 0.3 * z, y - Math.sin(b) * l * 0.3], [x + Math.cos(b) * l * z, y - Math.sin(b) * l]], 4, line, 0.1); } }
  // the tower: one tall bud that swells over the band and draws in to a point, with two raised rings and a ball on top
  const wAt = v => { const W = [[-0.06, 84], [0.10, 91], [0.24, 87], [0.42, 69], [0.58, 47], [0.72, 31], [0.86, 19], [0.95, 9]]; let i = 0; while (i < W.length - 2 && v > W[i + 1][0]) i++; return lerp(W[i][1], W[i + 1][1], clamp((v - W[i][0]) / (W[i + 1][0] - W[i][0]))); }, V_ = [-0.06, 0.10, 0.24, 0.42, 0.58, 0.72, 0.86, 0.95];
  if (w.feather) dvFeather(k, 56, -120, 34, 132 + 26 * t);
  hatPart(k, [...V_.map((v, i) => [-wAt(v), Y(v), i ? 0 : 1]), ...V_.slice().reverse().map((v, i) => [wAt(v), Y(v), i === 7 ? 1 : 0])], col, { sh: 18 });
  for (const lon of [-62, -31, 0, 31, 62]) { const a = Math.sin((lon + yaw * 0.7) * D), z = Math.cos((lon + yaw * 0.7) * D); if (z < 0.15) continue; for (const [a0, b0] of [[0.02, 0.33], [0.42, 0.62]]) stroke([0, 0.5, 1].map(u => { const v = lerp(a0, b0, u); return [a * wAt(v) * 0.97, Y(v) - 6 * z]; }), 4.4, line, 0.15); }
  for (const [v, h] of [[0.36, 11 * Math.sqrt(t)], [0.66, 8.5 * Math.sqrt(t)]]) { const W = wAt(v) - 0.5, y = Y(v); hatPart(k, [[-W, y + h * 0.5], [-W - 3, y - h * 0.2], [-W * 0.9, y - h * 0.75], [0, y - h - 5], [W * 0.9, y - h * 0.75], [W + 3, y - h * 0.2], [W, y + h * 0.5], [W * 0.6, y + h * 0.15], [0, y - 2], [-W * 0.6, y + h * 0.15]], mixC(col, '#fff0b8', 0.25), { sh: 4, rw: 2.6 }); }
  hatPart(k, [[-13, Y(0.90)], [-19, Y(0.945) - 2], [-9, Y(1)], [0, Y(1) - 6], [9, Y(1)], [19, Y(0.945) - 2], [13, Y(0.90)], [0, Y(0.90) + 3]], col, { sh: 5 }); hatForm(k, [ell(0, Y(1) - 11, 9.5, 11)], w.gem || '#d8304a', { sh: 4 }); hatSpot(3, Y(1) - 15, 2.6, 2.6, '#fffdf6');
  // three pointed leaves stand on the band, the middle one with the great jewel
  const leaf = (lon, h, wd, big) => { const a = at(lon, 20, 94), z = clamp(a.z * 1.15, 0, 1); if (a.z < 0.22) return; const x = a.x * 0.96, y = a.y, W = wd * z ** 0.7; hatPart(k, [[x - W * 0.72, y + 8, 1], [x - W * 1.04, y - h * 0.26], [x - W * 0.66, y - h * 0.62], [x, y - h, 1], [x + W * 0.66, y - h * 0.62], [x + W * 1.04, y - h * 0.26], [x + W * 0.72, y + 8, 1]], mixC(col, '#fff0b8', 0.22), { sh: 7 });
    stroke([[x - W * 0.62, y - h * 0.20], [x - W * 0.42, y - h * 0.56], [x, y - h * 0.80], [x + W * 0.42, y - h * 0.56], [x + W * 0.62, y - h * 0.20]], 4.2, line, 0.25); if (big) hatGem(k, x, y - h * 0.36, 14.5, gem); else hatGem(k, x, y - h * 0.32, 7.5 * z ** 0.5, gem2); };
  const H = lerp(62, 100, clamp((t - 0.6) / 1)); leaf(62, H * 0.66, 23); leaf(-62, H * 0.66, 23); leaf(0, H * 1.12, 35, 1);
  // the band: arched over the brow, with a row of stones
  const lo = [[-101, -46, 1], [-84, -57], [-46, -72], [0, -78], [46, -72], [84, -57], [101, -46, 1]], hi = lo.map(([x, y, q]) => [x * 1.005, y - 31, q]); hatPart(k, [...lo, ...hi.reverse()], col, { sh: 7 });
  for (const e of [6.5, 24.5]) stroke(lo.map(([x, y]) => [x * 0.985, y - e]), 3.6, line, 0.7);
  for (const lon of [-50, -25, 0, 25, 50]) { const a = at(lon, 16.5, 100), i = Math.abs(lon); if (a.z < 0.2) continue; const x = a.x * 0.98, r = i === 0 ? 10 : i === 25 ? 5 : 7.5; if (i === 25) { fxDot(INK, x, a.y, (r + 2.2) * a.z ** 0.4, r + 2.2); fxDot('#fff6e0', x, a.y, r * a.z ** 0.4, r); } else hatGem(k, x, a.y, r * a.z ** 0.25, i ? gem2 : gem); }
  for (const sd of [-1, 1]) { hatForm(k, [ell(sd * 101, -61, 17, 21)], mixC(col, '#fff0b8', 0.18), { sh: 6 }); hatGem(k, sd * 101, -61, 7.5, gem2); }   // round clasps close the band
};

// ---------- hair ornaments. The knot of each style: [x, y of its middle, its half width, y of its foot]
const dvKnot = k => ({ jata: [VW * 14 - 14 + k.sway * 0.25, -160, 46, -116], sage: [VW * 20 - 20 + k.sway * 0.3, -152, 48, -114], topknot: [VW * 26 - 50, -146, 34, -120], bun: [VW * 50 - 46, -118, 46, -104], odango: null })[k.st.style] || [lerp(-14, 0, VW), -108, 0, -108];
function dvHairBack(k, hr) {   // flowers round a low knot lie behind the head
  if (!hr.flowers || hr.style !== 'chignon') return; const x = lerp(-108, -84, VW), P = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * Math.PI + 0.2; P.push([x + Math.cos(a) * 47, 26 + Math.sin(a) * 47, 13]); } dvBlooms(k, P, dvColor(hr.flowers, '#c22f3a'));
}
// little round flowers in a row, for the hair
function dvBlooms(k, P, c) { const f = fabric(c), pet = ([x, y, r], s = 1) => { let d = ''; for (let j = 0; j < 6; j++) d += ell(x + Math.cos(j * 1.047) * r * 0.56, y + Math.sin(j * 1.047) * r * 0.56, r * 0.52 * s, r * 0.52 * s).d; return d; };
  for (const p of P) { fxFill(INK, { d: pet(p, 1.42) + ell(p[0], p[1], p[2] * 0.8, p[2] * 0.8).d }); fxFill(f[0], { d: pet(p) }); fxFill(rgba(f[1], 0.8), ell(p[0], p[1], p[2] * 0.46, p[2] * 0.46)); fxDot('#ffd66a', p[0], p[1], p[2] * 0.27); } }
function dvHair(k, hr, hat) {
  const crown = hat && hat.type === 'mukut', [x, y, w, foot] = dvKnot(k);
  if (hr.stream) { const S = k.sway * 0.6, c = dvColor(hr.stream, '#8fd3ea'), top = y - (w ? 44 : 6), P = [[x + 4, top + 12, 4], [x - 2, top - 12, 7], [x - 26, top - 25, 9], [x - 58 + S * 0.3, top - 4, 10], [x - 76 + S * 0.5, top + 44, 9.5], [x - 92 + S * 0.8, top + 92, 9], [x - 90 + S, top + 132, 6], [x - 98 + S, top + 158, 1]], P2 = P.map(([u, v, r], i) => [u + [0, 1, 5, 11, 14, 17, 9, 15][i], v + [2, 7, 13, 13, 8, 2, -6, -16][i], r * 0.55]); fxForm(k, [tube(P, 70), tube(P2, 70)], c, { sh: 4, rim: '#ffffff', rw: 3, shade: mixC(c, '#3a78b8', 0.42), shade2: null, lw: k.h.lw * 0.85 });
    for (const [d, w1] of [[-2, 3.4], [6, 2.8]]) stroke(P.slice(1, 7).map((p, i) => [p[0] + d * (i > 1 ? 1 : 0.3), p[1] + (i < 2 ? d : 0)]), w1, 'rgba(255,255,255,.8)', 0.05); const e = P[7]; for (const [dx, dy, r] of [[-14, 2, 5.4], [11, 6, 6], [-3, 22, 6.6]]) fxForm(k, [curve([[e[0] + dx, e[1] + dy - r * 1.9, 1], [e[0] + dx + r, e[1] + dy + r * 0.2], [e[0] + dx, e[1] + dy + r], [e[0] + dx - r, e[1] + dy + r * 0.2]])], c, { sh: 2, lw: k.h.lw * 0.7, rw: 2, shade2: null }); }
  if (hr.moon) { const c = dvColor(hr.moon, '#fbf3d2'), a = crown ? [lerp(48, 40, VW), -214, 27] : [x + (w ? w * 0.62 : 40), y - (w ? 14 : 12), 31], R = a[2], n = -62 * D, q = (r, d, o = 0) => [a[0] + R * (Math.cos(n) * (o + r * Math.cos(d * D)) - Math.sin(n) * r * Math.sin(d * D)), a[1] + R * (Math.sin(n) * (o + r * Math.cos(d * D)) + Math.cos(n) * r * Math.sin(d * D))], P = []; for (let i = 0; i <= 10; i++) P.push([...q(1, lerp(50.3, 309.7, i / 10)), i % 10 ? 0 : 1]); for (let i = 1; i < 8; i++) P.push(q(0.8, lerp(285.9, 74.1, i / 8), 0.42));
    g.save(); g.globalAlpha = 0.35; g.lineJoin = 'round'; g.lineWidth = 17; g.strokeStyle = '#fff2b8'; g.stroke(curve(P)); g.restore(); fxForm(k, [curve(P)], c, { sh: 4, rim: '#ffffff', rw: 2.6, shade: mixC(c, '#b9a0d8', 0.45), shade2: null }); }
  if (hr.flowers && hr.style !== 'chignon') { const P = [], n = w ? 7 : 9; if (w) for (let i = 0; i < n; i++) { const u = lerp(-1, 1, i / (n - 1)); P.push([x + u * (w + 3), foot + 8 * (1 - u * u) - 2, 12.5]); } else for (let i = 0; i < n; i++) { const p = k.q(lerp(-84, 84, i / (n - 1)), lerp(40, 66, Math.sin(i / (n - 1) * Math.PI)), 1.14); P.push([p[0], p[1], 12.5]); } dvBlooms(k, P, dvColor(hr.flowers, '#c22f3a')); }
  if (hr.feather && !crown) { const p = w ? [x + w * 0.4, foot + 2] : k.q(lerp(18, 30, VW), 62, 1.10); dvFeather(k, p[0], p[1], 24, 150); for (const [dx, c] of [[-13, '#fff6e0'], [13, '#fff6e0'], [0, '#d8304a']]) { fxDot(INK, p[0] + dx, p[1] + 3 + Math.abs(dx) * 0.15, 9.6); fxDot(c, p[0] + dx, p[1] + 3 + Math.abs(dx) * 0.15, 7); } }
}
// a round curly head is pressed down by the tall crown: soft curls to the chin show below it
const dvPress = (hr, hat) => hat.type === 'mukut' && hr.style === 'curly' ? Object.assign({}, hr, { style: 'curls', length: 1.05, crop: 1, fringe: 'none' }) : hr;
// soft curls to the shoulder
HAIR.curls = {
  back(k) { const S = k.sway, L = (k.st.length || 1.45) * 100, P = [[0, -30, 100]], n = 6; for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(-46, L - 24, u), b = 1 + 0.10 * Math.sin(u * Math.PI); P.push([-98 * b + 8 * u + S * 0.9 * u, y, 27 + 3 * Math.sin(i * 2.3)], [(96 - 7 * k.s) * b - 10 * u + S * 0.8 * u, y - 4, 25 + 3 * Math.sin(i * 2.9)]); if (u > 0.55) for (const x of [-56, -14, 30, 64]) P.push([x + S * 0.85 * u, y + 8 * Math.sin(x), 27]); } puff(P, { fill: k.H.shade, shade: k.H.line, sh: 14, rim: k.H.rim, rw: 3.6, lw: k.h.lw });
    for (let i = 0; i < 7; i++) { const u = 0.2 + i * 0.12, y = lerp(-40, L - 20, u), sd = i & 1 ? 1 : -1, x = sd * 100 + S * u; stroke([[x - 12, y - 8], [x - 1, y + 10], [x + 12, y + 2], [x + 6, y - 8]], 4, rgba(k.H.line, 0.7), 0.1); } },
  front(k) { const S = k.sway, q = k.q, rows = [], tuck = k.st.fringe === 'none';
    for (const sd of [-1, 1]) { const a = k.B(sd * (sd < 0 ? 78 : 80), 30, 1.08); if (sd > 0 && a[2] < -0.45) continue; for (let i = 0; i < 6; i++) { const u = i / 5; rows.push([clamp(a[0], -101, 99) + sd * (9 * Math.sin(u * 3.0) + (i & 1 ? 8 : -4)) + (sd > 0 ? 15 * (1 - VW) : 0) + S * 0.8 * u, lerp(-46, k.st.crop ? 62 : 112, u), [23, 20, 24, 20, 23, 18][i] * (sd > 0 ? lerp(0.82, 1, VW) : 1)]); } }
    const top = [[-90, -58, 27], [-64, -90, 30], [-26, -108, 30], [18, -110, 30], [56, -96, 28], [86, -66, 25], [-40, -96, 30], [4, -100, 32], [44, -92, 30]], fr = (tuck ? [[-62, 40], [-40, 48], [-16, 52], [10, 52], [34, 49], [58, 42]] : [[-64, 26], [-44, 36], [-20, 41], [4, 37], [26, 43], [48, 38], [66, 28]]).map(([l, a], i) => { const p = q(l, a, 1.05); return [p[0], p[1] - 4, tuck ? 15 : 19 + (i & 1) * 2]; });
    puff([...rows, ...top, ...fr], { fill: k.H.fill, shade: k.H.shade, shade2: k.H.shade2, sh: 13, rim: k.H.rim, rw: 4.4, lw: k.h.lw });
    const swirl = (x, y, r, c = lum(k.H.fill) < 0.3 ? rgba(mixC(k.H.fill, '#d8a8a0', 0.45), 0.6) : rgba(k.H.line, 0.6)) => stroke([[x - r, y + r * 0.7], [x - r * 0.8, y - r * 0.5], [x + r * 0.2, y - r], [x + r, y - r * 0.2]], 4.4, c, 0.05);
    for (const p of [...fr, ...rows]) swirl(p[0], p[1], p[2] * 0.5); for (const [x, y, r] of [[-62, -84, 15], [-18, -96, 15], [28, -94, 15], [66, -76, 13]]) { swirl(x, y, r); stroke([[x - r * 0.9, y - r * 0.9], [x, y - r * 1.35], [x + r * 0.8, y - r]], 6, k.H.glint, 0.05); } },
};

// ---------- on the face: a calm eye that stands upright on the forehead
function dvThirdEye(k) { const [x, y] = fxAt(k, 0, 37, 1.03), z = Math.max(0.6, Math.cos(k.h.yaw * D)), W = 12 * z, H = 20, P = curve([[x, y - H, 1], [x + W * 0.8, y - 8], [x + W, y], [x + W * 0.8, y + 8], [x, y + H, 1], [x - W * 0.8, y + 8], [x - W, y], [x - W * 0.8, y - 8]]);
  fxLine(P, 7.6, INK); fxFill('#fff4e2', P); g.save(); g.clip(P); fxFill('#7a4520', ell(x, y + 0.5, 8.4 * z, 10)); fxFill(INK, ell(x, y + 0.5, 4.4 * z, 6)); fxFill('#fffdf8', ell(x + 2.6 * z * LX, y - 4, 2.6, 3)); fxFill('rgba(120,50,80,.20)', ell(x, y - H, W * 1.2, H * 0.62)); g.restore(); }

// ---------- behind everything: the aura, then the extra faces
// a vanara face (Hanuman): a human face with a pale, softly raised mouth area and a small broad nose. face.vanara: true or a colour
function dvMuzzle(k, st) {
  const c = typeof st.vanara === 'string' ? st.vanara : mixC(C.skin, '#fff0d4', 0.62), P = curve(fxQ(k, [[0, -9], [13, -11], [27, -22], [36, -40], [33, -60], [18, -76], [0, -80], [-18, -76], [-33, -60], [-36, -40], [-27, -22], [-13, -11]], 1.03));
  form([P], { fill: c, shade: mixC(c, C.skinS, 0.5), sh: 9, rim: 'rgba(255,250,236,.7)', rw: 3, lw: 0 });
  for (const s of [-1, 1]) stroke(fxQ(k, [[s * 13, -12], [s * 26, -22], [s * 34.5, -38], [s * 33, -54]], 1.03), 3.4, rgba(mixC(C.skinD, '#40101e', 0.3), 0.6), 0.1);
}
function dvAura(h, st, hat) { const o = dvObj(st.aura), c = o.color || '#f7c94a', y = hat && hat.type === 'mukut' ? -52 : -22, R = 178, edge = mixC(c, '#c06a1c', 0.45), rays = o.rays;
  if (rays) { const rc = dvColor(rays, mixC(c, '#fff0b8', 0.12)), P = [], n = 32; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, r = i & 1 ? R + 4 : (i % 4 ? R + 34 : R + 62); P.push([Math.cos(a) * r, y + Math.sin(a) * r, 1]); } const Q = curve(P); fxLine(Q, 8, edge); fxFill(rc, Q); }
  const d = ell(0, y, R, R); fxLine(d, 9, edge); fxFill(c, d); fxFill(mixC(c, '#fff4cc', 0.5), ell(0, y, R - 17, R - 17)); fxFill(mixC(c, '#fff8e0', 0.72), ell(0, y, R - 46, R - 46)); }
function dvHeads(h, st, hr, hat) {
  const V0 = VW, L0 = LX; for (const sd of [1, -1]) { const x = sd * lerp(112, 122, VW), m = sd, yaw = sd > 0 ? 60 : clamp(60 - h.yaw * 0.5, 40, 60);
    const h2 = { ...h, yaw, sway: (h.sway || 0) * m, roll: (h.roll || 0) * m, blink: Math.max(h.blink || 0, 0.30), open: 0, wide: 0, look: [0.2, 0.1], smile: clamp((st.smile || 0) * 0.6 + 0.2, -1, 1), brow: 0.2, browTilt: st.brow && st.brow.tilt || 0 }, s2 = { ...st, heads: 0, aura: null, blush: 0.6 };
    g.save(); g.translate(x, 6); g.scale(m * 0.84, 0.84); LX = L0 * m; VW = 0; try { drawHead(h2, s2, hr, hat, 'back'); drawHead(h2, s2, hr, hat, 'front'); } finally { VW = V0; LX = L0; } g.restore(); }
}

// ---------- the elephant's head on a person
function dvElephant(k, h, st) {
  const V = st.beast, pal = Object.assign({ coat: C.skin, inner: '#efb0a0', mark: null }, V.palette), z = V.size || 1.04, yaw = h.yaw + (V.yaw === undefined ? 9 : V.yaw) * (1 - VW), pitch = (h.pitch || 0), H = headFrame(yaw, pitch, 4), X = p => H.xy(p), lw = h.lw / z, coat = coatOf(pal.coat), line = inkOf(pal.coat), open = clamp(h.open || 0), S = k.sway;
  const tr = Object.assign({ side: 'far', len: 1 }, V.trunk === true ? {} : V.trunk), sg = tr.side === 'near' || tr.side === 'right' ? -1 : 1, tl = clamp(tr.len || 1, 0.5, 1.6), ts = V.tusks === false ? null : Object.assign({ color: '#fff3dc' }, dvObj(V.tusks)), er = Object.assign({ len: 1 }, V.ears), eC = er.color || pal.coat;
  Object.assign(k, hairKit({ ...h, yaw }, k.st));   // marks and crown follow the turned head
  g.save(); g.scale(z, z);
  // fan ears. t = how far they stand out from the skull; neither is ever seen edge-on
  const ear = side => { const E = 1.18 * er.len, flap = Math.sin((h.roll || 0) * 4) * 4 + S * 0.10 * side, t = ((side < 0 ? Math.max(lerp(34, 66, VW), 38 - yaw) : Math.max(66, yaw + 34)) + flap) * D, P = (x, y) => X([0.02 - Math.cos(t) * x * E, 0.50 - y * E * 0.98 + 0.06 * x, side * (0.80 + Math.sin(t) * x * E)]);
    const out = [[-0.04, 0.02], [0.14, -0.22], [0.46, -0.30], [0.80, -0.14], [0.99, 0.20], [0.95, 0.56], [0.76, 0.86], [0.50, 1.10], [0.30, 1.04], [0.12, 0.84], [-0.02, 0.62]], inn = [[0.08, 0.10], [0.24, -0.08], [0.50, -0.14], [0.74, 0.02], [0.86, 0.26], [0.81, 0.53], [0.64, 0.76], [0.47, 0.92], [0.32, 0.84], [0.14, 0.62]], O = curve(out.map(p => P(...p))), c = coatOf(side > 0 && yaw > 12 ? mulC(eC, 0.92) : eC);
    form([O], { ...c, sh: 11, rw: 3.8, lw }); g.save(); g.clip(O); fxFill(er.inner || pal.inner, curve(inn.map(p => P(...p)))); for (const [a, b, e, f] of [[0.20, 0.16, 0.62, 0.10], [0.20, 0.30, 0.68, 0.36], [0.22, 0.44, 0.56, 0.62]]) stroke([P(a, b), P((a + e) / 2, (b + f) / 2 + 0.03), P(e, f)], 4, rgba(mixC(mulC(er.inner || pal.inner, 0.7), '#7a2a5a', 0.3), 0.6), 0.1); g.restore(); form([O], { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: c.rim, rw: 3.8 }); };
  const front = yaw > 12; ear(1); if (!front) ear(-1);
  // skull with its two domes and full cheeks
  const skull = [[0, 0, 0, 1], [0.04, 0.34, -0.27, 0.70], [0.04, 0.34, 0.27, 0.70], [0.20, -0.36, -0.34, 0.58], [0.20, -0.36, 0.34, 0.58]].map(b => H.tb([b, [b[0] + 0.001, b[1], b[2], b[3]]], 2));
  // the lower lip shows under the cheeks and drops when talking
  const jy = -0.80 - 0.24 * open, jaw = H.tb([[0.36, -0.60, 0, 0.42], [0.62, jy, 0, 0.27]], 10); form([jaw], { ...coatOf(mixC(pal.coat, pal.inner, 0.30)), sh: 7, rw: 3, lw });
  form(skull, { ...coat, sh: 20, rw: 4.4, lw });
  for (const l of [-50, 50]) { const p = H.q(H.surf(l, -22)); if (p[2] < 0.1) continue; const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 27); gr.addColorStop(0, rgba('#ee6a66', 0.42 * (st.blush === undefined ? 1 : st.blush))); gr.addColorStop(1, rgba('#ee6a66', 0)); g.fillStyle = gr; g.fillRect(p[0] - 30, p[1] - 30, 60, 60); }
  // the mouth runs out from under the trunk on both sides
  const sm = h.smile === undefined ? 0.4 : h.smile, mp = (s, u) => { const c = H.surf(s * 40, 0, 1.0); return X([c[0] * 1.02 + 0.02, u, c[2] * 0.98]); };
  { const L = X([0.62, -0.62 + 0.13 * sm, -0.70]), R = X([0.62, -0.62 + 0.13 * sm, 0.70]), M = X([0.86, -0.86, 0]), dn = 34 * open; if (open > 0.05) { const Q = curve([[...L, 1], [lerp(L[0], M[0], 0.5), lerp(L[1], M[1], 0.75)], M, [lerp(R[0], M[0], 0.5), lerp(R[1], M[1], 0.75)], [...R, 1], [lerp(R[0], M[0], 0.45), M[1] + dn * 0.75], [M[0], M[1] + dn], [lerp(L[0], M[0], 0.45), M[1] + dn * 0.75]]); fxLine(Q, lw * 1.5, INK); fxFill('#7a2540', Q); g.save(); g.clip(Q); fxFill('#ee7a78', ell(M[0], M[1] + dn + 4, 46, 15)); g.restore(); }
    else stroke([[L[0], L[1]], [lerp(L[0], M[0], 0.4), lerp(L[1], M[1], 0.72)], M, [lerp(R[0], M[0], 0.4), lerp(R[1], M[1], 0.72)], [R[0], R[1]]], 5, INK, 0.12); for (const [p, s] of [[L, -1], [R, 1]]) stroke([[p[0] - 5 * s, p[1] - 8], [p[0] + 3 * s, p[1]], [p[0] - 1 * s, p[1] + 7]], 4, line, 0.1); }
  // tusks
  const tusk = side => { if (!ts || H.q([0.9, -0.6, 0.55 * side])[2] < -0.05) return; const cut = ts.broken === (side < 0 ? 'near' : 'far'), q = tr.tusk || 1, P = [[0.70, -0.34, 0.42, 0.105], [0.94, -0.50, 0.53, 0.100], [1.14, -0.64, 0.66, 0.078], [1.28, -0.66, 0.80, 0.026]].map(([f, u, s, r]) => [f, u, s * side, r]), c = coatOf(ts.color, { shade: '#c9a5a0' });
    if (cut) { const Q = [P[0], at3(P[0], P[1], 0.6), at3(P[1], P[2], 0.12)], e = H.q(Q[2]), r = Q[2][3] * 100, b = X(Q[0]), a = Math.atan2(e[1] - b[1], e[0] - b[0]); form([H.tb(Q, 12)], { ...c, sh: 6, rw: 3, lw }); hatForm(k, [ell(e[0] + Math.cos(a) * r * 0.55, e[1] + Math.sin(a) * r * 0.55, r * 0.45, r * 0.92, a)], mixC(ts.color, '#e0b98a', 0.45), { sh: 0, lw: lw * 0.8 }); }
    else form([H.tb(P, 20)], { ...c, sh: 7, rw: 3, lw }); };
  tusk(1); tusk(-1);
  // the trunk: grows out of the brow without a line, hangs down the chest and curls to one side
  const root = X([0.96, -0.30, 0]), pts = [[0.40, 0.06, 0, 0.44], [0.78, -0.14, 0, 0.43], [0.98, -0.48, 0, 0.385], [1.08, -0.92, 0, 0.325], [1.07, -1.36, -0.05 * sg, 0.275], [1.02, -1.74, 0.10 * sg, 0.235], [1.04, -1.98, 0.42 * sg, 0.205], [1.12, -1.90, 0.76 * sg, 0.175], [1.18, -1.62, 0.88 * sg, 0.15], [1.18, -1.42, 0.74 * sg, 0.135]].map(([f, u, s, r], i) => { const v = X([f, u < -0.48 ? -0.48 + (u + 0.48) * tl : u, (s * lerp(1, 0.80, VW) - sg * 0.13 * VW * smooth((-u - 0.5) / 0.8)) * (0.6 + 0.4 * tl)]), w = clamp((v[1] - root[1]) / 170), p = fxHang(k, v, root, w); return [p[0] + S * 0.55 * w * w, p[1], r * 100]; });
  const T = sample(pts, 60), N = T.length - 1, nrmAt = i => { const a = T[Math.max(0, i - 1)], b = T[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }, side2 = (i, m) => { const n = nrmAt(i); return [T[i][0] + n[0] * T[i][2] * m, T[i][1] + n[1] * T[i][2] * m]; };
  const trunk = limb(pts, 60), i0 = 19, cutY = T[i0][1], J = `M-600 -600H600V${F1(cutY)}H-600Z`, low = limb(T.filter((_, i) => i >= 9 && !(i % 2)).map((p, j, A) => { const i = 9 + j * 2 + 1, kk = smooth((i - 9) / 18), n = nrmAt(Math.min(N, i)), m = n[0] * LX < 0 ? 1 : -1, r = p[2]; return [p[0] + n[0] * m * r * (1 - kk), p[1] + n[1] * m * r * (1 - kk), Math.max(0.5, r * kk)]; }), 50), flat_ = { fill: coat.fill, sh: 0, lw };
  if (DV_H) { const [cx, cy, an, sc] = DV_H(), ca = Math.cos(an) * sc * z, sa = Math.sin(an) * sc * z; const F = sample(pts.map(([x, y, r]) => [cx + x * ca - y * sa, cy + x * sa + y * ca, (r + 7) * sc * z]), 13).slice(2), ro = ([x, y, r]) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6)]); DV_TRUNK = F.slice(1).map((p, i) => hullOf([...ro(F[i]), ...ro(p)])); }
  g.save(); g.clip({ d: HUGE + J }, 'evenodd'); form([trunk], flat_); g.restore(); g.save(); skull.forEach(outside); form([trunk], flat_); g.restore(); form([trunk], { ...flat_, lw: 0 });
  g.save(); clipTo([low]); form([low], { fill: 'rgba(0,0,0,0)', shade: coat.shade, shade2: coat.shade2, sh: 15, lw: 0 }); g.restore(); g.save(); g.clip({ d: HUGE + J }, 'evenodd'); form([trunk], { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: coat.rim, rw: 4 }); g.restore();
  for (const m of [-1, 1]) stroke([side2(i0 + 3, m), side2(i0, m), side2(i0 - 4, m * 0.99), side2(i0 - 9, m * 0.95)], lw * 1.7, INK, 0);
  g.save(); clipTo([trunk]); for (let i = 16; i < N - 3; i += 4) { const b = side2(i, 0.98), a = side2(i, -0.98), q = nrmAt(i), d = [q[1], -q[0]], r = T[i][2] * 0.26, w = i < 20 ? 0.45 : 0.72, mid = [T[i][0] + d[0] * r, T[i][1] + d[1] * r]; for (const [e, z1] of [[b, 1], [a, 1]]) stroke([e, [lerp(e[0], mid[0], 0.5) + d[0] * r * 0.45, lerp(e[1], mid[1], 0.5) + d[1] * r * 0.45], [lerp(e[0], mid[0], w), lerp(e[1], mid[1], w)]], 3.6, line, 0.05); } g.restore();
  { const e = T[N], n = nrmAt(N), d = [n[1], -n[0]], r = e[2]; for (const y of [-0.34, 0.34]) fxFill('rgba(74,22,52,.8)', ell(e[0] + d[0] * r * 0.55 + n[0] * r * y, e[1] + d[1] * r * 0.55 + n[1] * r * y, r * 0.26, r * 0.19, Math.atan2(n[1], n[0]))); }
  // kind eyes with a crease above and below, and soft brows
  const e = st.eyes, eyeAt = V.eyes || {}, lon = eyeAt.lon || 40, lat = eyeAt.lat || 4, EW = eyeAt.w || 18, EH = eyeAt.h || 21, ec = eyeAt.c || e.c, up = (h.brow || 0) * 6;
  for (const sd of [1, -1]) { const lo = lon * sd, d = H.dep(lo, lat); if (d < 0.16) continue; const p = H.q(H.surf(lo, lat, 0.99)), kk = clamp(d * 1.14); g.save(); clipTo(skull); eye([p[0], p[1]], EW * kk ** 0.8, EH, { side: sd, dir: 1, plain: 1, blink: h.blink || 0, happy: h.happy || 0, wide: h.wide || 0, look: h.look || [0, 0], iris: 1.12, pupil: 0.52, c1: ec[0], c2: ec[1], c3: ec[2] }); g.restore();
    stroke([H.on(lo - sd * 15, lat - 15, 1.02), H.on(lo, lat - 19, 1.02), H.on(lo + sd * 14, lat - 15, 1.02)], 3.6, line, 0.05); const tl2 = (h.browTilt || 0) * 5 + clamp(Math.abs(h.pitch || 0) / 30, 0, 1) * 9; stroke([H.on(lo - sd * 14, lat + 20 + up + tl2, 1.03), H.on(lo, lat + 25 + up, 1.03), H.on(lo + sd * 15, lat + 19 + up - tl2, 1.03)], 7.5, pal.mark || mixC(mulC(pal.coat, 0.5), '#40142e', 0.45), 0.2); }
  if (st.paint && (st.paint.type === 'tilak' || st.paint.type === 'naam')) indiaMark({ ...k, q: (l, a, r_) => k.q(l, a - 11, r_), B: (l, a, r_) => k.B(l, a - 11, r_) }, st);
  if (front) ear(-1);
  g.restore();
}

// ---------- animal-skin cloth, drawn on any painted garment: 'tiger' stripes or 'leopard' rosettes
const PELT = { tiger: '#3a2420', leopard: '#4a2c20' };
function pelt(paths, kind, col) {
  const c = col || PELT[kind], q = Math.pow(cam.s / S0, 1), o = pt(JOINT_MID0()), r = rnd(9); g.save(); clipTo(paths);
  if (kind === 'tiger') for (let i = -13; i < 26; i++) for (let j = -4; j <= 4; j++) { const x = o[0] + (j + (i & 1) * 0.5) * 92 * q + (r() - 0.5) * 22, y = o[1] + i * 25 * q + (r() - 0.5) * 7, L = (50 + r() * 34) * q * (i + j & 1 ? 1 : -1), h = (7 + r() * 8) * q; stroke([[x, y], [x + L * 0.5, y + h], [x + L, y + h * 0.3]], (10 + r() * 5) * q, c, 0.02); if (r() > 0.55) stroke([[x + L * 0.45, y + h], [x + L * 0.75, y + h * 2.1], [x + L * 1.05, y + h * 2]], 7 * q, c, 0.02); }
  else for (let i = -15; i < 30; i++) for (let j = -7; j <= 7; j++) { const x = o[0] + (j + (i & 1) * 0.5) * 46 * q + (r() - 0.5) * 10, y = o[1] + i * 29 * q + (r() - 0.5) * 9, R = (10 + r() * 3) * q, a0 = r() * 6; fxFill(rgba('#a8602c', 0.75), ell(x, y, R * 0.8, R * 0.7)); for (let n = 0; n < 4; n++) if (n !== 2 || r() > 0.4) { const a = a0 + n * 1.57; fxFill(c, ell(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.9, 6 * q, 4 * q, a + 1.57)); } }
  g.restore();
}
let DV_T = null, DV_H = null, DV_TRUNK = null; const JOINT_MID0 = () => DV_T ? DV_T(0.9, 0, 0) : [0, 1, 0];

// ---------- clothes and ornaments on the body. G = the hooks of outfit(), d = what it knows about the body
const DV_WEAR = ['garland', 'snake', 'waistcloth', 'stole', 'anklets'];
function divineWear(X, wear, G, d) {
  const { S, T, legs, flow, up } = X, { q, px, E, onLeg, onArm, inflate, ring } = d, on = n => wear[n] && dvObj(wear[n]), base = Object.assign({}, G);
  const ga = on('garland'), sn = on('snake'), wc = on('waistcloth'), so = on('stole'), an = on('anklets'), lay = 0.012 + (wear.top || wear.drape || wear.sari ? 0.012 : 0), fat = 1 + 0.5 * S.w;
  // a point that hangs in front of the body, e metres under the hips; when the body bows it hangs from the neck instead
  const bow = smooth((0.88 - up[1]) / 0.35) * (1 - smooth((0.62 - (legs[0].hip[1] - Math.min(legs[0].knee[1], legs[1].knee[1])) / S.thigh) / 0.2)), sit = smooth((0.62 - (legs[0].hip[1] - Math.min(legs[0].knee[1], legs[1].knee[1])) / S.thigh) / 0.25), hipY = T(0, 0, 0)[1], neck = T(1.0, 0.06, 0);
  const chest = (m, z, pad) => { const TL = len(sub(T(1, 0, 0), T(0, 0, 0))), u = 1 - m / TL; let p; if (u > 0.04) p = X.front(Math.min(u, 1.0), z, pad); else { const b = X.front(0.04, z, pad), e = -u * TL + 0.04 * TL, y = b[1] - e, xs = legs.map(l => { const f = y > l.knee[1] ? (l.hip[1] - y) / ((l.hip[1] - l.knee[1]) || 1) : 1 + (l.knee[1] - y) / ((l.knee[1] - l.ank[1]) || 1); return onLeg(l, clamp(f, 0, 1.9))[0] + S.rH * lerp(0.98, 0.62, clamp(f / 1.6)); }), x = lerp(b[0], Math.max(b[0] - 0.02, ...xs), smooth(e / (0.35 * S.h))) + pad * 0.5; p = [x - flow * 0.55 * e, y + 0.06 * Math.abs(flow) * e, z * (1 - 0.05 * e)]; if (sit) { const e2 = 0.15 * S.h * Math.tanh(e / (0.15 * S.h)); p = at3(p, [b[0] + e2 * 0.9 + 0.02, Math.max(b[1] - e2 * 0.42, 0.05), z * (1 - 0.8 * e2)], sit); } }
    return bow ? at3(p, [neck[0] + pad + 0.02 - flow * 0.3 * m, Math.max(0.05, neck[1] - m), z], bow * smooth(m / 0.25)) : p; };

  // ---- a thick garland of round flowers
  const garland = () => {
    const c = fabric(ga.color || '#f29a1f'), c2 = fabric(ga.second || '#c22f3a'), L = ga.length === undefined ? 1 : ga.length, TL = len(sub(T(1, 0, 0), T(0, 0, 0))), knee = TL + S.thigh * 0.98, Dp = L <= 1 ? TL * 0.86 * lerp(0.6, 1, clamp((L - 0.5) / 0.5)) : lerp(TL * 0.86, knee, clamp(L - 1)), W = 0.108 * q * fat, r = 0.030 * q * (1 + 0.12 * S.w), pad = lay + 0.012;
    const half = [[0.10, 0.92, 0.00], [0.55, 0.985, 0.00], [0.86, 0.90, 0], [1.0, 0.66, 0], [0.98, 0.36, 0], [0.86, 0.13, 0]].map(([z, m]) => chest(Dp * m, z * W, pad)), top = [T(1.02, 0.045 * fat, 0.082 * q * fat), T(1.09, -0.02, 0.080 * q * fat)], one = m => [...half, ...top].map((p, i) => { if (m > 0) return p; const zz = i < 6 ? [0.10, 0.55, 0.86, 1.0, 0.98, 0.86][i] * W : 0; return i < 6 ? chest(Dp * [0.92, 0.985, 0.90, 0.66, 0.36, 0.13][i], -zz, pad) : i === 6 ? T(1.02, 0.045 * fat, -0.082 * q * fat) : T(1.09, -0.02, -0.080 * q * fat); });
    // walk both strands at an even step, from the shoulders down
    const strand = m => { const P = [...one(m).reverse(), chest(Dp, 0, pad)], F = sample(P, 90), o = []; let s = 0, want = 0; for (let i = 0; i < F.length; i++) { if (i) s += len(sub(F[i], F[i - 1])); if (s >= want) { o.push(F[i]); want += r * 1.36; } } return o; };
    const seen_ = p => pj(p)[2] - pj(T(0.6, 0, 0))[2] > -0.02 || VW > 0.4, list = [...strand(-1).filter(seen_).map((p, i) => [p, i]), ...strand(1).map((p, i) => [p, i])], R = px(r) , mk = ([p, i]) => { const v = pt(p); return [v[0], v[1], i]; }, F2 = list.map(mk);
    const scal = (x, y, a, rr, n = 9) => { let s = ''; for (let j = 0; j < n; j++) s += ell(x + Math.cos(a + j * 2 * Math.PI / n) * rr * 0.72, y + Math.sin(a + j * 2 * Math.PI / n) * rr * 0.72, rr * 0.36, rr * 0.36).d; return s + ell(x, y, rr * 0.8, rr * 0.8).d; };
    const bloom = (x, y, i, k, col) => { const a = i * 0.7; g.fillStyle = INK; g.fill({ d: scal(x, y, a, k + 3.6 * WEIGHT) }); g.fillStyle = col[1]; g.fill({ d: scal(x, y, a, k) }); g.fillStyle = col[0]; g.fill({ d: scal(x + k * 0.10 * LX, y - k * 0.09, a, k * 0.90) }); g.fillStyle = rgba(col[1], 0.75); g.fill({ d: scal(x, y, a + 0.4, k * 0.56, 7) }); g.fillStyle = mixC(col[0], '#fff0b0', 0.28); g.fill({ d: scal(x + k * 0.05 * LX, y - k * 0.05, a + 0.4, k * 0.46, 7) }); };
    for (const [x, y, i] of F2) bloom(x, y, i, R, i % 4 === 3 ? c2 : c);
    const b = pt(chest(Dp + 0.012, 0, pad + 0.012)), e = pt(chest(Dp + 0.10 * q, 0, pad)), t0 = [e[0] - b[0], e[1] - b[1]], tl = Math.hypot(...t0) || 1, tk = clamp(tl, R * 2.2, R * 2.8) / tl, t = [t0[0] * tk, t0[1] * tk]; for (const m of [-1, 0, 1]) cloth([curve([[b[0], b[1], 1], [b[0] + t[0] * 0.6 + m * R * 0.75 - R * 0.32, b[1] + t[1] * 0.6], [b[0] + t[0] + m * R * 0.95, b[1] + t[1] * (m ? 0.88 : 1.1), 1], [b[0] + t[0] * 0.6 + m * R * 0.75 + R * 0.32, b[1] + t[1] * 0.6]])], fabric(ga.leaf || '#4f9a4a'), { sh: 0.008, rw: 2.4 }); bloom(b[0], b[1], 2, R * 1.45, c2); };

  // ---- a cloth laid over both shoulders, its ends hanging in front
  const stole = () => { const c = fabric(so.color || '#f2b632'), t = fabric(so.trim || mixC(c[0], '#fff0c8', 0.6)), TL = len(sub(T(1, 0, 0), T(0, 0, 0))), Dp = TL * 1.0 + 0.16 * S.h, Z = S.shW;
    for (const m of [-1, 1]) { const rows = [[1.10, -0.035, 0.34, 0.66], [1.045, 0.035, 0.34, 0.92]].map(([u, f, a, b]) => [T(u, f, m * Z * a), T(u - 0.03 * (b - a), f - 0.012, m * Z * b)]); for (const [k, a, b] of [[0.13, 0.36, 0.98], [0.32, 0.36, 0.90], [0.55, 0.36, 0.84], [0.78, 0.38, 0.84], [1, 0.38, 0.88]]) rows.push([chest(Dp * k, m * Z * a, lay), chest(Dp * k, m * Z * b, lay)]);
      if (VW < 0.5 && m < 0) rows.shift(); const A = rows.map(r => pt(r[0])), B = rows.map(r => pt(r[1])), n = rows.length - 1, on_ = (k, v) => { const s = k * n, i = Math.min(n - 1, Math.floor(s)), w = s - i, a = [lerp(A[i][0], A[i + 1][0], w), lerp(A[i][1], A[i + 1][1], w)], b = [lerp(B[i][0], B[i + 1][0], w), lerp(B[i][1], B[i + 1][1], w)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
      const P = curve([...A.map((p, i) => i === 0 || i === n ? [...p, 1] : p), ...B.slice().reverse().map((p, i) => i === 0 || i === n ? [...p, 1] : p)]); const e0 = on_(1, 0), e1 = on_(1, 1); for (let i = 0; i < 6; i++) { const x = lerp(e0[0], e1[0], (i + 0.5) / 6), y = lerp(e0[1], e1[1], (i + 0.5) / 6); stroke([[x, y - 3], [x - px(flow * 0.02), y + 17 * q]], 8.6 * q, INK, 0.7); stroke([[x, y - 3], [x - px(flow * 0.02), y + 15 * q]], 4.4 * q, t[0], 0.7); }
      cloth([P], c, { sh: 0.022, rw: 4 }); g.save(); g.clip(P); for (const v of [0.36, 0.66]) stroke([0.12, 0.35, 0.6, 0.82].map(k => on_(k, v + 0.05 * Math.sin(k * 9))), 3.6 * q, rgba(c[2], 0.6), 0.05); for (const v of [0.05, 0.95]) stroke([0, 0.2, 0.4, 0.6, 0.8, 1].map(k => on_(k, v)), 9 * q, t[0], 0.95); for (const [k, w] of [[0.945, 20], [0.875, 5]]) stroke([on_(k, -0.2), on_(k, 0.5), on_(k, 1.2)], w * q, t[0], 1); stroke([on_(0.945, -0.2), on_(0.945, 0.5), on_(0.945, 1.2)], 4 * q, c[1], 1); g.restore(); } };

  // ---- a cloth tied round the hips, knotted at the near side with two hanging ends
  const waist = () => { const c = fabric(wc.color || '#c8322f'), t = fabric(wc.trim || DV_GOLD), hem = 0.022, big = b => R4(b, b[3] + hem), W = [wrap([...X.mid, ...X.hipB].map(big)), wrap([...(X.belB || X.hipB), ...X.hipB].map(big))], R = (u, a) => pt(X.ring(u, a * D, hem) || T(u, S.rH, 0)), hi = [], lo = [], A = lerp(-64, -108, VW), Bq = lerp(154, 108, VW);
    for (let i = 0; i <= 8; i++) { const a = lerp(A, Bq, i / 8), sag = Math.exp(-Math.pow((a - lerp(8, 0, VW)) / 48, 2)); hi.push(R(0.150 - 0.025 * sag, a)); lo.push(R(0.035 - 0.085 * sag, a)); } const ext = P => { const n = P.length - 1, m = P[0][0] < P[n][0] ? 1 : -1; return [[P[0][0] - 60 * m, P[0][1]], ...P, [P[n][0] + 60 * m, P[n][1]]]; }, H = ext(hi), Lo = ext(lo), mid = v => H.map((p, i) => [lerp(p[0], Lo[i][0], v), lerp(p[1], Lo[i][1], v)]), zone = { d: poly([...sample(H, 40), ...sample(Lo, 40).reverse()]) };
    g.save(); g.clip(zone); cloth(W, c, { sh: 0.05, rw: 5 }); clipTo(W); for (const v of [0.34, 0.58]) stroke(mid(v), 4 * q, rgba(c[2], 0.65), 0.6); stroke(mid(0.90), 13 * q, t[0], 1); stroke(mid(0.80), 3 * q, rgba(t[2], 0.8), 1); g.restore(); g.save(); clipTo(W); for (const P of [H, Lo]) stroke(P, LW() * 1.15, INK, 0.95); g.restore();
    const a0 = lerp(46, 40, VW), k0 = X.ring(0.075, a0 * D, 0.034) || T(0.075, S.rH, 0.06), k = pt(k0), tail = (dz, len_, w, lag) => { const pr = v => { const y = k0[1] - len_ * v, f = clamp(-(T(0, 0, 0)[1] - y) / S.thigh * -1, 0, 1), l = legs[0], out = Math.max(0, onLeg(l, f)[0] - l.hip[0]); const yy = y + 0.05 * Math.abs(flow) * v, over = Math.max(0, 0.03 - yy); return [k0[0] + out * 0.7 * v * (1 - sit) - flow * lag * v * v + over * 0.5, yy + over, k0[2] + dz * v]; }, C1 = [0, 0.35, 0.7, 1].map(v => pt(pr(v))), wd = v => px(w * lerp(0.30, 1, Math.pow(v, 0.7))), L_ = C1.map((p, i) => [p[0] - wd(i / 3), p[1]]), R_ = C1.map((p, i) => [p[0] + wd(i / 3), p[1] + (i === 3 ? 7 * q : 0)]);
      const P = curve([[...L_[0], 1], L_[1], L_[2], [...L_[3], 1], [C1[3][0] - wd(1) * 0.35, C1[3][1] + 10 * q], [C1[3][0] + wd(1) * 0.3, C1[3][1] + 1 * q], [...R_[3], 1], R_[2], R_[1], [...R_[0], 1]]); cloth([P], c, { sh: 0.014 }); g.save(); g.clip(P); for (const m of [-0.35, 0.3]) stroke([0, 1, 2, 3].map(i => [C1[i][0] + wd(i / 3) * m, C1[i][1]]), 3.4 * q, rgba(c[2], 0.65), 0.05); const y = lerp(C1[2][1], C1[3][1], 0.62), x = lerp(C1[2][0], C1[3][0], 0.62); stroke([[x - 90, y], [x, y + 5], [x + 90, y + 2]], 13 * q, t[0], 1); g.restore(); };
    tail(-0.020, 0.30 * S.h, 0.040 * q, 0.30); tail(0.026, 0.22 * S.h, 0.036 * q, 0.42); const z = px(0.036 * q); cloth([ell(k[0], k[1], z, z * 0.84, -0.25)], c, { sh: 0.014 }); stroke([[k[0] - z * 0.5, k[1] - z * 0.3], [k[0], k[1] + z * 0.05], [k[0] + z * 0.5, k[1] - z * 0.15]], 3.4 * q, rgba(c[2], 0.8), 0.1); };

  // ---- a cobra round the neck: the tail lies on the far side of the chest, the hood stands up beside the near shoulder
  const snake = () => { const c = fabric(sn.color || '#5d8a4e'), pale = mixC(c[0], '#fff0c0', 0.62), r = 0.0235 * q, sh = S.shW, sw_ = -flow * 0.06, ringP = a => T(1.030 - 0.055 * Math.cos(a * D), 0.088 * q * fat * Math.cos(a * D) + 0.006, 0.108 * q * fat * Math.sin(a * D)), z = sh * lerp(1.02, 1.0, VW), lift = 0.17 * S.h, b0 = T(1.055, -0.015, z * 0.82), Hd = [b0[0] - 0.050 + sw_, b0[1] + lift, z + 0.035];
    const body = [[X.front(0.47, -sh * 0.10, 0.016), 0.16], [X.front(0.46, -sh * 0.26, 0.018), 0.36], [X.front(0.54, -sh * 0.42, 0.022), 0.58], [X.front(0.68, -sh * 0.50, 0.026), 0.78], [X.front(0.82, -sh * 0.50, 0.028), 0.90], [X.front(0.94, -sh * 0.38, 0.030), 1], [ringP(-20), 1.05], [ringP(18), 1.08], [ringP(54), 1.08], [T(1.070, -0.012, z * 0.74), 1.06], [T(1.085, -0.035, z * 0.98), 1.0], [[lerp(b0[0], Hd[0], 0.45) - 0.012, b0[1] + lift * 0.36, z + 0.050], 0.92], [[Hd[0], Hd[1] - lift * 0.30, Hd[2]], 0.86], [Hd, 0.8]].map(([p, k]) => R4(p, r * k));
    const P = sample(body, 80), TB = p => { const v = pj(p); return [v[0], v[1], p[3] * cam.s]; }, F = P.map(TB), tb = limb(body.map(TB), 80), h = pt(Hd), k = px(0.050 * q), M = (x, y) => [h[0] + x * k, h[1] + y * k];
    // the hood opens behind the head, wide in the middle and closing into the neck
    const hood = curve([[...M(-0.30, 1.75)], M(-0.72, 1.05), M(-1.02, 0.30), M(-0.78, -0.42), M(-0.10, -0.72), M(0.62, -0.46), M(0.92, 0.26), M(0.66, 1.05), M(0.30, 1.75)]); cloth([tb, hood], c, { sh: 0.012, rw: 3.6 });
    g.save(); g.clip(tb); let sp = 99; for (let i = 5; i < 66; i++) { sp += Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]); if (sp < 21 * q) continue; sp = 0; const a = F[i], b = F[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], w = a[2]; fxFill(rgba(pale, 0.75), ell(a[0], a[1], w * 0.42, w * 0.62, Math.atan2(dy, dx))); } g.restore();
    // paler belly scales on the inside of the hood, and its mark
    const bel = curve([M(-0.20, 1.7), M(-0.40, 1.0), M(-0.50, 0.35), M(-0.02, 0.10), M(0.46, 0.35), M(0.36, 1.0), M(0.20, 1.7)]); fxFill(pale, bel); g.save(); g.clip(bel); for (const y of [0.55, 0.85, 1.15, 1.45]) stroke([M(-0.6, y), M(0, y + 0.10), M(0.6, y)], 3 * q, rgba(c[1], 0.7), 0.2); g.restore(); for (const x of [-0.70, 0.62]) fxFill(rgba(c[2], 0.7), ell(...M(x, 0.30), k * 0.12, k * 0.20, x > 0 ? -0.2 : 0.2));
    const hd = curve([M(-0.46, -0.32), M(-0.36, -0.78), M(0.05, -0.96), M(0.46, -0.76), M(0.58, -0.30), M(0.40, 0.10), M(0.10, 0.22), M(-0.26, 0.08)]); const tg = M(0.16, 0.22); stroke([tg, M(0.20, 0.44), M(0.10, 0.62)], 4.6 * q, '#d8405a', 0.4); stroke([M(0.19, 0.40), M(0.30, 0.50), M(0.34, 0.62)], 3.6 * q, '#d8405a', 0.2); cloth([hd], c, { sh: 0.010, rw: 3 });
    for (const x of [-0.16, 0.36]) { const e = M(x, -0.42); fxFill(INK, ell(e[0], e[1], k * 0.155, k * 0.185)); fxFill('#ffe9a8', ell(e[0], e[1], k * 0.115, k * 0.145)); fxFill(INK, ell(e[0] + k * 0.02, e[1], k * 0.060, k * 0.105)); fxFill('#fff', ell(e[0] + k * 0.045 * LX, e[1] - k * 0.05, k * 0.030, k * 0.034)); } stroke([M(-0.14, -0.02), M(0.12, 0.08), M(0.38, -0.03)], 3 * q, INK, 0.15); };

  const face_ = () => { if (VW < 0.5 || !DV_H) return; const [cx, cy, an, sc] = DV_H(); if (cy + 96 * sc > pt(T(1.0, 0.04, 0))[1]) outside(ell(cx, cy, 90 * sc, 94 * sc, an)); };
  const layers = () => { if (so) stole(); if (ga) garland(); };
  G.over = () => { base.over(); if (wc) waist(); layers(); if (sn) snake(); };
  if (so || ga || sn) { const old = X.ontop; X.ontop = () => { if (old) old(); g.save(); face_(); if (DV_TRUNK) { DV_TRUNK.forEach(outside); } layers(); g.restore(); }; }
  // a sari or a wrap comes over the far shoulder after the body: the garland and the stole go on top of it again
  const over2 = VW >= 0.5 && (so || ga) && (wear.sari || wear.drape), a1 = X.arms[1];
  if (sn || over2) X.crest = () => { if (over2) { g.save(); face_(); clipTo([sw([R4(T(1.0, 0.02, -S.shW * 0.40), 0.075 * S.h), R4(at3(a1.sh, a1.el, 0.1), 0.085 * S.h)], 8)]); layers(); g.restore(); } if (sn) { g.save(); face_(); snake(); g.restore(); } };
  // ---- anklets with little bells
  if (an) X.ankle = i => { const l = legs[i], c = fabric(i && VW < 0.5 ? mulC(an.color || DV_GOLD, 0.9) : an.color || DV_GOLD), dir = sub(l.ank, l.knee), r = 0.036 * S.foot * (1 + 0.3 * S.w) + 0.004; if (dot(nrm(dir), VIEWD) > 0.8) return; for (const u of [1.80, 1.865]) band(onLeg(l, u), dir, 0.0085 * q, r + (u - 1.8) * 0.02, c, { sh: 0.005, rw: 2.4 }); const s = nrm(cross(nrm(dir), VIEWD)), f = nrm(cross(s, nrm(dir))), p = onLeg(l, 1.90), sg = dot(f, VIEWD) < 0 ? -1 : 1; for (let j = -2; j <= 2; j++) { const t = j * 0.52, b = pt(add(add(p, s, r * Math.sin(t)), f, sg * r * Math.cos(t))); fxDot(INK, b[0], b[1], 6.6 * q); fxDot(c[0], b[0], b[1], 4.6 * q); fxDot('rgba(255,255,255,.75)', b[0] + 1.3 * LX, b[1] - 1.5, 1.4); } };
  return G;
}
