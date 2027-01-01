// The public part: CharPainted.film(script) solves a .char script with painted people, draw(canvas, t) paints one moment.
const PEOPLE = {}, METRE = 300, SCALE = 98.58;   // in a painted script 300 stage units are one metre
const clone = o => JSON.parse(JSON.stringify(o));
function add_(w) { const bad = check(w); if (bad.length) throw Error(bad.join('\n')); PEOPLE[w.name] = clone(w); return w.name; }

// Every actor gets a copy of their person, so one person can play two parts and nothing is shared between films.
function cast(script, own_, notes) {
  const lines = String(script).replace(/\r\n?/g, '\n').split('\n'), who = {}, skins = {}; let stage = -1, head = -1;
  lines.forEach((l, i) => {
    if (/^\s*film\b/.test(l) && head < 0) head = i;
    if (/^\s*stage\b/.test(l)) stage = i;
    const m = /^(\s*actor\s+)([A-Za-z][\w-]*)(\s*=\s*)(?:skin|painted)\s+([\w-]+)(.*)$/.exec(l); if (!m) { if (/^\s*actor\b/.test(l)) { notes.push(`line ${i + 1}: write "actor Name = painted person at 300"`); lines[i] = ''; } return; }
    const src = own_[m[4]] || PEOPLE[m[4]]; if (!src) { notes.push(`line ${i + 1}: there is no painted person "${m[4]}". People: ${Object.keys({ ...PEOPLE, ...own_ }).join(', ')}`); lines[i] = ''; return; }
    const bad = check(src); if (bad.length) { notes.push(...bad.map(b => `line ${i + 1}: ${b}`)); lines[i] = ''; return; }
    const id = 'painted_' + m[2], w = clone(src); if (w.lean === undefined) w.lean = src.name.length % 2; w.name = id; who[id] = Object.assign(person(w), { actor: m[2], from: src.name }); skins[id] = skinFor(who[id]);
    lines[i] = `${m[1]}${m[2]}${m[3]}skin ${id}${m[5]}`; });
  const line = `stage width=12000 ground=1000 scale=${SCALE}`; if (stage >= 0) lines[stage] = line; else if (head >= 0) lines[head] += '\n' + line; else notes.push('line 1: start with: film "Name" 8s');
  return { text: lines.join('\n'), who, skins, shift: stage < 0 ? head + 1 : Infinity };
}

// the solving runs with our own set of actions, then the page's set is put back
function withActs(f) { const g = globalThis, had = g.CharActions; g.CharActions = Object.assign({}, ACTS, had); try { return f(); } finally { if (had) g.CharActions = had; else delete g.CharActions; } }
const film = (script, o) => withActs(() => makeFilm(script, o || {}));
function makeFilm(script, o) {
  const notes = [], c = cast(script, o.people || {}, notes), W = o.width || 1920, H = o.height || 1080; let run = null, C = [];
  if (Object.keys(c.who).length) { try { run = CharStage.compile(c.text, { skins: c.skins, props: {}, sets: {}, puppets: {} }, {}); } catch (e) { notes.push(e.message); } } else if (!notes.length) notes.push('there is nobody in this film: add a line like "actor Meera = painted meera at 300"');
  if (run) { for (const d of run.diagnostics || []) { const m = d.message || String(d); if (/set line/.test(m)) continue; const n = d.line ? (d.line > c.shift ? d.line - 1 : d.line) : 0; notes.push((n ? `line ${n}: ` : '') + m.replace(/painted_/g, '')); } if (run.duration > 0) C = solve(run, c.who); }
  // where everybody is on the page: metres from the left actor, then a view that keeps all of them in the frame
  for (const p of C) p.x0 = p.T[0].wx; const px = (p, r) => p.x0 + r.gx, xs = C.flatMap(p => p.T.filter((_, i) => !(i % 15)).map(r => px(p, r))), lo = Math.min(...xs), hi = Math.max(...xs), tall = Math.max(1, ...C.map(p => p.who.m.H)), V = o.view || {}, lead = o.follow && C.find(p => p.who.actor === o.follow), zoom = V.zoom || Math.min(H * .78 / tall, W * .92 / ((lead ? 0 : hi - lo) + 1.3)), at0 = V.at === undefined ? (lo + hi) / 2 : V.at / METRE, back = o.background === undefined ? 'hills' : o.background, feet = V.ground === undefined ? H * (back !== 'hills' && tall * zoom < H * .7 ? .5 + tall * zoom / H / 2 + .02 : .9) : V.ground, K = zoom / SC;
  // a tree stump under everybody who sits on something: sit(on=130) is a seat 43 cm high (seats: false leaves it out)
  const seats = o.seats === false ? [] : C.filter(p => new RegExp('\\b' + p.who.actor + '\\s*:.*\\bsit\\(\\s*on\\s*=').test(c.text)).flatMap(p => { const L = []; let i = 0; while (i < p.T.length) { if (p.T[i].rest < .5) { i++; continue; } let j = i; while (j < p.T.length && p.T[j].rest >= .5) j++; const m = p.T.slice(i, j).reduce((a, b) => b.rest > a.rest ? b : a), last = L[L.length - 1], s = { x: px(p, m) + m.facing * m.root[0] * Math.cos(m.psi * D), h: m.root[1] - m.wy - .095 * p.who.m.k, r: 175 * p.who.m.k, p }; if (s.h > .18 && (!last || Math.abs(last.x - s.x) > .2)) L.push(s); i = j; } return L; });
  let memo = {}, key = {}, used = {}, primed = false; 
  function paint(ctx, t, s, between) {
    const keep = [X, CV, A, MEMO, KEY, USED, BETWEEN]; BETWEEN = !!between; X = own(ctx); CV = ctx.canvas; MEMO = memo; KEY = key; USED = used; PAL = null;
    try {
      X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, CV.width, CV.height); X.setTransform(s, 0, 0, s, 0, 0);
      const near = u => px(lead, lead.row(u)), cam = o.camera ? o.camera(t) : lead ? { x: W / 2 + ([-.4, -.2, 0, .2, .4].reduce((a, d) => a + near(t + d), 0) / 5 - at0) * zoom, y: H / 2, z: 1 } : null; view(50);
      if (back === 'hills') { if (!strips.far) { PATH = 4000; world(); X = ctx; } X.fillStyle = '#f1e3c4'; X.fillRect(0, 0, W, H); } else if (back !== 'none') { X.fillStyle = back === 'paper' ? '#f1e3c4' : back; X.fillRect(0, 0, W, H); }
      if (back === 'hills') { const b = H / 1080, g = feet / b - 985, w = W / b, shift = cam ? (cam.x - W / 2) / b : 0;   // the far hills hardly move with the camera, the bushes at half speed
        X.save(); X.scale(b, b); X.drawImage(strips.far, 0, -400 + g, Math.max(w, 1200), 1700); for (let x = 60 - MID - ((shift / 2) % MID + MID) % MID; x < w; x += MID) X.drawImage(strips.mid, x, 560 + g, MID, 500); X.restore(); }
      if (cam) { X.translate(W / 2, H / 2); X.scale(cam.z || 1, cam.z || 1); X.translate(-cam.x, -cam.y); }
      if (back === 'hills') { const b = H / 1080, w = Math.round(PATH); X.save(); X.scale(b, b); const from = (cam ? cam.x - W / (cam.z || 1) / 2 : 0) / b, to = (cam ? cam.x + W / (cam.z || 1) / 2 : W) / b; for (let x = -300 + w * Math.floor((from + 300) / w); x < to; x += w) X.drawImage(strips.path, x, 860 + feet / b - 985, w + 1, 570); X.restore(); }
      const turned = q => q.p.row(t).psi < 0;   // somebody who sits with their back to us: the seat hides the legs, so it is painted after them
      for (const q of seats) if (!turned(q)) stump(W / 2 + (q.x - at0) * zoom, feet - 6 * K / .56, q.h, q.r, K);
      C.map((p, i) => { const r = p.row(t); return { p, r, x: W / 2 + (px(p, r) - at0) * zoom, y: feet + r.gy * zoom + (i % 2) * 12 * K / .56 }; }).sort((a, b) => a.y - b.y).forEach(({ p, r, x, y }) => {
        const m = 350 * K / .5; if (!cam && (x < -m || x > W + m)) return; A = p; seed = 7; view(r.psi); const mine = seats.filter(q => q.p === p && turned(q)), M = mine.length && X.getTransform(); p.seat = M ? () => { const old = [sc, call, ids, PAL]; X.save(); X.setTransform(M); for (const q of mine) stump(W / 2 + (q.x - at0) * zoom, feet - 6 * K / .56, q.h, q.r, K); X.restore(); [sc, call, ids, PAL] = old; } : null; X.save(); X.translate(x, y); X.scale(K * r.gs * (r.facing < 0 ? -1 : 1), K * r.gs); X.translate(-600, -GY); figure(Math.min(t, p.dur)); X.restore(); });
    } finally { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; PAL = null; [X, CV, A, MEMO, KEY, USED, BETWEEN] = keep; }
  }
  return { duration: run ? run.duration : 0, problems: notes, width: W, height: H, people: C.map(p => ({ actor: p.who.actor, person: p.who.from })),
    // paints the moment t (seconds). target: a canvas (it is sized for you) or a 2D context. scale 2 paints at double size.
    // between: for motion blur (tools/blur.cjs), also show the movement between two of the 60 solved poses a second
    draw(target, t, scale, between) { const cv = target.getContext ? target : target.canvas, s = scale || 1; if (target.getContext) { const w = Math.round(W * s), h = Math.round(H * s); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } } const ctx = target.getContext ? target.getContext('2d') : target;
      // the first look at a pose fixes how many points an edge has: take that look in the same order every time, so a frame is the same however you reach it
      if (!primed) { primed = true; const c0 = document.createElement('canvas'); c0.width = c0.height = 8; for (let i = 0, d = run ? run.duration : 0, n = Math.min(16, Math.ceil(d)); i <= n; i++) paint(c0.getContext('2d'), d * i / (n || 1), 8 / W); } paint(ctx, Math.max(0, Math.min(t, run ? run.duration : 0)), s, between); return cv; },
    // the solved joints of one actor in metres, for tests and for tools that want to attach something
    joints(actor, t) { const p = C.find(q => q.who.actor === actor); if (!p) return null; const q = p.pose(t), r = p.row(t); return { x: px(p, r), turn: r.psi, scale: r.gs, rise: r.gy, head: q.head, legs: q.legs.map(l => ({ hip: l.hip, knee: l.knee, ankle: l.ank })), arms: q.arms.map(a => ({ shoulder: a.sh, elbow: a.el, wrist: a.wr })), size: { height: p.who.m.H, head: p.who.m.hs } }; } };
}
