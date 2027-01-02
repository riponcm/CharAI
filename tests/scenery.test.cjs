// Own backgrounds: scenery name { }, the shared files in scenery/ and objects/, and what the guides say about them.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { repo } = require('../tools/paths.cjs'), { bundle, load } = require('../tools/cartoon-build.cjs');
const C = load(bundle()), film = (s, place = 'here day') => C.film(`${s}\nplace ${place}\nactor Juno { who = cartoon juno, x = 0 }\nscene "A" { 0 Juno: wave() }`), one = s => film(`scenery here {\n${s}\n}`).problems;
const ROOT = path.resolve(__dirname, '..'), files = d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.char'));

test('scenery: every word works, far layers first, people before the front layer', () => {
  const F = film(`design hut { box(-100, -200, 200, 200, fill=main) }\nscenery here {\n sky(#8CC8EA, #D9EEF0, #FFF4D6)\n sky(purple, orange, at=evening)\n layer(0.1)\n cloud(0, -900, 400, 100, times=3, gap=700, mix=0.5)\n layer(0.3)\n mountains(-300, 500, fill=white, second=grey)\n layer(0.6)\n hills(-260, 150, fill=green, trees=darkgreen)\n use(hut, 300, -250, size=0.5, main=red, flip=yes)\n layer(1)\n water(-240)\n ground(-100, fill=tan, edge=cream, bumps=4, spots=1)\n tree(-900)\n pine(900, -20, size=0.8)\n bush(500)\n rock(300, -10, 200, 100)\n grass(-80, 300, many=20)\n flowers(-80, 300, many=10)\n box(0, -900, 50, 800, fill=red, times=2, gap=300)\n text("CAFE", 0, -950, size=80, fill=white)\n path("M0 0 L50 -50 L100 0 Z", spin=0.2)\n light(0, -900, 400)\n snow(1)\n rain(0.5)\n leaves(1)\n layer(front)\n grass(450, 560)\n}`);
  assert.deepStrictEqual(F.problems, []); const P = C.kit.PLACES[F.place], L = P && Object.getOwnPropertyDescriptor(C.kit.PLACES, F.place); assert.ok(P, 'the scenery is a place'); assert.strictEqual(L.enumerable, false, 'it is not in the list of places for everybody'); assert.strictEqual(P.lamps.length, 1);
});
test('scenery: a mistake is named with its line and the right word', () => {
  for (const [s, re] of [['grond(-100)', /line 2: a scenery has no "grond".*ground/], ['layer(2)', /layer\(\) needs a number/], ['layer(1)\nlayer(0.3)', /line 3: write the layers from far to near/], ['layer(front)\nlayer(1)', /comes last/], ['use(lammp, 0)', /no design "lammp".*lamp/], ['use(taxi, 0)', /write it as a thing/], ['ground(-100, fil=red)', /does not know fil=.*fill/], ['ground(-100, fill=reed)', /no colour "reed"/], ['sky(red)', /two or three colours/], ['tree()', /needs its numbers, for example tree/], ['box(0, 0, 10)', /box\(x, y, width, height\)/], ['', /is empty/]]) assert.match(one(s).join('\n'), re, s);
  assert.match(film('scenery here {\n ground(-100)\n}', 'hear day').problems.join(), /hear.*here/); assert.match(film('scenery beach { ground(-100) }', 'beach day').problems.join(), /a place called beach already/); assert.match(film('scenery here {\n ground(-100)\n').problems.join(), /never closed/);
});
test('scenery: two films with the same name for different places do not mix', () => {
  const a = film('scenery here { ground(-100) }').place, b = film('scenery here { ground(-300) }').place; assert.notStrictEqual(a, b); assert.strictEqual(film('scenery here { ground(-100) }').place, a);
});
test('objects/ and scenery/: every file is accepted, has a credit line, and works in every script by its name', () => {
  assert.ok(files('scenery').length && files('objects').length);
  for (const d of ['scenery', 'objects']) for (const f of files(d)) { const t = fs.readFileSync(path.join(ROOT, d, f), 'utf8'), n = f.slice(0, -5); assert.match(t, /CC BY 4\.0/, f); assert.match(t, new RegExp(`^${d === 'scenery' ? 'scenery' : 'design'} ${n} \\{`, 'm'), `${d}/${f} must hold ${n}`);
    assert.deepStrictEqual(d === 'scenery' ? film('', n + ' night').problems : C.film(`thing X = ${n} at 300\nscene "A" { 0 X: move(to=500) }`).problems, [], f); assert.ok((d === 'scenery' ? C.places() : C.stuff()).includes(n), n); }
  assert.deepStrictEqual(C.film('design lamp { circle(0, -50, 50, fill=red) }\nthing X = lamp at 0\nscene "A" { 0 X: move(to=5) }').problems, [], 'a script may draw its own lamp');
});
test('a design of your own lies in the hand, and times() says when every line begins and ends', () => {
  const s = (line, more = '') => C.film(`place beach day\ndesign jar { box(-60, -150, 120, 150, fill=sky) }\nactor Pia { who = cartoon pia, x = -250 }\nactor Gus { who = cartoon gus, x = 250, facing = left }\nscene "A" {\n 0 Pia: ${line}\n${more}}`);
  const F = s('hold(item=jar)', ' 1 Pia: walk(to=-100)\n then Gus: holdup(item=jar)\n with 0.5 Pia: nod()\n with 0.5 Pia: emotion(happy)\n'); assert.deepStrictEqual(F.problems, []);
  const T = F.times(); assert.deepStrictEqual(T.map(c => c.who), ['Pia', 'Pia', 'Gus', 'Pia', 'Pia']); assert.match(T[0].what, /^hold\(item=jar/); assert.ok(T.every(c => c.end >= c.t && c.end <= F.duration + 1e-6)); assert.ok(Math.abs(T[2].t - T[1].end) < .02, 'then waits for the walk'); assert.ok(Math.abs(T[4].t - T[2].t - 1) < .02, 'with counts from the line before it');
  assert.match(s('give(item=jar, to=Gus)').problems.join(), /give\(\) cannot take jar.*hold\(item=jar\)/); assert.match(s('drink(item=jar)').problems.join(), /drink\(\) cannot take jar/); assert.match(s('hold(item=jarr)').problems.join(), /jarr/);
});
test('the choice of a style: the command of the skill and the people of every style are there', () => {
  const run = (...a) => require('node:child_process').execFileSync(process.execPath, [path.join(ROOT, 'tools/cartoon.cjs'), ...a], { encoding: 'utf8' }), skill = fs.readFileSync(path.join(ROOT, 'SKILL.md'), 'utf8');
  assert.match(skill, /stories\/four-styles\.char/); assert.match(run('check', path.join(ROOT, 'stories/four-styles.char')), /: ok/);
  for (const [style, n] of [['modern', 204], ['painted', 16], ['classic', 20], ['animals', 46]]) assert.strictEqual(run('list', style).split(': ')[1].trim().split(', ').length, n, style);
});
