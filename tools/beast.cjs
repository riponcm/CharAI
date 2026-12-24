// Draws an animal in chosen moments on one picture, close up (no film needed).
// Usage: node tools/beast.cjs <out.png> <animal[,animal]> <state:seconds[,state:seconds]> [--px=1.6] [--cols=N] [--w=300] [--h=260] [--zoom=dx,dy,size] [--left]
// A move takes a distance: "walk(to=700):1.4". --px = picture px per stage px, --zoom crops round a point measured from the animal's place (dy up).
// Several scripts lines for one moment: "sit;+0.5 bark:2.2" runs sit at 0 and bark half a second after.
const { launch } = require('./render.cjs'), { loadEngine } = require('./check.cjs');
(async () => {
  const a = process.argv.slice(2), o = Object.fromEntries(a.filter(x => x.startsWith('--')).map(x => { const [k, v] = x.slice(2).split('='); return [k, v === undefined ? '1' : v]; })), [out, names, ...mm] = a.filter(x => !x.startsWith('--')), moments = mm.join(' ').split(/,(?![^(]*\))/);
  const { CharScript, CharStage, lib } = loadEngine(), px = +(o.px || 1.6), w = +(o.w || 300), h = +(o.h || 260), z = o.zoom && o.zoom.split(',').map(Number), cells = []; let bytes = 0, ms = 0;
  for (const n of names.split(',')) for (const m of moments) {
    const i = m.lastIndexOf(':'), t = +m.slice(i + 1), acts = m.slice(0, i).split(';'), src = `film "x" 12s\nstage width=6000 ground=500 scale=68\npuppet Rex = ${n} at 600${o.left ? ' facing left' : ''}\n` + acts.map((c, k) => { const q = c.trim().match(/^(\+[\d.]+)?\s*(.*)$/); return `${q[1] || (k ? '+0' : '0.0')} Rex: ${/\(/.test(q[2]) ? q[2] : q[2] + '()'}`; }).join('\n') + '\n';
    const P = CharScript.parse(src), F = CharStage.compile(P, lib), bad = (F.diagnostics || []).filter(d => d.level === 'error' || /error/i.test(d.severity || '')); if (bad.length) console.log(m, bad.map(d => d.message || d.msg).join('; '));
    const t0 = performance.now(), svg = F.frame(t); ms += performance.now() - t0; bytes += svg.length; const U = F.puppets[0], p = U.pos(t), H = (U.def.height || 100), vw = z ? z[2] : w / px, vh = z ? z[2] * h / w : h / px, cx = p.x + (z ? z[0] : 0), cy = z ? 500 - z[1] : 500 + 14 / px - vh / 2 + Math.min(0, 0);
    cells.push(`<div style="position:relative;display:inline-block;width:${w}px;height:${h}px;overflow:hidden;background:#ecdcc4"><svg width="${w}" height="${h}" viewBox="${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}"><line x1="${cx - vw}" x2="${cx + vw}" y1="500" y2="500" stroke="#c9b090"/>${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace('<clipPath id="frameclip"><rect width="1280" height="720"/>', '<clipPath id="frameclip"><rect x="-9000" y="-9000" width="19000" height="19000"/>')}</svg><b style="position:absolute;left:5px;top:3px;font:12px Consolas;color:#7a5a40">${n} ${m}</b></div>`);
  }
  const cols = +(o.cols || Math.min(6, moments.length)), W = cols * w, HH = Math.ceil(cells.length / cols) * h, b = await launch(), p = await b.newPage(); await p.setViewport({ width: W, height: HH }); await p.setContent(`<body style="margin:0;font-size:0;line-height:0">${cells.join('')}</body>`); await p.screenshot({ path: out }); await b.close();
  console.log(`${out} ${W}x${HH}; ${(ms / cells.length).toFixed(1)} ms, ${(bytes / cells.length / 1024).toFixed(0)} KB per frame`);
})().catch(e => { console.error(e); process.exit(1); });
