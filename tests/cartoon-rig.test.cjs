// The new body of the cartoon style (src/cartoon/rig/, 17-rig-acts.js, 18-rig-stage.js, 19-rig-crowd.js), and the proof that the old pictures did not change.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), M = require('../tools/cartoon-marks.cjs');
M.setup(); const C = require('../dist/char-cartoon.js'), K = C.kit, R = K.RIG, NEW = Object.keys(C.rig.people()), D = Math.PI / 180, dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const old = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/cartoon-old.json'), 'utf8')), film = (lines, sec = 9) => C.film(`film "t" ${sec}s\n${lines}`), cast = f => { assert.deepStrictEqual(f.problems, []); return f.cast.flatMap(a => a.members || [a]); };
// where the joints and the soles are on the floor of the scene
const body = (a, t) => { const s = a.state(t), J = R.bones(a.spec, s.p), c = Math.cos(s.h * D), k = Math.sin(s.h * D), w = v => [s.x + v[0] * k - v[1] * c, -s.z + v[0] * c + v[1] * k, v[2]]; return { s, J, w }; };
const same = (list, name) => { for (const [s0, ts, was] of list) { const s = M.firstBody(s0), now = M.marks(C, s, ts); ts.forEach((t, i) => assert.ok(now[i][0] === was[i][0] && Math.abs(now[i][1] - was[i][1]) < .05 + Math.abs(was[i][1]) * 1e-9 && now[i][2] === was[i][2], `${name}: the picture at ${t} s changed: ${now[i]} instead of ${was[i]}\n${s}`)); } };

test('new body: every old picture of the cartoon style is the same as before', () => same(old, 'old'));

test('new body: scripts say clearly who has it and which words it needs', () => {
  const bad = (l, re, head = 'actor A = cartoon theo at 0') => assert.match(film(head + '\n' + l).problems.join(' | '), re);
  for (const n of [...NEW, ...C.rig.also()]) assert.deepStrictEqual(film(`actor A = cartoon ${n} at 0 rig=new`).problems, [], n);
  for (const n of M.FIRST) { assert.ok(film(`actor A = cartoon ${n} at 0 facing left size 1`).cast[0].rig, n + ' has the new body by itself'); assert.ok(film(`actor A = cartoon ${n} at 0 rig=old`).cast[0].rig === undefined, n + ' keeps the first body with rig=old'); }
  for (const [s] of old.filter((_, i) => i % 7 === 0)) assert.deepStrictEqual(film(s.replace(/^film.*\n/, '')).problems, [], 'an old script still works on the new body');
  bad('', /does not have the new body yet|there is no cartoon character/, 'actor A = cartoon calf at 0 rig=new'); bad('', /look "zombi".*Did you mean "zombie"/, 'actor A = cartoon theo at 0 look=zombi'); bad('', /needs the new body.*rig=old/, 'actor A = cartoon juno at 0 rig=old look=zombie');
  bad('0 A: walk()', /view=back/); bad('0 A: walk(view=bak)', /Did you mean "back"/); bad('0 A: turn(to=bakc)', /Did you mean "back"/); bad('0 A: run(to=400, speed=sprnt)', /Did you mean "sprint"/); bad('0 A: run(to=400, speed=40)', /metres in a second/); bad('0 A: sit(on=sofa)', /seat "sofa"/);
  bad('0 A: turn(to=back)', /needs the new body/, 'actor A = cartoon juno at 0 rig=old'); assert.match(film('actor A = cartoon juno at 0 rig=old\n0 A: walk(to=300, view=back)').notes.join(), /needs the new body/);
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

const ACTS = [...C.actions().filter(a => !['walk', 'run', 'turn', 'face', 'say'].includes(a)), ...C.rig.actions().filter(a => !['give', 'look', 'emotion'].includes(a)), 'sit(on=chair)', 'sit(on=cross)', 'guard(item=mace, hand=both)', 'strike(item=axe, hand=both)', 'look(at=camera)', 'emotion(proud)', 'hold(item=phone)', 'hold(item=trishul, hand=left)', 'drink(item=glass)', 'eat(item=modak)'];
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
  const some = [old[0], old[30], old[old.length - 1]].map(([s, t]) => [s, t, (M.marks(C, M.firstBody(s), t), M.marks(C, M.firstBody(s), t))]);   // drawn twice: the first time also fills the store of ready pictures
  const draw = (s, ...t) => { const f = film(s, 6); assert.deepStrictEqual(f.problems, [], s); const c = M.canvas(); for (const q of t) f.draw(c, q); };
  for (const n of [...NEW, ...C.rig.also()]) draw(`actor A = cartoon ${n} at 0 rig=new\n0 A: walk(view=back)\n4 A: turn(to=front)`, 1.2, 5.5);
  for (const a of ACTS) draw(`actor A = cartoon nila at 0\n0 A: ${a}`, 1.1); for (const i of C.rig.things()) draw(`actor A = cartoon theo at 0 facing left\n0 A: hold(item=${i})`, 1.5); for (const v of C.faces()) draw(`actor A = cartoon bashir at 0\n0 A: face(${v})`, 1); for (const v of C.rig.views()) draw(`actor A = cartoon pia at 0\n0 A: turn(to=${v})`, 2);
  draw('actor A = cartoon theo at -300 look=zombie\nactor B = cartoon juno at 200\ncrowd C = cartoon 4 at 0 near=2 far=4\n0 A: walk(to=100)', 1); same(some, 'after the new body');
});

test('new body: give() is one line for two people, and the thing does not jump from hand to hand', () => {
  const at = (a, t) => { const { s, J } = body(a, t), A = J.armR, hs = R.handSize(a.spec), it = s.p.handR.item, G = R.gripOf('orange', {}, hs), c = Math.cos(s.h * D), k = Math.sin(s.h * D), v = R.sum([A.W, 1], [A.X, G.o[0] * hs], [A.T, G.o[1] * hs], [A.Z, G.o[2] * hs]).map(q => q * a.size); return { has: !!it, p: [s.x + v[0] * k - v[1] * c, v[0] * c + v[1] * k, v[2]] }; };
  for (const [x, y, gap] of [['juno', 'krishna', 320], ['theo', 'nila', 460], ['pia', 'gus', 290], ['yashoda', 'krishna', 330], ['shiva', 'ganesha', 340], ['yusuf', 'leo', 330]]) for (const d of [1, -1]) { const f = film(`actor A = cartoon ${x} at ${-d * gap / 2} facing ${d > 0 ? 'right' : 'left'} rig=new\nactor J = cartoon ${y} at ${d * gap / 2} facing ${d > 0 ? 'left' : 'right'} rig=new\n1 A: give(item=orange, to=J)`), [a, b] = cast(f); assert.deepStrictEqual(f.notes, []);
    assert.ok(at(a, .5).has && !at(b, .5).has && at(a, 2.9).has && !at(a, 3).has && at(b, 3).has && at(b, 8).has, `${x} gives, ${y} keeps it`); const p = at(a, 2.94), q = at(b, 2.97); assert.ok(dist(p.p, q.p) < 26, `${x} to ${y}: the orange jumps ${dist(p.p, q.p).toFixed(0)}`); }
  const bad = (l, re) => { const f = film('actor A = cartoon theo at 0\nactor J = cartoon nila at 1500\nactor O = cartoon juno at 400 rig=old\n' + l); assert.match([...f.problems, ...f.notes].map(String).join(' | '), re); };
  bad('1 A: give(item=orange)', /give\(\) needs a person/); bad('1 A: give(item=mace, to=J)', /thing to give/); bad('1 A: give(item=orange, to=Z)', /no other actor called Z/); bad('1 A: give(item=orange, to=O)', /rig=old/); bad('1 A: give(item=orange, to=J)', /1500 apart/);
});

test('new body: drink(from=stand) takes the cup with the right hand and puts it back; the face stays free', () => {
  for (const n of ['juno', 'theo', 'krishna', 'shiva', 'pia', 'gus', 'ganesha']) for (const w of ['right', 'left']) { const a = cast(film(`actor A = cartoon ${n} at 0 facing ${w} rig=new\n.5 A: drink(item=cup, from=stand)`))[0], it = t => a.state(t).p.handR.item, tip = t => it(t) && it(t).tip; assert.ok(a.stands.length === 1 && !tip(.9) && tip(2.5) && tip(4) && !tip(7), `${n}: the cup is taken and put back`);
    for (let t = .5; t < 7.6; t += .1) assert.ok(!(a.state(t).p.handL.item), 'never the left hand'); assert.ok(Math.abs(a.state(4).h) > 55, 'seen from the side, so the hand is beside the face'); }
});

test('new body: signs, beckon, listen and explain: every hand is reachable and no wrist bends too far', () => {
  for (const n of ['juno', 'theo', 'pia', 'gus', 'shiva']) for (const c of [...C.rig.signs().map(s => `sign(${s})`), 'beckon()', 'listen()', 'explain()', 'point()']) { const a = cast(film(`actor A = cartoon ${n} at 0 rig=new\n.5 A: ${c}`))[0]; for (const t of [.7, .9, 1.3, 1.7]) for (const w of ['armR', 'armL']) { const J = R.bones(a.spec, a.state(t).p); assert.ok(R.armState(J[w], J.Bc).wrist < 62, `${n} ${c} ${t}`); } }
  assert.match(film('actor A = cartoon theo at 0\n1 A: sign(rock)').problems.join(), /sign/);
});

test('script: a command may stand on several lines, with comments; a bracket that is never closed is named and the next line still counts', () => {
  const one = film('actor A = cartoon theo at 0\n1 A: explain(emotion=calm, intensity=0.6, for=3), say("Hm (well)")\n6 A: wave()'), many = film('actor A = cartoon theo at 0\n1 A: explain(  # how\n  emotion=calm,\n\n  intensity=0.6,\n  for=3\n), say("Hm (well)")\n6 A: wave()');
  assert.deepStrictEqual([...many.problems, ...many.notes], []); assert.deepStrictEqual(many.cast[0].cues.map(c => [c.t, c.name, c.args]), one.cast[0].cues.map(c => [c.t, c.name, c.args]));
  const bad = film('actor A = cartoon theo at 0\n1 A: wave(\n3 A: bow()'); assert.match(bad.problems.join(), /line 3: wave\( has no closing bracket/); assert.deepStrictEqual(bad.cast[0].cues.map(c => c.name), ['bow']);
});

test('new body: emotion, intensity, style, speed and at are checked, and a wrong word is named', () => {
  const say = (l, re) => { const f = film('actor A = cartoon theo at 0\nactor B = cartoon nila at 460\nactor O = cartoon juno at -500 rig=old\n1 ' + l); assert.match([...f.problems, ...f.notes].join(' | '), re, l); };
  say('A: explain(emotion=sadd)', /no emotion "sadd". Did you mean "sad"/); say('A: wave(intensity=3)', /from 0 .* to 1/); say('A: wave(style=sof)', /Did you mean "soft"/); say('A: wave(speed=9)', /0.25 to 3/); say('A: point(at=Bo)', /no actor "Bo"/); say('A: point(at=A)', /another actor/); say('A: wave(emotin=sad)', /does not know the word emotin=.*"emotion"/); say('A: look()', /needs a person/); say('A: emotion()', /needs a feeling/); say('O: wave(emotion=sad)', /rig=old/); say('O: look(at=A)', /rig=old/); say('A: walk(to=900, for=.4)', /cannot be there/);
  for (const l of [...C.rig.emotions().map(e => `explain(emotion=${e}, intensity=1)`), ...C.rig.styles().map(e => `wave(style=${e})`), 'point(at=B)', 'point(at=camera)', 'look(at=-400)', 'emotion(kind)', 'say("Hi", emotion=kind)', 'walk(to=900, speed=slow)', 'run(to=900, speed=1.2x)', 'wave(speed=fast)']) { const f = film('actor A = cartoon theo at 0\nactor B = cartoon nila at 460\n1 A: ' + l); assert.deepStrictEqual([...f.problems, ...f.notes], [], l); }
});

test('new body: no word = the same pose as before; 0.6, natural and speed=1 change nothing', () => {
  for (const l of ['wave', 'point', 'explain', 'scold', 'beckon']) { const [a, b] = ['', 'intensity=0.6, style=natural, speed=1'].map(w => cast(film(`actor A = cartoon theo at 0\n1 A: ${l}(${w})`))[0]); for (let t = 0; t < 6; t += .31) { const p = body(a, t).J, q = body(b, t).J; for (const n of ['armR', 'armL']) assert.ok(dist(p[n].W, q[n].W) < .01, l); } }
});

test('new body: speed= makes a gesture quicker and shorter, a walk gets longer steps, and for= is the second of arrival', () => {
  const back = v => { const a = cast(film(`actor A = cartoon theo at 0\n1 A: bow(speed=${v})`))[0]; return a.parts[2].t - 1; }; assert.ok(Math.abs(back(2) * 2 - back(1)) < .01 && Math.abs(back(.5) - 2 * back(1)) < .01);
  const go = w => cast(film(`actor A = cartoon theo at 0\n1 A: ${w}`, 12))[0], steps = a => { const g = a.parts.find(p => p.what === 'go'); let n = 0, was; for (let t = g.t; t < g.t + g.T; t += .02) { const J = body(a, t).J, d = J.legR.A[0] > J.legL.A[0]; if (was !== undefined && d !== was) n++; was = d; } return n; }; assert.ok(steps(go('walk(to=3000, speed=1.5x)')) < steps(go('walk(to=3000)')) - .5, 'fewer, longer steps');
  for (const [w, d] of [['walk(to=800, for=2.4)', 2.4], ['walk(to=800, for=5)', 5], ['run(to=3000, for=2.5)', 2.5], ['walk(to=-700, for=4)', 4]]) { const g = go(w).parts.find(p => p.what === 'go'); assert.ok(Math.abs(g.t + g.T - 1 - d) < .13, `${w}: ${(g.t + g.T - 1).toFixed(2)}`); }
});

test('new body: intensity makes a gesture bigger and a feeling stronger', () => {
  const at = (l, t = 1.6) => body(cast(film('actor A = cartoon theo at 0\n.5 A: ' + l))[0], t), reach = l => { const { J } = at(l); return Math.max(dist(J.armR.W, J.chest), dist(J.armL.W, J.chest)); }; assert.ok(reach('explain(intensity=0)') + 12 < reach('explain()') && reach('explain()') + 4 < reach('explain(intensity=1)'));
  const head = i => at(`explain(emotion=sad, intensity=${i})`).s.p.head.pitch; assert.ok(head(0) + 5 < head(.6) && head(.6) + 3 < head(1)); const brow = i => at(`explain(emotion=angry, intensity=${i})`).s.p.face.brow.ang; assert.ok(brow(.2) + .1 < brow(.6));
});

test('new body: at= points and looks at the person, near, far, small, sitting, and no wrist bends too far', () => {
  for (const [who, x, far, more] of [['pia', 320, 0, ''], ['gus', 320, 0, ''], ['nila', -340, 0, ''], ['nila', 300, 3, ''], ['leo', 330, 0, '0 B: sit()\n']]) for (const sits of [0, 1]) { const f = film(`actor A = cartoon theo at 0\nactor B = cartoon ${who} at ${x}${far ? ' rig=new far=' + far : ''}\n${more}${sits ? '0 A: sit()\n' : ''}3 A: point(at=B, for=3)`), [a, b] = cast(f), { s, J, w } = body(a, 5), n = s.p.handR.shape === 'point' ? 'armR' : 'armL', q = body(b, 5), S = w(J[n].S), W = w(J[n].W), T = q.w(R.add(q.J.chest, [0, 0, 60])), v = R.norm(R.add(W, S, -1)), u = R.norm(R.add(T, S, -1));
    assert.ok(Math.acos(Math.min(1, R.dot(v, u))) / D < (sits && (x < 0 || far) ? 36 : 24), `${who} ${x} ${far} ${sits}: points ${(Math.acos(R.dot(v, u)) / D).toFixed(0)} degrees beside`); for (let t = 2.8; t < 7; t += .1) for (const m of ['armR', 'armL']) { const K = R.bones(a.spec, a.state(t).p); if (!(a.state(t).p['hand' + m[3]] || {}).pocket) assert.ok(R.armState(K[m], K.Bc).wrist < 66, `wrist ${who} ${t.toFixed(1)}`); } }
});

// ---- scripts with blocks: actor { }, action { }, scene { }
const clean = s => { const f = C.film(s); assert.deepStrictEqual([...f.problems, ...f.notes], [], s); return f; }, cues = f => f.cast.map(a => [a.id, a.x, a.dir, a.cues.map(c => [c.t, c.name, c.args])]);
test('blocks: the guide example has no mistakes, and everything the guide promises is there', () => {
  const md = fs.readFileSync(path.join(__dirname, '../docs/CARTOON.md'), 'utf8').replace(/\r\n/g, '\n'), s = [...md.matchAll(/```\n(film [\s\S]*?)```/g)].map(m => m[1]).find(x => /^actor Juno \{/m.test(x)), f = clean(s); assert.ok(f.duration > 8 && f.cast.length === 3);
  for (const e of C.rig.emotions()) assert.ok(md.includes('`' + e + '`') || md.includes('emotion=' + e), 'the guide does not name ' + e);
});

test('blocks: a script in single lines gives the same film through the block reader', () => {
  for (const l of ['0 A: walk(to=600, speed=brisk)\n3 A: wave(), say("Hi; {you}", happy)\n6 B: give(item=orange, to=A)', '.5 A: explain(\n  emotion=calm,\n  for=3\n)\n5 A: sit()\n0 camera: all()']) { const s = `film "t" 14s\nplace courtyard day\nactor A = cartoon theo at 0\nactor B = cartoon nila at 950 facing left\n${l}`, a = C.film(s), b = C.film(s, { blocks: true }); assert.deepStrictEqual(a.problems, []); assert.deepStrictEqual(b.problems, []); assert.deepStrictEqual(cues(b), cues(a)); assert.strictEqual(b.duration, a.duration); }
});

test('blocks: then waits for the line before, with goes along, repeat counts, wait waits, an action starts at its own zero', () => {
  const q = l => clean(`actor A = cartoon theo at 0\nactor B = cartoon ada at 300\nscene "s" 30s {\n${l}\n}`).cast.map(a => a.cues), near = (a, b) => assert.ok(Math.abs(a - b) < .02, `${a} ${b}`);
  const walk = v => q(`1 A: walk(to=900, speed=${v})\nthen A: wave()`)[0]; assert.ok(walk('slow')[1].t > walk('brisk')[1].t + .5, 'a slower walk moves the wave'); const f = C.film('film "t" 30s\nactor A = cartoon theo at 0\n1 A: walk(to=900, speed=slow)').cast[0], g = f.parts.find(p => p.what === 'go'); assert.ok(walk('slow')[1].t >= g.t + g.T - .02);
  const [a, b] = q('2 A: nod()\nwith .3 B: nod()\nthen .5 A: repeat(3) { nod(); then wait(1) }'); near(b[0].t, 2.3); assert.strictEqual(a.length, 4); near(a[1].t, 2.3 + clean('actor B = cartoon ada at 300\nB: nod()\nthen B: wave()').cast[0].cues[1].t + .5); near(a[3].t - a[2].t, a[2].t - a[1].t); assert.ok(a[2].t - a[1].t > 2.2 && a[2].t - a[1].t < 2.6);
  const two = clean('actor A = cartoon theo at 0\nactor B = cartoon ada at 300\naction hi() { 1 wave(); then nod() }\nscene "s" 20s { 2 A: hi()\n5 B: hi() }').cast.map(a => a.cues.map(c => c.t)); near(two[0][0], 3); near(two[1][0], 6);
});

test('blocks: loop goes on until the scene ends or the next timed line, and there and back stays in place', () => {
  const q = l => clean(`actor A = cartoon theo at 0\nscene "s" 20s {\n${l}\n}`).cast[0].cues; const c = q('0 A: loop { nod() }'); assert.ok(c.length > 11 && c.at(-1).t < 20); const d = q('0 A: loop { nod() }\n9 A: wave()').filter(x => x.name === 'nod'); assert.ok(d.at(-1).t < 9); const w = q('0 A: loop { walk(by=200); then walk(by=-200) }').map(x => x.args.to); w.forEach((v, i) => assert.strictEqual(v, i % 2 ? 0 : 200));
  assert.match(C.film('actor A = cartoon theo at 0\nA: loop { nod() }').problems.join(), /needs a length/);
});

test('blocks: one action for everybody, a change for one is only for one, copy takes everything but the change', () => {
  const f = clean('actor A { who = theo, x = -300, mood = sad, colors { top = red } }\nactor B = copy A { who = nila, x = 300, facing = left }\naction go_in(place, e=cross) { walk(to=place, emotion=e); then point(at=camera) }\nscene "s" { A: go_in(0)\nB: go_in(place=200, e=happy) }'), [a, b] = f.cast; assert.deepStrictEqual([a.cues[0].args.to, a.cues[0].args.emotion, b.cues[0].args.to, b.cues[0].args.emotion], [0, 'cross', 200, 'happy']); assert.deepStrictEqual([b.x, b.dir], [300, -1]); assert.ok(a.rig && b.rig, 'a block takes the new body');
  assert.notStrictEqual(a.spec, R.PEOPLE.theo); assert.notStrictEqual(b.spec, R.PEOPLE.nila); assert.ok(JSON.stringify(R.PEOPLE.theo) !== JSON.stringify(a.spec));
});

test('blocks: colours change only what is named, for everybody, and the person in the engine stays as it is', () => {
  for (const n of [...NEW, ...C.rig.also()]) { const was = JSON.stringify(R.PEOPLE[n]), p = Object.keys(C.rig.parts(n)); assert.ok(p.includes('skin') && p.includes('hair') || n === 'ganesha' || p.length > 3, n + ' ' + p); const f = C.film(`actor A { who = ${n}, colors { ${p.map((k, i) => `${k} = ${['red', 'navy', 'mint', '#F6B62F'][i % 4]}`).join(', ')} } }\nscene "s" 3s { A: wave() }`); assert.deepStrictEqual(f.problems, [], n); M.marks(C, `actor A { who = ${n}, colors { ${p[0]} = red } }\nscene "s" 3s { A: wave() }`, [1]); assert.strictEqual(JSON.stringify(R.PEOPLE[n]), was, n + ' changed'); }
});

test('blocks: several scenes follow each other, each with its own people and places', () => {
  const f = clean('film "Two"\nactor A = cartoon theo at 0\nactor B = cartoon ada at 300\nscene "one" 4s { place grove\nA: wave() }\nscene "two" 5s { place river evening\nput B at -200 facing left\nB: say("Hello") }'); assert.strictEqual(f.duration, 9); assert.deepStrictEqual(f.scenes.map(s => [s.name, s.t, s.for]), [['one', 0, 4], ['two', 4, 5]]); assert.ok(f.says[0].t >= 4); assert.deepStrictEqual([f.cast[1].x, f.cast[1].dir], [-200, -1]);
});

test('blocks: every mistake is named with its line', () => {
  const bad = (s, re) => assert.match(C.film(s).problems.join(' | '), re, s), A = 'actor A = cartoon theo at 0\n';
  bad('actor A { who = theo\naction hop_() { jump() }\nA: hop_()', /line 1: the \{ of actor A.*missing/); bad(A + 'action hop_() {\n jump()\nscene "s" { A: hop_() }', /line 2: the \{ of action hop_/); bad(A + 'A: wave()\n}', /line 3: this \} closes nothing/); bad(A + 'scene "s" { A: wawe() }', /line 2: there is no action "wawe". Did you mean "wave"/); bad(A + 'scene "s" { a: wave() }', /line 2: .*"a"/);
  bad('actor A { who = theo, mod = sad }\nA: wave()', /Did you mean "mood"/); bad('actor A { who = theo, colors { top = gren } }\nA: wave()', /Did you mean "green"/); bad('actor A { who = theo, colors { tip = green } }\nA: wave()', /no colour for "tip". Did you mean "top"/); bad(A + 'action go_(p) { walk(to=p) }\nA: go_()', /go_\(\) needs p/); bad(A + 'action go_(p) { walk(to=p) }\nA: go_(5, q=3)', /does not know q=/); bad(A + 'action a_() { b_() }\naction b_() { a_() }\nA: a_()', /uses itself/);
});

test('new body: pickup leaves the thing on the floor until the hand has it, and keeps it then', () => {
  for (const i of ['ball', 'orange', 'book', 'key']) for (const who of ['theo', 'leo', 'juno']) { const a = clean(`film "t" 8s\nactor A { who = ${who}, x = 0 }\n.5 A: pickup(item=${i})`).cast[0], low = body(a, 1.6); assert.ok(Math.min(low.J.armR.W[2], low.J.armL.W[2]) < low.J.B.H * .16, `${who} ${i} does not reach the floor`); const h = a.state(5).p.handR; assert.strictEqual((h.item || {}).kind, i, `${who} ${i} is not in the hand`); }
});

// ---- the camera, cars, fire, smoke and own designs
const near = (a, b, by, m) => assert.ok(Math.abs(a - b) <= by, `${m}: ${a}, not ${b}`), TWO = 'place beach day\nactor Leo = cartoon leo at -300\nactor Theo = cartoon theo at 500 facing left\n';
test('camera: every new word moves softly, waits with then, and shake only shakes', () => {
  const f = C.film(TWO + 'scene "s" {\n0 camera: drone(down, for=3)\nthen camera: push(Leo, for=2)\nthen camera: pan(to=Theo, for=1)\nthen camera: zoom(to=1, for=1)\nthen camera: pull(for=1)\nthen camera: drone(up, for=2)\n}'); assert.deepStrictEqual(f.problems, []);
  near(f.camera(0).z, .46, .01, 'high'); near(f.camera(5).x, -300, 15, 'at Leo'); near(f.camera(6).x, 500, 15, 'at Theo'); near(f.camera(7).z, 1, .02, 'zoom'); near(f.camera(9.99).z, .46, .02, 'high again');
  let p = f.camera(0), v = 0; for (let t = .02; t < f.duration; t += .02) { const c = f.camera(t), d = (c.x - p.x) / .02; assert.ok(Math.abs(d - v) < 260, `a jerk at ${t}`); v = d; p = c; }
  const a = C.film(TWO + 'scene "s" 4s {\n0 camera: at(0, zoom=1)\n}'), b = C.film(TWO + 'scene "s" 4s {\n0 camera: at(0, zoom=1)\n1 camera: shake(power=1, for=1)\n}'); assert.deepStrictEqual(a.camera(.9), b.camera(.9)); assert.deepStrictEqual(a.camera(2.1), b.camera(2.1)); assert.notDeepStrictEqual(a.camera(1.1), b.camera(1.1)); for (const w of C.camera()) assert.ok(fs.readFileSync(path.join(__dirname, '../docs/CARTOON.md'), 'utf8').includes(w + '('), w); });
test('things: a car keeps to real speeds, its wheels roll with the way, and a crash stops at what it hits', () => {
  const f = C.film('thing Cab = taxi at -3000\nthing Van = van at 1500 facing left\nscene "s" {\n0 Cab: drive(to=900, speed=12)\n}'), s = f.cast[0].state; assert.deepStrictEqual(f.problems, []); near(s(f.duration).x, 900, .5, 'there'); let p = s(0).x, v = 0; for (let t = .02; t < f.duration; t += .02) { const x = s(t).x, w = (x - p) / .02 / 571; assert.ok(w > -1e-6 && w < 12.1 && Math.abs(w - v) / .02 < 9, `speed ${w} at ${t}`); near(s(t).travel, x + 3000, .01, 'wheels'); v = w; p = x; }
  const c = C.film('thing Cab = taxi at -3000\nthing Van = van at 1500 facing left\nscene "s" 5s {\n0 Cab: drive(to=Van, speed=12, start=go, end=crash)\nthen Cab: burn()\n}'), [cab, van] = c.cast, hit = cab.cues[0].done; assert.deepStrictEqual(c.problems, []); near(cab.state(hit).x + cab.half, 1500 - van.half, 1, 'nose to nose'); assert.ok(van.state(hit - .01).x === 1500 && van.state(hit + 1).x > 1540 && cab.state(hit + 1).crush > .5 && cab.state(hit - .01).crush === 0 && cab.state(hit + 1.5).burn > .9); });
test('things: throw falls as real things fall, and stop() puts a fire out', () => {
  const f = C.film('design ball { circle(0, -45, 45, fill=orange) }\nthing B = ball at 0\nthing F = fire at 600\nscene "s" 6s {\n0 B: throw(to=500, high=900)\n2 F: stop()\n}'), [b, q] = f.cast; assert.deepStrictEqual(f.problems, []); let top = 0; for (let t = 0; t < 3; t += .01) top = Math.max(top, b.state(t).up); near(top, 900, 3, 'height'); near(b.state(3).x, 500, .01, 'place'); near(b.state(3).up, 0, .01, 'floor'); assert.ok(q.state(1).burn === 1 && q.state(4).burn === 0); });
test('things: pictures can be drawn in any order, in one line or in blocks, and every mistake is named', () => {
  const s = 'film "t" 6s\nplace courtyard night\nactor Leo = cartoon leo at 0\nthing Cab = taxi at -2000 far=1.5\nthing F = fire at 500\n0 Cab: lights(on)\n0 Cab: drive(to=700, end=crash)\n3 Cab: burn()', first = M.marks(C, s, [1]), a = M.marks(C, s, [1, 3.5, 5]), b = M.marks(C, s, [5, 3.5, 1]); assert.deepStrictEqual(a, b.slice().reverse());
  const bad = (l, re) => assert.match(C.film('design kite { circle(0, -50, 50) }\nthing Cab = taxi at 0\nactor Leo = cartoon leo at 400\nscene "s" {\n' + l + '\n}').problems.join(' | '), re); bad('Cab: drve(to=3)', /line 5.*drive/); bad('Cab: drive(to=Vn)', /place or another thing/); bad('camera: closup(Leo)', /closeup/); bad('camera: shake(pwer=1)', /power/); bad('camera: closeup(Lo)', /name of an actor/); bad('Cab: wave()', /no command for a taxi/);
  for (const [t, re] of [['design d { pth("M0 0") }\nscene "s" { wait(1) }', /path/], ['design d { path("M0 0 L5") }\nscene "s" { wait(1) }', /needs 2 numbers/], ['design d { circle(0, 0, 9, fill=redd) }\nscene "s" { wait(1) }', /"red"/], ['thing A { what = taxxi }\nscene "s" { wait(1) }', /"taxi"/], ['design d { circle(0, 0, 9)\nscene "s" { wait(1) }', /never closed/]]) assert.match(C.film(t).problems.join(' | '), re); const g = fs.readFileSync(path.join(__dirname, '../docs/CARTOON.md'), 'utf8'); for (const w of C.stuffActions()) assert.ok(g.includes(w + '('), w); });
test('things: the film on the lab page has no mistake', () => { const m = /const TAXI = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, '../tools/body-lab.html'), 'utf8')), f = C.film(m[1]); assert.deepStrictEqual([f.problems, f.notes], [[], []]); });
test('things: a scene without people can be drawn, lasts until the fire has grown, and a car that comes in at full speed does not lean back', () => { const f = C.film('thing Cab = taxi at -3000\nthing Van = van at 1500 facing left\nscene "Crash" {\n0 Cab: drive(to=Van, speed=12, start=go, end=crash)\nthen camera: shake(power=1)\nthen Cab: burn()\n}'), [cab] = f.cast; assert.deepStrictEqual([f.problems, f.notes], [[], []]); assert.ok(f.duration > cab.cues[1].t + 3 && Math.abs(cab.state(.15).pitch) < .002); M.setup(); assert.ok(f.camera(1).z >= .5); });
test('new body: a thing stays in the hand until stand() or both hands are needed, and two people in one place are reported', () => {
  const has = (a, t) => { const p = a.state(t).p, k = n => p[n] && p[n].item && p[n].item.kind; return [k('handR'), k('handL')].find(Boolean); }, one = (who, l) => cast(film(`actor A = cartoon ${who} at 0 rig=new\n${l}`))[0];
  const j = one('juno', '.3 A: strike(item=stick)\n1.5 A: say("Stay back!")\n3 A: point()\n4 A: walk(to=90)\n6 A: clap()'); for (const t of [1, 2.2, 3.6, 4.8, 5.7]) assert.strictEqual(has(j, t), 'stick', `at ${t}`); assert.ok(!has(j, 7)); const l = one('leo', '.2 A: pickup(item=orange)\n3.3 A: walk(to=60)\n5 A: wave()\n7 A: stand()'); for (const t of [3, 4, 6]) assert.strictEqual(has(l, t), 'orange'); assert.ok(!has(l, 8));
  const s = one('shiva', '.2 A: listen()\n3.4 A: clap()\n5 A: walk(to=90)\n7 A: wave()'); for (const t of [0, 2, 5.9, 8]) assert.strictEqual(has(s, t), 'trishul', `trident at ${t}`); assert.ok(!has(s, 4.3));
  const two = x => film(`actor A = cartoon juno at 0 rig=new\nactor B = cartoon theo at 700 rig=new\n1 B: walk(to=${x}, speed=3)`).notes.join(' | '); assert.match(two(20), /line 4: B and A stand in the same place/); assert.strictEqual(two(250), '');
});
test('new body: no hand, knee or foot jumps when an action begins or ends', () => {
  for (const who of ['theo', 'moe', 'pia', 'juno', 'shiva']) for (const l of ['.3 A: wave()\n.8 A: turn(to=left)\n1.8 A: say("I saw it.")', '.3 A: cheer()\n1.8 A: clap()', '.3 A: explain()\n2 A: turn(to=right)\n3 A: hips()']) { const a = cast(film(`actor A = cartoon ${who} at 0 rig=new\n${l}`, 5))[0], at = t => { const b = body(a, t), J = b.J; return [J.armR.W, J.armL.W, J.legR.K, J.legL.K, J.legR.ball, J.legL.ball].map(b.w); }; let p = at(.1), v = null; for (let t = .1 + 1 / 60; t < 4.8; t += 1 / 60) { const q = at(t), w = q.map((e, i) => dist(e, p[i])); if (v) w.forEach((e, i) => assert.ok(Math.abs(e - v[i]) < 26, `${who}, ${l}: joint ${i} jumps ${Math.abs(e - v[i]).toFixed(0)} at ${t.toFixed(2)} s`)); v = w; p = q; } }
});

test('new body: who comes in already walking or running starts at his place and stops exactly where the script says', () => {
  for (const [who, from, line, to] of [['juno', -1050, 'walk(to=-70, start=go)', -70], ['theo', -1050, 'run(to=900, start=go)', 900], ['gus', -1050, 'walk(to=-1700, start=go, speed=brisk)', -1700]]) {
    const f = C.film(`film "t" 6s\nactor A = cartoon ${who} at ${from}\n0 A: ${line}`); assert.ok(Math.abs(f.at('A', 0) - from) < 3, who + ' starts at ' + f.at('A', 0));
    let big = 0; for (let t = 0; t < 5; t += 1 / 24) big = Math.max(big, Math.abs(f.at('A', t + 1 / 24) - f.at('A', t))); assert.ok(big < 120, who + ' jumps ' + big); assert.ok(Math.abs(f.at('A', 5.5) - to) < 3); }
});

test('camera: follow keeps up with a sprinter, with room in front of him', () => {
  const f = C.film('film "t" 5s\nplace grove\nactor A = cartoon theo at 0\n0 camera: follow(A, cut=1)\n0 A: run(to=30000, speed=sprint, start=go, end=go)');
  for (let t = 0; t < 4.5; t += .25) { const d = f.camera(t).x - f.at('A', t); assert.ok(d > -60 && d < 350, `at ${t} s the camera is ${Math.round(d)} away`); }
});

test('things: water from a bucket puts the fire out, and who stands too far away is told so', () => {
  const s = x => `film "t" 14s\nplace courtyard\nactor Leo = cartoon leo at ${x}\nthing F = fire at 700\n0.2 Leo: pickup(item=bucket)\n4 Leo: splash(at=F)`, near = C.film(s(-100)), [leo, fire] = ['Leo', 'F'].map(n => near.cast.find(a => a.id === n));
  assert.deepStrictEqual([near.problems, near.notes], [[], []]); assert.ok(fire.state(3.9).burn > .5); assert.ok(fire.state(7.5).burn < .02, 'the fire is out');
  const k = t => { const p = leo.state(t).p; return [p.handR, p.handL].map(h => h && h.item && h.item.kind).find(Boolean); }; assert.strictEqual(k(3.6), 'bucket'); assert.strictEqual(k(6.5), 'emptybucket');
  assert.match(C.film(s(-1900)).notes.join(' | '), /line 6: Leo stands too far away/);
});

test('new body: who runs away in panic or is startled turns round to the zombie', () => {
  const f = C.film('film "t" 9s\nplace courtyard\nactor Z = cartoon theo at -900 look=zombie\nactor A = cartoon juno at -200\nactor B = cartoon leo at 700\n0.2 A: run(to=500, speed=panic)\n3 B: startle()'), g = n => f.cast.find(a => a.id === n); assert.deepStrictEqual(f.problems, []);
  for (const n of ['A', 'B']) assert.strictEqual(g(n).now.dir, -1, n + ' looks at the zombie');
});

test('new body: a flute is one piece, and both hands hold it at the lips', () => {
  for (const who of ['krishna', 'theo', 'pia']) for (const way of ['right', 'left']) { const f = C.film(`film "t" 6s\nplace grove\nactor A = cartoon ${who} at 0 facing ${way}\n0.2 A: playflute()`), a = f.cast[0], p = a.state(3).p; assert.deepStrictEqual(f.problems, []);
    const items = [p.handR, p.handL].map(h => h && h.item), ties = items.filter(i => i && i.by); assert.ok(items.every(i => i && /flute/.test(i.kind)), who + ' has both hands on the flute'); assert.strictEqual(ties.length, 1, who + ': one half of the flute follows the other hand'); }
});

test('new body: a hat needs only its name and a colour', () => {
  for (const kind of ['beanie', 'flatcap', 'sunhat', 'hardhat', 'bikehelmet', 'cap', 'phones', 'band', 'wrap', 'flowers']) { const was = R.PEOPLE.nila.hats; R.PEOPLE.nila.hats = [{ kind, c: '#C8452F' }]; try { const f = film('actor A = cartoon nila at 0\n0 A: turn(to=back)', 3); assert.deepStrictEqual(f.problems, []); assert.doesNotThrow(() => { for (const t of [0, .8, 1.5]) f.draw(M.canvas(), t); }, kind); } finally { if (was) R.PEOPLE.nila.hats = was; else delete R.PEOPLE.nila.hats; } }
});
