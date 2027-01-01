// One head for everybody. Units: the reference head is about 150 wide; origin = middle of the head, y down. Drawn as if turned right, X() mirrors it.
// h (from the pose): yaw -1..1, pitch, tilt, mouth, eye {px,py,top,bot,shut,size,smile,tilt,big}, eye2, brow {up,ang}, brow2, jaw, tears
let SK, SKD, HAIR, HAIRL, GOLD = '#F6B62F';                                       // the colours of the person being drawn
const lock = (a, b, c, r) => tube([[...a, r], [...b, r * .78], [...c, 1.6]]);
function eyeDraw(x, y, rx, ry, e, side, f) {
  const N = 26, T = [], B = [], top = e.top ?? -1.2, bot = e.bot ?? 1.2, tilt = (e.tilt || 0) * side, lash = f.lash || 0, iris = f.iris || ['#5A2F1A', '#7A4524'];
  for (let i = 0; i <= N; i++) {
    const u = Math.cos(Math.PI * (1 - i / N)), h = Math.sqrt(1 - u * u);
    let a = Math.max(-h, top + tilt * u + .12 * u * u), b = Math.min(h, bot - (e.smile || 0) * (1 - u * u));
    if (e.taper) {
      const pinch = e.taper * u * u * h, rise = e.taper * u * side * .32;
      a += pinch - rise; b -= pinch + rise;
    }
    if (a > b) a = b = (a + b) / 2;
    if (e.lid) {
      const seam = 5 / ry + .33 * (1 - u * u);
      a = lerp(a, seam, e.lid); b = lerp(b, seam, e.lid);
    }
    T.push([x + u * rx, y + a * ry]); B.push([x + u * rx, y + b * ry]);
  }
  const lashes = (x0, y0, d) => { for (let i = 0; i < 1 + lash; i++) ink([[x0 - side * i * 6, y0 - d * i * 2.5], [x0 + side * (9 + 3 * lash - i * 2), y0 - d * (6 + i * 5)]], 5, INK, 1, .1); };
  if (e.shut > .5 || e.lid > .89) { const d = e.shut > 1.5 ? -1 : 1; ink([[x - rx, y + 5 * d], [x - rx * .4, y + 5 * d + ry * .30 * d], [x + rx * .4, y + 5 * d + ry * .30 * d], [x + rx, y + 5 * d]], 7.5, INK, .4, .4); if (d > 0) { ink([[x + side * rx * .75, y + 9], [x + side * rx * (1.25 + .1 * lash), y + 14 + lash]], 4.5); ink([[x + side * rx * .4, y + 12], [x + side * rx * .8, y + 20 + lash]], 4); } return; }
  const p = poly([...T, ...B.slice().reverse()]); line(p, 3.2); fill(p, '#FFFEFA');
  inside(p, null, () => { const r = ry * .74 * (e.size || 1), px = x + (e.px || 0) * (rx - r * .55), py = y + (e.py || 0) * (ry - r * .6); fill(ell(px, py, r * .94, r * 1.05), iris[0]); fill(ell(px, py + r * .25, r * .7, r * .7), iris[1]); fill(ell(px, py, r * .56, r * .64), '#120C12'); fill(ell(px + r * .34, py - r * .4, r * .26), '#fff'); fill(poly([...T.map(q => [q[0], q[1] + 4]), ...T.slice().reverse().map(q => [q[0], q[1] - 9])]), 'rgba(20,18,45,.16)'); });
  ink(T, 8.6 + lash * .7, INK, .35, .45); const q = T[side > 0 ? N - 2 : 2]; lashes(q[0], q[1] + 1, 1);
}
const DARK = '#6A1C2A', TONGUE = '#EF6A62';
const MOUTHS = {
  smile: c => { ink([[-23, -5], [-9, 5], [9, 5], [23, -6]], 5.4, c, .4, .4); ink([[20, -10], [26, -4]], 3.4); },
  flat: c => ink([[-15, 1], [0, 2], [15, 0]], 5.2, c, .4, .4),
  kiss: c => ink([[-9, -1], [0, 3], [9, -1]], 5.4, c, .4, .4),
  sad: c => { ink([[-19, 7], [-7, -2], [7, -2], [19, 7]], 5.4, c, .4, .4); ink([[-5, 13], [5, 13]], 3, SKD); },
  pout: c => { ink([[-12, 3], [0, -4], [12, 3]], 5.6, c, .5, .5); ink([[-6, 10], [0, 12], [6, 10]], 3.2, SKD); },
  o: () => { const p = ell(0, 4, 11, 14); shape(p, DARK, 4.6); inside(p, null, () => fill(ell(0, 15, 9, 7), TONGUE)); },
  gasp: () => { const p = blob([[-16, -6], [0, -13], [16, -6], [18, 12], [0, 23], [-18, 12]]); shape(p, DARK, 4.8); inside(p, null, () => { fill(ell(0, 24, 15, 11), TONGUE); fill(poly([[-20, -20], [20, -20], [14, -6], [-14, -6]]), '#fff'); }); },
  laugh: () => { const p = blob([[-34, -13], [0, -7], [34, -13], [27, 15], [0, 31], [-27, 15]]); shape(p, DARK, 4.8); inside(p, null, () => { fill(ell(0, 33, 20, 15), TONGUE); fill(poly([[-46, -26], [46, -26], [30, -1], [0, 3], [-30, -1]]), '#fff'); }); },
  grin: () => { const p = blob([[-28, -10], [0, -5], [30, -15], [22, 7], [0, 14], [-19, 7]]); shape(p, '#fff', 4.8); ink([[-20, 1], [0, 5], [24, -4]], 2.6, '#9aa3bd'); },
  cry: () => { const p = blob([[-24, 6], [-12, -10], [12, -10], [24, 6], [16, 20], [-16, 20]]); shape(p, DARK, 4.8); inside(p, null, () => { fill(ell(0, 22, 15, 9), TONGUE); fill(poly([[-30, -20], [30, -20], [16, -5], [-16, -5]]), '#fff'); }); },
  grit: () => { const p = blob([[-24, -8], [0, -10], [24, -8], [26, 6], [0, 10], [-26, 6]]); shape(p, '#fff', 4.8); inside(p, null, () => { line(curve([[-30, 0], [30, 0]]), 3); for (const x of [-13, 0, 13]) line(curve([[x, -12], [x, 12]]), 2.4); }); },
  talk: () => { const p = blob([[-20, -6], [0, -8], [20, -7], [15, 9], [0, 15], [-15, 9]]); shape(p, DARK, 4.6); inside(p, null, () => { fill(ell(0, 16, 12, 8), TONGUE); fill(poly([[-30, -20], [30, -20], [16, -4], [-16, -4]]), '#fff'); }); } };
// Parts for heads. hair: { back(q), front(q) }; topper: { back(q), front(q) }; mark(q). q = { X, F, k, s, w (lag), P (pitch), c (the character) }
const HAIRS = {}, TOPS = {}, MARKS = {}, BEARDS = {}, EARS = {}, HEADS = {};
function headBase(h, C) { const y = clamp(h.yaw || 0, -1, 1), s = y < 0 ? -1 : 1, k = Math.abs(y); return { X: v => v * s, F: 68 * k, k, s, y, P: h.pitch || 0, fy: 12 * (h.pitch || 0), h, C, f: C.face || {} }; }
function headBack(h, w, C) { if (HEADS[C.head]) { HEADS[C.head].back && HEADS[C.head].back({ ...headBase(h, C), w }); return; } const q = { ...headBase(h, C), w }; for (const t of C.tops || []) TOPS[t].back && TOPS[t].back(q); const H = HAIRS[C.hair.style]; H.back && H.back(q); }
// As the face turns, the far eye disappears behind the bridge of the nose.
// Compress the drawing about its own centre, including brows and lashes.
function farFeature(h, x, draw) {
  const width = h.expression?.far;
  if (width === undefined) {
    if (!h.profile) return draw();
    g.save(); g.globalAlpha *= 1 - h.profile; draw(); g.restore(); return;
  }
  if (width < .15) return;
  g.save(); g.translate(x, 0); g.scale(width, 1); g.translate(-x, 0); draw(); g.restore();
}
function turnedOutline(q, fw, fh, rd, J) {
  const { X, F, fy, h, f } = q, { profile: t, chin } = h.expression;
  const point = (x, y, px, py) => [X(lerp(x, px, t)), lerp(y, py, t)];
  const width = fw * rd, cheek = 61 * fw + F * .9;
  const bridge = 122 + 35 * (fw - 1), nose = bridge + 16 + 10 * ((f.nose || 1) - 1);
  const lip = bridge, j = 96 * fh + J, middle = 34 + fy * 1.7;
  return blob([
    point(-72 * fw + F, -36, -32, -36), point(-73 * fw + F, 16, -38, 16),
    point(-60 * width + F * .94, 56 * fh, -19, 55 * fh),
    point(-30 * width + F * .85, 84 * fh + J * .7, 34, 84 * fh + J * .7),
    point(F * .72, j, 83 + chin, j), point(32 * width + F * .8, 86 * fh + J * .8, 106 + chin, j - 8),
    point(cheek, 54 * fh, lip - 3, 76 * fh + J * .6),
    point(66 * fw + F * .9, 44 * fh, lip - 4, 66 * fh + J * .4),
    point(69 * fw + F * .9, 37 * fh, lip, 59 * fh + J * .3),
    point(70 * fw + F * .9, 31 * fh, lip + 1, middle + 13),
    point(71 * fw + F * .9, 24, nose - 3, middle + 5),
    point(71 * fw + F * .9, 18, nose, middle - 1),
    point(70 * fw + F * .94, 4, bridge + 9, middle - 17),
    point(70 * fw + F * .98, -12, bridge + 6, -6),
    point(70 * fw + F, -50, 134, -50),
    [X(40 + F), -100], [X(-40 + F), -100]
  ]);
}
function headFront(h, w, C) {
  const q = { ...headBase(h, C), w }, { X, F, k, s, fy, f } = q; if (HEADS[C.head]) return HEADS[C.head].front(q);
  const profile = h.profile || 0, J = h.jaw || 0, E = h.eye || {}, fw = f.w || 1, fh = f.h || 1, rd = 1 + .25 * (f.round || 0), nk = f.neck || 0, lipc = f.lip || INK;
  const ear = (x, sc, far) => { if (f.noear) return; shape(ell(X(x), 30 + fy * .3, 23 * sc, 29), SK); ink([[X(x + 8 * sc), 17], [X(x - 7 * sc), 16], [X(x - 9 * sc), 30], [X(x - 1 * sc), 39]], 3.6, SKD, .3, .3); const e = EARS[C.ear || 'none']; if (e) e(X(x + 3 * sc) + (h.ring || 0), 66 + fy * .3, C, far); };
  if (k < .45) ear(86 * fw - 30 * k, 1 - k, 1);
  const lo = (x, y) => [X((x * fw * rd) + F * (x < -40 ? .94 : x < -10 ? .85 : x < 10 ? .72 : x < 40 ? .8 : .9)), y];
  const face = h.expression ? turnedOutline(q, fw, fh, rd, J) : blob([[X(-72 * fw + F), -36], [X(-73 * fw + F), 16], lo(-60, 56 * fh), lo(-30, 84 * fh + J * .7), [X(F * .72 + 19 * profile * fw * rd), 96 * fh + J], [X((32 + 23 * profile) * fw * rd + F * .8), 86 * fh + J * .8], lo(61 + 4 * profile, 54 * fh), ...(profile ? [[X(71 * fw + F * .9 + 19 * profile), 35 + fy * 1.2]] : []), [X(71 * fw + F * .9), 18], [X(70 * fw + F * .98), -12], [X(70 * fw + F), -50], [X(40 + F), -100], [X(-40 + F), -100]]);
  shape(face, SK); ear(-86 * fw + 38 * k + (h.expression ? 16 * profile : 0), 1);
  q.face = face; const c = q.c = 93 * k, far = 1 - .46 * k, gap = 33 * (f.gap || 1), ey = (f.ey || 0), eN = [X(-gap + c * .95 + (h.expression ? 17 * profile : 0)), 4 + ey + fy * 1.6], eF = [X(gap + c * 1.02 - (h.expression ? 7 * (1 - h.expression.far) : 0)), 1 + ey + fy * 1.6], big = (E.big || 1) * (f.eye || 1);
  g.save(); g.globalAlpha *= f.blush ?? .28; fill(ell(X(-46 + c * .9), 44 + fy, 15, 8), f.blushc || '#C7538F'); farFeature(h.expression ? h : {}, X(44 + c * .8), () => fill(ell(X(44 + c * .8), 42 + fy, 12 * far, 8), f.blushc || '#C7538F')); g.restore();
  for (const m of C.marks || []) MARKS[m].under && MARKS[m].under(q);
  eyeDraw(eN[0], eN[1], 26 * big * (1 - .17 * profile), 25 * big, E, -s, f);
  farFeature(h, eF[0], () => eyeDraw(eF[0], eF[1], 26 * far * big, 25 * big, { ...E, ...(h.eye2 || {}) }, s, f));
  const bt = f.brow || 1, bc = f.browc || (HAIR === '#FFFFFF' ? '#8b8b96' : INK), B = h.brow || {}, br = (p, sd, z, b) => { const u = -43 - (b.up || 0) * 13, a = (b.ang || 0) * 13; fill(tube([[p[0] + sd * 31 * z, p[1] + u + 6 - a, 2.4 * bt], [p[0] + sd * 10 * z, p[1] + u - 5, 6.4 * bt], [p[0] - sd * 19 * z, p[1] + u - 3 + a, 5.2 * bt]]), bc); };
  br(eN, -s, 1, B);
  farFeature(h, eF[0], () => br(eF, s, far, { ...B, ...(h.brow2 || {}) }));
  const nx = X(4 + c * 1.12 + 16 * profile), ny = 34 + fy * 1.7, ns = f.nose || 1;
  if (h.expression && profile > 0) {
    const x = lerp(nx, X(118 + 35 * (fw - 1)), profile);
    ink([[x - X(8), ny - 1], [x - X(4), ny + 5], [x + X(6), ny + 6]], 4.1, SKD, .4, .2);
  } else { ink([[nx - X(7 * ns), ny + 2 - 5 * (ns - 1)], [nx + X(1 * ns), ny + 5], [nx + X(7 * ns), ny - 1]], 4.4, INK, .3, .3); if (ns > 1.25) ink([[nx + X(5), ny - 22], [nx + X(10), ny - 8]], 3.2, SKD, .2, .3); }
  q.mouth = [X(c * .92 + (h.expression ? (C.beard ? 3 : 10) : 9) * profile) + (h.mx || 0), 60 * (fh * .5 + .5) + fy * 1.1 + J * .3]; const bd = BEARDS[C.beard]; if (bd) bd(q);
  if (h.mouth !== 'none') place(q.mouth[0], q.mouth[1], h.expression ? s * (.10 * profile - .035 * h.expression.hit) : 0, s * (h.expression?.width || 1) * (1 - .14 * k - .27 * profile) * (h.ms || 1), h.ms || 1, () => (MOUTHS[h.mouth || 'smile'])(lipc));
  if (bd && bd.over) bd.over(q);
  if (h.tears > .01) for (const [p, r] of [[eN, 1], [eF, far]]) { if (profile && p === eF) continue; const l = h.tears; shape(tube([[p[0] - s * 4, p[1] + 24, 3.5], [p[0] - s * 7, p[1] + 24 + 34 * l, 7 * r]]), '#CFEBFF', 2.4); }
  q.brow = [X(c * .97 + (h.expression ? 5 * profile : 0)), -52 + fy * 1.3]; for (const m of C.marks || []) MARKS[m].over && place(...q.brow, X(.05 * k), 1 - .22 * k - (h.expression ? .35 * profile : 0), 1, () => MARKS[m].over(q));
  const H = HAIRS[C.hair.style];
  if (H.front) H.front(h.expression ? { ...q, X: x => X(x - profile * .4 * Math.max(0, x - 105)) } : q);
  for (const t of C.tops || []) TOPS[t].front && TOPS[t].front(q);
}
// ---- Krishna's own parts
HAIRS.curls = {
  back({ X, k, s, w }) { const F = 24 * k, t = (x, y) => [x + w * (.5 + Math.abs(y + 140) / 260), y], far = x => X(x - F * (x > 0 ? 1 : .7));
    shape([ell(X(-10 * k), -30, 126, 112), ell(far(-82), -6, 60, 74), ell(far(-70), 58, 58, 56), ell(far(80), 0, 58, 70), ell(far(74), 56, 46, 50), ell(far(-104), -62, 36, 34), ell(far(104), -56, 32, 34),
      ...[[[-70, -118], [-112, -112], [-134, -140], 26], [[-116, -40], [-158, -34], [-176, -58], 27], [[-104, 28], [-150, 46], [-170, 28], 28], [[-88, 74], [-126, 100], [-150, 90], 25], [[-56, 88], [-74, 116], [-100, 120], 22], [[78, -112], [112, -108], [130, -132], 22], [[108, -34], [146, -26], [164, -48], 26], [[100, 30], [132, 48], [152, 34], 24], [[78, 72], [104, 96], [128, 90], 21], [[56, 82], [64, 106], [82, 114], 17]].map(([a, b, c, r]) => lock([far(a[0]), a[1]], [far(b[0]) + w * .35, b[1]], t(far(c[0]), c[1]), r))], HAIR, 3.2); },
  front({ X, F, k, w, P }) { const hl = -88 + 10 * P, cap = blob([[X(-74 + F), 42], [X(-68 + F), 8], [X(-60 + F), -34], [X(-34 + F), -62 + 6 * P], [X(-2 + F), hl], [X(28 + F), hl + 2], [X(54 + F), -68 + 4 * P], [X(69 + F), -38], [X(74 + F), -4], [X(92 + F * .85), -26], [X(104 + F * .5), -72], [X(80), -124], [X(10), -148], [X(-70), -138], [X(-122), -82], [X(-132 + 10 * k), -22], [X(-112 + 24 * k), 8], [X(-88 + 40 * k), -2]]);
    shape([cap, lock([X(-56 + F), -70], [X(-80 + F * .9), -24], [X(-72 + F * .95) + w * .12, 14], 15), lock([X(70 + F * .8), -84], [X(98 + F * .72), -56], [X(112 + F * .6) + w * .2, -70], 20)], HAIR, 1.6);
    for (const q of [[[34, -96], [-4, -112], [-52, -86], [-74, -40]], [[30, -106], [-20, -132], [-84, -104], [-108, -48]], [[44, -100], [70, -92], [84, -62]], [[36, -112], [66, -118], [92, -84]]]) ink(q.map(([a, b]) => [X(a + F * .55), b]), 3.2, HAIRL, .1, .1); } };
// hair pulled back from the forehead: the base for puffs, buns and braids (add one as a topper)
HAIRS.tied = {
  back({ X, k }) { shape([ell(X(-24 * k), -30, 116 - 6 * k, 108 - 3 * k), ell(X(-60 - 16 * k), 14, 52, 58)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, cap = blob([[X(-80 + F * .92), 26], [X(-70 + F), -6], [X(-60 + F), -36 + u], [X(-32 + F), -62 + u], [X(2 + F), -72 + u], [X(34 + F), -66 + u], [X(58 + F), -46 + u], [X(70 + F), -20], [X(82 + F * .9), -16], [X(100 + F * .5), -66], [X(78), -118], [X(10), -140], [X(-68), -130], [X(-116), -78], [X(-122 + 10 * k), -20], [X(-104 + 26 * k), 14]]);
    shape(cap, HAIR, 1.6); for (const q of [[[-52, -44], [-60, -84], [-40, -122]], [[-22, -68], [-30, -100], [-22, -130]], [[14, -76], [4, -104], [-6, -132]], [[46, -60], [44, -94], [18, -126]]]) ink(q.map(([a, b], i) => [X(a + F * (1 - i * .3)), b + (i ? 0 : u)]), 3.2, HAIRL, .1, .1); } };
TOPS.bun = { back({ w }) { const b = ell(-38 + w * .1, -160, 42, 30); shape([b, lock([-60, -146], [-88, -158], [-84, -186], 16)], HAIR, 3.2); ink([[-60, -166], [-34, -180], [-10, -164]], 3.2, HAIRL, .1, .1); } };
TOPS.peacock = { back({ y, w, h }) { place(34 + 14 * y + w * .05, -132, (h.fea ?? .28) + w * .006, 1, 1, () => { for (const s of [-1, 1]) for (let i = 0; i < 8; i++) ink([[s * 14 + 3, -14 - i * 11], [s * (30 - Math.abs(i - 3) * 1.6) + i, -34 - i * 13], [s * (31 - Math.abs(i - 3) * 2) + i * 1.4, -46 - i * 13]], 4, '#0B5E47', 1, .1); const p = blob([[0, 4], [-24, -22], [-29, -50], [-14, -82], [12, -116], [26, -72], [28, -40], [16, -10]]); shape(p, '#0FA06A', 3.6); inside(p, null, () => { fill(blob([[0, -4], [-15, -24], [-17, -48], [2, -76], [18, -48], [15, -22]]), '#F4B52C'); fill(ell(0, -36, 13, 15), '#1C49B8'); fill(ell(0, -33, 7.5, 9), '#0C1440'); }); }); } };
EARS.hoop = (x, y, C) => { const r = ell(x, y, 11, 13); line(r, 13); line(r, 6.5, C.earc || GOLD); };
MARKS.urdhva = { over() { ink([[-10, -40], [-10, 6], [0, 19], [10, 6], [10, -40]], 6.4, '#fff', .9, .9); fill(tube([[0, -40, 3.6], [0, -14, 4.6], [0, 4, 2]]), '#E8413F'); } };
// ---- Juno's puff on a coral band
TOPS.puff = { back({ X, k, w, C }) { const bx = X(-22 * k), cx = bx + w * .5, cy = -176, c = [ell(cx, cy, 58, 43), tube([[bx, -112, 32], [lerp(bx, cx, .6), -148, 42]])]; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .35, r = 20 + 4 * Math.sin(i * 2.4); c.push(ell(cx + Math.cos(a) * 58 + w * .1, cy + Math.sin(a) * 43, r)); } shape(c, HAIR); for (const [x, z, a] of [[-36, -13, 0], [-8, -32, .5], [28, -19, .9], [-19, 11, -.2], [17, 8, .4], [49, 8, 1]]) place(cx + x, cy + z, a, 1, 1, () => ink([[-11, 5], [-7, -6], [5, -7], [9, 3], [2, 7]], 4, HAIRL, .3, .3)); },
  front({ X, k, C }) { const b = X(-22 * k); shape(tube([[b - 40, -122, 8], [b, -134, 10], [b + 40, -122, 8]]), C.band || '#E9553E', 4.4); } };
