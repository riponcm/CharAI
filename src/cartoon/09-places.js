// Scenery library. Needs ink.js. Static art is painted once per place into offscreen tiles; each frame only copies them.
//   scenery(name, cam, t, { world, light })   cam {x, y, z}: world point at the middle of 1920x1080; ground y = 0.
//   names: grove, river, courtyard, kailash.   light: 0 day, 1 golden evening, 2 night.
//   PLACES[name].build() paints a place ahead of time; PLACES[name].free() releases its canvases.
const PLACES = {};
let scenery, addPlace, PKIT;
(() => {
  const W = 1920, H = 1080, T = 1024, PAD = 2;
  const rnd = s => { let a = s * 7919 + 13; return () => (a = (a * 16807 + 11) % 2147483647) / 2147483647; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const paint = (c, f) => { const keep = g, k = L; g = c.getContext('2d'); L = 5.5; try { f(); } finally { g = keep; L = k; } return c; };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const grad = (x0, y0, x1, y1, stops) => { const s = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c)); return s; };
  const round = (x, y, w, h, r, c) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); fill(p, c); return p; };
  const P = (c, ...pts) => fill(poly(pts), c);

  // ---------- shared painted shapes ----------
  const cloud = (x, y, w, h, s, n = 9) => { const r = rnd(s), p = new Path2D(); p.addPath(ell(x, y, w * .5, h * .48)); for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)); p.addPath(ell(x + Math.cos(a) * w * .40, y + Math.sin(a) * h * .30 + h * .06, w * (.15 + .05 * r()), h * (.24 + .07 * r()))); } return p; };
  const leaf = (x, y, a, l, c, rib) => place(x, y, a, 1, 1, () => { fill(blob([[0, 0], [l * .32, -l * .24], [l * .72, -l * .2], [l, 0], [l * .72, l * .2], [l * .32, l * .24]]), c); if (rib) ink([[4, 0], [l * .5, 0], [l * .92, 0]], 2.6, rib, .5, .1); });
  const tuft = (x, y, s, c, w = 0) => place(x, y, 0, s, s, () => { for (const [a, h] of [[-26, 34], [-12, 56], [2, 68], [15, 52], [28, 32]]) fill(tube([[a * .35, 0, 7], [a * .7 + w * .4, -h * .55, 5], [a * 1.5 + w, -h, 1]]), c); });
  const flower = (x, y, s, c = '#FFFDF6') => place(x, y, 0, s, s, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; fill(ell(Math.cos(a) * 12, Math.sin(a) * 11, 8.5), c); } fill(ell(0, 0, 6), '#F5C23C'); });
  const smallTree = (x, y, s, seed, a = '#6E9C6B', b = '#80AC78', tr = '#7F6A4E') => place(x, y, 0, s, s, () => { fill(tube([[-34, 12, 4], [-12, -8, 18], [6, -60, 24], [8, -150, 21], [-6, -300, 16]]), tr); fill(tube([[38, 12, 4], [14, -10, 16], [6, -60, 20]]), tr); fill(tube([[0, -120, 14], [70, -240, 10]]), tr); fill(cloud(0, -390, 430, 270, seed, 8), a); fill(cloud(-60, -420, 230, 130, seed + 1, 7), b); });
  const bush = (x, y, s, seed = 77) => place(x, y, 0, s, s, () => { fill(ell(0, 6, 350, 26), 'rgba(50,80,40,.3)'); fill(cloud(0, -120, 680, 330, 11, 9), '#3E6B3F'); const r = rnd(seed); for (let i = 0; i < 74; i++) { const u = r() * 2 - 1, v = r(), h = 285 * Math.sqrt(1 - u * u * .92); leaf(u * 310, -h * v + 14, -Math.PI / 2 + u * .8 + (r() - .5) * .9, 74 + r() * 30, v > .66 ? '#6CA353' : v > .3 ? '#548A47' : '#457640', '#3B6A3A'); } });
  const rock = (x, y, w, h, top = '#C3BFC9', side = '#938FA2') => place(x, y, 0, 1, 1, () => { const b = blob([[-w / 2, 0], [-w * .44, -h * .62], [-w * .16, -h], [w * .2, -h * .92], [w * .45, -h * .55], [w / 2, 0], [0, h * .08]]); fill(b, side); inside(b, null, () => fill(blob([[-w * .55, -h * .55], [-w * .2, -h * 1.1], [w * .25, -h * 1.02], [w * .42, -h * .6], [0, -h * .68]]), top)); });
  // wavy band of ground, from the top line down
  const band = (top, c, x0 = -3800, x1 = 3800) => { const p = []; for (let x = x0; x <= x1; x += 40) p.push([x, top(x)]); p.push([x1, 1000], [x0, 1000]); fill(poly(p), c); };
  const scatter = (seed, x0, x1, y0, y1, n, f) => { const r = rnd(seed); for (let i = 0; i < n; i++) f(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), r(), r); };
  // meadow: ground with soft patches, grass and flowers
  const meadow = (top, o = {}) => { const c = o.col || ['#B9BE66', '#93AE52', '#86A34A'];
    band(x => top(x) - 24 - 8 * Math.sin(x / 90), c[0]); band(top, c[1]); band(x => top(x) + 260 + 40 * Math.sin(x / 260), c[2]);
    scatter(31, -3600, 3600, -120, 700, 70, (x, y, k) => fill(ell(x, y, 120 + k * 220, 14 + k * 26), 'rgba(255,240,160,.09)'));
    scatter(32, -3600, 3600, -200, 800, o.n ?? 320, (x, y, k) => { if (y > top(x) + 40) tuft(x, y, .5 + k * .7, k > .5 ? '#6E8F3E' : '#5E8240'); });
    scatter(33, -3600, 3600, -190, 700, o.f ?? 110, (x, y, k) => { if (y > top(x) + 50) flower(x, y, .5 + k * .55, k > .7 ? '#FFD3DF' : '#FFFDF6'); });
  };
  const hills = (seed, base, amp, col, trees) => { const r = rnd(seed); const top = x => base - amp * (.5 + .5 * Math.sin(x / 430 + seed)) - amp * .35 * Math.sin(x / 170 + seed * 2); if (trees) for (let x = -2900; x < 2900; x += 130 + r() * 170) fill(cloud(x, top(x) - 20, 240 + r() * 190, 150 + r() * 110, seed + (x + 3000 | 0), 8), trees[r() > .5 ? 0 : 1]); band(top, col, -3000, 3000); };
  const farHills = (base, col, trees, seed = 5, bottom = 200) => ({ p: .25, res: .8, box: [-2600, base - 430, 2600, bottom], draw: () => hills(seed, base, 90, col, trees) });
  const skyClouds = { p: .08, res: .6, box: [-1900, -1450, 1900, -850], draw: () => { for (const [x, y, w] of [[-1500, -1020, 420], [-640, -1190, 330], [180, -1300, 260], [760, -1080, 430], [1520, -1230, 350]]) { fill(cloud(x, y, w, 80, 7, 7), 'rgba(255,252,246,.7)'); fill(cloud(x + 90, y + 22, w * .7, 50, 9, 6), 'rgba(255,244,236,.6)'); } } };
  // grasses and leaves close to the lens, kept below the ground line
  const front = (cols, seed = 61) => ({ p: 1.15, res: 1, box: [-3400, 80, 3400, 900], draw: () => { const r = rnd(seed); for (let x = -3300; x < 3300; x += 330 + r() * 420) { const y = 400 + r() * 110; for (let i = 0; i < 5; i++) tuft(x + i * 55 - 110 + r() * 30, y + r() * 60, 1.5 + r() * 1.3, cols[i % 2]); if (r() > .5) flower(x + 60, y - 60, 1.5); } } });

  // ---------- live movers ----------
  const tufts = (seed, y0, y1, s, cols, n = 16) => ({ p: 1, live: (t, a, b) => scatter(seed, -2900, 2900, y0, y1, n * 3, (x, y, k) => { if (x > a - 90 && x < b + 90) tuft(x, y, s * (.8 + k * .5), cols[k > .5 ? 1 : 0], Math.sin(t * 1.6 + x / 130) * 6); }) });
  const drift = (seed, n, color, rx, ry, speed) => ({ p: 1, live: (t, a, b) => { const span = b - a + 200, r = rnd(seed); g.fillStyle = color; for (let i = 0; i < n; i++) { const x0 = r() * 6000, y0 = r() * 1700, k = .6 + r() * .8, ph = r() * 6.28; const x = a - 100 + (((x0 + t * 34 * k + Math.sin(t * .9 + ph) * 40 - a) % span) + span) % span, y = -1500 + (y0 + t * speed * k) % 1700; g.beginPath(); g.ellipse(x, y, rx * k, ry * k, ry === rx ? 0 : ph + t * 1.4 * k, 0, 7); g.fill(); } } });
  const glints = (p, y0, y1) => ({ p, live: (t, a, b) => { g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.7)'; const r = rnd(10); for (let i = 0; i < 150; i++) { const x = -2400 + r() * 4800, v = r(), y = y0 + v * (y1 - y0), ph = r() * 6.28, w = (30 + r() * 70) * (.5 + v), s = Math.sin(t * 1.3 + ph); if (x < a - 200 || x > b + 200 || s < -.3) continue; const q = Math.sin(t * .9 + ph) * 22, m = w * (.55 + .45 * s); g.lineWidth = 2 + 3.5 * v; g.beginPath(); g.moveTo(x + q - m, y); g.lineTo(x + q + m, y); g.stroke(); } } });

  // ---------- grove ----------
  const canopy = []; { const r = rnd(21); for (let i = 0; i < 150; i++) { const u = r(), x = -1450 + u * 2900, e = 1 - Math.pow(Math.abs(u * 2 - 1), 2.4); canopy.push([x, -1010 - 150 * (1 - e) - r() * 620 * e + 70 * Math.sin(x / 170), Math.PI / 2 + (r() - .5) * 1.7, 100 + r() * 70, r()]); } canopy.sort((a, b) => a[1] - b[1]); }
  const kBall = (x, y, r) => { const p = new Path2D(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; p.addPath(ell(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86, r * .19)); } p.addPath(ell(x, y, r * .9)); fill(p, '#F6DF7C'); fill(ell(x + 3, y + 3, r * .78), '#EFCB55'); for (let i = 0; i < 18; i++) { const a = i * 2.4, q = Math.sqrt(i / 18) * r * .8; fill(ell(x + Math.cos(a) * q, y + Math.sin(a) * q, r * .1), '#FFF3BE'); } };
  function kadamba(dx) { place(dx, 0, 0, 1, 1, () => {
    fill(ell(-420, 30, 420, 40), 'rgba(50,80,40,.3)');
    const trunk = tube([[-452, 34, 168], [-425, -110, 112], [-350, -380, 88], [-215, -680, 80], [30, -920, 66], [380, -1120, 34]], { flat0: 1 }), b1 = tube([[-250, -620, 62], [-400, -880, 50], [-620, -1100, 30]]), roots = [tube([[-520, -30, 60], [-620, 34, 26], [-690, 48, 6]]), tube([[-380, -20, 60], [-270, 40, 26], [-200, 52, 6]])];
    shape([trunk, b1, ...roots], '#8B5739', 4.5); inside(trunk, null, () => { fill(tube([[-540, 40, 50], [-510, -110, 40], [-425, -380, 30], [-285, -680, 26], [-20, -930, 20]]), '#74452C'); for (const [o, s] of [[-20, 0], [34, .3], [66, .1]]) ink([[-440 + o, 20 - s * 200], [-400 + o * .8, -200], [-310 + o * .7, -450], [-200 + o * .6, -650]], 4, '#5F3722', .1, .1); });
    fill(cloud(0, -1330, 3000, 900, 3, 13), '#3E6B3F');
    for (const [x, y, a, l, c] of canopy) leaf(x, y, a, l, c < .34 ? '#355F39' : c < .7 ? '#4C7F43' : '#5F954A', c < .34 ? '#2B4F30' : '#77A955');
    [[-900, -960], [-560, -1000], [-90, -935], [230, -985], [560, -925], [860, -985], [-1180, -1030], [1130, -1040]].forEach(([x, y]) => { for (const a of [-.5, .35, 1.2, 2.1, 3]) leaf(x, y - 24, a, 118, a > 1 ? '#5F954A' : '#6CA353', '#3F713C'); kBall(x, y + 26, 38); });
  }); }
  const groveTop = x => -300 + 22 * Math.sin(x / 310) + 12 * Math.sin(x / 127 + 1);
  const petals = () => drift(91, 34, 'rgba(255,214,222,.9)', 11, 6, 55);
  const grove = () => [
    skyClouds,
    farHills(-560, '#9CC0A8', ['#7FA892', '#8DB39D']),
    { p: .55, res: 1, box: [-2900, -1150, 2900, 150], draw: () => { const r = rnd(41); for (let x = -2800; x < 2800; x += 230 + r() * 260) smallTree(x, -330 - r() * 30, .75 + r() * .45, x + 3000 | 0, '#79A67A', '#8DB884', '#8A7660'); hills(9, -300, 30, '#A6BE6E'); } },
    { p: 1, res: 1.4, box: [-3600, -2100, 3600, 900], draw: () => {
      meadow(groveTop);
      for (const [x, s, sd] of [[-3100, 1.5, 4], [-2150, 1.7, 12], [1780, 1.55, 18], [2650, 1.8, 25], [3300, 1.4, 31]]) smallTree(x, groveTop(x) + 70, s, sd, '#4C7F43', '#5F954A', '#7A5A3C');
      for (const [x, s] of [[-2600, .9], [-1500, .75], [1250, .85], [2200, .6]]) bush(x, groveTop(x) + 90, s, x + 5000);
      kadamba(100); } },
    tufts(51, -120, 0, .65, ['#6E8F3E', '#5E8240']), 'world',
    tufts(52, 120, 320, 1.15, ['#55793A', '#4B7038']), petals(),
    front(['#4F7336', '#416531'])
  ];

  // ---------- river ----------
  const bankTop = x => -235 + 16 * Math.sin(x / 290) + 9 * Math.sin(x / 110 + 2);
  function ghat() { // broad stone steps with a small domed pavilion, standing at the water's edge
    fill(ell(1620, -150, 720, 46), 'rgba(50,70,50,.25)');
    for (let i = 0; i < 6; i++) { const x = 1060 + i * 85, y = -185 - i * 58, w = 1150 - i * 130; round(x, y, w, 62, 6, i % 2 ? '#C9B79C' : '#D3C2A6'); round(x - 8, y - 12, w + 16, 18, 7, '#EADCC0'); for (let k = x + 90; k < x + w - 20; k += 150) rect(k + (i % 2) * 60, y + 12, 4, 46, 'rgba(120,95,70,.3)'); }
    const bx = 1810, by = -486;
    round(bx - 200, by - 30, 400, 36, 6, '#B9A288');
    for (const x of [-160, -60, 60, 160]) { round(bx + x - 16, by - 270, 32, 245, 8, '#E8D5B7'); rect(bx + x + 4, by - 270, 12, 245, '#C9B08F'); round(bx + x - 26, by - 285, 52, 22, 5, '#B9A288'); }
    round(bx - 215, by - 325, 430, 44, 8, '#D9C3A2'); rect(bx - 215, by - 295, 430, 12, '#B5523F');
    fill(blob([[bx - 165, by - 322], [bx - 150, by - 420], [bx - 70, by - 478], [bx, by - 520], [bx + 70, by - 478], [bx + 150, by - 420], [bx + 165, by - 322], [bx, by - 312]]), '#D98E5F');
    fill(tube([[bx, by - 505, 16], [bx, by - 570, 4]]), '#B9793F'); fill(ell(bx, by - 540, 17), '#F0C25A');
  }
  const river = () => [
    skyClouds,
    farHills(-700, '#9CC0A8', ['#7FA892', '#8DB39D'], 6, -430),
    { p: .45, res: 1, box: [-2700, -1250, 2700, -380], draw: () => { const r = rnd(44); for (let x = -2600; x < 2600; x += 210 + r() * 250) smallTree(x, -520 - r() * 20, .6 + r() * .45, x + 3100 | 0, '#6E9C6B', '#85B27C', '#8A7660'); hills(2, -505, 26, '#A6BE6E'); } },
    { p: .6, res: .8, box: [-2900, -500, 2900, 60], draw: () => { rect(-2900, -495, 5800, 560, grad(0, -495, 0, -120, ['#BFD8DC', '#8DB7CC', '#6D9CBC'])); scatter(12, -2800, 2800, -470, -150, 120, (x, y, k) => fill(ell(x, y, 60 + k * 150, 3 + k * 4), k > .5 ? 'rgba(90,140,120,.28)' : 'rgba(255,255,255,.3)')); for (let x = -2900; x < 2900; x += 70) fill(ell(x, -495, 60, 11), '#8FAE66');
      for (const [x, y, s] of [[-900, -300, 1], [-780, -260, .7], [-990, -255, .8], [360, -340, .7], [460, -320, .5]]) { fill(ell(x, y, 52 * s, 15 * s), '#5E9060'); for (const a of [-.9, -.3, .3, .9]) fill(ell(x + a * 24 * s, y - 16 * s, 9 * s, 22 * s, a * .7), '#F4AFC0'); fill(ell(x, y - 12 * s, 9 * s, 18 * s), '#FBD0DA'); } } },
    glints(.6, -460, -180),
    { p: 1, res: 1.4, box: [-3600, -1400, 3600, 900], draw: () => {
      band(x => bankTop(x) - 34 - 6 * Math.sin(x / 70), '#D9C08C');
      meadow(bankTop, { col: ['#E1C793', '#93AE52', '#86A34A'], n: 280 });
      ghat();
      for (const [x, s, sd] of [[-1650, 1.6, 8], [-2500, 1.8, 14], [-3300, 1.5, 22], [2750, 1.75, 27], [3350, 1.5, 33]]) smallTree(x, bankTop(x) + 80, s, sd, '#4C7F43', '#5F954A', '#7A5A3C');
      for (const [x, y, w] of [[-1150, -190, 210], [-990, -180, 110], [-200, -225, 90], [720, -200, 150]]) rock(x, y, w, w * .5, '#D2C6AE', '#A99C88');
      bush(-2050, bankTop(-2050) + 110, .8); bush(2400, bankTop(2400) + 120, .7, 5);
      scatter(14, -1400, 900, -250, -215, 26, (x, y, k) => tuft(x, bankTop(x) - 6, .5 + k * .7, '#7E9A4A')); } },
    tufts(53, -110, 0, .6, ['#6E8F3E', '#5E8240'], 10), 'world',
    tufts(54, 130, 320, 1.1, ['#55793A', '#4B7038'], 10), petals(),
    front(['#4F7336', '#416531'], 62)
  ];

  // ---------- courtyard ----------
  const yardTop = x => -285 + 8 * Math.sin(x / 260);
  const roof = (cx, y, w, h) => { const top = y - h, q = blob([[cx - w / 2, y], [cx - w * .3, y - h * .66], [cx - w * .1, top], [cx + w * .1, top], [cx + w * .3, y - h * .66], [cx + w / 2, y], [cx, y + 16]]); fill(q, '#C79A52'); inside(q, null, () => { const r = rnd(cx + 9000 | 0); for (let i = 0; i < 230; i++) { const u = r() - .5, v = r(), x = cx + u * w * (.2 + .9 * v), yy = top + v * h; fill(tube([[x, yy, 5], [x + u * 70, yy + 60, 1]]), ['#D9B267', '#AE8242', '#E5C57C'][i % 3]); } rect(cx - w / 2, y - 14, w, 34, 'rgba(120,80,35,.3)'); }); for (let x = cx - w / 2 + 14; x < cx + w / 2; x += 30) fill(tube([[x, y - 8, 9], [x + 3, y + 26, 2]]), '#B98C48'); fill(tube([[cx - w * .11, top + 8, 17], [cx + w * .11, top + 8, 17]]), '#A3773C'); };
  const border = (x, y, w) => { rect(x, y, w, 44, '#B55236'); for (let k = x + 4; k < x + w - 36; k += 46) { P('#FBF0D8', [k, y + 38], [k + 20, y + 8], [k + 40, y + 38]); fill(ell(k + 43, y + 13, 6), '#F5C23C'); } rect(x, y - 8, w, 9, '#FBF0D8'); rect(x, y + 43, w, 9, '#FBF0D8'); };
  function hut(cx, y, w, h, wall, door = 0) {
    fill(ell(cx, y + 6, w * .58, 24), 'rgba(110,70,40,.25)');
    round(cx - w / 2, y - h, w, h, 18, wall); rect(cx + w * .32, y - h, w * .18 - 6, h - 6, 'rgba(120,70,40,.14)');
    border(cx - w / 2, y - 110, w);
    const dx = cx + door; fill(blob([[dx - 85, y + 4], [dx - 86, y - 190], [dx - 55, y - 262], [dx, y - 282], [dx + 55, y - 262], [dx + 86, y - 190], [dx + 85, y + 4], [dx, y + 8]]), '#FBF0D8');
    round(dx - 62, y - 245, 124, 248, [60, 60, 4, 4], '#6A4330'); rect(dx - 3, y - 225, 6, 225, '#55351F');
    for (const s of [-1, 1]) { const wx = dx + s * w * .3; if (Math.abs(wx - cx) > w * .42) continue; round(wx - 50, y - 268, 100, 92, 14, '#FBF0D8'); round(wx - 38, y - 256, 76, 68, 8, '#6A4330'); for (const k of [-13, 13]) rect(wx + k - 4, y - 256, 8, 68, '#B98C55'); for (let i = -2; i <= 2; i++) fill(ell(wx + i * 20, y - 292 - (2 - Math.abs(i)) * 7, 7), '#B55236'); }
    roof(cx, y - h + 40, w * 1.24, h * .8);
  }
  const pot = (x, y, s, c = '#B86A42', hung) => place(x, y, 0, s, s, () => { if (!hung) fill(ell(0, 2, 66, 12), 'rgba(100,60,35,.28)'); fill(blob([[-28, 0], [-62, -40], [-56, -88], [-26, -108], [26, -108], [56, -88], [62, -40], [28, 0]]), c); fill(blob([[24, -6], [52, -42], [46, -86], [30, -98], [36, -50]]), 'rgba(90,40,25,.22)'); fill(ell(-30, -66, 9, 22, .4), 'rgba(255,225,190,.45)'); round(-30, -126, 60, 22, 7, c); round(-38, -134, 76, 14, 7, '#9C5234'); rect(-58, -76, 116, 9, '#FBF0D8'); for (let k = -44; k <= 44; k += 22) fill(ell(k, -52, 5), '#FBF0D8'); });
  const wallRun = (x0, x1, y) => { fill(ell((x0 + x1) / 2, y + 4, (x1 - x0) / 2, 14), 'rgba(110,70,40,.22)'); round(x0, y - 120, x1 - x0, 122, 14, '#CF9A6A'); round(x0 - 10, y - 138, x1 - x0 + 20, 34, 16, '#E4B988'); for (let k = x0 + 45; k < x1 - 30; k += 84) { fill(ell(k, y - 58, 15), '#FBF0D8'); fill(ell(k, y - 58, 7), '#B55236'); } };
  function tulsi(x, y) { fill(ell(x, y + 6, 140, 20), 'rgba(100,60,35,.28)'); round(x - 105, y - 36, 210, 40, 8, '#B9764C'); round(x - 76, y - 170, 152, 140, 8, '#D98E5F'); round(x - 98, y - 200, 196, 40, 9, '#B55236'); round(x - 40, y - 138, 80, 86, [40, 40, 4, 4], '#FBF0D8'); flower(x, y - 92, 1.5, '#E77A4E');
    const r = rnd(8); for (let i = 0; i < 9; i++) { const a = (i - 4) * .14, h = 120 + r() * 80; fill(tube([[x + a * 60, y - 196, 6], [x + a * 190, y - 196 - h, 2]]), '#5C7A3C'); for (let k = 0; k < 7; k++) { const u = (k + 1) / 7, px = x + a * (60 + 130 * u), py = y - 196 - h * u; for (const s of [-1, 1]) leaf(px, py, -Math.PI / 2 + s * 1.05 + a, 34 + r() * 14, k % 2 ? '#5F954A' : '#4C7F43'); } } }
  function potTree() { // neem tree whose branch carries the hanging butter pot at (700, -900)
    fill(ell(1420, -172, 260, 30), 'rgba(100,60,35,.28)');
    fill(tube([[1430, -168, 95], [1400, -460, 68], [1390, -800, 56], [1420, -1150, 40]], { flat0: 1 }), '#7A5A3C'); for (const d of [-1, 1]) fill(tube([[1430 + d * 50, -215, 42], [1430 + d * 130, -175, 14], [1430 + d * 175, -166, 3]]), '#7A5A3C');
    fill(tube([[1400, -850, 44], [1100, -1090, 32], [820, -1130, 23], [580, -1105, 10]]), '#7A5A3C');
    fill(tube([[1400, -430, 60], [1415, -800, 14]]), '#664A31');
    for (const [x, y, w, h, c] of [[1460, -1400, 900, 520, '#4C7F43'], [1000, -1330, 560, 300, '#4C7F43'], [1720, -1250, 520, 330, '#3E6B3F'], [1330, -1480, 560, 300, '#5F954A']]) fill(cloud(x, y, w, h, x, 10), c);
    scatter(19, 850, 1900, -1560, -1180, 110, (x, y, k) => leaf(x, y, 1.2 + k * .8, 70 + k * 40, k > .5 ? '#6CA353' : '#548A47', '#3F713C'));
  }
  // the butter pot hangs in front of the painted tree, so a film can swing it. a = angle, y = bottom of the pot, front = only the part that hides a hand
  const hangPot = (a = 0, y = -960) => place(700, -1118, a, 1, 1, () => { const d = y + 1118; for (const k of [-1, 1]) ink([[0, 0], [k * 26, d - 150], [k * 40, d - 118]], 9, '#8E6A3E', 1, 1); pot(0, d, .95, '#B86A42', 1); for (const k of [-1, 1]) ink([[k * 52, d - 84], [k * 34, d - 14], [0, d + 10]], 8, '#8E6A3E', 1, 1); fill(blob([[-33, d - 124], [-16, d - 143], [6, d - 135], [28, d - 142], [36, d - 120], [22, d - 112], [14, d - 94], [6, d - 114], [-22, d - 112]]), '#FFF8E4'); });
  const courtyard = () => [
    skyClouds,
    farHills(-660, '#B3C7A0', ['#8FB291', '#9DBD99'], 8),
    { p: .6, res: .9, box: [-2900, -1150, 2900, 150], draw: () => { const r = rnd(47); for (let x = -2800; x < 2800; x += 260 + r() * 300) { if (r() > .5) smallTree(x, -310, .8 + r() * .4, x + 3300 | 0, '#79A67A', '#8DB884', '#8A7660'); else { round(x - 120, -470, 240, 190, 10, '#D9B593'); P('#C4A066', [x - 170, -455], [x - 40, -600], [x + 40, -600], [x + 170, -455]); round(x - 30, -390, 60, 100, [30, 30, 0, 0], '#8E6A52'); } } hills(4, -290, 18, '#D8B48A'); } },
    { p: 1, res: 1.4, box: [-3600, -1800, 3600, 900], draw: () => {
      band(x => yardTop(x) - 16, '#E9C796'); band(yardTop, '#D9AC7C'); band(x => 190 + 40 * Math.sin(x / 300), '#CE9F70');
      scatter(34, -3500, 3500, -230, 700, 90, (x, y, k) => fill(ell(x, y, 110 + k * 200, 14 + k * 24), k > .5 ? 'rgba(255,232,190,.2)' : 'rgba(150,95,55,.09)'));
      scatter(35, -3500, 3500, -230, 800, 420, (x, y, k) => fill(ell(x, y, 5 + k * 9, 3 + k * 4), k > .5 ? '#B98C62' : '#EBCBA0'));
      for (const [a, b] of [[-3600, -2650], [-1900, -1500], [-640, 160], [800, 1180], [1750, 2050], [2900, 3600]]) wallRun(a, b, yardTop(a) + 30);
      bush(-260, yardTop(0) - 40, .42); bush(200, yardTop(0) - 40, .3, 4);
      hut(-2300, -255, 640, 430, '#E2B48A'); hut(-1070, -250, 760, 470, '#EBC49A', -80); hut(470, -262, 560, 400, '#E2B48A', 40); hut(2460, -255, 720, 450, '#EBC49A', -90);
      potTree();
      for (const [x, y, s] of [[-1520, -160, 1.15], [-1400, -135, .8], [-640, -190, .9], [820, -200, 1], [940, -175, .72], [1900, -160, 1.2], [2030, -130, .8], [-2720, -150, 1], [3000, -150, 1.1]]) pot(x, y, s);
      tulsi(-520, -110);
      for (const [x, y] of [[-3050, -100], [-1850, 90], [1500, 60], [2800, 120], [-900, 330], [1100, 420], [200, 600]]) { tuft(x, y, .8, '#8E9A4E'); tuft(x + 60, y + 14, .6, '#7E8C44'); flower(x + 100, y + 6, .6); } } },
    'world',
    drift(93, 24, 'rgba(255,196,70,.9)', 10, 6, 50),
    front(['#7C8A3E', '#66783A'], 63)
  ];

  // ---------- kailash ----------
  function peak(x, base, w, h, s, lit, shade) { const r = rnd(s), side = (dx, n = 7) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1); return [x + dx * w / 2 * u + (r() - .5) * w * .05, base - h * (1 - Math.pow(u, .85)) + (r() - .5) * h * .07]; });
    const lf = side(-1), rt = side(1), tip = [x, base - h]; P(lit, [x - w / 2, base], ...lf.slice().reverse(), tip, ...rt, [x + w / 2, base]);
    const ridge = [.18, .34, .52, .7, .86, 1].map((u, i) => [x + (i % 2 ? .02 : .12) * w * u + (r() - .5) * w * .04, base - h + h * u]); P(shade, tip, ...rt, [x + w / 2, base], ...ridge.slice().reverse());
    for (let i = 0; i < 4; i++) { const a = lf[i + 1], k = .12 + r() * .1; P(shade, a, [a[0] + w * .03, a[1] + h * k], [a[0] + w * .09, a[1] + h * k * 1.7], [a[0] + w * .04, a[1] + h * .04]); }
  }
  const range = (seed, base, wMin, hMin, lit, shade, span) => { const r = rnd(seed); for (let x = -span; x < span; x += wMin * (.4 + r() * .3)) peak(x, base, wMin * (1 + r() * .7), hMin * (.65 + r() * .5), x + 7000 + seed | 0, lit, shade); };
  const pine = (x, y, s) => place(x, y, 0, s, s, () => { fill(ell(0, 4, 130, 16), 'rgba(90,105,160,.3)'); round(-18, -110, 36, 112, 6, '#6B4C42'); for (let i = 0; i < 5; i++) { const by = -80 - i * 100, w = 170 - i * 27; P('#3F6A62', [-w, by], [-w * .2, by - 110], [0, by - 165], [w * .2, by - 110], [w, by], [w * .5, by - 14], [0, by + 6], [-w * .5, by - 14]); P('#345750', [0, by - 165], [w * .2, by - 110], [w, by], [w * .5, by - 14], [0, by + 6]); fill(blob([[-w * .62, by - 40], [-w * .2, by - 108], [0, by - 160], [w * .2, by - 108], [w * .55, by - 46], [w * .2, by - 74], [-w * .1, by - 60], [-w * .3, by - 76]]), '#F2F1FA'); } });
  const snowTop = x => -290 + 26 * Math.sin(x / 330) + 14 * Math.sin(x / 140 + 2);
  const kailash = () => [
    skyClouds,
    { p: .12, res: .8, box: [-2400, -1350, 2400, -100], draw: () => { range(3, -330, 900, 620, '#EBCBD3', '#B3A3C8', 2500); peak(150, -330, 1500, 940, 88, '#FBE3DC', '#AFA0C9'); } },
    { p: .3, res: .9, box: [-2600, -1100, 2600, 100], draw: () => { range(17, -250, 720, 450, '#D8D3EA', '#989BC4', 2700); const r = rnd(3); for (let x = -2600; x < 2600; x += 180 + r() * 200) fill(cloud(x, -300 - r() * 40, 380, 120, x + 4000 | 0, 8), 'rgba(248,232,238,.9)'); rect(-2600, -300, 5200, 400, '#EDDFEA'); } },
    { p: .6, res: 1, box: [-3000, -800, 3000, 150], draw: () => { range(29, -230, 620, 230, '#E4E6F4', '#A9B0D4', 3000); hills(6, -260, 40, '#D5DBEF'); } },
    { p: 1, res: 1.4, box: [-3600, -1200, 3600, 900], draw: () => {
      band(x => snowTop(x) - 18, '#FFF8F6'); band(snowTop, '#E6EBF8'); band(x => 230 + 50 * Math.sin(x / 270), '#D8DFF2'); band(x => 620 + 40 * Math.sin(x / 190), '#C9D2EC');
      scatter(36, -3500, 3500, -220, 700, 80, (x, y, k) => fill(ell(x, y, 100 + k * 240, 10 + k * 22), k > .5 ? 'rgba(255,255,255,.6)' : 'rgba(150,165,215,.16)'));
      for (const [x, s] of [[-3250, 1.3], [-2500, 1], [-2260, 1.4], [-1420, 1.2], [-1220, .75], [1330, 1.05], [1560, 1.4], [2500, .9], [3150, 1.3]]) pine(x, snowTop(x) + 90, s);
      for (const [x, y, w] of [[-1680, -130, 320], [-960, -200, 190], [-800, -185, 100], [880, -190, 250], [1900, -120, 380], [-2850, -100, 260], [2850, -140, 220]]) { fill(ell(x, y + 6, w * .6, w * .09), 'rgba(100,115,170,.25)'); rock(x, y, w, w * .55); fill(blob([[x - w * .28, y - w * .44], [x - w * .08, y - w * .57], [x + w * .2, y - w * .5], [x + w * .28, y - w * .4], [x, y - w * .45]]), '#FFFAFA'); }
      // stone seat: flat top at y = -90
      fill(ell(0, 14, 270, 34), 'rgba(90,105,165,.3)');
      fill(poly([[-190, -78], [-212, -34], [-176, 16], [-40, 26], [150, 20], [210, -20], [188, -80]]), '#938FA2'); P('#7F7B92', [50, -70], [188, -80], [210, -20], [150, 20], [80, 22]); round(-194, -90, 386, 26, 12, '#C3BFC9');
      for (const [x, y] of [[-215, 14], [200, 10]]) fill(cloud(x, y, 130, 40, 5, 6), '#F4F6FD'); } },
    'world',
    drift(94, 90, 'rgba(255,255,255,.92)', 6, 6, 70),
    { p: 1.15, res: 1, box: [-3400, 250, 3400, 900], draw: () => { const r = rnd(66); for (let x = -3200; x < 3300; x += 600 + r() * 600) { const y = 520 + r() * 90, w = 260 + r() * 180; fill(ell(x, y + 6, w * .66, 26), 'rgba(100,115,170,.28)'); rock(x, y, w, w * .5); fill(blob([[x - w * .3, y - w * .39], [x - w * .1, y - w * .52], [x + w * .2, y - w * .46], [x + w * .3, y - w * .35], [x, y - w * .4]]), '#FFFAFA'); rock(x + w * .55, y + 14, w * .4, w * .22); } } }
  ];

  // ---------- sky ----------
  const SKIES = {
    grove: [['#A9D4EA', '#D8ECE6', '#FFF2D2'], ['#C9AFC8', '#FBC9AE', '#FFDA9C']], river: [['#A6D2EC', '#D6EBEA', '#FFF2D6'], ['#B9A6CC', '#F9C0AE', '#FFD596']],
    courtyard: [['#A8D6EC', '#DCEDE2', '#FFF0CC'], ['#CDB0C0', '#FDC9A4', '#FFD78E']], kailash: [['#8F9FD6', '#E3BEDA', '#FFDCC4'], ['#8E7FB8', '#F0A8A6', '#FFC68A']] };
  const NIGHT = ['#1B2350', '#33457C', '#6B74A8'];
  const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  function sky(name, store, light) {
    const key = Math.round(light * 50); if (store.key === key) return store.c; store.key = key; store.c = store.c || canvas(W, H);
    const e = clamp(light), n = clamp(light - 1), [day, eve, dark = NIGHT, own] = SKIES[name];
    return paint(store.c, () => {
      rect(0, 0, W, H, grad(0, 0, 0, 760, day.map((c, i) => hex(hex(c, eve[i], e), dark[i], n))));
      if (own) return own(e, n);
      const sx = 1480, sy = lerp(180, 330, e), glow = g.createRadialGradient(sx, sy, 40, sx, sy, 430); glow.addColorStop(0, `rgba(255,238,175,${.7 * (1 - n)})`); glow.addColorStop(1, 'rgba(255,238,175,0)'); rect(0, 0, W, H, glow);
      g.globalAlpha = 1 - n; fill(ell(sx, sy, 80 + 20 * e), hex('#FFFBE0', '#FFE7A0', e));
      g.globalAlpha = n; scatter(71, 0, W, 0, 640, 170, (x, y, k) => fill(ell(x, y, 1 + k * 2.2), '#FFFBEA')); fill(ell(sx, 210, 62), '#FFF6D8'); fill(ell(sx - 26, 196, 52), hex(day[0], NIGHT[0], 1)); g.globalAlpha = 1;
    });
  }
  // multiply tint over the whole frame; white = unchanged
  function shade(light, t) {
    if (t) { const k = light < 1 ? 0 : 1, u = light - k, c = t[k].map((v, i) => hex(v, t[k + 1][i], u)); g.globalCompositeOperation = 'multiply'; rect(0, 0, W, H, grad(0, 0, 0, H, c)); g.globalCompositeOperation = 'source-over'; return; }
    const e = clamp(light), n = clamp(light - 1); if (e < .01) return;
    const mixc = (a, b, c) => hex(hex(a, b, e), c, n);
    g.globalCompositeOperation = 'multiply'; rect(0, 0, W, H, grad(0, 0, 0, H, [mixc('#FFFFFF', '#F3D3D6', '#6470B4'), mixc('#FFFFFF', '#FFDDB0', '#7681BC'), mixc('#FFFFFF', '#F6C596', '#6A74AE')])); g.globalCompositeOperation = 'source-over';
  }

  // ---------- building ----------
  const probe = () => { const c = canvas(64, 64); c.getContext('2d', { willReadFrequently: true }); return c; };
  function bake(layer) {
    const [x0, y0, x1, y1] = layer.box, res = layer.res, pw = Math.ceil((x1 - x0) * res), ph = Math.ceil((y1 - y0) * res), tiles = [], test = probe(), tg = test.getContext('2d');
    for (let j = 0; j < ph; j += T) for (let i = 0; i < pw; i += T) {
      const w = Math.min(T, pw - i) + PAD, h = Math.min(T, ph - j) + PAD, c = paint(canvas(w, h), () => { g.setTransform(res, 0, 0, res, -x0 * res - i, -y0 * res - j); layer.draw(); });
      tg.clearRect(0, 0, 64, 64); tg.drawImage(c, 0, 0, 64, 64); const d = tg.getImageData(0, 0, 64, 64).data;
      let used = false; for (let k = 3; k < d.length; k += 4) if (d[k]) { used = true; break; }
      if (used) tiles.push({ c, x: x0 + i / res, y: y0 + j / res, w: w / res, h: h / res }); else c.width = c.height = 0;
    }
    return tiles;
  }
  // addPlace(name, layersFunction, { sky: [day, evening, night?, paint(e, n)?], tint: [day, evening, night] }) lets another file add a place
  addPlace = (name, layers, o = {}) => {
    if (o.sky) SKIES[name] = o.sky;
    PLACES[name] = { ...(name === 'courtyard' ? { pot: hangPot } : {}), ...(o.tint ? { tint: o.tint } : {}),
      built: null, sky: {},
      build() { if (!this.built) this.built = layers().map(l => l.draw ? { p: l.p, x0: l.box[0], x1: l.ends || l.box[2], tiles: bake(l) } : l); return this; },
      free() { for (const l of this.built || []) for (const q of l.tiles || []) q.c.width = q.c.height = 0; this.built = null; this.sky = {}; }
    };
  };
  for (const [name, layers] of Object.entries({ grove, river, courtyard, kailash })) addPlace(name, layers);
  PKIT = { rnd, rect, grad, round, P, cloud, leaf, tuft, flower, rock, band, scatter, hex, smallTree, bush, pine, range, glints, drift };

  const LAYER = [];
  scenery = (name, cam, t, o = {}) => {
    const spot = PLACES[name]; if (!spot) throw Error('unknown place: ' + name); spot.build();
    g = g || document.getElementById('c').getContext('2d');
    const light = clamp(o.light || 0, 0, 2), z = cam.z;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(sky(name, spot.sky, light), 0, 0);
    const world = (p, f) => { g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-cam.x * p, -cam.y); f(); g.restore(); };
    // lamps shine behind the people: the background gets its evening colour and the light first, then people and everything in front of them come from a picture of their own
    const lit = spot.lamps && light > .05, base = g; let over = null;
    for (const l of spot.built) {
      if (l === 'world' && lit) { shade(light, spot.tint); scLamps(spot.lamps, cam, light, t, 1); over = LAYER[0] = LAYER[0] || canvas(W, H); g = over.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); }
      if (l === 'world') { if (o.world) world(1, o.world); }
      else if (l.tiles) { const ox = 960 - z * cam.x * l.p, oy = 540 - z * cam.y; for (const q of l.tiles) { const x = ox + z * q.x, y = oy + z * q.y, w = z * q.w, h = z * q.h; if (x < W && y < H && x + w > 0 && y + h > 0) g.drawImage(q.c, x, y, w, h); }
        // no place ends: past its edge a layer goes on as its own mirror image, then as itself again, so somebody can run as far as he likes
        const wide = l.x1 - l.x0, k0 = Math.floor((cam.x * l.p - 960 / z - l.x0) / wide), k1 = Math.floor((cam.x * l.p + 960 / z - l.x0) / wide);
        for (let k = k0; k <= k1; k++) if (k) { const flip = k & 1, mx = flip ? ox + z * (l.x0 + l.x1 + k * wide) : ox + z * k * wide; g.save(); g.beginPath(); g.rect(Math.floor(ox + z * (l.x0 + k * wide)), 0, Math.ceil(z * wide) + 1, H); g.clip(); g.translate(mx, 0); if (flip) g.scale(-1, 1); for (const q of l.tiles) { const y = oy + z * q.y, h = z * q.h; if (y < H && y + h > 0) g.drawImage(q.c, z * q.x, y, z * q.w, h); } g.restore(); } }
      else world(l.p, () => l.live(t, cam.x * l.p - 960 / z, cam.x * l.p + 960 / z, light));
    }
    if (!over) { shade(light, spot.tint); return; }
    const c = LAYER[1] = LAYER[1] || canvas(W, H); g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; rect(0, 0, W, H, '#000'); g.drawImage(over, 0, 0); shade(light, spot.tint);
    g = base; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.drawImage(over, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-over'; scLamps(spot.lamps, cam, light, t, .3);
  };
})();
