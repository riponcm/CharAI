// The new body of the cartoon style (src-cartoon/rig/, 17-rig-acts.js, 18-rig-stage.js, 19-rig-crowd.js), and the proof that the old pictures did not change.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), M = require('../tools/cartoon-marks.cjs');
M.setup(); const C = require('../dist/char-cartoon.js'), K = C.kit, R = K.RIG, NEW = Object.keys(C.rig.people()), D = Math.PI / 180, dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const old = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/cartoon-old.json'), 'utf8')), film = (lines, sec = 9) => C.film(`film "t" ${sec}s\n${lines}`), cast = f => { assert.deepStrictEqual(f.problems, []); return f.cast.flatMap(a => a.members || [a]); };
// where the joints and the soles are on the floor of the scene
const body = (a, t) => { const s = a.state(t), J = R.bones(a.spec, s.p), c = Math.cos(s.h * D), k = Math.sin(s.h * D), w = v => [s.x + v[0] * k - v[1] * c, -s.z + v[0] * c + v[1] * k, v[2]]; return { s, J, w }; };
const same = (list, name) => { for (const [s, ts, was] of list) { const now = M.marks(C, s, ts); ts.forEach((t, i) => assert.ok(now[i][0] === was[i][0] && Math.abs(now[i][1] - was[i][1]) < .05 + Math.abs(was[i][1]) * 1e-9 && now[i][2] === was[i][2], `${name}: the picture at ${t} s changed: ${now[i]} instead of ${was[i]}\n${s}`)); } };

test('new body: every old picture of the cartoon style is the same as before', () => same(old, 'old'));

test('new body: scripts say clearly who has it and which words it needs', () => {
  const bad = (l, re, head = 'actor A = cartoon theo at 0') => assert.match(film(head + '\n' + l).problems.join(' | '), re);
  for (const n of [...NEW, ...C.rig.also()]) assert.deepStrictEqual(film(`actor A = cartoon ${n} at 0 rig=new`).problems, [], n);
  assert.ok(film('actor A = cartoon juno at 0 facing left size 1').cast[0].rig === undefined, 'without rig=new juno keeps the old body');
  bad('', /does not have the new body yet|there is no cartoon character/, 'actor A = cartoon calf at 0 rig=new'); bad('', /look "zombi".*Did you mean "zombie"/, 'actor A = cartoon theo at 0 look=zombi'); bad('', /needs the new body.*rig=new/, 'actor A = cartoon juno at 0 look=zombie');
  bad('0 A: walk()', /view=back/); bad('0 A: walk(view=bak)', /Did you mean "back"/); bad('0 A: turn(to=bakc)', /Did you mean "back"/); bad('0 A: run(to=400, speed=sprnt)', /Did you mean "sprint"/); bad('0 A: run(to=400, speed=40)', /metres in a second/); bad('0 A: sit(on=sofa)', /seat "sofa"/);
  bad('0 A: turn(to=back)', /needs the new body/, 'actor A = cartoon juno at 0'); assert.match(film('actor A = cartoon juno at 0\n0 A: walk(to=300, view=back)').notes.join(), /needs the new body/);
  bad('', /1 to 60 people/, 'crowd A = cartoon 99 at 0'); bad('', /way to go "awya".*Did you mean "away"/, 'crowd A = cartoon 9 at 0 going=awya'); bad('0 A: say("Hi")', /crowd cannot say/, 'crowd A = cartoon 9 at 0');
});

test('new body: the guide shows a script without mistakes and names every word', () => {
  const md = fs.readFileSync(path.join(__dirname, '../docs/CARTOON.md'), 'utf8').replace(/\r\n/g, '\n'), part = md.slice(md.indexOf('## The new body'), md.indexOf('## On a web page')), f = C.film(/```\n(film [\s\S]*?)```/.exec(part)[1]); assert.deepStrictEqual([...f.problems, ...f.notes], []);
  for (const w of [...NEW, ...Object.keys(C.rig.speeds()), ...C.rig.things().filter(i => !C.things().includes(i))]) assert.ok(part.includes('`' + w), 'docs/CARTOON.md does not name ' + w); for (const a of C.rig.actions()) assert.ok(part.includes('`' + a + '()`'), a);
});

test('new body: the joints have the right heights, and ear, shoulder, hip, knee and ankle stand over each other', () => {
  for (const n of [...NEW, ...C.rig.also()]) { const S = R.PEOPLE[n], J = R.bones(S, R.pose({})), H = J.B.H, z = v => v[2] / H, l = J.legR, a = J.armR, up = [l.A, l.K, l.hip, a.S, J.head].map(z);
    for (let i = 1; i < up.length; i++) assert.ok(up[i] > up[i - 1] + .04, `${n}: ${up.map(v => v.toFixed(2))}`); assert.ok(up[1] > .19 && up[1] < .33 && up[2] > .38 && up[2] < .58 && up[3] > .62 && up[3] < .88, `${n}: ${up.map(v => v.toFixed(2))}`);
    const line = [l.hip, a.S, J.head].map(v => v[0] - (l.A[0] + 0)); assert.ok(line.every(v => Math.abs(v) < H * .075), `${n} leans: ${line.map(v => v.toFixed(0))}`); }
});

const ACTS = [...C.actions().filter(a => !['walk', 'run', 'turn', 'face', 'say'].includes(a)), ...C.rig.actions(), 'sit(on=chair)', 'sit(on=cross)', 'guard(item=mace, hand=both)', 'strike(item=axe, hand=both)', 'hold(item=phone)', 'hold(item=trishul, hand=left)', 'drink(item=glass)', 'eat(item=modak)'];
test('new body: in every action the wrists stay natural, no foot goes through the floor and nobody stands still like a photograph', () => {
  for (const [who, side] of [['theo', 'right'], ['pia', 'left'], ['gus', 'right']]) for (const act of ACTS) { const a = cast(film(`actor A = cartoon ${who} at 0 facing ${side}\n.4 A: ${act}`, 6))[0]; let was, quiet = 0;
    for (let t = 0; t < 5; t += .1) { const { J, s } = body(a, t), now = [J.head, J.armR.W, J.armL.W, J.neck, J.armR.E]; for (const n of ['legR', 'legL']) assert.ok(Math.min(J[n].heel[2], J[n].ball[2]) > -3, `${who} ${act} ${t.toFixed(1)}: foot under the floor`);
      for (const n of ['R', 'L']) { const h = J['arm' + n], f = R.norm(R.add(h.W, h.E, -1)), g = Math.acos(Math.max(-1, Math.min(1, R.dot(f, h.X)))) / D; if (!s.p['hand' + n].pocket) assert.ok(g < 75, `${who} ${act} ${t.toFixed(1)}: wrist ${n} bends ${g.toFixed(0)}`); const thumb = R.dot(R.cross(h.Z, h.X), h.T) * (n === 'R' ? 1 : -1); assert.ok(thumb > .9, `${who} ${act}: the thumb of hand ${n} is on the wrong side`); }
      if (was) quiet = now.reduce((q, v, i) => q + dist(v, was[i]), 0) < .05 ? quiet + 1 : 0; assert.ok(quiet < 5, `${who} ${act}: frozen at ${t.toFixed(1)}`); was = now; } }
});

test('new body: a foot on the floor stays where it is: walking, running, turning, near and far', () => {
  const S = [...NEW.map(n => `actor A = cartoon ${n} at -600\n.3 A: walk(to=500)\n5 A: turn(to=back)\n6.2 A: turn(to=left)`), ...C.rig.walks().map(m => `actor A = cartoon theo at -600\n.3 A: walk(to=300, mood=${m})`), ...C.rig.runs().map(m => `actor A = cartoon nila at 900\n.3 A: run(to=-900, mood=${m})`), ...Object.keys(C.rig.speeds()).map(m => `actor A = cartoon ines at 0\n.3 A: run(view=back, far=9, speed=${m})`), 'actor A = cartoon gus at 0 far=8\n.3 A: walk(view=front, far=5)', 'actor A = cartoon ada at 0\n.3 A: walk(view=backquarter, far=3)', 'actor A = cartoon tomo at 0 look=zombie\n.3 A: walk(to=400)'];
  for (const s of S) { const a = cast(film(s, 9))[0]; let was; for (let t = 0; t < 8.5; t += 1 / 40) { const { s: q, J, w } = body(a, t), now = {}; for (const n of ['R', 'L']) if (!(q.feet && q.feet[n].air)) for (const k of ['heel', 'ball']) { const v = w(J['leg' + n][k]); if (v[2] < .4) now[n + k] = v; }
    if (was) for (const k in now) if (was[k]) { const d = Math.hypot(now[k][0] - was[k][0], now[k][1] - was[k][1]); assert.ok(d < 4, `${s}\n${k} slides ${d.toFixed(1)} at ${t.toFixed(2)}`); } was = now; } }
});

test('new body: people arrive at the right place, at a real speed, and no change of pose jumps', () => {
  const f = film('actor A = cartoon theo at -500\n.5 A: walk(to=600)\n6 A: run(view=back, far=5, speed=panic)', 12); assert.deepStrictEqual(f.notes, []); const a = cast(f)[0]; assert.ok(Math.abs(f.at('A', 5.9) - 600) < 3); assert.ok(Math.abs(a.state(11.5).z - 5 * 571) < 12);
  const v = (t, k) => Math.abs(a.state(t + .25)[k] - a.state(t - .25)[k]) / .5 / 571, top = k => Math.max(...Array.from({ length: 110 }, (_, i) => v(.3 + i * .1, k))); assert.ok(top('x') > 1.1 && top('x') < 1.6, 'walk ' + top('x')); assert.ok(top('z') > 2.6 && top('z') < 5.3, 'run ' + top('z'));
  const b = cast(film('actor A = cartoon nila at 0\n.5 A: wave(), say("Hello")\n3 A: sit()\n6 A: explain(), say("I am sitting")\n9 A: stand()\n11 A: drink(item=cup)\n15 A: turn(to=back)\n15.3 A: turn(to=front)\n17 A: run(view=back, end=go)\n18.2 A: point()', 22))[0]; let was; for (let t = 0; t < 21; t += 1 / 60) { const { J } = body(b, t), now = [J.head, J.neck, J.armR.W, J.armL.W, J.armR.E, J.armL.E]; if (was) now.forEach((p, i) => assert.ok(dist(p, was[i]) < 75, `joint ${i} jumps ${dist(p, was[i]).toFixed(0)} at ${t.toFixed(2)}`)); was = now; }
});

test('new body: somebody who runs away is seen from behind, and the far ones are smaller and stay on the floor', () => {
  const a = cast(film('actor A = cartoon ines at 0\n.2 A: run(view=back, far=10)'))[0], s = a.state(2), q = K.rigPlace({ x: 0 }, 270, s, 1); assert.ok(Math.abs(s.h) > 170 && Math.abs(s.h) < 190, 'heading ' + s.h); assert.ok(q.scale < 1 && q.y < 0 && q.y > -270); const e = K.rigPlace({ x: 0 }, 270, a.state(8), 1); assert.ok(e.scale < q.scale && e.y < q.y);
});

test('new body: a crowd has different people, different poses side by side, and real speeds; the grey ones are grey', () => {
  const l = cast(film('crowd P = cartoon 16 at 0 width=4000 near=1 far=8 going=away speed=panic', 5)); assert.strictEqual(l.length, 16); const looks = new Set(l.map(a => JSON.stringify([a.who, a.spec.top, a.spec.bottom, a.spec.hair, a.spec.build.H]))); assert.strictEqual(looks.size, 16);
  for (const t of [0, .7, 2]) for (let i = 1; i < l.length; i++) { const p = R.bones(l[i].spec, l[i].state(t).p), q = R.bones(l[i - 1].spec, l[i - 1].state(t).p), d = ['legR', 'legL'].reduce((s, n) => s + dist(p[n].A, q[n].A), 0) + dist(p.armR.W, q.armR.W); assert.ok(d > 25, `neighbours ${i} at ${t} do the same (${d.toFixed(0)})`); }
  for (const a of l) { const v = dist([a.state(3).x, a.state(3).z], [a.state(2).x, a.state(2).z]) / 571; assert.ok(v > 3.8 && v < 5.8, a.who + ' runs ' + v); }
  const z = cast(film('crowd Z = cartoon 6 at 0 going=toward look=zombie near=5 far=9', 4)); for (const a of z) { const c = [1, 3, 5].map(i => parseInt(a.spec.skin.c.slice(i, i + 2), 16)); assert.ok(Math.max(...c) - Math.min(...c) < 30, a.spec.skin.c); const v = (a.state(1).z - a.state(3).z) / 2 / 571; assert.ok(v > .4 && v < 1.3, 'zombie ' + v); }
  assert.ok(cast(film('crowd Q = cartoon 5 at 0 going=left speed=walk', 4)).every(a => a.state(3).x < a.state(1).x - 800));
  // clothes of somebody else are really drawn in the other colours, also when the first person was drawn before
  const ink = s => { const c = M.canvas(); film(s, 2).draw(c, 1); }; ink('actor A = cartoon tomo at 0'); const many = cast(film('crowd M = cartoon 12 at 0 of=tomo', 2)); for (const a of many.slice(1)) assert.ok(a.spec.top.c !== many[0].spec.top.c && !a.spec.top.m_, 'a copy keeps nothing of the first one');
});

test('new body: a crowd that goes sideways keeps the street full, and nobody in it fills the picture', () => {
  const on = (f, t) => { const a = f.cast[0], cam = f.camera(t); return (a.now ? a.now(t) : a.members).map(m => [m, m.state(t)]).filter(([, s]) => Math.abs((s.x - cam.x) * 4568 / (4568 + s.z)) < 960 / cam.z); };
  for (const go of ['left', 'right']) { const f = film(`crowd S = cartoon 10 at 0 width=2600 near=0 going=${go} seed=3`, 40); assert.deepStrictEqual(f.problems, []); for (const t of [0, 7, 19, 31, 39.5]) { const l = on(f, t); assert.ok(l.length >= 4 && l.length <= 18, `${go}: ${l.length} people at ${t} s`); const looks = new Set(l.map(([m]) => m.who + m.spec.top.c + m.spec.hair.c)); assert.strictEqual(looks.size, l.length, `${go}: two look the same at ${t} s`); for (const [m, s] of l) assert.ok((m.spec.build.H || 1000) * 4568 / (4568 + s.z) < 840, `${m.who} is too large at ${t} s`); } }
  const g = film('crowd S = cartoon 10 at 0 width=2600 going=right speed=run for=6', 20); assert.ok(on(g, 5).length >= 3); assert.strictEqual(on(g, 15).length, 0); const h = film('crowd S = cartoon 10 at 0 width=2600 going=right from=1', 20); assert.strictEqual(on(h, 19).length, 0); assert.match(film('crowd S = cartoon 9 at 0 going=right for=endles', 3).problems.join(), /Did you mean "endless"/);
});

test('new body: no hand turns round inside one picture', () => {
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, R.dot(a, b)))) / D;
  for (const n of ['theo', 'pia']) for (const act of ['startle()', 'surprised()', 'playflute()', 'jump()', 'shrug()', 'meditate()', 'weep()', 'reachup()', 'sit()', 'cheer()']) { const a = cast(film(`actor A = cartoon ${n} at 0\n.4 A: ${act}`, 3))[0]; let p; for (let t = .3; t < 2.6; t += 1 / 60) { const J = R.bones(a.spec, a.state(t).p), q = [J.armR.X, J.armR.Z, J.armL.X, J.armL.Z]; if (p) q.forEach((v, i) => assert.ok(ang(v, p[i]) < 42, `${n} ${act}: a hand turns ${ang(v, p[i]).toFixed(0)} degrees in one picture at ${t.toFixed(2)} s`)); p = q; } }
});

test('new body: fewer points for somebody far away, and the full number for the old pictures', () => {
  const n = z => { let c = 0; const f = film(`actor A = cartoon theo at 0 far=${z}\n0 camera: at(0, zoom=1)`, 1), P = Path2D.prototype, l = P.lineTo; P.lineTo = function (...a) { c++; return l.apply(this, a); }; try { f.draw(M.canvas(), .5); } finally { P.lineTo = l; } return c; }; assert.ok(n(30) < n(0) * .9, `${n(30)} points far away, ${n(0)} near`);
});

test('new body: everybody can be drawn in every action, view, walk and with every thing; an old picture after it is still the same', () => {
  const some = [old[0], old[30], old[old.length - 1]].map(([s, t]) => [s, t, (M.marks(C, s, t), M.marks(C, s, t))]);   // drawn twice: the first time also fills the store of ready pictures
  const draw = (s, ...t) => { const f = film(s, 6); assert.deepStrictEqual(f.problems, [], s); const c = M.canvas(); for (const q of t) f.draw(c, q); };
  for (const n of [...NEW, ...C.rig.also()]) draw(`actor A = cartoon ${n} at 0 rig=new\n0 A: walk(view=back)\n4 A: turn(to=front)`, 1.2, 5.5);
  for (const a of ACTS) draw(`actor A = cartoon nila at 0\n0 A: ${a}`, 1.1); for (const i of C.rig.things()) draw(`actor A = cartoon theo at 0 facing left\n0 A: hold(item=${i})`, 1.5); for (const v of C.faces()) draw(`actor A = cartoon bashir at 0\n0 A: face(${v})`, 1); for (const v of C.rig.views()) draw(`actor A = cartoon pia at 0\n0 A: turn(to=${v})`, 2);
  draw('actor A = cartoon theo at -300 look=zombie\nactor B = cartoon juno at 200\ncrowd C = cartoon 4 at 0 near=2 far=4\n0 A: walk(to=100)', 1); same(some, 'after the new body');
});
