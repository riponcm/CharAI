// node --test tests/scenes.test.cjs : every scene is valid and short and has its clip, and the generated lists are current.
const { repo, filesIn } = require('../tools/paths.cjs');
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');

const dir = repo('scenes');
const slugs = fs.readdirSync(dir).filter(f => f.endsWith('.char')).map(f => f.slice(0, -5)).sort();
const read = p => fs.readFileSync(repo(p), 'utf8').replace(/\r\n/g, '\n');

test('every scene compiles without errors and lasts 5 s or less', () => {
  const eng = loadEngine(dir);   // with the action files in stories/scenes/actions
  assert.deepStrictEqual(eng.errors, []);
  assert.ok(slugs.length >= 206, String(slugs.length));
  const bad = [];
  for (const s of slugs) {
    const P = eng.CharScript.parse(read(`stories/scenes/${s}.char`));
    const film = eng.CharStage.compile(P, eng.lib);
    for (const d of P.diagnostics.concat(film.diagnostics)) if (d.severity === 'error') bad.push(`${s} line ${d.line}: ${d.message}`);
    if (!(film.duration > 0 && film.duration <= 5)) bad.push(`${s} lasts ${film.duration} s`);
  }
  assert.deepStrictEqual(bad, []);
});

test('every scene has its clip and preview, and every clip has its scene', () => {
  for (const s of slugs) for (const ext of ['mp4', 'webp']) {
    const f = repo('media', 'scenes', s + '.' + ext);
    assert.ok(fs.existsSync(f) && fs.statSync(f).size > 0, `missing media/scenes/${s}.${ext}`);
  }
  for (const f of filesIn('media', 'scenes').filter(f => /\.(mp4|webp)$/.test(f)))
    assert.ok(slugs.includes(f.replace(/\.\w+$/, '')), `media/scenes/${f} has no scene`);
});

test('stories/scenes/index.json, docs/other-styles/SCENES.md and gallery/scenes.html are current (run: npm run scenes)', () => {
  const gen = require('../tools/scenes.cjs');
  const made = gen.build();
  for (const [k, file] of Object.entries(gen.OUT)) assert.ok(read(file) === made[k], file + ' is out of date: run npm run scenes');
  const list = JSON.parse(made.json);
  assert.deepStrictEqual(list.map(r => r.slug).sort(), slugs);
  for (const r of list) assert.strictEqual(r.script, read(`stories/scenes/${r.slug}.char`), r.slug);
  assert.ok(JSON.parse(read('package.json')).scripts.scenes);
});
