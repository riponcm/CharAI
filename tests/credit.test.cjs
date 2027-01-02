const { repo, filesIn } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { ROOT, build } = require('../tools/check.cjs'), { MARK, LINE, needed, message } = require('../tools/credit.cjs');
const read = f => fs.readFileSync(repo(f), 'utf8');

test('every library character starts with the credit comment; the blank bases do not', () => {
  for (const dir of ['skins', 'extras/puppets']) for (const f of filesIn(dir).filter(f => f.endsWith('.js')))
    assert.strictEqual(read(`${dir}/${f}`).startsWith(MARK), !/mannequin/.test(f), `${dir}/${f}`);
});

test('a film with a library character needs the credit line; one with your own does not', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'charai-credit-'));
  try {
    const film = (name, line) => { fs.writeFileSync(path.join(tmp, name + '.char'), `film "t" 2s\nstage width=1280 ground=600\n${line}\n`); return build(path.join(tmp, name + '.char')).out; };
    assert.ok(needed(film('person', 'actor A = skin kai at 400')));
    assert.ok(message(film('animal', 'puppet B = dog at 400')).includes(LINE));
    assert.strictEqual(message(film('own', 'actor C = skin mannequin at 400')), '');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('the notice, readme, skill, guide and playground give the same credit line', () => {
  for (const f of ['NOTICE', 'README.md', 'SKILL.md', 'docs/HOSTS.md', 'playground/index.html']) assert.ok(read(f).includes(LINE), f);
  assert.match(read('LICENSE-CHARACTERS'), /^Attribution 4\.0 International/);
});
