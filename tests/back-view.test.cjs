// People in the new look seen from behind: turn(to=back|backquarter), walk and run with view=back|backquarter|front.
const { filesIn } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine();
const P = globalThis.CharPerform, Body = globalThis.CharBody, Rig = globalThis.CharRig;

const people = filesIn('skins').filter(f => f.endsWith('.js') && !/^classic/.test(f)).map(f => f.slice(0, -3)).filter(n => lib.skins[n] && lib.skins[n].look === 'v2');
const perf = (skin, ev, o) => P.compile(typeof skin === 'string' ? lib.skins[skin] : skin, ev.map(([t, action, args]) => ({ t, action, args: Object.assign({}, args) })), Object.assign({ scale: 100, x: 600, ground: 600, width: 6000, height: 720 }, o));
const draw = (skin, s) => P.draw(typeof skin === 'string' ? lib.skins[skin] : skin, s).replace(/\bh[0-9a-z]+_/g, 'h_');   // the ids only name the picture
const parse = lines => CharScript.parse(['film "t" 12s', 'stage width=6000 ground=600 scale=100', 'actor A = skin nora at 800', ...lines].join('\n') + '\n');
const film = lines => CharStage.compile(parse(lines), lib);
const marks = (name, s) => Body.draw(Rig.skinCharacter(lib.skins[name]), Object.assign({}, s, { _marks: m => ({ legs: m.legs, arms: m.arms, S: m.S, P: m.P, head: m.headC }) }));

test('turn(to=back) and turn(to=backquarter) hold, and every other view comes back', () => {
  const r = perf('nora', [[0.5, 'turn', { to: 'back' }], [3, 'turn', { to: 'backquarter' }], [5, 'turn', { to: 'side' }], [7, 'turn', { to: 'back' }], [9, 'turn', { to: 'front' }]]);
  assert.ok(!r.sample(0.3).pose.back);
  for (const t of [1.6, 2.2, 2.9]) assert.ok(Math.abs(r.sample(t).pose.back - 1) < 1e-6, 'the back view holds');
  assert.ok(Math.abs(r.sample(4.5).pose.back - 0.45) < 1e-6);
  const side = r.sample(6.8); assert.ok(!side.pose.back && !side.pose.view);
  const front = r.sample(10.5); assert.ok(!front.pose.back && Math.abs(front.pose.view - 1) < 1e-6);
  assert.strictEqual(r.sample(2).facing, 1, 'showing the back is not an about-turn');
  let last = 0; for (let t = 0; t < 11; t += 1 / 60) { const p = r.sample(t).pose, v = (p.view || 0) - (p.back || 0); assert.ok(Math.abs(v - last) < 0.12, 'no jump between views at ' + t.toFixed(2)); last = v; }
});

test('turn() still faces the other way, and classic characters keep turn(to=back)', () => {
  const a = perf('nora', [[0.5, 'turn', {}]]), b = perf('nora', [[0.5, 'turn', { to: 'round' }]]), c = perf('classic-kai', [[0.5, 'turn', { to: 'back' }]]), d = perf('classic-kai', [[0.5, 'turn', {}]]);
  assert.strictEqual(a.sample(2).facing, -1); assert.ok(!a.sample(2).pose.back);
  assert.ok(draw('nora', a.sample(0.8)) === draw('nora', b.sample(0.8)));
  assert.strictEqual(c.sample(2).facing, -1); assert.ok(draw('classic-kai', c.sample(0.7)) === draw('classic-kai', d.sample(0.7)));
});

test('everybody can be drawn from behind: no broken number in any picture', () => {
  for (const n of people) for (const to of ['back', 'backquarter']) {
    const r = perf(n, [[0, 'turn', { to }]]), svg = draw(n, r.sample(2));
    assert.ok(svg.length > 2000 && !/NaN|undefined|Infinity/.test(svg), `${n} ${to}`);
  }
});

test('from behind there is no face: eyes, mouth and brows change nothing', () => {
  for (const n of ['nora', 'captain', 'alice', 'bigman', 'toddler', 'wizard', 'ganesha', 'stickman']) {
    const r = perf(n, [[0, 'turn', { to: 'back' }]]), f = perf(n, [[0, 'turn', { to: 'front' }]]), one = r.sample(2), mood = s => Object.assign({}, s, { pose: Object.assign({}, s.pose, { face: Object.assign({}, s.pose.face, { mouth: 'open', blink: 1, browA: 0.5, smile: 1 }) }) });
    assert.ok(draw(n, one) === draw(n, mood(one)), n + ' shows something of the face from behind');
    const q = f.sample(2); assert.ok(draw(n, q) !== draw(n, mood(q)), n + ': the test itself would not notice a face');
  }
});

test('walk(view=back): smaller with every step, the feet rise, no foot slides, the usual speed', () => {
  for (const n of ['nora', 'captain', 'toddler', 'tallwoman']) for (const [act, view, sign] of [['walk', 'back', 1], ['run', 'back', 1], ['walk', 'front', -1]]) {
    const r = perf(n, [[0.5, act, { view, far: act === 'run' ? 8 : 4 }]]), x0 = r.sample(0).x, end = r.end(0);
    const away = view === 'back' ? (act === 'run' ? 8 : 4) : -4, S1 = r.sample(end + 1);
    assert.ok(Math.abs(S1.z - away) < 0.05, `${n} ${act} ${view} ends ${S1.z.toFixed(2)} m away`);
    assert.ok(Math.abs(S1.x - x0) < 1e-6, 'straight away from the camera');
    let last = r.sample(1); const spots = [null, null];
    for (let t = 1; t < end - 0.6; t += 1 / 60) {
      const s = r.sample(t), m = marks(n, s);
      assert.ok(sign * (s.z - last.z) > -0.004 && sign * (last.scale - s.scale) > -1e-3 && sign * (last.y - s.y) > -0.05, `${n} ${act} ${view} goes the right way at ${t.toFixed(2)}`);
      m.legs.forEach((l, i) => {   // a foot on the floor stays where it is on the floor
        const on = l.ank[1] < m.S.ank * 1.02 && Math.abs(l.foot.th) < 3, spot = (view === 'front' ? -1 : 1) * l.ank[0] + sign * Math.abs(s.z);
        if (on && spots[i] !== null) assert.ok(Math.abs(spot - spots[i]) < 0.012, `${n} ${act} ${view}: foot ${i} slides ${((spot - spots[i]) * 100).toFixed(1)} cm at ${t.toFixed(2)}`);
        spots[i] = on ? spot : null;
      });
      last = s;
    }
  }
  const back = perf('nora', [[0.5, 'walk', { view: 'back', far: 9 }]]), side = perf('nora', [[0.5, 'walk', { to: 3000 }]]), px = 100 / 0.3286;
  const vb = back.sample(3).z - back.sample(2).z, vs = (side.sample(3).x - side.sample(2).x) / px;
  assert.ok(Math.abs(vb - vs) < 0.06, `away ${vb.toFixed(2)} m/s, from the side ${vs.toFixed(2)} m/s`);
});

test('backquarter goes away at an angle and still reaches its place', () => {
  const r = perf('nora', [[0.5, 'walk', { view: 'backquarter', to: 1100 }]]), s = r.sample(r.end(0) + 0.5);
  assert.ok(Math.abs(s.x - 1100) < 2 && s.z > 1 && Math.abs(s.pose.back - 0.45) < 1e-6, JSON.stringify([s.x, s.z, s.pose.back]));
});

test('what comes after happens at that distance, and she can come back', () => {
  const r = perf('nora', [[0.5, 'walk', { view: 'back', far: 4 }], [6, 'turn', { to: 'front' }], [8, 'jump', { to: 700 }], [10, 'walk', { view: 'front', far: 4 }]]);
  for (const t of [6.5, 7.5, 9.5]) assert.ok(Math.abs(r.sample(t).z - 4) < 0.05, 'still far away at ' + t);
  const s = r.sample(r.end(3) + 1); assert.ok(Math.abs(s.z || 0) < 0.05 && Math.abs(s.scale - 100) < 1, `back at the front: z ${s.z}, scale ${s.scale}`);
});

test('the script: view= needs no place for back and front, wrong words are reported', () => {
  const bad = lines => film(lines).diagnostics.filter(d => (d.severity || 'error') !== 'info' && d.code !== 'idle-gap').map(d => d.message);
  assert.deepStrictEqual(bad(['0.5 A: walk(view=back)', '5 A: walk(view=front, far=3)', '9 A: turn(to=backquarter)']), []);
  assert.ok(bad(['0.5 A: walk(view=behind, to=900)']).some(m => /view=behind/.test(m)));
  assert.ok(bad(['0.5 A: walk(view=backquarter)']).some(m => /needs to/.test(m)));
  assert.ok(bad(['0.5 A: walk(to=900, far=3)']).some(m => /far=3/.test(m)));
  assert.ok(bad(['0.5 A: turn(to=backward)']).some(m => /backward/.test(m)));
});

test('on the stage: the one farther away is drawn first, a carried box is behind the back, the horizon can be set', () => {
  const F = film(['actor B = skin captain at 820', '0.5 B: walk(view=back, far=4)']), svg = F.frame(5), y = F.actors.map(a => svg.indexOf(`translate(${Math.round(a.sample(5).x * 100) / 100} `));
  assert.ok(F.actors[1].sample(5).z > 3 && y[1] > 0 && y[1] < y[0], 'the captain is behind Nora');
  const at = h => CharStage.compile(CharScript.parse(`film "t" 8s\nstage width=3000 ground=600 scale=100 horizon=${h}\nactor A = skin nora at 800\n0.5 A: walk(view=back, far=4)\n`), lib).actors[0].sample(6).y;
  assert.ok(Math.abs(at(300) - 500) < 2 && Math.abs(at(480) - 560) < 2, `${at(300)} ${at(480)}`);
  const box = back => { const G = CharStage.compile(CharScript.parse(`film "t" 8s\nstage width=3000 ground=600 scale=100\nprop box as Load\nactor A = skin nora at 800\n0 A: hold(prop=Load, how=front, quick=1)\n1 A: turn(to=${back})\n`), lib).frame(4); return G; };
  assert.ok(!/NaN/.test(box('back')) && box('back') !== box('front'));
});

test('walking and running in depth is alive: hands opposite to the legs, hip up over the standing foot, shoulders the other way', () => {
  for (const n of ['nora', 'teen']) for (const view of ['back', 'front']) for (const act of ['walk', 'run']) {
    const r = perf(n, [[0, 'walk', { view: 'back', far: 5 }], [8, act, { view, far: 9 }]]), a = 8.7, b = r.end(1) - 0.95, id = `${n} ${act} ${view}`; let n1 = 0, opp = 0, sa = 0, sb = 0, high = 0, tilt = 0, shift = 0, head = 0, low = 9, top = -9;
    for (let t = a; t < b; t += 1 / 30) {
      const s = r.sample(t), m = marks(n, s), [p, q] = m.legs, step = p.ank[0] - q.ank[0], fwd = i => m.arms[i].wr[0] - m.arms[i].sh[0], over = s.stride.over; n1++;
      assert.ok(s.stride.w > 0.9 && s.stride.free.every(v => v > 0.9), id + ': the arms follow the walk');
      { const d = fwd(0) - fwd(1); opp -= step * d; sa += step * step; sb += d * d; }
      if (Math.abs(s.stride.arms[0]) > 0.9) high = Math.max(high, Math.sign(s.stride.arms[0]) * (m.arms[0].wr[1] - m.arms[1].wr[1]));
      if (Math.abs(over) > 0.7) { tilt += Math.sign(over) * (p.hip[1] - q.hip[1]) > 0.005 && Math.sign(over) * (m.arms[0].sh[1] - m.arms[1].sh[1]) < -0.005 ? 1 : -9; shift += Math.sign(over) * (p.hip[2] + q.hip[2]) / 2 > 0.004 ? 1 : -9; }
      head = Math.max(head, Math.abs(m.head[2])); low = Math.min(low, m.arms[0].wr[1]); top = Math.max(top, m.arms[0].wr[1]);
    }
    assert.ok(n1 > 7 && opp / Math.sqrt(sa * sb) > 0.8, id + ': each hand swings against the leg of its side'); assert.ok(high > 0.06, `${id}: the hand in front is higher (${high.toFixed(3)} m)`); assert.ok(top - low > 0.07, id + ': the hands move');
    assert.ok(tilt > 0, id + ': hips and shoulders tilt against each other'); assert.ok(shift > 0, id + ': the weight goes over the standing foot'); assert.ok(head < 0.03, id + ': the head stays over the body');
  }
});

test('the swing leaves the side view, standing, and busy hands alone', () => {
  for (const [ev, t] of [[[0.5, 'walk', { to: 1500 }], 2], [[0.5, 'run', { to: 2500 }], 1.5], [[0.5, 'turn', { to: 'front' }], 2], [[0.5, 'turn', { to: 'back' }], 2]]) assert.ok(!perf('nora', [ev]).sample(t).stride, JSON.stringify(ev));
  const c = perf('captain', [[0.5, 'walk', { view: 'back', far: 4 }]]), gap = []; for (let t = 2; t < 4; t += 1 / 30) { const a = marks('captain', c.sample(t)).arms[1]; gap.push(Math.hypot(...a.wr.map((v, i) => v - a.cane.a[i]))); }
  assert.ok(Math.max(...gap) - Math.min(...gap) < 0.02, 'the hand on the stick stays on the stick');
  const wave = perf('nora', [[0.5, 'walk', { view: 'back', far: 6 }], [1.2, 'wave', {}]]).sample(2.1).stride; assert.ok(Math.min(...wave.free) < 0.1 && Math.max(...wave.free) > 0.9, 'a waving arm waves, the other one swings');
  const box = perf('nora', [[0, 'hold', { prop: 'Load', how: 'front', quick: 1 }], [1, 'walk', { view: 'back', far: 6 }]], { carry: { Load: 1 } }).sample(3).stride; assert.ok(box.free.every(v => v < 0.1), 'hands on a box stay on it');
});
