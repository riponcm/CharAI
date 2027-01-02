// Reads the parts of README.md that the website repeats, so the two never disagree:
// the FAQ, the "What it saves" table, the install lines, the feature cards.
const { repo } = require('../paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const { root, SITE, GH, esc } = require('./shell.cjs');
const md = fs.readFileSync(repo('README.md'), 'utf8').replace(/\r\n/g, '\n').replace(/^(#+ )<img[^>]*> /gm, '$1');   // the headings have a small picture in front
// guide pages by their Markdown source, so links to docs/X.md go to the web page when there is one
const guideOf = f => { try { return require('./guide.cjs').pageOf(f); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; return null; } };
const link = (l, base = '') => { if (l.startsWith(SITE)) return (base + l.slice(SITE.length)) || './'; if (/^https?:|^#/.test(l)) return l; const [f, h] = l.split('#'), g = guideOf(f); return g ? base + g + (h ? '#' + h : '') : /\.md$|^LICENSE|^NOTICE|\/$/.test(f) && !/^(playground|gallery|watch|guide)\//.test(f) ? `${GH}/blob/main/${l}` : base + l; };
const inline = (s, base) => esc(s).replace(/&quot;/g, '"').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, l) => `<a href="${link(l, base)}">${t}</a>`);
const plain = s => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '');
const section = t => { const i = md.indexOf(`\n## ${t}\n`); if (i < 0) throw Error('README.md has no section "' + t + '"'); const j = md.indexOf('\n## ', i + 4); return md.slice(i + t.length + 5, j < 0 ? undefined : j).trim(); };
exports.faq = [...section('FAQ').matchAll(/\*\*(.+?)\*\*\n([\s\S]*?)(?=\n\n\*\*|$)/g)].map(m => ({ q: m[1], a: m[2].trim() }));
exports.saves = section('What it saves').split('\n').filter(l => l.startsWith('|')).filter((_, i) => i !== 1).map(l => l.split('|').slice(1, -1).map(c => c.trim()));
const steps = section('Get started in three steps');
exports.install = steps.match(/```\n([\s\S]*?)```/)[1].replace(/^ {3}/gm, '').trim();
exports.ask = steps.match(/3\. Ask: "(.*)"/)[1];
exports.features = [...md.matchAll(/docs\/img\/(feature-[\w-]+)-light\.webp" alt="([^"]+)"/g)].map(m => ({ name: m[1], alt: m[2] }));
Object.assign(exports, { inline, plain, link, section });
