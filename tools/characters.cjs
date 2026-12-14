// Regenerates everything that lists the character library, from the files themselves:
//   gallery/characters.html   the page (cards, copy buttons, every character's file embedded)
//   docs/CHARACTERS.md        the tables between its <!-- characters:... --> markers
//   README.md                 the picture grid between its <!-- characters:grid --> markers
// Usage: node tools/characters.cjs        (also: npm run characters)
// Run it after adding or editing a skin in skins/ or a puppet in extras/puppets/, and after adding its
// picture docs/img/characters/<name>.png (people: node tools/cast.cjs skins/<name>.js out.png; animals:
// a contact sheet of a short film, node tools/sheet.cjs; both scaled to 960 px wide with ffmpeg).
// To add a character: add a line to PEOPLE or ANIMALS below (name, one-line description) and run this.
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
// keep a file's line endings (the working tree may be CRLF)
const write = (p, s) => { const f = path.join(ROOT, p); const crlf = fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('\r\n'); fs.writeFileSync(f, crlf ? s.replace(/\r?\n/g, '\r\n') : s); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- the roster ----------
// People: name, one line. They are skins in skins/. `drawn` = a skin with its own rig (extends tess), not the mannequin.
const PEOPLE = [
  ['mannequin', 'The plain base body: a grey-blue adult in a plain suit. Every number-only person is this body with other numbers.'],
  ['tess', 'A small girl (3 heads tall) with chestnut pigtails, a yellow tunic, a red scarf and red trainers; thin ink outline.'],
  ['kai', 'A ten-year-old boy (3 heads) with messy dark hair, a red knitted scarf, a blue tunic and a wooden sword on his back.'],
  ['ren', 'A small girl (3 heads) with black hair in a high bunch, a blue pinafore and a yellow scarf: tess recoloured.'],
  ['tot', 'A toddler (2.3 heads) with a wisp of blond hair and a yellow romper.'],
  ['toddler', 'A toddler (2.3 heads) with short fair hair in an ochre top: numbers only.'],
  ['teen', 'A teenager (6.2 heads) with short dark hair in a green tunic: numbers only.'],
  ['nora', 'A woman (7 heads) in a red T-shirt, jeans and boots, with a swinging ponytail.'],
  ['skye', 'A teenage girl with teal hair, a grey hoodie, black jeans, white trainers, a purple backpack and headphones.'],
  ['vera', 'A tall woman with dark skin and her hair in a bun, in a long green dress with a gold hem.'],
  ['tallwoman', 'A tall thin woman (7.6 heads) with auburn hair in a long purple dress: numbers and one garment.'],
  ['athlete', 'A tall, muscular athlete (7.6 heads) with dark skin, a red vest and short shorts: numbers only.'],
  ['titan', 'A basketball player in a red number 7 vest, black shorts, a white headband and white socks.'],
  ['baker', 'A heavy baker with a moustache, a tall white hat, a white tunic, a cream apron and checked trousers; speaks with an open-and-closed mouth.'],
  ['bigman', 'A fat man (5.6 heads) in a blue smock with short brown hair: numbers only.'],
  ['captain', 'An old sea captain with a white beard, a navy coat with gold buttons, a peaked cap and a walking stick.'],
  ['duchess', 'A tall old lady with a grey bun in a long plum dress and a wide lilac hat.'],
  ['gramps', 'A stooped old man, bald with a white fringe, glasses and a brown jacket with a fleece collar.'],
  ['gran', 'An old woman in a lilac dress and a dark beret, with round glasses, earrings and a walking stick.'],
  ['oldman', 'A stooped old man (6.6 heads) with white hair in an olive smock: numbers only.'],
];
const DRAWN = new Set(['tess', 'kai', 'ren']);
// Animals: [name, group, one line, doc, states to leave out of the list (a state the engine lists but the animal does not use)]
const ANIMALS = [
  ['dog', 'four', 'A medium tan dog with a white blaze and socks, folded dark ears and a teal collar.', 'docs/ANIMALS.md', []],
  ['cat', 'four', 'A grey tabby with white socks and bib, green eyes and a long ringed tail.', 'docs/ANIMALS.md', []],
  ['tiger', 'four', 'A heavy striped big cat: burnt-orange coat, white cheek ruff, amber eyes and a black-tipped ringed tail.', 'docs/ANIMALS.md', []],
  ['lion', 'four', 'A male lion with a tawny coat, a big dark-brown mane and a dark tail tuft.', 'docs/ANIMALS.md', []],
  ['deer', 'four', 'A white-tailed buck with a warm brown coat, big leaf ears and four-point antlers; the tail flags white when it bolts.', 'docs/ANIMALS.md', ['bark']],
  ['zebra', 'four', 'A plains zebra: cream coat, black stripes, an upright striped mane and a tufted tail.', 'docs/ANIMALS.md', ['bark']],
  ['camel', 'four', 'A one-humped dromedary with a sand coat, a long arched neck and a shaggy throat; it paces rather than trots.', 'docs/ANIMALS.md', ['bark', 'wag']],
  ['elephant', 'four', 'A savanna elephant with warm grey hide, big rose-lined ears, ivory tusks and a trunk on springs.', 'docs/ANIMALS-MORE.md', []],
  ['bear', 'four', 'A very large dark-brown bear with gentle eyes. It starts lurking in the dark (two glowing eyes): use stand to bring it up.', 'extras/puppets/bear.js', []],
  ['lamb', 'four', 'A small white lamb with a black face and legs and a tiny bell on a red collar (58 px tall).', 'extras/puppets/lamb.js', []],
  ['bird', 'other', 'A small songbird with a blue back and an orange breast; hops, flies and sings.', 'extras/puppets/bird.js', []],
  ['snake', 'other', 'A sand-coloured ground snake with chocolate saddles, a dark cap and a cream belly; no legs.', 'docs/ANIMALS-OTHER.md', []],
  ['frog', 'other', 'A leaf-green pond frog with olive blotches, a dark eye mask, gold eyes and a throat that swells.', 'docs/ANIMALS-OTHER.md', []],
  ['monkey', 'other', 'A chestnut monkey with a dark cap, a cream face mask, long arms and a spring-rooted tail.', 'docs/ANIMALS-MORE.md', []],
  ['eagle', 'other', 'A sea eagle with a dark-brown body and wings, a cream head and tail, a yellow beak and feet; flies and glides.', 'docs/ANIMALS-MORE.md', []],
];
const IMG = 'docs/img/characters/';
const KB = f => (fs.statSync(path.join(ROOT, f)).size / 1024).toFixed(1);
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- facts read from the files ----------
function speaks(file) {   // skincheck warns when a skin draws its own head without mouth swaps
  const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'skincheck.cjs'), file], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) throw Error(file + ' fails skincheck:\n' + r.stdout);
  return !/swaps\.mouth/.test(r.stdout);
}
const eng = require('./check.cjs').loadEngine(null);
if (eng.errors.length) throw Error('library failed to load: ' + JSON.stringify(eng.errors));

const items = [];
for (const [name, desc] of PEOPLE) {
  const file = 'skins/' + name + '.js';
  items.push({ name, group: 'people', desc, file, kb: KB(file), kind: DRAWN.has(name) ? 'drawn' : 'person', talk: speaks(file),
    can: 'Speaking mouths: ' + (speaks(file) ? 'yes' : 'no'), use: `actor ${cap(name)} = skin ${name} at 500`,
    doc: 'docs/CHARACTER.md' });
}
for (const [name, group, desc, doc, skip] of ANIMALS) {
  const file = 'extras/puppets/' + name + '.js', pup = eng.lib.puppets[name];
  if (!pup) throw Error('no puppet ' + name);
  const states = Object.keys(pup.states).filter(s => !skip.includes(s));
  items.push({ name, group, desc, file, kb: KB(file), kind: 'puppet', states, can: states.join(' '),
    use: `puppet ${cap(name)} = ${name} at 300`, doc });
}
for (const it of items) {
  if (!fs.existsSync(path.join(ROOT, IMG + it.name + '.png'))) throw Error('missing picture ' + IMG + it.name + '.png');
  it.src = read(it.file);
}
const GROUPS = [['people', 'People'], ['four', 'Four-legged animals'], ['other', 'Other animals']];
const by = g => items.filter(i => i.group === g);

// ---------- docs/CHARACTERS.md tables ----------
const row = i => `| <a href="../${i.file}"><img src="img/characters/${i.name}.png" width="260" alt="${i.name}"></a> | <a id="${i.name}"></a>**${i.name}** | ${i.desc} | [\`${i.file}\`](../${i.file}) | ${i.kb} | ${i.can} |`;
const table = g => `| Picture | Name | What it is | File | KB | ${g === 'people' ? 'Speaking' : 'States'} |\n| --- | --- | --- | --- | ---: | --- |\n` +
  by(g).map(i => row(i).replace(/Speaking mouths: /, '')).join('\n');
function fill(text, tag, body) {
  const a = `<!-- characters:${tag} -->`, b = `<!-- /characters:${tag} -->`, i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < 0) throw Error('markers for ' + tag + ' not found');
  return text.slice(0, i + a.length) + '\n' + body + '\n' + text.slice(j);
}
let md = read('docs/CHARACTERS.md');
for (const [g] of GROUPS) md = fill(md, g, table(g));
md = fill(md, 'count', `${items.length} characters: ${by('people').length} people, ${by('four').length} four-legged animals, ${by('other').length} other animals.`);
write('docs/CHARACTERS.md', md);

// ---------- README grid ----------
const cells = items.map(i => `<td align="center" width="20%"><a href="${i.file}"><img src="${IMG}${i.name}.png" width="100%" alt="${i.name}"></a><br><a href="docs/CHARACTERS.md#${i.name}">${i.name}</a></td>`);
let grid = '<table>\n';
for (let k = 0; k < cells.length; k += 5) grid += '<tr>' + cells.slice(k, k + 5).join('') + '</tr>\n';
grid += '</table>';
write('README.md', fill(read('README.md'), 'grid', grid));

// ---------- gallery/characters.html ----------
const card = i => `<article class="card" id="${i.name}" data-name="${i.name}" data-file="${i.file}" data-kind="${i.kind}" data-doc="${i.doc}" data-use="${esc(i.use)}" data-can="${esc(i.can)}" data-kb="${i.kb}">
<a class="pic" href="../${IMG}${i.name}.png"><img src="../${IMG}${i.name}.png" width="960" height="540" loading="lazy" alt="${esc(i.name)}: ${i.group === 'people' ? 'six poses' : 'stand, walk and a signature state'}"></a>
<div class="cap">
<h3>${i.name}</h3>
<p>${esc(i.desc)}</p>
<p class="meta"><code>${i.file}</code>, ${i.kb} KB. ${i.group === 'people' ? esc(i.can) + '.' : 'States: ' + esc(i.can) + '.'}</p>
<pre class="use" tabindex="0">${esc(i.use)}</pre>
<div class="btns"><button type="button" class="copy" data-what="use">Copy use line</button><button type="button" class="copy main" data-what="prompt">Copy prompt to customise</button></div>
<script type="text/plain" class="file">${i.src.replace(/<\/script/gi, '<\\/script')}</script>
</div>
</article>`;
const html = `<!doctype html>
<!-- Generated by \`node tools/characters.cjs\` (npm run characters). Do not edit the cards by hand: add or change a character in
     skins/ or extras/puppets/, its picture in docs/img/characters/, and its line in the roster at the top of tools/characters.cjs, then run it.
     Each card embeds the character's whole file; "Copy prompt to customise" builds a prompt for an AI agent from it. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CharAI character library: ${items.length} characters to use by name and customise</title>
<meta name="description" content="${items.length} ready-made CharAI characters (${by('people').length} people and ${by('four').length + by('other').length} animals), free to reuse under Apache 2.0. Copy the one script line that uses one, or a ready prompt for your AI agent to customise it.">
<style>
:root { color-scheme: light dark; --bg:#fbf7f0; --fg:#2a241c; --muted:#6b5f50; --card:#ffffff; --line:#e6dccb; --accent:#a3470f; --on-accent:#ffffff; --sky1:#f4e6d0; --ok:#2f7a3b; }
@media (prefers-color-scheme: dark) { :root { --bg:#17130f; --fg:#f1e8da; --muted:#b5a893; --card:#221c15; --line:#3a3125; --accent:#f0a46a; --on-accent:#17130f; --sky1:#2b2318; --ok:#6fcf7f; } }
* { box-sizing: border-box; }
body { margin:0; background:var(--bg); color:var(--fg); font:16px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
a { color:var(--accent); }
header, main, footer { max-width:1200px; margin:0 auto; padding-left:16px; padding-right:16px; }
header { padding-top:40px; padding-bottom:12px; }
h1 { font-size:clamp(1.8rem,5vw,3rem); margin:0 0 8px; line-height:1.1; }
.lead { max-width:46em; color:var(--muted); font-size:1.05rem; margin:0 0 12px; }
.steps { max-width:46em; margin:0 0 16px; padding-left:1.2em; color:var(--muted); }
h2 { font-size:1.5rem; margin:36px 0 12px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr)); gap:20px; }
.card { background:var(--card); border:1px solid var(--line); border-radius:12px; overflow:hidden; display:flex; flex-direction:column; min-width:0; scroll-margin-top:12px; }
.pic { display:block; background:#808080; }
.pic img { display:block; width:100%; height:auto; aspect-ratio:16/9; }
.cap { padding:12px 16px 16px; display:flex; flex-direction:column; flex:1; min-width:0; }
.cap h3 { margin:0 0 4px; font-size:1.15rem; }
.cap p { margin:0 0 6px; }
.meta { color:var(--muted); font-size:.9rem; }
code { font:.9em ui-monospace, Consolas, monospace; background:var(--bg); padding:0 4px; border-radius:4px; }
.use { font:13px/1.45 ui-monospace, Consolas, monospace; background:var(--bg); border:1px solid var(--line); padding:10px; border-radius:8px; overflow:auto; margin:auto 0 10px; white-space:pre; }
.btns { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
button { font:inherit; font-size:.9rem; padding:6px 12px; border-radius:8px; border:1px solid var(--line); background:var(--bg); color:var(--fg); cursor:pointer; min-height:40px; }
button:hover, button:focus-visible { border-color:var(--accent); }
button.main { background:var(--accent); color:var(--on-accent); border-color:transparent; font-weight:600; }
button.done { background:var(--ok); color:#fff; border-color:transparent; }
.tools { display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
footer { padding-top:32px; padding-bottom:48px; color:var(--muted); font-size:.92rem; }
@media (max-width:480px) { .btns button { flex:1 1 100%; } }
</style></head>
<body>
<header>
  <h1>Character library</h1>
  <p class="lead">${items.length} characters made with CharAI, a 2D character animation engine: ${by('people').length} people and ${by('four').length + by('other').length} animals. They are free to reuse under Apache 2.0, in any film, by name. You can also still draw your own.</p>
  <ol class="steps"><li>Pick a character. The picture is its six poses (people) or stand, walk and one signature state (animals).</li><li>Copy the use line into your <code>film.char</code>, or copy the prompt and give it to your AI agent with what you want changed.</li><li>Run <code>node tools/check.cjs films/&lt;name&gt;</code> and look at the result.</li></ol>
  <div class="tools"><a href="#people">People</a><a href="#four">Four-legged animals</a><a href="#other">Other animals</a><a href="cases.html">Motion library</a><a href="index.html">Gallery</a><a href="https://github.com/riponcm/CharAI/blob/main/docs/CHARACTERS.md">Catalogue on GitHub</a><a href="https://github.com/riponcm/CharAI">CharAI on GitHub</a></div>
</header>
<main>
${GROUPS.map(([g, t]) => `<section aria-labelledby="h-${g}"><h2 id="${g}"><span id="h-${g}">${t}</span> (${by(g).length})</h2>\n<div class="grid">\n${by(g).map(card).join('\n')}\n</div></section>`).join('\n')}
</main>
<footer>
  <p>People are skins in <code>skins/</code>: write <code>actor Name = skin &lt;name&gt; at 500</code> in any film. Animals are puppets in <code>extras/puppets/</code>: <code>puppet Rex = dog at 300</code>. How to customise one, with six tested recipes, and the table of everything each can do: <a href="https://github.com/riponcm/CharAI/blob/main/docs/CHARACTERS.md">docs/CHARACTERS.md</a>. Apache License 2.0; see <a href="https://github.com/riponcm/CharAI/blob/main/LICENSE">LICENSE</a>.</p>
</footer>
<script>
(function(){
var TASK = {
  person: function(n){ return 'read docs/CHARACTER.md, then make a new skin file that has extends: \\'' + n + '\\' and overrides only what I describe: palette to recolour, build numbers to change the body (and motion for how it moves), parts for garments and hair (set a part to null to remove it), chains for hair that swings. Do not edit the original. Save it as films/<film>/skins/<newname>.js, with the file name, name and key the same word. Check it with node tools/skincheck.cjs, look at it with node tools/cast.cjs, and fix every error before you say it is done.'; },
  drawn: function(n){ return 'read docs/CHARACTER.md and docs/RIG.md, then make a new skin file that has extends: \\'' + n + '\\' and overrides only what I describe. This skin draws its own body, so recolour with palette (use the colour names in the file), change the body with proportions, and add or swap garments and hair with parts and chains (set a part to null to remove it). Do not edit the original. Save it as films/<film>/skins/<newname>.js, with the file name, name and key the same word. Check it with node tools/skincheck.cjs, look at it with node tools/cast.cjs, and fix every error before you say it is done.'; },
  puppet: function(n, doc){ return 'read ' + doc + ' (the animal format), then adapt this puppet as I describe. A puppet cannot extend another, so copy the file to films/<film>/puppets/<newname>.js, change the name and the registration key to <newname>, and change only what I describe: palette for colours, body numbers for the shape, pattern or marks for markings. Do not edit the original. Check it with node tools/check.cjs on a film that has the line puppet X = <newname> at 300, look at it with node tools/sheet.cjs, and fix every error before you say it is done.'; }
};
function build(card, what){
  var d = card.dataset, n = d.name;
  if(what === 'use') return d.use + '\\n';
  var src = card.querySelector('script.file').textContent.replace(/<\\\\\\/script/gi, '</script').replace(/\\s+$/, '');
  var kindName = d.kind === 'puppet' ? 'animal puppet' : 'person skin';
  return 'CharAI character: ' + n + ' (' + d.file + ', ' + d.kb + ' KB, ' + kindName + ')\\n\\n' +
    'Use it as it is, in a .char script: ' + d.use + '\\n' +
    (d.kind === 'puppet' ? 'What it can do: ' + d.can + '\\n' : '') + '\\n' +
    'Its complete file, ' + d.file + ':\\n\\n' + src + '\\n\\n' +
    'What I want changed: [describe it here: colours, body, clothes, hair, markings]\\n\\n' +
    'Read SKILL.md in the CharAI repository (https://github.com/riponcm/CharAI), then ' + TASK[d.kind](n, d.doc) + '\\n';
}
function copyText(t, cb){
  function fallback(){
    var ok=false, ta=document.createElement('textarea');
    ta.value=t; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{ ok=document.execCommand('copy'); }catch(e){ ok=false; }
    document.body.removeChild(ta); cb(ok);
  }
  try {
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(function(){cb(true);},fallback); }
    else fallback();
  } catch(e){ try{ fallback(); }catch(e2){ cb(false); } }
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('button.copy'); if(!b) return;
  var card=b.closest('.card'), label=b.dataset.label||(b.dataset.label=b.textContent);
  copyText(build(card,b.dataset.what),function(ok){
    b.textContent=ok?'Copied':'Could not copy: select the text by hand';
    b.classList.toggle('done',ok);
    clearTimeout(b._t); b._t=setTimeout(function(){ b.textContent=label; b.classList.remove('done'); },2000);
  });
});
})();
</script>
</body></html>
`;
write('gallery/characters.html', html);
console.log(`wrote gallery/characters.html, docs/CHARACTERS.md tables and the README grid (${items.length} characters: ${by('people').length} people, ${by('four').length} four-legged, ${by('other').length} other)`);
