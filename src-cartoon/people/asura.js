// ---- Three soldiers of the asura king, made by one function. Original design. Needs cast/asuraking.js first.
const BRONZE = '#B0773A', BRONZE_D = '#7E4F22', BRONZE_L = '#DFAA62', LEATHER = '#4A2E24';
const HORNS = {
  curve: [[-6, 8, 17], [24, -10, 14], [40, -36, 10], [36, -66, 1.5]],
  spike: [[-4, 8, 17], [14, -20, 12], [24, -46, 7], [28, -68, 1.2]],
  ram: [[-10, 0, 19], [28, -24, 17], [56, -4, 13], [52, 28, 8], [34, 32, 1.5]] };
function makeAsura(name, o) {
  HAIRS[name] = {
    back({ X, k, w }) { if (o.hair === 'long') shape([ell(X(-12 * k), -30, 114, 106), ...[[-108, -20, 28], [-110, 26, 30], [-98, 68, 26], [102, -18, 26], [100, 28, 27], [86, 66, 20]].map(([x, y, r]) => ell(X(x - (x < 0 ? 12 : 26) * k) + w * .25, y, r))], HAIR, 3.4);
      else shape([ell(X(-12 * k), -30, 110, 104), ell(X(-56 - 16 * k), 10, 50, 54)], HAIR, 3.2); },
    front(q) { HAIRS.tied.front(q); } };
  TOPS[name] = { front({ X, F, k, P, w }) { const u = 5 * P;
      if (o.hair === 'knot') { const b = X(-14 * k + F * .2); shape([ell(b, -154, 36, 30), ell(b + w * .1, -186, 20, 18)], HAIR, 4.4); ink([[b - 24, -160], [b - 2, -178], [b + 22, -164]], 3.4, HAIRL, .2, .2); shape(tube([[b - 30, -134, 8], [b, -140, 10], [b + 30, -134, 8]]), o.band, 4); }
      for (const [bx, d, sc] of [[-74 + F * .72, -1, 1], [72 + F * .38, 1, 1 - .14 * k]]) ASURA.horn(X(bx), -97 + u, X(d), HORNS[o.horn].map(([a, b, r]) => [a * sc, b, r]), o.hornc, '#8F7A5C');
      const pts = [[X(-98 + 8 * k), -62], [X(-58 + F * .5), -92 + u], [X(F * .85), -100 + u], [X(58 + F * .5), -92 + u], [X(92 + F * .4), -72]], p = curve(pts); line(p, 24); line(p, 15, o.band); line(curve(pts.map(([a, b]) => [a, b - 3])), 3.4, BRONZE_L);
      shape(ell(X(F * .85), -100 + u, 11 * (1 - .2 * k), 12), BRONZE, 3.2); fill(ell(X(F * .85), -100 + u, 4.5), '#B01F3C'); } };
  BEARDS[name] = Object.assign(q => { if (o.beard !== 'full' && o.beard !== 'chin') return; const { X, F, h } = q, J = h.jaw || 0, y = q.mouth[1];
    if (o.beard === 'full') { const P2 = (a, b) => [X(a * 1 + F * (a < -40 ? .94 : a < -10 ? .85 : a < 10 ? .72 : a < 40 ? .8 : .9)), b];
      const bd = blob([P2(-74, 24), P2(-60, 72), P2(-32, 108 + J), P2(0, 122 + J), P2(32, 110 + J), P2(62, 70), P2(72, 22), P2(52, 46), [q.mouth[0] + X(26), y - 18], [q.mouth[0], y - 24], [q.mouth[0] - X(26), y - 18], P2(-52, 48)]); shape(bd, HAIR, 3.4); inside(bd, null, () => { for (const a of [-40, -14, 14, 40]) ink([P2(a, 82), P2(a * .9, 98), P2(a * .7, 114)], 3.2, HAIRL, .2, .2); }); }
    else { const x = q.mouth[0], c = blob([[x - 20, y + 24 + J * .5], [x, y + 20 + J * .5], [x + 20, y + 24 + J * .5], [x + 14, y + 46 + J], [x, y + 62 + J], [x - 14, y + 46 + J]]); shape(c, HAIR, 3.4); } }, { over(q) { if (o.tusk) ASURA.tusks(q, o.tusk); if (o.mous) ASURA.moustache(q, o.mous); } });
  EXTRAS[name] = {
    behind(R) { if (o.hair === 'long') ASURA.mane(R, .60, .92); },
    chest(R) { const { Q } = R;
      inside(R.torso, null, () => { if (o.armour !== 'plate') { ink([Q(-44, .67), Q(-24, .61), Q(-4, .65)], 3.8, SKD, .2, .2); ink([Q(4, .65), Q(24, .61), Q(44, .67)], 3.8, SKD, .2, .2); } });
      if (o.armour === 'plate') { const p = blob([Q(-52, .94), Q(-26, .99), Q(0, .86), Q(26, .99), Q(52, .94), Q(56, .62), Q(48, .34), Q(0, .28), Q(-48, .34), Q(-56, .62)]); shape(p, BRONZE, 4.6); inside(p, null, () => { fill(blob([Q(20, 1.1), Q(70, 1.1), Q(70, .2), Q(16, .2), Q(34, .6)]), BRONZE_D); ink([Q(-44, .66), Q(-24, .58), Q(-4, .65)], 4.2, BRONZE_D, .2, .2); ink([Q(4, .65), Q(22, .58), Q(40, .66)], 4.2, '#5E3815', .2, .2); ink([Q(-40, .82), Q(-28, .72), Q(-16, .70)], 5, BRONZE_L, .2, .2); ink([Q(0, .60), Q(1, .36)], 4, BRONZE_D); });
        for (const u of [-42, 42]) { const c = Q(u, .84); shape(ell(c[0], c[1], 7), BRONZE_L, 2.8); } }
      else { const strap = (a, b) => { const z = curve([a, mix(a, b, .5), b]); line(z, 29); line(z, 19, LEATHER); line(z, 4, BRONZE_D); };
        inside(R.torso, null, () => { strap(Q(-52, 1.04), Q(52, .28)); if (o.armour === 'cross') strap(Q(52, 1.04), Q(-52, .28)); });
        const c = o.armour === 'cross' ? Q(0, .66) : Q(-12, .73); shape(ell(c[0], c[1], 22, 23), BRONZE, 4.2); shape(ell(c[0], c[1], 9, 9.5), BRONZE_L, 2.8); }
      const belt = blob([Q(-64, .26), Q(0, .22), Q(64, .26), Q(66, .13), Q(0, .09), Q(-66, .13)]); shape(belt, LEATHER, 4.4); for (const u of [-38, -13, 13, 38]) { const c = Q(u, .165 + u * u * .00002); shape(ell(c[0], c[1], 8, 9), BRONZE, 3); } },
    arm(R, a) { const m = R.m, d = sub(a.e, a.s), t = Math.atan2(d[1], d[0]), r = 27 * m, p = mix(a.s, a.e, .66);
      place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r * .97, -3, 9], [0, 2, 11], [r * .97, -3, 9]]), BRONZE, 4); });
      if (o.armour === 'plate' || (o.armour === 'strap' && a.side === 1)) { const s = mix(a.s, a.e, .14); place(s[0], s[1], t - Math.PI / 2, m, m, () => { const c = blob([[-35, 24], [-33, -8], [-18, -30], [0, -36], [18, -30], [33, -8], [35, 24], [0, 14]]); shape(c, BRONZE, 4.4); inside(c, null, () => { line(curve([[-44, 17], [0, 6], [44, 17]]), 9, BRONZE_D); ink([[-20, -18], [0, -26], [16, -20]], 4.4, BRONZE_L, .2, .2); }); shape(ell(0, -12, 6), BRONZE_L, 2.6); }); } } };
  CAST[name] = { title: o.title, prop: { leg: 1.34, torso: 1.18, arm: 1.23, head: .95, hand: 1.1, foot: 1.14, neck: 4, ...o.prop }, gait: o.gait, skin: o.skin, hair: { style: name, c: o.hairc[0], l: o.hairc[1] }, tops: [name], ear: 'asura', beard: name, gold: BRONZE,
    face: { h: 1.08, eye: .76, ey: 1, lash: 0, brow: 1.65, browc: o.hairc[0], nose: 1.38, lip: o.lip, blush: .16, blushc: '#B8506A', iris: ['#4A2010', '#96581C'], ...o.face },
    lower: { kind: 'dhoti', c: o.cloth[0], fold: o.cloth[1], hem: BRONZE }, sash: { c: o.sashc[0], fold: o.sashc[1], tail: o.tail }, extras: [name], wrist: [BRONZE, LEATHER], ankle: BRONZE };
}
makeAsura('asura1', { title: 'Asura soldier (teal)', skin: { c: '#3F8E8A', d: '#23605F' }, lip: '#163F42', hair: 'knot', hairc: ['#17161C', '#3D4550'], horn: 'spike', hornc: '#E8DDC0', band: '#8E1F38', armour: 'plate', mous: { big: .82, curl: .5 }, tusk: .8,
  cloth: ['#7A2432', '#561620'], sashc: ['#C77B22', '#94560F'], prop: { wide: 1.34, limb: 1.2 }, gait: { step: .60, tau: 0.68, amp: 18, dip: 6, sway: 6, lift: 28 }, face: { w: .98 } });
makeAsura('asura2', { title: 'Asura soldier (red)', skin: { c: '#B4573C', d: '#7E3222' }, lip: '#57160F', hair: 'long', hairc: ['#231512', '#5A3426'], horn: 'curve', hornc: '#EBDDBB', band: '#2F4A6E', armour: 'cross', beard: 'full', mous: { big: 1, curl: .2 },
  cloth: ['#2F4A6E', '#1F3350'], sashc: ['#D9A23A', '#A8761C'], prop: { wide: 1.46, limb: 1.3, belly: .6, leg: 1.26, scale: 1.04 }, gait: { step: .54, tau: 0.72, amp: 15, dip: 7, sway: 11, lift: 22 }, face: { w: 1.1, round: .7, h: 1.04 } });
makeAsura('asura3', { title: 'Asura soldier (violet)', skin: { c: '#76689E', d: '#4C3F72' }, lip: '#2E2150', hair: 'short', hairc: ['#1B1724', '#48405E'], horn: 'ram', hornc: '#D8C6A0', band: '#1F6A5A', armour: 'strap', beard: 'chin', mous: { big: .7, curl: 1 }, tusk: .72,
  cloth: ['#1F5C50', '#123F37'], sashc: ['#8E1F38', '#611226'], prop: { wide: 1.2, limb: 1.04, leg: 1.42, torso: 1.2, scale: .99 }, gait: { step: .66, tau: 0.64, amp: 21, dip: 5, sway: 3, lift: 32 }, face: { w: .93, h: 1.14 } });
