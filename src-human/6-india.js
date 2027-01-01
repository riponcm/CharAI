// More South Asian dress: matted hair, face jewels, forehead marks, the sari's shoulder cloth, a long scarf (dupatta), bangles, a tea kettle.
Object.assign(HAIR, {
  // matted hair: ropes down the back, more of them swept up into a coiled knot with beads
  jata: { back(k) { HAIR.locs.back(k); },
    front(k) { const q = k.q, S = k.sway * 0.35, x = VW * 14 - 14, st = k.st, lw = { lw: k.h.lw * 0.85 };
      k.put([curve([HX(-1.04, 0.36), HX(-1.13, 0), HX(-1.09, -0.5), HX(-0.7, -1.0), HX(0, -1.16), HX(0.7, -0.98), HX(1.03, -0.46), HX(1.03, -0.10), q(72, 14, 1.05), q(60, 40, 1.05), q(34, 54, 1.05), q(4, 58, 1.05), q(-28, 55, 1.05), q(-52, 42, 1.05), q(-68, 16, 1.04), HX(-0.84, 0.30)])]);
      const ends = [[-70, 14], [-52, 40], [-32, 53], [-10, 58], [14, 58], [36, 53], [56, 41], [70, 16]];
      ends.map(([l, a], i) => [l, a, i]).sort((u, v) => Math.abs(v[0]) - Math.abs(u[0])).forEach(([l, a, i]) => { const p = q(l, a, 1.07), m = q(l * 0.80, Math.max(a + 14, 66), 1.17); rope(k, [p, m, [x + l * 0.30, -118]], 13, 11, i & 1 ? k.H.shade : k.H.fill, lw); });
      const coil = (y, w, h, d) => { const P = ell(x + S * d, y, w, h); k.put([P], { sh: 12, ...lw }); g.save(); g.clip(P); for (let i = -3; i <= 3; i++) stroke([[x + S * d + i * w * 0.34 - 9, y - h], [x + S * d + i * w * 0.34 + 3, y], [x + S * d + i * w * 0.34 + 13, y + h]], 4, rgba(k.H.line, 0.6), 0.1); g.restore(); };
      coil(-132, 60, 25, 0.3); coil(-166, 48, 23, 0.7); coil(-195, 33, 19, 1.1);
      const c = st.tie || '#7a3b22'; for (let i = -5; i <= 5; i++) { const u = i / 5, X0 = x + u * 56, Y0 = -116 + 9 * (1 - u * u); fxDot(INK, X0, Y0, 8.8); fxDot(c, X0, Y0, 6.4); fxDot('rgba(255,235,205,.75)', X0 + 1.8 * LX, Y0 - 2, 1.7); } } },
});
// on the forehead and nose: a bindi, a jewel hung in the parting, a nose ring
function indiaFace(k, h, st) {
  const z = Math.max(0.6, Math.cos(h.yaw * D));
  if (st.bindi) { const [x, y] = fxAt(k, 0, 31, 1.05); fxDot(typeof st.bindi === 'string' ? st.bindi : '#c8242f', x, y, 7.6 * z, 7.8); fxDot('rgba(255,255,255,.55)', x + 2 * LX, y - 2.4, 1.8); }
  if (st.tikka) { const c = typeof st.tikka === 'string' ? st.tikka : '#e0405a', P = [84, 70, 56, 47].map(a => fxAt(k, 0, a, 1.15)), [x, y] = fxAt(k, 0, 42, 1.13); stroke(P, 9, INK, 0.95); stroke(P, 5, '#f2c14e', 0.95); fxShape(k, [[x, y - 17, 1], [x + 14 * z, y - 2], [x, y + 17], [x - 14 * z, y - 2]], '#f2c14e', 0.7); fxDot(c, x, y, 7 * z, 7.4); fxDot('#ffffff', x + 2.4 * LX, y - 3, 2.2); }
  if (st.nosering) { const [x, y] = fxAt(k, 8.5, -18, 1.10); g.lineWidth = 7; g.strokeStyle = INK; const e = ell(x, y + 5, 7.5, 8.5); g.stroke(e); g.lineWidth = 3.6; g.strokeStyle = typeof st.nosering === 'string' ? st.nosering : '#ffcf5a'; g.stroke(e); }
}
// forehead marks: three lines (tilak) with an optional dot, or a tall U with a line in it (naam)
function indiaMark(k, st) {
  const p = st.paint, c = p.color || '#c8352b';
  if (p.type === 'naam') { stroke(fxQ(k, [[-9, 58], [-8.5, 36], [-4, 26], [0, 24], [4, 26], [8.5, 36], [9, 58]], 1.02), 6.6, c, 0.85); stroke(fxQ(k, [[0, 57], [0, 45], [0, 33]], 1.02), 6, p.dot || '#c8242f', 0.7); return; }
  sagePaint(k, st); if (p.dot) { const [x, y] = fxAt(k, 0, 43, 1.02); fxDot(p.dot, x, y, 8.6 * Math.max(0.6, Math.cos(k.h.yaw * D)), 9.4); }
}
function indiaWear(X, wear, d) {
  const { S, T, legs, arms, flow } = X, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, len2, bodyLen } = d, o = v => typeof v === 'string' ? { color: v } : v === true ? {} : v, out = {};
  const sa = o(wear.sari), du = o(wear.dupatta), ba = o(wear.bangles), sc = sa && fabric(sa.color || '#c8324a'), st = sa && fabric(sa.trim || '#f2b63c'), dc = du && fabric(du.color || '#f2b63c'), dt = du && fabric(du.trim || mixC(dc[0], '#fff2dc', 0.6));
  const lim = 152 - 56 * VW, R = (u, a, pad = 0.02) => pt(X.ring(u, (REAR ? 180 - Math.min(a, 96) : Math.min(a, lim)) * D, pad) || T(u, 0, S.waist.w + S.waist.r)), w = S.rib.w;
  // cloth over a shoulder that hangs down behind: m = 1 near side, -1 far side
  const tail = (m, c, t, long, z0, z1) => { const b = T(1.04, -0.02, 0), H = S.sh * 0.84 * long, row = (k, z) => pt([b[0] - S.rib.r * (0.35 + 0.8 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2)) - 0.05 * S.h * k - flow * 0.55 * Math.pow(k, 1.6) + 0.014 * Math.cos(z * 9 + k * 3) * k, Math.max(0.04, b[1] - H * k + 0.10 * Math.abs(flow) * k * k), m * S.shW * lerp(z0, z1, z) * lerp(0.9, 1.12, k)]), K = [0, 0.25, 0.5, 0.75, 1];
    const P = curve([...K.map((k, i) => [...row(k, 1), i % 4 ? 0 : 1]), row(1.012, 0.5), ...K.slice().reverse().map((k, i) => [...row(k, 0), i % 4 ? 0 : 1])]); cloth([P], c, { sh: 0.03 }); g.save(); g.clip(P); for (const z of [0.3, 0.65]) stroke([0.1, 0.4, 0.7, 0.9].map(k => row(k, z)), 3.4 * q, rgba(c[2], 0.65), 0.2); for (const [k, v] of [[0.95, 15], [0.875, 5]]) stroke([row(k, -0.1), row(k + 0.008, 0.5), row(k, 1.1)], v * q, t[0], 1); stroke([row(0.915, -0.1), row(0.922, 0.5), row(0.915, 1.1)], 2.4 * q, rgba(t[2], 0.8), 1); g.restore(); };
  // a zone of cloth lying on the trunk: up and lo are its edges, both left to right along the cloth
  const lay = (up, lo, c, t, folds, pad = 0.008) => { const n = up.length - 1, cor = (P, i) => i === 0 || i === P.length - 1 ? [...P[i], 1] : P[i], zone = curve([...up.map((_, i) => cor(up, i)), ...lo.map((_, i) => cor(lo, i)).reverse()]); g.save(); g.clip(zone); const B = inflate(pad); cloth(B, c, { sh: 0.05, rw: 5 }); clipTo(B);
    for (const v of folds) stroke(up.map((p, i) => [lerp(p[0], lo[i][0], v), lerp(p[1], lo[i][1], v)]), 3.4 * q, rgba(c[2], 0.65), 0.05); for (const e of [up, lo]) stroke(e, 26 * q, t[0], 0.9); for (const [a, b] of [[up, lo], [lo, up]]) stroke(a.map((p, i) => { const l = Math.hypot(b[i][0] - p[0], b[i][1] - p[1]) || 1, v = Math.min(0.4, 17 * q / l); return [lerp(p[0], b[i][0], v), lerp(p[1], b[i][1], v)]; }), 3 * q, rgba(t[2], 0.9), 0.4); g.restore();
    g.save(); clipTo(inflate(pad + 0.002)); stroke(up, LW() * 1.05, INK, 0.8); stroke(lo, LW() * 1.05, INK, 0.8); g.restore(); };
  const sari = () => { const f = S.shW, up = [pt(T(1.20, -0.01, -f * 0.36)), pt(T(1.04, REAR ? -0.05 : 0.05, -f * 0.30)), E(0.90, -f * 0.02, 0.02), E(0.76, w * 0.60, 0.02), R(0.62, 58), R(0.55, 84), R(0.53, 112), R(0.55, 152)], lo = [pt(T(1.25, 0, -f * 1.45)), pt(T(0.78, 0.02, -f * 1.5)), E(0.50, -w * 1.15, 0.02), E(0.24, -w * 0.45, 0.02), R(0.10, 48), R(0.06, 84), R(0.06, 112), R(0.08, 152)]; lay(up, lo, sc, st, [0.22, 0.40, 0.58, 0.76]); };
  const scarf2 = () => { const f = S.shW, z = [1, 0.96, 0.5, 0, -0.5, -0.96, -1], hi = [1.24, 1.03, 0.84, 0.74, 0.84, 1.03, 1.24], lw = [1.24, 0.92, 0.66, 0.54, 0.66, 0.92, 1.24], up = z.map((m, i) => i % 6 === 0 ? pt(T(hi[i], -0.02, m * f * 0.52)) : i === 1 || i === 5 ? pt(T(hi[i], 0.05, m * f * 0.52)) : E(hi[i], m * f * 0.62, 0.02)), lo = z.map((m, i) => i % 6 === 0 ? pt(T(lw[i], -0.02, m * f * 1.35)) : i === 1 || i === 5 ? E(lw[i], m * f * 0.98, 0.02) : E(lw[i], m * f * 1.05, 0.02)); lay(up, lo, dc, dt, [0.35, 0.65], 0.012); };
  out.back = () => { if (sa) tail(-1, sc, st, 0.62, 0.30, 1.42); if (du) for (const m of [-1, 1]) tail(m, dc, dt, 0.60, 0.42, 1.25); };
  // where the sari goes over the far shoulder it covers the top of the sleeve
  out.shoulder = (i, a) => { if (!sa || i !== 1) return; const c = VW < 0.5 ? fabric(mulC(sc[0], 0.9)) : sc, far = VW < 0.5 ? fabric(mulC(st[0], 0.9)) : st, P = clothShoulder(X, S, T, a, i, sc, 0.40, [0.066 * S.armT, 0.066 * S.armT]), dv = sub(a.el, a.sh), n = nrm(cross(dv, VIEWD)), rim = u => { const e = at3(a.sh, a.el, u); return [pt(add(e, n, 0.1 * S.armT)), pt(add(add(e, VIEWD, 0.06), nrm(dv), 0.016)), pt(add(e, n, -0.1 * S.armT))]; };
    g.save(); clipTo(P); stroke(rim(0.375), 16 * q, far[0], 0.9); stroke(rim(0.315), 2.6 * q, rgba(far[2], 0.9), 0.9); g.restore(); stroke([pt(T(1.07, 0.03, -S.shW * 0.74)), pt(add(at3(a.sh, a.el, 0.05), [0.02, 0, 0])), pt(at3(a.sh, a.el, 0.20))], 3.2 * q, rgba(c[2], 0.7), 0.05); };
  out.wrist = (i, a) => { if (!ba || Math.abs(dot(nrm(armD(a, 1.5)), VIEWD)) > 0.52) return; const C1 = fabric(ba.color || '#f2b63c'), C2 = fabric(ba.trim || '#c8242f'); [1.86, 1.79, 1.72, 1.65].forEach((u, j) => band(onArm(a, u), armD(a, 1.5), 0.0058 * q, armR(u) + 0.007, j & 1 ? C2 : C1, { sh: 0.005, rw: 2 })); };
  // the pleats of a sari, tucked in at the waist
  out.pleats = () => { if (REAR || !sa || !wear.legs || wear.legs.type !== 'skirt' || wear.legs.seat) return; const e = Math.min(len2, 1.9) - 0.13, m = at3(onLeg(legs[0], e), onLeg(legs[1], e), 0.5), a = pt(X.front(0.04, 0.01, 0.01)), f = S.rH * 0.95 * (1 - 0.75 * VW), b = pt([m[0] + f - flow * 0.12, m[1], 0]); g.save(); clipTo([d.hull(0, 0.05 * (1 + (wear.legs.wide || 0)) * S.h, Math.min(len2, 1.9) - (wear.legs.hem ? 0.13 : 0))]); for (const v of [-1.5, -0.5, 0.5, 1.5]) stroke([[a[0] + v * 7 * q, a[1] + 8], [lerp(a[0], b[0], 0.5) + v * 15 * q, lerp(a[1], b[1], 0.5)], [b[0] + v * 24 * q, b[1]]], 3.6 * q, rgba(sc[2], 0.75), 0.05); g.restore(); };
  out.over = () => { if (sa) { out.pleats(); sari(); } if (du && !REAR) scarf2(); };
  if (du && !REAR) X.ontop = scarf2;
  return out;
}
