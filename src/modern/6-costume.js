// Costume hats: every special hat, helmet and crown.
// Hats listed here stand taller than usual, so raised hands pass beside them (7-body.js).
const TALLHATS = { wizard: 1, horned: 1, knight: 1, kabuto: 1, galea: 1, cowboy: 1, tophat: 1, tricorn: 1, santa: 1, gnome: 1, fire: 1, crown: 1, nemes: 1, bubble: 1 };
// Same drawing space as 6-head.js: head radius 100 round 0,0, the face looks toward +x. VW is 1 facing the camera.
const HATBACK = {};   // what a hat shows behind the head and body
// hats that hide all the hair, and hats that keep the hair but press it under their edge
const HATCOVERS = { hood: 1, knight: 1, kabuto: 1, galea: 1, nemes: 1, turban: 1, jet: 1 };
const HATPRESS = { wizard: 1, horned: 1, cowboy: 1, fedora: 1, tophat: 1, tricorn: 1, robin: 1, deerstalker: 1, santa: 1, gnome: 1, fire: 1, police: 1 };
const HATLIGHT = { crown: 1, tiara: 1, circlet: 1, laurel: 1, goggles: 1, visor: 1, bubble: 1 };   // no shadow on the forehead
Object.assign(TUCKED, HATPRESS);
const hatHair = (hr, hat) => HATCOVERS[hat.type] ? Object.assign({}, hr, { style: 'bald', was: hr.style }) : HATPRESS[hat.type] && (hr.style === 'afro' || hr.style === 'highpony') ? Object.assign({}, hr, { style: hr.style === 'afro' ? 'curly' : 'ponytail' }) : hr;
// how far a hat follows a bowed head: things that sit on the face stay with the face
const hatSlide = w => w.type === 'hood' || w.type === 'visor' || w.type === 'bubble' || (w.type === 'goggles' && w.on) ? 0 : 1;

const hatPart = (k, pts, c, o) => part2(pts, fabric(c), k, o);
const hatForm = (k, paths, c, o = {}) => { const f = fabric(c); form(paths, { fill: f[0], shade: f[1], shade2: f[2], sh: 8, rim: f[3], rw: 3.4, lw: k.h.lw, ...o }); };
const hatSpot = (x, y, a, b, col, r = 0) => { g.fillStyle = col; g.fill(ell(x, y, a, b, r)); };
const hatGem = (k, x, y, r, c) => { hatForm(k, [ell(x, y, r, r * 1.15)], c, { sh: r * 0.45, lw: k.h.lw * 0.8 }); hatSpot(x + r * 0.3, y - r * 0.45, r * 0.28, r * 0.24, '#fffdf6'); };
const hatStar = (x, y, r, col, a = 0, ink = 0) => { const P = []; for (let i = 0; i < 10; i++) { const t = a + i * Math.PI / 5 - Math.PI / 2, z = i & 1 ? r * 0.48 : r; P.push([x + Math.cos(t) * z, y + Math.sin(t) * z, 1]); } const p = curve(P); if (ink) { g.lineJoin = 'round'; g.lineWidth = ink; g.strokeStyle = INK; g.stroke(p); } g.fillStyle = col; g.fill(p); };
// a row of points on the head ball: a band that wraps round with the head
const hatRow = (k, lat, a, b, r = 1.08, n = 6) => Array.from({ length: n + 1 }, (_, i) => k.q(lerp(a, b, i / n), lat, r));
const hatBand = (k, lat, half, c, o = {}, r = 1.08) => { const e0 = HB ? -k.h.yaw - 88 : -100, e1 = HB ? 88 - k.h.yaw : 100, lo = hatRow(k, lat - half, e0, e1, r), hi = hatRow(k, lat + half, e0, e1, r).reverse(); lo[0] = [...lo[0], 1]; lo[lo.length - 1] = [...lo[lo.length - 1], 1]; hi[0] = [...hi[0], 1]; hi[hi.length - 1] = [...hi[hi.length - 1], 1]; hatPart(k, [...lo, ...hi], c, { sh: 5, ...o }); };
// two shapes for the two views, blended
const hatMix = (side, front) => side.map((p, i) => [lerp(p[0], front[i][0], VW), lerp(p[1], front[i][1], VW), p[2] || 0]);
// the face opening of anything that wraps the head
const hatOpening = (top, bottom, L = lerp(-60, -86, VW), R = lerp(101, 86, VW)) => { const c = (L + R) / 2, w = (R - L) / 2; return curve([[c, top], [c + w * 0.74, top + 20], [R, 4], [c + w * 0.9, bottom * 0.64], [c + w * 0.42, bottom * 0.95], [c, bottom], [c - w * 0.42, bottom * 0.95], [c - w * 0.9, bottom * 0.64], [L, 4], [c - w * 0.74, top + 20]]); };
const hatAround = (open, fn) => { if (HB) return fn(); g.save(); g.clip({ d: HUGE + open.d }, 'evenodd'); fn(); g.restore(); };
const hatEdge = (open, w, col = INK) => { if (HB) return; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = col; g.stroke(open); };
const hatBig = k => k.st.style === 'afro' || k.st.style === 'curly' ? 1 : 0;
// a brim: one flat lens, a little lower at the front
const hatBrim = (k, c, w, y, up = 0, thick = 20) => hatPart(k, [[-w, y - up], [-w * 0.6, y - thick - 4], [0, y - thick - 12], [w * 0.62, y - thick - 4], [w + 8, y - up - 2], [w * 0.66, y + thick * 0.35], [0, y + thick * 0.55], [-w * 0.66, y + thick * 0.3]], c, { sh: 12 });

HATBACK.hood = (k, w) => { const c = fabric(w.color || '#4a3a5e'), p = clamp(w.point || 0); part2(hatMix([[-70, -124], [-124 - p * 36, -92 - p * 30, p > 0.5 ? 1 : 0], [-146, -20], [-138, 80], [-150 + k.sway * 0.5, 162], [-60, 178], [60, 172], [128, 146], [108, 80], [116, -40], [56, -116]], [[-48, -124], [-108, -96], [-128, -20], [-130, 80], [-144, 164], [-56, 178], [56, 178], [144, 164], [130, 80], [128, -20], [66, -114]]), [c[1], c[2], c[2], c[1]], k, { sh: 16 }); };
// the hood's short cape and anything that hangs out over it; painted with the head and again over the near shoulder
const hoodDrape = (k, w, st) => { const c = fabric(w.color || '#4a3a5e'), S = k.sway * 0.4, fold = rgba(c[2], 0.8);
  hatPart(k, hatMix([[-104, 100], [-40, 132], [20, 138], [74, 104], [118, 136], [140 + S, 180], [84, 196], [34, 180], [-22, 212], [-84, 188], [-152 + S, 190], [-130, 144]], [[-96, 102], [-42, 130], [42, 130], [96, 102], [132, 146], [154 + S, 184], [92, 198], [34, 182], [-32, 204], [-92, 188], [-154 + S, 184], [-132, 146]]), c, { sh: 18 });
  stroke([[lerp(-84, -86, VW), 128], [lerp(-108, -112, VW), 176]], 6, fold, 0.05); stroke([[lerp(84, 88, VW), 130], [lerp(104, 114, VW), 176]], 5, fold, 0.05); stroke([[-14, 150], [-28, 192]], 5, fold, 0.05);
  if (st && !HB && st.beard && st.beard !== 'stubble' && BEARDS[st.beard]) { const x = lerp(16, 0, VW), L = lerp(-64, -88, VW), R = lerp(104, 88, VW); g.save(); g.clip(curve([[L + 20, 70], [x - 26, 58], [x + 26, 58], [R - 18, 70], [R - 4, 112], [x + 62, 250], [x - 62, 250], [L + 4, 112]])); BEARDS[st.beard](k, HAIRC(st.beardColor || k.st.color || '#5a3420'), k.h); g.restore(); } };
// for 7-body.js, after the near arm: what a hat lays over the shoulder
const hatOver = (h, st, hr, hat) => { if (hat && hat.type === 'hood') hoodDrape(hairKit(h, hatHair(hr, hat)), hat, st); };
// the hair inside a glass helmet stays inside the glass
const hatGlass = k => { const r = hatBig(k) || k.st.was === 'afro' ? 184 : 158; return [lerp(6, 0, VW), -12, r]; };
const hatClip = (hat, k, fn) => { if (!hat || hat.type !== 'bubble') return fn(); const [x, y, r] = hatGlass(k); g.save(); g.clip(ell(x, y, r - 2, r - 2)); fn(); g.restore(); };
HATBACK.nemes = (k, w) => { const c = w.color || '#f2c14e', P = hatMix([[-30, -132], [-126, -80], [-160, 40], [-196 + k.sway * 0.4, 138, 1], [-110, 150], [-40, 132], [80, 122], [128, 116, 1], [112, 20], [98, -80], [50, -128]], [[0, -136], [-112, -92], [-148, 20], [-184, 134, 1], [-118, 146], [-50, 130], [50, 130], [118, 146], [184, 134, 1], [148, 20], [112, -92]]); hatPart(k, P, c, { sh: 18 }); g.save(); clipTo([curve(P)]); const s = fabric(w.stripe || '#24508f'); for (let y = -70; y < 160; y += 40) stroke([[-220, y + 30], [-60, y], [60, y], [220, y + 30]], 17, s[1], 1); g.restore(); };
HATBACK.kabuto = (k, w) => { const c = w.color || '#3a2f48', t = w.trim || '#f2b63c'; for (let i = 2; i >= 0; i--) { const e = 126 + i * 17, y = 6 + i * 31; hatPart(k, [[-e * 0.6, y - 34], [-e - 4, y + 16, 1], [-e * 0.55, y + 30], [0, y + 22], [e * 0.55, y + 30], [e - lerp(22, 0, VW), y + 16, 1], [e * 0.55, y - 34]], c, { sh: 8 }); stroke([[-e + 6, y + 15], [-e * 0.55, y + 25], [0, y + 18]], 5, t, 0.4); stroke([[0, y + 18], [e * 0.5, y + 25], [e - lerp(28, 6, VW), y + 15]], 5, t, 0.4); } };
HATBACK.knight = (k, w) => { const f = fabric(w.plume || '#d8433f'), S = k.sway, v = lerp(0, 1, VW); hatPart(k, hatMix([[-10, -136], [-30, -208], [-96, -232], [-166 + S, -196], [-196 + S * 1.6, -112, 1], [-158 + S, -140], [-140 + S, -96, 1], [-112, -138], [-62, -148]], [[-18, -132], [-46, -188], [-78, -232], [-42, -266], [0 + S * v, -274], [42, -266], [78, -232], [46, -188], [18, -132]]), f, { sh: 16 }); };

Object.assign(HATS, {
  wizard(k, w) { const col = w.color || '#3d3a8c', c = fabric(col), S = k.sway * 0.6;
    hatBrim(k, c, 188, -58, -6, 24);
    const cone = [[-96, -72, 1], [-70, -150], [-46, -228], [-58, -286], [-108 + S, -306], [-166 + S * 1.6, -268, 1], [-122 + S, -340], [-44 + S * 0.5, -352], [18, -296], [50, -190], [98, -72, 1], [0, -90]];
    hatPart(k, cone, c, { sh: 24 });
    stroke([[-48, -228], [-24, -252], [6, -250]], 5, rgba(c[2], 0.75), 0.05); stroke([[-56, -148], [-30, -160], [-4, -154]], 4, rgba(c[2], 0.6), 0.05);
    if (w.stars) { const s = typeof w.stars === 'string' ? w.stars : '#f2c14e'; for (const [x, y, r, a] of [[30, -150, 20, 0.2], [-42, -190, 13, -0.3], [-14, -298, 16, 0.4], [-48, -124, 10, 0]]) hatStar(x, y, r, s, a); }
    hatPart(k, [[-100, -66, 1], [-90, -108, 1], [0, -122], [88, -108, 1], [101, -66, 1], [0, -84]], w.band || '#8a5a34', { sh: 7 });
    const b = k.q(6, 44, 1.2); hatForm(k, [curve([[b[0] - 16, -110, 1], [b[0] + 16, -110, 1], [b[0] + 16, -78, 1], [b[0] - 16, -78, 1]])], w.trim || '#f2c14e', { sh: 4 }); hatSpot(b[0], -94, 6, 8, fabric(w.band || '#8a5a34')[2]); },

  hood(k, w, st) { const col = w.color || '#4a3a5e', c = fabric(col), p = clamp(w.point || 0), L = lerp(-64, -88, VW), R = lerp(104, 88, VW), m = (L + R) / 2, half = (R - L) / 2, x = lerp(16, 0, VW);
    // a teardrop: pointed at the top, wide at the brow, loose beside the cheeks, a small V under the chin
    const left = [[m, -108], [m - half * 0.62, -88], [L - 3, -44], [L + 7, 14], [L + 17, 66], [x - 30, 104]], right = [[m, -108], [m + half * 0.62, -88], [R + 3, -44], [R - 5, 14], [R - 17, 66], [x + 30, 104]];
    const open = curve([[m, -108, 1], ...right.slice(1), [x, 122, 1], ...left.slice(1).reverse()]);
    if (w.shadow) { g.save(); g.clip(open); g.fillStyle = 'rgba(24,12,48,.42)'; g.fillRect(-160, -130, 320, 320); g.fillStyle = 'rgba(24,12,48,.34)'; g.fill(curve([[-170, -160], [170, -160], [150, -2], [m, -30], [-150, -2]])); g.restore(); }
    else { const was = k.st.was; if (was && !['bald', 'balding', 'buzz', 'wisp'].includes(was)) { g.save(); g.clip(open); if (was === 'curly' || was === 'afro' || was === 'locs') puff([-62, -40, -18, 4, 26, 48, 68].map((l, i) => { const q = k.q(l, 45 + (i & 1) * 5, 1.04); return [q[0], q[1] - 7, 19]; }), { fill: k.H.fill, shade: k.H.shade, sh: 9, rim: k.H.rim, rw: 4, lw: k.h.lw }); else k.put([k.cap(), ...fringeOf(k, k.st.fringe || (was === 'short' || was === 'spiky' ? 'short' : 'side'))]); g.restore(); } }
    // the cloth's shadow just inside the edge
    g.save(); g.clip(open); g.lineJoin = 'round'; g.strokeStyle = 'rgba(28,12,48,.34)'; g.lineWidth = 24; g.stroke(open); g.translate(0, 9); g.lineWidth = 15; g.stroke(open); g.restore();
    const side = [[-42, -146], [36, -136], [100, -96], [124, -28], [116, 62], [102, 122], [40, 150], [-48, 150], [-110, 126], [-134, 56], [-140, -24], [-124 - p * 62, -94 - p * 50, p > 0.3 ? 1 : 0], [-100 - p * 10, -130 - p * 12]],
      front = [[44, -134], [98, -100], [120, -36], [116, 50], [106, 122], [44, 150], [-44, 150], [-106, 122], [-116, 50], [-120, -36], [-92, -104], [-20, -144 - p * 50], [18, -142]];
    hatAround(open, () => { hatPart(k, hatMix(side, front), c, { sh: 24 }); const fold = rgba(c[2], 0.85);
      stroke([[L, -46], [lerp(-96, -106, VW), -34], [lerp(-118, -114, VW), 6], [lerp(-120, -108, VW), 52]], 7.5, fold, 0.05); stroke([[-46, -130], [lerp(-88, -62, VW), -112], [lerp(-112, -92, VW), -80]], 4.4, rgba(c[2], 0.55), 0.05); });
    // one soft lip of cloth, thick beside the cheeks and thin at its ends, crossing under the chin
    const lip = w.trim || mixC(c[0], '#ffe6b4', 0.14);
    if (!HB) for (const pts of [[...left, [x + 12, 126]], [...right, [x - 14, 130]]]) { stroke(pts, 23, INK, 0.3); stroke(pts, 14, lip, 0.22); }
    hoodDrape(k, w, st); },

  horned(k, w) { const c = w.color || '#8d9bb0', band = w.band || '#8a5a34', horn = w.trim || '#f4e6c4';
    for (const sd of [-1, 1]) { const x = sd * lerp(sd < 0 ? 84 : 100, 96, VW), P = [[x, -76, 27], [x + sd * 50, -92, 22], [x + sd * 80, -134, 14], [x + sd * 74, -196, 3]]; hatForm(k, [tube(P, 30)], horn, { sh: 9 }); for (const u of [0.2, 0.4]) { const a = sample(P, 20)[Math.round(u * 20)]; stroke([[a[0] - sd * 8, a[1] - a[2] * 0.85], [a[0] + sd * 8, a[1] + a[2] * 0.75]], 4, rgba('#8a6a4a', 0.7), 0.1); } }
    hatPart(k, [[-112, -46, 1], [-108, -104], [-64, -146], [0, -160], [64, -146], [108, -100], [112, -46, 1], [0, -62]], c, { sh: 26 });
    stroke([[0, -158], [lerp(16, 0, VW), -112], [lerp(30, 0, VW), -70]], 17, INK, 0.9); stroke([[0, -156], [lerp(16, 0, VW), -112], [lerp(30, 0, VW), -72]], 10, fabric(band)[0], 0.9);
    hatPart(k, [[-116, -36, 1], [-116, -70, 1], [-56, -86], [4, -92], [62, -86], [116, -68, 1], [116, -36, 1], [60, -56], [0, -62], [-56, -56]], band, { sh: 8 });
    for (const x of [-92, -48, 4, 54, 96]) hatSpot(x, -76 + x * x * 0.0026, 6, 6, '#ffd98a'); },

  knight(k, w) { const c = w.color || '#9fb0c6', f = fabric(c), open = hatOpening(-58, 90, lerp(-56, -80, VW), lerp(100, 80, VW));
    hatAround(open, () => hatPart(k, [[0, -146], [76, -126], [116, -62], [116, 34], [96, 104], [44, 134], [-20, 138], [-84, 114], [-118, 46], [-120, -56], [-76, -126]], c, { sh: 26 }));
    hatEdge(open, k.h.lw * 2.4);
    const x = lerp(20, 0, VW); stroke([[x - lerp(34, 0, VW), -144], [x, -112], [x + 6 * (1 - VW), -70]], 6, rgba(f[2], 0.8), 0.1);
    // the raised visor
    hatPart(k, hatMix([[-70, -62, 1], [-44, -124], [30, -154], [100, -126], [140, -84, 1], [88, -74], [16, -68]], [[-108, -62, 1], [-84, -122], [0, -148], [84, -122], [108, -62, 1], [46, -70], [-46, -70]]), mixC(f[0], '#ffffff', 0.12), { sh: 14 });
    for (let i = 0; i < 3; i++) stroke(hatMix([[2 + i * 30, -116 + i * 5], [22 + i * 30, -112 + i * 7]], [[-60 + i * 46, -100 - (i === 1 ? 8 : 0)], [-32 + i * 46, -100 - (i === 1 ? 8 : 0)]]), 8, INK, 0.5);
    const rv = hatMix([[-62, -70]], [[-96, -70]])[0]; hatGem(k, rv[0], rv[1], 11, w.trim || '#f2c14e'); if (VW > 0.5) hatGem(k, 96, -70, 11, w.trim || '#f2c14e');
    for (const [a, b] of [[-84, 70], [-60, 108], [-20, 124]]) hatSpot(lerp(a, a, VW), b, 5, 5, f[2]); },

  kabuto(k, w) { const c = w.color || '#3a2f48', t = w.trim || '#f2b63c', f = fabric(c);
    hatPart(k, [[-112, -50, 1], [-106, -108], [-60, -148], [0, -160], [62, -148], [106, -108], [112, -50, 1], [0, -68]], c, { sh: 28 });
    const m = k.q(0, 60, 1.1)[0];
    for (const x of [-70, -36, 34, 70]) stroke([[x * 0.2 + m * 0.3, -157], [x * 0.85 + m * 0.3, -124], [x + m * 0.2, -76]], 4.4, rgba(f[3], 0.55), 0.1);
    for (const sd of [-1, 1]) { const x = sd * lerp(sd < 0 ? 100 : 108, 110, VW); hatPart(k, [[x - sd * 14, -62, 1], [x + sd * 30, -90, 1], [x + sd * 46, -44], [x + sd * 8, -22, 1]], c, { sh: 7 }); hatSpot(x + sd * 20, -55, 9, 11, fabric(t)[0]); }
    hatPart(k, [[-112, -46, 1], [-112, -70, 1], [-50, -90], [m * 0.6, -94], [70, -88], [116, -66, 1], [114, -42, 1], [56, -58], [m * 0.6, -62], [-56, -60]], mulC(f[0], 0.82), { sh: 7 });
    for (const sd of [-1, 1]) hatPart(k, [[m + sd * 10, -86, 1], [m + sd * 50, -112], [m + sd * 76, -160], [m + sd * 80, -226, 1], [m + sd * 96, -168], [m + sd * 76, -106], [m + sd * 30, -74, 1]], t, { sh: 9 });
    hatForm(k, [ell(m, -86, 22, 22)], t, { sh: 8 }); hatSpot(m, -86, 10, 10, '#d8433f'); },

  galea(k, w) { const c = w.color || '#d8a24a', f = fabric(c), crest = w.plume || w.band || '#d8433f', S = k.sway * 0.5;
    // brush crest: along the top from the side, a tall fan from the front
    const P = hatMix([[90, -128], [96, -186], [44, -232], [-32, -238], [-104 + S, -206], [-156 + S, -140], [-164 + S, -72, 1], [-118, -84], [-86, -128], [-30, -156], [40, -154]], [[40, -138], [104, -180], [94, -236], [0, -262], [-94, -236], [-104, -180], [-40, -138], [-20, -144], [-10, -150], [10, -150], [20, -144]]);
    hatPart(k, P, crest, { sh: 18 });
    const o = hatMix([[10, -150]], [[0, -140]])[0]; for (let i = 0; i < 9; i++) { const a = P[0], t = i / 8, e = lerp(-1, 1, t); const tip = hatMix([[[86, -176], [62, -212], [26, -228], [-14, -230], [-54, -224], [-90, -210], [-120, -184], [-142, -150], [-150, -108]][i]], [[[82, -172], [86, -206], [68, -230], [36, -246], [0, -252], [-36, -246], [-68, -230], [-86, -206], [-82, -172]][i]])[0]; stroke([[lerp(o[0], tip[0], 0.55), lerp(o[1], tip[1], 0.55)], [tip[0], tip[1]]], 4, rgba(fabric(crest)[2], 0.7), 0.1); }
    stroke(hatMix([[80, -132], [30, -158], [-40, -156], [-100, -120]], [[-28, -146], [-10, -154], [10, -154], [28, -146]]), 22, INK, 0.8); stroke(hatMix([[78, -132], [30, -156], [-40, -154], [-98, -120]], [[-26, -146], [-10, -152], [10, -152], [26, -146]]), 13, f[0], 0.8);
    // neck guard and dome
    hatPart(k, hatMix([[-100, -60], [-124, 0], [-150, 50, 1], [-108, 52], [-76, 30], [-70, -40]], [[-106, -60], [-116, 0], [-132, 46, 1], [-112, 48], [-94, 30], [-90, -40]]), c, { sh: 8 });
    hatPart(k, [[-112, -44, 1], [-106, -108], [-58, -146], [6, -156], [68, -142], [108, -100], [112, -48, 1], [0, -66]], c, { sh: 26 });
    for (const sd of [-1, 1]) { const top = k.q(sd * 72, 30, 1.1), x = sd < 0 ? lerp(-78, -94, VW) : lerp(102, 94, VW), n = sd < 0 ? lerp(1.15, 1, VW) : lerp(0.6, 1, VW); hatPart(k, [[x - 24 * n, -56, 1], [x + 22 * n, -58, 1], [x + 14 * n - sd * 3, -6], [x - sd * 14 * n, 34], [x - sd * 12 * n, 78, 1], [x + sd * 16 * n, 58], [x + sd * 22 * n, 6]], c, { sh: 9 }); hatSpot(x + sd * 4, -34, 7 * n, 7, f[2]); }
    hatPart(k, [[-116, -38, 1], [-116, -64, 1], [-56, -86], [8, -92], [66, -84], [118, -62, 1], [116, -36, 1], [60, -60], [4, -66], [-58, -58]], mixC(f[0], '#fff2c0', 0.25), { sh: 7 }); },

  cowboy(k, w) { const col = w.color || '#a8703c', c = fabric(col);
    hatPart(k, [[-196, -106], [-168, -68], [-98, -62], [0, -68], [98, -64], [170, -70], [200, -110], [204, -76], [172, -38], [94, -30], [0, -40], [-94, -30], [-170, -38], [-200, -74]], c, { sh: 14 });
    hatPart(k, [[-92, -54, 1], [-96, -110], [-76, -158], [-42, -168], [2, -146], [46, -168], [80, -156], [98, -108], [94, -54, 1], [0, -70]], c, { sh: 24 });
    stroke([[-30, -156], [2, -141], [34, -156]], 5, rgba(c[2], 0.8), 0.05);
    hatPart(k, [[-94, -54, 1], [-95, -86, 1], [0, -102], [97, -86, 1], [96, -54, 1], [0, -70]], w.band || mulC(c[0], 0.6), { sh: 6 });
    const b = k.q(4, 40, 1.15); hatStar(b[0], -82, 14, fabric(w.trim || '#f2c14e')[0], 0, 7); },

  fedora(k, w) { const col = w.color || '#5a5468', c = fabric(col);
    hatBrim(k, c, 156, -56, 4, 20);
    hatPart(k, [[-92, -62, 1], [-88, -122], [-62, -164], [-24, -168], [6, -148], [36, -168], [70, -158], [88, -122], [94, -62, 1], [0, -80]], c, { sh: 24 });
    stroke([[-30, -156], [4, -138], [42, -156]], 5, rgba(c[2], 0.8), 0.05); stroke([[58, -140], [66, -116]], 4, rgba(c[2], 0.6), 0.1);
    hatPart(k, [[-94, -60, 1], [-91, -100, 1], [0, -116], [91, -100, 1], [95, -60, 1], [0, -78]], w.band || '#2a2438', { sh: 7 }); },

  tophat(k, w) { const col = w.color || '#2e2942', c = fabric(col);
    hatBrim(k, c, 146, -60, 8, 18);
    hatPart(k, [[-82, -70, 1], [-84, -150], [-96, -232, 1], [-50, -248], [0, -252], [50, -248], [96, -232, 1], [84, -150], [84, -70, 1], [0, -86]], c, { sh: 28 });
    stroke([[-86, -229], [0, -218], [88, -229]], 4, rgba(c[3], 0.7), 0.1);
    hatPart(k, [[-84, -68, 1], [-85, -112, 1], [0, -126], [86, -112, 1], [86, -68, 1], [0, -84]], w.band || '#c23b4a', { sh: 7 }); },

  tricorn(k, w) { const col = w.color || '#33283e', c = fabric(col), t = fabric(w.trim || '#f2b63c'), m = lerp(30, 0, VW);
    hatPart(k, [[-100, -70], [-92, -136], [-40, -172], [20, -174], [78, -148], [104, -76], [0, -90]], c, { sh: 22 });
    const P = [[-184, -112, 1], [-112, -110], [-62, -152], [m, -184], [66 + m * 0.6, -148], [118, -108], [186, -116, 1], [150, -64], [96, -44], [m + 6, -54], [-70, -42], [-146, -60]];
    hatPart(k, P, c, { sh: 18 });
    stroke([[-178, -110], [-112, -107], [-60, -149], [m, -180]], 9, t[0], 0.5); stroke([[m, -180], [66 + m * 0.6, -145], [118, -105], [180, -114]], 9, t[0], 0.5);
    if (w.badge) { const x = m, y = -116, bone = '#fbf4e4';
      for (const d of [-1, 1]) { const Q = [[x - 36, y + 12 - d * 4 + d * 22], [x + 36, y + 12 - d * 4 - d * 22]]; stroke(Q, 17, INK, 1); stroke(Q, 8.5, bone, 1); for (const [a, b] of Q) { hatSpot(a, b - 4, 7, 7, INK); hatSpot(a, b + 4, 7, 7, INK); hatSpot(a, b - 4, 4.4, 4.4, bone); hatSpot(a, b + 4, 4.4, 4.4, bone); } }
      form([curve([[x - 23, y - 6], [x - 14, y - 24], [x + 14, y - 24], [x + 23, y - 6], [x + 13, y + 6], [x + 11, y + 17, 1], [x - 11, y + 17, 1], [x - 13, y + 6]])], { fill: bone, shade: '#c9b8b0', sh: 5, lw: k.h.lw * 0.8 }); hatSpot(x - 9, y - 6, 6.4, 7, INK); hatSpot(x + 9, y - 6, 6.4, 7, INK); hatSpot(x, y + 5, 2.6, 3.4, INK); } },

  robin(k, w) { const col = w.color || '#3f8a4c', c = fabric(col), f = fabric(w.feather || '#e8483a'), S = k.sway * 0.5, x = lerp(-48, -70, VW);
    hatPart(k, [[x, -100, 1], [x - 24, -168], [x - 76 + S, -222], [x - 148 + S * 1.6, -236, 1], [x - 130 + S, -200], [x - 90 + S, -158], [x - 26, -108]], f, { sh: 12 }); stroke([[x - 6, -108], [x - 56 + S * 0.6, -182], [x - 138 + S * 1.4, -230]], 4.4, rgba(f[2], 0.75), 0.1);
    hatPart(k, hatMix([[-124, -60, 1], [-110, -120], [-58, -168], [10, -180], [66, -146], [106, -104], [172, -66, 1], [96, -52], [0, -64]], [[-118, -60, 1], [-104, -120], [-56, -172], [0, -198, 1], [56, -172], [104, -120], [118, -60, 1], [50, -58], [-50, -58]]), c, { sh: 24 });
    hatPart(k, hatMix([[-124, -58, 1], [-112, -96, 1], [-30, -102], [56, -96], [120, -84], [174, -66, 1], [100, -46], [20, -60], [-60, -58]], [[-120, -58, 1], [-116, -98, 1], [-60, -100], [-14, -84], [0, -68, 1], [14, -84], [60, -100], [116, -98, 1], [120, -58, 1]]), mixC(c[0], '#dfe8a0', 0.16), { sh: 9 }); },

  deerstalker(k, w) { const col = w.color || '#9a7750', c = fabric(col), line = rgba(w.band || mulC(c[0], 0.55), 0.75);
    hatPart(k, hatMix([[-88, -74], [-132, -62], [-174, -28, 1], [-124, -30], [-84, -48]], [[-60, -74], [-80, -62], [-100, -50, 1], [-76, -50], [-50, -56]]), c, { sh: 8 });
    const dome = [[-108, -48, 1], [-106, -110], [-58, -152], [4, -162], [66, -148], [106, -104], [110, -50, 1], [0, -68]];
    hatPart(k, dome, c, { sh: 26 });
    g.save(); clipTo([curve(dome)]); for (const x of [-72, -24, 26, 76]) stroke([[x * 0.4, -170], [x * 0.9, -112], [x * 1.06, -40]], 5, line, 1); for (const y of [-128, -88]) stroke([[-130, y + 16], [0, y - 10], [130, y + 16]], 5, line, 1); g.restore();
    hatPart(k, hatMix([[62, -82, 1], [120, -74], [176, -40, 1], [118, -42], [66, -58]], [[-72, -68, 1], [-54, -42], [0, -34], [54, -42], [72, -68, 1]]), mulC(c[0], 0.9), { sh: 8 });
    // ear flaps tied up on top
    for (const sd of [-1, 1]) { const x = sd * lerp(sd < 0 ? 100 : 106, 110, VW); hatPart(k, [[x - sd * 14, -44, 1], [x - sd * 30, -96], [x - sd * 58, -140], [x - sd * 82, -158], [x - sd * 46, -156], [x - sd * 6, -118], [x + sd * 14, -54, 1]], mulC(c[0], 0.82), { sh: 7 }); }
    const bow = w.trim || '#e8623f'; for (const d of [-1, 1]) hatPart(k, [[0, -163], [d * 26, -186], [d * 36, -160], [d * 14, -154]], bow, { sh: 5 }); hatForm(k, [ell(0, -163, 9, 9)], bow, { sh: 3 }); },

  santa(k, w) { const col = w.color || '#d23a3a', c = fabric(col), fur = w.band || w.trim || '#fbf4ea', S = k.sway, tip = [-168 + S * 1.2, -46];
    hatPart(k, [[-102, -68, 1], [-108, -108], [-134, -124], [-146 + S * 0.8, -96], [tip[0] + 22, tip[1] - 2, 1], [tip[0] - 18, tip[1] + 2, 1], [-180 + S, -122], [-134 + S * 0.6, -180], [-62, -204], [14, -198], [70, -164], [100, -112], [104, -68, 1], [0, -84]], c, { sh: 20 });
    stroke([[-128, -128], [-96, -164], [-44, -176]], 5.5, rgba(c[2], 0.75), 0.05);
    const o = { fill: fabric(fur)[0], shade: '#cdbfd0', sh: 9, rim: '#fffaf0', rw: 3, lw: k.h.lw };
    const list = []; for (let i = 0; i <= 8; i++) { const x = lerp(-100, 104, i / 8); list.push([x, -68 - 20 * Math.sin(Math.PI * i / 8), 25]); } puff(list, o);
    puff([[tip[0], tip[1] + 18, 30], [tip[0] - 14, tip[1] + 8, 18], [tip[0] + 14, tip[1] + 28, 18]], o); },

  gnome(k, w) { const col = w.color || '#d8433f', c = fabric(col), S = k.sway * 0.7;
    hatPart(k, [[-116, -44, 1], [-104, -116], [-74, -200], [-54, -286], [-70 + S * 0.6, -340], [-106 + S, -362, 1], [-40 + S * 0.7, -364], [6, -312], [46, -210], [94, -126], [118, -46, 1], [56, -66], [0, -72], [-56, -66]], c, { sh: 34 });
    stroke([[-56, -284], [-34, -266], [-6, -270]], 5, rgba(c[2], 0.7), 0.05); stroke([[-84, -150], [-58, -134], [-24, -134]], 4.4, rgba(c[2], 0.55), 0.05);
    if (w.band) hatPart(k, [[-118, -42, 1], [-113, -82, 1], [-56, -102], [0, -108], [58, -102], [114, -82, 1], [119, -44, 1], [56, -66], [0, -72], [-56, -66]], w.band, { sh: 7 }); },

  fire(k, w) { const col = w.color || '#d8382f', c = fabric(col), t = w.trim || '#f2c14e';
    hatPart(k, hatMix([[-96, -78], [-154, -52], [-196, -2, 1], [-132, -16], [-90, -36], [0, -68], [96, -48], [140, -52, 1], [108, -80]], [[-100, -78], [-134, -50], [-154, -16, 1], [-118, -30], [-80, -44], [0, -68], [80, -44], [154, -16, 1], [116, -76]]), c, { sh: 12 });
    hatPart(k, [[-110, -54, 1], [-104, -116], [-58, -158], [2, -170], [62, -158], [104, -112], [112, -54, 1], [0, -72]], c, { sh: 28 });
    stroke(hatMix([[78, -142], [30, -172], [-30, -170], [-96, -130]], [[0, -176], [0, -160], [0, -130], [0, -100]]), 24, INK, 0.75); stroke(hatMix([[78, -142], [30, -172], [-30, -170], [-94, -130]], [[0, -174], [0, -160], [0, -130], [0, -100]]), 15, c[0], 0.75);
    hatPart(k, [[-116, -48, 1], [-112, -70, 1], [-50, -88], [10, -92], [66, -86], [118, -64, 1], [118, -44, 1], [60, -60], [0, -66], [-56, -60]], mulC(c[0], 0.86), { sh: 7 });
    const x = k.q(2, 50, 1.14)[0]; hatForm(k, [curve([[x - 36, -138, 1], [x - 14, -134], [x, -148, 1], [x + 14, -134], [x + 36, -138, 1], [x + 32, -96], [x, -68, 1], [x - 32, -96]])], t, { sh: 9 }); hatStar(x, -108, 19, fabric(col)[0], 0, 5); },

  police(k, w) { const col = w.color || '#2a4170', c = fabric(col), t = fabric(w.trim || '#f2c14e'), a = k.q(-50, 33, 1.12), z = k.q(56, 33, 1.12), m = k.q(6, 18, 1.42); m[1] = Math.min(m[1], lerp(-18, -40, VW));
    hatPart(k, [[-104, -86], [-134, -126], [-86, -152], [-34, -156], [2, -166], [38, -156], [90, -152], [136, -126], [106, -86], [0, -102]], c, { sh: 22 });
    hatPart(k, [[-108, -38, 1], [-112, -90, 1], [0, -108], [112, -88, 1], [108, -38, 1], [0, -58]], w.band || mulC(c[0], 0.62), { sh: 8 });
    stroke([[-108, -52], [-56, -68], [0, -72], [56, -68], [108, -50]], 9, t[0], 0.9);
    hatPart(k, [[a[0], a[1] - 8, 1], [(a[0] + z[0]) / 2, a[1] - 24], [z[0], z[1] - 8, 1], [m[0] + 40, m[1] + 6], [m[0], m[1] + 15], [m[0] - 50, m[1] + 4]], '#1c1e32', { sh: 12, rim: '#8fb0d8' });
    const e = k.q(4, 56, 1.22); hatStar(e[0], -104, 27, t[0], 0, 8); hatSpot(e[0], -104, 7, 7, t[1]); },

  crown(k, w) { const col = w.color || '#ffc53d', c = fabric(col), gem = w.gem || '#e0405a', x = lerp(4, 0, VW);
    if (hatBig(k)) g.translate(0, -32);
    const P = [[x - 80, -88, 1], [x - 98, -176, 1], [x - 55, -132, 1], [x - 42, -188, 1], [x - 17, -138, 1], [x + 2, -204, 1], [x + 21, -138, 1], [x + 46, -188, 1], [x + 59, -132, 1], [x + 100, -176, 1], [x + 82, -88, 1], [x + 42, -78], [x, -74], [x - 42, -78]];
    hatPart(k, P, c, { sh: 18 });
    for (const [a, b] of [[-98, -178], [-42, -190], [2, -206], [46, -190], [100, -178]]) hatForm(k, [ell(x + a, b, 10, 10)], col, { sh: 4, lw: k.h.lw * 0.8 });
    stroke([[x - 80, -104], [x - 40, -93], [x, -90], [x + 42, -93], [x + 82, -104]], 4, rgba(c[2], 0.75), 0.4);
    hatGem(k, x + lerp(12, 0, VW), -109, 15, gem); hatSpot(x - 46, -105, 8, 9, fabric(w.trim || '#4a9ad8')[0]); hatSpot(x + lerp(62, 48, VW), -105, 8, 9, fabric(w.trim || '#4a9ad8')[0]); },

  tiara(k, w) { const col = w.color || '#e8eef8', c = fabric(col), m = k.q(0, 56, 1.14), x = m[0];
    if (hatBig(k)) g.translate(0, -30);
    hatPart(k, [[x - 84, -74, 1], [x - 52, -108], [x - 38, -130, 1], [x - 20, -112], [x, -162, 1], [x + 20, -112], [x + 38, -130, 1], [x + 52, -108], [x + lerp(66, 84, VW), -76, 1], [x + 42, -92], [x, -101], [x - 42, -92]], c, { sh: 7 });
    hatGem(k, x, -119, 13, w.gem || '#ff6fa0'); for (const d of [-1, 1]) hatSpot(x + d * 37, -110, 5.5, 6, fabric(w.gem || '#ff6fa0')[0]); },

  circlet(k, w) { const col = w.color || '#f2c14e';
    hatBand(k, 37, 4.6, col, { sh: 4, lw: k.h.lw * 0.9 });
    const e = k.q(0, 36, 1.11); hatForm(k, [curve([[e[0], e[1] - 27, 1], [e[0] + 20, e[1]], [e[0], e[1] + 23, 1], [e[0] - 20, e[1]]])], col, { sh: 6 }); hatGem(k, e[0], e[1] - 1, 10.5, w.gem || '#3fb8c8'); },

  laurel(k, w) { const c = fabric(w.color || '#5f9a3e');
    for (const sd of [-1, 1]) { const at = t => k.q(sd * lerp(108, 9, t), lerp(10, 54, smooth(t * 1.15)), 1.13);
      stroke([at(0), at(0.3), at(0.6), at(0.95)], 8, mulC(c[0], 0.7), 0.5);
      for (let i = 0; i < 6; i++) { const t = i / 6 + 0.04, p = at(t), q = at(t + 0.13), a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (const d of [-1, 1]) { const b = a + d * 0.62, l = 36, m = [p[0] + Math.cos(b) * l * 0.55, p[1] + Math.sin(b) * l * 0.55], nx = -Math.sin(b) * 11, ny = Math.cos(b) * 11; hatForm(k, [curve([[p[0], p[1], 1], [m[0] + nx, m[1] + ny], [p[0] + Math.cos(b) * l, p[1] + Math.sin(b) * l, 1], [m[0] - nx, m[1] - ny]])], c[0], { sh: 4, rw: 2.4, lw: k.h.lw * 0.75 }); } } }
    if (w.gem) { const e = k.q(0, 55, 1.14); hatGem(k, e[0], e[1], 10, w.gem); } },

  nemes(k, w) { const col = w.color || '#f2c14e', s = fabric(w.stripe || '#24508f'), S = k.sway * 0.4, open = hatOpening(-60, 128, lerp(-62, -87, VW), lerp(101, 87, VW));
    const stripes = P => { g.save(); clipTo([P]); for (let y = -118; y < 220; y += 36) stroke([[-200, y + 22], [-60, y - 2], [40, y - 6], [200, y + 22]], 15, s[0], 1); g.restore(); };
    hatAround(open, () => { const cap = hatMix([[-112, 30, 1], [-124, -54], [-84, -120], [-4, -142], [72, -126], [116, -68], [112, -20, 1], [80, -50], [20, -64], [-60, -40]], [[-124, 30, 1], [-126, -54], [-80, -120], [0, -140], [80, -120], [126, -54], [124, 30, 1], [80, -50], [0, -64], [-80, -50]]); hatPart(k, cap, col, { sh: 24 }); stripes(curve(cap)); });
    const lap = (side, front) => { const P = hatMix(side, front); hatPart(k, P, col, { sh: 9 }); stripes(curve(P)); };
    lap([[94, -46], [118, -10], [120, 80], [122, 170, 1], [86, 172, 1], [92, 80], [100, 10]], [[88, -40], [124, -10], [126, 80], [116, 178, 1], [66, 178, 1], [82, 80], [88, 0]]);
    lap([[-66, -52], [-114, -30], [-112 + S, 60], [-92 + S, 172, 1], [-30 + S, 178, 1], [-46, 82], [-54, 10]], [[-88, -40], [-124, -10], [-126, 80], [-116, 178, 1], [-66, 178, 1], [-82, 80], [-88, 0]]);
    hatEdge(open, 0);
    hatBand(k, 39, 5.5, w.trim || w.stripe || '#24508f', { sh: 4 });
    if (w.cobra) { const e = k.q(0, 43, 1.14), x = e[0], y = e[1], t = w.trim ? col : '#ffc53d';
      hatForm(k, [curve([[x - 8, y + 12, 1], [x - 12, y - 8], [x - 34, y - 36], [x - 24, y - 64], [x, y - 74], [x + 24, y - 64], [x + 34, y - 36], [x + 12, y - 8], [x + 8, y + 12, 1]])], t, { sh: 9 });
      hatForm(k, [ell(x + 3, y - 66, 13, 16)], t, { sh: 5 }); hatSpot(x - 1, y - 68, 3.2, 3.8, INK); hatSpot(x + 10, y - 68, 3, 3.6, INK); for (const d of [0, 1, 2]) stroke([[x - 15 + d * 3, y - 40 + d * 14], [x, y - 36 + d * 14], [x + 15 - d * 3, y - 40 + d * 14]], 4, '#c23b4a', 0.3); } },

  turban(k, w) { const col = w.color || '#f4ead6', c = fabric(col), x = k.q(0, 50, 1.14)[0];
    hatPart(k, [[-116, -18, 1], [-132, -90], [-100, -156], [-34, -196], [40, -196], [104, -154], [130, -90], [112, -34, 1], [68, -62], [x, -70], [-60, -52]], c, { sh: 30 });
    const fold = rgba(c[2], 0.75);
    for (const [a, b, e] of [[[-124, -66], [-40, -132], [x + 4, -124]], [[-122, -110], [-56, -168], [x - 4, -152]], [[126, -70], [80, -126], [x + 8, -110]], [[116, -122], [62, -166], [x, -150]], [[-86, -172], [0, -190], [70, -176]], [[-118, -34], [-60, -88], [x - 14, -88]]]) stroke([a, b, e], 6, fold, 0.05);
    hatPart(k, [[-118, -20, 1], [-124, -54], [-66, -80], [x - 6, -96], [x + 14, -96], [70, -84], [122, -60], [112, -34, 1], [68, -62], [x, -72], [-60, -52]], w.band || col, { sh: 8 });
    if (!w.plain) { hatForm(k, [ell(x, -102, 20, 24)], w.trim || '#f2c14e', { sh: 7 }); hatGem(k, x, -102, 12.5, w.gem || '#e0405a'); }
    if (w.feather) { const f = fabric(w.feather); hatPart(k, [[x, -126, 1], [x - 24, -186], [x - 8 + k.sway * 0.5, -236, 1], [x + 20, -190], [x + 8, -128, 1]], f, { sh: 9 }); stroke([[x + 2, -128], [x - 2, -180], [x - 8 + k.sway * 0.5, -228]], 4, rgba(f[2], 0.7), 0.1); } },

  goggles(k, w, st) { const col = w.color || '#b9803c', on = !!w.on, e = (st && st.eyes) || { gap: 26, y: -4 }, lat = on ? e.y : 40, gap = on ? e.gap : 23, r = on ? 1.12 : hatBig(k) ? 1.3 : 1.18, W = on ? 33 : 30;
    const strap = hatRow(k, on ? lat + 2 : lat - 2, -112, 112, on ? 1.05 : r - 0.05, 8); stroke(strap, 25, INK, 0.92); stroke(strap, 16, fabric(w.band || '#4a3028')[0], 0.92);
    const L = [-1, 1].map(sd => { const p = k.B(sd * gap, lat, r), z = Math.max(0.45, Math.cos((sd * gap + k.h.yaw) * D)) ** 0.8; return [p[0], p[1], W * z, W * (on ? 1.04 : 0.94)]; });
    stroke([[L[0][0], L[0][1]], [(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2 - 8], [L[1][0], L[1][1]]], 15, INK, 1);
    for (const [x, y, a, b] of L) { const q = ell(x, y, a + 1, b + 1); if (on) { g.fillStyle = rgba(w.lens || '#7fd4e8', 0.22); g.fill(q); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(q); g.lineWidth = 11; g.strokeStyle = fabric(col)[0]; g.stroke(q); } else { hatForm(k, [ell(x, y, a + 9, b + 9)], col, { sh: 7 }); g.fillStyle = fabric(w.lens || '#7fd4e8')[0]; g.fill(q); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(q); } stroke([[x - a * 0.6, y - 2], [x - a * 0.4, y - b * 0.55], [x + a * 0.1, y - b * 0.66]], 7, 'rgba(255,255,255,.85)', 0.1); } },

  visor(k, w) { const col = w.color || '#35e0ff', e = -3, l = [-74, -52, -28, 0, 28, 52, 74];
    const top = l.map(a => k.q(a, e + 14 - Math.abs(a) * 0.04, 1.11)), bot = l.map(a => k.q(a, e - 13 + Math.abs(a) * 0.04 + (a === 0 ? 5 : 0), 1.11)).reverse();
    top[0] = [...top[0], 1]; top[6] = [...top[6], 1]; bot[0] = [...bot[0], 1]; bot[6] = [...bot[6], 1];
    const P = curve([...top, ...bot]), strap = hatRow(k, e, -112, 112, 1.07, 8); stroke(strap, 20, INK, 0.92); stroke(strap, 11, fabric(w.band || '#3a3450')[0], 0.92);
    g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = rgba(col, 0.2); g.stroke(P); g.lineWidth = 20; g.strokeStyle = rgba(col, 0.3); g.stroke(P); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(P); g.fillStyle = col; g.fill(P);
    g.save(); g.clip(P); stroke(l.map(a => k.q(a, e, 1.11)), 13, mixC(col, '#ffffff', 0.6), 0.2); g.restore();
    stroke([k.q(-58, e + 8, 1.11), k.q(-40, e + 10, 1.11), k.q(-22, e + 10, 1.11)], 5.5, '#ffffff', 0.1); },

  bubble(k, w) { const col = w.color || '#dfe6f0', [x, y, r] = hatGlass(k), glass = ell(x, y, r, r);
    const gr = g.createRadialGradient(x, y, r * 0.5, x, y, r); gr.addColorStop(0, 'rgba(190,232,255,.04)'); gr.addColorStop(1, 'rgba(160,215,255,.34)'); g.fillStyle = gr; g.fill(glass);
    g.lineWidth = k.h.lw * 2.8; g.strokeStyle = INK; g.stroke(glass); g.lineWidth = k.h.lw * 1.2; g.strokeStyle = '#cdeeff'; g.stroke(glass);
    const at = (a, f) => [x + Math.cos(a * D) * r * f, y + Math.sin(a * D) * r * f];
    stroke([at(196, 0.85), at(218, 0.87), at(244, 0.86)], 17, 'rgba(255,255,255,.8)', 0.1); stroke([at(177, 0.86), at(184, 0.86)], 12, 'rgba(255,255,255,.75)', 0.4); stroke([at(16, 0.89), at(32, 0.9), at(48, 0.89)], 7, 'rgba(255,255,255,.5)', 0.1);
    const b = y + r, W = r * 0.72;
    hatPart(k, [[x - W, b - 46, 1], [x - W * 0.55, b - 22], [x, b - 14], [x + W * 0.55, b - 22], [x + W, b - 46, 1], [x + W * 0.96, b - 8], [x + W * 0.55, b + 18], [x, b + 26], [x - W * 0.55, b + 18], [x - W * 0.96, b - 8]], col, { sh: 12 });
    stroke([[x - W * 0.94, b - 24], [x - W * 0.5, b + 1], [x, b + 8], [x + W * 0.5, b + 1], [x + W * 0.94, b - 24]], 8, fabric(w.band || '#e8623f')[0], 0.8); },

  jet(k, w) { const col = w.color || '#e4e8ee', c = fabric(col), open = hatOpening(-62, 118, lerp(-54, -88, VW), lerp(102, 88, VW));
    hatAround(open, () => { const P = hatMix([[-4, -158], [72, -138], [118, -76], [114, 8], [100, 52, 1], [60, 30], [-30, 70], [-78, 74, 1], [-122, 24], [-128, -60], [-86, -130]], [[0, -156], [76, -136], [118, -72], [120, 6], [108, 62, 1], [80, 36], [-80, 36], [-108, 62, 1], [-120, 6], [-118, -72], [-76, -136]]); hatPart(k, P, col, { sh: 26 }); g.save(); clipTo([curve(P)]); stroke(hatMix([[-150, -40], [-80, -116], [10, -146], [110, -140]], [[0, -180], [0, -140], [0, -100], [0, -40]]), 24, fabric(w.band || '#e8623f')[0], 1); g.restore(); });
    hatEdge(open, k.h.lw * 2.2);
    // visor pushed up over the forehead
    hatPart(k, hatMix([[-48, -74], [-20, -122], [50, -142], [112, -100], [128, -52, 1], [66, -68], [10, -66]], [[-106, -62], [-80, -114], [0, -134], [80, -114], [106, -62, 1], [44, -70], [-44, -70]]), w.lens || '#35507e', { sh: 14, rim: '#a8d8ff' });
    stroke(hatMix([[-14, -102], [24, -122], [62, -124]], [[-72, -90], [-40, -112], [-4, -118]]), 9, 'rgba(255,255,255,.75)', 0.1);
    for (const sd of VW > 0.5 ? [-1, 1] : [-1]) { const x = sd * lerp(82, 106, VW); hatForm(k, [ell(x, lerp(8, 4, VW), lerp(26, 18, VW), 34)], col, { sh: 9 }); hatForm(k, [ell(x, lerp(8, 4, VW), lerp(13, 8, VW), 19)], w.trim || '#3a3450', { sh: 4 }); }
    const mic = [[lerp(-66, -100, VW), 30], [lerp(-40, -84, VW), 86], [lerp(14, -40, VW), 92]]; stroke(mic, 11, INK, 0.9); hatForm(k, [ell(mic[2][0] + 6, mic[2][1], 14, 10)], w.trim || '#3a3450', { sh: 4 }); },
});
