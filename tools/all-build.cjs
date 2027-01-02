// Builds dist/char-all.js : every style in one file (Cartoon, Modern, Classic, Painted, animals), so one script can use them all together.
// node tools/all-build.cjs   (run tools/build.cjs, tools/painted-build.cjs and tools/cartoon-build.cjs before it)
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..'), { sources } = require('./build.cjs');
const dir = d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js')).sort().map(f => path.join(ROOT, d, f));
const files = () => [...sources(), ...dir('skins'), ...dir('extras/puppets'), ...dir('actions'), path.join(ROOT, 'dist/char-painted.js'), path.join(ROOT, 'dist/char-cartoon.js')].map(f => path.resolve(ROOT, f));
const bundle = () => '// CharAI, every style in one file. Engine: Apache 2.0. Ready-made characters: CC BY 4.0. Built by tools/all-build.cjs; do not edit.\n' + files().map(f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trimEnd()).join('\n;\n') + '\n';
module.exports = { files, bundle };
if (require.main === module) { const t = bundle(); fs.writeFileSync(path.join(ROOT, 'dist/char-all.js'), t); console.log(`wrote dist/char-all.js (${t.length} bytes)`); }
