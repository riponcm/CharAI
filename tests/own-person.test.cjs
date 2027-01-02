// A person of your own: characters/lena.js is the file to copy, and a mistake is named in plain words.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const C = require('../dist/char-all.js'), R = C.kit.RIG, root = path.join(__dirname, '..');
const copy = () => { const P = {}; new Function('RIG', fs.readFileSync(path.join(root, 'characters/lena.js'), 'utf8'))({ PEOPLE: P }); return P.lena; };
test('every person of the library passes the check', () => assert.deepStrictEqual(Object.keys(R.PEOPLE).flatMap(n => C.check(n, R.PEOPLE[n])), []));
test('the example to copy has no mistake, as a file and on a page, and can act', () => {
  assert.match(execFileSync(process.execPath, ['tools/cartoon.cjs', 'check', 'characters/lena.js'], { cwd: root, encoding: 'utf8' }), /lena\.js: ok/);
  C.add('lenatest', copy()); const F = C.film('film "x"\nactor A { who = cartoon lenatest colors { top = red } }\nscene "a" {\n 0 A: walk(to=300, emotion=happy)\n then A: wave()\n}'); assert.deepStrictEqual(F.problems, []); assert.ok(F.duration > 2);
});
test('a wrong word, size or colour is named, with the nearest right word', () => {
  const L = copy(); L.build.heds = 6; L.build.H = 3000; L.hair.style = 'bunn'; L.top.c = '#12'; L.extras = [{ kind: 'aprin' }]; L.sheos = {};
  const m = C.check('lena', L).join('\n'); for (const w of ['did you mean "shoes"']) assert.ok(m.toLowerCase().includes(w), m); delete L.sheos;
  const n = C.check('lena', L).join('\n').toLowerCase(); for (const w of ['did you mean "heads"', 'from 500 to 1300', 'did you mean "bun"', 'not a colour', 'did you mean "apron"']) assert.ok(n.includes(w), w + '\n' + n);
  assert.throws(() => C.add('nila', copy()), /already/); assert.throws(() => C.add('Lena', copy()), /small letters/);
});
