// Regenerates the scene library from the scripts in stories/scenes/*.char:
//   stories/scenes/index.json     one record per scene: slug, title, seconds, group, characters, script (and its own action files)
//   docs/other-styles/SCENES.md        the list for GitHub
//   gallery/scenes.html   the page (previews, search, filters, two copy buttons, every script embedded)
// Usage: node tools/scenes.cjs        (also: npm run scenes)
// Run it after adding or editing a scene. Every scene needs its clip media/scenes/<name>.mp4 and its preview
// media/scenes/<name>.webp; a missing one, or a clip without a scene, stops the run.
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const shell = require('./site/shell.cjs');
const at = p => repo(p);
const read = p => fs.readFileSync(at(p), 'utf8').replace(/\r\n/g, '\n');
// keep a file's line endings (the working tree may be CRLF)
const write = (p, s) => { const f = at(p); const crlf = fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('\r\n'); fs.writeFileSync(f, crlf ? s.replace(/\r?\n/g, '\r\n') : s); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const embed = s => s.replace(/<\/script/gi, '<\\/script');
const cap = s => s[0].toUpperCase() + s.slice(1);

const OUT = { json: 'stories/scenes/index.json', md: 'docs/other-styles/SCENES.md', html: 'gallery/scenes.html' };
// Groups with several characters or props, by file name prefix. Every other scene is grouped under its character.
const SHARED = [
  { id: 'together', title: 'Together', kind: 'together', prefix: /^pair-/ },
  { id: 'moments', title: 'Carrying, stumbling, listening', kind: 'together', prefix: /^(carry|stumble|listen)-/ },
  { id: 'wild', title: 'Animals together', kind: 'animals', prefix: /^wild-/ },
];

// new-look characters only: the classic-<name> files are not part of this library
const names = dir => fs.readdirSync(at(dir)).filter(f => f.endsWith('.js') && !f.startsWith('classic-')).map(f => f.slice(0, -3)).sort();

function collect() {
  const { loadEngine } = require('./check.cjs');
  const eng = loadEngine(at('scenes'));
  if (eng.errors.length) throw Error('library failed to load: ' + JSON.stringify(eng.errors));
  const people = names('skins'), animals = names('extras/puppets');
  const ownActions = fs.existsSync(at('stories/scenes/actions')) ? names('stories/scenes/actions') : [];
  const groups = SHARED.map(g => ({ ...g, list: [] }))
    .concat(people.map(n => ({ id: n, title: cap(n), kind: 'people', list: [] })), animals.map(n => ({ id: n, title: cap(n), kind: 'animals', list: [] })));
  const slugs = fs.readdirSync(at('scenes')).filter(f => f.endsWith('.char')).map(f => f.slice(0, -5)).sort();

  const problems = [];
  const has = f => fs.existsSync(at(f)) && fs.statSync(at(f)).size > 0;
  for (const s of slugs) for (const ext of ['mp4', 'webp']) if (!has(`media/scenes/${s}.${ext}`)) problems.push(`missing or empty media/scenes/${s}.${ext}`);
  for (const f of fs.existsSync(at('media/scenes')) ? fs.readdirSync(at('media/scenes')).sort() : []) {
    const m = /^(.*)\.(mp4|webp)$/.exec(f);
    if (m && !slugs.includes(m[1])) problems.push(`media/scenes/${f} has no stories/scenes/${m[1]}.char`);
  }

  for (const slug of slugs) {
    const script = read(`stories/scenes/${slug}.char`);
    const P = eng.CharScript.parse(script);
    // compile, as tools/check.cjs does: only then are walk and run times real (the parser's own are estimates)
    const film = eng.CharStage.compile(P, eng.lib);
    const errors = film.diagnostics.filter(d => d.severity === 'error');
    if (errors.length) { problems.push(`stories/scenes/${slug}.char line ${errors[0].line}: ${errors[0].message}`); continue; }
    const uniq = a => [...new Set(a)];
    const skins = uniq(P.actors.map(a => a.skin)), puppets = uniq(P.puppets.map(p => p.kind));
    const called = P.statements.filter(st => st.calls).flatMap(st => st.calls.map(c => c.name));
    const group = groups.find(g => g.prefix && g.prefix.test(slug)) || groups.find(g => !g.prefix && g.id === slug.split('-')[0]);
    if (!group) { problems.push(`stories/scenes/${slug}.char: the name starts with no known character or group`); continue; }
    const title = P.film.title;
    if (!title) problems.push(`stories/scenes/${slug}.char: no film "title"`);
    group.list.push({ slug, title: title || slug, seconds: film.duration, group: group.title, characters: skins.concat(puppets), skins, puppets,
      props: uniq(P.props.map(p => p.kind)), actions: ownActions.filter(a => called.includes(a)), script });
  }
  if (problems.length) throw Error(`${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
  // the page's menu offers only the characters that are in a scene
  const starring = new Set(groups.flatMap(g => g.list.flatMap(s => s.characters))), inMenu = n => starring.has(n);
  return { groups: groups.filter(g => g.list.length), people: people.filter(inMenu), animals: animals.filter(inMenu) };
}

const INTRO = 'Each scene is one small text file of 5 seconds or less, with the clip it makes.';

function markdown(groups, total) {
  const head = `<!-- Generated by \`node tools/scenes.cjs\` (npm run scenes). Do not edit by hand. -->
# Scenes

${total} scenes. ${INTRO} The same list with search, filters and copy buttons is in [\`gallery/scenes.html\`](../../website/gallery/scenes.html).

## How to use a scene

1. **Copy the script.** Open the \`.char\` file behind the title and save it as \`stories/films/my-scene/film.char\`.
2. **Change it.** Another character, place, words or timing.
3. **Check.** \`node tools/check.cjs stories/films/my-scene\` must print \`OK\`.
4. **Render.** \`node tools/render.cjs stories/films/my-scene my-scene.mp4 --fps=30 --bg=warm\` (needs Chrome or Edge, and ffmpeg).

A scene that lists an action file of its own also needs that file: copy it from \`stories/scenes/actions/\` to \`stories/films/my-scene/actions/\`.

## Groups

${groups.map(g => `[${g.title}](#${g.title.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')}) (${g.list.length})`).join(' · ')}
`;
  const cell = s => String(s).replace(/\|/g, '\\|');
  const row = r => `| <a href="../../website/media/scenes/${r.slug}.mp4"><img src="../../website/media/scenes/${r.slug}.webp" width="160" alt="${esc(cell(r.title))}"></a> | [${cell(r.title)}](../../stories/scenes/${r.slug}.char)${r.actions.map(a => `<br>Action file: [\`${a}.js\`](../../stories/scenes/actions/${a}.js)`).join('')} | ${r.characters.join(', ')} | ${r.seconds} |`;
  return shell.sitePics(head + groups.map(g => `\n## ${g.title}\n\n| Preview | Scene | Characters | Seconds |\n| --- | --- | --- | ---: |\n${g.list.map(row).join('\n')}\n`).join(''), OUT.md);
}

const STILL = 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';

function card(r, g) {
  return `<article class="card" id="s-${r.slug}" data-slug="${r.slug}" data-kind="${g.kind}" data-chars="${r.characters.join(' ')}" data-seconds="${r.seconds}" data-props="${r.props.join(' ')}" data-actions="${r.actions.join(' ')}">
<button type="button" class="play" aria-label="Play the clip: ${esc(r.title)}"><picture><source media="(prefers-reduced-motion: reduce)" srcset="${STILL}"><img src="../media/scenes/${r.slug}.webp" width="256" height="144" loading="lazy" decoding="async" alt="${esc(r.title)}"></picture><span class="tag" aria-hidden="true">Play</span></button>
<div class="cap">
<h3>${esc(r.title)}</h3>
<p class="meta">${r.characters.join(', ')} · ${r.seconds} s${r.actions.length ? ' · uses its own action file' : ''}</p>
<div class="btns"><button type="button" class="copy" data-what="script" aria-label="Copy script: ${esc(r.title)}">Copy script</button><button type="button" class="copy main" data-what="prompt" aria-label="Copy prompt for my agent: ${esc(r.title)}">Copy prompt for my agent</button></div>
<script type="text/plain" class="src">${embed(r.script)}</script>
</div>
</article>`;
}

// The page's own styles; colours, header and footer come from the shared shell (tools/site/shell.cjs, site/site.css).
const CSS = `
.s-main .s-lead code { font-size:.85em; background:var(--raised); padding:0 4px; border-radius:4px; }
.run { color:var(--second); font-size:.95rem; margin:0; }
.run a { margin-left:14px; }
.bar { background:var(--page); border-bottom:1px solid var(--line); padding:12px 0; }
@media (min-width:760px) and (min-height:600px) { .bar { position:sticky; top:var(--top); z-index:10; } .card, .s-main h2[id] { scroll-margin-top:76px; } }
.wrap { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
.wrap input, .wrap select, .wrap button { font:400 .95rem var(--sans); color:var(--ink); min-height:40px; padding:6px 12px; border-radius:10px; border:1px solid var(--edge); background:var(--card); }
.wrap input { flex:1 1 200px; max-width:320px; min-width:0; }
.wrap button { cursor:pointer; background:transparent; }
.wrap button:hover, .wrap select:hover, .wrap input:hover { border-color:var(--ink); }
.wrap .chip[aria-pressed="true"], .wrap select.on { background:var(--ink); border-color:var(--ink); color:var(--page); }
#count { margin-left:auto; color:var(--second); font-size:.9rem; }
.s-main h2 { font-size:1.35rem; margin:36px 0 14px; }
.s-main h2 span { color:var(--second); font-size:.95rem; font-weight:400; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr)); gap:16px; }
.card { background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; display:flex; flex-direction:column; min-width:0; }
.play, .card video { display:block; width:100%; aspect-ratio:16/9; border:0; border-radius:0; padding:0; background:var(--raised); }
.play { position:relative; cursor:pointer; font:inherit; color:var(--ink); }
.play:focus-visible, .card video:focus-visible { outline-offset:-3px; }
.play picture img, .play video { display:block; width:100%; height:100%; object-fit:cover; }
.play video { position:absolute; inset:0; pointer-events:none; }
.tag { position:absolute; right:8px; bottom:8px; z-index:1; font-size:.75rem; line-height:1; padding:5px 8px; border-radius:8px; background:var(--card); color:var(--ink); border:1px solid var(--line); }
.cap { padding:10px 12px 12px; display:flex; flex-direction:column; flex:1; }
.s-main .cap h3 { font-size:1rem; font-weight:600; margin:0; }
.meta { color:var(--second); font-size:.85rem; margin:2px 0 10px; }
.btns { display:flex; gap:6px; flex-wrap:wrap; margin-top:auto; }
.btns button { flex:1 1 auto; font:500 .84rem var(--sans); padding:5px 8px; min-height:36px; border-radius:10px; border:1px solid var(--edge); background:transparent; color:var(--ink); cursor:pointer; }
.btns button:hover { border-color:var(--ink); }
.btns button.main { background:var(--raised); }
.btns button.done { border-color:var(--accent); box-shadow:inset 0 -3px 0 var(--accent); }
#none { color:var(--second); padding:32px 0; }
.note { padding-top:32px; color:var(--second); font-size:.92rem; }
.vh { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
`;

// Search data: the page as a collection, with the first 50 groups by name.
function ldOf(groups, name, description) {
  return [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name, description, url: shell.url(OUT.html), isPartOf: { '@id': shell.SITE + '#site' },
    mainEntity: { '@type': 'ItemList', itemListElement: groups.slice(0, 50).map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: shell.url(OUT.html) + (g.prefix ? '#g-' : '#') + g.id })) } }];
}

function page(groups, people, animals, total) {
  const actions = [...new Set(groups.flatMap(g => g.list.flatMap(r => r.actions)))].sort();
  const options = (label, list) => `<optgroup label="${label}">${list.map(n => `<option value="${n}">${cap(n)}</option>`).join('')}</optgroup>`;
  const title = `CharAI scenes: ${total} short films to copy and change`;
  const desc = `${total} CharAI scenes, each a small text script of 5 seconds or less with its clip. Copy the script, or a ready prompt for your AI agent.`;
  const body = `<div class="s-main"><div class="s-top">
  <h1>Scenes</h1>
  <p class="s-lead">${total} scenes. ${INTRO} Copy the script, or a prompt for your AI agent, then change the character, place, words or timing.</p>
  <p class="run">To run one, save the script as <code>stories/films/my-scene/film.char</code> and run <code>node tools/check.cjs stories/films/my-scene</code>.<a href="classic.html">Classic (v1) films</a></p>
</div></div>
<div class="bar"><div class="s-main wrap">
  <label class="vh" for="q">Search scenes</label><input id="q" type="search" placeholder="Search: wave, hug, trip, kai" autocomplete="off">
  <button type="button" class="chip" data-f="" aria-pressed="true">All</button>
  <button type="button" class="chip" data-f="together" aria-pressed="false">Together</button>
  <button type="button" class="chip" data-f="people" aria-pressed="false">People</button>
  <button type="button" class="chip" data-f="animals" aria-pressed="false">Animals</button>
  <label class="vh" for="who">Character</label><select id="who"><option value="">Any character</option>${options('People', people)}${options('Animals', animals)}</select>
  <span id="count" role="status">${total} scenes</span>
</div></div>
<div class="s-main">
<p id="none" hidden>No scene matches. Try another word or choose All.</p>
${groups.map(g => `<section aria-labelledby="g-${g.id}"><h2 id="g-${g.id}">${g.title} <span>${g.list.length}</span></h2>\n<div class="grid">\n${g.list.map(r => card(r, g)).join('\n')}\n</div></section>`).join('\n')}
<p class="note">The scripts are in <code>stories/scenes/</code>; the same list for GitHub is <a href="https://github.com/riponcm/CharAI/blob/main/docs/other-styles/SCENES.md">docs/other-styles/SCENES.md</a>. The scripts are Apache 2.0, and the characters in them CC BY 4.0. Credit is optional for YouTube and every other creator; companies and apps use the <a href="../guide/your-own-page.html#credit-charai-in-your-video">credit line</a>.</p>
</div>
${actions.map(a => `<script type="text/plain" class="action" data-name="${a}">${embed(read(`stories/scenes/actions/${a}.js`))}</script>`).join('\n')}`;
  const script = `
(function(){
var cards=[].slice.call(document.querySelectorAll('.card')), sections=[].slice.call(document.querySelectorAll('section'));
var q=document.getElementById('q'), who=document.getElementById('who'), count=document.getElementById('count'), none=document.getElementById('none');
var chips=[].slice.call(document.querySelectorAll('.chip'));
var KINDS={together:1,people:1,animals:1};
var chars={}; [].forEach.call(who.options,function(o){ if(o.value) chars[o.value]=1; });
var index=cards.map(function(c){
  return (c.querySelector('h3').textContent+' '+c.dataset.slug+' '+c.dataset.chars+' '+c.closest('section').querySelector('h2').firstChild.textContent+' '+c.querySelector('script.src').textContent).toLowerCase();
});
function current(){
  var h=location.hash.slice(1).toLowerCase();
  return KINDS[h]||chars.hasOwnProperty(h)?h:'';
}
function apply(){
  var f=current(), words=q.value.toLowerCase().split(/\\s+/).filter(Boolean), n=0;
  cards.forEach(function(c,i){
    var ok=(!f||(KINDS[f]?c.dataset.kind===f:(' '+c.dataset.chars+' ').indexOf(' '+f+' ')>=0))&&words.every(function(w){ return index[i].indexOf(w)>=0; });
    c.hidden=!ok; if(ok) n++; else stop(c);
  });
  sections.forEach(function(s){
    var shown=s.querySelectorAll('.card:not([hidden])').length;
    s.hidden=!shown; s.querySelector('h2 span').textContent=shown;
  });
  chips.forEach(function(b){ b.setAttribute('aria-pressed',String(b.dataset.f===f)); });
  who.value=chars.hasOwnProperty(f)?f:''; who.classList.toggle('on',who.value!=='');
  count.textContent=n+(n===1?' scene':' scenes'); none.hidden=n>0;
}
function choose(f){
  if(f) location.hash=f;
  else if(location.hash){ history.pushState(null,'',location.pathname+location.search); apply(); }
}
chips.forEach(function(b){ b.addEventListener('click',function(){ choose(b.dataset.f); }); });
who.addEventListener('change',function(){ choose(who.value); });
q.addEventListener('input',apply);
window.addEventListener('hashchange',apply);
window.addEventListener('popstate',apply);

// ---------- clips ----------
function clip(c){ return '../media/scenes/'+c.dataset.slug+'.mp4'; }
function stop(c){ var v=c.querySelector(':scope > video'); if(v) v.pause(); }
function play(c,button){
  var v=document.createElement('video');
  v.controls=true; v.loop=true; v.muted=true; v.playsInline=true; v.tabIndex=0;
  v.setAttribute('aria-label',c.querySelector('h3').textContent);
  v.src=clip(c);
  c.replaceChild(v,button); v.focus();
  var p=v.play(); if(p&&p.catch) p.catch(function(){});
}
// with reduced motion the moving preview is never loaded: show a still frame of the MP4
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
if(still&&still.matches&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){
    if(!e.isIntersecting) return;
    io.unobserve(e.target);
    var b=e.target.querySelector('.play'); if(!b) return;
    var v=document.createElement('video');
    v.muted=true; v.playsInline=true; v.preload='metadata'; v.tabIndex=-1; v.setAttribute('aria-hidden','true');
    v.src=clip(e.target)+'#t=1';
    b.insertBefore(v,b.querySelector('.tag'));
  }); },{ rootMargin:'200px' });
  cards.forEach(function(c){ io.observe(c); });
}

// ---------- copy ----------
function source(el){ return el.textContent.replace(/<\\\\\\/script/gi,'</script'); }
function build(c,what){
  var d=c.dataset, script=source(c.querySelector('script.src'));
  if(what==='script') return script;
  var title=c.querySelector('h3').textContent;
  var files=[].map.call(script.match(/^(actor|puppet)\\s.*$/gm)||[],function(line){
    var m=/^actor\\s+\\S+\\s*=\\s*skin\\s+([\\w-]+)/.exec(line); if(m) return 'characters/modern/'+m[1]+'.js';
    m=/^puppet\\s+\\S+\\s*=\\s*([\\w-]+)/.exec(line); return m?'characters/animals/'+m[1]+'.js':'';
  }).filter(function(f,i,a){ return f&&a.indexOf(f)===i; });
  var props=d.props?d.props.split(' ').map(function(p){ return 'stories/props/'+p+'.js'; }):[];
  var actions=d.actions?d.actions.split(' '):[];
  var out='CharAI scene: '+title+' (stories/scenes/'+d.slug+'.char, '+d.seconds+' s)\\n'+
    'What it shows: '+title+'.\\n'+
    'Character files it uses: '+files.join(', ')+'\\n'+
    (props.length?'Prop files it uses: '+props.join(', ')+'\\n':'')+
    '\\nScript (save it as stories/films/my-'+d.slug+'/film.char):\\n\\n'+script+'\\n';
  actions.forEach(function(a){
    out+='This scene also uses an action file of its own, stories/scenes/actions/'+a+'.js. Save it as stories/films/my-'+d.slug+'/actions/'+a+'.js. Its content:\\n\\n'+
      source(document.querySelector('script.action[data-name="'+a+'"]'))+'\\n';
  });
  return out+'What I want changed: [describe it here]\\n\\n'+
    'Read SKILL.md in the CharAI repository (https://github.com/riponcm/CharAI). Then change the character, place, words or timing, then run node tools/check.cjs <file> and fix every error before you say it is done. Here <file> is stories/films/my-'+d.slug+'.\\n';
}
function copyText(t,cb){
  function fallback(){
    var ok=false, back=document.activeElement, ta=document.createElement('textarea');
    ta.value=t; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{ ok=document.execCommand('copy'); }catch(e){ ok=false; }
    document.body.removeChild(ta); if(back&&back.focus) back.focus(); cb(ok);
  }
  try {
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(function(){cb(true);},fallback); }
    else fallback();
  } catch(e){ try{ fallback(); }catch(e2){ cb(false); } }
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('button'); if(!b) return;
  var c=b.closest('.card'); if(!c) return;
  if(b.classList.contains('play')){ play(c,b); return; }
  var label=b.dataset.label||(b.dataset.label=b.textContent);
  copyText(build(c,b.dataset.what),function(ok){
    b.textContent=ok?'Copied':'Could not copy';
    b.classList.toggle('done',ok);
    if(!ok) count.textContent='Could not copy. The script is in stories/scenes/'+c.dataset.slug+'.char';
    clearTimeout(b._t); b._t=setTimeout(function(){ b.textContent=label; b.classList.remove('done'); },2000);
  });
});
apply();
// a filtered link opens at the top of its results
if(current()) window.scrollTo(0,0);
})();
`;
  const html = shell.page({ file: OUT.html, active: 'scenes', title, desc, body, css: CSS, script, bare: true, ld: ldOf(groups, title, desc) });
  return html.replace('<!doctype html>\n', () => "<!doctype html>\n<!-- Generated by `node tools/scenes.cjs` (npm run scenes). Do not edit by hand: change stories/scenes/*.char, or this page's template in the tool. -->\n");
}

// The three generated files as text, without writing them (the test compares them with what is on disk).
function build() {
  const { groups, people, animals } = collect();
  const records = groups.flatMap(g => g.list);
  const json = JSON.stringify(records.map(({ slug, title, seconds, group, characters, actions, script }) =>
    ({ slug, title, seconds, group, characters, ...(actions.length ? { actions } : {}), script })), null, 1) + '\n';
  return { records, groups, json, md: markdown(groups, records.length), html: page(groups, people, animals, records.length) };
}

module.exports = { build, OUT, SHARED };

if (require.main === module) {
  try {
    const r = build();
    for (const k of Object.keys(OUT)) write(OUT[k], r[k]);
    console.log(`wrote ${Object.values(OUT).join(', ')} (${r.records.length} scenes in ${r.groups.length} groups)`);
  } catch (e) { console.error('scenes failed: ' + e.message); process.exit(1); }
}
