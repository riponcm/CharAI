// ---- Indra, king of the gods. Original design. Also holds DEVA.mane / DEVA.crown / DEVA.pearls used by cast/deva.js.
const DEVA = {
  gold: '#F6B62F', lit: '#FFE08A',
  pearls(pts, r = 5.2) { const c = sample(pts, false, 24), out = [c[0]]; let d = 0, last = c[0]; for (const p of c) { d += len(sub(p, last)); last = p; if (d >= r * 1.9) { out.push(p); d = 0; } } under(out.map(p => ell(p[0], p[1], r)), 2.6); for (const p of out) { fill(ell(p[0], p[1], r), '#FFF9EC'); fill(ell(p[0] + r * .28, p[1] + r * .32, r * .45), '#DCD3E4'); fill(ell(p[0] - r * .3, p[1] - r * .3, r * .3), '#FFFFFF'); } },
  // hair to the shoulder blades, behind the body
  mane(R, deep = .56) { const { B, h, at, ta, Q, w } = R, lag = w * .6 + R.sash * .2, a = headPoint(h, B, at, ta, -76, 20), b = headPoint(h, B, at, ta, 76, 20), f = (u, v, m = 0) => { const p = Q(u, v); return [p[0] + lag * m, Math.min(p[1], -30)]; };
    const m = blob([a, b, f(66, 1.02), f(78, .84, .3), f(68, deep + .10, .7), f(40, deep, 1), f(4, deep + .06, .9), f(-34, deep - .02, 1), f(-74, deep + .10, .8), f(-86, .84, .3), f(-70, 1.03)]); shape(m, HAIR, 4);
    inside(m, null, () => { for (const [u, k] of [[-64, -1], [-40, 1], [44, -1], [66, 1]]) ink([f(u, 1.0), f(u + 9 * k, .82, .3), f(u - 3 * k, deep + .08, 1)], 3.8, HAIRL, .2, .3); }); },
  // a tapering crown: tall = height, half = half width at the base
  crown(q, tall, half, jewel) { const { X, F, k, P } = q, u = 5 * P, cx = X(F * .66), W = half - 5 * k, gold = this.gold, T = -94 - tall;
    place(cx, u, 0, 1, 1, () => { const body = blob([[-W, -90], [-W * .86, -90 - tall * .34], [-W * .62, -90 - tall * .66], [-W * .34, T + 6], [0, T - 6], [W * .34, T + 6], [W * .62, -90 - tall * .66], [W * .86, -90 - tall * .34], [W, -90], [0, -100]]);
      for (const s of [-1, 1]) shape(blob([[s * (W - 8), -92], [s * (W + 24), -116], [s * (W + 14), -124 - tall * .12], [s * (W - 6), -118]]), gold, 4.2);
      shape(body, gold, 5); inside(body, null, () => { for (const t of [.34, .66]) { const y = -96 - tall * t; line(curve([[-W, y + 6], [0, y - 8], [W, y + 6]]), 11, '#D58E18'); line(curve([[-W, y + 4], [0, y - 10], [W, y + 4]]), 3.4, DEVA.lit); } ink([[-W * .7, -100], [-W * .45, -90 - tall * .6], [-W * .18, T + 12]], 5, DEVA.lit, .2, .2); });
      shape(ell(0, T - 14, 10), DEVA.lit, 3.4); shape(tube([[0, T - 22, 4.5], [0, T - 36, 1]]), gold, 3);
      shape(blob([[0, -96 - tall * .50], [11, -92 - tall * .30], [0, -88 - tall * .14], [-11, -92 - tall * .30]]), jewel, 3.4);
      for (const s of [-1, 1]) shape(ell(s * W * .52, -100 - tall * .17, 5.6), '#FFF9EC', 2.6); });
    const pts = [[X(-100 + 8 * k), -60], [X(-62 + F * .4), -90 + u], [cx, -100 + u], [X(62 + F * .5), -90 + u], [X(94 + F * .4), -70]], p = curve(pts); line(p, 22); line(p, 13, gold); line(curve(pts.map(([x, y]) => [x, y - 3])), 3.2, this.lit);
    shape(ell(cx, -100 + u, 11 * (1 - .2 * k), 12), this.lit, 3.2); fill(ell(cx, -100 + u, 5), jewel);
    DEVA.pearls(pts.slice(1, 4).map(([x, y]) => [x, y + 13]), 3.4); },
  armlet(R, a, jewel) { const p = mix(a.s, a.e, .65), t = Math.atan2(a.e[1] - a.s[1], a.e[0] - a.s[0]), r = 25.5 * R.m;
    place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r, -2, 8], [0, 3, 10], [r, -2, 8]]), this.gold, 3.8); shape(ell(0, 3, 5.6, 6.4), jewel, 2.4); }); },
  // a soft silk stole from the far shoulder round to the near hip
  stole(R, c, fold, edge) { const { Q } = R; inside(R.torso, null, () => { const T = tube([[...Q(52, 1.04), 15], [...Q(24, .76), 20], [...Q(-18, .50), 21], [...Q(-60, .30), 18]]); shape(T, c, 4.4); inside(T, null, () => { ink([Q(48, .99), Q(22, .72), Q(-18, .46), Q(-58, .26)], 5, edge, .5, .5); ink([Q(56, 1.0), Q(30, .80), Q(-10, .56), Q(-56, .36)], 3.4, fold, .2, .2); }); }); } };
HAIRS.indra = {
  back({ X, k, w }) { shape([ell(X(-12 * k), -30, 112, 106), ...[[-100, -16, 28], [-104, 30, 30], [-90, 70, 27], [98, -14, 24], [96, 30, 25], [82, 66, 20]].map(([x, y, r]) => ell(X(x - (x < 0 ? 14 : 28) * k) + w * .22, y, r))], HAIR, 3.4); },
  front(q) { HAIRS.tied.front(q); } };
TOPS.indra = { front(q) { DEVA.crown(q, 100, 58, '#1F5FBF'); } };
BEARDS.indra = Object.assign(() => {}, { over(q) { const [x, y] = q.mouth; for (const d of [-1, 1]) { const z = d === q.s ? 1 - .45 * q.k : 1; fill(tube([[x + d * 2, y - 16, 4], [x + d * 17 * z, y - 16, 4.4], [x + d * 31 * z, y - 11, 2.6], [x + d * 38 * z, y - 14, .8]]), HAIR); } } });
EARS.deva = (x, y) => { const r = ell(x, y + 3, 9, 11); line(r, 11); line(r, 5.6, '#F6B62F'); shape(ell(x, y + 19, 4.6), '#FFF9EC', 2.4); };
EXTRAS.indra = {
  behind(R) { DEVA.mane(R, .56); },
  chest(R) { const { Q } = R; DEVA.stole(R, '#2F6FC4', '#1F4F94', '#FFE08A');
    DEVA.pearls([Q(-27, 1.01), Q(-17, .875), Q(0, .835), Q(17, .875), Q(27, 1.01)], 5.4); DEVA.pearls([Q(-38, 1.0), Q(-28, .73), Q(0, .60), Q(28, .73), Q(38, 1.0)], 5);
    const p = Q(0, .575); shape(ell(p[0], p[1], 12, 14), DEVA.gold, 3.4); shape(ell(p[0], p[1], 5.6, 7), '#1F5FBF', 2.4);
    const belt = [Q(-62, .26), Q(0, .22), Q(62, .26)]; line(curve(belt), 22); line(curve(belt), 12, DEVA.gold); const b = Q(0, .22); shape(ell(b[0], b[1], 14, 13), DEVA.lit, 3.4); fill(ell(b[0], b[1], 5.5), '#1F5FBF'); },
  arm(R, a) { DEVA.armlet(R, a, '#1F5FBF'); } };
CAST.indra = { title: 'Indra', prop: { leg: 1.37, torso: 1.19, arm: 1.24, head: .95, hand: 1.1, wide: 1.28, limb: 1.14, foot: 1.12, neck: 6, scale: 1.02 }, gait: { step: .60, tau: 0.68, amp: 17, dip: 4, lean: 0, lift: 26 },
  skin: { c: '#F2B766', d: '#C6813A' }, hair: { style: 'indra', c: '#22160F', l: '#5A3D2A' }, tops: ['indra'], ear: 'deva', beard: 'indra',
  face: { h: 1.09, eye: .78, ey: 1, lash: .3, brow: 1.3, browc: '#22160F', nose: 1.36, lip: '#8E3430', blush: .2, blushc: '#D96A50', iris: ['#3C2012', '#6E3F1E'] },
  lower: { kind: 'dhoti', c: '#F6F3EA', fold: '#B9BEDB', hem: '#2F6FC4' }, sash: { c: '#2F6FC4', fold: '#1F4F94' }, extras: ['indra'], wrist: ['#F6B62F', '#FFF9EC', '#F6B62F'], ankle: '#F6B62F' };
