// Cartoon animals: calf (the approved drawing), cow, nandi, peacock, mouse. Needs ink.js, poses.js (V) and act.js (E, mixP, osc, tw).
// beast(name, keys, t, { x, y, flip, size, walk, stand, shadow }); keys = [[time, poseChange, moveLength, easing]].
// Faces right; origin = the ground under the middle of the body. walk = world px covered (move x by the same amount).
const { BEASTS, beast } = (() => {
const bik = (a, b, l1, l2, dir) => { const d = sub(b, a), D = clamp(len(d), Math.abs(l1 - l2) + 2, l1 + l2 - .5), t = Math.atan2(d[1], d[0]), c = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)); return [a[0] + Math.cos(t + dir * c) * l1, a[1] + Math.sin(t + dir * c) * l1]; };
const CW = '#FEF1E7', CS = '#F0D8C8', CP = '#FBA898', CN = '#4A3338', CH = '#3D3033', RED = '#D63B3B', GOLD = '#F6B93B', GOLDD = '#C98A1E';
const EYE0 = { px: .4, py: 0, shut: 0, size: 1, top: -1.2 };
const dot = (x, y, r, c) => fill(ell(x, y, r), c);
const ball = (x, y, r, c, w = 4) => shape(ell(x, y, r), c, w);
function eye(x, y, e, lash) { const rx = 21, ry = 24;
  if (e.shut > .5) { const d = e.shut > 1.5 ? -1 : 1; ink([[x - rx, y + 2 * d], [x, y + 11 * d], [x + rx, y + 1 * d]], 6.6, INK, .4, .4); if (d > 0) { ink([[x + rx * .6, y + 8], [x + rx * 1.15, y + 14]], 4); if (lash) { ink([[x + rx * .1, y + 11], [x + rx * .3, y + 21]], 4); ink([[x - rx * .5, y + 9], [x - rx * .65, y + 18]], 4); } } return; }
  const t = e.top ?? -1.2, T = [], B = [], N = 24; for (let i = 0; i <= N; i++) { const u = Math.cos(Math.PI * (1 - i / N)), h = Math.sqrt(1 - u * u), a = Math.max(-h, t), b = Math.max(a, Math.min(h, e.bot ?? 1.2)); T.push([x + u * rx, y + a * ry]); B.push([x + u * rx, y + b * ry]); }
  const p = poly([...T, ...B.reverse()]); line(p, 3); fill(p, '#fff'); inside(p, null, () => { const r = 18.5 * (e.size || 1), px = x + (e.px ?? .3) * 7, py = y + (e.py || 0) * 7; fill(ell(px, py, r * .92, r * 1.06), '#5A2F1A'); fill(ell(px, py + 4, r * .66), '#7A4524'); fill(ell(px, py, r * .56, r * .64), '#120C12'); fill(ell(px + r * .3, py - r * .42, r * .28), '#fff'); }); ink(T, 8, INK, .4, .4);
  if (lash) { const top = u => [x + u * rx, y + Math.max(-Math.sqrt(1 - u * u), t) * ry]; for (const [u, dx, dy] of [[-.82, -15, -5], [-.52, -11, -13], [-.12, -5, -15]]) { const a = top(u); ink([a, [a[0] + dx * .6, a[1] + dy * .5], [a[0] + dx, a[1] + dy]], 5, INK, .8, .1); } } }

// ---------------------------------------------------------------- the calf (approved: drawing unchanged from vrindavan/calf.js)
function cEar(rot, s = 1, far) { place(-44, 16, rot, s, s, () => { const p = blob([[8, -14], [-26, -26], [-72, -18], [-118, 10], [-86, 30], [-42, 32], [-4, 18]]); shape(p, far ? CS : CW); fill(blob([[-14, -6], [-40, -13], [-74, -6], [-100, 9], [-74, 19], [-40, 20], [-16, 10]]), CP); }); }
function cHead(h) {
  const c = h.cheek || 0; if (h.farEar !== undefined) place(30, -30, 0, 1, 1, () => cEar(h.farEar, .8, 1));
  const p = blob([[-4, -60], [36, -46], [66, -16], [98, -14], [122, 2], [121, 24], [96, 42 + c * .5], [60, 52 + c], [22, 60 + c * .6], [-26, 52], [-58, 18], [-54, -28], [-34, -52]]); shape(p, CW);
  const jaw = h.open || 0; if (jaw > .02) { const m = blob([[116, 24], [84, 32], [66, 38], [78, 44 + jaw * 24], [100, 42 + jaw * 26], [114, 34 + jaw * 14]]); shape(m, '#7A2B35', 4.4); inside(m, null, () => fill(ell(92, 46 + jaw * 26, 17, 11), '#EF7A78')); } else ink(h.puff ? [[114, 26], [104, 31], [96, 30]] : [[117, 24], [96, 34], [74, 30], [64, 22]], 4.6, INK, .4, .2);
  inside(p, null, () => { fill(blob([[96, -20], [130, -14], [132, 16], [112, 16], [98, 2]]), CN); }); ink([[110, 1], [115, 4]], 5, '#1d1216');
  if (c > 4) ink([[52, 28], [44, 42 + c * .4], [54, 54 + c * .4]], 3.6, '#D9A692'); fill(ell(56, 30, 13, 7), 'rgba(251,150,140,.38)');
  eye(32, -2, h.eye || {}); const b = h.brow || 0; ink([[14, -38 - b], [30, -45 - b], [48, -36 - b * .7]], 4.6, INK, .2, .2);
  cEar(h.ear || 0);
}
const cHoof = f => place(f.x, f.y, (f.rot || 0), 1, 1, () => shape(blob([[-17, -20], [16, -20], [22, -2], [18, 1], [-18, 1], [-21, -4]]), CH, 4.4));
function cLeg(a, f, hind, far) { const an = [f.x + Math.sin(f.rot || 0) * 18, f.y - 20 * Math.cos(f.rot || 0)], k = bik(a, an, hind ? 74 : 70, hind ? 80 : 74, hind ? 1 : -1), T = tube([[...a, hind ? 38 : 32], [...k, hind ? 21 : 20], [...mix(k, an, .6), 15.5], [...an, 16.5]], { flat1: 1 }); cHoof(f); shape(T, far ? CS : CW); return T; }
const cLegT = (a, f, hind) => { const an = [f.x + Math.sin(f.rot || 0) * 18, f.y - 20 * Math.cos(f.rot || 0)], k = bik(a, an, hind ? 74 : 70, hind ? 80 : 74, hind ? 1 : -1); return tube([[...a, hind ? 44 : 33], [...k, hind ? 20 : 19], [...mix(k, an, .6), 14], [...an, 15.5]], { flat1: 1 }); };
function calf(p) {
  const lie = p.lie > .5, by = -208 + (p.by || 0) + 116 * clamp(p.lie || 0), R = p.rot || 0, B = (x, y) => [x * Math.cos(R) - y * Math.sin(R) + (p.bx || 0), by + x * Math.sin(R) + y * Math.cos(R)], h = p.head, ha = [h.x + (p.bx || 0), by + h.y];
  const body = blob([[138, 10], [112, -52], [66, -84], [0, -74], [-70, -80], [-122, -68], [-146, -24], [-146, 26], [-116, 70], [-50, 76], [20, 82], [88, 86], [128, 58]].map(q => B(...q))), neck = tube([[...B(86, -14), 70], [...mix(B(96, -30), ha, .55), 54], [ha[0] - 6 * Math.cos(h.rot || 0), ha[1] + 18, 44]]);
  const tl = p.tail || 0, t0 = B(-140, -34), tail = tube([[...t0, 13], [t0[0] - 34 - tl * .3, t0[1] + 30, 9], [t0[0] - 30 - tl, t0[1] + 96 - Math.abs(tl) * .5, 7]]), tuft = () => place(t0[0] - 30 - tl, t0[1] + 92 - Math.abs(tl) * .5, tl * .012, 1, 1, () => shape(blob([[0, -8], [-14, 16], [-8, 52], [6, 44], [14, 18]]), CH));
  shape(tail, CW); tuft();
  const F = p.feet;
  if (lie) shape(blob([[100, -70], [150, -72], [184, -50], [186, -30], [160, -16], [110, -14]]), CS);
  else { cLeg(B(106, 34), F.ff, 0, 1); cLeg(B(-84, 26), F.hf, 1, 1); }
  if (!lie) { const Ln = [cLegT(B(80, 40), F.fn, 0), cLegT(B(-108, 24), F.hn, 1)]; cHoof(F.fn); cHoof(F.hn); under([body, neck, ...Ln]); fill(body, CW); fill(neck, CW); Ln.forEach(T => fill(T, CW)); ink([B(-66, 8), B(-52, 34), B(-60, 66)], 4.4, INK, .1, .4); ink([B(110, 20), B(120, 48), B(108, 74)], 4.4, INK, .1, .3); }
  else { under([body, neck]); fill(body, CW); fill(neck, CW); const hl = blob([[-60, -128], [-20, -92], [-26, -40], [-60, -12], [-120, -8], [-140, -50], [-116, -112]]); fill(hl, CW); ink([[-44, -132], [-14, -96], [-22, -46], [-40, -34]], 5, INK, .1, .5); const sh = tube([[-96, -26, 27], [-10, -30, 20], [48, -16, 15]], { flat1: 1 }); place(56, -14, -1.45, .95, .95, () => shape(blob([[-15, -8], [15, -8], [18, 18], [-18, 18]]), CH, 4.4)); shape(sh, CW); fill(ell(-98, -40, 40, 30), CW); const fr = blob([[60, -70], [120, -74], [158, -52], [166, -28], [146, -6], [96, 0], [66, -6], [62, -22], [84, -34]]); shape(fr, CW); fill(ell(86, -66, 34, 26), CW); ink([[132, -30], [104, -30], [84, -36]], 4, INK, .3, .1); }
  fill(tube([[...B(96, -30), 56], [...mix(B(96, -30), ha, .8), 40]]), CW); if (p.fold !== 0) ink([[ha[0] - 44, ha[1] + 58], [ha[0] - 60, ha[1] + 84]], 4, INK, .1, .1);
  place(ha[0], ha[1], h.rot || 0, 1, 1, () => cHead(h));
}

// ---------------------------------------------------------------- the grown cattle: cow and nandi share one skeleton
const KIND = {
  cow: { coat: '#FFF6EA', shade: '#EBD3BC', muzzle: '#F4B3A4', hoof: '#4A3B38', horn: '#E9D3A8', tuft: '#8C6A50' },
  nandi: { coat: '#F8F7F3', shade: '#D6D5DA', muzzle: '#A89C9E', hoof: '#35303A', horn: '#D9D2C4', tuft: '#4A444E', bull: 1 } };
function ear(K, rot, far) { place(-52, -38, rot, far ? .8 : 1, far ? .8 : 1, () => { shape(blob([[10, -18], [-34, -34], [-90, -30], [-134, -6], [-100, 20], [-50, 30], [0, 20]]), far ? K.shade : K.coat); fill(blob([[-20, -10], [-52, -20], [-90, -16], [-114, -5], [-88, 10], [-50, 17], [-18, 8]]), far ? '#DF9C8E' : CP); }); }
function horn(K, far) { const b = K.bull, pts = far ? (b ? [[26, -80, 24], [60, -122, 18], [58, -166, 10], [40, -190, 3]] : [[22, -82, 16], [46, -112, 12], [44, -142, 3]]) : (b ? [[-22, -78, 30], [-42, -130, 23], [-30, -180, 13], [-4, -208, 3]] : [[-18, -80, 19], [-32, -116, 14], [-18, -146, 8], [2, -158, 2.5]]);
  const T = tube(pts); shape(T, far ? '#CDB896' : K.horn, 4.6); if (b) { inside(T, null, () => { const a = pts[pts.length - 2], c = pts[pts.length - 1]; fill(ell(c[0], c[1], 44), far ? GOLDD : GOLD); }); line(T, 2.5); const a = pts[pts.length - 2]; ink([[a[0] - 24, a[1] + 14], [a[0], a[1] + 20], [a[0] + 22, a[1] + 8]].map(q => far ? [q[0] - 2, q[1] + 6] : q), 7, GOLDD, .6, .6); }
  else ink([[pts[1][0] - 9, pts[1][1] + 6], [pts[1][0] + 8, pts[1][1] + 1]], 3, '#A98F68'); }
function bigHead(K, h) { const b = K.bull;
  horn(K, 1); place(64, -12, 0, 1, 1, () => ear(K, -(h.farEar ?? (h.ear || 0)) + .5, 1));
  const p = blob(b ? [[-6, -96], [52, -88], [94, -48], [132, -14], [180, 6], [198, 44], [186, 86], [146, 104], [92, 92], [30, 82], [-36, 62], [-78, 12], [-78, -48], [-48, -84]]
                   : [[-6, -94], [46, -82], [82, -40], [126, -2], [178, 22], [200, 54], [190, 92], [152, 108], [104, 96], [44, 72], [-20, 54], [-70, 8], [-72, -48], [-46, -82]]);
  shape(p, K.coat); const o = clamp(h.open || 0);
  inside(p, null, () => { fill(blob(b ? [[134, 0], [182, -6], [215, 40], [200, 100], [140, 122], [112, 74], [112, 30]] : [[136, 12], [182, 6], [218, 50], [204, 108], [148, 126], [112, 84], [114, 46]]), K.muzzle); if (!b) fill(blob([[-60, -60], [-30, -30], [-30, 20], [-60, 40], [-100, 0]]), 'rgba(222,190,160,.45)'); });
  ink(b ? [[132, 2], [112, 30], [112, 70], [128, 96]] : [[136, 14], [114, 44], [114, 80], [130, 100]], 3.6, INK, .2, .2);
  fill(ell(168, 38, 7, 11, -.5), '#3A2228'); if (b) fill(ell(192, 30, 4, 7, -.5), '#3A2228');
  if (o > .02) { const m = blob([[190, 84], [150, 80], [118, 80], [132, 86 + o * 34], [164, 90 + o * 36], [186, 88 + o * 18]]); shape(m, '#7A2B35', 4.4); inside(m, null, () => fill(ell(150, 98 + o * 34, 26, 15), '#EF7A78')); } else ink([[191, 78], [166, 88], [136, 82], [126, 72]], 4.6, INK, .4, .2);
  fill(ell(88, 34, 19, 10), b ? 'rgba(251,150,140,.22)' : 'rgba(251,150,140,.36)');
  const e = h.eye || {}; place(42, -20, 0, b ? 1.08 : 1.2, b ? 1.08 : 1.2, () => eye(0, 0, e, !b)); const br = h.brow || 0;
  ink(b ? [[10, -56 - br * .4], [42, -62 - br], [78, -46 - br]] : [[14, -60 - br], [40, -68 - br], [66, -56 - br * .7]], b ? 7.5 : 4.4, INK, .2, .2);
  horn(K, 0); shape(blob(b ? [[-30, -84], [0, -106], [30, -96], [14, -84], [2, -68], [-12, -82]] : [[-34, -82], [-14, -108], [6, -92], [30, -102], [28, -82], [4, -74]]), K.coat, 4.4);
  ear(K, h.ear || 0);
}
const bHoof = (K, f, far) => place(f.x, f.y, f.rot || 0, 1, 1, () => { shape(blob([[-28, -38], [24, -38], [38, -6], [33, 1], [-30, 1], [-34, -10]]), far ? '#2C242A' : K.hoof, 4.6); ink([[16, 2], [12, -10], [8, -24]], 4.2, INK, .6, .1); });
const ankle = f => [f.x - 2 * Math.cos(f.rot || 0) + Math.sin(f.rot || 0) * 34, f.y - 34 * Math.cos(f.rot || 0)];
function bLeg(K, a, f, hind, far) { const an = ankle(f), b = K.bull ? 1.12 : 1, s = far ? .9 : 1, k = hind ? bik(a, an, 265, 200, 1) : bik(a, an, 195, 184, -1);
  return tube((hind ? [[...a, 86], [...mix(a, k, .55), 56], [...k, 31], [...mix(k, an, .55), 23], [...an, 27]] : [[...a, 62], [...mix(a, k, .6), 40], [...k, 31], [...mix(k, an, .55), 23], [...an, 27]]).map(q => [q[0], q[1], q[2] * b * s]), { flat1: 1 }); }
function bell(x, y, s = 1) { place(x, y, 0, s, s, () => { ball(0, 4, 8, GOLDD, 3.5); shape(blob([[-12, 10], [0, 6], [12, 10], [18, 34], [28, 48], [0, 52], [-28, 48], [-18, 34]]), GOLD, 4.4); ink([[-18, 42], [0, 45], [18, 42]], 3.4, GOLDD); dot(0, 57, 8, INK); dot(0, 56, 4.5, GOLDD); dot(-8, 24, 4, '#FFE7A0'); }); }
function big(K, p) { const b = K.bull, lie = clamp(p.lie || 0), down = lie > .5;
  const ay = -470 + (p.by || 0) + 300 * lie, R = p.rot || 0, B = (x, y) => [x * Math.cos(R) - y * Math.sin(R) + (p.bx || 0), ay + x * Math.sin(R) + y * Math.cos(R)], h = p.head, ha = B(h.x, h.y), hr = h.rot || 0, H = (x, y) => [ha[0] + x * Math.cos(hr) - y * Math.sin(hr), ha[1] + x * Math.sin(hr) + y * Math.cos(hr)];
  const body = blob((b ? [[262, -40], [226, -150], [180, -216], [120, -258], [52, -240], [10, -176], [-90, -160], [-190, -184], [-275, -162], [-314, -90], [-310, 10], [-262, 92], [-150, 128], [0, 168], [140, 156], [236, 110], [276, 40]]
                       : [[250, -40], [214, -130], [140, -170], [30, -148], [-90, -150], [-200, -176], [-274, -148], [-304, -76], [-298, 12], [-250, 86], [-150, 132], [-20, 170], [110, 156], [212, 108], [260, 36]]).map(q => B(...q)));
  const n0 = B(140, -60), end = H(-14, 18), neck = tube([[...n0, b ? 128 : 108], [...mix(B(184, -96), end, .5), b ? 100 : 72], [...end, b ? 72 : 56]]);
  const chest = B(236, 96), dew = b ? blob([H(70, 76), H(0, 62), mix(B(150, -40), ha, .35), B(170, 40), B(236, 120), mix(chest, H(30, 90), .3), mix(chest, H(30, 90), .66)]) : null;
  const t0 = B(-292, -122), tl = p.tail || 0, t1 = [t0[0] - 46 - tl * .4, t0[1] + 80], t2 = [t0[0] - 34 - tl * 1.6, Math.min(t0[1] + 300, -30)];
  shape(tube([[...t0, 24], [...t1, 13], [...t2, 9]]), K.coat); place(t2[0], t2[1] - 6, tl * .012, 1, 1, () => shape(blob([[0, -16], [-24, 26], [-16, 78], [-2, 62], [8, 82], [24, 34]]), K.tuft));
  const F = p.feet, legs = !down;
  if (legs) { for (const [a, f, hind] of [[B(196, 42), F.ff, 0], [B(-160, -14), F.hf, 1]]) { bHoof(K, f, 1); shape(bLeg(K, a, f, hind, 1), K.shade); }
    if (!b) { const u = q => B(q[0] - 118, q[1] + 156); for (const x of [-34, 2, 38]) shape(tube([[...u([x, 26]), 13], [...u([x + 3, 66]), 9]]), '#EE9A8C', 4.6); shape(blob([[-76, -30], [0, -44], [78, -26], [64, 30], [18, 50], [-44, 42], [-74, 8]].map(u)), CP); } }
  else shape(blob([[190, -96], [262, -92], [306, -56], [300, -18], [240, -8], [190, -20]]), K.shade);
  const Ln = legs ? [bLeg(K, B(150, 50), F.fn, 0), bLeg(K, B(-212, -20), F.hn, 1)] : [];
  if (legs) { bHoof(K, F.fn); bHoof(K, F.hn); }
  const all = [body, neck, ...(dew ? [dew] : []), ...Ln]; under(all); all.forEach(q => fill(q, K.coat));
  inside(body, [neck, ...Ln], () => { fill(blob([[-330, 40], [-170, 96], [20, 130], [170, 108], [280, 40], [300, 200], [-320, 210]].map(q => B(...q))), K.shade); });
  if (legs) { ink([B(-128, -74), B(-92, 8), B(-108, 96), B(-150, 128)], 4.6, INK, .1, .4); ink([B(176, 60), B(208, 110), B(200, 150)], 4.4, INK, .1, .3); }
  if (dew) ink([mix(chest, H(30, 90), .5), mix(B(196, 30), ha, .34), H(2, 92)], 3.8, K.shade, .1, .1);
  if (b) { // saddle cloth, wraps the back
    const cloth = [[-150, -240], [20, -240], [34, -56], [20, 14], [-54, 40], [-130, 20], [-160, -54]].map(q => B(...q));
    inside(body, null, () => { const c = poly(cloth); fill(c, RED); line(curve([cloth[1], cloth[2], cloth[3], cloth[4], cloth[5], cloth[6], cloth[0]]), 34, GOLD); line(curve([cloth[1], cloth[2], cloth[3], cloth[4], cloth[5], cloth[6], cloth[0]]), 40); line(curve([cloth[1], cloth[2], cloth[3], cloth[4], cloth[5], cloth[6], cloth[0]]), 30, GOLD); const m = B(-62, -70); ball(m[0], m[1], 24, GOLD); dot(m[0], m[1], 10, RED); for (const [x, y] of [[-116, -36], [-6, -40], [-64, -8], [-116, -112], [-8, -114]]) { const q = B(x, y); dot(q[0], q[1], 8, GOLD); } });
    for (const [x, y] of [[20, 20], [-54, 48], [-128, 26]]) { const q = B(x, y); ball(q[0], q[1] + 6, 10, GOLD); }
    ink([B(52, -236), B(120, -256), B(184, -214)], 3.6, K.shade, .1, .1); ink([B(20, -178), B(70, -134), B(150, -148)], 4, INK, .1, .1); }
  if (down) { // folded legs: haunch at the back, forelegs tucked under the chest
    const hl = blob([[-214, -248], [-130, -196], [-112, -96], [-140, -40], [-240, -16], [-316, -60], [-308, -186]].map(q => [q[0] + (p.bx || 0), q[1]]));
    place(70, -24, -1.57 + .1, 1, 1, () => shape(blob([[-24, -16], [20, -16], [30, 26], [-30, 26]]), K.hoof, 4.6)); shape(tube([[-214, -42, 48], [-70, -44, 33], [56, -28, 24]], { flat1: 1 }), K.coat); fill(hl, K.coat); ink([[-238, -16], [-292, -30], [-316, -66], [-314, -150], [-296, -196]].map(q => [q[0] + (p.bx || 0), q[1]]), 6, INK, .4, .7); ink([[-270, -200], [-196, -236], [-128, -188], [-108, -104], [-138, -48], [-178, -34]], 5.5, INK, .15, .5);
    place(152, -22, 1.5, 1, 1, () => { shape(blob([[-24, -16], [20, -16], [30, 26], [-30, 26]]), K.hoof, 4.6); ink([[6, 28], [6, 6]], 4); }); const fr = tube([[204, -112, 52], [300, -40, 37], [238, -22, 25], [156, -22, 22]], { flat1: 1 }); shape(fr, K.coat); fill(ell(200, -112, 48, 46), K.coat); ink([[158, -150], [152, -104], [176, -66]], 4.4, INK, .2, .4); ink([[292, -52], [306, -36], [294, -22]], 3.6, K.shade); }
  // neck band, clipped to the neck so it wraps in every pose
  const c0 = mix(n0, ha, b ? .56 : .6), d = sub(ha, n0), dl = len(d) || 1, u = [d[0] / dl, d[1] / dl]; let n = [-u[1], u[0]]; if (n[1] < 0) n = [-n[0], -n[1]];
  const at = (a, along) => [c0[0] + n[0] * a + u[0] * along, c0[1] + n[1] * a + u[1] * along], w = b ? 112 : 84, band = [at(-w * 1.3, 8), at(0, -14), at(w * .7, -20), at(w * 1.5, -6)];
  const sm = sample(band, false, 30);
  const inN = q => { const m = g.getTransform().transformPoint(new DOMPoint(q[0], q[1])); return g.isPointInPath(neck, m.x, m.y) || (!!dew && g.isPointInPath(dew, m.x, m.y)); };
  const on = sm.filter(inN); if (on.length > 4) { const s = poly(on, false), lowest = on.reduce((a, q) => q[1] > a[1] ? q : a);
    if (b) { line(s, 58); line(s, 48, GOLD); line(s, 30, RED); for (let i = 1; i < 5; i++) { const q = on[Math.floor(on.length * (i / 5))]; dot(q[0], q[1], 6, GOLD); } for (const f of [.62, .8]) { const q = on[Math.floor((on.length - 1) * f)]; bell(q[0], q[1] + 24, .9); } bell(lowest[0], lowest[1] + 24, 1.25); }
    else { line(s, 27); line(s, 17, RED); bell(lowest[0] - 4, lowest[1] + 2, 1.15); } }
  place(ha[0], ha[1], hr, 1, 1, () => bigHead(K, h));
}

// ---------------------------------------------------------------- peacock
const BLUE = '#1F5FBF', BLUED = '#173F8C', TEAL = '#138A80', GREEN = '#2FA05A', GREEND = '#1F7047', LEG = '#B59A86';
function spot(x, y, a, s) { place(x, y, a, s, s, () => { fill(ell(0, 0, 27, 21), GOLD); fill(ell(2, 0, 19, 15), '#19A79A'); fill(ell(5, 0, 11, 11), BLUED); dot(9, -3, 3.6, '#9FD8FF'); }); }
function pLeg(a, f, far) { const an = [f.x - 6, f.y - 16], k = bik(a, an, 66, 66, 1), c = far ? '#8F7769' : LEG; shape([tube([[...a, 15], [...k, 8], [...an, 7]])], c, 4.4);
  place(f.x - 6, f.y - 8, (f.rot || 0) * .7, 1, 1, () => { const t = [tube([[0, -8, 7], [20, 2, 5.5], [38, 6, 3]]), tube([[0, -8, 7], [12, 4, 5], [20, 8, 3]]), tube([[0, -8, 7], [-18, 5, 3.5]])]; shape(t, c, 4); }); }
function peacock(p) { const fan = clamp(p.fan || 0), by = -172 + (p.by || 0), bx = p.bx || 0, h = p.head, ha = [h.x + bx, h.y + by], tl = p.tail || 0, R = p.rot || 0, B = (x, y) => [x * Math.cos(R) - y * Math.sin(R) + bx, by + x * Math.sin(R) + y * Math.cos(R)];
  if (fan > .08) { const c = B(-30, -6), N = 15, o = E.io(fan), feather = (i, len0, wid, col) => { const u = i / (N - 1), open = lerp(162, 378, u), a = lerp(176 + (u - .5) * 14, open, o) * RAD + tl * .0006, L0 = lerp(300, len0, o); place(c[0], c[1], a, 1, 1, () => { const q = blob([[0, -8], [L0 * .5, -wid * .55], [L0 * .86, -wid], [L0 + 14, 0], [L0 * .86, wid], [L0 * .5, wid * .55], [0, 8]]); shape(q, col, 4.6); ink([[30, 0], [L0 * .55, 0], [L0 * .78, 0]], 3, '#9BD37A', .2, .2); spot(L0 * .84, 0, 0, lerp(.8, 1.15, o) * wid / 40); }); };
    for (let i = 0; i < N; i++) feather(i, 345, 40, i % 2 ? GREEND : GREEN);
    for (let i = 0; i < N - 1; i++) feather(i + .5, 232, 31, i % 2 ? TEAL : '#1C9C6C'); }
  else { const s = tl * .5, T = blob([B(-40, -52), B(-130, -34), [bx - 260 - s * .5, by + 44], [bx - 385 - s, -54], [bx - 452 - s, -16], [bx - 370 - s, -6], [bx - 260 - s * .4, by + 92], B(-130, 52), B(-50, 40)]); shape(T, GREEN); inside(T, null, () => { fill(blob([B(-60, 24), [bx - 250, by + 84], [bx - 460 - s, -12], [bx - 300, 0], B(-70, 70)]), GREEND); });
    for (const k of [-1, 0, 1]) ink([B(-80, k * 24 - 4), [bx - 230 - s * .3, by + 40 + k * 22], [bx - 400 - s, -32 + k * 12]], 3.4, '#9BD37A', .2, .1);
    for (const [x, y, r] of [[-190, -2, .8], [-184, 48, .8], [-262, 46, .9], [-280, 88, .8], [-340, 100, .9], [-396, 134, .85]]) spot(bx + x - s * (-x / 420), Math.min(by + y, -26), 2.65, r); }
  const F = p.feet; pLeg(B(24, 34), F.f, 1); pLeg(B(-12, 38), F.n, 0);
  const body = blob([B(86, -26), B(46, -62), B(-24, -60), B(-86, -30), B(-92, 16), B(-44, 56), B(30, 62), B(80, 30)]), end = [ha[0] - 8, ha[1] + 14], n0 = B(52, -4), low = h.y > -80 ? 1 : 0;
  const neck = tube([[...n0, 48], [...mix(n0, end, .36).map((v, i) => v + (i ? 0 : 24 * (1 - low))), 27], [...mix(n0, end, .72).map((v, i) => v + (i ? 0 : -6)), 21], [...end, 27]]);
  under([body, neck]); fill(body, BLUE); fill(neck, BLUE);
  inside(body, neck, () => fill(blob([B(-100, 0), B(-20, 36), B(60, 30), B(90, 70), B(-80, 90)]), BLUED));
  const wing = blob([B(34, -26), B(-30, -42), B(-92, -20), B(-118, 16), B(-60, 20), B(-6, 26), B(34, 6)]); shape(wing, '#C79A6B', 4.6); inside(wing, null, () => { for (const [x, y] of [[-10, -26], [-46, -22], [-78, -10], [-26, -4], [-60, 2], [6, -6]]) ink([B(x - 12, y - 6), B(x + 2, y + 6), B(x + 16, y - 4)], 4, '#6E4A33'); fill(blob([B(-70, 8), B(-10, 12), B(30, -4), B(40, 40), B(-130, 40)]), '#2E5FA8'); }); ink([B(-92, 14), B(-40, 8), B(16, -2)], 3.6);
  place(ha[0], ha[1], h.rot || 0, 1, 1, () => {
    for (const [a, l, s] of [[-2.25, 56, .9], [-1.95, 66, 1], [-1.66, 70, 1.05], [-1.37, 62, .95], [-1.1, 52, .85]]) { const aa = a + (h.ear || 0) * .4, q = [-6 + Math.cos(aa) * (l + 30), -12 + Math.sin(aa) * (l + 30)]; ink([[-6, -28], mix([-6, -28], q, .5), q], 3.6); ball(q[0], q[1], 9.5 * s, TEAL, 3.4); dot(q[0], q[1], 3.8 * s, BLUED); }
    const o = clamp(h.open || 0); shape(blob([[34, 8], [54, 14 + o * 16], [80, 16 + o * 26], [56, 26 + o * 18], [32, 26]]), '#C9973F', 4.2); shape(blob([[30, -14], [58, -8], [86, 10 - o * 4], [60, 14], [34, 16]]), '#F2C25C', 4.4);
    const head = blob([[-6, -42], [28, -34], [46, -6], [40, 24], [14, 40], [-22, 36], [-42, 8], [-34, -28]]); shape(head, BLUE);
    fill(blob([[-6, -26], [22, -30], [44, -10], [26, -6], [0, -4]]), '#fff'); fill(blob([[-4, 18], [20, 22], [36, 18], [22, 33], [0, 30]]), '#fff'); fill(ell(30, 14, 8, 5), 'rgba(251,150,140,.6)');
    place(10, -6, 0, .82, .82, () => eye(0, 0, h.eye || {}, 1)); const br = h.brow || 0; if (br) ink([[-4, -32 - br], [12, -36 - br], [28, -30 - br * .6]], 4); });
}

// ---------------------------------------------------------------- the little mouse
const MF = '#B9AFC0', MS = '#998EA3', MB = '#EFE6E4', MP = '#F4A6A8';
function mEar(x, y, a, s, far) { place(x, y, a, s, s, () => { ball(0, -22, 28, far ? MS : MF, 4.6); fill(ell(2, -20, 18, 19), far ? '#D98C93' : MP); }); }
const paw = (x, y, c, a = 0) => shape(ell(x, y, 11, 7, a), c, 4);
function sweetBall(x, y) { ball(x, y, 19, '#F5A623', 4.4); fill(ell(x - 5, y - 6, 7, 5), '#FFD36B'); for (const [a, b] of [[6, -8], [9, 4], [-2, 7], [-10, 3], [1, -1]]) dot(x + a, y + b, 2.6, '#C77412'); }
function mouse(p) { const s = E.io(clamp(p.sit || 0)), h = p.head, by = p.by || 0, tl = p.tail || 0, F = p.feet;
  const c = [lerp(-8, -10, s), lerp(-46, -53, s) + by], R = lerp(-.08, -1.1, s) + (p.rot || 0), B = (x, y) => [c[0] + x * Math.cos(R) - y * Math.sin(R), c[1] + x * Math.sin(R) + y * Math.cos(R)], ha = [h.x + lerp(0, -30, s), h.y + by + lerp(0, -37, s)];
  const t0 = B(-44, 12), tail = tube([[...t0, 7], [t0[0] - 40, -10, 6], [t0[0] - 74, -16 - tl * .3, 4.5], [t0[0] - 80 - tl * .2, -50 - tl, 3]]); shape(tail, MP, 4.2);
  const leg = (a, f, col) => { shape(tube([[...a, 10], [f.x, f.y - 8, 6]]), col, 4.2); paw(f.x + 5, f.y - 6, MP); };
  if (s < .5) { leg(B(28, 14), F.ff, MS); leg(B(-22, 18), F.hf, MS); } else paw(16, -13, '#D98C93');
  mEar(ha[0] + 16, ha[1] - 22, .5 - (h.ear || 0) * .5, .92, 1);
  const body = blob([B(46, -8), B(30, -32), B(-8, -40), B(-44, -28), B(-54, 4), B(-36, 30), B(4, 34), B(36, 22)]), neck = tube([[...B(24, -4), 27], [ha[0] - 10, ha[1] + 14, 22]]);
  under([body, neck]); fill(body, MF); fill(neck, MF);
  inside(body, neck, () => fill(blob([B(-20, 24), B(20, 10), B(46, -16), B(60, 30), B(0, 50)]), MB));
  inside(body, null, () => { const q = [B(-30, -60), B(8, -60), B(10, -6), B(-6, 10), B(-30, 4), B(-44, -30)]; const cl = poly(q); fill(cl, RED); const e = curve([q[1], q[2], q[3], q[4], q[5]]); line(e, 18); line(e, 11, GOLD); const m = B(-14, -18); dot(m[0], m[1], 5.5, GOLD); });
  if (s < .5) { leg(B(22, 20), F.fn, MF); leg(B(-30, 16), F.hn, MF); }
  else { shape(blob([[-44, -40], [-14, -44], [2, -24], [-6, -8], [-40, -8], [-52, -22]].map(q => [q[0], q[1] + by * .3])), MF, 4.6); paw(8, -6, MP); }
  place(ha[0], ha[1], h.rot || 0, 1, 1, () => {
    const o = clamp(h.open || 0), head = blob([[-4, -34], [24, -26], [46, -8], [66, 4], [62, 16], [38, 24], [8, 34], [-24, 28], [-38, 2], [-28, -24]]); shape(head, MF);
    inside(head, null, () => fill(blob([[10, 14], [40, 8], [68, 12], [50, 34], [10, 40]]), MB));
    if (o > .02) { const m = blob([[52, 16], [34, 18], [40, 22 + o * 14], [50, 20 + o * 10]]); shape(m, '#7A2B35', 3.6); } else ink([[52, 16], [44, 22], [34, 19]], 3.8);
    shape(blob([[39, 19], [46, 20], [44, 28], [39, 27]]), '#fff', 2.8); ball(65, 6, 7.5, '#E8707C', 3.6); for (const [a, b] of [[-6, -8], [2, 3], [1, 14]]) ink([[46, 9 + b * .4], [66, 12 + a * .2 + b], [82, 10 + b * 1.7]], 2.4);
    fill(ell(24, 15, 9, 5), 'rgba(244,120,140,.4)'); place(16, -5, 0, .66, .66, () => eye(0, 0, h.eye || {})); const br = h.brow || 0; ink([[6, -27 - br], [17, -31 - br], [28, -25 - br * .6]], 3.4);
    mEar(-20, -20, -.35 + (h.ear || 0) * .7, 1.05); });
  const sh = [ha[0] - 4, ha[1] + 40];
  if (p.sweet > .5) { const q = [lerp(ha[0] + 62, ha[0] + 36, s), lerp(-19, ha[1] + 46, s)]; if (s > .5) { shape(tube([[...sh, 9], [q[0] - 12, q[1] + 14, 7]]), MS, 4); } sweetBall(q[0], q[1]); if (s > .5) { shape(tube([[sh[0] - 6, sh[1] + 4, 9], [q[0] - 20, q[1] + 12, 7]]), MF, 4); paw(q[0] - 12, q[1] + 11, MP, -.5); paw(q[0] + 10, q[1] + 15, MP, .3); } }
  else if (s > .5) { shape(tube([[...sh, 9], [sh[0] + 22, sh[1] + 14, 7]]), MF, 4); paw(sh[0] + 27, sh[1] + 16, MP, .4); }
}

// ---------------------------------------------------------------- walking, acting, the call
const foot = (d, off, S, st, lift) => { const q = d / S + off, f = q - Math.floor(q), h = st * S / 2; if (f < st) return { x: h - f * S, y: 0, rot: 0, down: 1 }; const u = (f - st) / (1 - st); return { x: lerp(-h, h, u - Math.sin(u * 6.283) / 6.283 * .6), y: -lift * Math.sin(Math.PI * u), rot: .9 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * .5), down: 0 }; };
const TIP = { hn: 0, fn: .25, hf: .5, ff: .75 };
// stride, share of the time on the ground, lift, order of the feet; stand = where the feet are when standing
const HEAD = (x, y, more) => ({ x, y, rot: 0, ear: 0, open: 0, brow: 0, eye: { ...EYE0 }, ...more });
const DEF = {
  calf: { draw: calf, gait: [130, .75, 34, TIP], stand: { fn: { x: 74, y: 0 }, ff: { x: 122, y: -8 }, hn: { x: -104, y: 0 }, hf: { x: -48, y: -8 } }, rest: { by: 0, bx: 0, rot: 0, tail: 0, lie: 0, head: HEAD(164, -100, { ear: -.05 }) }, shadow: [8, 185], breath: 1.6, ph: 0 },
  cow: { draw: p => big(KIND.cow, p), gait: [300, .68, 55, TIP], stand: { fn: { x: 178, y: 0 }, ff: { x: 250, y: -12 }, hn: { x: -240, y: 0 }, hf: { x: -168, y: -12 } }, rest: { by: 0, bx: 0, rot: 0, tail: 0, lie: 0, head: HEAD(350, -200) }, shadow: [0, 370], breath: 4, ph: 1.1 },
  nandi: { draw: p => big(KIND.nandi, p), size: 1, gait: [300, .68, 55, TIP], stand: { fn: { x: 178, y: 0 }, ff: { x: 250, y: -12 }, hn: { x: -240, y: 0 }, hf: { x: -168, y: -12 } }, rest: { by: -2, bx: 0, rot: 0, tail: 0, lie: 0, head: HEAD(366, -192, { eye: { ...EYE0, top: -.62 } }) }, shadow: [0, 390], breath: 4.5, ph: 2.3 },
  peacock: { draw: peacock, gait: [170, .62, 46, { n: 0, f: .5 }], stand: { n: { x: 4, y: 0 }, f: { x: 44, y: -6 } }, rest: { by: 0, bx: 0, rot: 0, tail: 0, fan: 0, head: HEAD(106, -156) }, shadow: [-90, 210], breath: 1.6, ph: .7 },
  mouse: { draw: mouse, gait: [56, .65, 12, TIP], stand: { fn: { x: 28, y: 0 }, ff: { x: 44, y: -4 }, hn: { x: -40, y: 0 }, hf: { x: -22, y: -4 } }, rest: { by: 0, rot: 0, tail: 0, sit: 0, sweet: 0, head: HEAD(46, -66) }, shadow: [-6, 75], breath: 1, ph: 1.9, ink: .82 } };
function feetAt(D, d, stand) { const [S, st, lift, off] = D.gait, o = {};
  for (const k in off) { const c = D.stand[k]; if (d === undefined) { o[k] = { ...c, rot: 0, down: 1 }; continue; } const f = foot(d, off[k], S, st, lift), x = c.x + f.x, y = c.y + f.y, v = E.io(clamp((stand || 0) * 1.6 - ((k[1] || k) === 'n' ? .6 : 0)));
    o[k] = { x: lerp(x, c.x, v), y: lerp(y, c.y, v) - .4 * lift * Math.sin(Math.PI * v) * Math.min(1, Math.abs(x - c.x) / 30), rot: f.rot * (1 - v), down: v === 0 ? f.down : v === 1 ? 1 : 0 }; }
  return o; }
function beast(name, keys, t, o = {}) { const D = DEF[name]; if (!D) throw new Error('no animal called ' + name); t = o.hold === undefined ? tw(t) : tw(o.hold) + t - o.hold;   // hold: see draw() in 16-api.js
  const K = (keys && keys.length ? keys : [[0, {}]]).map(k => [k[0], V(D.rest, k[1] || {}), k[2], k[3]]);
  const at = u => { let p = K[0][1]; for (let i = 1; i < K.length; i++) { const [s, q, d = .35, e = 'snap'] = K[i]; if (u >= s) p = mixP(p, q, u >= s + d ? 1 : E[e]((u - s) / d)); } return V(p, {}); };
  const p = at(t), q = at(Math.max(0, t - .125)), ph = D.ph, size = o.size || 1, d = o.walk === undefined ? undefined : o.walk / size, going = d === undefined ? 0 : 1 - clamp(o.stand || 0);
  const lag = clamp((q.head.y - p.head.y) * .006 + (q.head.rot - p.head.rot) * 1.2, -.5, .5), fk = (t + ph * 1.7) % 3.7, flick = fk < .3 ? Math.sin(fk / .3 * 9.4) * .32 : 0;
  let shut = p.head.eye.shut; if (shut < .5 && (t + ph) % 3.3 < .11) shut = 1;
  const bob = going ? Math.sin(d / D.gait[0] * 12.566) : 0, br = osc(t, .34, D.breath, ph);
  p.head = V(p.head, { ear: p.head.ear - lag + osc(t, .31, .05, ph) + flick, eye: { shut }, y: p.head.y + bob * D.breath * 1.6 * going - br * .4, x: p.head.x + (name === 'peacock' ? bob * 10 * going : 0) });
  p.by += br + bob * D.breath * going; p.tail += osc(t, .55, name === 'mouse' ? 8 : 15, ph);
  p.feet = feetAt(D, d, o.stand);
  const x = o.x || 0, y = o.y || 0, sx = (o.flip ? -1 : 1) * size;
  if (o.shadow !== 0) fill(ell(x + D.shadow[0] * sx, y + 2, D.shadow[1] * size, D.shadow[1] * size * (name === 'mouse' ? .15 : .12)), 'rgba(48,74,36,.38)');
  place(x, y, 0, sx, size, () => { const w = L; if (D.ink) L *= D.ink; D.draw(p); L = w; });
  const feet = {}; for (const k in p.feet) feet[k] = { x: x + p.feet[k].x * sx, y: y + p.feet[k].y * size, down: p.feet[k].down };
  return { pose: p, feet }; }
const BEASTS = {}; for (const n in DEF) BEASTS[n] = { ...DEF[n], name: n };
return { BEASTS, beast };
})();
