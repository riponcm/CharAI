// Both hands at once: a real clap, and a long thing held in two fists (docs/PEOPLE.md, "Holding with both hands").
// An action asks for it in its `depth`: clap + apart (0 the palms meet, 1 wide open), or two + rod (where the thing is). Numbers are for a 1.75 m person.
// ---------- the clap: the elbows stay at the sides, the forearms open to the sides and the palms meet on the middle line
function clapHand(a, i, w, open, X) {
  const { S, headC, belly } = X, s = i ? -1 : 1, z = S.h, x = Math.max(lerp(0.27, 0.24, VW) * z, belly + 0.09 * z), y = clamp(Math.min(a.shP[1] - 0.16 * z, headC[1] - S.R * 1.02 - 0.13 * S.hand), a.shP[1] - 0.30 * z, a.shP[1]);
  const p = [X.midX + x, y + 0.012 * z * open * (i ? -1 : 1), s * (0.020 * S.hand + (0.125 * z + 0.035 * S.hand) * open)], Xd = [lerp(0.80, 0.34, VW), lerp(0.62, 0.94, VW), s * (0.34 * open - 0.02)], Zd = [0.22 * open, 0, -s];
  return Object.assign({ sh: a.shP, laid: 1 }, layArm(a, i, S, w, p, Xd, Zd, GRASP.flat, [-0.55, -1, s * 0.95]));
}
const putAway = w => 1 - smooth((w - 0.03) / 0.19);   // a carried thing is gone before the hand leaves its place
// ---------- two fists on one thing. grips: metres from the origin of its picture, the carrying hand first; ext = how far the handle reaches below
const TWO_GRIP = { hammer: [0.11, -0.02], axe: [0.11, -0.02], mace: [0.11, -0.02], sword: [0, -0.095, 0.155], katana: [0, -0.095, 0.155], sabre: [0, -0.095, 0.155] };
const twoWork = H => { const K = H && GEAR_HOLD[H.type]; return !H || K.how === 'plant' || K.how === 'up'; };   // empty hands mime it; a kettle, a shield or a bow stays as it was
function twoHands(arms, H, w, q, X) {   // changes `arms` and returns the thing's place, or null
  if (w < 0.01 || !twoWork(H)) return null;
  const { S, headC, belly, root } = X, z = S.h, K = H && GEAR_HOLD[H.type], plant = K && K.how === 'plant', floor = q.floor !== undefined && plant, turned = plant && (H.type === 'broom' || K.turn) && !floor, c = arms[0].item && !arms[0].item.hold ? 0 : 1, o = 1 - c, it = arms[c].item, Lg = plant ? K.len * z : 0.4 * z;
  const both = q.hands !== 1 && (!H || plant || TWO_GRIP[H.type]), tg = K && !plant && TWO_GRIP[H.type] || [0, -0.095], wide = 0.092 * S.hand, gap = plant ? Math.max(wide, (q.gap || 0.30) * z) : Math.max(wide, (tg[0] - tg[1]) * z), vc1 = plant ? (floor ? 0.92 * Lg : Math.min(Lg * 0.6, (q.butt === undefined ? 0.16 : q.butt) * Lg + gap)) : tg[0] * z;
  const M = at3(arms[0].sh, arms[1].sh, 0.5), mx = (S.up + S.fo) * 0.965, pole = i => [-0.35, -1, (i ? -1 : 1) * lerp(0.55, 0.9, VW)];
  // the wrist behind a grip: the fist's own axis lies along the thing, the thumb toward its head
  const lay = (P, d, i) => { const v = nrm(sub(P, arms[i].sh)), y = d; let x = sub(v, y.map(n => n * dot(v, y))); const l = len(x), k = q.floor !== undefined && !plant ? 0.65 : 0.5 - l; if (k > 0) { const u = [0.75, 0.55, 0], e = sub(u, y.map(n => n * dot(u, y))); x = add(x, nrm(e), k); }   /* a steady direction, or the wrist flips when the arm lies along the handle */ x = nrm(x); const Zd = i ? cross(x, y) : cross(y, x); return { x, Zd, p: add(add(P, x, -0.085 * S.hand), Zd, -0.026 * S.hand) }; };
  const an = ((q.a || 0) - Math.min(0, (q.a || 0) - 6) * VW) * D, away = [lerp(1, 0.15, VW), 0, -VW], fwd = Math.max(0, belly - 0.10 * z); let C, d, vc = vc1;
  const make = () => { if (floor) { const tip = [root[0] + (q.floor + 0) * z + fwd, 0.012 * z + (q.lift || 0) * z, (q.side || 0) * z * VW], r = sub(C, tip), l = len(r); d = r.map(n => n / l); vc = Math.min(vc1, l); return add(tip, d, vc); } return add(C, d, gap / 2); };
  if (floor) C = add(M, [lerp(0.34, 0.26, VW) * z + fwd, -0.15 * z, -lerp(0.08, 0.13, VW) * z]); else { C = add(M, [(q.x || 0) * z + fwd, (q.y || 0) * z, -0.10 * z * VW]); d = [Math.sin(an) * lerp(1, 0.55, VW), Math.cos(an), -Math.sin(an) * 0.83 * VW]; d = nrm(d); }
  let P = make(); const PO = () => add(P, d, -gap), use = both ? [c, o] : [c];
  // the thing keeps clear of the head as it is drawn: move the hands away from the face, then let the arms reach again
  const reach = () => { for (let n = 0; n < 14; n++) { let worst = 0; for (const i of use) { const p = lay(i === c ? P : PO(), d, i).p, v = sub(p, arms[i].sh), l = len(v); if (l > mx) { worst = Math.max(worst, l - mx); C = add(C, v, -(l - mx) / l * 0.8); } } if (worst < 0.001) break; P = make(); } };
  reach(); if (H) for (let n = 0; n < 6; n++) { const A = pt(P), B = pt(add(P, d, Lg - vc)), h = pt(headC), R = S.R * S0 * 1.10, L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, u = clamp((h[0] - A[0]) * ux + (h[1] - A[1]) * uy, 0, L), ex = A[0] + ux * u - h[0], e = Math.hypot(ex, A[1] + uy * u - h[1]); if (u <= 0 || (e >= R && ex > 0)) break; C = add(C, away, (ex > 0 ? R - e : R + e) / S0 * 1.05); P = make(); reach(); }
  const s0 = arms[c], a0 = it ? (e => Math.atan2(e[0], e[1]))(sub(it.top, it.base)) + (turned ? Math.PI : 0) : Math.atan2(d[0], d[1]), dz = it ? nrm(sub(it.top, it.base))[2] : d[2];
  const turnF = a => { a = wrapPi(a); return a < -Math.PI / 2 ? a + 2 * Math.PI : a; }, a1 = turnF(Math.atan2(d[0], d[1])), aw = lerp(turnF(a0), a1, w)   /* always round the front, never through the back */, zw = lerp(dz, d[2], w), dw = w > 0.999 || !it ? d : nrm([Math.sin(aw) * Math.sqrt(1 - zw * zw), Math.cos(aw) * Math.sqrt(1 - zw * zw), zw]);
  const set = (i, P0, u, dd) => { const L = lay(P0, dd, i), a = arms[i]; arms[i] = Object.assign({ i, sh: a.sh, laid: 1, cane: null, was: a }, layArm({ shP: a.sh, el: a.el, wr: a.wr, hand: a.hand, turn: a.turn, dev: a.dev }, i, S, u, L.p, L.x, L.Zd, armsFist, pole(i))); return armsAt(armsFrame(arms[i]), 0.085, 0, 0.026, S.hand); };
  const G = set(c, P, w, dw), v0 = it ? (plant ? (turned ? Lg - len(sub(it.G, it.base)) : len(sub(it.G, it.base))) : 0) : vc, vv = lerp(v0, vc, w), butt = add(G, dw, -vv); let G2 = null;
  if (both) G2 = set(o, add(butt, dw, vv - gap), smooth(w * 1.15 - 0.15), dw);
  if (!H) return { i: c, G, G2 };
  const base = turned ? add(butt, dw, Lg) : butt, top = turned ? butt : add(butt, dw, Lg);
  return { i: c, G, G2, ext: both && tg[2] && !plant ? Math.max(tg[2] * z, -(tg[0] * z - gap) + 0.055 * S.hand) * w : 0, item: { how: K.how, i: c, w: it ? it.w : smooth(w * 2), G, base, top, two: 1 } };
}
// what is drawn over the arms: the thing, then the fists again so that the fingers close in front of it
function twoDraw(TW, X, GR, B, wear, hands, fist) {
  const { S } = X; if (TW.item) { if (TW.ext > 0.02) { const it = TW.item, d = nrm(sub(it.top, it.base)), c = fabric(wear.hold.color || GEAR_HOLD[wear.hold.type].c); cloth([sw([R4(it.base, 0.0155 * S.h), R4(add(it.base, d, -TW.ext), 0.0155 * S.h)], 6)], c, { sh: 0.008, rw: 2.4 }); } GR.item({ item: TW.item }, TW.i); }
  for (const i of hands) { const G = i === TW.i ? TW.G : TW.G2; if (G) fist(i, G); }
}
const fistOver = (arms, S, B) => (i, G) => { const c = pt(G), r = 0.090 * S.hand * S0; g.save(); g.clip(ell(c[0], c[1], r, r)); drawArm(arms[i], i, B, { from: 1.62 }); g.restore(); };
