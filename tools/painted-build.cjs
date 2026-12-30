// Builds dist/char-painted.js from src-painted/ : the painted people, an add-on to dist/char.js.
// Usage: node tools/painted-build.cjs
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'src-painted');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const people = () => fs.readdirSync(path.join(DIR, 'people')).filter(f => f.endsWith('.json')).sort().map(f => { let o; try { o = JSON.parse(read(path.join(DIR, 'people', f))); } catch (e) { throw Error(f + ' is not valid JSON: ' + e.message); } if (o.name !== f.slice(0, -5)) throw Error(f + ': "name" must be "' + f.slice(0, -5) + '"'); return o; });
const actions = () => fs.readdirSync(path.join(ROOT, 'actions')).filter(f => f.endsWith('.js')).sort().map(f => ';' + read(path.join(ROOT, 'actions', f)).split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n').trim()).join('\n');
function bundle() {
  const src = fs.readdirSync(DIR).filter(f => f.endsWith('.js')).sort().map(f => `// ---- src-painted/${f} ----\n${read(path.join(DIR, f)).trim()}\n`).join('\n');
  return '/*! CharAI painted people | https://github.com/riponcm/CharAI\n * Copyright 2026 riponcm and the CharAI contributors | code: Apache License 2.0, people: CC BY 4.0\n * Apps that include this file must keep this notice. */\n' +
    '/* An add-on: load char.js first. Built by tools/painted-build.cjs from src-painted/. */\n(function (root) {\n' +
    "if (!root.CharStage && typeof require === 'function') require('./char.js');\nif (!root.CharStage) throw Error('char-painted.js needs char.js: load char.js first');\nconst CharStage = root.CharStage, CharPerform = root.CharPerform;\n" +
    "// the extra actions (actions/*.js), kept to ourselves: a film page that uses CharActions is left as it was\nconst HAD = root.CharActions; root.CharActions = {};\n" + actions() + '\nconst ACTS = root.CharActions; if (HAD) root.CharActions = HAD; else delete root.CharActions;\n' + src +
    '\nfor (const w of [\n' + people().map(o => JSON.stringify(o)).join(',\n') + '\n]) add_(w);\n' +
    "const API = { film, check, add: add_, people: () => clone(PEOPLE), METRE };\nroot.CharPainted = API; if (typeof module === 'object' && module.exports) module.exports = API;\n})(typeof globalThis !== 'undefined' ? globalThis : self);\n";
}
function build() { const t = bundle(); fs.writeFileSync(path.join(ROOT, 'dist', 'char-painted.js'), t); return t.length; }
module.exports = { build, bundle, people };
if (require.main === module) console.log('wrote dist/char-painted.js (' + build() + ' bytes), ' + people().length + ' people');
