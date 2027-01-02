// Every link and picture in the readme and the guides leads somewhere: files, headings, and addresses on charai.dev.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process'), { ROOT, repo } = require('../tools/paths.cjs');
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '*.md'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(f => f && fs.existsSync(path.join(ROOT, f)));
const text = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n'), slug = h => h.replace(/<[^>]*>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim().toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').trim().replace(/ /g, '-'), marks = new Map();
const anchors = f => { if (!marks.has(f)) { const s = text(f); marks.set(f, new Set([...[...s.matchAll(/^#+ (.*)$/gm)].map(m => slug(m[1])), ...[...s.matchAll(/(?:id|name)="([^"]+)"/g)].map(m => m[1])])); } return marks.get(f); };
test('links in the guides lead to files, headings and pages that exist', { skip: !files.length && 'not a git folder' }, () => {
  const bad = []; let n = 0;
  for (const f of files) for (const m of text(f).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '').matchAll(/\]\(([^)\s]+)\)|(?:href|src|srcset)="([^"\s]+)/g)) {
    const u = m[1] || m[2], own = /^https:\/\/charai\.dev\/([^#?]*)/.exec(u); if (!own && /^(https?|mailto|data):/.test(u)) continue; n++;
    if (own) { if (!fs.existsSync(repo(own[1].replace(/(^|\/)$/, '$1index.html')))) bad.push(`${f}: ${u}`); continue; }
    const [p, h] = u.split('#'), t = p ? path.posix.normalize(path.posix.join(path.posix.dirname(f), p)) : f;
    if (!fs.existsSync(path.join(ROOT, t))) bad.push(`${f}: ${u}`); else if (h && /\.md$/.test(t) && !anchors(t).has(h)) bad.push(`${f}: ${u} (no such heading)`);
  }
  assert.ok(n > 1000, String(n)); assert.deepStrictEqual(bad, []);
});
test('every complete script in SKILL.md and the guides has no mistake', () => {
  const C = require('../dist/char-all.js'), E = require('../tools/check.cjs').loadEngine(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'char-'))); C.others({ global: globalThis, ...E.lib, CharStage: E.CharStage, CharScript: E.CharScript, painted: require('../dist/char-painted.js') });
  for (const f of ['SKILL.md', 'README.md', 'docs/SCRIPT.md', 'docs/CARTOON.md', 'docs/DRAW-SCENERY.md', 'docs/FILM-CRAFT.md']) for (const m of text(f).matchAll(/```\w*\n(film "[\s\S]*?)```/g)) if (/= cartoon |who\s*=/.test(m[1])) assert.deepStrictEqual(C.film(m[1]).problems, [], f + ': ' + m[1].slice(0, 60));
});
test('no private file is in the repository: AI tool settings, project memory, secrets', () => {
  const all = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n'); assert.deepStrictEqual(all.filter(f => /(^|\/)(\.(claude|projectmem|cursor|codex|vscode|idea)\/|\.env|CLAUDE(\.local)?\.md$|ROADMAP\.md$|RELEASE-CHECKLIST\.md$|SEO-NOTES\.md$)/.test(f)), []);
});
