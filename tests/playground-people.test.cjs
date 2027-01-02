// node --test tests/playground-people.test.cjs : every button the playground has for a person writes a line the engine accepts.
const { repo } = require('../tools/paths.cjs');
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');

const html = fs.readFileSync(repo('playground', 'classic.html'), 'utf8').replace(/\r\n/g, '\n');
const evalBlock = (a, b, name) => { const i = html.indexOf(a), j = html.indexOf(b); assert.ok(i >= 0 && j > i, 'markers ' + a); return new Function(html.slice(i, j + b.length) + '\nreturn ' + name + ';')(); };
const CHARS = evalBlock('/* playground:data:begin', '/* playground:data:end */', 'CHARS');
const PERSON = evalBlock('/* playground:people:begin */', '/* playground:people:end */', 'PERSON_ACTS');

// Fill a button's call the way the page does and compile the film; every button must give a script without errors.
let engine = null;
const compile = text => { const e = engine || (engine = loadEngine(null)); return e.CharStage.compile(e.CharScript.parse(text), e.lib); };
const errorsOf = film => film.diagnostics.filter(d => d.severity === 'error').map(d => d.line + ': ' + d.message);
const fillIn = (c, other, x) => c.replace(/\{X\}/g, x).replace(/\{O\}/g, other).replace(/\{T\}/g, other).replace(/\{N\}/g, 700).replace(/\{A\}/g, 900).replace(/\{B\}/g, 200);

test('every person button writes a line the engine accepts, for every person', () => {
  const people = CHARS.filter(c => c.group === 'people');
  assert.ok(PERSON.length >= 6);
  const solo = [], pairs = [];   // pair actions make a film slow to compile (about half a second each), so they get one small film each
  for (const g of PERSON) for (const it of g.items) (it[2] === 'oa' || it[2] === 'op' ? pairs : solo).push(it);
  for (const c of people) {
    const head = ['film "t" 900s', 'stage width=1280 ground=600 scale=60', `actor Me = skin ${c.id} at 300`, `actor Pal = skin ${c.classic ? 'classic-vera' : 'vera'} at 900 facing left`];
    const lines = [];
    for (const it of solo.filter(i => !(c.classic && i[2] === 'v'))) [].concat(it[1]).forEach(call => lines.push(`+0.3 Me: ${fillIn(call, 'Pal', 640)}`));
    lines.push('+0.3 Me: say("Hello there", for=1.5, style=whisper)', '+0.3 Me: say("It\'s a # test", for=1.5, style=excited)');
    assert.deepStrictEqual(errorsOf(compile(head.concat(lines).join('\n') + '\n')), [], c.id);
  }
  for (const it of pairs) for (const [me, palDecl] of [['kai', 'actor Pal = skin vera at 900 facing left'], ['baker', 'puppet Pal = dog at 900 facing left scale=1.4'],
    ['classic-kai', 'actor Pal = skin classic-vera at 900 facing left'], ['classic-baker', 'puppet Pal = classic-dog at 900 facing left scale=1.4']]) {
    const isActor = /^actor/.test(palDecl);
    if (it[2] === 'oa' && !isActor || it[2] === 'op' && isActor) continue;
    const head = ['film "t" 900s', 'stage width=1280 ground=600 scale=60', `actor Me = skin ${me} at 300`, palDecl, 'prop loaf', 'prop ball'];
    const lines = [].concat(it[1]).map(call => `+0.3 Me: ${fillIn(call, 'Pal', 640)}`);
    assert.deepStrictEqual(errorsOf(compile(head.concat(lines).join('\n') + '\n')), [], me + ': ' + it[0]);
  }
});
