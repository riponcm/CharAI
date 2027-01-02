// South Asian dress: a high bun with loose hair behind, a forehead mark, a cloth over one shoulder, a pleated dhoti, prayer beads.
Object.assign(HAIR, {
  sage: { back(k) { HAIR.wavy.back({ ...k, H: { ...k.H, shade: mixC(k.H.fill, k.H.shade, 0.42), line: k.H.shade } }); },
    front(k) { const q = k.q, S = k.sway * 0.35, x = VW * 20 - 20, P = [curve([HX(-1.04, 0.42), HX(-1.13, 0.02), HX(-1.09, -0.5), HX(-0.7, -1.0), HX(0, -1.16), HX(0.7, -0.98), HX(1.03, -0.46), HX(1.03, -0.12), q(72, 12, 1.05), q(62, 38, 1.05), q(38, 55, 1.05), q(8, 60, 1.05), q(-24, 57, 1.05), q(-50, 44, 1.05), q(-66, 18, 1.04), q(-76, -14, 1.04), HX(-0.84, 0.36)])];
      k.put(P); g.save(); clipTo(P); for (const l of [-62, -40, -18, 6, 28, 50]) stroke([q(l, l < -50 ? 26 : 50, 1.08), q(l * 0.72, 68, 1.12), [x + l * 0.35, -112]], 3.6, rgba(k.H.line, 0.5), 0.05); g.restore();
      const b = curve([[x - 34, -112], [x - 50 + S * 0.4, -142], [x - 38 + S, -176], [x + S, -190], [x + 38 + S, -176], [x + 50 + S * 0.4, -142], [x + 34, -112]]); k.put([b], { sh: 14 });
      g.save(); g.clip(b); for (const [a, c, d] of [[[-40, -136], [-6, -166], [40, -160]], [[-30, -120], [4, -146], [46, -138]], [[-26, -170], [2, -183], [28, -178]]]) stroke([a, c, d].map(([u, v]) => [x + u + S * 0.7, v]), 3.8, rgba(k.H.line, 0.55), 0.05); g.restore();
      const c = k.st.tie || '#7a3b22'; for (let i = -4; i <= 4; i++) { const u = i / 4, X0 = x + u * 41, Y0 = -114 + 9 * (1 - u * u); fxDot(INK, X0, Y0, 8.6); fxDot(c, X0, Y0, 6.2); fxDot('rgba(255,235,205,.75)', X0 + 1.8 * LX, Y0 - 2, 1.7); } } },
});
// three lines across the forehead (a tilak), with a round mark between the brows if asked for
function sagePaint(k, st) { const c = st.paint.color || '#c8352b'; for (const v of [35.5, 43, 50.5]) stroke(fxQ(k, [[-17, v], [-6, v + 0.8], [6, v + 0.8], [17, v]], 1.02), 6.4, c, 0.75); }

// d = what outfit() knows about the body
function sageWear(X, wear, d) {
  const { S, T, legs } = X, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, dot_, flow, trousers } = d, o = v => typeof v === 'string' ? { color: v } : v === true ? {} : v;
  const dr = o(wear.drape), bd = o(wear.beads), dh = wear.legs && wear.legs.type === 'dhoti' ? wear.legs : null, dc = dr && fabric(dr.color || '#e8722a'), hc = dh && fabric(dh.color || '#e8722a');
  const bead = (p, r) => { const c = bd.color || '#7a3b22'; dot_(p, r, c, 2.2); g.fillStyle = 'rgba(255,235,205,.7)'; g.fill(ell(p[0] + 1.6 * LX, p[1] - 1.8, 1.5, 1.5)); };
  const lim = 152 - 56 * VW, R = (u, a, pad = 0.02) => { const v = X.ring(u, (REAR ? 180 - Math.min(a, 96) : Math.min(a, lim)) * D, pad); return pt(v || T(u, 0, S.waist.w + S.waist.r)); };
  const out = {};
  // beads round a limb, seen from the front half
  out.limb = (i, a) => { if (!bd) return; const G0 = (u, r, n) => { const p = onArm(a, u), dv = nrm(armD(a, u)), side = nrm(cross(dv, VIEWD)), f = nrm(cross(side, dv)), rr = armR(u) + 0.004; for (let j = 0; j <= n; j++) { const t = lerp(-1.12, 1.12, j / n); bead(pt(add(add(add(p, side, rr * Math.sin(t)), f, rr * Math.cos(t)), dv, 0.012 * Math.cos(t))), r); } };
    if (Math.abs(dot(nrm(armD(a, 0.5)), VIEWD)) < 0.8 && bd.arms !== false && !(i && dr)) G0(0.52, 4.6, 8);
    if (Math.abs(dot(nrm(armD(a, 1.5)), VIEWD)) < 0.8 && bd.wrists !== false) { G0(1.74, 4.2, 6); G0(1.82, 4.2, 6); } };
  out.neck = () => { if (!bd || bd.neck === false) return; g.save(); clipTo(inflate(0.030)); for (const [low, w] of [[REAR ? 0.93 : 0.50, 0.105]]) for (let j = -11; j <= 11; j++) { const t = j / 11; if (VW < 0.5 && t < -0.28) continue; const p = pj(X.front(low + (1.0 - low) * Math.pow(Math.abs(t), 1.9), Math.sin(t * 1.45) * w * q * (1 + 0.5 * S.w) , 0.022)); if (p[2] > -0.03) bead(p, 5.4); } g.restore(); };
  // the shoulder cloth: over the far shoulder, across the chest, knotted at the near hip
  const cloth2 = () => {
    const w = S.rib.w, up = [pt(T(1.17, -0.01, -S.shW * 0.34)), pt(T(1.03, REAR ? -0.05 : 0.055, -S.shW * 0.30)), E(0.86, -S.shW * 0.10, 0.02), E(0.66, w * 0.55, 0.02), R(0.47, 58), R(0.38, 84), R(0.42, 112), R(0.55, 152)],
      lo = [R(0.24, 152), R(0.14, 112), R(0.12, 84), R(0.17, 54), E(0.30, -w * 0.15, 0.02), E(0.52, -w * 1.05, 0.02), pt(T(0.68, 0.02, -S.shW * 1.6)), pt(T(1.25, 0, -S.shW * 1.45))], zone = curve([...up.map((p, i) => i === 0 || i === 7 ? [...p, 1] : p), ...lo.map((p, i) => i === 0 || i === 7 ? [...p, 1] : p)]);
    g.save(); g.clip(zone); cloth(inflate(0.008), dc, { sh: 0.05, rw: 5 }); clipTo(inflate(0.008)); if (dr.pattern) pelt(inflate(0.008), dr.pattern, dr.trim);
    for (const v of [0.24, 0.46, 0.66, 0.84]) stroke([1, 2, 3, 4, 5].map(i => { const a = up[i], b = lo[7 - i - (i > 4 ? 0 : 0)] || lo[0]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; }), 3.8 * q, rgba(dc[2], 0.7), 0.05);
    stroke([1, 2, 3, 4].map(i => [lerp(up[i][0], lo[7 - i][0], 0.35), lerp(up[i][1], lo[7 - i][1], 0.35)]), 6 * q, rgba(dc[3], 0.55), 0.05); g.restore();
    g.save(); clipTo(inflate(0.010)); stroke(up, LW() * 1.05, INK, 0.7); stroke(lo.slice(0, 7), LW() * 1.05, INK, 0.7); g.restore();
    if (REAR) return; const k = R(0.25, 74, 0.03), z = px(0.034 * q); for (const [dx, L] of [[-0.028, 0.15], [0.022, 0.11]]) { const e = [k[0] + px(dx - flow * 0.08), k[1] + px(L * q)]; cloth([curve([[k[0] - z * 0.4, k[1], 1], [k[0] + z * 0.4, k[1], 1], [e[0] + z * 0.75, e[1], 1], [e[0] - z * 0.75, e[1] + 6 * q, 1]])], dc, { sh: 0.012 }); }
    cloth([ell(k[0], k[1], z * 0.95, z * 0.85, -0.2)], dc, { sh: 0.014 }); stroke([[k[0] - z * 0.4, k[1] - z * 0.3], [k[0], k[1]], [k[0] + z * 0.45, k[1] - z * 0.1]], 3 * q, rgba(dc[2], 0.8), 0.1); };
  out.shoulder = (i, a) => { if (!dr || i !== 1) return; const c = VW < 0.5 ? fabric(mulC(dc[0], 0.9)) : dc; const CS = clothShoulder(X, S, T, a, i, dc, 0.34, [0.058 * S.armT, 0.054 * S.armT]); if (dr.pattern) pelt(CS, dr.pattern, dr.trim); for (const u of [0.35, 0.75]) stroke([pt(T(1.08, 0.03, -S.shW * lerp(0.6, 0.95, u))), pt(add(at3(a.sh, a.el, 0.06), [0.03 * u, 0, 0])), pt(at3(a.sh, a.el, 0.14 * u + 0.10))], 3.2 * q, rgba(c[2], 0.7), 0.05); };
  // the dhoti: soft hanging folds, a rolled waist and the pleats that fall between the legs
  const pleats = () => { if (REAR) return; const c0 = T(0.10, S.rH * 0.95, 0), m = at3(onLeg(legs[0], 1.35), onLeg(legs[1], 1.35), 0.5), f = S.rH * 0.95 * (1 - 0.6 * VW), a = pt(X.front(0.06, 0, 0.02)), b = pt([lerp(m[0], c0[0], 0.35) + f * 0.55 - flow * 0.10, Math.max(m[1], 0.10), 0]), w0 = px(0.045 * q), w1 = px(0.074 * q), mid = [lerp(a[0], b[0], 0.5) + px(0.02), lerp(a[1], b[1], 0.5)];
    const PP = [curve([[a[0] - w0, a[1], 1], [a[0] + w0, a[1], 1], [mid[0] + w1 * 0.9, mid[1]], [b[0] + w1, b[1] - w1 * 0.5], [b[0] + w1 * 0.4, b[1] + w1 * 0.35], [b[0] - w1 * 0.4, b[1] + w1 * 0.30], [b[0] - w1, b[1] - w1 * 0.5], [mid[0] - w1 * 0.9, mid[1]]])]; cloth(PP, hc, { sh: 0.022 }); if (PELT[wear.legs.pattern]) pelt(PP, wear.legs.pattern, wear.legs.trim);
    for (const v of [-0.42, 0.02, 0.45]) stroke([[a[0] + w0 * v, a[1] + 4], [mid[0] + w1 * v * 0.95, mid[1]], [b[0] + w1 * v, b[1] - w1 * 0.1]], 3.4 * q, rgba(hc[2], 0.75), 0.05); };
  out.folds = i => { if (!dh) return; const l = legs[i], s = i ? -1 : 1, col = rgba((i && VW < 0.5 ? fabric(mulC(hc[0], 0.88)) : hc)[2], 0.62), A = trousers(i), v = (x, y) => [x * (1 - VW), y, -s * x * VW]; g.save(); clipTo(A);
    // each fold hangs from the outer side and curves down toward the pleats
    for (const [u, y0, y1, w] of [[0.30, 0.075, -0.06, 0.6], [0.62, 0.070, -0.055, 0.8], [0.92, 0.060, -0.045, 0.9], [1.20, 0.055, -0.030, 0.8], [1.46, 0.045, -0.020, 0.6]]) { const p = onLeg(l, u), r = S.rH * 0.95; stroke([pt(add(p, v(-r * 1.05, y0 * q))), pt(add(p, v(-r * 0.35, (y0 * 0.15 + y1 * 0.6) * q))), pt(add(p, v(r * w * 0.6, y1 * 0.7 * q)))], 3.8 * q, col, 0.04); }
    g.restore(); };
  // everything of the dhoti above its rolled waist is hidden: the body starts there
  // under a long shirt only the part below the shirt's hem shows
  const shirt = dh && wear.top && wear.top.length > 0.2 ? wear.top : null;
  out.body = draw => { if (!dh) return draw(); if (shirt) { draw(); g.save(); { const y = pt(at3(onLeg(legs[0], shirt.length), onLeg(legs[1], shirt.length), 0.5))[1] - 40 * q; g.clip({ d: `M-2000 ${F1(y)}H2000V2000H-2000Z` }); } outside(d.hull(0, 0.035 * (1 + (shirt.flare || 0)) * S.h, shirt.length, 0.012)); out.folds(0); if (VW >= 0.5) out.folds(1); pleats(); g.restore(); return; } const HP = [].concat(X.hips()); g.save(); X.torso().forEach(outside); form(HP, { fill: C.skin, lw: LW(), sh: 0 }); g.restore(); g.fillStyle = C.skin; for (const P of HP) g.fill(P); const W = ring(0.10, 0.03), n = W.length - 1, u0 = pt(T(0.10, 0, 0)), u1 = pt(T(0.80, 0, 0)), U = [u1[0] - u0[0], u1[1] - u0[1]], ul = Math.hypot(...U) || 1, m = W[0][0] < W[n][0] ? 1 : -1, sd = [-U[1] / ul * 50 * m, U[0] / ul * 50 * m]; g.save(); g.clip({ d: HUGE + d.poly([...W, [W[n][0] + sd[0], W[n][1] + sd[1]], [W[n][0] + sd[0] + U[0], W[n][1] + sd[1] + U[1]], [W[0][0] - sd[0] + U[0], W[0][1] - sd[1] + U[1]], [W[0][0] - sd[0], W[0][1] - sd[1]]]) }, 'evenodd'); if (VW < 0.5) pleats(); draw(); g.restore(); };
  out.waist = () => { if (!dh || shirt) return; out.folds(0); if (VW >= 0.5) { out.folds(1); pleats(); } const out2 = P => { const n = P.length - 1, m = P[0][0] < P[n][0] ? 1 : -1; return [[P[0][0] - 60 * m, P[0][1]], ...P, [P[n][0] + 60 * m, P[n][1]]]; }, hi = out2(ring(0.150, 0.012)), lo = out2(ring(0.062, 0.012)); g.save(); g.clip({ d: d.poly([...hi, ...lo.slice().reverse()]) }); const W = inflate(0.016); cloth(W, hc, { sh: 0.05, rw: 5 }); clipTo(W);
    stroke(hi.map((p, i) => [lerp(p[0], lo[i][0], 0.55), lerp(p[1], lo[i][1], 0.55)]), 4 * q, rgba(hc[2], 0.6), 0.9); g.restore(); g.save(); clipTo(inflate(0.020)); for (const P of [hi, lo]) stroke(P, LW() * 1.15, INK, 0.95); g.restore(); };
  out.over = () => { if (dr) cloth2(); out.neck(); };
  return out;
}
