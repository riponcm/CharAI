// ---- Three gods of Indra's court, made by one function. Original design. Needs cast/indra.js first.
function makeDeva(name, o) {
  const W = o.woman;
  HAIRS[name] = {
    back({ X, k, w }) { if (W) shape([ell(X(-11 * k), -30, 112, 106), ell(X(-52 - 22 * k), 18, 52, 66), ell(X(-78 - 14 * k) + w * .06, 74, 44, 40)], HAIR, 3.4);
      else shape([ell(X(-12 * k), -30, 112, 106), ...[[-100, -12, 27], [-102, 32, 28], [-88, 68, 24], [96, -12, 23], [92, 30, 23], [78, 62, 18]].map(([x, y, r]) => ell(X(x - (x < 0 ? 14 : 28) * k) + w * .22, y, r))], HAIR, 3.4); },
    front(q) { (W ? HAIRS.radha0 : HAIRS.tied).front(q); } };
  TOPS[name] = { front(q) { DEVA.crown(q, o.tall, o.half, o.jewel); } };
  if (o.mous) BEARDS[name] = Object.assign(q => { if (o.mous !== 'beard') return; const { X, F, h } = q, J = h.jaw || 0, [x, y] = q.mouth, P2 = (a, b) => [X(a + F * (a < -40 ? .94 : a < -10 ? .85 : a < 10 ? .72 : a < 40 ? .8 : .9)), b];
    const bd = blob([P2(-72, 30), P2(-58, 72), P2(-30, 100 + J), P2(0, 112 + J), P2(30, 102 + J), P2(60, 70), P2(70, 28), P2(48, 54), [x + X(24), y - 14], [x, y - 22], [x - X(24), y - 14], P2(-50, 56)]); shape(bd, HAIR, 3.4); }, { over: q => BEARDS.indra.over(q) });
  EXTRAS[name] = {
    behind(R) { if (!W) return DEVA.mane(R, .66);
      const { B, h, at, ta, Q, w } = R, lag = w * .7 + R.sash * .25, a = headPoint(h, B, at, ta, -70, 40), b = headPoint(h, B, at, ta, 40, 40), f = (u, v, m = 0) => { const p = Q(u, v); return [p[0] + lag * m, Math.min(p[1], -30)]; };
      const m = blob([a, b, f(30, 1.0), f(20, .60, .4), f(0, .34, 1), f(-42, .30, 1), f(-72, .50, .8), f(-82, .86, .3)]); shape(m, HAIR, 4); inside(m, null, () => ink([f(-56, .96), f(-60, .70, .3), f(-40, .40, 1)], 3.8, HAIRL, .2, .3)); },
    chest(R) { const { Q } = R;
      if (W) { const t = tube([[...Q(27, 1.01), 11], [...Q(48, .89), 19], [...Q(46, .58), 17], [...Q(36, .24), 12]]); shape(t, o.stole[0], 4.4); inside(t, null, () => ink([Q(30, .99), Q(36, .8), Q(33, .55), Q(30, .26)], 8, o.stole[2], .5, .5)); }
      else DEVA.stole(R, ...o.stole);
      DEVA.pearls([Q(-25, 1.0), Q(-15, .87), Q(0, .825), Q(15, .87), Q(24, 1.0)], 5);
      const z = curve([Q(-34, 1.0), Q(-24, .76), Q(0, .66), Q(24, .76), Q(34, 1.0)]); if (!W) { line(z, 11); line(z, 5.4, DEVA.gold); } const p = Q(0, W ? .80 : .64); shape(ell(p[0], p[1], 9, 11), DEVA.gold, 3.2); fill(ell(p[0], p[1], 4.2), o.jewel); },
    arm(R, a) { if (!W) DEVA.armlet(R, a, o.jewel); } };
  CAST[name] = { title: o.title, prop: o.prop, gait: o.gait, skin: o.skin, hair: { style: name, c: o.hairc[0], l: o.hairc[1] }, tops: [name], ear: 'deva', beard: o.mous ? name : undefined,
    face: { lash: .3, brow: 1.15, browc: o.hairc[0], nose: 1.3, blush: .22, blushc: '#D96A50', iris: ['#3C2012', '#6E3F1E'], ey: 1, ...o.face },
    upper: W ? { kind: 'choli', c: o.blouse[0], fold: o.blouse[1], band: DEVA.gold, sleeve: .55 } : undefined,
    lower: W ? { kind: 'skirt', c: o.cloth[0], fold: o.cloth[1], band: DEVA.gold, band2: DEVA.lit, belt: DEVA.gold, flare: 34, long: .03, pleats: 5 } : { kind: 'dhoti', c: o.cloth[0], fold: o.cloth[1], hem: DEVA.gold },
    sash: W ? undefined : { c: o.sashc[0], fold: o.sashc[1] }, extras: [name], wrist: W ? [DEVA.gold, o.jewel, DEVA.gold] : [DEVA.gold], ankle: DEVA.gold };
}
// smooth centre parting for the goddess (Radha's front hair when she is loaded, else the pulled-back hair)
HAIRS.radha0 = { front(q) { (HAIRS.radha || HAIRS.tied).front(q); } };
const MAN = { leg: 1.32, torso: 1.17, arm: 1.22, head: .95, hand: 1.08, wide: 1.2, limb: 1.08, foot: 1.1, neck: 6 };
makeDeva('deva1', { title: 'God of the court (orange)', skin: { c: '#C98550', d: '#935527' }, hairc: ['#1D1210', '#54342A'], tall: 62, half: 52, jewel: '#1F8A77', mous: 'thin', prop: MAN, gait: { step: .60, tau: 0.66, amp: 18, dip: 5, lift: 28 },
  cloth: ['#EF7F22', '#BE5A0E'], sashc: ['#7A2A6A', '#56184A'], stole: ['#FFD25A', '#D29A1E', '#C8411E'], face: { h: 1.08, eye: .78, lip: '#7A2A26' } });
makeDeva('deva2', { title: 'Goddess of the court (green)', woman: 1, skin: { c: '#F1C08C', d: '#CB8C55' }, hairc: ['#24181A', '#57393A'], tall: 56, half: 46, jewel: '#C81E3A', prop: { leg: 1.3, torso: 1.08, arm: 1.16, head: .94, hand: 1.02, wide: .98, limb: .92, foot: .95, neck: 8 }, gait: { step: .50, tau: 0.64, amp: 11, dip: 3, lift: 18, sway: 3 },
  cloth: ['#1F9460', '#12704A'], blouse: ['#8E2350', '#6A143A'], stole: ['#57C08A', '#2E8B62', '#FFE59A'], face: { h: 1.02, round: .45, eye: .88, lash: 2, brow: .72, nose: 1.06, lip: '#A22A40', blush: .34 } });
makeDeva('deva3', { title: 'God of the court (rose)', skin: { c: '#A8693F', d: '#764122' }, hairc: ['#2A201C', '#6A5A52'], tall: 74, half: 48, jewel: '#7A3FB0', mous: 'beard', prop: { ...MAN, wide: 1.28, limb: 1.1, leg: 1.27, belly: .45 }, gait: { step: .56, tau: 0.72, amp: 13, dip: 5, sway: 5, lift: 22 },
  cloth: ['#E5618C', '#B83A66'], sashc: ['#1F7F8C', '#125A66'], stole: ['#FFF1D8', '#D9C39A', '#E5618C'], face: { w: 1.05, h: 1.06, round: .4, eye: .74, lip: '#6A2226' } });
