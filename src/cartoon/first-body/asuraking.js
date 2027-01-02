// ---- The king of the asuras. Original design.
// Also holds the helpers that cast/asura.js uses (load this file first): ASURA.moustache, ASURA.tusks, ASURA.horn, ASURA.mane
const ASURA = {
  // one side of the face: d = -1 / 1 on screen; the far side gets shorter as the head turns
  z: (q, d) => d === q.s ? 1 - .45 * q.k : 1,
  moustache(q, { c = HAIR, big = 1, curl = 1 } = {}) { const [x, y] = q.mouth;
    for (const d of [-1, 1]) { const z = ASURA.z(q, d) * big, T = tube([[x, y - 18, 7.5 * big], [x + d * 21 * z, y - 17, 8.5 * big], [x + d * 41 * z, y - 11 - 2 * curl, 6 * big], [x + d * 55 * z, y - 11 - 9 * curl, 4 * big], [x + d * 54 * z, y - 11 - 21 * curl, 1.6]]);
      shape(T, c, 3.4); ink([[x + d * 8 * z, y - 19], [x + d * 25 * z, y - 18], [x + d * 40 * z, y - 13]], 2.8, HAIRL, .2, .2); } },
  // two fangs that hang from the upper lip, points DOWN (never growing up from the chin). Draw them before the moustache, which covers their roots
  tusks(q, size = 1) { const [x, y] = q.mouth; for (const d of [-1, 1]) { const z = ASURA.z(q, d), bx = x + d * 20 * z, by = y - 6;
    shape(tube([[bx - d * 1, by - 5, 6.4 * size], [bx, by + 7 * size, 5.4 * size], [bx - d * 2 * z, by + 24 * size, .8]]), '#FFF9E6', 3.2); } },
  // a horn from (x, y) on the skull; d = which way it curves on screen
  horn(x, y, d, pts, c = '#EBDDBB', shade = '#B79E74') { const T = tube(pts.map(([a, b, r]) => [x + d * a, y + b, r])); shape(T, c, 4.6);
    inside(T, null, () => { for (let i = 1; i < pts.length - 1; i++) { const [a, b, r] = pts[i], [a0, b0] = pts[i - 1], t = Math.atan2(b - b0, d * (a - a0)) + Math.PI / 2; for (const m of [0]) ink([[x + d * a - Math.cos(t) * r, y + b - Math.sin(t) * r], [x + d * a, y + b + 4], [x + d * a + Math.cos(t) * r, y + b + Math.sin(t) * r]], 3.6, shade, .3, .3); } }); },
  // long wavy hair lying behind the shoulders and down the back
  mane(R, deep = .5, wide = 1) { const { B, h, at, ta, Q, w } = R, lag = w * .6 + R.sash * .22, a = headPoint(h, B, at, ta, -78, 10), b = headPoint(h, B, at, ta, 78, 10);
    const f = (u, v, m = 0) => { const p = Q(u * wide, v); return [p[0] + lag * m, Math.min(p[1], -30)]; };
    const d = deep, pts = [a, b, f(70, 1.04), f(90, .92, .2), f(74, .80, .4), f(86, d + .14, .7), f(58, d + .08, .9), f(48, d - .06, 1), f(20, d + .06, .9), f(2, d - .07, 1), f(-24, d + .05, .9), f(-46, d - .08, 1), f(-62, d + .08, .9), f(-90, d + .12, .8), f(-76, .80, .4), f(-94, .92, .2), f(-72, 1.05)];
    const m = blob(pts); shape(m, HAIR, 4); inside(m, null, () => { for (const [u, k] of [[-66, -1], [-34, 1], [36, -1], [66, 1]]) ink([f(u, 1.0), f(u + 14 * k, .82, .3), f(u - 6 * k, (d + 1) / 2 - .06, .6), f(u + 8 * k, d + .02, 1)], 4.4, HAIRL, .2, .3); }); } };
HAIRS.asuraking = {
  back({ X, k, w }) { shape([ell(X(-12 * k), -30, 116, 108), ...[[-108, -44, 30], [-116, 4, 32], [-112, 50, 30], [-96, 90, 27], [104, -40, 28], [108, 6, 30], [100, 50, 27], [82, 86, 22]].map(([x, y, r]) => ell(X(x - (x < 0 ? 12 * k : 26 * k)) + w * .2, y, r))], HAIR, 3.6); },
  front(q) { HAIRS.tied.front(q); } };
TOPS.asuraking = { front({ X, F, k, P }) { const u = 5 * P;
    // two curved horns from the temples
    for (const [bx, d, sc] of [[-80 + F * .75, -1, 1], [78 + F * .36, 1, 1 - .14 * k]]) ASURA.horn(X(bx), -82 + u, X(d), [[-6, 8, 21], [30 * sc, -14, 18], [52 * sc, -46, 14], [52 * sc, -82, 9], [36 * sc, -112, 1.5]]);
    // heavy dark-gold crown between the horns
    const gold = '#C8922A', dk = '#8C5E17', lit = '#F2CA5A', cx = X(F * .72), half = 66 - 6 * k;
    place(cx, -92 + u, 0, 1, 1, () => { const cr0 = poly([[-half, 4], [-half - 8, -40], [-half + 20, -28], [-34, -72], [-18, -52], [0, -102], [18, -52], [34, -72], [half - 20, -28], [half + 8, -40], [half, 4], [0, -8]]); shape(cr0, gold, 5);
      inside(cr0, null, () => { fill(poly([[-90, -24], [0, -38], [90, -24], [90, -18], [0, -32], [-90, -18]]), dk); ink([[-half + 8, -12], [0, -24], [half - 8, -12]], 3.6, lit, .2, .2); });
      for (const [x, y] of [[-half - 8, -44], [-34, -76], [0, -107], [34, -76], [half + 8, -44]]) shape(ell(x, y, 7), lit, 3);
      shape(blob([[0, -66], [12, -46], [0, -28], [-12, -46]]), '#B01F3C', 3.4); for (const x of [-36, 36]) shape(ell(x, -26, 7, 8), '#1F8A77', 3); });
    const band = curve([[cx - half, -88 + u], [cx, -100 + u], [cx + half, -88 + u]]); line(band, 19); line(band, 10, dk); line(band, 3, lit); } };
BEARDS.asuraking = Object.assign(() => {}, { over(q) { ASURA.tusks(q, 1.05); ASURA.moustache(q, { big: 1.12, curl: 1.15 }); } });
EARS.asura = (x, y) => { const r = ell(x, y + 6, 11, 13); line(r, 13); line(r, 7, '#C8922A'); };
EXTRAS.asuraking = {
  behind(R) { ASURA.mane(R, .42, 1); },
  chest(R) { const { Q } = R, gold = '#C8922A', lit = '#F2CA5A', dk = '#8C5E17';
    inside(R.torso, null, () => { ink([Q(-48, .66), Q(-26, .59), Q(-4, .63)], 4.2, SKD, .2, .2); ink([Q(4, .63), Q(26, .59), Q(48, .66)], 4.2, SKD, .2, .2); ink([Q(0, .52), Q(1, .40)], 4, SKD); });
    // broad collar
    const col = blob([Q(-30, 1.04), Q(-27, .88), Q(-16, .76), Q(0, .71), Q(17, .76), Q(29, .88), Q(33, 1.04), Q(17, .97), Q(0, .92), Q(-16, .97)]); shape(col, gold, 4.4);
    inside(col, null, () => { line(curve([Q(-32, .97), Q(-20, .85), Q(0, .80), Q(20, .85), Q(32, .97)]), 5, dk); });
    for (const [u, v] of [[-20, .84], [-11, .78], [12, .78], [21, .84]]) { const p = Q(u, v); shape(ell(p[0], p[1], 6), lit, 2.6); }
    const p = Q(0, .755); shape(ell(p[0], p[1], 13, 15), lit, 3.4); shape(ell(p[0], p[1], 6, 7), '#B01F3C', 2.6);
    // wide belt
    const belt = blob([Q(-68, .30), Q(0, .25), Q(68, .30), Q(70, .14), Q(0, .08), Q(-70, .14)]); shape(belt, '#3A2430', 4.6);
    inside(belt, null, () => { line(curve([Q(-80, .285), Q(0, .232), Q(80, .285)]), 8, gold); line(curve([Q(-80, .145), Q(0, .097), Q(80, .145)]), 8, gold); });
    const b = Q(0, .17); shape(ell(b[0], b[1], 25, 23), gold, 4.4); shape(ell(b[0], b[1], 10, 11), '#B01F3C', 3); },
  arm(R, a) { const m = R.m, p = mix(a.s, a.e, .64), t = Math.atan2(a.e[1] - a.s[1], a.e[0] - a.s[0]), r = 26 * m;
    place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r, -3, 12], [0, 3, 14], [r, -3, 12]]), '#C8922A', 4); ink([[-r, -3], [0, 3], [r, -3]], 3.6, '#F2CA5A', .3, .3); shape(ell(0, 3, 6.5, 8), '#B01F3C', 2.6); }); } };
CAST.asuraking = { title: 'King of the asuras', prop: { leg: 1.34, torso: 1.22, arm: 1.24, head: .97, hand: 1.18, wide: 1.5, limb: 1.3, foot: 1.22, neck: 4, scale: 1.12 }, gait: { step: .60, tau: 0.74, amp: 16, dip: 6, sway: 8, lean: 0, lift: 28 },
  skin: { c: '#94507F', d: '#642E59' }, hair: { style: 'asuraking', c: '#1D141F', l: '#4C3552' }, tops: ['asuraking'], ear: 'asura', beard: 'asuraking', gold: '#C8922A',
  face: { w: 1.08, h: 1.1, round: .3, eye: .76, ey: 2, lash: 0, brow: 1.9, browc: '#160E18', nose: 1.5, lip: '#3E1430', blush: .18, blushc: '#C0567A', iris: ['#5A1E10', '#B4641C'], neck: 4 },
  lower: { kind: 'dhoti', c: '#3B2A55', fold: '#271B3B', hem: '#C8922A' }, sash: { c: '#8E1F38', fold: '#611226' }, extras: ['asuraking'], wrist: ['#C8922A', '#C8922A'], ankle: '#C8922A' };
