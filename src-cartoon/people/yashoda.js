// ---- Yashoda, Krishna's foster mother: her own parts, then the person. Original design.
const YASHODA_SIDE = h => clamp(((h.yaw ?? .6) + .2) * 4, -1, 1);
// smooth hair with a centre parting, a low bun at the nape, sindoor in the parting
HAIRS.yashoda = {
  back({ X, k, w }) { const bx = X(-84 - 14 * k) + w * .06, by = 74; shape([ell(X(-11 * k), -30, 110, 104), ell(X(-50 - 22 * k), 20, 54, 62)], HAIR, 3.2); shape(ell(bx, by, 46, 40), HAIR, 4);
    for (const r of [28, 15]) ink([[bx - r, by], [bx - r * .5, by - r * .7], [bx + r * .6, by - r * .6], [bx + r, by + r * .1]], 3.4, HAIRL, .2, .2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 92 * k;
    const cap = blob([[X(-82 + F * .92), 18 + 40 * k], [X(-70 + F), 4 + 14 * k], [X(-71 + F), -16], [X(-60 + F), -38 + u], [X(-42 + F * .9 + m * .1), -60 + u], [X(m - 22), -73 + u], [X(m), -86 + u], [X(m + 16), -74 + u], [X(46 + F), -62 + u], [X(63 + F), -42 + u], [X(70 + F), -18], [X(78 + F), 6], [X(88 + F * .9), -18], [X(100 + F * .5), -68], [X(76), -118], [X(8), -140], [X(-66), -130], [X(-114), -80], [X(-120 + 10 * k), -18], [X(-102 + 24 * k), 28]]);
    shape(cap, HAIR, 2.4);
    for (const q of [[[m - 10, -92], [m - 46, -78], [-48 + F * .7, -54], [-74 + F * .6, -22]], [[m - 14, -108], [m - 62, -96], [-68 + F * .4, -64], [-94 + F * .5, -16]], [[m + 10, -92], [44 + F, -78], [62 + F * .9, -50]], [[m * .8 + 10, -112], [58 + F * .7, -100], [86 + F * .6, -64]]]) ink(q.map(([a, b], i) => [X(a), b + (i < 2 ? u : 0)]), 3.2, HAIRL, .1, .1);
    ink([[X(m), -87 + u], [X(m * .86), -102 + u * .7], [X(m * .66), -118 + u * .5]], 7, '#D5233A', .8, .3); } };
// the sari end over the head: a soft hood behind, a bordered edge round the hair. It never crosses the face
TOPS.yashoda = {
  back({ X, k, w }) { const dx = -14 * k, lag = w * .3, hood = blob([[X(dx), -170], [X(100 + dx), -140], [X(134 + 8 * k), -40], [X(128 + 12 * k), 70], [X(142), 150], [X(30), 168], [X(-70 + dx), 176], [X(-164 + dx) + lag, 160], [X(-140 + dx) + lag * .5, 70], [X(-146 + dx), -40], [X(-108 + dx), -136]]);
    shape(hood, '#D99A22'); inside(hood, null, () => { ink([[X(-126 + dx), -30], [X(-122 + dx) + lag * .5, 66], [X(-138 + dx) + lag, 154]], 6, '#B8761A', .2, .4); ink([[X(116), -20], [X(112), 70], [X(128), 146]], 5, '#B8761A', .2, .4); }); },
  front({ X, F, k, P, w, fy, c, h }) { const u = 5 * P, f = F * .55, m = 92 * k, n = -10 * k;
    const outer = [[X(-136 + n) + w * .14, 84], [X(-159 + n) + w * .05, -6], [X(-142 + n), -108], [X(-86 + n * .5), -166 + u], [X(2), -186 + u], [X(84 + f * .4), -168 + u], [X(130 + f * .5), -108], [X(139 + f * .6), -30], [X(128 + f * .7), 42], [X(114 + f * .7), 70]];
    const inner = [[X(104 + f * .8), 30], [X(106 + f * .8), -34], [X(92 + f * .8), -92], [X(56 + f), -120 + u], [X(m * .7), -124 + u], [X(-46 + f * .6), -124 + u], [X(-94 + n), -90], [X(-113 + n), -30], [X(-111 + n), 26], [X(-108 + n) + w * .1, 72]];
    const veil = blob([...outer, ...inner]); shape(veil, '#E9AB2B', 4.6);
    const edge = curve(inner.slice().reverse()); inside(veil, null, () => { line(edge, 27, '#9C2A45'); line(edge, 7, '#FFD66B'); for (const [a, b] of [[[-136, -30], [-118, -116]], [[-60, -170], [30, -174]], [[-142, 8], [-128, 66]]]) ink([[X(a[0] + n), a[1]], [X((a[0] + b[0]) / 2 - 8), (a[1] + b[1]) / 2 - 6], [X(b[0]), b[1]]], 4, '#C4861B', .2, .2); });
    line(veil, 4.2);
    const nx = X(4 + c * 1.12 - 13 + 14 * (h?.expression?.profile || 0)), ny = 37 + fy * 1.7, r = ell(nx, ny, 4.4, 5); line(r, 5.8); line(r, 3, GOLD); fill(ell(nx, ny - 5, 3), '#FFF6DC'); } };
MARKS.yashoda = { over() { fill(ell(0, 6, 8.4, 9), '#C81E3A'); } };
EARS.yashoda = (x, y) => { shape(ell(x, y - 7, 6, 6), GOLD, 3); const p = blob([[x - 12, y + 13], [x - 8, y + 1], [x, y - 3], [x + 8, y + 1], [x + 12, y + 13], [x, y + 16]]); shape(p, GOLD, 3.2); for (const d of [-6, 6]) fill(ell(x + d, y + 20, 3.2), GOLD); };
// the loose end falling down the back, and the sari drawn across the blouse
EXTRAS.yashodaSari = {
  // it hangs from the shoulder by its own weight; what reaches the ground lies on it
  behind(R) { const { Q, w } = R, d = YASHODA_SIDE(R.h), sw = R.sash, low = R.G.legN.sit ? .35 : 1, lag = (sw * .7 + w * .5) * low, lift = Math.abs(lag) * .3;
    const a = Q(-d * 24, 1.04), b = Q(-d * 64, .8), hang = (dx, dy) => { const y = b[1] + dy, over = Math.max(0, y + 34); return [b[0] + dx - d * over * .3, y - over]; };
    const c = hang(-d * 22 + lag * .3, 112 - lift * .2), m = hang(-d * 34 + lag * .7, 220 - lift * .7), e = hang(-d * 32 + lag * 1.15, 318 - lift * 1.4);
    const S = tube([[...a, 26], [...b, 36], [...c, 36], [...m, 37], [...e, 38]], { flat1: 1 }); shape(S, '#D99A22');
    inside(S, null, () => { const z = S.hem, back = [Math.cos(S.dir), Math.sin(S.dir)], up = n => curve([z[0], mix(...z, .5), z[1]].map(p => p.map((v, i) => v - back[i] * n))); line(up(2), 36, '#9C2A45'); line(up(24), 6, '#FFD66B'); ink([b, [c[0] - d * 8, c[1]], [m[0] - d * 10, m[1]], [e[0] - d * 12, e[1]]], 4.4, '#B8761A', .2, .4); ink([b, [c[0] + d * 14, c[1]], [m[0] + d * 14, m[1]], [e[0] + d * 12, e[1]]], 4, '#B8761A', .1, .3); }); },
  chest(R) { const { Q } = R, d = YASHODA_SIDE(R.h) < 0 ? -1 : 1, q = (u, v) => Q(d * u, v);
    inside(R.torso, null, () => { const s = blob([q(96, .34), q(30, .50), q(-16, .74), q(-34, 1.08), q(-96, 1.1), q(-92, .66), q(-44, .34), q(10, .12), q(96, .02)]); shape(s, '#E9AB2B', 4.4);
      inside(s, null, () => { const e = curve([q(96, .34), q(30, .50), q(-16, .74), q(-34, 1.08)]); line(e, 30, '#9C2A45'); line(e, 7, '#FFD66B'); ink([q(-62, .96), q(-48, .62), q(-6, .38), q(56, .22)], 4.2, '#B8761A', .2, .3); ink([q(-80, .84), q(-66, .52), q(-30, .28), q(20, .12)], 3.8, '#B8761A', .2, .3); }); });
    const z = curve([Q(-26, .99), Q(-16, .86), Q(0, .815), Q(16, .86), Q(25, .99)]); line(z, 10); line(z, 4.6, GOLD); const p = Q(0, .785); shape(ell(p[0], p[1], 8, 9), GOLD, 3.2); fill(ell(p[0], p[1], 3.4), '#C81E3A'); } };
CAST.yashoda = { title: 'Yashoda', prop: { leg: 1.3, torso: 1.1, arm: 1.16, head: .94, hand: 1.04, wide: 1, limb: .94, foot: .95, neck: 8 }, gait: { step: .48, tau: 0.62, amp: 12, dip: 5, lift: 18, lean: 7, sway: 4 }, skin: { c: '#DFA067', d: '#AE6E3D' }, hair: { style: 'yashoda', c: '#24191A', l: '#57393A' }, tops: ['yashoda'], marks: ['yashoda'], ear: 'yashoda',
  face: { round: .6, eye: .9, lash: 1, brow: .72, browc: '#2C1A16', nose: 1.08, lip: '#96283A', blush: .34, blushc: '#D9604F', iris: ['#3E2010', '#6E3E1C'] },
  upper: { kind: 'choli', c: '#E4532D', fold: '#B93A1E', band: '#FFD66B', sleeve: .62 }, lower: { kind: 'skirt', c: '#9C2A45', fold: '#781C35', band: '#E9AB2B', band2: '#FFD66B', belt: '#E9AB2B', flare: 34, long: .04, pleats: 5 },
  extras: ['yashodaSari'], wrist: ['#F6B62F', '#D9324B', '#F6B62F'], ankle: '#F6B62F' };
