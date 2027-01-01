// ---- Shiva: his own parts, then the person. Original design.
// HELD.trishul: the tip is at +x, held at its middle, held upright with:
// ['stand', { armF: { w: [176,-530], aw: 1, abs: 0, roll: 0, hand: H.hold, dir: 1, top: 1, item: 'trishul', ia: -90 } }]
HAIRS.shiva = {
  back({ X, k, w }) { const t = (x, y) => [X(x) + w * .5, y];
    shape([ell(X(-12 * k), -30, 110, 105), ell(X(-56 - 16 * k), 20, 50, 66),
      ...[[[-78, -20], [-112, 50], [-112, 130], 24], [[-60, 30], [-84, 90], [-76, 150], 20], [[78, -20], [102, 46], [104, 120], 21], [[64, 30], [72, 90], [64, 136], 16]].map(([a, b, c, r]) => lock([X(a[0]), a[1]], [X(b[0]) + w * .25, b[1]], t(c[0], c[1]), r))], HAIR, 3.2);
    for (const q of [[[-88, -10], [-104, 50], [-108, 112]], [[86, -10], [98, 46], [100, 104]]]) ink(q.map(([a, b], i) => [X(a) + w * .2 * i, b]), 3.4, HAIRL, .1, .2); },
  front({ X, F, k, P, h }) { const u = 5 * P, m = 92 * k, side = h?.expression?.profile || 0;
    const cap = blob([[X(-80 + F * .92), 12 + 44 * k - 47 * side], [X(-70 + F), -4 + 16 * k - 17 * side], [X(-68 + F), -44], [X(-52 + F), -76 + u], [X(m * .5 - 26), -92 + u], [X(m * .6), -96 + u], [X(m * .5 + 28), -92 + u], [X(52 + F), -74 + u], [X(70 + F), -40], [X(78 + F), 0], [X(86 + F * .9), -22], [X(98 + F * .5), -68], [X(74), -116], [X(8), -138], [X(-66), -128], [X(-110), -80], [X(-118 + 10 * k), -18], [X(-102 + 24 * k), 24]]);
    shape(cap, HAIR, 2.6);
    for (const q of [[[-62, -34], [-74, -84], [-34, -124]], [[-30, -80], [-40, -112], [-12, -132]], [[m * .6, -98], [m * .3 - 4, -116], [0, -132]], [[36, -86], [34, -112], [14, -132]], [[64, -56], [70, -96], [42, -122]]]) ink(q.map(([a, b], i) => [X(a + F * (i ? .2 : .8)), b]), 3.4, HAIRL, .1, .1); } };
// the high knot of matted hair, the crescent moon and the little Ganga
TOPS.shiva = { front({ X, k, w }) { const b = X(-16 * k);
    // water: from the crown of the knot, falling on the far side
    const W0 = [[b + 4, -214], [b + X(30) + w * .1, -252], [b + X(72) + w * .3, -234], [b + X(92) + w * .55, -190], [b + X(96) + w * .8, -148]];
    const stream = tube(W0.map((p, i) => [...p, [6, 8, 9, 8, 4][i]])); shape(stream, '#A9DEFB', 3.6); ink(W0.slice(0, 4), 3.4, '#FFFFFF', .2, .2);
    for (const [x, y, r] of [[102, -122, 6], [84, -108, 4]]) shape(ell(b + X(x) + w * .9, y, r, r * 1.25), '#A9DEFB', 3);
    const knot = [ell(b, -142, 58, 30), ell(b - 3, -176, 44, 26), ell(b + 2, -204, 28, 20)]; shape(knot, HAIR, 4.4);
    for (const q of [[[-46, -146], [0, -130], [46, -148]], [[-36, -178], [0, -163], [36, -180]], [[-22, -204], [0, -194], [22, -208]]]) ink(q.map(([a, c]) => [b + a, c]), 4, HAIRL, .2, .2);
    const band = tube([[b - 50, -130, 7], [b, -119, 8.5], [b + 50, -130, 7]]); shape(band, '#8A4A26', 3.6); for (const x of [-32, -10, 12, 34]) shape(ell(b + x, -122 - Math.abs(x) * .1, 8), '#A2572B', 2.6);
    place(b - X(54), -176, -.35 * X(1), X(1), 1, () => { const moon = new Path2D(); moon.moveTo(6, -38); moon.bezierCurveTo(-36, -30, -38, 24, 4, 32); moon.bezierCurveTo(-14, 14, -16, -18, 6, -38); moon.closePath(); shape(moon, '#FFF6C8', 4.2); }); } };
MARKS.shiva = { over() { for (const y of [-15, -25.5, -36]) { ink([[-40, y + 4], [-20, y], [0, y - 1], [20, y], [40, y + 4]], 5.6, '#FFFFFF', .35, .35); }
    const eye = blob([[0, -44], [8, -27], [0, -7], [-8, -27]]); shape(eye, '#A9C2E4', 3); ink([[0, -38], [1.6, -26], [0, -13]], 3.2, INK, .3, .3); fill(ell(0, 0, 3.6), '#D9574A'); } };
EARS.shiva = (x, y) => { const r = ell(x, y + 5, 10, 11); line(r, 11); line(r, 5.6, '#F6B62F'); };
EXTRAS.shivaBeads = (pts, r) => { const c = sample(pts, false, 20); let d = 0, last = c[0]; const out = [c[0]]; for (const p of c) { d += len(sub(p, last)); last = p; if (d >= r * 1.85) { out.push(p); d = 0; } } under(out.map(p => ell(p[0], p[1], r)), 3); for (const p of out) { fill(ell(p[0], p[1], r), '#8E4522'); fill(ell(p[0] - r * .3, p[1] - r * .3, r * .3), '#C4763F'); } };
const SHIVA = { blue: 0, snake: 1 };
EXTRAS.shiva = {
  behind(R) { const { B, h, at, ta, Q, w } = R, lag = w * .6 + R.sash * .25;
    const a = headPoint(h, B, at, ta, -70, 30), b = headPoint(h, B, at, ta, 70, 30), f = p => [p[0], Math.min(p[1], -30)];
    const m = blob([a, b, f(Q(62, .86)), f([Q(56, .60)[0] + lag, Q(56, .60)[1]]), f([Q(24, .70)[0] + lag, Q(24, .70)[1]]), f([Q(-30, .62)[0] + lag, Q(-30, .62)[1]]), f([Q(-70, .68)[0] + lag, Q(-70, .68)[1]]), f(Q(-66, .90))]); shape(m, HAIR, 4); },
  chest(R) { const { Q, C } = R, bead = EXTRAS.shivaBeads;
    // the blue throat: SHIVA.blue 0..1 (the neck only, darkest in the middle)
    if (SHIVA.blue > 0) { const N = R.N, a = R.at, w = Math.sqrt(R.B.wide), nk = tube([[N[0], N[1] + 8, 33 * w], [lerp(N[0], a[0], .45), lerp(N[1], a[1], .45), 29 * w]]); g.save(); g.globalAlpha *= SHIVA.blue; shape(nk, '#3E63C9'); inside(nk, null, () => { fill(ell(lerp(N[0], a[0], .22), lerp(N[1], a[1], .22), 25 * w, 42), '#27429E'); }); g.restore(); }
    inside(R.torso, null, () => { ink([Q(-44, .72), Q(-26, .66), Q(-6, .69)], 3.6, SKD, .2, .2); ink([Q(6, .69), Q(26, .66), Q(44, .72)], 3.6, SKD, .2, .2); ink([Q(0, .40), Q(1, .34)], 3.6, SKD); });
    // two matted locks resting on the shoulders
    for (const [s, v0] of [[-1, .70], [1, .76]]) { const up = clamp((Q(0, .56)[1] - (s < 0 ? R.A.armN : R.A.armF).e[1]) / 50), v = lerp(v0, .94, up), T = tube([[...Q(s * 34, 1.12), 11], [...Q(s * 52, .98), 11], [...Q(s * 50, lerp(.86, .96, up)), 8], [Q(s * 55, v)[0] + R.w * .3, Q(s * 55, v)[1], 3]]); shape(T, HAIR, 3.2); }
    bead([Q(-24, 1.0), Q(-17, .75), Q(0, .65), Q(17, .75), Q(24, 1.0)], 6.4); const p = Q(0, .625); shape(ell(p[0], p[1], 11, 12.5), '#8E4522', 3.6); ink([[p[0] - 5, p[1] - 4], [p[0], p[1] + 8]], 2.6); ink([[p[0] + 5, p[1] - 4], [p[0], p[1] + 8]], 2.6); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .66), r = 25 * m; EXTRAS.shivaBeads([[q[0] - n[0] * r, q[1] - n[1] * r], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6], [q[0] + n[0] * r, q[1] + n[1] * r]], 6);
    if (a.side === 1 && SHIVA.snake) this.cobra(R); },   // over the near shoulder, under that hand
  // the cobra: one loop round the base of the neck, its head raised beside the near shoulder
  cobra(R) { const { Q, w } = R, G0 = '#2F9A72', sway = w * .15;
    const body = tube([[...Q(36, 1.02), 6], [...Q(30, .91), 10], [...Q(12, .85), 12], [...Q(-10, .85), 12], [...Q(-32, .92), 12], [...Q(-46, 1.03), 12], [Q(-66, 1.09)[0] + sway, Q(-66, 1.09)[1], 11]]);
    shape(body, G0, 4.4); inside(body, null, () => { line(curve([Q(30, .885), Q(12, .825), Q(-10, .825), Q(-30, .895), Q(-42, 1.0)]), 8, '#E9D98C'); });
    const n = Q(-66, 1.09), hx = n[0] + sway - 8, hy = n[1] - 34;
    const hood = blob([[hx - 2, hy - 30], [hx + 21, hy - 18], [hx + 24, hy + 6], [hx + 12, hy + 30], [n[0] + sway + 8, n[1] + 4], [n[0] + sway - 14, n[1] + 2], [hx - 16, hy + 26], [hx - 25, hy + 2], [hx - 20, hy - 20]]); shape(hood, G0, 4.4);
    fill(blob([[hx, hy + 2], [hx + 12, hy + 18], [hx + 4, hy + 40], [hx - 6, hy + 40], [hx - 12, hy + 18]]), '#E9D98C');
    for (const x of [-9, 9]) { shape(ell(hx + x, hy - 10, 6.4, 7), '#FFFEFA', 2.4); fill(ell(hx + x + 1, hy - 9, 3.6, 4.2), INK); fill(ell(hx + x + 2.4, hy - 11, 1.4), '#fff'); }
    ink([[hx - 8, hy + 4], [hx, hy + 8], [hx + 8, hy + 4]], 3, INK, .2, .2); ink([[hx, hy + 8], [hx + 1, hy + 16], [hx - 3, hy + 22]], 3, '#D9324B', .6, .3); },
  last(R) { for (const a of [R.A.armN, R.A.armF]) { const d = sub(a.w, a.e), l = len(d) || 1, c = d[0] / l, s = d[1] / l, q = [a.w[0] - c * 11, a.w[1] - s * 11], r = 17 * a.hs; EXTRAS.shivaBeads([[q[0] + s * r, q[1] - c * r], [q[0] + c * 5, q[1] + s * 5], [q[0] - s * r, q[1] + c * r]], 5.6); } } };
// tiger skin wrapped round the hips to the knees: one cloth stretched round the waist and both knees
LOWERS.shiva = {
  stripe(a, b, c, wd = 15) { ink([a, b, c], wd, '#4A2714', 1, .05); },
  far() {},
  near(R) { const { Q, G, m } = R, L2 = [G.legN, G.legF]; shin(R, G.legF); shin(R, G.legN);
    const z = [[...Q(-55, .16), 9], [...Q(55, .16), 9], [...Q(-58, -.02), 14 * m], [...Q(58, -.02), 14 * m]];
    for (const q of L2) z.push([...mix(q.h, q.k, .55), 46 * m], [...mix(q.h, q.k, .97), 39 * m]);
    if (L2.some(q => q.sit)) for (const q of L2) z.push([...mix(q.k, q.a, .1), 36 * m]);
    const T = wrapC(z); shape(T, '#EBA23A');
    inside(T, null, () => { for (const [q, s] of [[G.legN, -1], [G.legF, 1]]) { const at = legAt(q);
        for (const t of [.20, .48, .76]) { const u = t + (s > 0 ? .13 : 0); this.stripe(at(u, -s * 66), at(u + .09, -s * 38), at(u + .07, -s * (u > .5 && u < .7 ? 4 : 16))); }
        if (!q.sit) line(curve([at(1.12, -70), at(1.19, 0), at(1.12, 70)]), 22, '#F7D589'); }
      this.stripe(Q(-30, .12), Q(-22, .03), Q(-8, -.05), 12); this.stripe(Q(34, .12), Q(24, .04), Q(12, -.02), 12);
      if (!L2.some(q => q.sit)) { const a = Q(14, .05), b = mix(G.legN.k, G.legF.k, .62); ink([a, mix(a, b, .5), [b[0], b[1] + 30]], 4.4, '#9A5A1C', .2, .5); } }); },
  front() {} };
HELD.trishul = () => { const gold = '#F2B93A', steel = '#DCE3EE';
  shape(tube([[-340, 0, 8.5], [205, 0, 9]]), '#A8672F', 4.4); fill(tube([[-335, -3.4, 2], [200, -3.4, 2]]), '#D9984E'); shape(ell(-338, 0, 13, 11), gold, 4);
  const side = s => tube([[222, s * 6, 10], [228, s * 40, 11], [256, s * 56, 10], [292, s * 52, 8], [322, s * 58, 1.5]]);
  shape([side(-1), side(1), blob([[212, -10], [262, -9], [288, -19], [350, 0], [288, 19], [262, 9], [212, 10]])], steel, 4.4); ink([[230, 0], [340, 0]], 3.2, '#8E9AB0', .3, .3);
  for (const x of [208, 224]) shape(tube([[x, -16, 6.5], [x, 16, 6.5]]), gold, 3.8);
  // the damaru, tied under the head
  ink([[198, 6], [176, 34], [160, 40]], 4.6, '#D9324B', .7, .7);
  place(138, 44, -.25, 1, 1, () => { const d = poly([[-28, -24], [-22, -26], [0, -8], [22, -26], [28, -24], [28, 24], [22, 26], [0, 8], [-22, 26], [-28, 24]]); shape(d, '#A33A24', 4.4); for (const x of [-25, 25]) { shape(ell(x, 0, 7, 25), '#F6E7C6', 3.6); } shape(tube([[0, -10, 5], [0, 10, 5]]), gold, 3); ink([[0, 8], [8, 30], [2, 46]], 3, INK, .6, .6); shape(ell(2, 48, 6), gold, 2.6); }); };
CAST.shiva = { title: 'Shiva', prop: { leg: 1.36, torso: 1.22, arm: 1.27, head: .93, hand: 1.12, wide: 1.38, limb: 1.2, foot: 1.14, neck: 15 }, gait: { step: .60, tau: 0.70, amp: 15, dip: 5, lean: 2, lift: 26 },
  skin: { c: '#B9CFEE', d: '#7F9CCB' }, hair: { style: 'shiva', c: '#3A2418', l: '#7A5236' }, tops: ['shiva'], marks: ['shiva'], ear: 'shiva',
  face: { w: 1.02, h: 1.17, eye: .72, ey: 0, lash: 0, brow: 1.5, browc: '#2E1C12', nose: 1.5, lip: '#59324A', blush: .1, blushc: '#A77BC4', iris: ['#3A2A20', '#6A4A30'] },
  lower: { kind: 'shiva', belt: '#8A4A26' }, extras: ['shiva'] };
