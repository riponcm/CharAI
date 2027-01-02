// The human foot, in metres: heel, arch, ankle bone, tendons and five toes that bend. LOCKED style, see STYLE-LOCK.md.
// Needs from the page: Stride, D, pj, cam, sw, ln, ell, form, C, g, LW, arcm, add, sub, nrm, lerp
// ---------- the foot. Local axes: f toward the toes, u up, s toward the big toe side
function footFrame(l, i) {
  const q = l.foot, a = q.th * D, side = i ? 1 : -1, out = 5 * D * (i ? -1 : 1), c = Math.cos(a), n = Math.sin(a), co = Math.cos(out), so = Math.sin(out);      // toes point slightly outward
  const put = (f, u, s) => { const x = f * c + u * n, y = -f * n + u * c, z = s * side; return [q.x + x * co - z * so, q.y + y, q.z + x * so + z * co]; };
  const B = Stride.BALL, bend = (q.toe - q.th) * D, tc = Math.cos(a - q.toe * D);                                        // past the ball the toes bend on their own
  const toe = (f, u, s) => { const d = f - B, b = q.toe * D, f2 = B + d * Math.cos(b) - (u + Stride.ANK) * Math.sin(b) * 1, u2 = -Stride.ANK + (u + Stride.ANK) * Math.cos(b) + d * Math.sin(b); return put(f2, u2, s); };
  return { put, toe, a };
}
const TOES = [[0.112, 0.021, 0.192, 0.0150], [0.119, 0.002, 0.199, 0.0098], [0.114, -0.013, 0.190, 0.0092], [0.106, -0.026, 0.177, 0.0086], [0.096, -0.037, 0.160, 0.0080]];   // root f, s, tip f, radius
function foot(l, i, shade) {
  const F = footFrame(l, i), K = -Stride.ANK, R = (p, r) => [...p, r], s = cam.s, close = cam.s > 480;
  const sh = nrm(sub(l.knee, l.ank)), up = k => add(l.ank, sh, k);
  const core = [sw([R(up(0.10), 0.033), R(up(0.03), 0.0345), R(F.put(0.004, 0.0, 0), 0.0355), R(F.put(0.045, -0.024, 0.002), 0.0345), R(F.put(0.085, -0.043, 0.004), 0.0305), R(F.put(0.118, -0.056, 0.004), 0.022)], 22),
    sw([R(up(0.08), 0.026), R(F.put(-0.022, 0.012, 0), 0.028), R(F.put(-0.030, -0.030, 0), 0.0335), R(F.put(-0.022, K + 0.031, 0), 0.031)], 14),
    sw([R(F.put(-0.022, K + 0.031, -0.004), 0.031), R(F.put(0.03, K + 0.025, -0.014), 0.025), R(F.put(0.085, K + 0.020, -0.024), 0.020), R(F.put(0.108, K + 0.017, -0.030), 0.017)], 18),
    sw([R(F.put(0.02, K + 0.044, 0.008), 0.028), R(F.put(0.07, K + 0.034, 0.016), 0.023), R(F.put(0.115, K + 0.021, 0.024), 0.021)], 16),
    sw([R(F.put(0.115, K + 0.021, 0.024), 0.021), R(F.put(0.122, K + 0.020, 0.003), 0.020), R(F.put(0.108, K + 0.017, -0.030), 0.017)], 12)];
  const toes = TOES.map(([f, w, tip, r], j) => { const m = lerp(f, tip, 0.62), P = [F.put(f, K + 0.021, w), F.toe(m, K + r * 1.45, w * 1.05), F.toe(tip - r, K + r, w * 1.08)]; return { P, r, j, path: sw([R(P[0], r * 1.06), R(P[1], r * 0.98), R(P[2], r * 1.05)], 12), z: pj(P[2])[2] }; });
  return { F, core, toes, all: [...core, ...toes.map(t => t.path)], details(whole) {
    // toes: far ones first; each keeps its own thin outline, then the top of the foot covers their roots
    const line = 'rgba(112,48,52,.9)', w = LW(); g.save(); g.lineJoin = 'round';
    for (const t of toes.slice().sort((a, b) => a.z - b.z)) { g.strokeStyle = line; g.lineWidth = w * 0.85; g.stroke(t.path); g.fillStyle = C.skin; g.fill(t.path); }
    g.fillStyle = C.skin; g.fill(core[4]); g.fill(core[3]); g.fill(core[2]); g.fill(core[0]);
    g.globalCompositeOperation = 'multiply'; form(whole, { fill: 'rgba(255,255,255,0)', lw: 0, shade: i ? '#bf8a90' : '#cd9698', shade2: '#d8a8a4', sh: 0.032 * s }); g.globalCompositeOperation = 'source-over';
    form(whole, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: C.rim, rw: 2.8 * w / 2.7 });
    if (close) { const k = 'rgba(124,58,58,.8)';
      for (const t of toes) { const a = pj(t.P[1]), b = pj(t.P[2]), n = pj(add(t.P[2], [0, t.r * 0.62, 0])), an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.fillStyle = C.nail; g.fill(ell(n[0], n[1], t.r * 0.62 * s, t.r * 0.36 * s, an)); }
      // ankle bone, the tendon above the heel, the tendons that fan out to the toes, the arch
      const o = i ? 1 : -1, q = F.put(0.002, 0.004, 0.034 * o * -1 * (i ? -1 : 1)), v = i ? 0.034 : -0.034;
      { const m = F.put(-0.004, 0.006, v), z = F.a / D; g.fillStyle = 'rgba(255,214,170,.35)'; const c = pj(m); g.fill(ell(c[0] + 0.004 * s, c[1] - 0.004 * s, 0.010 * s, 0.012 * s, F.a)); arcm(m, 0.0135, z + 35, z + 165, 2.8, k); } ln([add(F.put(-0.022, 0.03, 0), sh, 0.06), F.put(-0.020, 0.022, v * 0.5), F.put(-0.024, -0.004, v * 0.6)], 2.6, 'rgba(124,58,58,.6)');
      for (const j of [0, 1, 2, 3]) { const [f, w2] = TOES[j]; ln([F.put(f - 0.004, K + 0.043, w2 * 0.95), F.put(f - 0.030, K + 0.056, w2 * 0.75), F.put(f - 0.052, K + 0.068, w2 * 0.5)], 1.8, 'rgba(124,58,58,.30)'); }
      if (i) ln([F.put(0.012, K + 0.020, 0.030), F.put(0.045, K + 0.031, 0.031), F.put(0.085, K + 0.020, 0.036)], 3, 'rgba(124,58,58,.55)');
    }
    g.restore(); } };
}
