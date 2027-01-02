// node --test tests/cases.test.cjs : the motion case library features (docs/other-styles/cases/README.md):
// articulated fingers, gait characters, co-speech styles.
const { repo } = require('../tools/paths.cjs');
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(repo('stories/films', 'cast'));
const CharRig = globalThis.CharRig, CharGait = globalThis.CharGait, CharSpeech = globalThis.CharSpeech;
const film = (body, lines, len) => {
  const P = CharScript.parse(`film "t" ${len || 12}s\nstage width=5000 ground=600 scale=60\nactor A = skin ${body} at 800\n${lines}\n`);
  assert.deepStrictEqual(P.diagnostics.filter(d => d.severity === 'error').map(d => d.message), []);
  const F = CharStage.compile(P, lib);
  return { P, F, A: F.actors[0] };
};
const NAMES = ['relaxed', 'open', 'flat', 'cup', 'curl', 'fist', 'grip', 'point', 'pinch', 'thumb', 'count1', 'count2', 'count3', 'count4', 'count5'];

// ------------------------------------------------------------------ fingers
test('fingers: every named hand pose is 14 finite numbers and draws without NaN', () => {
  for (const n of NAMES) {
    const v = CharRig.HANDPOSES[n];
    assert.ok(Array.isArray(v) && v.length === 14 && v.every(Number.isFinite), n);
    const d = CharRig.fingerHand(v, 0.5).map(e => e.d).join('');
    assert.ok(d.length > 100 && !/NaN|Infinity/.test(d), n + ' draws');
  }
  // counting: one more finger straight per count (index 1, 2 middle, 3 ring, 4 pinky)
  const straight = v => [3, 5, 7, 9].filter(j => v[j] < 0.3).length;
  for (let i = 1; i <= 4; i++) assert.strictEqual(straight(CharRig.HANDPOSES['count' + i]), i, 'count' + i);
  assert.ok(CharRig.HANDPOSES.pinch[12] === 1 && CharRig.HANDPOSES.cup[13] === 1, 'pinch closes the thumb on the index; cup is palm up');
  assert.deepStrictEqual(CharRig.handVec('nonsense'), CharRig.HANDPOSES.relaxed, 'an unknown name is a relaxed hand');
});

test('fingers: a hand change blends over about 0.2 s, and the generated hand draws the fingers', () => {
  const { A } = film('classic-vera', '0 A: idle()\n1.0 A: count(n=3)');
  const idx = t => A.perf.sample(t).pose.fingers.near[3];   // index finger, first joint curl
  const relaxed = CharRig.HANDPOSES.relaxed[3];
  assert.ok(Math.abs(idx(0.5) - relaxed) < 0.12, 'relaxed at rest');
  // find the moment the hand name switches to fist then count1; the curl passes through between values
  const vals = []; for (let t = 1.0; t < 3.0; t += 1 / 30) vals.push(idx(t));
  const mids = vals.filter(v => v > 0.25 && v < 1.3).length;
  assert.ok(mids >= 4, 'the index finger curls and straightens through in-between values, not in one frame (' + mids + ')');
  const s = A.perf.sample(2.6), svg = globalThis.CharPerform.draw(A.skin, s);
  assert.ok(!/NaN/.test(svg));
  // the fingers sample is deterministic regardless of sampling order
  const a = JSON.stringify(A.perf.sample(1.7).pose.fingers);
  A.perf.sample(0.2); A.perf.sample(2.9);
  assert.strictEqual(JSON.stringify(A.perf.sample(1.7).pose.fingers), a);
});

test('fingers: a drawn hand (swaps.hand) keeps its own drawing and falls back for new pose names', () => {
  const drawn = Object.assign({}, lib.skins["classic-vera"], { name: 'drawn', swaps: { hand: { relaxed: { d: 'M0 0L0.11 0.02L0.1 -0.03Z', fill: 'skin' }, point: { d: 'M0 0L0.2 0.01L0.19 -0.01Z', fill: 'skin' } } } });
  const pose = Object.assign({}, globalThis.CharPerform.compile(drawn, [], { ground: 500, x: 300, scale: 60 }).sample(0).pose);
  pose.swaps = { hand: { near: 'count1', far: 'pinch' } };
  pose.fingers = { near: CharRig.HANDPOSES.count1, far: CharRig.HANDPOSES.pinch };
  const svg = CharRig.renderSkin ? CharRig.renderSkin(drawn, pose, {}) : globalThis.CharPerform.draw(drawn, { pose, x: 300, y: 500, facing: 1, scale: 60, swaps: pose.swaps });
  const s = String(svg.svg || svg);
  assert.ok(s.includes('M0 0L0.2 0.01'), 'count1 falls back to the drawn point');
});

test('wrist: the hand trails a fast forearm swing and settles after it', () => {
  const { A } = film('classic-skye', '0 A: idle()\n1.0 A: wave()');
  let maxW = 0;
  for (let t = 1.0; t < 2.4; t += 1 / 30) {
    const s = A.perf.sample(t), w = s.pose.arms.near.wrist;
    assert.ok(Number.isFinite(w));
    maxW = Math.max(maxW, Math.abs(w));
  }
  assert.ok(maxW > 0.1, 'the wrist moves on its own during a wave (' + maxW.toFixed(2) + ')');
});

// ------------------------------------------------------------------ gait
test('gait: new parameters default to the old walk', () => {
  const ch = CharRig.skinCharacter(lib.skins["classic-vera"]);
  const p = Object.assign({}, CharGait.presets.walk);
  const q = Object.assign({}, p, { twist: 1, armLag: 0.04, headStab: 0, dip: 0, clear: 1, drop: 1 });
  for (const ph of [0, 0.13, 0.4, 0.77]) assert.deepStrictEqual(CharGait.pose(q, ph, ch), CharGait.pose(p, ph, ch));
  // dip lowers the pelvis just after heel strike; clear lowers the swinging foot
  const dipped = CharGait.pose(Object.assign({}, p, { dip: 0.05 }), 0.08, ch), plain = CharGait.pose(p, 0.08, ch);
  assert.ok(dipped.root[1] < plain.root[1] - 0.01, 'knee gives after contact');
  const maxLift = par => { let m = 0; for (let i = 0; i < 40; i++) m = Math.max(m, CharGait.pose(par, i / 40, ch).legs.near.foot[1]); return m; };
  assert.ok(maxLift(Object.assign({}, p, { clear: 0.3 })) < maxLift(p), 'a shuffle lifts the feet less');
});

test('gait: walk characters change tempo and stride (trudge slow and short, hurry quick and long)', () => {
  const T = g => { const { F, P } = film('classic-skye', `0 A: walk(to=2000${g ? ', gait=' + g : ''})`, 20); return P.statements.find(s => s.kind === 'actor').end; };
  const plain = T(''), trudge = T('trudge'), hurry = T('hurry'), stroll = T('stroll');
  assert.ok(trudge > plain * 1.4, `trudge is slower (${trudge.toFixed(2)} vs ${plain.toFixed(2)})`);
  assert.ok(hurry < plain * 0.75, `hurry is quicker (${hurry.toFixed(2)} vs ${plain.toFixed(2)})`);
  assert.ok(stroll > plain, 'a stroll is slower than a plain walk');
  // per-call numbers ride on top
  assert.ok(T('') > film('classic-skye', '0 A: walk(to=2000, cadence=1.5, stride=1.2)', 20).P.statements.find(s => s.kind === 'actor').end, 'cadence and stride multipliers');
  const bad = CharScript.parse('film "t" 5s\nactor A = skin classic-skye at 300\n0 A: walk(to=900, gait=skip)\n');
  assert.ok(bad.diagnostics.some(d => /gait=skip is not valid/.test(d.message)), 'unknown gait names are refused');
});

// ------------------------------------------------------------------ speech styles
test('speech: phrases split at commas; beats keep their distance and include emphasis', () => {
  const cs = CharSpeech.cues({ text: 'You see, the water goes in here, and it comes out THERE.' }, 3.6);
  const ph = CharSpeech.phrases(cs);
  assert.ok(ph.length >= 3, 'three phrases (' + ph.length + ')');
  const bt = CharSpeech.beatTimes(cs, 0.55);
  assert.ok(bt.length >= 3 && bt.length < cs.filter(c => c.stress).length, 'fewer beats than stressed syllables');
  for (let i = 1; i < bt.length; i++) assert.ok(bt[i] - bt[i - 1] >= 0.55 - 1e-9);
});

test('speech styles: excited raises both hands, whisper brings a hand to the mouth and quiets it, firm knits the brows', () => {
  const line = 'We won the whole thing, all of it!';
  const at = (style, t) => film('classic-skye', `0 A: idle()\n0.5 A: say("${line}", for=2.4${style ? ', style=' + style : ''})`).A.perf.sample(t);
  const plain = at('', 1.6), exc = at('excited', 1.6), wh = at('whisper', 1.6), firm = at('firm', 1.6), calm = at('calm', 1.6);
  const fore = s => s.pose.arms.near.shoulder + s.pose.arms.near.elbow;
  assert.ok(fore(exc) > fore(plain) + 0.8, 'excited: near forearm up in gesture space');
  assert.ok(exc.pose.arms.far.shoulder + exc.pose.arms.far.elbow > plain.pose.arms.far.shoulder + plain.pose.arms.far.elbow + 0.6, 'excited: both hands');
  assert.ok(fore(calm) > fore(plain) + 0.5 && fore(calm) < fore(exc), 'calm: one hand, lower');
  const sol = s => CharRig.solve(CharRig.skinCharacter(film('classic-skye', '').A.skin), s.pose);
  const j = sol(wh).joints, hd = Math.hypot(j['wrist.near'][0] - j.headBase[0], j['wrist.near'][1] - j.headBase[1]);
  assert.ok(hd < 0.9, 'whisper: the hand is beside the face (' + hd.toFixed(2) + ' heads)');
  assert.ok(wh.pose.spineLean > plain.pose.spineLean + 0.05, 'whisper: leans in');
  let oW = 0, oP = 0; for (let t = 0.6; t < 2.8; t += 0.05) { oW += at('whisper', t).pose.face.open || 0; oP += at('', t).pose.face.open || 0; }
  assert.ok(oW < 0.7 * oP, 'whisper: a smaller mouth');
  assert.ok((firm.pose.face.browA || 0) < (plain.pose.face.browA || 0) - 0.2, 'firm: brows knit');
  // a breath before the line: the chest swells just before it starts
  const ch0 = film('classic-skye', `0 A: idle()\n1.0 A: say("${line}", for=2.4, style=calm)`).A;
  assert.ok(ch0.perf.sample(0.8).pose.torsoStretch > ch0.perf.sample(0.2).pose.torsoStretch + 0.01, 'in-breath before the phrase');
  const bad = CharScript.parse('film "t" 5s\nactor A = skin classic-skye at 300\n0 A: say("hi", style=loud)\n');
  assert.ok(bad.diagnostics.some(d => /style=loud is not valid/.test(d.message)));
});
