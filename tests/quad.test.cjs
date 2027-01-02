// node --test tests/quad.test.cjs : the four-legged rig (src/core/quad.js) and the dog, cat and bird puppets.
const { repo } = require('../tools/paths.cjs');
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(repo('stories/films', 'demo'));
const Q = globalThis.CharQuad;
const NAMES = ['NF', 'FF', 'NH', 'FH'];   // near = the animal's right side, far = its left

// a steady run at v px/s from t=0, as the stage would hand it to the puppet
const steady = (v, state) => ({ x: 0, y: 0, facing: 1, path: t => ({ x: v * t, y: 0 }), moves: [{ t0: 0, t1: 1e3, from: [0, 0], to: [1e6, 0], state }] });
// stance flags and world paw x, sampled on the simulation's own 1/60 s steps
function track(B, v, t0, t1, state) {
  const ctx = steady(v, state), out = [];
  for (let k = Math.round(t0 * 60); k <= Math.round(t1 * 60); k++) {
    const t = k / 60, lo = Q.locomote(B, ctx, t);
    out.push({ t, stance: lo.stance.slice(), wx: lo.feet.map(f => f[0] + v * t), y: lo.feet.map(f => f[1]), vr: lo.vr });
  }
  return out;
}
const touchdowns = tr => {
  const ev = [];
  for (let i = 1; i < tr.length; i++) for (let l = 0; l < 4; l++) if (tr[i].stance[l] && !tr[i - 1].stance[l]) ev.push({ t: tr[i].t, leg: l });
  return ev;
};
const dog = () => lib.puppets.dog, cat = () => lib.puppets.cat;

test('walk: four-beat lateral sequence LH, LF, RH, RF', () => {
  const B = dog().body, ev = touchdowns(track(B, 3 * B.leg, 1, 4));
  const seq = ev.map(e => NAMES[e.leg]);
  const i = seq.indexOf('FH');
  assert.deepStrictEqual(seq.slice(i, i + 4), ['FH', 'FF', 'NH', 'NF'], seq.join(' '));
  // four separate beats: no two paws land on the same step
  for (let k = i; k < i + 3; k++) assert.ok(ev[k + 1].t - ev[k].t > 0.08, `beats ${k} too close`);
});

test('trot: diagonal pairs land together, with a moment of suspension', () => {
  const B = dog().body, tr = track(B, 7 * B.leg, 1.5, 4), ev = touchdowns(tr);
  const near = (a, b) => ev.filter(e => e.leg === a).every(e => ev.some(f => f.leg === b && Math.abs(f.t - e.t) < 0.04));
  assert.ok(near(0, 3), 'right fore with left hind');
  assert.ok(near(2, 1), 'right hind with left fore');
  assert.ok(tr.some(s => s.stance.every(x => !x)), 'no frame with all four paws in the air');
});

test('gallop: rotary sequence LH, RH, RF, LF; the cat never gallops', () => {
  const B = dog().body, ev = touchdowns(track(B, 16 * B.leg, 1.5, 4));
  const seq = ev.map(e => NAMES[e.leg]), i = seq.indexOf('FH');
  assert.deepStrictEqual(seq.slice(i, i + 4), ['FH', 'NH', 'NF', 'FF'], seq.join(' '));
  assert.strictEqual(Q.gaitAt(cat().body, 30).w[2], 0);
});

test('the gait follows the speed: walk, then trot, then gallop', () => {
  const B = dog().body;
  assert.ok(Q.gaitAt(B, 3).w[0] > 0.99);
  assert.ok(Q.gaitAt(B, 7).w[1] > 0.99);
  assert.ok(Q.gaitAt(B, 16).w[2] > 0.99);
});

test('a planted paw does not slide (walk, trot, gallop, cat)', () => {
  for (const [B, v] of [[dog().body, 3], [dog().body, 7], [dog().body, 16], [cat().body, 3], [cat().body, 6]]) {
    const tr = track(B, v * B.leg, 0, 3);
    for (let i = 1; i < tr.length; i++) for (let l = 0; l < 4; l++) {
      if (!(tr[i].stance[l] && tr[i - 1].stance[l])) continue;
      assert.ok(Math.abs(tr[i].wx[l] - tr[i - 1].wx[l]) < 0.01, `${NAMES[l]} slides at ${tr[i].t}s (v=${v})`);
      assert.strictEqual(tr[i].y[l], 0);
    }
  }
});

test('a move that follows another keeps its speed (walk -> trot does not stop)', () => {
  const P = CharScript.parse('film "x" 6s\npuppet Rex = classic-dog at 100\n0 Rex: walk(to=400)\n+0 Rex: trot(to=1000)\n');
  const f = CharStage.compile(P, lib), U = f.puppets[0];
  const m = P.statements.length && f.puppets[0];
  const times = []; for (let t = 0.3; t < 3; t += 0.05) times.push(t);
  const v = times.map(t => (U.pos(t + 0.01).x - U.pos(t - 0.01).x) / 0.02);
  assert.ok(Math.min(...v.slice(10)) > 100, 'stops between walk and trot: ' + Math.min(...v.slice(10)).toFixed(0));
  assert.ok(m);
});

test('same frame for any seek order (animal cases)', () => {
  for (const name of ['case-animal-dog-trot', 'case-animal-dog-bark', 'case-animal-cat-stretch', 'case-animal-bird-hop', 'case-animal-tiger-stalk', 'case-animal-deer-graze', 'case-animal-tiger-deer-chase']) {
    const src = fs.readFileSync(repo('stories/films', name, 'film.char'), 'utf8');
    const a = CharStage.compile(CharScript.parse(src), lib), b = CharStage.compile(CharScript.parse(src), lib);
    const times = [0, 0.6, 1.33, 2.1, 2.95, 3.7, 4.4, 4.97];
    const fwd = times.map(t => a.frame(t));
    for (const i of [7, 3, 0, 5, 1, 6, 2, 4]) assert.strictEqual(b.frame(times[i]), fwd[i], `${name} at ${times[i]}`);
    assert.ok(!/NaN|undefined/.test(fwd.join('')), name + ' draws NaN');
  }
});

test('body numbers sweep: legs reach the ground, bones keep their length, nothing is NaN', () => {
  const bodies = [{}, { length: 160, leg: 110, chest: 60, head: 50, neck: 70 }, { length: 70, leg: 30, chest: 30, ear: 'prick' },
    { length: 90, height: 70, chest: 40 }, { length: 200, leg: 140, chest: 80, tail: 90, ear: 'none' }, { length: 60, leg: 20, chest: 26, tail: 20 }];
  for (const body of bodies) {
    const pup = Q.make({ name: 'x', body }), B = pup.body;
    for (const st of Object.keys(pup.states)) {
      for (const since of [0, 0.4, 1.1, 2.5]) {
        const ctx = pup.states[st].travel ? steady(4 * B.leg) : { x: 0, y: 0, facing: 1, args: {}, place: () => [300, -50] };
        const p = pup.pose(st, since, since, ctx), svg = pup.render(p);
        assert.ok(!/NaN|undefined|Infinity/.test(svg), `${JSON.stringify(body)} ${st} at ${since}`);
        for (let i = 0; i < 4; i++) {
          const J = Q.legJoints(B, p, i), ls = i < 2 ? B.fl : B.hl;
          const d1 = Math.hypot(J.knee[0] - J.root[0], J.knee[1] - J.root[1]), d2 = Math.hypot(J.mid[0] - J.knee[0], J.mid[1] - J.knee[1]);
          assert.ok(Math.abs(d1 - ls[0]) < 1e-6 && Math.abs(d2 - ls[1]) < 1e-6, 'bone length');
        }
      }
    }
    // standing: every paw on the ground and every leg reaching it (no straight leg hanging short)
    const p = pup.pose('stand', 1, 1, {});
    for (let i = 0; i < 4; i++) {
      const J = Q.legJoints(B, p, i), gap = Math.hypot(J.mid[0] - (p.f[i][0] + Math.cos(p.f[i][2] * Math.PI / 180) * (i < 2 ? B.fl : B.hl)[2]), J.mid[1] - (p.f[i][1] - Math.sin(p.f[i][2] * Math.PI / 180) * (i < 2 ? B.fl : B.hl)[2]));
      assert.ok(gap < 0.5, `${JSON.stringify(body)} leg ${NAMES[i]} short by ${gap.toFixed(1)}`);
      assert.strictEqual(p.f[i][1], 0);
    }
  }
});

test('script: state arguments, positional argument, unknown argument, look at a name', () => {
  const head = 'film "x" 6s\nactor Kai = skin classic-tess at 900\npuppet Rex = classic-dog at 300\n';
  const ok = CharScript.parse(head + '0 Rex: look(at=Kai)\n1 Rex: bark(times=3)\n3 Rex: sit(wag=1)\n4 Rex: look(Kai)\n');
  const v = CharScript.validate(ok, lib);
  assert.deepStrictEqual(ok.diagnostics.concat(v).filter(d => d.severity === 'error'), []);
  const bad = CharScript.parse(head + '0 Rex: bark(loud=1)\n');
  assert.ok(CharScript.validate(bad, lib).some(d => d.code === 'bad-arg' && /times/.test(d.message)));
  // bark(times=3) lasts longer than bark(times=1)
  const f3 = CharStage.compile(CharScript.parse(head + '0 Rex: bark(times=3)\n+0 Rex: sit()\n'), lib);
  const f1 = CharStage.compile(CharScript.parse(head + '0 Rex: bark(times=1)\n+0 Rex: sit()\n'), lib);
  assert.ok(f3.frame(1.2) !== f1.frame(1.2));
});

test('bird: hops move it only while it is in the air', () => {
  const bird = lib.puppets.bird, m = { t0: 0, t1: 1.08, n: 3, step: 0.36, from: [0, 0], to: [102, 0] };
  for (let k = 0; k < 3; k++) {
    assert.strictEqual(bird.ease((k + 0.1) / 3, m), k / 3);      // crouching: still
    assert.strictEqual(bird.ease((k + 0.9) / 3, m), (k + 1) / 3);  // landed: still
  }
  for (const st of Object.keys(bird.states)) assert.ok(!/NaN/.test(bird.render(bird.pose(st, 0.5, 0.5))), st);
});

// ---------- wildlife: gaits, hoofed legs, chase and flee, postures ----------
const tiger = () => lib.puppets.tiger, deer = () => lib.puppets.deer;
const seqOf = ev => ev.map(e => NAMES[e.leg]);
const together = (ev, a, b, tol) => ev.filter(e => e.leg === a).every(e => ev.some(f => f.leg === b && Math.abs(f.t - e.t) < tol));

test('pace: both legs of one side land together (camel-like body)', () => {
  const B = Q.make({ name: 'x', body: { length: 160, chest: 66, leg: 140, foot: 'hoof', trot: 'pace', mass: 500 } }).body;
  const ev = touchdowns(track(B, 7 * B.leg, 1.5, 5));
  assert.ok(ev.length > 6);
  assert.ok(together(ev, 0, 2, 0.04), 'right fore with right hind');
  assert.ok(together(ev, 1, 3, 0.04), 'left fore with left hind');
});

test('canter: three beats LH, then RH with LF, then RF (deer)', () => {
  const B = deer().body, ev = touchdowns(track(B, 9.5 * B.leg, 2, 5));
  assert.ok(together(ev, 2, 1, 0.04), 'right hind with left fore');
  const seq = seqOf(ev.filter(e => e.leg !== 1)), i = seq.indexOf('FH');
  assert.deepStrictEqual(seq.slice(i, i + 3), ['FH', 'NH', 'NF'], seq.join(' '));
});

test('gallop: transverse LH, RH, LF, RF for the deer; rotary LH, RH, RF, LF for the tiger', () => {
  const D = deer().body, ed = seqOf(touchdowns(track(D, 16 * D.leg, 2, 4.5))), i = ed.indexOf('FH');
  assert.deepStrictEqual(ed.slice(i, i + 4), ['FH', 'NH', 'FF', 'NF'], ed.join(' '));
  const T = tiger().body, et = seqOf(touchdowns(track(T, 12 * T.leg, 2, 4.5))), j = et.indexOf('FH');
  assert.deepStrictEqual(et.slice(j, j + 4), ['FH', 'NH', 'NF', 'FF'], et.join(' '));
});

test('bound: hinds together, then fores together, with a long flight after the hinds push off', () => {
  const B = deer().body, tr = track(B, 12 * B.leg, 2, 5, 'bound'), ev = touchdowns(tr);
  assert.ok(together(ev, 2, 3, 0.06) && together(ev, 0, 1, 0.06), 'pairs');
  const hind = ev.filter(e => e.leg === 3).map(e => e.t), fore = ev.filter(e => e.leg === 1).map(e => e.t);
  const h = hind[1], f = fore.find(t => t > h), h2 = hind.find(t => t > f);
  assert.ok(f - h > h2 - f, `hind->fore ${(f - h).toFixed(2)} should be longer than fore->hind ${(h2 - f).toFixed(2)}`);
  const ctx = steady(12 * B.leg, 'bound');
  assert.ok([...Array(60)].some((_, k) => Q.locomote(B, ctx, 3 + k / 60).air > 0.1 * B.leg), 'the body never leaves the ground');
});

test('stot: all four feet together, a high leap', () => {
  const B = deer().body, ev = touchdowns(track(B, 2.5 * B.leg, 2, 5, 'stot'));
  assert.ok(ev.length >= 8);
  for (const l of [1, 2, 3]) assert.ok(together(ev, 0, l, 0.06), NAMES[l]);
  const ctx = steady(2.5 * B.leg, 'stot');
  const top = Math.max(...[...Array(90)].map((_, k) => Q.locomote(B, ctx, 3 + k / 60).air));
  assert.ok(top > 0.3 * B.leg, 'leap height ' + top.toFixed(1));
});

test('stalk: the walk order, slow, three feet always down, body low', () => {
  const pup = tiger(), B = pup.body, tr = track(B, 1.1 * B.leg * B.fk, 1, 6, 'stalk');
  const seq = seqOf(touchdowns(tr)), i = seq.indexOf('FH');
  assert.deepStrictEqual(seq.slice(i, i + 4), ['FH', 'FF', 'NH', 'NF'], seq.join(' '));
  assert.ok(tr.slice(30).every(s => s.stance.reduce((a, b) => a + b, 0) >= 3), 'more than one foot in the air');
  const p = pup.pose('stalk', 3, 3, Object.assign(steady(60, 'stalk'), { args: {} }));
  assert.ok(-p.sy < 0.75 * B.SJ, 'shoulders not lowered');
});

test('planted feet do not slide: tiger and deer in every gait', () => {
  for (const [P, v, st] of [[tiger(), 3], [tiger(), 6], [tiger(), 12], [tiger(), 1, 'stalk'], [deer(), 3], [deer(), 6], [deer(), 9.5], [deer(), 16], [deer(), 12, 'bound'], [deer(), 2.5, 'stot']]) {
    const B = P.body, tr = track(B, v * B.leg * (st === 'stalk' ? B.fk : 1), 0, 3, st);
    for (let i = 1; i < tr.length; i++) for (let l = 0; l < 4; l++) {
      if (!(tr[i].stance[l] && tr[i - 1].stance[l])) continue;
      assert.ok(Math.abs(tr[i].wx[l] - tr[i - 1].wx[l]) < 0.01, `${P.name} ${st || v} ${NAMES[l]} slides at ${tr[i].t}s`);
    }
  }
});

test('hoof and paw legs over a sweep of body numbers: every state draws, bones keep length, standing legs reach', () => {
  const bodies = [{}, { length: 170, chest: 70, leg: 120, neck: 80, head: 70, tuck: 0.3, mass: 450 }, { length: 160, chest: 66, leg: 140, neck: 110, neckBend: 25, mass: 500, hump: { n: 2 } },
    { length: 70, leg: 30, chest: 30, mass: 4 }, { length: 112, chest: 50, leg: 88, mass: 70, antlers: { points: 5 }, horns: { shape: 'hook' } }, { length: 60, leg: 20, chest: 26, tail: 20, mane: { style: 'crest' } },
    { length: 150, chest: 62, leg: 66, mass: 200, mane: { style: 'ruff' }, pattern: { type: 'stripes', full: true } }, { length: 90, chest: 40, leg: 90, pattern: { type: 'spots' } }];
  for (const foot of ['paw', 'hoof']) for (const b0 of bodies) {
    const body = Object.assign({ foot, hunter: true, bound: true, gallop: foot === 'hoof' ? 'transverse' : 'rotary', canterAt: 7 }, b0);
    const pup = Q.make({ name: 'x', voice: 'roar', flag: true, body }), B = pup.body;
    for (const st of Object.keys(pup.states)) for (const since of [0, 0.3, 0.9, 2.5]) {
      const ctx = pup.states[st].travel ? Object.assign(steady(5 * B.leg, st), { args: {} }) : { x: 0, y: 0, facing: 1, args: {}, place: () => [300, -50] };
      const p = pup.pose(st, since, since, ctx), svg = pup.render(p);
      assert.ok(!/NaN|undefined|Infinity/.test(svg), `${foot} ${JSON.stringify(b0)} ${st} at ${since}`);
      for (let i = 0; i < 4; i++) {
        const J = Q.legJoints(B, p, i), ls = i < 2 ? B.fl : B.hl;
        assert.ok(Math.abs(Math.hypot(J.knee[0] - J.root[0], J.knee[1] - J.root[1]) - ls[0]) < 1e-6, 'bone length');
      }
    }
    const p = pup.pose('stand', 1, 1, {});
    for (let i = 0; i < 4; i++) {
      const J = Q.legJoints(B, p, i), ls = i < 2 ? B.fl : B.hl, a = p.f[i][2] * Math.PI / 180;
      const gap = Math.hypot(J.mid[0] - (p.f[i][0] + Math.cos(a) * ls[2]), J.mid[1] - (p.f[i][1] - Math.sin(a) * ls[2]));
      assert.ok(gap < 0.5, `${foot} ${JSON.stringify(b0)} leg ${NAMES[i]} short by ${gap.toFixed(1)}`);
    }
  }
});

const chaseFilm = close => `film "x" 6s\nstage width=5000 ground=560 scale=68\npuppet Doe = classic-deer at 900\npuppet Tig = classic-tiger at 300\n` +
  `0 Doe: graze()\n1 Doe: flee(from=Tig, speed=800, for=3)\n1.2 Tig: chase(Doe, for=3, close=${close})\n`;
test('chase and flee: deterministic, flee runs away, chase never passes, close sets the gap', () => {
  const run = close => { const P = CharScript.parse(chaseFilm(close)); assert.deepStrictEqual(CharScript.validate(P, lib).filter(d => d.severity === 'error'), []); return CharStage.compile(P, lib); };
  const a = run(-150), b = run(-150), times = [0.5, 1.4, 2.2, 3.1, 4.0, 5.5];
  const fwd = times.map(t => a.frame(t));
  for (const i of [5, 2, 0, 4, 1, 3]) assert.strictEqual(b.frame(times[i]), fwd[i], 'seek order at ' + times[i]);
  const pos = (f, n, t) => f.puppets.find(U => U.name === n).pos(t).x;
  assert.ok(pos(a, 'Doe', 4) > pos(a, 'Doe', 1) + 1500, 'flee goes away from the tiger');
  for (let t = 0; t <= 6; t += 0.1) assert.ok(pos(a, 'Tig', t) < pos(a, 'Doe', t), 'tiger passes the deer at ' + t.toFixed(1));
  const slow = run(-300), fast = run(100);
  const gap = f => pos(f, 'Doe', 4.2) - pos(f, 'Tig', 4.2);
  assert.ok(gap(fast) < gap(a) && gap(a) < gap(slow), `gaps ${gap(fast)} ${gap(a)} ${gap(slow)}`);
  // flee from the other side runs the other way
  const P = CharScript.parse('film "x" 4s\nstage width=3000 ground=560 scale=68\npuppet Doe = classic-deer at 1500\npuppet Tig = classic-tiger at 2000\n0 Doe: flee(Tig, for=2)\n');
  CharScript.validate(P, lib);
  const f = CharStage.compile(P, lib);
  assert.ok(pos(f, 'Doe', 3) < 1000);
});

test('look and the voice keep the posture: a sitting dog barks sitting and stays seated', () => {
  const head = 'film "x" 8s\nactor Kai = skin classic-tess at 900\npuppet Rex = classic-dog at 300\n';
  const f = CharStage.compile(CharScript.parse(head + '0 Rex: sit()\n2 Rex: look(at=Kai)\n+0.5 Rex: bark(times=2)\n'), lib);
  const s = CharStage.compile(CharScript.parse(head + '0 Rex: sit()\n'), lib);
  assert.ok(f.frame(3.0) !== s.frame(3.0), 'look changes the head');
  const dog = lib.puppets.dog, changes = [{ t: -1e9, state: 'stand' }, { t: 0, state: 'sit', args: {} }, { t: 2, state: 'look', args: { at: 'up' } }, { t: 2.5, state: 'bark', args: { times: 2 } }, { t: 3.6, state: 'stand', auto: true }];
  const ctx = c => ({ x: 0, y: 0, facing: 1, args: c.args || {}, change: c, changes, place: () => [300, -50] });
  const sat = dog.pose('sit', 3, 3, ctx(changes[1])), up = dog.pose('stand', 3, 3, {});
  for (const [k, t] of [[2, 2.3], [3, 2.8], [4, 5]]) {
    const p = dog.pose(changes[k].state, t - changes[k].t, t, ctx(changes[k]));
    assert.ok(Math.abs(p.hy - sat.hy) < 0.3 * Math.abs(up.hy - sat.hy), `${changes[k].state} stood the dog up`);
  }
});
