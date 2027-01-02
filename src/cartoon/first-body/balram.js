// ---- Balram, Krishna's elder brother: his own parts, then the person. Original design.
// short neat curls: a round cap with small curl bumps, ears left clear
HAIRS.balram = {
  back({ X, k, w }) { const cx = -10 * k, c = [ell(X(cx), -32, 112, 106)];
    for (const [x, y, r] of [[-106, -84, 27], [-122, -44, 27], [-122, -2, 27], [-108, 34, 26], [-84, 56, 22], [-72, -122, 27], [-30, -140, 27], [16, -142, 27], [60, -130, 27], [96, -100, 26], [112, -62, 25], [110, -24, 23], [98, 8, 19]]) c.push(ell(X(x + cx * (x < 0 ? 1.4 : .2)) + w * (x < -60 ? .2 : .06), y, r));
    shape(c, HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P;
    const cap = blob([[X(-78 + F * .92), 24 + 10 * k], [X(-68 + F), -2], [X(-66 + F), -34], [X(-48 + F), -68 + u], [X(-20 + F), -82 + u], [X(12 + F), -86 + u], [X(44 + F), -76 + u], [X(64 + F), -52 + u], [X(72 + F), -20], [X(84 + F * .9), -20], [X(100 + F * .5), -68], [X(78), -116], [X(8), -136], [X(-68), -128], [X(-112), -82], [X(-118 + 10 * k), -22], [X(-102 + 28 * k), 18]]);
    const curls = [[X(-56 + F), -54 + u, 15], [X(-36 + F), -71 + u, 16], [X(-10 + F), -80 + u, 16], [X(18 + F), -80 + u, 16], [X(44 + F), -69 + u, 15], [X(61 + F * .97), -48 + u, 13]].map(([x, y, r]) => ell(x, y, r, r));
    const all = [cap, ...curls], round = poly([[X(-84 + F), -98 + u], [X(78 + F * .95), -98 + u], [X(84 + F * .9), 34], [X(-84 + F * .92), 40]]);
    inside(round, null, () => under(all, 2.6)); for (const q of all) fill(q, HAIR);                       // outline only round the face, so the curls stay one head of hair
    for (const [x, y, a] of [[-42, -64, .3], [-12, -76, -.2], [22, -76, .4], [-86, -56, 1.2], [-92, -18, 1.5], [-48, -126, -.3], [6, -132, .2], [56, -122, .7], [-88, -100, .9]]) place(X(x + F * (y > -90 ? .9 : .35)), y + (y > -90 ? u : 0), a, 1, 1, () => ink([[-11, 4], [-6, -6], [5, -7], [10, 2], [3, 7]], 3.2, HAIRL, .2, .2)); } };
// gold headband above the tilak, one white lily on its side
TOPS.balram = { front({ X, F, k, P, w }) { const u = 5 * P, pts = [[X(-113 + 8 * k), -56], [X(-84 + F * .3), -93 + u * .5], [X(-34 + F * .7), -112 + u], [X(10 + F * .9), -114 + u], [X(54 + F * .7), -105 + u], [X(96 + F * .4), -79]], p = curve(pts);
    line(p, 22); line(p, 13, GOLD); line(curve(pts.map(([x, y]) => [x, y - 2.5])), 3, '#FFE48A');
    const gx = X(10 + F * .9), gy = -114 + u; shape(ell(gx, gy, 10 * (1 - .2 * k), 11), GOLD, 3.2); fill(ell(gx, gy, 4.5), '#2F6FC4');
    const fx = X(-84 + F * .3), fy = -95 + u * .5;
    for (const a of [-2.5, -1.75, -1, -.2]) place(fx, fy, X(1) < 0 ? Math.PI - a : a, 1, 1, () => shape(blob([[0, -7], [18, -10], [34, 0], [18, 10], [0, 7]]), '#FFFDF4', 3.2));
    shape(ell(fx, fy, 9, 9), '#F7C63C', 3.2); } };
MARKS.balram = { over() { ink([[-9, -30], [-9, 4], [0, 15], [9, 4], [9, -30]], 5.8, '#fff', .9, .9); fill(tube([[0, -31, 3.2], [0, -10, 4.2], [0, 5, 2]]), '#E8413F'); } };
// one gold earring: only the near ear wears it
EARS.balram = (x, y, C, far) => { if (far) return; const r = ell(x, y, 12, 14); line(r, 14); line(r, 7, GOLD); };
EXTRAS.balramBits = {
  arm(R, a) { const p = mix(a.s, a.e, .66), t = Math.atan2(a.e[1] - a.s[1], a.e[0] - a.s[0]), r = 25.5 * R.m;
    place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r, -2, 7], [0, 4, 8.5], [r, -2, 7]]), GOLD, 3.8); fill(ell(0, 4, 4.5), '#2F6FC4'); }); },
  chest(R) { const { Q } = R, z = curve([Q(-25, .99), Q(-15, .85), Q(0, .80), Q(15, .85), Q(24, .99)]); line(z, 11); line(z, 5.4, GOLD); const p = Q(0, .765); shape(ell(p[0], p[1], 9, 10), GOLD, 3.2); fill(ell(p[0], p[1], 3.8), '#2F6FC4'); } };
// a small wooden plough on a pole: x along the fingers, so ia: -90 stands it upright
HELD.plough = () => { const wood = '#B9783C', light = '#DDA05A';
  shape(tube([[-135, 0, 10], [215, 0, 11]]), wood, 4.4); fill(tube([[-128, -4, 2.6], [206, -4, 2.6]]), light);
  shape(tube([[200, -2, 10], [216, -28, 9], [232, -42, 8]]), wood, 4.4);
  const beam = tube([[196, -6, 19], [238, 30, 25], [236, 78, 22], [204, 116, 13]]); shape(beam, wood, 4.6); ink([[212, 6], [228, 46], [216, 92]], 3.6, light, .2, .2);
  shape(blob([[224, 96], [198, 92], [164, 118], [138, 156], [186, 146], [216, 124]]), '#AEB7C4', 4.4); ink([[204, 108], [176, 128], [154, 148]], 3.4, '#E3E8EF', .2, .2);
  for (const x of [186, 200]) line(curve([[x, -13], [x, 13]]), 6, '#F3D9A0'); };
CAST.balram = { title: 'Young Balram', prop: { leg: 1.07, torso: 1.04, arm: 1.05, head: .99, hand: 1.04, wide: 1.13, limb: 1.1, foot: 1.06, scale: 1.05 }, gait: { step: .64, tau: 0.58, amp: 25, dip: 9, sway: 6, lean: 5, flex: 18 }, skin: { c: '#FFD8AC', d: '#D9955F' }, hair: { style: 'balram', c: '#3B2318', l: '#7A4C33' }, tops: ['balram'], marks: ['balram'], ear: 'balram',
  face: { w: 1.02, round: .3, eye: .95, brow: 1.4, browc: '#2E1B12', nose: 1.05, lip: '#93333C', blush: .3, blushc: '#EC7468', iris: ['#3E2414', '#74481F'] },
  lower: { kind: 'dhoti', c: '#3A82D6', fold: '#2660A8', hem: '#F6B62F' }, sash: { c: '#FFF6E2', fold: '#D9C39A' }, extras: ['balramBits'], wrist: ['#F6B62F'], ankle: '#F6B62F' };
