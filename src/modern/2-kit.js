// Curves, tapering lines, a head on a ball and the eye.
// ---------- maths
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, D = Math.PI / 180;
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
// ---------- drawing kit
// smooth closed (or open) curve through points; a third value of 1 makes a sharp corner
const box = (P, x, y, q = 0) => { const b = P.bb || (P.bb = [1e9, 1e9, -1e9, -1e9]); b[0] = Math.min(b[0], x - q); b[1] = Math.min(b[1], y - q); b[2] = Math.max(b[2], x + q); b[3] = Math.max(b[3], y + q); };
function curve(p, closed = true) {
  const P = new Path2D(), n = p.length, at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  P.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 1 / 6;
    const t1 = b[2] ? [0, 0] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k], t2 = c[2] ? [0, 0] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k];
    box(P, b[0], b[1]); box(P, c[0], c[1]); box(P, b[0] + t1[0], b[1] + t1[1]); box(P, c[0] - t2[0], c[1] - t2[1]);
    P.bezierCurveTo(b[0] + t1[0], b[1] + t1[1], c[0] - t2[0], c[1] - t2[1], c[0], c[1]);
  }
  if (closed) P.closePath();
  return P;
}
function sample(p, n) {   // points on an open Catmull-Rom curve; carries any number of values per point (x, y, radius)
  const r = [], m = p.length - 1;
  for (let i = 0; i <= n; i++) {
    const s = i / n * m, j = Math.min(m - 1, Math.floor(s)), u = s - j, a = p[Math.max(0, j - 1)], b = p[j], c = p[j + 1], d = p[Math.min(m, j + 2)];
    r.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)));
  }
  return r;
}
function tube(p, n = 46) { const P = new Path2D(); for (const [x, y, r] of sample(p, n)) { box(P, x, y, Math.abs(r)); P.moveTo(x + Math.abs(r), y); P.arc(x, y, Math.max(0.1, Math.abs(r)), 0, 7); } return P; }
const ell = (x, y, a, b, r = 0) => { const P = new Path2D(); P.ellipse(x, y, a, b, r, 0, 7); box(P, x, y, Math.max(a, b)); return P; };

// a single drawn line that swells in the middle and tapers at both ends
function stroke(p, w, col, taper = 0) {
  const s = sample(p, 26), n = s.length - 1, L = [], R = [];
  s.forEach((q, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n;
    const k = w / 2 * (taper + (1 - taper) * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) ** 0.7), nx = -(b[1] - a[1]) / d * k, ny = (b[0] - a[0]) / d * k; L.push([q[0] + nx, q[1] + ny]); R.unshift([q[0] - nx, q[1] - ny]); });
  g.fillStyle = col; const P = new Path2D(); [...L, ...R].forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); g.fill(P);
}

const INK = '#1b1a30';
// ---------- a head you can turn: features sit on a ball and are projected, so yaw and pitch move them in depth
function ball(yaw, pitch, R) {
  const s = Math.sin(pitch * D), c = Math.cos(pitch * D);
  return (lon, lat, r = 1) => { const a = (lon + yaw) * D, b = lat * D, y0 = r * Math.sin(b), z = r * Math.cos(b) * Math.cos(a);
    return [R * r * Math.cos(b) * Math.sin(a), -R * (y0 * c + z * s), z * c - y0 * s]; };
}

function eye(c, w, h, o) {   // o: blink 0..1, happy 0..1 (closing arc direction), look [x,y], wide, side (-1 left, 1 right)
  const [x, y] = c, b = clamp(o.blink), hp = o.happy || 0, H1 = h * (1 + 0.16 * (o.wide || 0));
  const shutM = lerp(0.42, -0.34, hp) * h, shutE = lerp(0.12, 0.30, hp) * h;
  const top = lerp(-H1, shutM, b), bot = lerp(h * 0.86, shutM + 0.5, b), end = lerp(0.1 * h, shutE, b);
  const oy = o.side * o.dir > 0 ? 1 : 1;
  const L = [x - w, y + end], R = [x + w, y + end];
  const up = [L, [x - w * 0.62, y + lerp(top * 0.8, lerp(end, top, 0.72), b)], [x, y + top], [x + w * 0.62, y + lerp(top * 0.8, lerp(end, top, 0.72), b)], R];
  if (b < 0.93) {
    const shape = curve([[L[0], L[1], 0], up[1], up[2], up[3], R, [x + w * 0.6, y + bot * 0.86], [x, y + bot], [x - w * 0.6, y + bot * 0.86]]);
    g.save(); g.fillStyle = '#fff6ea'; g.fill(shape); g.clip(shape);
    const ix = x + o.look[0] * w * 0.5, iy = y + o.look[1] * h * 0.34 - h * 0.02, iw = Math.max(w * 0.66, h * 0.44) * (o.iris || 1), ih = h * 0.8 * (o.iris || 1);
    const gr = g.createLinearGradient(0, iy - ih, 0, iy + ih); gr.addColorStop(0, o.c1 || '#1d2440'); gr.addColorStop(0.5, o.c2 || '#7a4526'); gr.addColorStop(1, o.c3 || '#e79a45');
    g.fillStyle = gr; g.fill(ell(ix, iy, iw, ih)); g.lineWidth = h * 0.07; g.strokeStyle = '#1a1730'; g.stroke(ell(ix, iy, iw * 0.97, ih * 0.97));
    const pu = o.pupil || 0.5; g.fillStyle = '#15122a'; g.fill(ell(ix, iy + ih * 0.02, iw * pu * (o.slit || 1), ih * pu * 1.05));
    g.fillStyle = 'rgba(60,40,90,.30)'; g.fill(curve([[x - w * 1.2, y - H1 * 1.3], [x + w * 1.2, y - H1 * 1.3], [x + w * 1.1, y + top * 0.42], [x, y + top * 0.62], [x - w * 1.1, y + top * 0.42]]));
    g.fillStyle = '#fffdf6'; g.fill(ell(ix + iw * 0.36, iy - ih * 0.42, iw * 0.27, ih * 0.24, -0.4)); g.globalAlpha = 0.8; g.fill(ell(ix - iw * 0.34, iy + ih * 0.42, iw * 0.13, ih * 0.12));
    g.restore();
    stroke([[x - w * 0.5, y + bot * 0.93], [x, y + bot * 1.03], [x + w * 0.55, y + bot * 0.92]], h * 0.05, 'rgba(110,50,70,.55)');
  }
  // upper lash line: heavy, tapering, with a flick at the outer end
  const s = o.side, tip = [x + s * w * 1.16, y + end - h * 0.10 * (1 - hp * b)];
  const pts = s > 0 ? [up[0], up[1], up[2], up[3], tip] : [tip, up[1], up[2], up[3], up[4]];
  stroke(pts, h * lerp(0.27, 0.17, b), INK, 0.12);
  if (b < 0.6 && !o.plain) stroke([[x - w * 0.7, y + top * 1.02 - h * 0.12], [x, y + top - h * 0.24], [x + w * 0.7, y + top * 1.02 - h * 0.12]], h * 0.05, 'rgba(120,60,80,.6)');
}

function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
