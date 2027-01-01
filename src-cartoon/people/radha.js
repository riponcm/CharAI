// ---- young Radha: her own parts, then the person. Original design.
const RADHA_FLOWER = (x, y, r = 8) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; shape(ell(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, r * .66, r * .66), '#FFFDF4', 2.2); } for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; fill(ell(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .55), '#FFFDF4'); } fill(ell(x, y, r * .34), '#F2B63A'); };
// smooth hair with a centre parting and a soft wave over each temple
HAIRS.radha = {
  back({ X, k }) { shape([ell(X(-11 * k), -30, 112, 106), ell(X(-52 - 22 * k), 18, 52, 66)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 92 * k;                        // m = where the parting meets the forehead
    const cap = blob([[X(-82 + F * .92), 14 + 46 * k], [X(-70 + F), 2 + 18 * k], [X(-72 + F), -14], [X(-61 + F), -34 + u], [X(-48 + F * .9 + m * .1), -55 + u], [X(m - 26), -68 + u], [X(m), -87 + u], [X(m + 18), -70 + u], [X(46 + F), -58 + u], [X(64 + F), -40 + u], [X(70 + F), -18], [X(76 + F), 4], [X(84 + F * .9), -18], [X(98 + F * .5), -68], [X(76), -116], [X(8), -138], [X(-66), -128], [X(-112), -80], [X(-120 + 10 * k), -18], [X(-104 + 24 * k), 26]]);
    shape(cap, HAIR, 2.4);
    ink([[X(m), -86 + u], [X(m * .8), -114 + u * .5], [X(m * .45 - 4), -134]], 4.2, SKD, .5, .2);
    for (const q of [[[m - 9, -90], [m - 46, -77], [-46 + F * .7, -52], [-76 + F * .6, -20]], [[m - 14, -106], [m - 62, -94], [-66 + F * .4, -62], [-96 + F * .5, -18]], [[m - 20, -122], [m - 72, -114], [-88 + F * .3, -82]], [[m + 10, -90], [44 + F, -76], [62 + F * .9, -50]], [[m * .8 + 10, -112], [58 + F * .7, -100], [86 + F * .6, -64]]]) ink(q.map(([a, b], i) => [X(a), b + (i < 2 ? u : 0)]), 3.2, HAIRL, .1, .1); } };
// jasmine, maang tikka along the parting, nose ring (all go over the front hair)
TOPS.radha = { front({ X, k, P, w, fy, c, h }) { const m = 92 * k, u = 6 * P;
    for (const [x, y, r] of [[-97 + 20 * k, -50, 9], [-108 + 18 * k, -27, 10], [-109 + 19 * k, -2, 9.5], [-103 + 22 * k, 21, 8.5]]) RADHA_FLOWER(X(x) + w * .04, y, r);
    const ty = -71 + fy * 1.3; ink([[X(m * .45 - 4), -134], [X(m * .8), -112 + u * .5], [X(m), ty - 8]], 6.5, GOLD, .8, .9);
    shape(ell(X(m), ty, 9.5 * (1 - .2 * k), 10), GOLD, 3.2); fill(ell(X(m), ty, 4), '#D9324B'); fill(ell(X(m), ty + 13, 3.4), '#FFF6DC');
    const nx = X(4 + c * 1.12 - 13 + 14 * (h?.expression?.profile || 0)), ny = 36 + fy * 1.7, r = ell(nx, ny, 4.2, 4.8); line(r, 5.6); line(r, 2.8, GOLD); } };
MARKS.radha = { over() { fill(ell(0, 5, 5.6, 6.6), '#C81E3A'); } };
EARS.radha = (x, y) => { shape(ell(x, y - 7, 6, 6), GOLD, 3); const p = blob([[x - 12, y + 13], [x - 8, y + 1], [x, y - 3], [x + 8, y + 1], [x + 12, y + 13], [x, y + 15]]); shape(p, GOLD, 3.2); for (const d of [-7, 0, 7]) fill(ell(x + d, y + 19, 3), GOLD); };
// the odhni and the braid: behind the body. Both hang on the side away from where she looks and never go under the ground
const RADHA_SIDE = R => clamp(((R.h.yaw ?? .6) + .2) * 4, -1, 1);
EXTRAS.radhaBehind = { behind(R) { const { Q, B, h, at, ta, w } = R, d = RADHA_SIDE(R), sw = R.sash, floor = (p, m) => [p[0], Math.min(p[1], -m)];
    // loose end of the odhni
    const lag = sw * .8 + w * .5, lift = Math.abs(lag) * .3, o = (u, v, dx = 0, dy = 0) => { const p = Q(-d * u, v); return floor([p[0] + dx, p[1] + dy], 30); };
    const a = o(10, .9), b = o(78, .62, lag * .12), c = o(92, .22, lag * .5, -lift * .3), m = o(138, -.04, lag * .8, -lift * .7), e = o(128, -.3, lag * 1.1 - d * 4, -lift);
    const S = tube([[...a, 22], [...b, 34], [...c, 27], [...m, 40], [...e, 30]], { flat1: 1 }); shape(S, '#FFBE45'); inside(S, null, () => { const z = S.hem; line(curve([z[0], [e[0], e[1] - 4], z[1]]), 30, '#FFE08A'); ink([a, [b[0] - d * 8, b[1]], [c[0] - d * 8, c[1]], [m[0] - d * 14, m[1]], [e[0] - d * 12, e[1]]], 4, '#E8902A', .2, .4); ink([b, [c[0] + d * 10, c[1]], [m[0] + d * 16, m[1]], [e[0] + d * 10, e[1]]], 3.6, '#E8902A', .1, .3); });
    const f = [Q(34, .97), Q(78, .72), floor(Q(84, .36), 24), floor([Q(92, .06)[0] + sw * .3, Q(92, .06)[1]], 24)]; shape(tube([[...f[0], 14], [...f[1], 20], [...f[2], 18], [...f[3], 22]], { flat1: 1 }), '#F7A62E');
    // the braid: from the nape, down the back, the tip swinging most
    const s = d, k = Math.abs(h.yaw || 0), n = headPoint(h, B, at, ta, -s * (38 + 30 * k), 44), pt = (u, v, z, up = 0) => { const p = Q(-d * u, v); return floor([p[0] + w * z + sw * z * .35, p[1] - (Math.abs(w) + Math.abs(sw) * .35) * z * z * .3 - up], 26); };
    const P = [n, pt(88, .98, .1), pt(134, .68, .35), pt(148, .38, .7), pt(172, .17, 1.15)], C = sample(P, false, 40), D = [0]; for (let i = 1; i < C.length; i++) D.push(D[i - 1] + len(sub(C[i], C[i - 1])));
    const total = D[D.length - 1], atD = x => { let i = 1; while (i < C.length - 1 && D[i] < x) i++; const q = C[i], p = C[i - 1]; return [q, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
    const N = Math.max(6, Math.round(total / 30)), step = total / N, seg = [];
    for (let i = 0; i < N; i++) { const [p, t] = atD((i + .5) * step), r = lerp(30, 19, i / (N - 1)), side = i % 2 ? 1 : -1; seg.push({ p, t, r, side, path: ell(p[0] - Math.sin(t) * side * r * .2, p[1] + Math.cos(t) * side * r * .2, step * .82, r * .9, t + side * .42) }); }
    under(seg.map(q => q.path));
    for (let i = N - 1; i >= 0; i--) { const q = seg[i]; line(q.path, 3.4); fill(q.path, HAIR); place(q.p[0], q.p[1], q.t, 1, 1, () => ink([[-step * .42, q.side * q.r * .5], [step * .05, q.side * q.r * .22], [step * .4, -q.side * q.r * .2]], 4, HAIRL, .1, .2)); }
    // jasmine near the head, then the gold and red tie
    for (const [i, off] of [[2, -1], [3, 1], [4, -1]]) if (i < N - 2) { const q = seg[i]; RADHA_FLOWER(q.p[0] - Math.sin(q.t) * off * q.r * .45, q.p[1] + Math.cos(q.t) * off * q.r * .45, 9); }
    const [e1, t1] = atD(total); place(e1[0], e1[1], t1 - Math.PI / 2, 1, 1, () => { const tas = blob([[-10, 2], [10, 2], [20, 34], [7, 29], [0, 38], [-7, 29], [-20, 34]]); shape(tas, '#D9324B', 4); shape(tube([[-13, -3, 7], [0, 0, 8], [13, -3, 7]]), GOLD, 3.6); }); },
  // odhni over the far shoulder, and a small necklace
  chest(R) { const { Q } = R, band = tube([[...Q(27, 1.01), 11], [...Q(48, .89), 19], [...Q(46, .58), 17], [...Q(36, .24), 12]]); shape(band, '#FFB43A', 4.4); inside(band, null, () => { ink([Q(30, .99), Q(36, .8), Q(33, .55), Q(30, .26)], 9, '#FFE08A', .5, .5); ink([Q(52, .9), Q(52, .62), Q(42, .3)], 3.4, '#E8902A', .2, .2); });
    const z = curve([Q(-25, .99), Q(-15, .875), Q(0, .825), Q(15, .875), Q(24, .99)]); line(z, 10); line(z, 4.6, GOLD); const p = Q(0, .80); shape(ell(p[0], p[1], 8, 9), GOLD, 3.2); fill(ell(p[0], p[1], 3.4), '#D9324B'); } };
CAST.radha = { title: 'Little Radha', prop: { wide: .94, limb: .92, foot: .92 }, gait: { step: .50, tau: 0.55, amp: 14, dip: 5, lift: 22, lean: 5 }, skin: { c: '#F7C584', d: '#D5904F' }, hair: { style: 'radha', c: '#33201A', l: '#6E4634' }, tops: ['radha'], marks: ['radha'], ear: 'radha',
  face: { round: .45, eye: 1.02, lash: 2, brow: .72, browc: '#3A221A', nose: .85, lip: '#9C2838', blush: .42, blushc: '#EC7468', iris: ['#4A2614', '#7C4A22'] },
  upper: { kind: 'choli', c: '#1C8C8E', fold: '#136C70', band: '#F6B62F', sleeve: .55 }, lower: { kind: 'skirt', c: '#E65F86', fold: '#BC3F66', band: '#F6B62F', band2: '#FFE59A', belt: '#F6B62F', flare: 66, long: .1 },
  extras: ['radhaBehind'], wrist: ['#F6B62F', '#D9324B', '#F6B62F'], ankle: '#F6B62F' };
