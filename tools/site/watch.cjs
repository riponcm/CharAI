// The Films section: watch/index.html and one page per film, from watch/films.json.
// To add a film: put the mp4 in media/<slug>.mp4, add an entry to watch/films.json, run `node tools/site.cjs`.
// A film that is only on YouTube has "youtube": its id, and "size": [w, h]; its poster is put in by hand, and YouTube is asked for nothing before the click.
// A missing poster is made then, from the frame at `posterAt` (needs ffmpeg).
const { PEOPLE, ANIMALS } = require('./cartoon-data.cjs');
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const { root, SITE, GH, esc, page, charHtml, code } = require('./shell.cjs');
const films = () => JSON.parse(fs.readFileSync(path.join(root, 'watch/films.json'), 'utf8'));
const posterFile = f => `site/img/film-${f.slug}.jpg`;
// A tall film (9:16) has two posters: the wide one for cards, cut from the frame at `posterY` (0 top, 1 bottom), and a whole frame for its player.
const tallFile = f => `site/img/film-${f.slug}-tall.jpg`, isTall = f => { if (f.youtube) return false; const [w, h] = videoSize(`media/${f.slug}.mp4`); return h > w; };

// The poster: 1280x720, kept under 90 KB.
function poster(f) {
  const tall = isTall(f);
  still(f, posterFile(f), tall ? `crop=iw:iw*9/16:0:(ih-oh)*${f.posterY ?? 0.5},scale=1280:720:flags=lanczos` : 'scale=1280:720:flags=lanczos');
  if (tall) still(f, tallFile(f), 'scale=720:1280:flags=lanczos');
}
function still(f, file, filter) {
  const out = path.join(root, file);
  for (let q = 3; q <= 20; q++) {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(f.posterAt), '-i', path.join(root, `media/${f.slug}.mp4`), '-frames:v', '1', '-vf', filter, '-q:v', String(q), out], { stdio: 'inherit' });
    if (fs.statSync(out).size < 90000) return;
  }
}
// Picture size, read from the mp4's own track header.
function videoSize(file) {
  const b = fs.readFileSync(path.join(root, file));
  const find = (from, to) => {
    for (let i = from; i + 8 <= to;) {
      let n = b.readUInt32BE(i), h = 8; const type = b.toString('latin1', i + 4, i + 8);
      if (n === 1) { n = Number(b.readBigUInt64BE(i + 8)); h = 16; } else if (!n) n = to - i;
      if (n < h) break;
      if (type === 'moov' || type === 'trak') { const r = find(i + h, i + n); if (r) return r; }
      if (type === 'tkhd') { const w = b.readUInt32BE(i + n - 8) >>> 16, ht = b.readUInt32BE(i + n - 4) >>> 16; if (w && ht) return [w, ht]; }
      i += n;
    }
  };
  const r = find(0, b.length); if (!r) throw new Error('no picture size in ' + file); return r;
}
const length = s => { s = Math.round(s); return s < 60 ? `${s} seconds` : s < 120 ? `1 min ${s - 60} s` : `${Math.floor(s / 60)} min ${s % 60} s`; };
const iso = s => { s = Math.round(s); return 'PT' + (s >= 60 ? Math.floor(s / 60) + 'M' : '') + (s % 60 ? s % 60 + 'S' : ''); };
const day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// cast: "mia" is a library character; { name, id } renames one; { name, toon } is a cartoon character; { name } has no page.
function castLink(c) {
  const id = typeof c === 'string' ? c : c.id, name = typeof c === 'string' ? c.replace('classic-', '').replace(/^./, m => m.toUpperCase()) : c.name;
  if (c.toon) { if (![...PEOPLE, ...ANIMALS].some(p => p[0] === c.toon)) throw new Error(`watch/films.json: no cartoon character "${c.toon}"`); return `<a href="../cartoon/#${c.toon}">${esc(name)}</a>`; }
  if (!id) return esc(name);
  const file = `gallery/${id.startsWith('classic-') ? 'classic-characters' : 'characters'}.html`;
  if (!fs.readFileSync(path.join(root, file), 'utf8').includes(`id="${id}"`)) throw new Error(`watch/films.json: no character "${id}" in ${file}`);
  return `<a href="../${file}#${id}">${esc(name)}</a>`;
}
const img = (f, b, eager) => `<img src="${b}${posterFile(f)}" alt="" width="1280" height="720"${eager ? '' : ' loading="lazy"'}>`;
const card = f => `<li><a class="s-card" href="${f.slug}.html">${img(f, '../')}<div class="t"><h3>${esc(f.title)}</h3><p class="len">${length(f.seconds)}${f.sound ? ', with sound' : ''}</p><p>${esc(f.summary)}</p></div></a></li>`;

const PROMPT = `Use the CharAI skill to make a one-minute film.
Use characters from the library only. Do not draw new ones.
Write about 12 short scenes, one .char file each, with the same stage line.
Put each actor where the last scene left them, facing the same way.
Look at the frames, render each scene with the same --fps and --bg, and join the clips with ffmpeg.
The story: a boy finds a lost kite and looks for its owner.`;

const CSS = `
.len{font-size:.92rem!important;margin:0 0 6px!important}
.feature{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:40px;align-items:center}
.feature .pic{position:relative;display:block}.feature .pic img{display:block;width:100%;height:auto;border-radius:16px;border:1px solid var(--line)}
.play{position:absolute;left:18px;bottom:18px;width:64px;height:64px;border-radius:50%;background:var(--accent);display:grid;place-items:center}
.play svg{width:26px;height:26px;fill:var(--on);margin-left:4px}
.feature p{color:var(--second)}
.small{grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))}
.two{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
.make ol{padding-left:1.4em;max-width:52em}.make li{margin:0 0 18px}.make li p{margin:0 0 8px}
.make pre{white-space:pre-wrap;overflow-wrap:anywhere;padding-right:84px}
.feature.solo{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)}
@media (max-width:900px){.feature,.feature.solo{grid-template-columns:minmax(0,1fr);gap:20px}}`;

// one film alone gets a wide row, two or more get cards
const solo = f => `<div class="feature solo"><a class="pic" href="${f.slug}.html" aria-hidden="true" tabindex="-1">${img(f, '../')}</a><div><h3>${esc(f.title)}</h3><p>${esc(f.summary)}</p><p class="len">${length(f.seconds)}, ${f.sound ? 'with sound' : 'no sound'}</p><div class="s-btns"><a class="s-btn" href="${f.slug}.html">Watch the ${f.slug === 'trailer' ? 'trailer' : 'film'}</a></div></div></div>`;
function indexPage(top, toon, set, v2, v1) {
  const body = `
<div class="s-top"><h1>Films</h1><p class="s-lead">Short films from CharAI. New ones are added here.</p></div>
<section class="feature" aria-labelledby="h-top">
<a class="pic" href="${top.slug}.html" aria-label="Watch ${esc(top.title)}">${img(top, '../', true)}<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg></span></a>
<div><h2 id="h-top">${esc(top.title)}</h2><p>${esc(top.summary)}</p><p class="len">${length(top.seconds)}, ${top.sound ? 'with sound' : 'no sound'}</p>
<div class="s-btns"><a class="s-btn main" href="${top.slug}.html">Watch the film</a></div></div>
</section>
${toon.length ? `<section class="s-sec" aria-labelledby="h-toon"><h2 id="h-toon">The cartoon style</h2><p>Films in the newest look, with big expressions and lively hands. <a href="../cartoon/">Play with the characters</a>.</p><ul class="s-cards">\n${toon.map(card).join('\n')}\n</ul></section>` : ''}
${set.length ? `<section class="s-sec" aria-labelledby="h-set"><h2 id="h-set">The films that set the look</h2><p>Drawn directly in code, before the version 2 engine. Its characters, hands, feet and walk were built from these two.</p><ul class="s-cards two">\n${set.map(card).join('\n')}\n</ul></section>` : ''}
${v2.length ? `<section class="s-sec" aria-labelledby="h-more"><h2 id="h-more">More films</h2>${v2.length === 1 ? solo(v2[0]) : `<ul class="s-cards">\n${v2.map(card).join('\n')}\n</ul>`}</section>` : ''}
${v1.length ? `<section class="s-sec" aria-labelledby="h-v1"><h2 id="h-v1">Made with version 1</h2><p>Older films with the <a href="../gallery/classic.html">classic look</a>.</p><ul class="s-cards small">\n${v1.map(card).join('\n')}\n</ul></section>` : ''}
<section class="s-sec make" aria-labelledby="h-make">
<h2 id="h-make">Make your own film</h2>
<ol><li><p>Add CharAI to your project and start your AI agent there. <a href="../guide/claude-code.html">How to set it up</a>.</p></li>
<li><p>Ask for a film. Change the story to yours:</p>${code(esc(PROMPT))}</li>
<li><p>Watch the result and ask for changes, one scene at a time. A scene is its own small script. <a href="../guide/long-films.html">How long films work</a>.</p></li></ol>
<p>Made something? <a href="${GH}/discussions">Post your film in the discussions</a>.</p>
</section>`;
  const list = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: [top, ...toon, ...set, ...v2, ...v1].map((f, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}watch/${f.slug}.html`, name: f.title })) };
  return page({ file: 'watch/index.html', active: 'films', title: '2D animated short films made with CharAI', desc: 'Short 2D animated films made in code by AI agents, most with the CharAI engine. Watch each one, see its cast and read the scripts that are published.', image: posterFile(top), crumbs: [['Films', 'watch/']], css: CSS, ld: [list], body });
}

const PAGECSS = `
.player{display:block;width:100%;height:auto;max-height:80vh;border-radius:16px;border:1px solid var(--line);background:var(--raised)}
.player.tall{width:min(100%,45vh);height:auto;max-height:none;aspect-ratio:9/16}
.beside{display:flex;gap:44px;align-items:center}.beside .player{flex:none}.beside .about{margin-top:0;font-size:1.1rem}
@media (max-width:820px){.beside{display:block}.beside .player{margin:0 auto}.beside .about{margin-top:28px}}
.head h1{margin-bottom:.15em}.head p{color:var(--second);margin:0 0 16px}
.about{max-width:44em;margin-top:28px}
.cast{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.cast li{border:1px solid var(--line);border-radius:8px;padding:6px 12px;background:var(--card)}
.facts{margin:0;display:grid;grid-template-columns:max-content minmax(0,1fr);gap:8px 24px;max-width:52em}.facts dt{color:var(--second)}.facts dd{margin:0}
.scripts{max-width:52em}.scripts summary{cursor:pointer;font-weight:500;padding:12px 0;border-top:1px solid var(--line)}
.sheets{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:20px}.sheets li:first-child{grid-column:1/-1}
.sheets a{display:block;color:inherit;text-decoration:none}.sheets img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--line)}.sheets span{display:block;padding:8px 2px 0;font-weight:500}.sheets a:hover span{text-decoration:underline}
.pn{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px}
@media (max-width:520px){.facts{grid-template-columns:minmax(0,1fr);gap:2px}.facts dd{margin-bottom:10px}}`;

const YTCSS = `
.yt{position:relative;display:block}.yt img,.ytf{display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:16px;border:1px solid var(--line)}
.play{position:absolute;left:24px;bottom:24px;width:clamp(56px,8vw,92px);aspect-ratio:1;border-radius:50%;background:var(--accent);display:grid;place-items:center}.play svg{width:34px;height:34px;fill:var(--on);margin-left:5px}.ytn{color:var(--second);margin:12px 0 0}`;
const YTJS = `document.getElementById('yt').addEventListener('click', e => { const a = e.currentTarget, f = document.createElement('iframe'); if (e.ctrlKey || e.metaKey || location.protocol === 'file:') return; e.preventDefault(); f.className = 'ytf'; f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.id + '?autoplay=1&rel=0'; f.title = a.getAttribute('aria-label').replace('Play ', ''); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; a.replaceWith(f); });`;
// character sheets: f.sheets = [[id, name], ...], pictures in site/img/sheets/cartoon-<id>.webp and -small.webp. The first one is the whole cast.
const sheets = f => { if (!f.sheets) return ''; const pic = ([id, name], i) => { const p = `../site/img/sheets/cartoon-${id}`, [w, h] = i ? [760, 434] : [1400, 980];
  return `<li><a href="${p}.webp"><img src="${p}-small.webp" alt="Character sheet: ${esc(name)}" width="${w}" height="${h}" loading="lazy"><span>${esc(name)}</span></a></li>`; };
  return `<section class="s-sec" aria-labelledby="h-sheets"><h2 id="h-sheets">Character sheets</h2><p>Every person in the film, with faces, gestures, hands, feet and colours. Choose a sheet to see it in full size.</p><ul class="sheets">\n${f.sheets.map(pic).join('\n')}\n</ul></section>`; };
function filmPage(f, prev, next) {
  const file = `watch/${f.slug}.html`, src = `media/${f.slug}.mp4`, [w, h] = f.youtube ? f.size : videoSize(src), yt = f.youtube && `https://www.youtube.com/watch?v=${f.youtube}`, len = length(f.seconds);
  const scripts = f.scripts.map(s => { const text = fs.readFileSync(path.join(root, s), 'utf8').replace(/\r\n/g, '\n').trim(); return { s, text, name: (text.match(/^film\s+"([^"]*)"/m) || [])[1] || path.basename(s) }; });
  const many = scripts.length > 1;
  const facts = [['Length', len], ['Picture', `${w} x ${h}`], ['Sound', f.sound ? 'Yes' : 'No sound'], ['Look', { v1: 'Version 1 (classic)', concept: 'The film the version 2 look came from', cartoon: 'Cartoon style' }[f.look] || 'Version 2'], ['Added', day(f.date)]];
  if (f.madeBy) facts.push(['Made by', f.madeBy]);
  facts.push(['Scripts', scripts.length ? `${scripts.length} ${many ? 'files, one per scene' : 'file'}, below` : f.look === 'concept' || f.look === 'cartoon' ? 'None. It was drawn directly in code, not directed with a .char script' : 'Not published for this film']);
  if (f.rights) facts.push(['Rights', f.rights]);
  const body = `
<div class="head"><h1>${esc(f.title)}</h1><p>${len}, ${f.sound ? 'with sound' : 'no sound'}</p></div>
${yt ? `<a class="yt" id="yt" href="${yt}" data-id="${f.youtube}" aria-label="Play ${esc(f.title)}"><img src="../${posterFile(f)}" alt="" width="1280" height="720"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg></span></a><p class="ytn">The player comes from YouTube and loads when you press play. <a href="${yt}">Watch it in 4K on YouTube</a>.</p>` : ''}${h > w ? '<div class="beside">' : ''}${yt ? '' : `<video class="player${h > w ? ' tall' : ''}" controls playsinline preload="metadata" poster="../${h > w ? tallFile(f) : posterFile(f)}" width="${w}" height="${h}" src="../${src}" aria-label="${esc(f.title)}"><a href="../${src}">Download the film</a></video>`}
<div class="about"><p>${esc(f.story)}</p></div>${h > w ? '</div>' : ''}
${f.cast.length ? `<section class="s-sec" aria-labelledby="h-cast"><h2 id="h-cast">Cast</h2><ul class="cast">${f.cast.map(c => `<li>${castLink(c)}</li>`).join('')}</ul>${f.castNote ? `<p>${esc(f.castNote)}</p>` : ''}</section>` : ''}
${sheets(f)}
<section class="s-sec" aria-labelledby="h-how"><h2 id="h-how">How it was made</h2>
<dl class="facts">${facts.map(([t, d]) => `<dt>${t}</dt><dd>${esc(d)}</dd>`).join('')}</dl></section>
${scripts.length ? `<section class="s-sec scripts" aria-labelledby="h-script"><h2 id="h-script">${many ? 'The scripts' : 'The script'}</h2>
<p>${many ? 'Every scene of the film, as it is in the repository' : 'The whole film, as it is in the repository'}: <a href="${GH}/tree/main/${path.posix.dirname(f.scripts[0])}">${path.posix.dirname(f.scripts[0])}</a>. It uses the files in that folder and in the engine.</p>
${scripts.map((s, i) => `<details${i ? '' : ' open'}><summary>${many ? `Scene ${i + 1}: ${esc(s.name)}` : esc(s.name)}</summary>${code(charHtml(s.text))}</details>`).join('\n')}
</section>` : ''}
<nav class="s-sec pn" aria-label="Other films">${prev ? `<a class="s-btn" href="${prev.slug}.html">Previous: ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="s-btn" href="${next.slug}.html">Next: ${esc(next.title)}</a>` : ''}</nav>`;
  const thumb = SITE + posterFile(f), embed = `https://www.youtube-nocookie.com/embed/${f.youtube}`, url = yt ? embed : SITE + src;
  const kind = f.slug === 'trailer' ? '2D animation engine' : `${Math.round(f.seconds) === 61 ? 'a one-minute' : 'a short'} 2D animated film`;
  const title = [...(/\?$/.test(f.title) ? [`${f.title} A 2D animated film | CharAI`] : []), `${f.title}, ${kind} | CharAI`, `${f.title}, a 2D animated film | CharAI`, `${f.title} | CharAI`].find(t => t.length < 60) || f.title;
  const ld = { '@context': 'https://schema.org', '@type': 'VideoObject', name: f.title, description: f.desc, thumbnailUrl: thumb, uploadDate: f.date, duration: iso(f.seconds), ...(yt ? { embedUrl: embed } : { contentUrl: url }), width: w, height: h, isFamilyFriendly: true, ...(f.rights ? {} : { license: 'https://creativecommons.org/licenses/by/4.0/' }) };
  const og = [['og:video', url], ['og:video:secure_url', url], ['og:video:type', yt ? 'text/html' : 'video/mp4'], ['og:video:width', w], ['og:video:height', h]].map(([p, c]) => `<meta property="${p}" content="${c}">`).join('');
  return { file, html: page({ file, active: 'films', title, ogTitle: f.title, desc: f.desc, type: 'video.other', og, image: posterFile(f), crumbs: [['Films', 'watch/'], [f.title]], css: PAGECSS + (yt ? YTCSS : ''), script: yt ? YTJS : '', ld: [ld], body }), video: { thumb, title: f.title, desc: f.desc, src: url, embed: !!yt, seconds: f.seconds } };
}

exports.films = films; exports.poster = poster;
exports.build = () => {
  const all = films();
  // newest first; the episodes of a series stay together, in story order, at the date of the newest one
  const when = f => f.series ? all.filter(x => x.series === f.series).map(x => x.date).sort().pop() : f.date;
  const byDate = (a, b) => when(b).localeCompare(when(a)) || (a.series && a.series === b.series ? a.episode - b.episode : 0);
  if (!process.argv.includes('--check')) for (const f of all) if (!fs.existsSync(path.join(root, posterFile(f)))) poster(f);
  const new2 = all.filter(f => f.look === 'v2' || f.look === 'cartoon').sort(byDate), top = new2.find(f => f.featured) || new2[0];
  const set = all.filter(f => f.look === 'concept'), toon = new2.filter(f => f !== top && f.look === 'cartoon'), v2 = new2.filter(f => f !== top && f.look !== 'cartoon'), v1 = all.filter(f => f.look === 'v1').sort(byDate), order = [top, ...toon, ...set, ...v2, ...v1];
  return [{ file: 'watch/index.html', html: indexPage(top, toon, set, v2, v1) }, ...order.map((f, i) => filmPage(f, order[i - 1], order[i + 1]))];
};
