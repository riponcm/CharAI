// The churning of the ocean of milk: places svarga, ocean, deep and the great beings (EPIC). Needs ink.js, places.js; HELD needs body.js.
// Everything depends only on the arguments (t, pull ...): frames can be drawn in any order.
const EPIC = {};
(() => {
const { rnd, rect, grad, round, P, cloud, leaf, rock, scatter, hex } = PKIT;
const TAU = Math.PI * 2, sm = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const union = (list, c, w = 5.5) => shape(list, c, w);
const stroke = (pts, w, c) => line(curve(pts), w, c);
const glowAt = (x, y, r, c, a) => { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, c); s.addColorStop(.35, c + '99'); s.addColorStop(1, c + '00'); const k = g.globalAlpha; g.globalAlpha = k * a; g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = k; };
const alpha = (a, f) => { const k = g.globalAlpha; g.globalAlpha = k * a; f(); g.globalAlpha = k; };
const puffs = (x, y, w, h, s, n, c, lw = 4.5, edge) => { const r = rnd(s), l = [ell(x, y, w * .5, h * .42)]; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; l.push(ell(x + u * w * .42, y - h * .22 * (1 - u * u) - r() * h * .1, w * (.11 + .05 * r()), h * (.3 + .14 * r()) * (1 - .35 * u * u))); } if (!edge) return union(l, c, lw); for (const p of l) line(p, 2 * lw, edge); for (const p of l) fill(p, c); };
const star = (x, y, r, c) => fill(poly([[x, y - r], [x + r * .25, y - r * .25], [x + r, y], [x + r * .25, y + r * .25], [x, y + r], [x - r * .25, y + r * .25], [x - r, y], [x - r * .25, y - r * .25]]), c);
const lotus = (x, y, s, c = '#F29BB4', d = '#D9708F') => place(x, y, 0, s, s, () => { for (const [a, l] of [[-1.25, 46], [1.25, 46], [-.75, 56], [.75, 56], [-.28, 62], [.28, 62], [0, 66]]) { const p = blob([[0, 4], [-15, -l * .5], [0, -l], [15, -l * .5]]); place(0, 0, a, 1, 1, () => shape(p, Math.abs(a) > 1 ? d : c, 3)); } });

// ====================================================================== places
// ---------- svarga ----------
const dome = (x, y, w, h) => { shape(blob([[x - w * .42, y], [x - w * .56, y - h * .34], [x - w * .34, y - h * .72], [x - w * .08, y - h * .9], [x, y - h * 1.04], [x + w * .08, y - h * .9], [x + w * .34, y - h * .72], [x + w * .56, y - h * .34], [x + w * .42, y], [x, y + h * .03]]), '#F2BE45', 4); for (const k of [-.24, 0, .24]) ink([[x + k * w * 1.5, y - 4], [x + k * w * 1.6, y - h * .45], [x + k * w * .2, y - h * .9]], 5, '#C98A26', .3, .1); fill(ell(x - w * .26, y - h * .5, w * .07, h * .2, .5), '#FFE39A'); round(x - w * .48, y - 6, w * .96, 20, 8, '#E7A93A'); shape(tube([[x, y - h, 9], [x, y - h * 1.35, 3]]), '#F2BE45', 3); shape(ell(x, y - h * 1.2, w * .06), '#F2BE45', 3); };
const column = (x, y, w, h, c = '#FBF3E4') => { const p = poly([[x - w / 2, y], [x - w * .4, y - h], [x + w * .4, y - h], [x + w / 2, y]]); shape(p, c, 3.5); rect(x + w * .12, y - h, w * .22, h, 'rgba(190,140,90,.28)'); shape(poly([[x - w * .72, y - h - 16], [x + w * .72, y - h - 16], [x + w * .48, y - h + 6], [x - w * .48, y - h + 6]]), '#F2BE45', 3); round(x - w * .66, y - 14, w * 1.32, 20, 4, '#F2BE45'); };
const tier = (x, y, w, h, n) => { shape(poly([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]]), '#E9D3B4', 4); const s = w / n; for (let i = 0; i < n; i++) { const cx = x - w / 2 + s * (i + .5), a = s * .28; fill(blob([[cx - a, y - 4], [cx - a, y - h * .55], [cx, y - h * .82], [cx + a, y - h * .55], [cx + a, y - 4]]), '#B98A74'); } for (let i = 0; i <= n; i++) column(x - w / 2 + s * i, y, s * .17, h - 6); round(x - w / 2 - 22, y - h - 28, w + 44, 30, 6, '#FBF3E4'); rect(x - w / 2 - 22, y - h - 6, w + 44, 8, '#E7A93A'); };
function palace() {
  for (const s of [-1, 1]) { tier(s * 640, -470, 340, 180, 3); dome(s * 640, -678, 220, 170); column(s * 850, -470, 60, 330); dome(s * 850, -825, 90, 100); }
  tier(0, -470, 900, 230, 7); tier(0, -728, 560, 170, 5); for (const s of [-1, 1]) { dome(s * 370, -726, 150, 130); dome(s * 205, -924, 110, 100); }
  round(-190, -1010, 380, 90, 8, '#FBF3E4'); dome(0, -1008, 380, 300);
  for (let x = -760; x <= 760; x += 190) puffs(x, -430 + 24 * Math.sin(x), 420, 190, x + 900, 7, '#FFF0DC', 4);
}
function gate(x) { // a golden gate pillar on the cloud marble
  round(x - 110, -200, 220, 50, 10, '#F2BE45'); round(x - 90, -250, 180, 56, 8, '#FBF3E4');
  const p = poly([[x - 66, -246], [x - 54, -1030], [x + 54, -1030], [x + 66, -246]]); shape(p, '#F2BE45'); inside(p, null, () => { rect(x + 16, -1040, 60, 800, '#D79A2E'); rect(x - 40, -1040, 12, 800, '#FFE08A'); for (let y = -940; y < -300; y += 200) { rect(x - 80, y, 160, 46, '#FBF3E4'); for (let k = -48; k <= 48; k += 32) fill(ell(x + k, y + 23, 9), '#C9453F'); } });
  round(x - 96, -1070, 192, 48, 10, '#FBF3E4'); round(x - 122, -1108, 244, 44, 10, '#F2BE45'); dome(x, -1106, 150, 140);
}
function pond(x, y, w, seed) { // a floating lotus pond on a bed of cloud
  puffs(x, y + 46, w * 1.16, 110, seed, 8, '#FDE6D6', 4); shape(ell(x, y, w * .52, w * .085), '#FBF3E4'); shape(ell(x, y - 2, w * .46, w * .062), '#7FC7CE', 3.5);
  const r = rnd(seed + 3); for (let i = 0; i < 6; i++) { const px = x + (i / 5 - .5) * w * .72 + r() * 24, py = y - 6 + (r() - .5) * w * .06; shape(ell(px, py, 36, 11), '#5E9A6E', 3); if (i % 2 === 0) lotus(px + 6, py, .8 + r() * .3); }
}
const bank = (y, col, seed, p, amp = 70, lw = 4) => ({ p, res: .8, box: [-2900, y - 260, 2900, y + 420], draw: () => { const r = rnd(seed); for (let x = -2800; x < 2900; x += 330 + r() * 260) puffs(x, y + (r() - .5) * amp, 520 + r() * 300, 170 + r() * 90, x + 9000 | 0, 8, col, lw, '#D99A86'); rect(-2900, y + 20, 5800, 400, col); } });
const sparkleAir = (seed, n, col) => ({ p: 1, live: (t, a, b) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const x = -2600 + r() * 5200, y = -1500 + r() * 1300, ph = r() * TAU, s = Math.sin(t * 1.4 + ph); if (s > .2 && x > a - 20 && x < b + 20) star(x, y + Math.sin(t * .4 + ph) * 14, 6 + 14 * (s - .2), col); } } });
const driftClouds = (p, list, col, speed) => ({ p, live: (t, a, b) => { for (const [x, y, w, s] of list) { const X = ((x + t * speed + 3000) % 6000 + 6000) % 6000 - 3000; if (X + w > a && X - w < b) puffs(X, y, w, w * .24, s, 7, col, 3, 'rgba(140,100,130,.45)'); } } });
const marble = () => {
  rect(-3600, -215, 7200, 1200, '#F6E7D6'); rect(-3600, -215, 7200, 30, '#FFF6E8'); rect(-3600, 190, 7200, 800, '#EDD6C8'); rect(-3600, 188, 7200, 8, '#E7B451');
  for (const y of [-130, -20, 110]) stroke([[-3600, y], [0, y], [3600, y]], 3, 'rgba(198,150,110,.4)');
  for (let x = -3600; x <= 3600; x += 300) line(poly([[x, -185], [x * 1.3, 188]], false), 3, 'rgba(198,150,110,.4)');
  scatter(81, -3500, 3500, -190, 620, 90, (x, y, k) => ink([[x - 90 - k * 80, y], [x - 20, y - 8 - k * 12], [x + 40, y + 6], [x + 110 + k * 70, y - 4]], 4 + k * 5, k > .5 ? 'rgba(255,255,255,.8)' : 'rgba(215,165,160,.28)'));
};
addPlace('svarga', () => [
  driftClouds(.05, [[-1500, -1300, 700, 3], [200, -1500, 500, 5], [1300, -1180, 800, 8], [-500, -1050, 420, 9]], '#FFE9C9', 6),
  bank(-560, '#F7CDB4', 13, .15),
  { p: .25, res: 1, box: [-1200, -1550, 1200, -280], draw: palace },
  bank(-350, '#FBDCC4', 27, .4),
  driftClouds(.5, [[-2000, -520, 640, 31], [-300, -330, 500, 32], [1500, -470, 700, 33]], '#FFEBD6', 14),
  { p: .85, res: 1.1, box: [-3200, -520, 3200, -100], draw: () => { const r = rnd(29); for (let x = -3100; x < 3200; x += 300 + r() * 200) puffs(x, -200, 460 + r() * 200, 170 + r() * 80, x + 7000 | 0, 8, '#FFF0DF', 3.5, '#D9A08A'); pond(-900, -300, 520, 4); pond(960, -290, 560, 11); } },
  { p: 1, res: 1.3, box: [-3600, -1350, 3600, 900], draw: () => { marble(); for (const x of [-1660, 1660]) gate(x); for (const x of [-2750, 2750]) gate(x); for (const [x, y, w] of [[-2200, -150, 620], [2200, -140, 640], [-3200, -140, 500], [3200, -150, 520]]) puffs(x, y, w, 180, x + 5000, 8, '#FFF8EE'); } },
  sparkleAir(83, 60, '#FFF6CF'), 'world',
  { p: 1.15, res: .9, box: [-3400, 240, 3400, 900], draw: () => { const r = rnd(67); for (let x = -3300; x < 3400; x += 380 + r() * 300) puffs(x, 620 + r() * 80 - (Math.abs(x) > 1000 ? 110 : 0), 560 + r() * 240, 220, x + 6000 | 0, 8, '#FFF6EA', 4.5); } }
], { sky: [['#8FC3E8', '#F6DEC8', '#FFE7A8'], ['#B493C4', '#F7A995', '#FFC873'], ['#171C48', '#393A75', '#8A6FA0']], tint: [['#FFFFFF', '#FFFFFF', '#FFFFFF'], ['#F6D5DD', '#FFE0B8', '#FACB9C'], ['#6A70B8', '#8883BC', '#8A78AC']] });

// ---------- ocean of milk ----------
// one row of swell: scalloped crests that travel
function swell(t, a, b, y, amp, len, speed, col, edge, lw, bottom = 900) {
  const off = t * speed, top = [], x0 = Math.floor((a - len - off % len) / len) * len + off % len;
  for (let x = x0; x < b + len * 2; x += len) { const k = Math.round((x - off) / len), h = amp * (1 + .35 * Math.sin(k * 2.3 + y)) * (1 + .18 * Math.sin(t * 1.1 + k)); top.push([x, y], [x + len * .35, y - h * .55], [x + len * .62, y - h], [x + len * .78, y - h * .62]); }
  const s = sample(top, false, 4), p = poly([...s, [s[s.length - 1][0], bottom], [s[0][0], bottom]]); fill(p, col);
  if (lw) line(poly(s, false), lw, edge);
  for (let x = x0; x < b + len; x += len) ink([[x + len * .3, y - amp * .12], [x + len * .52, y - amp * .55], [x + len * .66, y - amp * .72]], Math.max(3, amp * .16), '#FFFFFF', .1, .4);
}
const seaStorm = light => sm(light - 1);
const milk = (light, a, b) => hex(a, b, seaStorm(light));
const ROWS = [[-322, 7, 120, 9, '#C6DCEA'], [-292, 11, 170, -14, '#D3E5EF'], [-250, 16, 230, 20, '#C2D9EA'], [-192, 22, 310, -26, '#DCEBF2'], [-115, 30, 390, 34, '#C9DEEC'], [-15, 38, 470, -40, '#E3EFF3']];
const sea = { p: 1, live: (t, a, b, light) => { const st = seaStorm(light);
  rect(a - 50, -330, b - a + 100, 1300, milk(light, '#D8E9F0', '#8E93AC'));
  ROWS.forEach(([y, amp, len, v, c], i) => swell(t, a, b, y, amp * (1 + st * .9), len, v * (1 + st), milk(light, c, ['#77789C', '#8A8DAE', '#6E6F94'][i % 3]), milk(light, i > 2 ? '#5F7FA8' : '#8FAAC6', '#3B3558'), i > 1 ? 3.5 : 2.5));
  const r = rnd(87); for (let i = 0; i < 90; i++) { const x = -2600 + r() * 5200, v = r(), y = -310 + v * 280, s = Math.sin(t * 1.5 + r() * TAU); if (s > .3 && x > a && x < b) star(x, y, (5 + 12 * v) * (s - .2), light > 1.4 ? '#B9E86B' : '#FFFFFF'); }
} };
const frontWater = (t, light) => { g.save(); const p = new Path2D(); p.rect(-432, 0, 864, 1500); g.clip(p);
  swell(t, -500, 500, 72, 22, 230, 30, milk(light, '#CFE3EF', '#7C7FA2'), milk(light, '#4F719C', '#332D50'), 5.5, 1500);
  swell(t, -500, 500, 170, 28, 300, -40, milk(light, '#BAD4E8', '#63658A'), milk(light, '#4F719C', '#332D50'), 5.5, 1500);
  swell(t, -500, 500, 320, 34, 380, 46, milk(light, '#A5C4DF', '#4B4D73'), milk(light, '#45648F', '#282440'), 5.5, 1500);
  swell(t, -500, 500, 500, 36, 420, -52, milk(light, '#93B5D6', '#383A5E'), milk(light, '#45648F', '#282440'), 5.5, 1500);
  swell(t, -500, 500, 720, 40, 460, 58, milk(light, '#82A6CC', '#2A2B4A'), milk(light, '#3D5A84', '#1E1B36'), 5.5, 1500);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) fill(ell(s * (424 - i * 25), 70 + 7 * Math.sin(t * 2.4 + i * 1.7), 24 - i * 3, 12 - i), '#FFFFFF');
  g.restore(); };
function shore(s) { // s -1 left, 1 right
  const X = v => s * v, top = [[X(3700), -40], [X(2400), -52], [X(1500), -34], [X(900), -46], [X(560), -32], [X(446), -24], [X(424), 6]];
  const cliff = [[X(442), 70], [X(418), 150], [X(450), 260], [X(430), 420], [X(468), 620], [X(455), 1000], [X(3700), 1000]];
  const p = poly([...sample(top, false, 6), ...cliff]); shape(p, '#C9A67C');
  inside(p, null, () => {
    rect(Math.min(X(400), X(3800)), 46, 3400, 1000, '#A98A72'); rect(Math.min(X(400), X(3800)), 290, 3400, 800, '#8E7268');
    for (const [y, c] of [[46, '#C3A283']]) { const r = rnd(y + s + 5); for (let v = 430; v < 3500;) { const w = 220 + r() * 300, h = 110 + r() * 110; shape(blob([[X(v), y - 20], [X(v + w * .5), y - 26], [X(v + w), y - 14], [X(v + w * .9), y + h], [X(v + w * .5), y + h + 26], [X(v + w * .12), y + h - 10]]), c, 3.5); v += w * .94; } }
    const r = rnd(s + 9); for (let i = 0; i < 46; i++) { const v = 440 + r() * 3000, y = 240 + r() * 620, w = 90 + r() * 240; ink([[X(v), y], [X(v + w * .4), y + 6 - r() * 20], [X(v + w), y + r() * 14]], 7, i % 3 ? '#765D58' : '#C3A283', .2, .1); }
    const sand = poly([...sample(top, false, 6), [X(424), 30], [X(700), 52], [X(1200), 36], [X(2000), 56], [X(3700), 40], [X(3700), -90]]); fill(sand, '#E9CFA0'); line(sand, 4.5);
    scatter(88 + s, 450, 3400, -20, 34, 130, (v, y, k) => fill(ell(X(v), y, 6 + k * 14, 3 + k * 5), k > .5 ? '#D4B383' : '#F7E3BA'));
  });
  for (const [v, y, w] of [[1980, -24, 300], [2360, 10, 190], [2900, -30, 420], [1560, -34, 120]]) rock(X(v), y, w, w * .62, '#D3BFA6', '#A58F86');
  for (const [v, y, sc] of [[640, -22, .5], [1250, -26, .7], [2150, 6, .8]]) place(X(v), y, 0, sc, sc, () => { shape(blob([[-30, 4], [-34, -22], [0, -40], [34, -22], [30, 4]]), '#F6E3D6', 4); for (const k of [-18, 0, 18]) ink([[0, 2], [k, -30]], 3.5, '#C79A8E'); });
}
function ridge(seed, base, h, col, span) { const r = rnd(seed); for (let x = -span; x < span; x += 500 + r() * 900) { const w = 340 + r() * 500, k = h * (.4 + r() * .6); shape(blob([[x - w / 2, base], [x - w * .26, base - k * .55], [x - w * .05, base - k], [x + w * .12, base - k * .7], [x + w * .28, base - k * .76], [x + w / 2, base], [x, base + 10]]), col, 3.5); } }
const seaBack = () => [
  ((d, st) => ({ ...d, live: (t, x0, x1, light) => { const n = st(light); if (n < .99) alpha(1 - n, () => d.live(t, x0, x1, light)); } }))(driftClouds(.05, [[-1600, -1250, 640, 21], [0, -1420, 420, 22], [900, -1000, 760, 23], [-700, -780, 500, 24]], 'rgba(255,246,236,.85)', 7), l => seaStorm(l)),   // the fair-weather clouds go when the storm comes
  { p: .1, res: .6, box: [-2200, -640, 2200, -300], draw: () => { ridge(91, -326, 190, '#B7BFDB', 2100); for (let x = -2100; x < 2100; x += 260) puffs(x, -346, 420, 90, x + 4000, 7, '#EFE6EE', 2.5); } },
  { p: .02, live: (t, a, b, light) => { const n = seaStorm(light); if (n < .01) return; alpha(n, () => { const r = rnd(95); for (let i = 0; i < 22; i++) { const x = -2400 + i * 230 + r() * 100, y = -1450 + r() * 330 + 20 * Math.sin(t * .3 + i); puffs((x + t * 16 + 2600) % 5200 - 2600, y, 620, 200, i + 40, 8, i % 3 ? '#3B2F5C' : '#2E2647', 4); } glowAt(0, -330, 1100, '#9BE060', .35 + .08 * Math.sin(t * 2)); }); } },
  sea];
const SEAO = { sky: [['#9DB9E6', '#D9DCF2', '#FFF0E2'], ['#9C8CC6', '#F2B4B4', '#FFD49A'], ['#151030', '#3A2A5E', '#6E8A5A'], (e, n) => { if (n >= 1) return; const k = g.globalAlpha; g.globalAlpha = 1 - n; glowAt(1480, lerp(190, 330, e), 430, '#FFEEAF', .8); fill(ell(1480, lerp(190, 330, e), 80 + 20 * e), hex('#FFFBE0', '#FFE7A0', e)); g.globalAlpha = k; }], tint: [['#FFFFFF', '#FFFFFF', '#FFFFFF'], ['#F4D4DE', '#FFDDBC', '#F6CBA8'], ['#B4A6DA', '#CCCFD0', '#AEC0B0']] };
addPlace('ocean', () => [...seaBack(),
  { p: 1, res: 1.2, box: [-3700, -340, 3700, 1000], draw: () => { shore(-1); shore(1); } },
  'world',
  { p: 1, live: (t, a, b, light) => frontWater(t, light) }
], SEAO);
// nothing but water: people stand in it. Draw EPIC.wade last inside `world`
addPlace('sea', () => [...seaBack(), 'world'], SEAO);
// a long natural beach, the sea behind it
const sandTop = x => -84 + 12 * Math.sin(x / 520) + 7 * Math.sin(x / 190 + 1);
addPlace('beach', () => [...seaBack(),
  { p: 1, live: (t, a, b, light) => { const p = [[a - 60, 40], [b + 60, 40]], q = []; for (let x = b + 60; x >= a - 60; x -= 40) q.push([x, sandTop(x) - 30 - 10 * Math.sin(t * .9 + x / 400) - 5 * Math.sin(x / 70 + t)]); fill(poly([...p, ...q]), milk(light, '#F4FAFB', '#A9A8C4')); } },
  { p: 1, res: 1, box: [-3700, -140, 4600, 1000], ends: 4570, draw: () => { const top = []; for (let x = -3700; x <= 4600; x += 40) top.push([x, sandTop(x)]); const p = poly([...top, [4600, 1000], [-3700, 1000]]); fill(p, '#E9CFA0'); line(poly(top, false), 4, '#B08D62');
    inside(p, null, () => { fill(poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y + 44 + 12 * Math.sin(x / 260)])]), '#D3B384'); const r = rnd(71);
      for (let i = 0; i < 100; i++) { const x = -3650 + r() * 8200, y = 0 + r() * 900, w = 120 + r() * 260; ink([[x, y], [x + w * .5, y - 8 - r() * 10], [x + w, y]], 6, i % 3 ? '#DCBD8B' : '#F5E1BA', .1, .1); }
      for (let i = 0; i < 135; i++) { const x = -3650 + r() * 8200, y = -20 + r() * 900; fill(ell(x, y, 5 + r() * 9, 4 + r() * 4), r() < .5 ? '#C6A271' : '#F7EBD0'); } }); } },
  'world'], SEAO);
// water in front of people who stand in the sea. xs = [[x, half width]] of the legs; y = the water line
EPIC.wade = (t, cam, light, xs = [], y = -128) => { const a = cam.x - 960 / cam.z - 80, b = cam.x + 960 / cam.z + 80, m = (d, n) => milk(light, d, n), bottom = cam.y + 540 / cam.z + 60, k = 1 + seaStorm(light) * .7;
  g.save(); g.globalAlpha *= .84; swell(t, a, b, y, 13 * k, 250, 26, m('#CFE3EF', '#7C7FA2'), m('#5F86B0', '#332D50'), 4.5, y + 130); g.restore();
  const R = [['#C4DBEA', '#6F7196'], ['#B2CEE4', '#5D5F86'], ['#9CBEDB', '#494B72'], ['#88ADD0', '#383A5E'], ['#789FC6', '#2A2B4A']]; for (let i = 0; i < R.length; i++) { const yy = y + 66 + i * (62 + i * 24); if (yy - 60 < bottom) swell(t, a, b, yy, (18 + i * 5) * k, 290 + i * 60, (i % 2 ? 40 : -36) * (1 + i * .1), m(...R[i]), m('#5478A4', '#2A2545'), 4.8, bottom); }
  for (const [x, w] of xs) { const s = Math.sin(t * 2.3 + x); for (const [q, al] of [[1, .95], [1.75, .5]]) { const e = ell(x + 6 * s, y + 8 + (q - 1) * 14, w * q * (1 + .05 * s), 15 * q); g.save(); g.globalAlpha *= al; if (q < 1.2) { const l = new Path2D(); for (let i = 0; i <= 9; i++) { const u = i / 9 * 2 - 1; l.addPath(ell(x + u * w + 5 * s, y + 9 - 7 * (1 - u * u) + 3 * Math.sin(t * 3 + i * 2), 15 + 7 * Math.abs(Math.sin(i * 2.1 + x)), 9)); } fill(l, m('#FFFFFF', '#C7C6DC')); } else line(e, 4, m('#FFFFFF', '#B9B8D2')); g.restore(); } } };
// drops thrown up by legs that run through water
EPIC.splash = (t, x, y, k = 1, seed = 0) => { for (let i = 0; i < 14; i++) { const u = (t * 2.4 + i / 14 + seed) % 1, h = k => { const v = Math.sin((i + 1) * 91.7 + k * 47.3 + seed * 13) * 9631.7; return v - Math.floor(v); }, vx = (h(1) - .68) * 420, vy = 130 + h(2) * 260; fill(ell(x + vx * u, y - vy * u + 330 * u * u, 10 * (1 - u) * k + 3, 12 * (1 - u) * k + 3), i % 3 ? '#E4EEF6' : '#A9C4DE'); } };

// ---------- under the ocean ----------
const weed = (x, y, h, s, c, t) => { const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([x + Math.sin(u * 4 + s + t * .9) * 36 * u, y - h * u, 17 * (1 - u * .85)]); } shape(tube(pts), c, 3.5); };
function coral(x, y, s, c, seed) { const r = rnd(seed), parts = []; const grow = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; parts.push(tube([[x0, y0, w], [x1, y1, w * .72]])); if (d) for (const k of [-1, 1]) grow(x1, y1, a + k * (.35 + r() * .3), l * .76, w * .72, d - 1); }; place(x, y, 0, s, s, () => { grow(0, 0, -1.57, 110, 30, 3); union(parts, c, 4); }); }
const fan = (x, y, s, c) => place(x, y, 0, s, s, () => { shape(blob([[0, 0], [-90, -70], [-110, -170], [-40, -240], [50, -235], [115, -160], [90, -65]]), c, 4); for (let i = -4; i <= 4; i++) ink([[0, -4], [i * 14, -90], [i * 27, -205 + Math.abs(i) * 12]], 5, 'rgba(255,235,220,.55)', .5, .1); });
function reefSide(s, p) { const X = v => s * v; rock(X(1900), 760, 900, 700, '#3F7D86', '#2B5A70'); rock(X(1350), 800, 600, 340, '#4A8B8E', '#33677A'); coral(X(1650), 160, 1.5, '#D96A72', 3 + s); coral(X(1280), 500, 1.1, '#E39A55', 8 + s); fan(X(2050), 120, 1.5, '#9C6BB0'); fan(X(1120), 640, .9, '#D9728F'); coral(X(2350), 400, 1.3, '#8E7BC4', 12 + s); rock(X(1050), 860, 420, 220, '#557F8A', '#3B6374'); }
addPlace('deep', () => [
  { p: .25, res: .6, box: [-2600, -500, 2600, 900], draw: () => { const r = rnd(101); for (let x = -2500; x < 2500; x += 240 + r() * 320) { const w = 420 + r() * 420, h = 200 + r() * 460 * (.35 + Math.abs(x) / 2500); rock(x, 640, w, h, '#2F6E80', '#276072'); } rect(-2600, 640, 5200, 300, '#276072'); } },
  { p: .1, live: (t, a, b, light) => { g.globalCompositeOperation = 'lighter'; const r = rnd(103), k = 1 - .65 * sm(light - 1); for (let i = 0; i < 9; i++) { const x = -1800 + i * 450 + r() * 200 + Math.sin(t * .35 + i * 2) * 70, w = 60 + r() * 130, q = .6 + .4 * Math.sin(t * .6 + i * 1.9); const s = g.createLinearGradient(0, -1900, 0, 500); s.addColorStop(0, `rgba(150,235,215,${(.2 * q * k).toFixed(3)})`); s.addColorStop(1, 'rgba(150,235,215,0)'); P(s, [x - w / 2, -1900], [x + w / 2, -1900], [x + w * 2 + 420, 500], [x - w * .6 + 420, 500]); } g.globalCompositeOperation = 'source-over'; } },
  { p: .5, res: .7, box: [-2800, 0, 2800, 1100], draw: () => { rock(-1700, 820, 800, 460, '#356F7C', '#285468'); rock(1750, 850, 900, 520, '#356F7C', '#285468'); for (const [x, y, s, c] of [[-1500, 500, 1, '#8D5F8A'], [1550, 480, 1.1, '#B06A6E'], [-2200, 520, 1.3, '#B06A6E'], [2250, 560, 1, '#8D5F8A']]) coral(x, y, s, c, x + 3000 | 0); const r = rnd(105); for (let x = -2700; x < 2800; x += 380) rock(x, 900 + r() * 60, 520 + r() * 200, 160 + r() * 90, '#2C5F6C', '#23495C'); rect(-2800, 890, 5600, 300, '#23495C'); } },
  { p: 1, res: 1, box: [-3000, -700, 3000, 1100], draw: () => { reefSide(-1); reefSide(1); const r = rnd(107); for (let x = -2900; x < 3000; x += 420) rock(x + r() * 100, 1060, 620, 170 + r() * 80, '#244A5C', '#1C3B4E'); rect(-3000, 1050, 6000, 100, '#1C3B4E'); } },
  { p: 1, live: (t, a, b) => { const r = rnd(109); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (1150 + r() * 1100), y = 500 + r() * 420 - (Math.abs(x) - 1150) * .25, h = 160 + r() * 260; if (x > a - 100 && x < b + 100) weed(x, y + 40, h, i, i % 3 ? '#3E8C6A' : '#5AA06A', t); } } },
  'world',
  { p: 1, live: (t, a, b) => { const r = rnd(111), span = b - a; for (let i = 0; i < 80; i++) { const x0 = -2600 + r() * 5200, y0 = r() * 2600, k = .4 + r() * r() * 1.6, ph = r() * TAU, y = 800 - (y0 + t * (70 + 60 * k)) % 2600, x = x0 + Math.sin(t * 1.5 + ph) * 18; if (x < a - 30 || x > b + 30) continue; alpha(.75, () => { line(ell(x, y, 11 * k), 2.6, '#CFF5EE'); fill(ell(x - 3.5 * k, y - 3.5 * k, 3 * k), '#FFFFFF'); }); } } }
], { sky: [['#3FA9A8', '#1F6B85', '#0D2C47'], ['#5BA49A', '#2C627C', '#14284A'], ['#1C4A62', '#112C48', '#060E20'], () => {}], tint: [['#FFFFFF', '#FFFFFF', '#FFFFFF'], ['#FFEBD0', '#F0E2D0', '#D8D0D8'], ['#8496C0', '#7488B0', '#60709C']] });

// ====================================================================== the mountain
const PEAK = -1250, BASE = 90;
const HW = [[90, 262], [0, 236], [-150, 224], [-330, 196], [-500, 214], [-660, 176], [-800, 168], [-940, 122], [-1080, 108], [-1170, 62], [-1250, 12]]; // y, half width
const hw = y => { if (y >= HW[0][0]) return HW[0][1]; for (let i = 1; i < HW.length; i++) if (y >= HW[i][0]) { const [y0, w0] = HW[i - 1], [y1, w1] = HW[i]; return lerp(w0, w1, (y0 - y) / (y0 - y1)); } return 0; };
const EDGE = s => HW.map(([y, w], i) => [s * (w + (i % 2 ? 12 : -6) * (i && i < HW.length - 1 ? 1 : 0)), y]);
const mountainPath = () => { const l = EDGE(-1), r = EDGE(1).reverse(), jag = a => { const o = []; a.forEach((p, i) => { o.push(p); if (i < a.length - 1) { const q = a[i + 1]; o.push([lerp(p[0], q[0], .45) * 1.08, lerp(p[1], q[1], .45)], [lerp(p[0], q[0], .6) * .95, lerp(p[1], q[1], .6)]); } }); return o; }; return poly([...jag(l), ...jag(r)]); };
// features fixed on the round surface of the mountain, so that they travel and foreshorten as it turns
const round3 = (n, seed, spin, f) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const th = i / n * TAU + r() * .5 + spin, a = r(), b = r(), c = Math.cos(th); if (c > .08) f(Math.sin(th), c, a, b, i); } };
function crag(S, C, y0, y1, w, col, lit) { // a tall rock facet from y0 (bottom) to y1
  const X = (y, o) => S * hw(y) * .96 + o * C, ym = lerp(y0, y1, .55);
  const p = poly([[X(y0, -w * .5), y0], [X(ym, -w * .42), ym + 20], [X(y1, -w * .08), y1], [X(y1 + 46, w * .3), y1 + 46], [X(ym, w * .34), ym - 16], [X(y0, w * .56), y0]]); fill(p, col); line(p, 3.5);
  ink([[X(y1, -w * .08), y1 + 6], [X(ym, -w * .3), ym + 14], [X(y0, -w * .36), y0 - 14]], 9 * C + 2, lit, .7, .1);
}
const tree = (x, y, s, c, fx = 1) => place(x, y, 0, s * fx, s, () => { shape(tube([[0, 8, 8], [0, -30, 6]]), '#6E5340', 3.5); union([ell(0, -58, 36, 32), ell(-30, -38, 27, 22), ell(30, -40, 29, 23)], c, 4); fill(ell(-10, -70, 17, 11, -.4), 'rgba(235,255,170,.34)'); });
function falls(t, S, C, y0, y1, w, seed) {
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, y = lerp(y0, y1, u); pts.push([S * hw(y) * .97 + Math.sin(u * 7 + seed) * 7 * C, y, w * C * (.35 + .65 * u)]); }
  const p = tube(pts); shape(p, '#BFE4F2', 3); inside(p, null, () => { for (let k = 0; k < 14; k++) { const u = ((k / 14 + t * .45) % 1), y = lerp(y0, y1, u), x = S * hw(y) * .97 + ((k % 3) - 1) * w * C * .5; ink([[x, y - 30], [x, y + 26]], 7 * C + 2, '#FFFFFF'); } });
  const x = S * hw(y1) * .97; union([ell(x - 22 * C, y1 + 6, 26 * C, 16), ell(x + 4 * C, y1 - 6 + 4 * Math.sin(t * 6 + seed), 30 * C, 22), ell(x + 30 * C, y1 + 8, 22 * C, 13)], '#FFFFFF', 3);
}
EPIC.mandara = (t, o = {}) => {
  const spin = o.spin || 0, p = mountainPath();
  shape(p, '#8C85A6', 6);
  inside(p, null, () => {
    // bands of light and shade belong to the sun, not to the rock
    P('#9D97B6', [-400, 120], [-400, -1300], [-20, -1270], [-90, -900], [-40, -620], [-130, -260], [-80, 120]);
    P('#716A8E', [400, 120], [400, -1300], [10, -1260], [70, -920], [46, -660], [118, -330], [96, 120]);
    round3(12, 201, spin, (S, C, a, b, i) => crag(S, C, 110 - (i % 2) * 40, -300 - a * 260, 110 + b * 60, S < -.15 ? '#A7A1BE' : S < .4 ? '#8F88A9' : '#6E6789', '#C3BDD6'));
    round3(10, 202, spin, (S, C, a, b) => crag(S, C, -440 - a * 140, -790 - b * 200, 80 + a * 50, S < -.15 ? '#ADA7C3' : S < .4 ? '#918AAB' : '#716A8C', '#C9C3DA'));
    round3(6, 203, spin, (S, C, a, b) => crag(S, C, -860 - a * 60, -1140 - b * 90, 60, S < 0 ? '#B3ADC8' : '#7C7597', '#D2CCE2'));
    // green ledges with trees
    for (const [y, n, sd, s] of [[-150, 8, 211, 1.15], [-500, 9, 212, 1.05], [-800, 7, 213, .9], [-1075, 6, 214, .72]]) {
      round3(n, sd, spin, (S, C, a, b, i) => { const yy = y + (a - .5) * 70, x = S * hw(yy) * (.9 + .08 * b); union([ell(x, yy + 8, 78 * C, 20), ell(x - 40 * C, yy + 2, 36 * C, 20), ell(x + 34 * C, yy + 4, 42 * C, 22)], S < .3 ? '#6FA052' : '#4E7E48', 3.5); if (i % 3 !== 1) tree(x + (b - .5) * 50 * C, yy, s * (.8 + a * .5), S < .3 ? '#5C9A4C' : '#3F7446', .35 + .65 * C); });
    }
  });
  round3(3, 221, spin + .4, (S, C, a, b, i) => falls(t, S * .9, C, [-760, -480, -980][i], [-470, -40, -700][i], 26, i * 3));
  // the crown of the peak
  for (const [x, y, s] of [[-46, -1150, .62], [40, -1125, .7], [-4, -1222, .55]]) tree(x * (1 + .2 * Math.sin(spin)), y, s, '#5C9A4C');
  round3(7, 231, spin, (S, C, a, b) => { const y = -250 - a * 800, x = S * (hw(y) + 4); tree(x, y, .55 + b * .35, S < .2 ? '#5C9A4C' : '#3F7446', .5 + .5 * C); });
  if (o.foam !== 0) { const l = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, w = Math.sin(t * 3 + i * 1.9); l.push(ell(u * 300 + 10 * w, 40 - 10 * (1 - u * u) + 6 * w, 40 + 12 * Math.sin(i * 2.7 + t * 2), 24 + 7 * w)); } union(l, '#FFFFFF', 4.5); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4 + (s > 0 ? .13 : 0)) % 1; alpha(1 - u, () => fill(ell(s * (290 + u * 110), 30 - Math.sin(u * 3.14) * 46, 10 - u * 5), '#FFFFFF')); } }
};

// ====================================================================== the great serpent
const VG = '#6E9E3F', VGD = '#4C7A34', VBELLY = '#F1E3AE', VGOLD = '#E9B93C', R0 = 37;
let RT = 0;   // the time, so that the held snake keeps moving a little: a slow wave runs down the body
let SLACK = 0;   // nobody pulls: the rope hangs down into the sea on both sides
const ropeY = x => -430 + SLACK * 345 * sm((Math.abs(x) - 215) / 250) + (9 * Math.cos(x / 95) + 7 * Math.sin(x / 150 - RT * 2.6)) * sm((Math.abs(x) - 250) / 200);
// body through points [x, y, r, s]; s = place along the rope, which the scale marks follow
function body(pts, pull, o = {}) {
  const A = [], B = [], N = pts.length, dir = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const off = (i, k) => { const p = pts[i], a = dir(i); return [p[0] - Math.sin(a) * p[2] * k, p[1] + Math.cos(a) * p[2] * k]; }; // drawn left to right: k > 0 = the belly side
  for (let i = 0; i < N; i++) { A.push(off(i, -1)); B.push(off(i, 1)); }
  const path = poly([...A, ...B.slice().reverse()]);
  g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'butt'; g.lineJoin = 'round'; g.stroke(poly(A, false)); g.stroke(poly(B, false));
  if (o.cap1) { const c = ell(pts[N - 1][0], pts[N - 1][1], pts[N - 1][2]); line(c, 12); fill(c, VG); }
  fill(path, VG);
  // p[4], p[5] = where the pale belly begins and ends across the body (default .3 to .95, seen from the side); p[6] 0..1 = seen from the front (the hood)
  const bl = i => pts[i][4] ?? .3, bh = i => pts[i][5] ?? .95, fr = i => pts[i][6] || 0;
  const strip = (k0, k1, c) => { const a = [], b = []; for (let i = 0; i < N; i++) { a.push(off(i, k0)); b.push(off(i, k1)); } fill(poly([...a, ...b.reverse()]), c); };
  const strip2 = (f0, f1, c) => { const a = [], b = []; for (let i = 0; i < N; i++) { a.push(off(i, f0(i))); b.push(off(i, f1(i))); } fill(poly([...a, ...b.reverse()]), c); };
  strip2(i => lerp(-.95, -.985, fr(i)), i => lerp(-.62, -.86, fr(i)), '#8CBA4C'); strip2(i => lerp(.97, .56, fr(i)), i => .985, VGD); strip2(bl, bh, VBELLY);
  line(poly(pts.map((_, i) => off(i, bl(i))), false), 3.5, '#8A8A3A'); if (pts.some(p => p[6])) line(poly(pts.map((_, i) => off(i, bh(i))), false), 3.5, '#8A8A3A');
  // marks every 46 px along the body
  const S = 46; for (let m = Math.ceil((pts[0][3] - pull) / S), i = 0; m * S + pull <= pts[N - 1][3]; m++) {
    const s = m * S + pull; while (i < N - 2 && pts[i + 1][3] < s) i++;
    const u = clamp((s - pts[i][3]) / ((pts[i + 1][3] - pts[i][3]) || 1)), x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u), r = lerp(pts[i][2], pts[i + 1][2], u), a = dir(i), hd = fr(i);
    { const e = off(i, bl(i) + .06), f = off(i, bh(i) - .05), q = [(e[0] + f[0]) / 2 - Math.cos(a) * (7 + 7 * hd), (e[1] + f[1]) / 2 - Math.sin(a) * (7 + 7 * hd)]; ink([e, q, f], 3 + 1.6 * hd, '#C9AE68', .4, .4); }
    if (hd > .5) continue; g.save(); g.globalAlpha *= 1 - hd * 2;
    place(x, y, a, Math.min(1.25, r / R0), Math.min(1.25, r / R0), () => {
      g.beginPath(); for (const [dx, dy] of [[0, -24], [23, -9], [0, 4]]) { g.moveTo(dx - 9, dy - 9); g.quadraticCurveTo(dx + 16, dy, dx - 9, dy + 9); } g.strokeStyle = VGD; g.lineWidth = 3.4; g.lineCap = 'round'; g.stroke();
      if (((m % 3) + 3) % 3 === 0) shape(poly([[-2, -21], [9, -10], [-2, 1], [-13, -10]]), VGOLD, 2.6);
    }); g.restore();
  }
  if (o.shine !== 0) { const q = pts.map((_, i) => i).filter(i => fr(i) < .35); if (q.length > 2) line(poly(q.map(i => off(i, -.5)), false), 5, 'rgba(226,245,150,.55)'); }
  return { off, dir, fr };
}
let GRIPS = [];   // where hands hold the body: it is pressed thinner there and swells a little beside the fist
const press = x => { let k = 1; for (const q of GRIPS) { const d = Math.abs(x - q); if (d < 110) k *= 1 - .17 * Math.exp(-((d / 30) ** 2)) + .07 * Math.exp(-(((d - 58) / 20) ** 2)); } return k; };
const run = (x0, x1, pull, r, step = 14) => { const o = [], n = Math.max(2, Math.ceil(Math.abs(x1 - x0) / step)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); o.push([x, ropeY(x), r(x) * press(x), x]); } return o; };
const tailR = pull => x => R0 * (1 - .4 * sm((x - 900) / (1750 + pull - 1160)));
const flick = t => { const u = t % 2.9; return u > .75 ? 0 : Math.sin(u / .75 * Math.PI); };                    // the tongue, now and then
// the head, drawn so that it grows out of the hood: no line at the back of the skull, the pale throat runs on into the belly
function cobraHead(t, x, y, a, o = {}) {
  const fear = o.fear || 0, st = o.strain || 0, T = flick(t), open = clamp(.75 * fear + .22 * st + .1 * T), jaw = open * .34;
  place(x, y, a, 1, 1, () => {
    if (T > .04 || fear > .4) { const l = Math.max(T, fear * .7), w = 9 * Math.sin(t * 21) * l; ink([[128, 24 + 20 * open], [168 + 26 * l, 26 + 24 * open + w], [178 + 52 * l, 18 + 26 * open + w * 1.6]], 6.5, '#B3263E', .5, .3); ink([[166 + 26 * l, 26 + 24 * open + w], [176 + 50 * l, 40 + 26 * open + w * 1.4]], 5, '#B3263E', .5, .2); }
    place(-34, 20, jaw, 1, 1, () => { const J = blob([[-24, -20], [40, -8], [120, -6], [174, -8], [180, 6], [150, 22], [92, 34], [34, 46], [8, 58], [-14, 48], [-20, 10]]); line(curve([[172, -8], [181, 5], [152, 21], [94, 33], [44, 45], [22, 54]]), 2 * L); fill(J, VBELLY); inside(J, null, () => { if (open > .06) fill(blob([[0, -26], [90, -14], [190, -24], [170, 4], [90, 10], [10, 6]]), '#8E2A3C'); ink([[128, 24], [70, 36], [22, 52]], 7, '#DCC68A', .3, .3); }); });
    shape(ell(112, -56, 12, 14), '#83B34A', 4.6); fill(ell(118, -56, 5, 8), '#1A0E08');
    const D = blob([[-104, 26], [-104, -40], [-62, -92], [8, -106], [70, -92], [122, -54], [160, -26], [171, 0], [154, 17], [92, 20], [30, 24], [-30, 40], [-80, 46]]);
    line(curve([[-58, -93], [8, -106], [70, -92], [122, -54], [160, -26], [171, 0], [154, 17], [120, 19]]), 2 * L);
    const G = g.createLinearGradient(-100, 10, 10, -20); G.addColorStop(0, VG); G.addColorStop(1, '#83B34A'); fill(D, G);
    inside(D, null, () => { fill(blob([[-60, -100], [20, -130], [100, -104], [66, -86], [-6, -88], [-50, -70]]), '#9CC95C'); fill(blob([[-20, 60], [-14, 28], [2, 13], [60, 6], [175, 4], [170, 40], [20, 60]]), VBELLY); for (const [u, v] of [[-62, -34], [-40, -58], [-70, -4], [-36, -22], [-14, -44], [-86, -24], [-12, -4]]) ink([[u - 11, v - 6], [u, v + 5], [u + 11, v - 6]], 3, VGD, .3, .3); });
    ink([[162, 12], [120, 15], [70, 13], [26, 18], [-8, 6], [-20, -7]], 5.6, INK, .2, .5);
    if (open > .15) for (const u of [128, 104]) shape(tube([[u, 14, 5], [u - 3, 24, 3.6], [u - 9, 36, .8]]), '#FFF9E6', 2.8);
    const bl = Math.max(0, 1 - Math.abs((t % 3.7) - 3.5) / .09), e = ell(52, -38, 25, 23 + 3 * fear); shape(e, '#FFEFB0', 4.4);
    inside(e, null, () => { fill(ell(58, -37, 19, 19), '#D98A1E'); fill(ell(60, -37, lerp(5.5, 3.4, fear), 16), '#1A0E08'); fill(ell(65, -45, 5), '#FFFFFF'); const lid = -61 + 46 * Math.max(bl, .22 + .16 * st - .22 * fear); P('#5F8E3A', [20, -70], [84, -70], [84, lid + 5], [20, lid - 3]); });
    ink([[24, -52 - 6 * fear], [54, -66 - 8 * fear], [92, -50 - 2 * fear]], 9, '#4C7A34', .4, .2); fill(ell(142, -14, 5.5, 4, .5), '#2C3A18');
    place(0, 0, 0, .92, .92, () => { shape(blob([[-54, -90], [-54, -132], [-32, -116], [-12, -160], [12, -122], [38, -142], [38, -102], [-8, -106]]), '#F6C03E', 4.4); shape(ell(-10, -118, 10, 12), '#D8313F', 3.4); fill(ell(-13, -122, 3, 4), '#FFC9C4'); star(6, -142, 10 + 4 * Math.sin(t * 2.4), '#FFFFFF'); });
  });
}
const keyed = (K, d) => { let i = 0; while (i < K.length - 2 && d > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = clamp((d - a[0]) / (b[0] - a[0])), m = j => { const p = K[Math.max(0, j - 1)], q = K[Math.min(K.length - 1, j + 1)]; return (q[1] - p[1]) / ((q[0] - p[0]) || 1); }, h = b[0] - a[0], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * (i ? m(i) : 0) + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * m(i + 1); };
// from the straight rope at `flat` to the top of the hood: ONE body, one outline, no joints
function cobra(t, pull, flat, o = {}) {
  const fear = o.fear || 0, st = o.strain || 0, br = Math.sin(t * 1.5), wide = 1 + .03 * br + .06 * st - .16 * fear, X = -1700 + pull * .72, base = [[X - 4, -1236], [X - 4, -1130], [X - 2, -1010], [X - 4, -890], [X - 22, -790], [X - 62, -700], [-1800 + pull * .86, -610], [-1812 + pull * .92, -530], [-1756 + pull, -462], [-1660 + pull, -432], [-1545 + pull, ropeY(-1545 + pull)], [flat, ropeY(flat)]];
  let q = sample(base, false, 14).map(p => [p[0], p[1]]); for (let k = 0; k < 5; k++) q = q.map((p, i) => i && i < q.length - 1 ? mix(p, mix(q[i - 1], q[i + 1], .5), .6) : p);
  let d = 0; const D = q.map((p, i) => i ? d += len(sub(p, q[i - 1])) : 0), all = D[D.length - 1];
  q = q.map((p, i) => { const up = sm(1 - D[i] / 900); return [p[0] + up * (46 * Math.sin(t * .9 - D[i] / 420) + 10 * Math.sin(t * 2.1 - D[i] / 200)), p[1] + up * 9 * Math.sin(t * 1.5 - D[i] / 300)]; });
  const RW = [[0, 34], [22, 84], [70, 134], [140, 163], [215, 158], [300, 118], [390, 78], [480, 57], [590, 46], [720, 39], [860, R0], [4000, R0]], FR = u => 1 - sm((u - 360) / 330), pts = q.map((p, i) => { const f = FR(D[i]), rr = keyed(RW, D[i]), w = rr > 50 ? lerp(1, wide, clamp((rr - 50) / 60)) : 1, hw_ = lerp(.325, clamp(56 / (rr * w), .3, .46), f), c = lerp(.625, -.14, f); return [p[0], p[1], rr * w, flat - (all - D[i]), c - hw_, c + hw_, f]; });
  glowAt(q[14][0], q[14][1] + 80, 330, '#FFE9A0', .32);
  const last = pts.length - 1, tail = run(flat, -430, pull, () => R0).slice(1), B = body([...pts, ...tail], pull);
  // scales and jewel marks of the hood follow its curve
  for (let dd = 64, row = 0; dd < 560; dd += 27, row++) { let i = 0; while (i < last && D[i] < dd) i++; const r = pts[i][2], a = B.dir(i), f = pts[i][6]; if (r < 47) continue; const n = Math.floor(r * 2 / 30); for (let k = 0; k <= n; k++) { const u = (k + (row % 2) * .5) / n * 2 - 1; if (Math.abs(u) > .88 || (u > pts[i][4] - .1 && u < pts[i][5] + .1)) continue; const c = B.off(i, u); g.save(); g.globalAlpha *= clamp((r - 47) / 14) * .9; place(c[0], c[1], a, 1, 1, () => ink([[-7, -9], [6, 0], [-7, 9]], 3.2, u > .5 ? '#3C672C' : VGD, .3, .3)); g.restore(); } }
  for (const [dd, u, z] of [[84, .74, .8], [132, .79, 1], [184, .8, 1.05], [238, .77, .95], [290, .74, .75], [110, -.82, .7], [165, -.85, .8], [222, -.83, .75]]) { let i = 0; while (D[i] < dd) i++; const c = B.off(i, u); place(c[0], c[1], B.dir(i), z, z * (u < 0 ? .62 : .8), () => { shape(ell(0, 0, 21, 17), VGOLD, 3); fill(ell(0, 0, 10, 8), '#2E7F77'); }); }
  { const n = q[7], c = [pts[9][0], pts[9][1]]; fill(blob([[c[0] - 60, c[1] + 34], [c[0] + 10, c[1] + 58], [c[0] + 74, c[1] + 26], [c[0] + 66, c[1] + 58], [c[0] + 4, c[1] + 92], [c[0] - 52, c[1] + 66]]), 'rgba(92,84,20,.26)'); }
  const tilt = Math.atan2(q[8][0] - q[22][0], q[22][1] - q[8][1]); cobraHead(t, q[8][0] + 8, q[8][1] + 14, tilt * .8 + .07 * Math.sin(t * .9 - .9) + .10 * st - .16 * fear, o);
}
function ends(t, pull, o = {}) {
  // tail: thins away to the right
  const x1 = 1750 + pull, tail = run(430, x1 - 260, pull, tailR(pull)), wag = Math.sin(RT * 2.2), wag2 = Math.sin(RT * 2.2 - .9);
  const y0 = ropeY(x1 - 260), q = sample([[x1 - 260, y0], [x1 - 140, y0 + 6], [x1 - 40 + 8 * wag, y0 - 34 - 8 * wag], [x1 + 14 + 26 * wag, y0 - 110], [x1 - 14 + 46 * wag2, y0 - 176 + 10 * wag], [x1 - 58 + 52 * wag2, y0 - 196]], false, 8);
  q.slice(1).forEach((p, i) => tail.push([p[0], p[1], lerp(R0 * .6, 4, (i + 1) / (q.length - 1)), x1 - 260 + (i + 1) * 12]));
  body(tail, pull, { cap1: 1 });
  cobra(t, pull, -1430 + pull, o);
}
// a band wound round the front of the mountain, from the left edge to the right edge
function coil(yl, yr, pull, s0, join) {
  const wl = hw(yl) + (join > 0 ? -12 : 6), wr = hw(yr) + (join < 0 ? -12 : 6), pts = join < 0 ? run(-470, -wl - 8, pull, () => R0) : []; let s = join < 0 ? -wl : s0, last = join < 0 ? [-wl - 8, yl] : null;
  for (let i = 0; i <= 30; i++) { const u = i / 30, th = -1.42 + 2.84 * u, x = Math.sin(th) / Math.sin(1.42) * lerp(wl, wr, u), y = lerp(yl, yr, u) + 26 * Math.sin(Math.PI * u); if (last) s += len(sub([x, y], last)); last = [x, y]; pts.push([x, y, R0, s]); }
  if (join > 0) { const tail = run(wr + 8, 470, pull, () => R0), d = tail[0][3] - s - 8; for (const p of pts) p[3] += d; pts.push(...tail); }
  alpha(.3, () => line(poly(pts.slice(join < 0 ? 8 : 0, join > 0 ? -8 : undefined).map(p => [p[0], p[1] + 42]), false), 26, INK));
  const B = body(pts, pull);
  // where the coil goes round the edge of the rock: the same stripes run on over a round end, and the whole end turns away from the light
  const bend = (k, sg) => { const p = pts[k], a = B.dir(k), n = pts.length, q = sg > 0 ? pts.slice(n - 7) : pts.slice(0, 7), D = new Path2D(); D.arc(0, 0, R0, -Math.PI / 2, Math.PI / 2, sg < 0);
    place(p[0], p[1], a, 1, 1, () => { g.lineCap = 'round'; line(D, 12); fill(D, VG); g.save(); g.beginPath(); g.arc(0, 0, R0, -Math.PI / 2, Math.PI / 2, sg < 0); g.clip(); const e = (y0, y1, c) => fill(poly([[-2 * sg, y0], [sg * 34, y0 * .72], [sg * 34, y1 * .72], [-2 * sg, y1]]), c); e(-.95 * R0, -.62 * R0, '#8CBA4C'); e(.3 * R0, .97 * R0, VBELLY); line(poly([[-2 * sg, .3 * R0], [sg * 34, .22 * R0]], false), 3.5, '#8A8A3A'); g.restore(); });
    const G = g.createLinearGradient(p[0] - sg * 50, 0, p[0] + sg * R0, 0); G.addColorStop(0, 'rgba(36,58,30,0)'); G.addColorStop(1, 'rgba(36,58,30,.5)'); const all = new Path2D(); all.addPath(D, new DOMMatrix().translate(p[0], p[1]).rotate(a / RAD)); const u = [], d = []; q.forEach((_, m) => { const w = sg > 0 ? n - 7 + m : m; u.push(B.off(w, -1)); d.push(B.off(w, 1)); }); const strip = poly([...u, ...d.reverse()]); fill(strip, G); fill(all, G); };
  if (join < 0) bend(pts.length - 1, 1);
  if (join >= 0) bend(0, -1);
}
EPIC.vasuki = (t, o = {}) => {
  RT = t; SLACK = o.slack ? 1 : 0; GRIPS = o.grips || []; const pull = clamp(o.pull || 0, -160, 160), part = o.part;
  if (part !== 'front') { if (part === 'back') body(run(-186, 186, pull, () => R0 - 3).map(p => [p[0], lerp(-312, -548, (p[0] + 240) / 480), p[2], p[3]]), pull, { shine: 0 }); if (!o.slack) ends(t, pull, o); }
  if (part !== 'back') {
    // each band is one piece with the straight rope it grows from
    coil(-430, -548, pull, -200, -1); coil(-312, -430, pull, 200, 1);
  }
  SLACK = 0;
};
// the piece of the held body round x, painted again: it goes through the closed hand
EPIC.ropePiece = (x, pull, t) => { RT = t; const r = tailR(pull); body(run(x - 66, x + 66, pull, r, 11), pull); };
EPIC.ropeR = (x, pull) => tailR(pull)(x) * press(x);
EPIC.ropeAt = (x, pull = 0, t = 0) => { RT = t; const a = ropeY(x - 2), b = ropeY(x + 2); return [x, ropeY(x), Math.atan2(b - a, 4)]; };

// ====================================================================== the turtle
const SKIN = '#7E9E63', SKIND = '#5F7E52', SKINL = '#C7CF92';
function flipper(x, y, a, sx, col, big = 1) { place(x, y, a, big * sx, big, () => { const p = blob([[-52, -34], [40, -56], [140, -28], [240, 52], [296, 138], [262, 162], [170, 128], [70, 84], [-28, 48]]); shape(p, col, 6); inside(p, null, () => { fill(blob([[-40, 30], [80, 62], [200, 128], [300, 150], [180, 210], [-40, 100]]), SKIND); for (const [u, v, r] of [[10, -12, 25], [66, -6, 29], [118, 18, 26], [164, 52, 22], [204, 86, 18], [238, 118, 14], [44, 34, 19]]) shape(ell(u, v, r, r * .8, .6), col, 3); }); ink([[30, -52], [130, -24], [224, 48]], 6, SKINL, .2, .2); }); }
function tHead(t, strain, shut) {
  const nod = Math.sin(t * .9) * 6;
  place(470 + strain * 26, -132 + nod + strain * 96, strain * .2 - .03, 1, 1, () => {
    shape(tube([[-170, 76, 92], [-70, 40, 76], [30, -10, 84]]), SKIN, 6); for (const k of [0, 1, 2]) ink([[-112 + k * 30, -4 - k * 12], [-92 + k * 30, 50 - k * 10], [-106 + k * 30, 104 - k * 8]], 4.4, SKIND, .2, .2);
    const H = blob([[-34, -92], [42, -128], [128, -112], [184, -56], [236, -12], [244, 30], [214, 66], [140, 90], [60, 92], [-10, 66], [-52, 8]]); shape(H, SKIN, 6);
    inside(H, null, () => { fill(blob([[40, 44], [130, 34], [246, 16], [260, 120], [40, 130], [-10, 76]]), SKINL); fill(blob([[-60, -110], [40, -140], [130, -116], [90, -96], [10, -84], [-40, -40]]), SKIND); for (const [u, v, r] of [[-6, -78, 17], [34, -98, 20], [78, -100, 16], [-28, -40, 13]]) shape(ell(u, v, r, r * .72), SKIN, 2.6); });
    // eyes: the near one large, the far one seen past the brow
    const eyes = [[166, -38, 17, 27], [66, -32, 34, 34]];
    for (const [x, y, rx, ry] of eyes) {
      const e = ell(x, y, rx, ry);
      if (shut > .6) { shape(e, SKIN, 3); ink([[x - rx, y + 4], [x, y + ry * .55], [x + rx, y + 2]], 7, INK, .4, .4); }
      else { shape(e, '#FFFBEC', 4.4); inside(e, null, () => { fill(ell(x + rx * .2, y + 4, rx * .66, ry * .68), '#7A4A1C'); fill(ell(x + rx * .2, y + 5, rx * .36, ry * .4), '#160E0A'); fill(ell(x + rx * .42, y - 6, rx * .2), '#FFFFFF'); const lid = y - ry + ry * 2 * (.2 + shut * 1.05 - strain * .06); P(SKIN, [x - rx - 4, y - ry - 4], [x + rx + 4, y - ry - 4], [x + rx + 4, lid - 2], [x - rx - 4, lid + 3]); ink([[x - rx - 4, lid + 3], [x, lid - 3], [x + rx + 4, lid - 2]], 7, INK, .6, .6); }); }
    }
    // gentle brows, knitted when straining
    ink([[24, -74 - strain * 16], [64, -86 + strain * 6], [110, -72 + strain * 30]], 9 + strain * 3, strain > .4 ? INK : SKIND, .2, .3); ink([[146, -72 + strain * 24], [170, -76 + strain * 8], [192, -64 - strain * 14]], 7 + strain * 2, strain > .4 ? INK : SKIND, .3, .2);
    ink(strain > .5 ? [[244, 34], [190, 40], [130, 36], [104, 42]] : [[244, 30], [204, 46], [146, 48], [108, 32], [98, 20]], 6, INK, .5, .3);
    fill(ell(224, -4, 4, 7, -.5), '#2E3A20'); fill(ell(208, -12, 3, 5, -.5), '#2E3A20'); fill(ell(88, 22, 26, 13), 'rgba(220,130,100,.3)');
    // sacred mark
    ink([[100, -112], [102, -90], [116, -80], [128, -92], [126, -114]], 8, '#F6D67A', .6, .6); ink([[113, -108], [115, -88]], 6, '#C9453F', .5, .5);
  });
}
function carapace() {
  const D = blob([[-500, 40], [-462, -92], [-350, -214], [-180, -292], [10, -310], [190, -282], [330, -206], [418, -90], [442, 30], [220, 70], [-40, 84], [-300, 72]]); shape(D, '#A8702F', 7);
  inside(D, null, () => {
    fill(blob([[-440, -110], [-300, -260], [-80, -330], [150, -300], [40, -268], [-170, -244], [-330, -160]]), '#C8913E');
    const sc = (pts) => { const p = blob(pts); shape(p, '#BE8236', 4.6); const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]); for (const k of [.68, .36]) { const q = blob(pts.map(v => mix(c, v, k))); fill(q, k > .5 ? '#D79C45' : '#EAB65A'); line(q, 3, '#8A5A24'); } };
    for (const [cx, cy, w, h] of [[-300, -176, 170, 118], [-100, -240, 190, 130], [118, -238, 190, 130], [308, -150, 160, 120], [-398, -50, 150, 110], [412, -20, 120, 100], [-222, -46, 180, 118], [240, -52, 180, 118]]) sc([[cx - w / 2, cy], [cx - w / 4, cy - h / 2], [cx + w / 4, cy - h / 2], [cx + w / 2, cy], [cx + w / 4, cy + h / 2], [cx - w / 4, cy + h / 2]]);
  });
  line(D, 6);
  // the lotus on the side
  place(6, -22, 0, 1, 1, () => { fill(ell(0, -56, 112, 98), '#8A4E22'); line(ell(0, -56, 112, 98), 5); line(ell(0, -56, 96, 82), 5, '#F6CF68'); lotus(0, -12, 1.45, '#FFC1CE', '#EF8FA6'); for (const s of [-1, 1]) shape(blob([[s * 6, -10], [s * 50, -24], [s * 80, -10], [s * 44, 2]]), '#F6CF68', 3); fill(ell(0, -14, 14, 9), '#F6CF68'); });
  // rim of the shell
  const top = [[-500, 40], [-300, 72], [-40, 84], [220, 70], [442, 30]], low = [[470, 62], [240, 126], [-40, 148], [-320, 130], [-522, 80]];
  const rim = poly([...sample(top, false, 10), ...sample(low, false, 10)]); shape(rim, '#E3B45A', 6);
  const a = sample(top, false, 5), b = sample(low.slice().reverse(), false, 5); for (let i = 2; i < a.length - 1; i += 2) { ink([a[i], mix(a[i], b[i], .5), b[i]], 5, '#8A5A24', .7, .7); const c = mix(mix(a[i], b[i], .5), mix(a[i - 2], b[i - 2], .5), .5); fill(ell(c[0], c[1], 10), '#B5523F'); }
}
function rockOnShell(x, y) { // the foot of the mountain standing on the shell, rising out of the picture
  const p = poly([[x - 262, y], [x - 232, y - 200], [x - 246, y - 420], [x - 200, y - 700], [x - 226, y - 1000], [x - 170, y - 1400], [x - 190, y - 2200], [x + 190, y - 2200], [x + 176, y - 1500], [x + 222, y - 1050], [x + 192, y - 720], [x + 250, y - 430], [x + 228, y - 190], [x + 266, y], [x + 120, y + 26], [x, y + 8], [x - 130, y + 28]]);
  shape(p, '#8C85A6', 6); inside(p, null, () => { const r = rnd(241); for (let i = 0; i < 26; i++) { const cx = x - 230 + r() * 460, cy = y + 20 - (i % 7) * 270 - r() * 90, w = 60 + r() * 80, h = 190 + r() * 220; const q = poly([[cx - w / 2, cy], [cx - w * .46, cy - h * .34], [cx - w * .26, cy - h * .6], [cx - w * .28, cy - h * .72], [cx + w * .02, cy - h * 1.14], [cx + w * .14, cy - h * .72], [cx + w * .36, cy - h * .56], [cx + w * .3, cy - h * .3], [cx + w * .56, cy + 10], [cx + w * .08, cy + 34]]); fill(q, cx < x - 60 ? '#A7A1BE' : cx < x + 80 ? '#918AAB' : '#6E6789'); line(q, 3.5); ink([[cx + w * .02, cy - h * 1.06], [cx - w * .2, cy - h * .56], [cx - w * .3, cy - h * .06]], 12, '#C3BDD6', .7, .1); } rect(x + 120, y - 2200, 200, 2300, 'rgba(40,30,70,.22)');
    for (const [dx, dy] of [[-200, -380], [170, -640], [-150, -960], [190, -1300]]) { union([ell(x + dx, y + dy, 80, 24), ell(x + dx - 40, y + dy - 6, 40, 22)], '#5C9A4C', 3.5); tree(x + dx, y + dy - 6, .9, '#4E8A48'); } });
}
EPIC.kurma = (t, o = {}) => {
  const k = o.size || 1, strain = clamp(o.strain || 0), shut = clamp(o.shut || 0), sw = Math.sin(t * 1.1), sw2 = Math.sin(t * 1.1 - 1), ease = 1 - strain * .6;
  const bob = Math.sin(t * .7) * 9 * (1 - strain) + (strain > .5 ? Math.sin(t * 17) * 2 * strain : 0);
  place(o.x || 0, (o.y || 0) + bob * k, 0, k, k, () => {
    if (o.glow !== 0) glowAt(80, -90, 900, '#BFF5D0', .28);
    flipper(150, 80, .1 + sw2 * .28 * ease, 1, SKIND, .82); flipper(-300, 80, .35 - sw * .2 * ease, -1, SKIND, .72);
    shape(blob([[-470, 36], [-570, 66], [-620, 108 + sw * 8], [-540, 104], [-450, 96]]), SKIN, 6);
    const under_ = blob([[-440, 70], [-280, 170], [0, 196], [260, 166], [430, 70], [0, 90]]); shape(under_, SKINL, 6); inside(under_, null, () => { for (let x = -360; x < 400; x += 130) ink([[x, 90], [x + 14, 150], [x + 6, 210]], 5, SKIND, .5, .3); });
    tHead(t, strain, shut);
    if (o.rock) rockOnShell(-20, -268);
    carapace();
    if (o.rock) { union([ell(-250, -266, 58, 26), ell(-170, -296, 46, 24), ell(190, -282, 62, 28), ell(262, -250, 44, 22)], '#8F88A9', 4.6); for (let i = 0; i < 9; i++) { const u = (t * .5 + i / 9) % 1; alpha((1 - u) * (.4 + .6 * strain), () => { line(ell((i % 2 ? 1 : -1) * (230 + u * 150) - 20, -290 - u * 190 - (i % 3) * 30, 9 + i % 3 * 4), 3, '#DFFBF2'); }); } }
    flipper(214, 104, .34 + sw * .36 * ease + strain * .14, 1, SKIN, 1); flipper(-350, 100, .42 - sw2 * .24 * ease, -1, SKIN, .82);
  });
};

// ====================================================================== the poison
const PV = '#4B2370', PK = '#14241E', PA = '#8FD629';
const curl = (x, y, r, a, c, w, d = 1) => { const p = []; for (let i = 0; i <= 14; i++) { const u = i / 14, th = a + d * u * 4.6, q = r * (1 - u * .78); p.push([x + Math.cos(th) * q, y + Math.sin(th) * q]); } ink(p, w, c, .2, .1); };
EPIC.poison = (t, o = {}) => {
  const k = clamp(o.k ?? 1), sz = o.size || 1; if (k <= 0) return;
  place(o.x || 0, o.y || 0, 0, sz, sz, () => {
    const H = 130 + 1380 * sm(k), W = .45 + .55 * sm(k * 1.3), top = sm((k - .45) / .55);
    glowAt(0, -H * .55, 420 + H * .55, '#7BE030', .28 * Math.min(1, k * 3));
    const lobes = [], n = 9; const r = rnd(301);
    for (let i = 0; i <= n; i++) { const u = i / n, y = -H * u, ph = i * 1.9 - t * .9, rad = (lerp(170, 105, sm(u * 1.8)) + 70 * top * sm((u - .6) / .4)) * W; lobes.push([Math.sin(ph) * 66 * W * (.3 + u), y, rad]); for (const s of [-1, 1]) lobes.push([Math.sin(ph) * 66 * W * (.3 + u) + s * rad * (.72 + .12 * Math.sin(t * 1.7 + i * 2 + s)), y + 40 * Math.sin(t * 1.3 + i + s), rad * (.5 + .14 * r())]); }
    for (let i = -4; i <= 4; i++) { if (!top) break; const u = i / 4; lobes.push([u * 440 * top + 26 * Math.sin(t * .8 + i), -H + 66 * u * u * top + 18 * Math.sin(t * 1.4 + i * 2) - 20, (176 - 70 * Math.abs(u)) * W * (.4 + .6 * top)]); }
    for (let i = -3; i <= 3; i++) lobes.push([i * 108 * W, 16 + 10 * Math.sin(t * 2 + i), (104 - 14 * Math.abs(i)) * W]);
    union(lobes.map(([x, y, q]) => ell(x, y, q * 1.08, q)), PV, 7);
    union(lobes.filter((_, i) => i % 2 === 0).map(([x, y, q], i) => ell(x + q * .18 * Math.sin(t + i), y + q * .12, q * .76, q * .7)), PK, 4.5);
    lobes.forEach(([x, y, q], i) => {
      if (i % 3 === 0) curl(x, y, q * .66, t * .9 + i, '#7A3FA8', q * .15, i % 2 ? 1 : -1);
      if (i % 7 === 2) union([ell(x - q * .2, y - q * .1, q * .4, q * .3), ell(x + q * .16, y - q * .24, q * .3, q * .28), ell(x + q * .3, y + q * .08, q * .24, q * .2)], '#5E9E22', 3.5);
      if (i % 4 === 1) curl(x + q * .1, y - q * .1, q * .48, -t * 1.2 + i, PA, q * .12, i % 8 === 1 ? 1 : -1);
    });
    // thin wisps that peel off the sides and coil
    for (let i = 0; i < 6; i++) { const u = .18 + .13 * i, sd = i % 2 ? 1 : -1, x = sd * 170 * W, y = -H * u, l = (190 + 40 * Math.sin(t * 1.3 + i * 2)) * W, q = []; for (let j = 0; j <= 16; j++) { const v = j / 16, th = 1.5708 - v * 5.2 - Math.sin(t + i) * .3 * v, rad = l * .42 * (1 - v * .72); q.push([x + sd * (v * l * .34 + Math.cos(th) * rad), y - l * .34 + Math.sin(th) * rad, 30 * W * (1 - v) + 3]); } shape(tube(q), i % 3 ? PV : '#2C3F22', 4.5); ink(q.map(p => [p[0], p[1]]), 7 * W, PA, .3, .1); }
    for (let i = 0; i < 46; i++) { const a = r(), b = r(), c = r(), u = (c + t * (.1 + .08 * a)) % 1, x = (a - .5) * (700 + 500 * top) * W + 30 * Math.sin(t * 2 + i), y = 40 - u * (H + 260), s = Math.sin(Math.PI * u) * (.6 + .4 * Math.sin(t * 6 + i)); if (s > .25) { glowAt(x, y, 44 * s, '#B8FF4A', .6); star(x, y, 13 * s, b > .7 ? '#F2FFC4' : '#B6F23A'); } }
  });
};
EPIC.stream = (from, to, t, k = 1) => {
  k = clamp(k); if (k <= 0) return;
  const d = sub(to, from), D = len(d) || 1, n = [-d[1] / D, d[0] / D], N = 46, u0 = 1 - sm(k * 1.15), q = Math.sqrt(k);
  const at = (u, ph, amp) => { const w = Math.sin(u * 9 - t * 3.2 + ph) * amp * Math.sin(Math.PI * u), lift = Math.sin(Math.PI * u) * D * .14; return [from[0] + d[0] * u + n[0] * w, from[1] + d[1] * u + n[1] * w - lift]; };
  const strand = (ph, amp, w0, c, lw) => { const A = [], B = [], P2 = []; for (let i = 0; i <= N; i++) P2.push(at(lerp(u0, 1, i / N), ph, amp)); for (let i = 0; i <= N; i++) { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(N, i + 1)], th = Math.atan2(b[1] - a[1], b[0] - a[0]), u = lerp(u0, 1, i / N), r = w0 * q * lerp(1, .16, u) * (.3 + .7 * sm(i / N * 7)) * (1 + .16 * Math.sin(u * 22 - t * 7)); A.push([P2[i][0] + Math.sin(th) * r, P2[i][1] - Math.cos(th) * r]); B.push([P2[i][0] - Math.sin(th) * r, P2[i][1] + Math.cos(th) * r]); } const p = poly([...A, ...B.reverse()]); if (lw) shape(p, c, lw); else fill(p, c); };
  glowAt(to[0], to[1], 110, '#8FE030', .35 * k);
  strand(0, 46, 70, PV, 5.5); strand(0, 46, 38, PK); strand(2.4, 66, 18, PA, 3.5);
  for (let i = 0; i < 12; i++) { const u = lerp(u0, 1, (i / 12 + t * .5) % 1), p = at(u, i * 2, 70); shape(ell(p[0], p[1], (9 - 6 * u) * (1 + i % 3 * .4) * q + 1.5), i % 3 ? PA : '#7A3FA8', 2.6); }
};

// ====================================================================== light, lamp, toy
EPIC.glow = (x, y, r, colour = '#FFE9A0', a = 1) => glowAt(x, y, r, colour, a);
EPIC.rays = (x, y, t, k = 1) => {
  k = clamp(k); if (k <= 0) return; const R = 700 + 900 * k;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [n, spin, a, wd, col] of [[14, .09, .24, .09, '255,226,140'], [11, -.06, .16, .05, '255,250,225']]) { const s = g.createRadialGradient(x, y, 40, x, y, R); s.addColorStop(0, `rgba(${col},${a * k})`); s.addColorStop(1, `rgba(${col},0)`); g.fillStyle = s; g.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * TAU + t * spin, w = wd * (1 + .4 * Math.sin(i * 2.3 + t)), l = R * (.75 + .25 * Math.sin(i * 1.7 + t * .8)); g.moveTo(x, y); g.lineTo(x + Math.cos(q - w) * l, y + Math.sin(q - w) * l); g.lineTo(x + Math.cos(q + w) * l, y + Math.sin(q + w) * l); g.closePath(); } g.fill(); }
  g.restore(); glowAt(x, y, 320 * (.4 + .6 * k), '#FFF4C8', k);
};
EPIC.diya = (x, y, t) => {
  const f = 1 + .09 * Math.sin(t * 11) + .06 * Math.sin(t * 17.3), lean = Math.sin(t * 3.1) * 5 + Math.sin(t * 7.7) * 2.5;
  glowAt(x, y - 80, 230 * (.96 + .04 * f), '#FFC85A', .6);
  fill(ell(x, y + 2, 66, 9), 'rgba(60,30,20,.3)');
  shape(blob([[x - 66, y - 40], [x - 46, y - 8], [x, y + 2], [x + 46, y - 8], [x + 62, y - 36], [x + 88, y - 48], [x + 52, y - 46], [x, y - 40]]), '#C0663C', 4.6);
  shape(ell(x - 4, y - 41, 58, 11), '#E08A52', 4); fill(ell(x - 4, y - 41, 46, 6.5), '#8A4A1E'); ink([[x - 44, y - 24], [x, y - 17], [x + 44, y - 26]], 5, '#FBE3B8', .3, .3); for (let i = -2; i <= 2; i++) fill(ell(x + i * 18, y - 9 - (2 - Math.abs(i)) * 1.5, 3.6), '#FBE3B8');
  const fx = x + 66, fy = y - 48; shape(blob([[fx, fy + 4], [fx - 18 / f, fy - 18], [fx - 8 + lean * .5, fy - 44 * f], [fx + lean, fy - 76 * f], [fx + 9 + lean * .4, fy - 42 * f], [fx + 17 / f, fy - 18]]), '#FF9A2E', 3); fill(blob([[fx, fy], [fx - 9, fy - 16], [fx + lean * .5, fy - 48 * f], [fx + 9, fy - 16]]), '#FFD94A'); fill(ell(fx, fy - 11, 4.5, 9), '#FFFDF0');
};
if (typeof HELD !== 'undefined') HELD.toyturtle = () => { // carved wood, about 80 wide, resting on the palm
  const wood = '#C08A4E', dark = '#8E5F32';
  for (const x of [-22, 14]) shape(blob([[x - 9, 2], [x + 9, 2], [x + 11, 16], [x - 11, 16]]), dark, 3.4);
  shape(tube([[-28, 4, 5], [-42, 9, 2]]), dark, 3.4);
  shape(tube([[20, 0, 9], [32, -8, 10]]), wood, 3.4); shape(ell(37, -11, 13, 11), wood, 3.6); fill(ell(40, -14, 2.6), INK); ink([[40, -5], [46, -7], [49, -10]], 2.2);
  const s = blob([[-34, 6], [-28, -16], [-6, -28], [18, -20], [28, 6], [0, 11]]); shape(s, '#A8723C', 3.8); inside(s, null, () => { for (const [a, b] of [[[-16, -24], [-20, 8]], [[8, -26], [12, 8]], [[-34, -6], [30, -6]]]) ink([a, mix(a, b, .5), b], 2.6, '#6E4522', .8, .8); }); ink([[-22, -14], [-8, -22], [6, -22]], 3, '#E8BC7E'); line(curve([[-33, 5], [0, 10], [27, 5]]), 3.4);
};
if (typeof HELD !== 'undefined') HELD.toyturtle.base = 15;
})();
