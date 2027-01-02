// ---- young Kartikeya: his own parts, then the person. Original design.
// HELD.vel: the blade is at +x, held a little below the middle, held upright with:
// ['stand', { armF: { w: [176,-515], aw: 1, abs: 0, roll: 0, hand: H.hold, dir: 1, top: 1, item: 'vel', ia: -90 } }]
HAIRS.kartikeya = {
  back({ X, k }) { shape([ell(X(-12 * k), -30, 112, 106), ell(X(-60 - 14 * k), 18, 44, 56), ell(X(64 - 34 * k), 14, 36, 50)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 88 * k;
    const cap = blob([[X(-80 + F * .92), 20 + 36 * k], [X(-70 + F), -2 + 14 * k], [X(-68 + F), -36 + u], [X(-48 + F), -66 + u], [X(m * .5 - 22), -94 + u], [X(m * .6 + 2), -90 + u], [X(m * .5 + 26), -95 + u], [X(54 + F), -66 + u], [X(70 + F), -34], [X(78 + F), 8], [X(88 + F * .9), -18], [X(98 + F * .5), -68], [X(76), -116], [X(8), -138], [X(-68), -128], [X(-114), -76], [X(-118 + 10 * k), -16], [X(-102 + 24 * k), 26]]);
    shape(cap, HAIR, 2.4);
    for (const q of [[[-60, -34], [-72, -84], [-34, -124]], [[-28, -76], [-36, -110], [-12, -132]], [[m * .6, -82], [m * .3, -112], [2, -132]], [[40, -80], [38, -110], [16, -130]], [[64, -52], [70, -94], [44, -120]]]) ink(q.map(([a, b], i) => [X(a + F * (i ? .2 : .8)), b]), 3.2, HAIRL, .1, .1); } };
// topknot held by a small gold crown
TOPS.kartikeya = { front({ X, k, w }) { const b = X(-12 * k);
    shape([ell(b, -176, 37, 32), ell(b + w * .12, -199, 17, 14)], HAIR, 4.4); ink([[b - 24, -180], [b - 4, -200], [b + 20, -192]], 3.4, HAIRL, .2, .2);
    place(b, -134, 0, 1, 1, () => { const cr0 = poly([[-52, 12], [-54, -20], [-32, -8], [-18, -34], [0, -18], [18, -34], [32, -8], [54, -20], [52, 12], [0, 0]]); shape(cr0, '#F6B62F', 4.6); for (const [x, y] of [[-54, -23], [-18, -37], [18, -37], [54, -23]]) shape(ell(x, y, 5.4), '#FFE08A', 2.6); shape(ell(0, -8, 7.5, 9), '#D9283C', 3); for (const x of [-30, 30]) shape(ell(x, 1, 4.6), '#0E8C8A', 2.4); }); } };
MARKS.kartikeya = { over() { for (const y of [-24, -14, -4]) ink([[-27, y + 3], [-12, y], [0, y - 1], [12, y], [27, y + 3]], 5, '#FFFFFF', .35, .35); fill(ell(0, -15, 5, 6.6), '#D9283C'); } };
EARS.kartikeya = (x, y) => { const r = ell(x, y + 3, 9, 10); line(r, 11); line(r, 5.6, '#F6B62F'); };
EXTRAS.kartikeya = {
  chest(R) { const { Q } = R, gold = '#F6B62F';
    const strap = curve([Q(-46, 1.02), Q(-12, .72), Q(26, .46), Q(68, .26)]); inside(R.torso, null, () => { line(strap, 25); line(strap, 15, gold); line(strap, 4.6, '#C9781E'); ink([Q(8, .72), Q(26, .68), Q(42, .73)], 3.6, SKD, .2, .2); });
    const n = curve([Q(-28, 1.0), Q(-17, .875), Q(0, .835), Q(17, .875), Q(28, 1.0)]); line(n, 13); line(n, 7, gold);
    const p = Q(-6, .665); shape(ell(p[0], p[1], 15, 16), gold, 3.6); shape(ell(p[0], p[1], 6.5, 7), '#D9283C', 2.6); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .64), r = 24 * m, b = tube([[q[0] - n[0] * r, q[1] - n[1] * r, 8], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6, 10], [q[0] + n[0] * r, q[1] + n[1] * r, 8]]); shape(b, '#F6B62F', 3.6); fill(ell(q[0] + d[0] / l * 5, q[1] + d[1] / l * 5, 5), '#D9283C'); } };
HELD.vel = () => { const gold = '#F6B62F';
  shape(tube([[-270, 0, 7.5], [204, 0, 8]]), '#B9462C', 4.4); fill(tube([[-264, -3, 1.8], [198, -3, 1.8]]), '#E07650'); shape(tube([[-286, 0, 2], [-268, 0, 11], [-256, 0, 8]]), gold, 4);
  const blade = blob([[212, -8], [232, -34], [262, -42], [292, -24], [330, 0], [292, 24], [262, 42], [232, 34], [212, 8]]); shape(blade, '#FFCB3D', 4.6); inside(blade, null, () => fill(poly([[200, 0], [340, 0], [340, 60], [200, 60]]), '#EDA81F')); ink([[220, 0], [318, 0]], 3.6, '#B87411', .3, .3); ink([[238, -26], [266, -32], [292, -18]], 4, '#FFF0B0', .2, .2);
  for (const x of [196, 212]) shape(tube([[x, -13, 6], [x, 13, 6]]), gold, 3.6);
  for (const s of [-1, 1]) { ink([[194, s * 8], [176, s * 22], [156, s * 24]], 4, '#D9283C', .7, .7); shape(ell(153, s * 24, 8, 6), '#D9283C', 3); } };
CAST.kartikeya = { title: 'Young Kartikeya', prop: { leg: 1.14, torso: 1.08, arm: 1.1, head: .98, hand: 1.02, wide: 1.1, limb: 1.04, foot: 1.02, neck: 2 }, gait: { step: .62, tau: 0.56, amp: 23, dip: 5, lean: 1, lift: 34 },
  skin: { c: '#EDAA6A', d: '#C0773F' }, hair: { style: 'kartikeya', c: '#201510', l: '#53372A' }, tops: ['kartikeya'], marks: ['kartikeya'], ear: 'kartikeya',
  face: { round: .2, eye: .98, lash: .5, brow: 1.12, browc: '#2A180E', nose: 1.05, lip: '#8E2E2E', blush: .3, blushc: '#DE6650', iris: ['#3C2012', '#6E3F1E'] },
  lower: { kind: 'dhoti', c: '#12898A', fold: '#0B6668', hem: '#F6B62F' }, sash: { c: '#E03A3E', fold: '#A8222E' }, extras: ['kartikeya'], wrist: ['#F6B62F', '#F6B62F'], ankle: '#F6B62F' };
