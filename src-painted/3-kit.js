// Measures, the camera, and shapes that keep the same edge from frame to frame.
const D = Math.PI / 180, ANK = 0.08, BALL = 0.125;   // ankle height and ball of the foot, metres
function footFrame(l, i) {
  const q = l.foot, a = q.th * D, side = i ? 1 : -1, out = (5 + (q.out || 0)) * D * (i ? -1 : 1), c = Math.cos(a), n = Math.sin(a), co = Math.cos(out), so = Math.sin(out);      // toes point slightly outward
  const put = (f, u, s) => { const x = f * c + u * n, y = -f * n + u * c, z = s * side; return [q.x + x * co - z * so, q.y + y, q.z + x * so + z * co]; };
  const B = BALL, bend = (q.toe - q.th) * D, tc = Math.cos(a - q.toe * D);                                        // past the ball the toes bend on their own
  const toe = (f, u, s) => { const d = f - B, b = q.toe * D, f2 = B + d * Math.cos(b) - (u + ANK) * Math.sin(b) * 1, u2 = -ANK + (u + ANK) * Math.cos(b) + d * Math.sin(b); return put(f2, u2, s); };
  return { put, toe, a };
}

const S = { b: '#c67a52', s: '#8a4538', d: '#5b2a30', l: '#e6a273', h: '#f6c795', r: '#cf5440' };   // skin
const LINE = '#22151d', HL = HandLib;
let A = null;   // the person being painted
const D2 = Math.PI / 180, SC = 800, TIP = 9 * D2, cT = Math.cos(TIP), sT = Math.sin(TIP), GY = 1500; let PSI = 40 * D2, cP = Math.cos(PSI), sP = Math.sin(PSI); const view = a => { PSI = a * D2; cP = Math.cos(PSI); sP = Math.sin(PSI); };
let camx = 0;
const pj = p => { const x = p[0] - camx, z = p[2]; return [600 + (x * cP - z * sP) * SC, GY - (p[1] * cT - (x * sP + z * cP) * sT) * SC, x * sP + z * cP]; };
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), at3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
// the number of points on every edge is remembered from the first frame, so brush edges do not crawl
let MEMO = {}, sc = 0, call = 0; const scope = () => { sc++; call = 0; }; { const raw = trace; trace = function (p, closed = true, step = 3) { const k = sc + '.' + call++ + '.' + p.length, n = p.length, segs = closed ? n : n - 1; let m = MEMO[k]; if (!m) m = MEMO[k] = Array.from({ length: segs }, (_, i) => { const b = p[i], c = p[(i + 1) % n]; return Math.max(3, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); });
  trace.last = m; const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)], out = []; for (let i = 0; i < segs; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), q = 1 / 5.2, t1 = b[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(c[0] - a[0]) * q, (c[1] - a[1]) * q], t2 = c[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(d[0] - b[0]) * q, (d[1] - b[1]) * q];
    for (let j = 0; j < m[i]; j++) { const u = j / m[i], v = 1 - u, x = e => v * v * v * b[e] + 3 * v * v * u * (b[e] + t1[e]) + 3 * v * u * u * (c[e] - t2[e]) + u * u * u * c[e]; out.push([x(0), x(1)]); } } if (!closed) out.push(p[n - 1].slice(0, 2)); return out; }; }
// hair and other tapering shapes: the thickness uses the same remembered points, so tips are never cut
limb = function (c, round = true, step = 3) { const q = trace(c.map(a => [a[0], a[1]]), false, step), M2 = trace.last, n = q.length, m = c.length - 1, L = [], R = [], per = []; for (let i = 0; i < m; i++) for (let j = 0; j < M2[i]; j++) { const u = j / M2[i]; per.push(lerp(c[i][2], c[i + 1][2], u * u * (3 - 2 * u))); } per.push(c[m][2]);
  q.forEach((a, i) => { const b = q[Math.min(n - 1, i + 1)], d0 = q[Math.max(0, i - 1)], dx = b[0] - d0[0], dy = b[1] - d0[1], d = Math.hypot(dx, dy) || 1, r = per[i]; L.push([a[0] - dy / d * r, a[1] + dx / d * r]); R.unshift([a[0] + dy / d * r, a[1] - dx / d * r]); });
  const cap = []; if (round) { const e = q[n - 1], r = per[n - 1], s = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]); for (let j = 1; j < 9; j++) { const t = s - Math.PI * j / 9; cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]); } } return [...L, ...cap, ...R]; };
// a limb with a fixed number of points
function lim(c, k = 14, sq = 1) { const n = c.length - 1, L = [], R = [], pt = (i, u) => { const a = c[Math.max(0, i - 1)], b = c[i], d = c[i + 1], e = c[Math.min(n, i + 2)]; return [0, 1, 2].map(q => .5 * (2 * b[q] + (d[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * u ** 3)); }, S = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) S.push(pt(i, j / k)); S.push(c[n].slice(0, 3));
  S.forEach((s, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; L.push([s[0] - dy / d * s[2], s[1] + dx / d * s[2]]); R.unshift([s[0] + dy / d * s[2], s[1] - dx / d * s[2]]); });
  const cap = (p, q, o) => { const x = p[0] - o[0], y = p[1] - o[1], r = []; for (let j = 1; j < 8; j++) { const c = Math.cos(Math.PI * j / 8), n = Math.sin(Math.PI * j / 8) * sq; r.push([o[0] + x * c + y * n, o[1] + y * c - x * n]); } return r; }; return [...L, ...cap(L[L.length - 1], 0, S[S.length - 1]), ...R, ...cap(R[R.length - 1], 0, S[0])]; }
function hull(P, n = 48) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = A => { const h = []; for (const p of A) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, H = [...half(P), ...half(P.slice().reverse())];
  const l = H.map((a, i) => Math.hypot(a[0] - H[(i + 1) % H.length][0], a[1] - H[(i + 1) % H.length][1])), T = l.reduce((a, b) => a + b, 0), o = []; let i = 0, acc = 0; for (let k = 0; k < n; k++) { const w = T * k / n; while (acc + l[i] < w) acc += l[i++]; o.push(at3(H[i].slice(0, 2), H[(i + 1) % H.length].slice(0, 2), (w - acc) / l[i])); } return o; }
const balls = L => { const o = []; for (const [p, r] of L) { const q = pj(p); for (let i = 0; i < 20; i++) o.push([q[0] + r * SC * Math.cos(i * Math.PI / 10), q[1] + r * SC * Math.sin(i * Math.PI / 10)]); } return hull(o); };
const B3 = (p, r) => { const q = pj(p); return [q[0], q[1], r * SC]; }, p2 = p => pj(p).slice(0, 2);
// several shapes painted as one form: one outline, one shadow, one light
function mass(polys, o) {
  const orient = q => area(q) < 0 ? q.slice().reverse() : q, U = (dx, dy, amp, tag) => { const P = new Path2D(); polys.forEach((q, i) => { q = orient(q); P.addPath(path(rough(q, amp, true, 11 * i + tag).map(a => [a[0] + dx, a[1] + dy]))); }); return P; }, tag = (++ids % 400) * 3.7, A = U(0, 0, o.am === undefined ? 1 : o.am, tag);
  const dk = o.far ? c => mix(c, '#4a2f45', o.far) : c => c, c = dk(o.c), s = dk(o.s || mix(o.c, '#2a1d3a', .42)), l = dk(o.l || mix(o.c, '#fff0c8', .3)), sh = o.sh === undefined ? 22 : o.sh, w = o.w || 3.4;
  X.save(); X.lineJoin = 'round'; X.strokeStyle = o.ink || mix(s, '#17101f', .6); X.lineWidth = w * 1.25; X.stroke(A); X.translate(-1.3, 1.5); X.lineWidth = w * 1.6; X.stroke(A); X.restore();
  X.save(); X.fillStyle = s; X.fill(A); X.clip(A); X.save(); X.clip(U(LIGHT[0] * sh, LIGHT[1] * sh * .5, o.am === undefined ? 2 : o.am, tag + 5)); X.fillStyle = l; X.fillRect(-200, -200, 1700, 2200); X.fillStyle = c; X.fill(U(-LIGHT[0] * (o.rim === undefined ? 8 : o.rim), -LIGHT[1] * (o.rim === undefined ? 8 : o.rim) * .5, o.am === undefined ? 2.2 : o.am, tag + 9)); X.restore(); if (o.in) o.in(s, l, c); X.restore();
}
// every part of a person gets its own number from its name, so the brush marks are the same whichever frame is drawn first
let KEY = {}, USED = {}; const keyOf = id => { if (!KEY[id]) { let n = 7; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 8191; while (USED[n]) n = (n + 1) % 8191; USED[n] = 1; KEY[id] = n + 1; } return KEY[id]; };
// ---------- the world: far hills stand still, the middle ground and the path slide by
const strips = {}; function strip(name, w, h, f) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const o = X; X = own(c.getContext('2d')); X.scale(2, 2); seed = 91; ids = 9000; sc = 90000 + name.length; call = 0; for (const s of [-w, 0, w]) { X.save(); X.translate(s, 0); const a = ids, b = seed, d = sc; f(); ids = a; seed = b; sc = d; call = 0; X.restore(); } X = o; strips[name] = c; }
let PATH = 4136, MID = 1500;
function world() {
  strip('far', 1200, 1700, () => { X.fillStyle = '#f1e3c4'; X.fillRect(0, 0, 1200, 1700); for (let i = 0; i < 16; i++) dry([[60 + rnd() * 900, 120 + i * 55], [300 + rnd() * 600, 100 + i * 55], [700 + rnd() * 500, 90 + i * 55]], 90, i % 2 ? '#f8eed6' : '#ecd6ad', .5, { wet: .2, gap: 1.7 }); });
  { const c = strips.far, o = X; X = own(c.getContext('2d')); patch([[-20, 1010], [140, 930], [300, 965], [470, 860], [640, 950], [820, 890], [980, 960], [1220, 900], [1220, 1300], [-20, 1300]], '#c9c3a6', 5);   X = o; }
  strip('mid', MID, 500, () => { patch([[-10, 150, 1], [180, 95], [390, 140], [600, 80], [860, 130], [1120, 90], [1330, 140], [1510, 150, 1], [1510, 520, 1], [-10, 520, 1]], '#a3ab79', 5); patch([[-10, 260, 1], [260, 215], [520, 250], [800, 205], [1100, 250], [1510, 260, 1], [1510, 520, 1], [-10, 520, 1]], '#8f9c66', 5); for (const [x, y, k] of [[210, 120, 1], [250, 135, .7], [700, 105, 1.2], [770, 125, .8], [1180, 110, .9], [1390, 145, .7]]) { patch([[x - 46 * k, y + 8], [x - 38 * k, y - 34 * k], [x - 6 * k, y - 62 * k], [x + 30 * k, y - 44 * k], [x + 46 * k, y + 4], [x, y + 14]], '#66784c', 4); patch([[x - 6 * k, y - 50 * k], [x + 24 * k, y - 38 * k], [x + 34 * k, y - 8 * k], [x + 8 * k, y - 18 * k]], '#8fa35f', 3); } for (let i = 0; i < 26; i++) { const x = rnd() * 1500, y = 260 + rnd() * 200; dry([[x - 80, y + 8], [x, y], [x + 80, y - 6]], 30, i % 2 ? '#a9b178' : '#7d8b58', .5, { gap: 1.8 }); } });
  strip('path', Math.round(PATH), 560, () => { const W = PATH, n = 24, e = (y, a, k) => Array.from({ length: n + 1 }, (_, i) => [i * W / n, y + a * Math.sin(i * TAU / n * k) + a * .6 * Math.sin(i * TAU / n * (k + 3))]); patch([[-5, 60, 1], ...e(60, 8, 3), [W + 5, 60, 1], [W + 5, 600, 1], [-5, 600, 1]], '#cfae7f', 4); patch([[-5, 330, 1], ...e(330, 12, 5), [W + 5, 330, 1], [W + 5, 600, 1], [-5, 600, 1]], '#7f8f55', 4); patch([[-5, 385, 1], ...e(385, 14, 4), [W + 5, 385, 1], [W + 5, 600, 1], [-5, 600, 1]], '#66784c', 5);
    for (let i = 0; i < 70; i++) { const x = rnd() * W, y = 90 + rnd() * 210; dry([[x - 90, y + 4], [x, y], [x + 90, y - 4]], 22, i % 2 ? '#dcc096' : '#b8946a', .6, { gap: 1.8 }); } for (let i = 0; i < 26; i++) { const x = 60 + rnd() * (W - 120), y = 80 + rnd() * 230, r = 5 + rnd() * 15; patch([[x - r * 1.4, y + r * .5], [x - r, y - r * .5], [x + r * .2, y - r * .8], [x + r * 1.3, y - r * .1], [x + r * 1.2, y + r * .6]], '#8b7665', 1.2); patch([[x - r * .2, y - r * .6], [x + r * .8, y - r * .3], [x + r * .7, y], [x - r * .1, y - r * .15]], '#c7b294', .8); }
    for (let i = 0; i < 170; i++) { const back = i < 60, x = rnd() * W, y = back ? 66 + rnd() * 10 : 345 + rnd() * 40, h = (back ? 14 : 26) + rnd() * (back ? 22 : 46), b = -10 - rnd() * 22; ink([[x, y + 8], [x + b * .4, y - h * .5], [x + b, y - h]], back ? 4 : 6, ['#5d7348', '#8fa35f', '#a5a75c'][i % 3], { t0: .8, t1: .05, peak: .2 }); } });
}

const LAYERS = { bag(p = {}) {
form([[424, 800], [492, 786], [506, 800], [512, 896], [496, 916], [440, 926], [422, 908]], { c: '#8a5a36', w: 3.8, dir: 90, in: (d, l) => { patch([[410, 790], [452, 790], [456, 930], [410, 930]], d, 3); patch([[424, 850], [470, 872], [512, 846], [512, 858], [470, 888], [424, 864]], '#3d2424', 2); patch([[470, 800], [496, 796], [502, 838], [476, 850]], l, 2.5); } });
form([[463, 858], [480, 855], [482, 882], [465, 885]], { c: '#c29a4e', w: 2.6, grain: 0 });

},
map(p = {}) {
// ---------------------------------------------------------------- map roll behind the shoulder
at(735, 392, 24, 1, () => { form([[-24, 130, 1], [-25, -70, 1], [24, -72, 1], [25, 130, 1]], { c: '#dcc79c', w: 3, dir: 88, in: (d, l) => { patch([[-30, 140], [-30, -80], [-8, -80], [-10, 140]], '#a98a66', 2); patch([[12, 130], [13, -80], [19, -80], [19, 130]], '#f3e5c2', 1.5); } });
  form([[-25, -70], [0, -80], [24, -72], [2, -62]], { c: '#8d6c50', w: 2.4, grain: 0 }); ink([[-10, -71], [2, -75], [10, -70], [0, -67]], 2.6, '#4c3730'); form([[-27, -18], [26, -21], [26, -6], [-27, -3]], { c: '#b5432c', w: 2.4, grain: 0, in: d => patch([[-30, -22], [-8, -22], [-10, 0], [-30, 0]], d, 1) }); });

},
cowl(p = {}) {
form([[474, 440], [520, 404], [560, 398], [600, 430], [650, 398], [690, 402], [730, 436], [742, 486], [700, 530], [640, 566], [590, 574], [530, 552], [474, 516], [458, 476]], { c: '#b5432c', s: '#6e2329', l: '#dd6e3e', w: 4.4, dir: 14, in: (d, l) => {
  patch([[440, 440], [500, 430], [516, 490], [570, 540], [640, 560], [600, 590], [520, 570], [440, 510]], d, 4); patch([[700, 430], [730, 450], [734, 484], [690, 516], [640, 540], [668, 506], [702, 474]], l, 3.4);
  patch([[494, 432], [540, 486], [600, 504], [670, 480], [712, 430], [700, 470], [660, 506], [604, 526], [540, 508], [500, 470]], '#5a1b26', 3); patch([[470, 470], [530, 526], [590, 546], [660, 530], [610, 556], [530, 546], [474, 500]], '#5a1b26', 2.6); patch([[560, 500], [610, 506], [650, 494], [612, 516], [570, 512]], l, 2, .7); } });
form([[508, 430], [530, 396], [560, 386], [596, 430], [640, 388], [676, 392], [694, 424], [676, 462], [630, 488], [590, 492], [540, 474]], { c: '#c24b30', s: '#7a282b', l: '#ea8148', w: 4, dir: 10, in: (d, l) => {
  patch([[500, 420], [536, 420], [560, 460], [610, 480], [570, 500], [500, 480]], d, 3); patch([[660, 404], [684, 416], [672, 446], [634, 470], [650, 440]], l, 2.6); patch([[530, 398], [562, 392], [598, 440], [644, 392], [668, 394], [640, 436], [602, 460], [558, 440]], '#4a1621', 2.4); } });

} };
