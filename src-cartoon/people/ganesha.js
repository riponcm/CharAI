// ---- little Ganesha: elephant head, four arms. Original design. His left is the right of the picture.
// HELD.lotus, HELD.axe, HELD.modak: the top of each is at +x, so use ia: -90 to keep it upright.
HEADS.ganesha = {
  // one ear. side -1 left of the picture, 1 right; the tips lag with w
  ear(q, side) { const { k, y, w, h } = q, near = side * y < 0, px = side * (near ? 76 - 40 * k : 76 - 16 * k), sc = near ? 1 : 1 - .42 * k, lag = w * .55 + (h.ring || 0) * .6;
    const P = (x, v, z) => [px + side * x * sc + lag * z, v];
    const out = blob([P(-14, -66, 0), P(30, -98, .3), P(78, -84, .6), P(98, -30, .9), P(86, 28, 1), P(52, 78, 1), P(28, 72, .8), P(12, 46, .3), P(-18, 40, 0)]);
    shape(out, SK, 5); const inr = blob([P(10, -54, 0), P(36, -74, .3), P(66, -62, .6), P(78, -24, .8), P(68, 20, .9), P(46, 52, .9), P(32, 46, .6), P(20, 20, .2), P(6, 2, 0)]); fill(inr, '#EE8C84'); ink([P(12, -46, 0), P(44, -58, .4), P(62, -34, .6), P(56, 4, .7)], 3.6, '#C45F62', .2, .2); },
  back(q) { this.ear(q, -1); this.ear(q, 1); },
  front(q) {
    const { X, k, y, s, h, w, fy, P } = q, E0 = h.eye || {}, c = 84 * k, F = 34 * k, cx = X(c), J = h.jaw || 0;
    if (k >= .4) this.ear({ ...q }, -s);
    const dome = blob([[X(F), -128], [X(F + 58), -112], [X(F + 82), -66], [X(F + 74), -14], [X(F + 82), 30], [X(F + 58), 68], [X(F + 14), 82], [X(F - 28), 80], [X(F - 66), 62], [X(F - 82), 24], [X(F - 76), -16], [X(F - 84), -66], [X(F - 56), -112]]);
    shape(dome, SK);
    // tusks: his right one (left of the picture) is broken
    const ty = 46 + fy;
    shape(tube([[cx - 24, ty - 4, 11], [cx - 37, ty + 12, 9], [cx - 43, ty + 22, 7.5]], { flat1: 1 }), '#FFF7E2', 4.2);
    shape(tube([[cx + 24, ty - 4, 11], [cx + 42, ty + 14, 8.5], [cx + 60, ty + 16, 2]]), '#FFF7E2', 4.2);
    // trunk, swinging a little; it ends curled to his left
    const sw = w * .35, T = tube([[cx, -18, 32], [cx + X(4) * k - 2, 36 + fy, 29], [cx - 6 + sw * .3, 82 + fy, 24], [cx + 8 + sw * .6, 118 + fy * .5, 20], [cx + 42 + sw, 134, 16], [cx + 68 + sw * 1.2, 118, 12.5], [cx + 64 + sw * 1.2, 98, 9.5]], { flat0: 1 });
    line(T, 2 * L); fill(T, SK); fill(blob([[cx - 29, -30], [cx, -48], [cx + 29, -30], [cx + 30, 0], [cx, 14], [cx - 30, 0]]), SK);
    ink([[cx + 30, -14], [cx + 30 + X(2), 16], [cx + 28, 34 + fy]], 4, SKD, .1, .3);
    for (const [x0, y0, x1, y1] of [[-17, 40, 13, 44], [-24, 68, 6, 76], [-22, 96, 8, 100], [-8, 122, 18, 112], [30, 144, 34, 124]]) ink([[cx + x0 + sw * y0 / 160, y0 + fy], [cx + (x0 + x1) / 2 + sw * y0 / 160, (y0 + y1) / 2 + 7 + fy], [cx + x1 + sw * y0 / 160, y1 + fy]], 3.4, SKD, .2, .2);
    // eyes, brows, cheeks
    const far = 1 - .42 * k, big = (E0.big || 1), ex = [X(F * .4 + c * .62) - 49, X(F * .4 + c * .62) + 49], ey = -8 + fy * 1.4, fx = v => s > 0 ? v : v;
    const eN = [s > 0 ? ex[0] : ex[1], ey], eF = [s > 0 ? ex[1] - 6 * k : ex[0] + 6 * k, ey - 2];
    g.save(); g.globalAlpha *= .34; fill(ell(eN[0] - s * 8, ey + 38, 16, 9), '#E4566A'); farFeature(h.expression ? h : {}, eF[0], () => fill(ell(eF[0] + s * 4 * far, ey + 36, 13 * far, 9), '#E4566A')); g.restore();
    const f = { lash: 1, iris: ['#4A2614', '#7C4A22'] };
    eyeDraw(eN[0], eN[1], 20 * big, 21 * big, E0, -s, f); farFeature(h.expression ? h : {}, eF[0], () => eyeDraw(eF[0], eF[1], 20 * far * big, 21 * big, { ...E0, ...(h.eye2 || {}) }, s, f));
    const B = h.brow || {}, br = (p, sd, z, b) => { const u = -34 - (b.up || 0) * 12, a = (b.ang || 0) * 11; fill(tube([[p[0] + sd * 23 * z, p[1] + u + 5 - a, 2.4], [p[0] + sd * 7 * z, p[1] + u - 4, 5], [p[0] - sd * 14 * z, p[1] + u - 2 + a, 4]]), '#7A3D2C'); };
    br(eN, -s, 1, B); farFeature(h.expression ? h : {}, eF[0], () => br(eF, s, far, { ...B, ...(h.brow2 || {}) }));
    // the mouth, beside the trunk
    const m = [cx - 53 - (h.expression && !h.expression.sip ? 6 : 0), 57 + fy * 1.1 + J * .3];
    if (h.mouth !== 'none') { const kind = h.mouth || 'smile', big0 = { laugh: .6, gasp: .7, cry: .7, grin: .65, o: .85 }[kind] || .72; place(m[0], m[1], .12, big0 * (h.expression?.width || 1) * (h.expression ? h.ms || 1 : 1), big0, () => MOUTHS[kind]('#7A2438')); }
    if (h.tears > .01) for (const [p, d] of [[eN, -s], [eF, s]]) if (p === eN || !h.expression || h.expression.far > .5) shape(tube([[p[0] + d * 6, p[1] + 20, 3], [p[0] + d * 9, p[1] + 20 + 30 * h.tears, 6.5]]), '#CFEBFF', 2.4);
    // tilak and crown
    const t = X(F * .5 + c * .5); ink([[t - 12, -82], [t - 10, -56], [t, -46], [t + 10, -56], [t + 12, -82]], 5.4, '#FFF3D6', .7, .7); fill(tube([[t, -80, 3], [t, -62, 6], [t, -54, 3]]), '#D9283C');
    place(X(F * .6), -124, 0, 1, 1, () => { const cr0 = poly([[-52, 16], [-50, -22], [-30, -8], [-20, -44], [0, -30], [20, -44], [30, -8], [50, -22], [52, 16], [0, 4]]); shape(cr0, '#F6B62F', 4.6); shape(ell(0, -44, 14, 17), '#F6B62F', 4); for (const [x, v] of [[-50, -26], [-20, -48], [20, -48], [50, -26], [0, -64]]) shape(ell(x, v, 6), '#FFE08A', 2.8); shape(ell(0, -14, 8, 10), '#D9283C', 3); });
  } };
EXTRAS.ganesha = {
  chest(R) { const { Q } = R, z = curve([Q(46, .96), Q(14, .66), Q(-26, .46), Q(-62, .34)]); inside(R.torso, null, () => { line(z, 7); line(z, 3.6, '#FFF3D6'); ink([Q(-4, .40), Q(2, .385)], 5, SKD); ink([Q(-40, .70), Q(-24, .65), Q(-10, .68)], 3.6, SKD, .2, .2); });
    const n = curve([Q(-30, 1.0), Q(-20, .84), Q(0, .78), Q(20, .84), Q(30, 1.0)]); line(n, 15); line(n, 8, '#F6B62F'); const p = Q(0, .755); shape(ell(p[0], p[1], 9.5, 10.5), '#F6B62F', 3.2); fill(ell(p[0], p[1], 4), '#D9283C'); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .62), r = 24 * m; shape(tube([[q[0] - n[0] * r, q[1] - n[1] * r, 5.5], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6, 7], [q[0] + n[0] * r, q[1] + n[1] * r, 5.5]]), '#F6B62F', 3.6); } };
HELD.lotus = () => { ink([[-48, 4], [-10, -2], [26, 0]], 9, '#2E8B57', .8, .9); place(30, 0, 0, 1, 1, () => { const petal = (a, len0, wd, c) => place(0, 0, a, 1, 1, () => { shape(blob([[0, -6], [len0 * .5, -wd], [len0, 0], [len0 * .5, wd], [0, 6]]), c, 3.4); });
    petal(-1.15, 44, 13, '#E8628F'); petal(1.15, 44, 13, '#E8628F'); petal(-.6, 54, 15, '#F487AC'); petal(.6, 54, 15, '#F487AC'); petal(0, 60, 17, '#FFB3CC'); shape(ell(4, 0, 9, 17), '#F6C84A', 3.2); }); };
HELD.axe = () => { shape(tube([[-48, 0, 7.5], [74, 0, 7]]), '#A8672F', 4.2); const b = blob([[46, -4], [40, -22], [30, -44], [62, -50], [92, -36], [96, -16], [74, -12], [70, -3]]); shape(b, '#DCE3EE', 4.4); ink([[38, -40], [64, -44], [86, -32]], 4, '#FFFFFF', .2, .2); for (const x of [44, 70]) shape(tube([[x, -11, 5], [x, 11, 5]]), '#F6B62F', 3.4); shape(ell(78, 0, 9, 8), '#F6B62F', 3.6); };
HELD.modak = () => place(8, 0, 0, 1.3, 1.3, () => { const p = blob([[-14, -26], [-4, -33], [8, -26], [20, -13], [42, 0], [20, 13], [8, 26], [-4, 33], [-14, 26], [-18, 0]]); shape(p, '#FFF0C4', 4.4); for (const v of [-18, -6, 6, 18]) ink([[-12, v], [8, v * .75], [32, v * .14]], 3, '#D9A95A', .3, .2); });
CAST.ganesha = { title: 'Little Ganesha', head: 'ganesha', prop: { leg: .9, torso: 1.06, arm: 1, head: 1.02, wide: 1.1, belly: 1.6, limb: 1.14, foot: 1.04 }, gait: { step: .46, tau: 0.67, amp: 20, dip: 8, sway: 12, lean: 0, flex: 20 },
  skin: { c: '#F6B089', d: '#CC7760' }, hair: { style: 'tied', c: '#5A2F22', l: '#8A5A40' }, face: {},
  lower: { kind: 'dhoti', c: '#FDCB2E', fold: '#DB9D17', hem: '#D9324B' }, sash: { c: '#E03A3E', fold: '#A8222E' }, extras: ['ganesha'], wrist: ['#F6B62F'], ankle: '#F6B62F',
  arms2: [{ side: 1, w: [-172, -60], hand: H.hold, roll: 30, abs: -150, aw: 1, item: 'lotus', ia: -100 }, { side: -1, w: [172, -60], hand: H.hold, roll: 30, abs: -30, aw: 1, item: 'axe', ia: -80 }] };
