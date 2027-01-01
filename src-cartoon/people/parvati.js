// ---- Parvati: her own parts, then the person. Original design.
HAIRS.parvati = {
  back({ X, k }) { shape([ell(X(-11 * k), -30, 112, 106), ell(X(-54 - 18 * k), 22, 52, 68), ell(X(56 - 30 * k), 20, 44, 62)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 92 * k;
    const cap = blob([[X(-84 + F * .92), 40 + 30 * k], [X(-70 + F), 20 + 10 * k], [X(-72 + F), -18], [X(-58 + F), -48 + u], [X(m - 38), -74 + u], [X(m), -84 + u], [X(m + 34), -74 + u], [X(58 + F), -50 + u], [X(71 + F), -18], [X(78 + F), 18], [X(90 + F * .8), 0], [X(100 + F * .5), -64], [X(76), -116], [X(8), -138], [X(-66), -128], [X(-112), -80], [X(-122 + 10 * k), -16], [X(-108 + 26 * k), 42]]);
    shape(cap, HAIR, 2.4);
    for (const q of [[[m - 8, -88], [m - 48, -76], [-52 + F * .7, -46], [-70 + F * .8, 6]], [[m - 16, -108], [m - 68, -92], [-82 + F * .4, -48], [-92 + F * .6, 10]], [[m + 10, -88], [46 + F, -72], [64 + F * .9, -40], [74 + F * .9, 4]], [[m * .8 + 8, -112], [58 + F * .7, -98], [84 + F * .6, -60]]]) ink(q.map(([a, b], i) => [X(a), b + (i < 2 ? u : 0)]), 3.2, HAIRL, .1, .1); } };
// small gold crown, a string of flowers, the tikka on the parting, a nose stud
TOPS.parvati = { front({ X, k, w, fy, c, h }) { const m = 92 * k, u = 6 * fy / 12, gold = '#F6B62F';
    const cx = X(m * .45);
    place(cx, -124, 0, 1 - .14 * k, 1, () => { const cr0 = poly([[-48, 8], [-52, -22], [-30, -10], [-20, -40], [-7, -22], [0, -54], [7, -22], [20, -40], [30, -10], [52, -22], [48, 8], [0, 16]]); shape(cr0, gold, 4.4); for (const [x, y] of [[-52, -24], [-20, -42], [0, -56], [20, -42], [52, -24]]) shape(ell(x, y, 5.4), '#FFE08A', 2.6); line(curve([[-46, -2], [0, 6], [46, -2]]), 4); shape(ell(0, -10, 8, 10), '#C81E3A', 3); for (const x of [-27, 27]) shape(ell(x, -4, 4.6), '#1F8A52', 2.4); });
    for (const [x, y, r] of [[-96, -62, 11], [-108, -40, 12], [-113, -15, 11], [-111, 9, 10]]) RADHA_FLOWER(X(x + 22 * k) + w * .04, y, r);
    const ty = -68 + fy * 1.3; ink([[cx, -110], [X(m * .75), -92 + u], [X(m * .94), ty - 8]], 6, gold, .8, .9);
    shape(blob([[X(m * .94), ty - 10], [X(m * .94) + 8, ty + 1], [X(m * .94), ty + 8], [X(m * .94) - 8, ty + 1]]), gold, 3); fill(ell(X(m * .94), ty, 3.6), '#C81E3A');
    const nx = X(4 + c * 1.12 - 13 + 14 * (h?.expression?.profile || 0)), ny = 36 + fy * 1.7; shape(ell(nx, ny, 3.6), gold, 2.4); } };
MARKS.parvati = { over() { fill(ell(0, 9, 7, 7.4), '#B8132F'); } };
EARS.parvati = (x, y) => { shape(ell(x, y - 6, 6.6), '#F6B62F', 3); shape(blob([[x - 11, y + 16], [x - 7, y + 3], [x, y], [x + 7, y + 3], [x + 11, y + 16], [x, y + 19]]), '#F6B62F', 3.2); fill(ell(x, y + 10, 3.6), '#C81E3A'); shape(ell(x, y + 25, 4.6), '#FFF6DC', 2.4); };
EXTRAS.parvatiBehind = { behind(R) { const { Q, B, h, at, ta, w } = R, sw = R.sash, lag = sw * .5 + w * .5, floor = (p, m = 26) => [p[0], Math.min(p[1], -m)], o = (u, v, z = 0) => floor([Q(u, v)[0] + lag * z, Q(u, v)[1]]);
    // the loose end of the sari, from the far shoulder
    const S = tube([[...Q(40, .97), 16], [...o(74, .66, .2), 30], [...o(84, .26, .6), 30], [...o(100, -.14, 1), 36], [...o(98, -.42, 1.3), 34]], { flat1: 1 }); shape(S, '#27A05F'); inside(S, null, () => { const z = S.hem; line(curve([z[0], mix(...z, .5), z[1]]), 34, '#F6B62F'); ink([Q(66, .7), o(72, .28, .6), o(84, -.3, 1.1)], 4, '#166C40', .2, .4); });
    // long loose hair down the back
    const a = headPoint(h, B, at, ta, -84, 6), b = headPoint(h, B, at, ta, 80, 6);
    const hair = blob([a, b, o(58, .93), o(72, .66, .2), o(66, .40, .5), o(78, .22, .8), o(48, .24, .8), o(34, .10, 1), o(8, .22, .8), o(-20, .08, 1), o(-46, .20, .8), o(-82, .08, 1.1), o(-74, .34, .6), o(-82, .60, .3), o(-66, .90)]); shape(hair, HAIR, 4.4);
    for (const q of [[[-56, .88], [-66, .55], [-62, .24]], [[54, .86], [60, .55], [56, .34]]]) ink(q.map(([u, v], i) => o(u, v, i * .4)), 4, HAIRL, .1, .2); } };
EXTRAS.parvati = {
  chest(R) { const { Q } = R, gold = '#F6B62F';
    // necklaces
    const z = curve([Q(-24, 1.0), Q(-14, .885), Q(0, .84), Q(14, .885), Q(24, 1.0)]); line(z, 11); line(z, 5.4, gold); const z2 = curve([Q(-30, .98), Q(-18, .76), Q(0, .68), Q(14, .76), Q(22, .9)]); line(z2, 8.6); line(z2, 3.4, gold); const p = Q(0, .66); shape(ell(p[0], p[1], 9, 11), gold, 3.2); fill(ell(p[0], p[1], 4), '#C81E3A');
    // pallu: from the near hip across to the far shoulder
    const band = tube([[...Q(-52, .14), 24], [...Q(-18, .30), 30], [...Q(14, .55), 31], [...Q(36, .80), 26], [...Q(44, 1.0), 19]]); shape(band, '#2BAA66', 4.4);
    inside(band, null, () => { line(curve([Q(-66, .25), Q(-32, .44), Q(-2, .68), Q(20, .90), Q(28, 1.08)]), 15, gold); ink([Q(-36, .17), Q(8, .36), Q(34, .66), Q(46, .92)], 3.8, '#166C40', .2, .2); ink([Q(-20, .10), Q(24, .28), Q(52, .66)], 7, gold, .4, .4); });
    shape(ell(...Q(44, .99), 11, 12), gold, 3.4); fill(ell(...Q(44, .99), 4.4), '#C81E3A'); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .66), r = 23.5 * m; const b = tube([[q[0] - n[0] * r, q[1] - n[1] * r, 6], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6, 7.5], [q[0] + n[0] * r, q[1] + n[1] * r, 6]]); if (a.side) shape(b, '#F6B62F', 3.6); } };
CAST.parvati = { title: 'Parvati', prop: { leg: 1.3, torso: 1.08, arm: 1.16, head: .94, wide: .98, limb: .9, foot: .92, neck: 8 }, gait: { step: .46, tau: 0.66, amp: 10, dip: 3, lean: 2, lift: 16 },
  skin: { c: '#F4C069', d: '#C98B3C' }, hair: { style: 'parvati', c: '#231611', l: '#5A3A2A' }, tops: ['parvati'], marks: ['parvati'], ear: 'parvati',
  face: { w: .96, h: 1.02, round: .2, eye: .95, lash: 2, brow: .72, browc: '#2C1A12', nose: .92, lip: '#A81F3C', blush: .36, blushc: '#E86A55', iris: ['#3C2012', '#6E3F1E'] },
  upper: { kind: 'choli', c: '#A8142F', fold: '#7E0C22', band: '#F6B62F', sleeve: .6 }, lower: { kind: 'skirt', c: '#1F8F55', fold: '#14663C', band: '#F6B62F', band2: '#C9283E', belt: '#F6B62F', flare: 40, long: 0, pleats: 6 },
  extras: ['parvatiBehind', 'parvati'], wrist: ['#F6B62F', '#B3122E', '#B3122E', '#F6B62F'], ankle: '#F6B62F' };
