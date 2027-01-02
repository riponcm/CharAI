// node --test tests/actions.test.cjs : every action file (actions/) on every drawn cast body, plus moods.
const { repo, filesIn } = require('../tools/paths.cjs');
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(repo('stories/films', 'cast'));
// the re-test bodies live in another film: register them too
for (const f of filesIn('stories/films', 'retest', 'skins')) vm.runInThisContext('(function (module, exports, require) {' + fs.readFileSync(repo('stories/films', 'retest', 'skins', f), 'utf8') + '\n})').call(globalThis);
const CharRig = globalThis.CharRig;
const BODIES = ['classic-tot', 'classic-gramps', 'classic-baker', 'classic-vera', 'classic-titan', 'classic-skye', 'classic-captain', 'classic-duchess'];
const ACTS = Object.keys(globalThis.CharActions || {}).filter(n => !globalThis.CharActions[n].pair).sort();   // pairs: tests/pairs.test.cjs
const film = (body, lines) => {
  const P = CharScript.parse(`film "t" 30s\nstage width=5000 ground=600 scale=60\nactor A = skin ${body} at 800\n${lines}\n`);
  return { P, F: CharStage.compile(P, lib) };
};

test('the action library is there and every body exists', () => {
  for (const a of ['bow', 'shrug', 'clap', 'pickup', 'stomp', 'slump', 'lookaround', 'stumble']) assert.ok(ACTS.includes(a), 'missing action ' + a);
  for (const b of BODIES) assert.ok(lib.skins[b], 'missing body ' + b);
});

for (const act of ACTS) {
  test(`${act}: on every body: clean values, planted feet stay, hand targets reached, hands out of the head`, () => {
    const def = globalThis.CharActions[act];
    for (const body of BODIES) {
      const { P, F } = film(body, `0.4 A: ${act}()`);
      assert.deepStrictEqual(P.diagnostics.filter(d => d.severity === 'error').map(d => d.message), [], `${act} on ${body}`);
      const A = F.actors[0], ch = CharRig.skinCharacter(A.skin), pr = ch.proportions, end = P.statements.find(s => s.kind === 'actor').end;
      const reach = pr.upperArm + pr.foreArm, W = ch.body ? ch.body.b.headWidth : 0.9;
      const headAim = !!def.contact || (def.keys || []).some(k => [k.handNear, k.handFar].some(h => h && /top|forehead|eye|mouth|chin|ear|backhead/.test(JSON.stringify(h))));
      const planted = def.channel !== 'arms' && (def.planted === undefined ? !def.travel && !def.air && !def.step : def.planted === 'both');
      let first = null;
      for (let t = 0.4; t <= end + 0.4; t += 1 / 30) {
        const s = A.perf.sample(t);
        assert.ok(!/NaN|null/.test(JSON.stringify([s.x, s.y, s.pose.root, s.pose.arms, s.pose.legs])), `${act} on ${body}: bad value at ${t.toFixed(2)}`);
        const sol = CharRig.solve(ch, s.pose), J = sol.joints;
        if (planted && t > 0.6 && t < end - 0.05) {
          const feet = ['near', 'far'].map(sd => { const fp = CharRig.footPoints(ch, s.pose.legs[sd].foot, s.pose.legs[sd].footAngle); return [s.x + s.facing * s.scale * fp.toe[0], s.x + s.facing * s.scale * fp.heel[0]]; });
          if (!first) first = feet;
          for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) assert.ok(Math.abs(feet[i][j] - first[i][j]) < 2.5, `${act} on ${body}: planted foot moved ${Math.abs(feet[i][j] - first[i][j]).toFixed(1)}px at ${t.toFixed(2)}`);
        }
        if (!headAim) {
          const a = sol.angles.head, hc = [J.headBase[0] - 0.02 * Math.cos(a) - 0.52 * Math.sin(a), J.headBase[1] - 0.02 * Math.sin(a) + 0.52 * Math.cos(a)];
          for (const sd of ['near', 'far']) assert.ok(Math.hypot(J['wrist.' + sd][0] - hc[0], J['wrist.' + sd][1] - hc[1]) > 0.4 * Math.max(0.8, W), `${act} on ${body}: ${sd} hand in the head at ${t.toFixed(2)}`);
        }
      }
      // hand targets: the wrist comes within reach-scaled distance of each reachable target near its key
      const ev = A.events.find(e => e.action === act), t0 = ev ? ev.t : 0.4;
      for (const g of A.perf.actionTargets(act)) {
        const s0 = A.perf.sample(t0 + g.t), sh = CharRig.solve(ch, s0.pose).joints['shoulder.' + g.side];
        if (Math.hypot(g.target[0] - sh[0], g.target[1] - sh[1]) > 0.95 * reach) continue;   // out of reach on this body
        let best = Infinity;
        for (let dt = -0.3; dt <= 0.35; dt += 0.025) {
          const w = CharRig.solve(ch, A.perf.sample(t0 + g.t + dt).pose).joints['wrist.' + g.side], tg = A.perf.landmarkAt(t0 + g.t + dt, g.side, g.at) || g.target;
          best = Math.min(best, Math.hypot(w[0] - tg[0], w[1] - tg[1]));
        }
        assert.ok(best < Math.max(0.15, 0.15 * reach), `${act} on ${body}: ${g.side} hand ${best.toFixed(2)} from ${JSON.stringify(g.at)}`);
      }
    }
  });
}

test('actions: the same frame for any seek order', () => {
  const { F } = film('classic-baker', '0.2 A: mood(angry)\n0.4 A: stomp()\n+0.1 A: clap()\n+0.1 A: pickup()');
  const A = F.actors[0], times = [3.1, 0.5, 2.2, 4.4, 1.3];
  const first = times.map(t => JSON.stringify(A.sample(t)));
  for (let i = 0; i < 40; i++) A.sample((i * 1.37) % 5);
  assert.deepStrictEqual(times.map(t => JSON.stringify(A.sample(t))), first);
});

test('moods change the walk: sad is slower and bent, angry and proud differ, on every body', () => {
  for (const body of ['classic-tot', 'classic-baker', 'classic-vera']) {
    const get = m => {
      const { F } = film(body, `0 A: mood(${m})\n0.8 A: walk(to=1600)`), A = F.actors[0], ch = CharRig.skinCharacter(A.skin);
      let lean = 0, n = 0;
      for (let t = 1.5; t < 3.5; t += 0.1) { const p = A.sample(t).pose; lean += p.spineLean + (p.torsoBend || 0) * 0.5; n++; }
      return { lean: lean / n, x: A.sample(3.5).x };
    };
    const neu = get('neutral'), sad = get('sad'), angry = get('angry'), proud = get('proud');
    assert.ok(sad.lean > neu.lean + 0.1 && sad.x < neu.x, `${body}: sad walks bent and slower`);
    assert.ok(proud.lean < neu.lean - 0.05, `${body}: proud leans back`);
    assert.ok(angry.lean > neu.lean + 0.05 && angry.x > sad.x, `${body}: angry leans in and walks faster than sad`);
  }
});

test('chained actions: the actor is drawn and sane at every moment of a hand-over', () => {
  for (const body of ['classic-baker', 'classic-vera', 'classic-tot']) {
    const { P, F } = film(body, '0.4 A: liedown()\n+0.1 A: getup()\n+0.1 A: jumpjoy()\n+0.1 A: sit()\n+0.1 A: cry()\n+0.1 A: standup()\n+0.1 A: thumbsup()');
    assert.deepStrictEqual(P.diagnostics.filter(d => d.severity === 'error').map(d => d.message), []);
    const A = F.actors[0], ch = CharRig.skinCharacter(A.skin), end = Math.max(...P.statements.map(s => s.end || 0));
    for (let t = 0.3; t < end + 0.5; t += 1 / 20) {
      const s = A.sample(t), svg = F.frame(t);
      assert.ok(!/NaN|Infinity|undefined/.test(svg) && (svg.match(/<path/g) || []).length > 20, `${body}: nothing drawn at ${t.toFixed(2)}`);
      assert.ok(s.pose.root[1] > 0.3 * ch.proportions.radius.hip, `${body}: pelvis in the ground at ${t.toFixed(2)}`);
    }
  }
});

test('an action started while sitting keeps the sit and plays its upper body', () => {
  const { F } = film('classic-tot', '0.4 A: sit()\n+0.1 A: cry()');
  const A = F.actors[0], ch = CharRig.skinCharacter(A.skin), L = ch.proportions.thigh + ch.proportions.shin;
  const sat = A.sample(2.0).pose.root[1];
  for (let t = 2.2; t < 4; t += 0.1) assert.ok(A.sample(t).pose.root[1] < sat + 0.15 * L, `stays seated at ${t.toFixed(1)}`);
});

// the dances (docs/other-styles/ACTIONS.md: tempo, vary)
const dance = (act, name, body) => {
  const P = CharScript.parse(`film "t" 30s\nstage width=5000 ground=600 scale=60\nactor ${name} = skin ${body} at 800\n0.4 ${name}: ${act}\n`);
  return { P, A: CharStage.compile(P, lib).actors[0] };
};
const poseAt = (A, t) => JSON.stringify(A.perf.sample(t).pose);
const DANCES = ['dance', 'disco', 'twist', 'armsup'];

test('dances last what for= says, on a toddler and a big man alike (one tempo)', () => {
  const tempo = b => CharStage.compile(CharScript.parse(`film "t" 9s\nactor A = skin ${b} at 500\n`), lib).actors[0].perf.timeScale;
  assert.notStrictEqual(tempo('classic-tot'), tempo('classic-titan'), 'these two bodies have different tempos of their own');
  for (const act of DANCES) {
    let last = null;
    for (const secs of [4, 8, 12]) {
      const ends = ['classic-tot', 'classic-titan'].map(b => dance(`${act}(for=${secs})`, 'A', b).P.statements.find(s => s.kind === 'actor').end - 0.4);
      assert.strictEqual(ends[0].toFixed(3), ends[1].toFixed(3), `${act}: one length on both bodies`);
      assert.ok(ends[0] >= secs && ends[0] < secs + 2, `${act}(for=${secs}) lasts ${ends[0].toFixed(2)}`);   // the way back to standing comes after
      if (last !== null) assert.ok(Math.abs(ends[0] - last - 4) < 1e-6, `${act}: 4 more seconds of for= are 4 more seconds of dancing`);
      last = ends[0];
    }
  }
});

test('dancers are not clones: two actors differ, the same actor twice is identical', () => {
  for (const act of DANCES) {
    const frames = name => { const { A } = dance(`${act}(for=8)`, name, 'classic-vera'); return [2.2, 3.1, 4.6, 6.3].map(t => poseAt(A, t)); };
    assert.deepStrictEqual(frames('Kai'), frames('Kai'), `${act}: the same every time`);
    assert.notDeepStrictEqual(frames('Kai'), frames('Mia'), `${act}: two actors differ`);
  }
});

// how fast a hand moves against its shoulder, in arm lengths per 1/60 s
const handSpeed = (body, lines, from, to) => {
  const { F } = film(body, lines), X = F.actors[0], ch = CharRig.skinCharacter(X.skin), L = ch.proportions.upperArm + ch.proportions.foreArm;
  let last = null, top = 0;
  for (let i = Math.round(from * 60); i <= to * 60; i++) {
    const J = CharRig.solve(ch, X.perf.sample(i / 60).pose).joints;
    const now = ['near', 'far'].map(s => [J['wrist.' + s][0] - J['shoulder.' + s][0], J['wrist.' + s][1] - J['shoulder.' + s][1]]);
    if (last) now.forEach((p, j) => { top = Math.max(top, Math.hypot(p[0] - last[j][0], p[1] - last[j][1]) / L); });
    last = now;
  }
  return top;
};
test('falling, jumping for joy and getting up have no snap, from the frame before they start', () => {
  for (const body of ['mia', 'knight', 'toddler', 'gran']) {
    for (const [name, lines, from, to] of [['fallsit', '1 A: fallsit()', 0.6, 3], ['jumpjoy', '1 A: jumpjoy()', 0.6, 4], ['getup', '0.4 A: liedown()\n4 A: getup()', 3.9, 8]]) {
      const v = handSpeed(body, lines, from, to);
      assert.ok(v < 0.18, `${body} ${name}: a hand moves ${(100 * v).toFixed(0)}% of the arm in one frame`);
    }
  }
});
test('a walking stick stays on the ground in every dance, and the other hand still dances', () => {
  for (const act of DANCES) {
    const { A } = dance(`${act}(for=4)`, 'A', 'gran'), ch = CharRig.skinCharacter(A.skin);
    const rest = A.perf.sample(0.2).pose.arms.far.shoulder;
    let near = [9, -9];
    for (let t = 0.4; t < 4.4; t += 1 / 20) {
      const p = A.perf.sample(t).pose;
      assert.ok(Math.abs(p.arms.far.shoulder - rest) < 0.45, `${act}: the hand on the stick leaves it at ${t.toFixed(2)}`);
      near = [Math.min(near[0], p.arms.near.shoulder), Math.max(near[1], p.arms.near.shoulder)];
    }
    assert.ok(near[1] - near[0] > 0.5, `${act}: the free hand dances`);
    assert.ok(ch.human.wear.cane, 'she has a stick');
  }
});
