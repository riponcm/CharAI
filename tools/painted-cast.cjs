// Pictures of the painted people for the website and the readme: painted/portraits.webp, lineup.webp and lineup.jpg.
// Usage: node tools/painted-cast.cjs
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..'), { launch } = require('./render.cjs');
const ORDER = ['wren', 'pip', 'bram', 'oda', 'tilda', 'amos', 'kofi', 'suki', 'mara', 'emil', 'meera', 'finn', 'rosa', 'leo', 'raj', 'amara'];
(async () => {
  const b = await launch(), p = await b.newPage(); await p.setContent('<body>'); for (const f of ['char.js', 'char-painted.js']) await p.addScriptTag({ path: repo('dist', f) });
  const out = await p.evaluate(order => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), t = document.createElement('canvas'), S = 220; c.width = S * 8; c.height = S * 2;
    order.forEach((n, i) => { const f = o => CharPainted.film(`film "p" 4s\nactor A = painted ${n} at 0\n0 A: face(happy), turn(to=threequarter)`, { width: S, height: S, background: '#ecdcba', ...o }), j = f({}).joints('A', 2), k = 500 / j.size.head / (n === 'pip' ? 1.18 : 1); f({ view: { zoom: k, at: 0, ground: S * .60 + (j.head[1]) * k } }).draw(t, 1.35); x.drawImage(t, i % 8 * S, (i / 8 | 0) * S); });
    // everybody side by side: two rows, tall people behind
    const W = 2000, H = 760, back = ['bram', 'mara', 'finn', 'kofi', 'tilda', 'raj', 'amos', 'rosa', 'amara'], front = ['oda', 'pip', 'wren', 'suki', 'emil', 'leo', 'meera'], act = { kofi: 'wave()', pip: 'wave()' }, L2 = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; return o; };
    const row = (names, at, ground, zoom, bg, W = 2000, H = 760) => { const gap = W / names.length; const txt = 'film "l" 8s\n' + names.map((n, i) => `actor ${n} = painted ${n} at ${Math.round(((i + .5) * gap - W / 2) / zoom * 300)}`).join('\n') + '\n' + names.map((n, i) => `0 ${n}: face(happy), turn(to=${i % 3 === 1 && !act[n] ? 'front' : 'threequarter'})${act[n] ? `\n2 ${n}: ${act[n]}` : ''}`).join('\n'), f = CharPainted.film(txt, { width: W, height: H, background: bg, view: { zoom, at: 0, ground } }); if (f.problems.length) throw Error(f.problems[0]); f.view0 = 0; const c2 = document.createElement('canvas'); f.draw(c2, at); return c2; };
    const L = document.createElement('canvas'); L.width = W; L.height = H; const y = L.getContext('2d'); y.drawImage(row(back, 3.3, H * .80, 318, 'hills'), 0, 0); y.drawImage(row(front, 3.3, H * .95, 318, 'none'), 0, 0);
    const a = row(['mara', 'kofi', 'tilda', 'raj', 'amara'], 3.3, 510, 262, 'hills', 1200, 630), J = L2(a), z = J.getContext('2d'); z.drawImage(a, 0, 0); z.drawImage(row(['oda', 'pip', 'wren', 'suki', 'emil', 'meera'], 3.3, 596, 262, 'none', 1200, 630), 0, 0);
    return [c.toDataURL('image/webp', .86), L.toDataURL('image/webp', .86), J.toDataURL('image/jpeg', .86)];
  }, ORDER);
  await b.close(); fs.mkdirSync(repo('painted'), { recursive: true });
  ['portraits.webp', 'lineup.webp', 'lineup.jpg'].forEach((f, i) => { const d = Buffer.from(out[i].split(',')[1], 'base64'); fs.writeFileSync(repo('painted', f), d); console.log('painted/' + f, (d.length / 1024).toFixed(0) + ' KB'); });
})().catch(e => { console.error(e.message); process.exit(1); });
