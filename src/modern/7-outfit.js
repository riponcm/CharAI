// Costume clothes: armour, robes, suits, emblems, collars, shoes.
// Everything here runs only when its field is present. outfit() wraps the hooks of garments() (7-body.js) so each piece is drawn at the right depth.
Object.assign(SHOES, { cowboy: { high: 0.15, wide: 1.04 }, tall: { high: 0.14, wide: 1.1, up: 0.76, over: 1 }, curl: { high: 0.03 }, plated: { high: 0.14, wide: 1.14, up: 0.45, over: 1, color: '#9aa6bd' }, wrap: { high: 0.14, wide: 1.02, up: 0.55, over: 1, color: '#3a3550' } });
const BOOTY = s => !!s && (s.style === 'boot' || !!(SHOES[s.style] || {}).over);   // worn over the trouser leg
const bootHigh = (s, S) => { const st = SHOES[s.style] || {}; return s.high === undefined && st.up ? S.shin * st.up / S.foot : s.high || st.high || 0.14; };
let SHOELEG = 1;
// the parts of the new shoe styles that join the outline of the shoe (inside shoe(), in foot space)
function shoeShape(st, U, P, l, up, h, k) {
  const n = -Stride.ANK, W = st.wide || 1;
  if (st.up) { const d = sub(l.knee, l.ank), L = len(d), t = clamp(h / L), r = v => (lerp(0.040, 0.058, clamp(v * 2)) * SHOELEG + 0.006) / k; U.push(sw([R4(l.ank, 0.046 * W), R4(at3(l.ank, l.knee, t * 0.5), r(t * 0.5)), R4(at3(l.ank, l.knee, t), r(t))], 12)); }
  if (st.style === 'cowboy') U.push(sw([R4(P.toe(0.14, n + 0.040, 0), 0.036), R4(P.toe(0.198, n + 0.022, 0.002), 0.021), R4(P.toe(0.248, n + 0.036, 0.003), 0.004)], 10), cyl(add(l.ank, up, h - 0.01), add(l.ank, up, h + 0.035), 0.052, 0.062));
  if (st.style === 'curl') U.push(sw([R4(P.toe(0.13, n + 0.036, 0), 0.036), R4(P.toe(0.20, n + 0.030, 0.002), 0.026), R4(P.toe(0.238, n + 0.070, 0.002), 0.016), R4(P.toe(0.222, n + 0.112, 0.002), 0.010), R4(P.toe(0.192, n + 0.108, 0.002), 0.006)], 24));
}
function shoeDetail(st, U, P, l, up, h, c, w, k) {
  const n = -Stride.ANK, W = st.wide || 1, L = len(sub(l.knee, l.ank)), at = t => at3(l.ank, l.knee, clamp(t / L)), rr = t => (lerp(0.040, 0.058, clamp(t / L * 2)) * SHOELEG + 0.006) / k;
  const across = (t, r, col, wd, tilt = 0) => { const p = at(t), side = nrm(cross(up, VIEWD)), front = nrm(cross(side, up)), o = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - 0.5) * Math.PI; o.push(add(add(add(p, side, Math.sin(a) * r), front, Math.cos(a) * r * 0.45 * (dot(front, VIEWD) < 0 ? -1 : 1)), up, tilt * Math.sin(a))); } ln(o, wd, col, 0.6); };
  if (st.style === 'cowboy') { flatHeel(P, fabric(mulC(c[0], 0.45))); const st2 = w.stitch || mixC(c[0], '#ffe2ab', 0.7); if (REAR) return; g.save(); clipTo(U); ln([add(l.ank, up, h + 0.025), add(l.ank, up, h * 0.45), P.put(0.035, 0.005, 0), add(l.ank, up, h * 0.6)], 2.4, st2, 0.5); ln([P.put(0.055, n + 0.085, -0.02), P.toe(0.12, n + 0.06, 0), P.put(0.055, n + 0.03, 0.02)], 2.4, st2, 0.5); g.restore(); }
  if (st.style === 'curl' && !REAR) { const p = pj(P.toe(0.188, n + 0.106, 0.002)), r = 0.016 * cam.s; cloth([ell(p[0], p[1], r, r)], fabric(w.bell || '#f2c14e'), { sh: 0.006, rw: 2 }); }
  if (st.style === 'plated') { g.save(); clipTo(U); for (const t of [h * 0.28, h * 0.62, h * 0.9]) across(t, rr(t) * 1.2, INK, 2.4, -0.008); if (!REAR) for (const f of [0.055, 0.105]) ln([P.put(f, n + 0.11, -0.035), P.put(f + 0.014, n + 0.085, 0), P.put(f + 0.004, n + 0.02, 0.04)], 2.4, INK, 0.5); g.restore(); if (REAR) return; const p = pj(add(at(h), up, 0.006)), r = 0.030 * cam.s; cloth([ell(p[0], p[1], r, r * 0.9)], c, { sh: 0.008, rw: 2.4 }); }
  if (st.style === 'wrap') { const lite = mixC(c[0], '#f4ead8', 0.4); g.save(); clipTo(U); for (let t = 0.02, i = 0; t < h; t += 0.052, i++) across(t, rr(t) * 1.25, lite, 3.4, i & 1 ? 0.022 : -0.022); if (!REAR) ln([P.put(0.03, n + 0.10, -0.03), P.put(0.075, n + 0.06, 0.02), P.put(0.06, n + 0.01, 0.045)], 3.4, lite, 0.6); g.restore(); across(h, rr(h) * 1.02, INK, 3); }
}
function flatHeel(P, c) { const o = [], n = -Stride.ANK; for (const [f, u] of [[-0.012, 0.038], [-0.016, -0.004]]) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; o.push(pt(P.put(f + 0.030 * Math.cos(a), n + u, 0.034 * Math.sin(a)))); } cloth([hullOf(o)], c, { sh: 0.008, rw: 2 }); }

// ---------- little flat shapes (x right, y down, about -1..1; a third value 1 is a sharp corner)
const spikes = (n, a, b, t = 0) => Array.from({ length: n * 2 }, (_, i) => { const r = i & 1 ? b : a, q = (i / (n * 2)) * Math.PI * 2 + t - Math.PI / 2; return [r * Math.cos(q), r * Math.sin(q), 1]; });
const round = (x, y, a, b = a) => Array.from({ length: 8 }, (_, i) => [x + a * Math.cos(i * Math.PI / 4), y + b * Math.sin(i * Math.PI / 4)]);
const SHIELD = [[-0.85, -0.85, 1], [0, -0.98], [0.85, -0.85, 1], [0.76, 0.2], [0, 1.02, 1], [-0.76, 0.2]];
const EMBLEMS = {   // each: the shapes, then holes (drawn in the colour behind)
  star: [[spikes(5, 1.08, 0.47)]], bolt: [[[[0.22, -1.1, 1], [-0.62, 0.16, 1], [-0.08, 0.14, 1], [-0.3, 1.1, 1], [0.66, -0.22, 1], [0.1, -0.2, 1], [0.56, -1.1, 1]]]],
  heart: [[[[0, -0.45, 1], [0.5, -0.9], [1, -0.42], [0.66, 0.3], [0, 0.95, 1], [-0.66, 0.3], [-1, -0.42], [-0.5, -0.9]]]],
  moon: [[[[0.42, -0.98, 1], [-0.5, -0.82], [-0.98, 0], [-0.5, 0.82], [0.42, 0.98, 1], [-0.04, 0.5], [-0.22, 0], [-0.04, -0.5]]]],
  sun: [[spikes(8, 1.12, 0.68), round(0, 0, 0.6)]], flame: [[[[0.05, -1.15, 1], [0.3, -0.5], [0.8, 0.12], [0.62, 0.74], [0, 1], [-0.62, 0.74], [-0.8, 0.05], [-0.55, -0.55, 1], [-0.26, -0.1, 1], [-0.3, -0.55]]]],
  paw: [[round(0, 0.42, 0.62, 0.52), round(-0.82, -0.14, 0.24, 0.32), round(-0.31, -0.62, 0.25, 0.34), round(0.31, -0.62, 0.25, 0.34), round(0.82, -0.14, 0.24, 0.32)]],
  gear: [[Array.from({ length: 32 }, (_, i) => { const r = (i >> 1) & 1 ? 0.76 : 1.08, q = (i - 0.5) / 32 * Math.PI * 2; return [r * Math.cos(q), r * Math.sin(q), 1]; })], [round(0, 0, 0.32)]],
  cross: [[[[-0.34, -1, 1], [0.34, -1, 1], [0.34, -0.34, 1], [1, -0.34, 1], [1, 0.34, 1], [0.34, 0.34, 1], [0.34, 1, 1], [-0.34, 1, 1], [-0.34, 0.34, 1], [-1, 0.34, 1], [-1, -0.34, 1], [-0.34, -0.34, 1]]]],
  shield: [[SHIELD]], diamond: [[[[0, -1.1, 1], [0.82, 0, 1], [0, 1.1, 1], [-0.82, 0, 1]]]],
  skull: [[round(0, -0.22, 0.88, 0.78), [[-0.5, 0.25, 1], [0.5, 0.25, 1], [0.42, 0.95], [-0.42, 0.95]]], [round(-0.36, -0.18, 0.24, 0.27), round(0.36, -0.18, 0.24, 0.27), [[0, 0.14, 1], [0.13, 0.4, 1], [-0.13, 0.4, 1]]]],
  ankh: [[round(0, -0.56, 0.5, 0.6), [[-0.85, -0.02, 1], [0.85, -0.02, 1], [0.85, 0.34, 1], [-0.85, 0.34, 1]], [[-0.2, -0.05, 1], [0.2, -0.05, 1], [0.24, 1.15, 1], [-0.24, 1.15, 1]]], [round(0, -0.56, 0.2, 0.3)]],
};
const flat = (pts, x, y, rx, ry = rx) => curve(pts.map(p => [x + p[0] * rx, y + p[1] * ry, p[2] || 0]));
function symbol(type, x, y, rx, ry, col, behind) {
  const [on, holes] = EMBLEMS[type] || EMBLEMS.star, c = fabric(col);
  cloth(on.map(s => flat(s, x, y, rx, ry)), c, { sh: 0.006, rw: 2.4 });
  if (holes) for (const s of holes) { g.fillStyle = behind; g.fill(flat(s, x, y, rx, ry)); }
}

// a strip of teeth hanging from the lower edge of a hull (torn hems)
function raggedTeeth(path, deep, flow) { const px = v => v * cam.s; const v = path.d.match(/-?[\d.]+/g).map(Number), P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]);
    let a = 0, b = 0; P.forEach((p, i) => { if (p[0] < P[a][0]) a = i; if (p[0] > P[b][0]) b = i; });
    const walk = d => { const o = [P[a]]; for (let i = a; i !== b;) { i = (i + d + P.length) % P.length; o.push(P[i]); } return o; }, A = walk(1), B = walk(-1), mean = o => o.reduce((s, p) => s + p[1], 0) / o.length, low = mean(A) > mean(B) ? A : B;
    const yAt = x => { for (let i = 1; i < low.length; i++) if (low[i][0] >= x) { const p = low[i - 1], n = low[i]; return lerp(p[1], n[1], clamp((x - p[0]) / (n[0] - p[0] || 1))); } return low[low.length - 1][1]; };
    const x0 = low[0][0], x1 = low[low.length - 1][0], n = Math.max(5, Math.round((x1 - x0) / px(0.055))), Q = new Path2D(), pts = [];
    for (let i = 0; i <= n; i++) { const x = lerp(x0 + 5, x1 - 5, i / n); pts.push([x, yAt(x) - 6]); if (i < n) { const m = x + (x1 - x0 - 10) / n * (0.35 + 0.3 * ((i * 7) % 3) / 2); pts.push([m - flow * 20, Math.min(3, yAt(m) + px(deep) * (0.55 + 0.45 * ((i * 5 + 2) % 4) / 3))]); } }
    pts.push([x1 - 5, yAt(x1 - 5) - 26], [x0 + 5, yAt(x0 + 5) - 26]); pts.forEach((p, i) => { box(Q, p[0], p[1]); i ? Q.lineTo(p[0], p[1]) : Q.moveTo(p[0], p[1]); }); Q.closePath(); return Q; }

const ARMOUR = { plate: ['#aab6cc', '#e8b64a'], lamellar: ['#a8323c', '#e8b64a'], leather: ['#8a5634', '#d9b36a'], scifi: ['#e4eaf4', '#38d0e0'], gold: ['#eab540', '#b8332f'] };
const PARTS = ['chest', 'shoulders', 'bracers', 'belt', 'tassets', 'greaves'];

// ---------- the clothes with their extra pieces
function outfit(X, wear) {
  SHOELEG = X.S.legT;
  const kim = wear.kimono && (typeof wear.kimono === 'string' ? { color: wear.kimono } : wear.kimono);
  const worn = kim ? Object.assign({}, wear, { top: { color: kim.color || '#5a4a9a', sleeves: 1.72, bell: 1.6, length: kim.length === undefined ? 1.5 : kim.length, flare: 0.2, loose: 0.3, collar: 'none' } }) : wear;
  const G = garments(X, worn);
  if (!['armor', 'suit', 'robe', 'sash', 'bandolier', 'toga', 'kimono', 'ruff', 'highcollar', 'furcollar', 'pendant', 'medal', 'badge', 'stethoscope', 'lanyard', 'bones', 'wraps', 'patches', 'fur', 'drape', 'beads', 'sari', 'dupatta', 'bangles', ...DV_WEAR, ...AM_WEAR].some(k => wear[k]) && !(wear.legs && wear.legs.type === 'dhoti') && !(wear.top && (wear.top.emblem || wear.top.bell))) return G;
  const { S, T, legs, arms, flow } = X, q = Math.pow(S.h, 0.8), top = worn.top, lg = wear.legs;
  const obj = (v, d) => v && (typeof v === 'string' ? { color: v } : v === true ? d || {} : v);
  const am = obj(wear.armor), st = am && (am.style || 'plate'), has = p => !!am && (am.parts || PARTS).includes(p), ac = am && fabric(am.color || ARMOUR[st][0]), at_ = am && fabric(am.trim || ARMOUR[st][1]);
  const su = obj(wear.suit), sc = su && fabric(su.color || (top && top.color) || '#eef0f6'), stc = su && fabric(su.trim || '#e8623f');
  const ro = obj(wear.robe), rc = ro && fabric(ro.color || '#4a3a7a'), rt = ro && ro.trim && fabric(ro.trim), rl = ro ? (ro.length === undefined ? 1.65 : ro.length) : 0, open = ro && ro.open !== false && !REAR;
  const toga = obj(wear.toga, { color: '#f4f0e6' });
  const Gs = ro ? garments(X, { top: { color: ro.color || '#4a3a7a', sleeves: 1.76, bell: ro.bell === undefined ? (rl > 1.2 ? 1 : 0) : ro.bell, cuff: ro.trim || false, loose: 0.7, collar: 'none' } }) : G;
  const slv = Gs.sleeve, hemAt = Math.max(top && top.length > 0.5 ? top.length : 0, rl, toga ? 1.45 : 0, lg && lg.type === 'skirt' ? lg.length || 1.85 : 0);
  // radii of a limb as dressed (u as for sleeves and trousers: 0..2)
  const trou = lg && lg.type !== 'skirt' ? (lg.length === undefined ? 1.85 : lg.length) : 0, wd = lg && lg.wide || 0, rk = 0.054 * S.legT + 0.014 + wd * 0.03, rm = lg && lg.type === 'dhoti' ? 0.036 * S.legT + 0.016 : 0.036 * S.legT + 0.024 + wd * 0.045;
  const legR = u => u <= trou ? (u <= 1 ? lerp(S.rH * 0.9, rk, u) : lerp(rk, rm, clamp((u - 1) / 0.9))) : (u <= 1 ? lerp(0.082, 0.054, u) : u < 1.4 ? 0.050 : lerp(0.050, 0.033, clamp((u - 1.4) / 0.6))) * S.legT;
  const onLeg = (l, u) => u <= 1 ? at3(l.hip, l.knee, u) : at3(l.knee, l.ank, u - 1), legD = (l, u) => u <= 1 ? sub(l.knee, l.hip) : sub(l.ank, l.knee);
  const sleeveR = () => [0.063 * S.armT, 0.062 * S.armT, 0.051 * S.armT, 0.0245 * S.armT + 0.018];
  const armR = u => { const r = sleeveR(); return u <= slv ? (u <= 1 ? lerp(r[0], r[1], u) : lerp(r[2], r[3], clamp((u - 1) / 0.8))) : (u <= 1 ? lerp(0.050, 0.037, u) : lerp(0.040, 0.0245, clamp(u - 1))) * S.armT; };
  const onArm = (a, u) => u <= 1 ? at3(a.sh, a.el, u) : at3(a.el, a.wr, u - 1), armD = (a, u) => u <= 1 ? sub(a.el, a.sh) : sub(a.wr, a.el);
  // ---- drawing on the body
  const E = (u, z, pad) => pt(X.front(u, z, pad === undefined ? PAD : pad)), PAD = 0.010 + (ro ? 0.016 : 0) + (has('chest') ? 0.020 : 0);
  if (ro) X.trunk = () => inflate(0.014); else if (has('chest')) X.hole = true;
  const zc = k => REAR ? 0 : lerp(S.rib.w * k, 0, VW), px = v => v * cam.s;
  const inflate = e => { const l = (top && top.loose || 0) * 0.03 + e, at = (u, z, r, f) => [R4(T(u, f, z), r + l), R4(T(u, f, -z), r + l)], rib = at(0.64, S.rib.w, S.rib.r, S.rib.f), mid = at(lerp(0.32, 0.50, S.belly), S.waist.w, S.waist.r, S.waist.f), bel = S.belly > 0.05 ? at(lerp(0.26, 0.37, S.belly), S.waist.w * 0.9, S.waist.r * (1 + 0.16 * S.belly), S.waist.f + 0.05 * S.belly) : mid, P = [wrap([...at(0.93, S.shW - S.rS * 0.95, S.rS, 0), ...rib]), wrap([...rib, ...bel]), wrap([...bel, ...mid])]; if (S.belly < 0.3) P.push(wrap([...mid, ...at(-0.01, S.hipW * 0.82, S.rH * 0.96, -0.01)])); if (S.bust) P.push(wrap([...at(0.70, S.rib.w * 0.95, S.rib.r * 0.72, S.rib.f + S.rib.r * 0.34 * S.bust + 0.01), ...rib])); return P; };
  const ring = (u, pad, a0 = -62, a1 = 152, n = 9) => { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n) - VA, p = X.ring(u, a * D, pad); if (p) o.push(pt(p)); } return o; };
  const strap = (P, w, col, taper = 0.93) => { if (P.length < 2) return; stroke(P, (w + 7) * q, INK, taper); stroke(P, w * q, col, taper); };
  const dot_ = (p, r, col, edge = 2.6) => { g.fillStyle = INK; g.fill(ell(p[0], p[1], (r + edge) * q, (r + edge) * q)); g.fillStyle = col; g.fill(ell(p[0], p[1], r * q, r * q)); };
  const clipBody = (e, fn) => { g.save(); clipTo(inflate(e)); fn(); g.restore(); };   // nothing strapped round the trunk sticks out past it
  // shaggy fur round a limb or the neck: pointed locks that lie along the direction d
  const tuft = (p, d, r, c, long = 1) => { const m = pj(p), e = pj(add(p, nrm(d), 0.1)), L = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1, x = (e[0] - m[0]) / L, y = (e[1] - m[1]) / L, W = px(r) * 1.12, H = px(r) * long, o = [];
    const at2 = (u, v, sharp) => o.push([m[0] + x * u - y * v, m[1] + y * u + x * v, sharp]);
    for (const [v, u, s] of [[-1, -0.55, 0], [-0.5, -1.0, 1], [-0.15, -0.6, 0], [0.3, -1.05, 1], [0.65, -0.62, 0], [1.12, -0.7, 1], [1.02, 0.1, 0], [1.2, 0.95, 1], [0.62, 0.45, 1], [0.36, 1.35, 1], [0.02, 0.55, 1], [-0.34, 1.3, 1], [-0.66, 0.5, 1], [-1.18, 0.9, 1], [-1.04, 0.05, 0]]) at2(u * H, v * W, s);
    cloth([curve(o)], c, { sh: 0.012, rw: 3 }); };
  const fur = wear.fur && fabric(wear.fur), wraps = wear.wraps && fabric(wear.wraps), bone = wear.bones && (wear.bones === true ? '#f4f0e4' : wear.bones), patch = wear.patches && fabric(wear.patches);
  const bandage = (P, w) => { stroke(P, w + 5 * q, INK, 0.9); stroke(P, w, wraps[0], 0.9); };
  // short strips wound round a limb from u0 to u1
  const wind = (on, dirOf, rad, u0, u1, seed) => { for (let u = u0, i = seed; u < u1; u += 0.19, i++) { const p = on(u), d = nrm(dirOf(u)), n = nrm(cross(d, VIEWD)), r = rad(u) + 0.001, t = (i % 3 ? 0.35 : -0.55) * r; bandage([pt(add(add(p, n, r), d, t)), pt(add(add(p, VIEWD, r), d, 0.008)), pt(add(add(p, n, -r), d, -t))], (i & 1 ? 12 : 15) * q); } };
  const boneLine = (a, b) => { const p = pt(a), z = pt(b); stroke([p, z], 17 * q, INK, 0.95); for (const m of [p, z]) dot_(m, 9, bone, 3); stroke([p, z], 10 * q, bone, 0.95); };
  const patchAt = (m, r, a) => { const sq = [[-1, -0.8], [0.9, -1], [1, 0.8], [-0.85, 1]].map(([x, y]) => [m[0] + (x * Math.cos(a) - y * Math.sin(a)) * r, m[1] + (x * Math.sin(a) + y * Math.cos(a)) * r, 1]); cloth([curve(sq)], patch, { sh: 0.006, rw: 2 }); for (let i = 0; i < 4; i++) { const p = sq[i], n = sq[(i + 1) % 4]; for (const u of [0.3, 0.7]) { const x = lerp(p[0], n[0], u), y = lerp(p[1], n[1], u), l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, dx = -(n[1] - p[1]) / l * 6 * q, dy = (n[0] - p[0]) / l * 6 * q; stroke([[x - dx, y - dy], [x + dx, y + dy]], 3 * q, INK, 0.8); } } };
  const sparks = (P) => { for (const p of P) { dot_(p, 3.2, at_[0], 2); } };

  // ---- the long coat or robe
  const robeShapes = L => { const hem = G.hull(0, 0.045 * S.h * (1 + (ro.flare === undefined ? 0.4 : ro.flare)), L, 0.028), P = [...inflate(0.014), ...shoulderSlope(S, T, arms, sleeveR()[0] * 1.18), hem]; if (ro.ragged) P.push(raggedTeeth(hem, 0.08, flow)); return P; };
  const robe = () => {
    const wedge = () => { const us = [1.10, 0.90, 0.66, 0.42, 0.18, 0.0], w = u => q * lerp(0.085, 0.030, clamp(u)), side = m => { const o = us.map(u => pt(X.front(u, m * w(u) + zc(0.25), 0.03))); const e = rl > 0.4 ? add(at3(onLeg(legs[0], rl), onLeg(legs[1], rl), 0.5), [S.rH * 0.55 - flow * 0.1, 0, m * S.rH * 0.45 + zc(0.25)]) : T(-0.3, S.rH, m * w(0)); const b = pt(e); o.push(b, [b[0] - m * 4, b[1] + 600]); return o; }; return [side(1), side(-1)]; };
    const W = open && wedge(), hole = () => { if (W) g.clip({ d: HUGE + poly([[W[0][0][0], W[0][0][1] - 200], ...W[0], ...W[1].slice().reverse(), [W[1][0][0], W[1][0][1] - 200]]) }, 'evenodd'); };
    g.save(); hole();
    if (rt) { cloth(robeShapes(rl), rt, { sh: 0.05, rw: 5 }); cloth(robeShapes(Math.max(0.1, rl - (rl > 1 ? 0.13 : 0.08))), rc, { sh: 0.055, rw: 5 }); } else cloth(robeShapes(rl), rc, { sh: 0.055, rw: 5 });
    for (const [u, z] of [[0.36, 0.9], [0.62, -0.7]]) ln([X.front(u, z * S.waist.r, 0.03), X.front(u - 0.3, z * S.waist.r * 1.25, 0.03)], 3.2, FOLD, 0.05);
    g.restore();
    if (W) { g.save(); clipTo(robeShapes(rl)); for (const s of W) { const P = s.slice(0, -1); stroke(P, (rt ? 24 : 9) * q, INK, 0.95); if (rt) stroke(P, 16 * q, rt[0], 0.95); } g.restore();
      if (ro.lapel === undefined ? rl <= 1.2 : ro.lapel) { X.lapel = () => { for (const m of [-1, 1]) cloth([curve([[...pt(T(1.08, 0, m * 0.09 * q + zc(0.25))), 1], [...pt(X.front(0.92, m * 0.15 * q + zc(0.25), 0.034)), 1], [...pt(X.front(0.82, m * 0.10 * q + zc(0.25), 0.034)), 1], [...pt(X.front(0.56, m * 0.055 * q + zc(0.25), 0.034)), 1], pt(X.front(0.84, m * 0.05 * q + zc(0.25), 0.034))])], rt || fabric(mixC(rc[0], '#ffffff', 0.22)), { sh: 0.012 }); }; X.lapel(); } }
    else { ln([X.front(0.96, zc(0.25), 0.03), X.front(0.6, zc(0.25), 0.03), X.front(0.2, zc(0.25), 0.03)], 4, rt ? rt[0] : FOLD, 0.6); }
  };
  // from behind the cloth runs from the covered shoulder down to the other hip
  const backToga = () => { const tc = fabric(toga.color || '#f4f0e6'), up_ = [pt(T(1.18, -0.02, S.shW * 1.15)), pt(T(1.10, -0.04, S.shW * 0.35)), E(0.84, -S.shW * 0.10), E(0.62, -S.shW * 0.70), E(0.50, -S.shW * 1.3)], a = up_[0], z = up_[4], o = Math.sign(a[0] - z[0]) || 1;
    g.save(); g.clip({ d: poly([[a[0] + o * 300, a[1] - 20], ...up_, [z[0] - o * 300, z[1] + 20], [z[0] - o * 300, z[1] + 1100], [a[0] + o * 300, a[1] + 1100]]) }); const P = [...inflate(0.012), G.hull(0, 0.05 * S.h, 1.45, 0.022)]; cloth(P, tc, { sh: 0.05, rw: 5 }); clipTo(P);
    for (const [v, e] of [[0.30, 0.44], [0.0, 0.18], [-0.30, -0.10]]) stroke([pt(T(1.06, -0.04, S.shW * (0.75 + v * 0.3))), E(0.58 + v * 0.4, S.rib.w * 0.2), E(e, -S.waist.w - S.waist.r * 0.8)], 3.6 * q, rgba(tc[2], 0.75), 0.1);
    for (const x of [-0.6, 0.1, 0.6]) ln([T(-0.1, -S.rH, x * S.hipW), add(at3(onLeg(legs[0], 1.3), onLeg(legs[1], 1.3), 0.5), [-S.rH - flow * 0.05, 0, x * S.hipW * 1.3])], 3.2, rgba(tc[2], 0.7), 0.05); g.restore();
    g.save(); clipTo([...inflate(0.016), ...shoulderSlope(S, T, arms, 0.08 * S.armT)]); strap(up_, toga.trim ? 13 : 8, toga.trim || mixC(tc[0], '#ffffff', 0.5), 0.9); g.restore(); };
  const togaDraw = () => {
    if (REAR) return backToga(); const tc = fabric(toga.color || '#f4f0e6'), A = pt(T(1.16, -0.02, S.shW * 1.1)), B = pt(T(1.10, 0.04, S.shW * 0.35)), M = E(0.86, zc(0.25)), C = E(0.66, -S.shW * 0.85), R = pt(T(0.66, S.rib.r + 0.2, -S.shW));
    const P = [...inflate(0.012), G.hull(0, 0.05 * S.h, 1.45, 0.022)];
    g.save(); g.clip({ d: poly([[A[0] - 500, A[1] - 30], A, B, M, C, [R[0] + 120, R[1] - 10], [R[0] + 500, R[1]], [R[0] + 500, R[1] + 900], [A[0] - 500, R[1] + 900]]) });
    cloth(P, tc, { sh: 0.05, rw: 5 });
    for (const [z, u] of [[0.4, 0.34], [-0.3, 0.14], [-0.8, -0.1]]) stroke([A, E(u + 0.28, zc(0.25) + z * 0.5 * S.rib.w), E(u, z * S.rib.w)], 3.6 * q, rgba(tc[2], 0.75), 0.1);
    for (const x of [-0.6, 0.5]) { const l = legs[x < 0 ? 0 : 1]; ln([T(-0.05, S.rH * 0.6, x * S.hipW), add(onLeg(l, 0.8), [S.rH * 0.3, 0, 0]), add(onLeg(l, 1.35), [S.rH * 0.2 - flow * 0.05, 0, 0])], 3.2, rgba(tc[2], 0.75), 0.05); }
    g.restore();
    if (REAR) return; const edge = [A, B, M, C]; strap(edge, toga.trim ? 13 : 8, toga.trim || mixC(tc[0], '#ffffff', 0.5), 0.9);
    dot_(pt(T(1.10, 0.04, S.shW * 0.62)), 9, '#ffcf6b', 3);
  };
  // ---- kimono front and its wide belt
  const kimono = () => {
    const trim = fabric(kim.trim || '#f4f0e4'), bc = fabric(kim.belt || '#e8623f');
    g.save(); clipTo(inflate(0.012));
    if (REAR) X.napeBand(1.05, trim[0], 17); else for (const m of [-1, 1]) strap([pt(T(1.09, -0.01, m * 0.085 * q)), E(0.86, zc(0.3) + m * 0.050 * q, 0.014), E(0.58, zc(0.3) - m * 0.005, 0.014), E(0.24, zc(0.3) - m * 0.095 * q, 0.014)], 17, trim[0], 0.96);
    g.restore();
    clipBody(0.020, () => { strap(ring(0.22, 0.016), 46, bc[0], 0.96); strap(ring(0.22, 0.024), 7, kim.cord || mixC(bc[0], '#ffe2ab', 0.6), 0.96); });
    if (REAR) { const o = pt(X.front(0.26, 0, 0.03)), w = 52 * q, h = 40 * q; cloth([curve([[o[0] - w * 0.8, o[1] - h * 0.2, 1], [o[0] - w, o[1] + h * 1.9, 1], [o[0] + w, o[1] + h * 1.9, 1], [o[0] + w * 0.8, o[1] - h * 0.2, 1]])], bc, { sh: 0.016 }); cloth([curve([[o[0] - w, o[1] - h, 1], [o[0] + w, o[1] - h, 1], [o[0] + w * 1.1, o[1] + h * 0.7, 1], [o[0] - w * 1.1, o[1] + h * 0.7, 1]])], bc, { sh: 0.02 }); stroke([[o[0] - w * 1.04, o[1]], [o[0], o[1] + 2], [o[0] + w * 1.04, o[1]]], 8 * q, kim.cord || mixC(bc[0], '#ffe2ab', 0.6), 0.95); }
  };
  // ---- armour
  const chestPlate = () => {
    const low = 0.30, line = ring(low, 0.03, -80, 170, 12).sort((p, q) => p[0] - q[0]); if (line.length < 3) return;
    const a = line[0], z = line[line.length - 1], upv = pt(T(1, 0, 0)), dn = pt(T(0, 0, 0)), ux = (upv[0] - dn[0]) * 2, uy = (upv[1] - dn[1]) * 2;
    const shell = inflate(0.018); g.save(); g.clip({ d: poly([[a[0] - 60, a[1]], ...line, [z[0] + 60, z[1]], [z[0] + 60 + ux, z[1] + uy], [a[0] - 60 + ux, a[1] + uy]]) });
    cloth(shell, ac, { sh: 0.05, rw: 6 });
    g.save(); clipTo(shell); const c = zc(0.35);
    if (st === 'plate' || st === 'gold') { ln([X.front(0.96, c, 0.03), X.front(0.62, c, 0.035), X.front(0.34, c, 0.03)], 4.4, ac[2], 0.3); ln([X.front(0.88, c + 0.02, 0.03), X.front(0.66, c + 0.02, 0.035)], 4, ac[3], 0.1);
      strap(ring(0.62, 0.028, -80, 170), 2.4, ac[2]);
      strap(ring(0.40, 0.026, -80, 170), 5, ac[1]);
      if (st === 'gold') for (const m of [-1, 1]) strap([E(0.97, c + m * S.rib.w * 1.3, 0.03), E(0.86, c + m * S.rib.w * 0.4, 0.034), E(0.80, c, 0.036)], 7, at_[0], 0.6); }
    if (st === 'lamellar') for (let u = 0.86, i = 0; u > 0.3; u -= 0.135, i++) { const R = ring(u, 0.03, -80, 170, 12); strap(R, 6, at_[0], 0.97); for (let j = 1; j < R.length - 1; j++) { const x = (R[j][0] + R[j + (i & 1 ? 1 : -1)][0]) / 2, y = (R[j][1] + R[j + (i & 1 ? 1 : -1)][1]) / 2; stroke([[x, y + 5 * q], [x + 1, y + 26 * q]], 3.6 * q, INK, 0.7); } }
    if (st === 'leather') { for (const m of [-1, 1]) strap([pt(T(1.12, 0, m * S.shW * 0.7)), E(0.86, c + m * S.rib.w * 0.8, 0.03), E(0.56, c + m * S.rib.w * 0.3, 0.034), E(0.32, c - m * S.rib.w * 0.1, 0.03)], 12, ac[1], 0.9); dot_(E(0.60, c, 0.036), 11, at_[0]); for (const m of [-1, 1]) for (const u of [0.84, 0.66, 0.46]) dot_(E(u, c + m * S.rib.w * 1.15, 0.026), 3, at_[0], 2); }
    if (st === 'scifi' && !REAR) { const P = [[0.86, -0.9], [0.86, 0.9], [0.66, 0.7], [0.52, 0], [0.66, -0.7]].map(([u, m]) => [...E(u, c + m * S.rib.w, 0.032), 1]); cloth([curve(P)], fabric(mulC(ac[0], 0.78)), { sh: 0.012 }); const m = E(0.69, c, 0.04); dot_(m, 13, at_[0]); g.fillStyle = '#ffffff'; g.fill(ell(m[0] - 3 * q, m[1] - 4 * q, 4 * q, 4 * q)); ln([X.front(0.45, c - S.rib.w * 0.8, 0.03), X.front(0.40, c, 0.034), X.front(0.45, c + S.rib.w * 0.8, 0.03)], 4, at_[0], 0.3); ln([X.front(0.52, c, 0.035), X.front(0.34, c, 0.03)], 3, ac[2], 0.3); }
    g.restore(); g.restore();
    g.save(); clipTo(shell); strap(ring(low + 0.01, 0.03, -80, 170, 12), 9, at_[0]); g.restore();
    const nk = ring(1.0, 0.026, -45, 135, 8); if (st !== 'leather' && nk.length > 2) strap([-30, 0, 30, 60, 90, 120].map(v => { const t = (v - VA) * D; return pt(T(1.09 - 0.06 * Math.cos(t), 0.082 * q * (1 + 0.5 * S.w) * Math.cos(t), 0.090 * q * (1 + 0.5 * S.w) * Math.sin(t))); }), 15, at_[0], 0.75);
  };
  const beltArmour = () => { const P = ring(0.17, has('chest') ? 0.028 : 0.016); g.save(); clipTo(inflate(has('chest') ? 0.028 : 0.016)); strap(P, 22, st === 'leather' ? ac[1] : at_[0]); g.restore(); if (REAR) return; const m = X.ring(0.17, -VA * D * 0.3 + 0.35 * (1 - VW), 0.036); if (m) { const p = pt(m); if (st === 'scifi') { dot_(p, 9, at_[0]); } else { cloth([curve([[p[0] - 15 * q, p[1] - 17 * q, 1], [p[0] + 15 * q, p[1] - 17 * q, 1], [p[0] + 12 * q, p[1] + 8 * q], [p[0], p[1] + 18 * q, 1], [p[0] - 12 * q, p[1] + 8 * q]])], st === 'leather' ? at_ : ac, { sh: 0.006, rw: 2 }); } } };
  const tasset = i => { const l = legs[i], e = 0.50; if (hemAt > 1) return; const a = onLeg(l, 0.10), b = onLeg(l, e), side = [0, 0, (i ? -1 : 1) * 0.012], c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac;
    if (st === 'gold') { const n = nrm(cross(sub(b, a), VIEWD)), R = legR(0.3) + 0.012; for (const m of [-0.7, 0, 0.7]) cloth([cyl(add(add(a, n, m * R), VIEWD, R), add(add(b, n, m * R * 1.25), VIEWD, R), 0.026 * q, 0.030 * q)], at_, { sh: 0.01, rw: 2.4 }); return; }
    const P = [rod(add(a, side), add(b, side), legR(0.12) + 0.018, legR(e) + 0.028)]; cloth(P, c, { sh: 0.025 });
    g.save(); clipTo(P); const across = u => { const p = onLeg(l, u), n = nrm(cross(legD(l, u), VIEWD)), R = legR(u) + 0.04; return [pt(add(p, n, R)), pt(add(add(p, VIEWD, R), nrm(legD(l, u)), 0.014)), pt(add(p, n, -R))]; };
    if (st === 'lamellar') for (const u of [0.22, 0.34, 0.46]) strap(across(u), 5, at_[0], 0.9); else { strap(across(e - 0.035), 8, at_[0], 0.9); if (st !== 'scifi') stroke(across(0.28), 3 * q, INK, 0.6); } g.restore(); };
  const greave = i => { const l = legs[i], u0 = Math.max(1.06, hemAt + 0.06), u1 = X.boot ? Math.min(1.82, X.boot + 0.06) : 1.82; if (u0 > u1 - 0.15) return; const c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac, d = sub(l.ank, l.knee);
    const gr = u => Math.min(legR(u), lerp(0.054, 0.034, clamp(u - 1)) * S.legT + 0.016 * q), P = [sw([R4(onLeg(l, u0), gr(u0) + 0.008 * q), R4(onLeg(l, lerp(u0, u1, 0.35)), gr(lerp(u0, u1, 0.35)) + 0.010 * q), R4(onLeg(l, u1), gr(u1) + 0.006 * q)], 14)]; cloth(P, c, { sh: 0.03 });
    g.save(); clipTo(P); if (st === 'lamellar') for (const m of [-0.022, 0.022]) ln([add(add(onLeg(l, u0), VIEWD, 0.07), [m, 0, 0]), add(add(onLeg(l, u1), VIEWD, 0.05), [m, 0, 0])], 6, at_[0], 0.6); else ln([add(onLeg(l, u0), VIEWD, gr(u0)), add(onLeg(l, u1), VIEWD, gr(u1))], 3.4, st === 'scifi' ? at_[0] : c[2], 0.3); g.restore();
    { const p = onLeg(l, u1 - 0.03), n = nrm(cross(d, VIEWD)), R = gr(u1) + 0.006; strap([pt(add(p, n, R)), pt(add(add(p, VIEWD, R), nrm(d), 0.014)), pt(add(p, n, -R))], 8, at_[0], 0.9); } if (hemAt < 0.95) { const p = pj(add(onLeg(l, u0 - 0.04), VIEWD, legR(1) * 0.55)), r = px(0.040 * q * Math.sqrt(S.legT)); cloth([ell(p[0], p[1], r, r * 1.08)], c, { sh: 0.01, rw: 2.6 }); dot_(p, 3.6, at_[0], 2); } };
  const pauldron = (i, a) => { const c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac, r = armR(0) * (1 + 0.1 * S.w), d = nrm(sub(a.el, a.sh)), big = st === 'leather' ? 1.2 : 1.42, top0 = add(a.sh, d, -0.012);
    const P = [rod(top0, add(a.sh, d, S.up * 0.34), r * big, r * big * 1.02)]; cloth(P, c, { sh: 0.028, rw: 4 });
    g.save(); clipTo(P); const across = (u, w, col) => { const p = at3(a.sh, a.el, u), n = nrm(cross(d, VIEWD)), R = r * big * 1.2; strap([pt(add(p, n, R)), pt(add(add(p, VIEWD, R), d, 0.022)), pt(add(p, n, -R))], w, col, 0.9); };
    if (st === 'lamellar') for (const u of [0.06, 0.18, 0.30]) across(u, 6, at_[0]); else { across(0.28, 11, at_[0]); if (st === 'plate' || st === 'gold') across(0.13, 3, c[2]); if (st === 'scifi') { dot_(pt(add(at3(a.sh, a.el, 0.08), VIEWD, r * big)), 7, at_[0]); } } g.restore(); };
  const bracer = (i, a) => { const c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac, d = sub(a.wr, a.el); if (dot(nrm(d), VIEWD) > 0.8) return; const u0 = 1.34, u1 = 1.88, r0 = armR(u0) + 0.010, r1 = armR(u1) + 0.012;
    const P = [cyl(onArm(a, u0), onArm(a, u1), r0, r1)]; cloth(P, c, { sh: 0.016, rw: 3 });
    for (const u of [1.42, 1.80]) band(onArm(a, u), d, 0.006 * q, lerp(r0, r1, (u - u0) / (u1 - u0)) + 0.002, at_, { sh: 0.004 });
    if (st === 'scifi') dot_(pt(add(onArm(a, 1.6), VIEWD, r0)), 5, at_[0]); };
  // ---- space suit
  const suitRing = (i, p, d, r) => { const far = i && VW < 0.5; band(p, d, 0.030 * q, r + 0.010, far ? fabric(mulC(sc[0], 0.86)) : sc, { sh: 0.014, rw: 3 }); band(p, d, 0.009 * q, r + 0.013, far ? fabric(mulC(stc[0], 0.86)) : stc, { sh: 0.006, rw: 2 }); };
  const suitBox = () => { if (REAR) return clipBody(0.018, () => strap(ring(0.14, 0.02), 14, stc[0])); const c = zc(0.4), box_ = [[0.78, -0.075], [0.78, 0.075], [0.50, 0.07], [0.50, -0.07]].map(([u, m]) => [...E(u, c + m * q * (1 + 0.5 * S.w), PAD + 0.018), 1]); cloth([curve(box_)], fabric(mulC(sc[0], 0.8)), { sh: 0.012 }); [['#e8433f', -0.04], ['#f2c14e', 0], ['#38c070', 0.04]].forEach(([col, m]) => dot_(E(0.70, c + m * q, PAD + 0.026), 5.4, col, 2)); ln([X.front(0.57, c - 0.04 * q, PAD + 0.026), X.front(0.57, c + 0.04 * q, PAD + 0.026)], 5, stc[0], 0.8);
    strap([E(0.55, c - 0.07 * q, PAD + 0.008), E(0.30, c - S.rib.w * 0.6), E(0.22, -S.waist.w)], 8, sc[1]); clipBody(0.018, () => strap(ring(0.14, 0.02), 14, stc[0])); };

  // ---- collars, straps, things hung round the neck
  const ruff = () => { const c = fabric(wear.ruff === true ? '#fbf6ea' : wear.ruff), n = 15, R = 0.108 * q * (1 + 0.35 * S.w), o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, p = T(1.07 - 0.05 * Math.cos(t), R * 0.95 * Math.cos(t) + 0.012, R * Math.sin(t)); o.push([p, t]); }
    o.sort((a, b) => pj(a[0])[2] - pj(b[0])[2]); const P = o.map(([p]) => { const m = pj(p), r = px(0.040 * q); return ell(m[0], m[1], r, r * 0.82); }); cloth(P, c, { sh: 0.022, rw: 3.4 });
    for (const [p] of o.slice(6)) { const m = pt(p), a = pt(T(1.10, 0, 0)); stroke([[lerp(m[0], a[0], 0.55), lerp(m[1], a[1], 0.55)], [lerp(m[0], a[0], -0.15), lerp(m[1], a[1], -0.15)]], 3 * q, rgba(c[2], 0.75), 0.1); } };
  const furCollar = () => { const c = fabric(wear.furcollar === true ? '#c9b194' : wear.furcollar), w = S.shW * 1.05, o = [];
    for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t), p = T(1.04 - 0.14 * Math.max(0, cs) - 0.04 * Math.abs(sn), cs * (S.rib.r + 0.02) * (cs > 0 ? 1 : 0.85) + 0.01, sn * w * 0.95); o.push([p, t]); }
    const P = o.map(([p]) => { const m = pj(p), r = px(0.058 * q * (1 + 0.3 * S.w)); return curve(spikes(9, 1.18, 0.92, m[0] % 7).map(([x, y], i) => [m[0] + x * r, m[1] + y * r, i & 1 ? 1 : 0])); }); cloth(P, c, { sh: 0.035, rw: 4 }); };
  const highCollar = () => { const c = fabric(wear.highcollar === true ? '#8a2036' : wear.highcollar), R = Math.max(S.shW * 1.15, S.R * 1.02), lift = 0.55 * S.R, V3 = (dy, f, z) => add(T(1.0, f, z), [0, dy, 0]), f = -0.075 * q;
    const P = [[...pt(V3(-0.06, f, R * 0.72)), 1], pt(V3(lift * 0.7, f - 0.05, R * 1.12)), [...pt(V3(lift * 1.55, f - 0.06, R * 1.22)), 1], pt(V3(lift * 0.95, f - 0.075, R * 0.5)), pt(V3(lift * 0.72, f - 0.08, 0)), pt(V3(lift * 0.95, f - 0.075, -R * 0.5)), [...pt(V3(lift * 1.55, f - 0.06, -R * 1.22)), 1], pt(V3(lift * 0.7, f - 0.05, -R * 1.12)), [...pt(V3(-0.06, f, -R * 0.72)), 1]];
    cloth([curve(P)], c, { sh: 0.04, rw: 4.6 }); if (REAR) return;
    g.save(); clipTo([curve(P)]); const inner = fabric(wear.highcollarLining || mulC(c[0], 0.55)); g.fillStyle = inner[0]; g.fill(curve(P.map(([x, y]) => { const m = pt(V3(0, f - 0.05, 0)); return [lerp(m[0], x, 0.76), lerp(m[1], y, 0.76)]; }))); g.restore(); };
  const sash = () => { const c = fabric(wear.sash), P = ring(0.17, 0.014 + (ro ? 0.02 : 0) + (has('chest') ? 0.012 : 0)), k = X.ring(0.17, (lerp(52, 30, VW)) * D, 0.03 + (ro ? 0.02 : 0)) || T(0.17, 0.1, 0.05);
    const a = pt(k); if (!REAR) for (const [dx, long] of [[-0.03, 0.34], [0.045, 0.27]]) { const m = [a[0] + px(dx * 0.5 - flow * 0.07), a[1] + px(long * S.h * 0.5)], e = [a[0] + px(dx - flow * 0.19), Math.min(-12 * q, a[1] + px(long * S.h * (1 - 0.12 * Math.abs(flow))))], w = px(0.030 * q); cloth([curve([[a[0] - w * 0.5, a[1], 1], [a[0] + w * 0.5, a[1], 1], [m[0] + w, m[1]], [e[0] + w * 1.15, e[1], 1], [e[0] - w * 1.15, e[1] + 10 * q, 1], [m[0] - w, m[1]]])], c, { sh: 0.012 }); }
    clipBody(0.018 + (ro ? 0.02 : 0) + (has('chest') ? 0.012 : 0), () => { strap(P, 34, c[0], 0.96); stroke(P, 4 * q, rgba(c[2], 0.6), 0.2); }); if (!REAR) cloth([ell(a[0], a[1], px(0.034 * q), px(0.030 * q))], c, { sh: 0.01 }); };
  const bandolier = () => { const c = fabric(wear.bandolier), m = zc(0.3), P = [pt(T(1.22, -0.02, S.shW * 0.62)), pt(T(1.04, 0.03, S.shW * 0.55)), E(0.84, m + S.rib.w * 0.7), E(0.56, m), E(0.34, m - S.rib.w * 0.9), E(0.20, -S.waist.w - S.waist.r * 0.5)];
    g.save(); clipTo(inflate(0.02 + (has('chest') ? 0.012 : 0))); strap(P, 34, c[0], 0.97); if (!REAR) for (const u of [1.6, 2.5, 3.4, 4.3]) { const j = Math.floor(u), t = u - j, x = lerp(P[j][0], P[j + 1][0], t), y = lerp(P[j][1], P[j + 1][1], t), a = Math.atan2(P[j + 1][1] - P[j][1], P[j + 1][0] - P[j][0]) - Math.PI / 2, co = Math.cos(a), si = Math.sin(a), Q = [[-13, -18], [13, -18], [14, 17], [-14, 17]].map(([dx, dy]) => [x + (dx * co - dy * si) * q, y + (dx * si + dy * co) * q]); cloth([curve(Q.map(v => [...v, 0]))], fabric(mixC(c[0], '#ffd890', 0.25)), { sh: 0.006, rw: 2 }); dot_([x, y], 3, '#ffcf6b', 2); } g.restore(); };
  const chain = (col, low, spread) => { const P = [pt(T(1.08, 0.03, spread)), E(0.90, zc(0.4) + spread * 0.62), E(low, zc(0.4)), E(0.90, zc(0.4) - spread * 0.62), pt(T(1.08, 0.03, -spread))]; strap(P, 6, col, 0.96); return P[2]; };
  const pendant = () => { const p = wear.pendant === true ? {} : typeof wear.pendant === 'string' ? { color: wear.pendant } : wear.pendant, m = chain(p.chain || '#d8a038', 0.66, 0.085 * q), r = px(0.042 * q * (1 + 0.2 * S.w)); if (p.shape && EMBLEMS[p.shape]) symbol(p.shape, m[0], m[1] + r * 0.6, r * lerp(0.85, 1, VW), r, p.color || '#38c0d0', '#2a2438'); else { dot_([m[0], m[1] + r * 0.4], 17, p.color || '#38c0d0', 3.4); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(ell(m[0] - 5 * q, m[1] + r * 0.4 - 6 * q, 4.6 * q, 4.6 * q)); } };
  const lanyard = () => { const col = wear.lanyard, m = chain(col, 0.52, 0.085 * q), w = px(0.040 * q), h = px(0.056 * q); cloth([curve([[m[0] - w, m[1], 1], [m[0] + w, m[1], 1], [m[0] + w, m[1] + h * 1.8, 1], [m[0] - w, m[1] + h * 1.8, 1]])], fabric('#fbf6ea'), { sh: 0.008, rw: 2 }); g.fillStyle = col; g.fill(ell(m[0], m[1] + h * 0.6, w * 0.42, w * 0.42)); for (const y of [1.15, 1.45]) stroke([[m[0] - w * 0.65, m[1] + h * y], [m[0] + w * 0.65, m[1] + h * y]], 3.4 * q, '#8a86a0', 0.8); };
  const stetho = () => { const c = '#3a4060', n = 0.082 * q, L = [pt(T(1.10, -0.02, n)), E(0.96, zc(0.4) + 0.085 * q), E(0.74, zc(0.4) + 0.075 * q), E(0.58, zc(0.4) + 0.04 * q)], R = [pt(T(1.10, -0.02, -n)), E(0.96, zc(0.4) - 0.075 * q), E(0.82, zc(0.4) - 0.065 * q)]; strap(R, 8, c, 0.95); strap(L, 8, c, 0.95); dot_(R[2], 8, '#c8d0e0', 3); dot_(L[3], 17, '#c8d0e0', 3.6); dot_(L[3], 7, '#8c98b0', 2); };
  const medal = () => { const m = E(top && top.emblem ? 0.90 : 0.76, zc(0.75) + 0.02 * q), w = 19 * q; cloth([curve([[m[0] - w, m[1] - w, 1], [m[0] + w, m[1] - w, 1], [m[0] + w * 0.55, m[1] + w * 1.2, 1], [m[0] - w * 0.55, m[1] + w * 1.2, 1]])], fabric('#c8324a'), { sh: 0.006, rw: 2 }); stroke([[m[0], m[1] - w * 0.8], [m[0], m[1] + w]], 8 * q, '#fbf6ea', 0.95); cloth([ell(m[0], m[1] + w * 2.1, w * 1.15, w * 1.15)], fabric('#f2c14e'), { sh: 0.006, rw: 2 }); g.fillStyle = '#b87a24'; g.fill(flat(spikes(5, 1, 0.45), m[0], m[1] + w * 2.1, w * 0.72)); };
  const badge = () => { const m = E(top && top.emblem ? 0.88 : 0.74, zc(wear.medal ? 0.05 : 0.8) - (wear.medal ? 0.05 * q : 0)), r = px(0.040 * q); if (wear.badge === 'shield') { symbol('shield', m[0], m[1], r * lerp(0.85, 1, VW), r * 1.1, '#f2c14e', INK); g.fillStyle = '#8a5a24'; g.fill(flat(spikes(5, 1, 0.45), m[0], m[1] - r * 0.1, r * 0.5)); } else symbol('star', m[0], m[1], r * 1.15 * lerp(0.85, 1, VW), r * 1.15, '#f2c14e', INK); };
  const emblem = () => { const e = typeof top.emblem === 'string' ? { type: top.emblem } : top.emblem, m = E(0.67, zc(0.62), PAD), r = px(0.060 * q * (1 + 0.4 * S.w) * (e.size || 1)), sx = lerp(0.80, 1, VW), back = e.back === true ? 'disc' : e.back, bc = e.backColor || (back ? '#fbf6ea' : (top.color || '#e8e0d0'));
    g.save(); clipTo(inflate(0.008 + (has('chest') ? 0.022 : 0) + (ro ? 0.016 : 0))); if (back) cloth([back === 'shield' ? flat(SHIELD, m[0], m[1] + r * 0.1, r * 1.5 * sx, r * 1.55) : ell(m[0], m[1], r * 1.45 * sx, r * 1.45)], fabric(bc), { sh: 0.008, rw: 3 });
    const z = back === 'shield' ? 0.85 : 0.98; symbol(e.type, m[0], m[1], r * z * sx, r * z, e.color || '#f2c14e', bc); g.restore(); };
  // ---- ribs, bandages and patches on the trunk
  const ribs = () => { const c = zc(0.3); g.save(); X.clip(); const line = (P, w) => { stroke(P, (w + 5) * q, INK, 0.7); stroke(P, w * q, bone, 0.7); };
    line([E(0.98, c, 0.006), E(0.66, c, 0.006), E(0.34, c * 0.7, 0.006), E(0.12, c * 0.5, 0.006)], 11);
    for (const [u, w] of [[0.84, 1.15], [0.68, 1.2], [0.52, 0.95]]) for (const m of [-1, 1]) line([E(u, c, 0.006), E(u + 0.015, c + m * S.rib.w * w * 0.6, 0.006), E(u - 0.085, c + m * S.rib.w * w * 1.35, 0.006)], 10);
    line([E(0.17, c * 0.5 - S.hipW, 0.006), E(0.08, c * 0.5 - S.hipW * 0.5, 0.006), E(0.06, c * 0.5, 0.006), E(0.08, c * 0.5 + S.hipW * 0.5, 0.006), E(0.17, c * 0.5 + S.hipW, 0.006)], 13); g.restore(); };
  const wrapBody = () => { g.save(); X.clip(); [0.95, 0.77, 0.6, 0.43, 0.26, 0.08].forEach((u, i) => { const t = i & 1 ? 0.05 : -0.05, L = [], R = ring(u, 0.012, -90, 170, 10); R.forEach((p, j) => L.push([p[0], p[1] + px(t * (j / (R.length - 1) - 0.5))])); if (L.length > 2) bandage(L, (i % 3 ? 13 : 9) * q); }); bandage([E(0.98, zc(0.3) + S.rib.w), E(0.7, zc(0.3)), E(0.48, -S.rib.w)], 10 * q); g.restore();
    const k = X.ring(0.12, lerp(70, 40, VW) * D, 0.03) || T(0.12, 0.1, 0.05), a = pt(k), sway_ = -flow * 0.2; bandage([a, [a[0] + px(0.02 + sway_ * 0.4), a[1] + px(0.10 * S.h)], [a[0] + px(-0.02 + sway_), a[1] + px(0.19 * S.h)], [a[0] + px(0.015 + sway_ * 1.6), a[1] + px(0.27 * S.h)]], 9 * q); };
  const patches = () => { g.save(); X.clip(); patchAt(E(0.66, zc(0.95)), px(0.036 * q), 0.25); patchAt(E(0.28, zc(0.1) - 0.07 * q), px(0.030 * q), -0.3); g.restore(); };

  // ---- the hooks
  const base = Object.assign({}, G), sg = (wear.drape || wear.beads || (lg && lg.type === 'dhoti')) && sageWear(X, wear, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, dot_, flow, poly, trousers: G.trouser, hull: G.hull });
  const nd = (wear.sari || wear.dupatta || wear.bangles) && indiaWear(X, wear, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, hull: G.hull, len2: lg ? (lg.length === undefined ? 1.85 : lg.length) : 0 });
  if (sg) { G.leg = i => { base.leg(i); if (i && lg && lg.type === 'dhoti' && VW < 0.5) sg.folds(1); }; G.body = () => { sg.body(base.body); sg.waist(); }; }
  if (ro) Object.assign(G, { sleeve: Gs.sleeve, sleeveOpen: Gs.sleeveOpen, sleeveMouth: Gs.sleeveMouth, sleeveFore: Gs.sleeveFore });
  G.back = () => {
    if (su && su.pack !== false) { const f = -S.rib.r - 0.085 * S.h, w = 0.12 * S.h, bx = (list, col, r) => cloth([wrap(list.flatMap(([u, x]) => [1, -1].map(m => R4(add(T(u, x, m * w * 0.75), [-flow * 0.015, 0, 0]), r))))], col, { sh: 0.045 }); const pc = fabric(mulC(sc[0], 0.9)); bx([[1.12, f], [0.36, f]], pc, 0.075 * S.h); bx([[0.96, f - 0.055 * S.h], [0.60, f - 0.055 * S.h]], stc, 0.032 * S.h); const a = pt(T(1.28, f + 0.02, -w * 0.4)), b = pt(T(1.50, f - 0.01, -w * 0.4)); strap([a, b], 7, pc[1], 0.9); dot_(b, 9, stc[0], 3); }
    if (open) cloth([G.hull(0, 0.045 * S.h * (1 + (ro.flare === undefined ? 0.4 : ro.flare)), rl, 0.01)], fabric(mulC(rc[0], 0.62)), { sh: 0.03 });
    if (nd) nd.back();
    base.back();
    if (wear.highcollar) { if (REAR) X.nape = highCollar; else highCollar(); } };
  const bell = ro ? (ro.bell === undefined ? (rl > 1.2 ? 1 : 0) : ro.bell) : (top && top.bell) || 0, slc = bell && fabric((ro ? ro.color : top.color) || '#4a3a7a');
  const drape = (i, a) => { if (!bell || slv < 1.3) return; const d = nrm(sub(a.wr, a.el)), down = add([0, -1, 0], d, d[1]), k = len(down); if (k < 0.25) return; const e = onArm(a, Math.min(slv, 1.9) - 0.04), mid_ = onArm(a, 1.3), r = 0.0245 * S.armT + 0.018 + bell * 0.022 * S.armT, hang = nrm(down), drop = k * bell * 0.085 * S.h, low = add(e, hang, r + drop); low[1] = Math.max(low[1], 0.015);
    const P = [...disc(e, d, r), pt(mid_), pt(add(low, d, -0.045 * S.h)), pt(low)]; cloth([hullOf(P)], i && VW < 0.5 ? fabric(mulC(slc[0], 0.9)) : slc, { sh: 0.035 }); const t = ro ? rt : null; if (t) strap([pt(add(e, hang, r * 0.9)), pt(low)], 7, t[0], 0.9); };
  G.sleeveOver = (i, a) => { drape(i, a); (ro ? Gs : base).sleeveOver(i, a);
    if (su) { suitRing(i, at3(a.sh, a.el, 0.10), sub(a.el, a.sh), armR(0.1)); suitRing(i, a.el, sub(a.wr, a.sh), armR(1)); }
    if (has('shoulders')) pauldron(i, a); };
  G.armOver = (i, a) => { const d = sub(a.wr, a.el), toward = dot(nrm(d), VIEWD) > 0.8;
    if (bone) { g.save(); clipTo(sleeveP(a, sleeveR(), Math.max(slv, 1.7))); boneLine(at3(a.sh, a.el, 0.16), at3(a.sh, a.el, 0.84)); boneLine(at3(a.el, a.wr, 0.18), at3(a.el, a.wr, 0.80)); g.restore(); }
    if (wraps) { wind(u => onArm(a, u), u => armD(a, u), armR, 0.3, 0.95, i); wind(u => onArm(a, u), u => armD(a, u), armR, 1.1, 1.88, i + 1); if (!i) { const p = pt(at3(a.el, a.wr, 0.35)), s = -flow * 0.14; bandage([p, [p[0] + px(s * 0.5 - 0.01), p[1] + px(0.08 * q)], [p[0] + px(s - 0.035), p[1] + px(0.15 * q)]], 8 * q); } }
    if (patch && !i && slv > 0.8) patchAt(pt(add(a.el, VIEWD, armR(1))), px(0.024 * q), 0.4);
    if (su && !toward) suitRing(i, at3(a.el, a.wr, 0.80), d, armR(1.8));
    if (sg) { sg.limb(i, a); if (!a.extra) sg.shoulder(i, a); } if (nd) { nd.wrist(i, a); if (!a.extra) nd.shoulder(i, a); }
    if (has('bracers')) bracer(i, a);
    if (fur && !toward) tuft(at3(a.el, a.wr, 0.82), d, armR(1.82) + 0.009, i && VW < 0.5 ? fabric(mulC(fur[0], 0.85)) : fur, 1.1);
    if (i && VW < 0.5) return; };
  G.legOver = i => { const l = legs[i], u0 = hemAt ? hemAt + 0.08 : 0;
    if (bone && u0 < 1.6) { g.save(); clipTo([sw([R4(l.hip, legR(0)), R4(l.knee, legR(1)), R4(l.ank, legR(1.9))], 16)]); if (u0 < 0.4) boneLine(onLeg(l, 0.22), onLeg(l, 0.86)); if (u0 < 1.2) boneLine(onLeg(l, 1.14), onLeg(l, 1.80)); g.restore(); }
    if (wraps) wind(u => onLeg(l, u), u => legD(l, u), legR, Math.max(0.25, u0), 1.85, i);
    if (patch && !i && u0 < 0.8 && trou > 1) patchAt(pt(add(l.knee, VIEWD, legR(1))), px(0.032 * q), -0.25);
    if (su) { if (u0 < 1) suitRing(i, l.knee, sub(l.ank, l.hip), legR(1)); suitRing(i, onLeg(l, 1.82), sub(l.ank, l.knee), legR(1.82)); }
    if (has('tassets')) tasset(i);
    if (has('greaves') && u0 < 1.6) greave(i);
    if (fur && u0 < 1.5) tuft(onLeg(l, 1.6), sub(l.ank, l.knee), legR(1.6) + 0.012, i && VW < 0.5 ? fabric(mulC(fur[0], 0.85)) : fur, 1.1); };
  G.over = () => {
    if (ro) robe(); if (toga) togaDraw(); if (kim) kimono(); if (sg) sg.over(); if (nd) nd.over();
    base.over();
    if (bone) ribs(); if (wraps) wrapBody(); if (patch) patches();
    if (su) suitBox();
    if (has('chest')) chestPlate(); if (has('belt')) beltArmour();
    if (wear.sash) sash(); if (wear.bandolier) bandolier();
    if (REAR) { if (wear.lanyard) X.napeBand(1.04, wear.lanyard, 6); if (wear.stethoscope) X.napeBand(1.05, '#3a4060', 9); if (wear.pendant) X.napeBand(1.04, wear.pendant.chain || '#d8a038', 5); return; }
    if (top && top.emblem) emblem();
    if (wear.lanyard) lanyard(); if (wear.stethoscope) stetho(); if (wear.pendant) pendant(); if (wear.medal) medal(); if (wear.badge) badge(); };
  G.scarf = () => { base.scarf();
    if (su) { const P = [-40, -10, 20, 50, 80, 110, 145].map(v => { const t = (v - VA) * D; return pt(T(1.10 - 0.055 * Math.cos(t), 0.10 * q * Math.cos(t), 0.11 * q * (1 + 0.3 * S.w) * Math.sin(t))); }); strap(P, 30, sc[0], 0.8); strap(P, 8, stc[0], 0.8); }
    if (fur) tuft(T(1.02, 0.03, 0), sub(T(0.8, 0, 0), T(1, 0, 0)), 0.082 * q * (1 + 0.5 * S.w), fur, 0.75);
    if (wear.ruff) ruff(); if (wear.furcollar) furCollar(); };
  return amOutfit(X, wear, DV_WEAR.some(k => wear[k]) ? divineWear(X, wear, G, { q, px, E, onLeg, onArm, inflate, ring }) : G, { q, px, E, onLeg, onArm, inflate, ring, armR, legR, strap });
}