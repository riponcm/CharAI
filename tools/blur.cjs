// Motion blur for exported video, shared by render.cjs, painted.cjs and cartoon.cjs (option --blur, off by default).
// A film camera keeps its shutter open for a part of every frame: 180 degrees is half of it. Everything that moves
// in that time leaves a smear. Here one frame is the average of several moments inside the open shutter.
//   * The average is taken in linear light (the numbers in a picture file are not amounts of light).
//   * The number of moments follows from the movement: it doubles (5, 9, 17, 33, 65) until the new moments change
//     nothing the eye can see. A slow hand needs 5, a runner 17 or more. Where nothing moves the frame is not touched.
//   * A drawing that is exchanged inside the shutter (a mouth shape, a blink, the change of side in a turn) is never
//     mixed with the one before it: the frame keeps the longer side of the exchange only. A camera cut closes the shutter.
// shutter() runs in the page, so it may use nothing from this file.

// sample(u) gives the picture at u (0 = shutter opens, 1 = it closes) as RGBA bytes of an opaque picture.
// Answers null when nothing moves, otherwise { moments, pixels, moved }: moved marks the pixels that differ from sample(0).
async function shutter(sample, o = {}) {
  const max = o.max || 64, M = shutter.memo || (shutter.memo = {});
  if (!M.lin) {
    M.lin = new Int32Array(256); M.out = new Uint8Array(65536);
    for (let i = 0; i < 256; i++) { const v = i / 255; M.lin[i] = Math.round(65535 * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); }
    for (let i = 0; i < 65536; i++) { const v = i / 65535; M.out[i] = Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); }
  }
  const lin = M.lin, out = M.out, base = await sample(0), n = base.length / 4, S = [base, await sample(1)], words = b => new Uint32Array(b.buffer, b.byteOffset, n), W0 = words(base);
  const far = (a, b) => { let c = 0; const A = words(a), B = words(b); for (let i = 0; i < n; i++) if (A[i] !== B[i]) { const k = i * 4; if (Math.abs(a[k] - b[k]) > 16 || Math.abs(a[k + 1] - b[k + 1]) > 16 || Math.abs(a[k + 2] - b[k + 2]) > 16) c++; } return c; };
  const few = Math.max(4, Math.round(n * 1e-5)); let quiet = far(S[0], S[1]) <= few;
  if (quiet) { const m = await sample(.5); if (far(S[0], m) <= few) return null; S.splice(1, 0, m); }   // there and back again inside one shutter
  // sums of light as a difference to the first picture, so a pixel that never changes keeps its exact value
  if (!M.sum || M.sum.length !== n * 3) { M.sum = new Int32Array(n * 3); M.moved = new Uint8Array(n); M.list = new Int32Array(n); }
  const sum = M.sum, moved = M.moved, list = M.list; let len = 0;
  const add = (b, w) => { const B = words(b); for (let i = 0; i < n; i++) if (B[i] !== W0[i]) { if (!moved[i]) { moved[i] = 1; list[len++] = i; } const k = i * 4, q = i * 3; sum[q] += w * (lin[b[k]] - lin[base[k]]); sum[q + 1] += w * (lin[b[k + 1]] - lin[base[k + 1]]); sum[q + 2] += w * (lin[b[k + 2]] - lin[base[k + 2]]); } };
  const clear = () => { for (let j = 0; j < len; j++) { const i = list[j]; moved[i] = 0; sum[i * 3] = sum[i * 3 + 1] = sum[i * 3 + 2] = 0; } len = 0; };
  const pixels = new Uint8ClampedArray(base), step = (a, b) => { let s = 0; const A = words(a), B = words(b); for (let i = 0; i < n; i++) if (A[i] !== B[i]) { const k = i * 4; s += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]); } return s; };
  // the new average; answers how many pixels it changed visibly
  const mix = div => { let c = 0; for (let j = 0; j < len; j++) { const i = list[j], k = i * 4, q = i * 3; let big = 0; for (let h = 0; h < 3; h++) { const v = out[Math.round(lin[base[k + h]] + sum[q + h] / div)]; if (Math.abs(v - pixels[k + h]) > 10) big = 1; pixels[k + h] = v; } c += big; } return c; };
  let N = S.length - 1, u = S.map((_, i) => i / N), keep = S, total = S.length;   // keep: the pictures themselves, while they are few
  try {
    for (;;) {
      if (keep && N >= 4) {   // an exchanged drawing: one step far bigger than all the others. Only the longer side of it stays
        const d = keep.slice(1).map((b, i) => step(keep[i], b)), top = Math.max(...d), at = d.indexOf(top), next = Math.max(0, ...d.filter((_, i) => i !== at)), cut = at >= d.length - 1 - at ? [0, at + 1] : [at + 1];
        if (top > 4 * next && top > few * 48) { keep = keep.slice(...cut); u = u.slice(...cut); pixels.set(base); }
      }
      if (keep) { clear(); keep.forEach((b, i) => add(b, i && i < keep.length - 1 ? 2 : 1)); }   // the two ends count half
      const change = mix(u.length > 1 ? 2 * (u.length - 1) : 1);
      if (u.length === 1 || N >= max || (N >= 4 && change <= Math.max(few * 4, Math.min(len * .04, n * .001)))) break;   // a small share of what moved, and very little of the picture
      if (N >= 8) keep = null;
      const mid = u.slice(1).map((v, i) => (u[i] + v) / 2), mix2 = (a, b) => a.flatMap((v, i) => i < b.length ? [v, b[i]] : [v]), fresh = [];
      for (const m of mid) { const b = await sample(m); total++; if (keep) fresh.push(b); else add(b, 2); }
      u = mix2(u, mid); if (keep) keep = mix2(keep, fresh); N *= 2;
    }
    return len ? { moments: u.length, taken: total, pixels, moved: moved.slice() } : null;
  } finally { clear(); }
}

// --blur or --blur=180 or --blur=90 -> the angle; 0 when the option is not there
function angle(v) {
  if (v === undefined || v === '0' || v === 'no' || v === 'false') return 0;
  const a = v === true || v === '1' || v === '' || v === 'yes' ? 180 : +v;
  if (!(a >= 5 && a <= 360)) throw Error(`--blur=${v}: give the shutter angle in degrees, from 5 to 360. --blur alone is 180, the angle of a normal film camera.`);
  return a;
}
// how long the shutter stays open for the frame at t, in seconds. cuts: [from, to] of every camera cut; the picture before a cut never meets the one after it
function open(t, len, cuts) {
  let end = t + len;
  for (const [a, b] of cuts || []) { if (t >= a - 1e-9 && t < b - 1e-9) return 0; if (t < a && end > a - 1e-4) end = Math.max(t, a - 1e-4); }
  return end - t;
}
// draws the frames on several pages at once and writes them in order. frame(page, i) -> { jpeg: Buffer, moments }
async function run(pages, n, frame, write) {
  const ready = new Map(); let next = 0, taken = 0, out = Promise.resolve(), sum = 0, most = 0, still = 0, bad = null;
  await Promise.all(pages.map(async p => { while (taken < n && !bad) { while (taken - next > pages.length * 4) await new Promise(r => setTimeout(r, 5)); const i = taken++; if (i >= n) break; try { const f = await frame(p, i); sum += f.moments; most = Math.max(most, f.moments); if (f.moments < 2) still++; ready.set(i, f.jpeg); } catch (e) { bad = bad || e; throw e; } out = out.then(async () => { while (ready.has(next)) { const b = ready.get(next); ready.delete(next); await write(b); next++; } }); } }));
  await out; return `motion blur: ${(sum / n).toFixed(1)} moments a frame on average, ${most} at most; ${still} of ${n} frames did not move`;
}
// In the page: the bytes of a canvas, read through a second one. A canvas that is read again and again itself becomes very slow to paint on in Chrome.
function bytes(c) { const B = bytes, r = B.r || (B.r = document.createElement('canvas')); if (r.width !== c.width || r.height !== c.height) { r.width = c.width; r.height = c.height; } const x = r.getContext('2d', { willReadFrequently: true }); x.globalCompositeOperation = 'copy'; x.drawImage(c, 0, 0); return x.getImageData(0, 0, r.width, r.height); }
// In the page, for the styles that paint on a canvas (F = the film, c = the canvas that is exported). Answers the number of moments.
async function onCanvas(F, c, t, len) {
  F.draw(c, t); if (!(len > 0)) return 1;
  const B = onCanvas, s = B.s || (B.s = document.createElement('canvas')), W = c.width, H = c.height, toon = !!F.cuts; s.width = W; s.height = H;
  const r = await shutter(u => { if (toon) F.draw(s, t + u * len, { hold: t, words: false }); else F.draw(s, t + u * len, 1, true); return bytes(s).data; }); if (!r) return 1;
  const x = c.getContext('2d'), w = toon && (B.w || (B.w = document.createElement('canvas'))), put = new ImageData(r.pixels, W, H);
  if (!toon || !F.draw(w, t, { words: 'only' })) { x.putImageData(put, 0, 0); return r.moments; }
  const full = new Uint32Array(bytes(c).data.buffer); x.putImageData(put, 0, 0); x.drawImage(w, 0, 0);   // the captions lie sharp on top; a pixel that did not move keeps its value
  const end = bytes(c), E = new Uint32Array(end.data.buffer); for (let i = 0; i < E.length; i++) if (!r.moved[i]) E[i] = full[i]; x.putImageData(end, 0, 0); return r.moments;
}

// In the page, for the film pages of tools/render.cjs (SVG). The page shows the sharp frame already; where something
// moves, a canvas with the smear is laid over the scene and the captions, cards and fades go over that, sharp.
async function onPage(t, len) {
  const B = onPage, film = window.film.film, stage = document.getElementById('stage'), W = Math.round(innerWidth * devicePixelRatio), H = Math.round(innerHeight * devicePixelRatio);
  if (!B.c) { const over = z => { const e = document.createElement(z === 2 ? 'canvas' : 'div'); e.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:' + z; document.body.appendChild(e); return e; }; B.c = over(2); B.w = over(3); B.s = document.createElement('canvas'); B.s.width = B.c.width = W; B.s.height = B.c.height = H; B.pics = new Map(); }
  B.c.style.display = B.w.style.display = 'none'; window.seek(t); if (!(len > 0)) return 1;
  const open = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${innerWidth} ${innerHeight}">`, load = u => new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => no(Error('the page could not draw a moment of the film')); m.src = u; });   // not decode(): that waits for ever in a tab that is not in front
  // the plain backdrop (--bg) is made of page elements that move with the camera: the same elements go into a picture
  const paper = getComputedStyle(document.body), behind = at => { if (!window.backdrop) return ''; window.backdrop(at); return [...document.querySelectorAll('.backdrop')].map(e => new XMLSerializer().serializeToString(e)).join(''); };
  const sky = async html => { const k = html; if (B.pics.has(k)) return B.pics.get(k); const m = await load('data:image/svg+xml,' + encodeURIComponent(`${open}<foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${innerWidth}px;height:${innerHeight}px;overflow:hidden;transform:translate(0);background:${paper.backgroundImage === 'none' ? paper.backgroundColor : paper.backgroundImage}">${html}</div></foreignObject></svg>`)); if (B.pics.size > 3) B.pics.clear(); B.pics.set(k, m); return m; };
  const x = B.s.getContext('2d'), at = u => [film.frame(t + u * len, 'scene'), behind(t + u * len)], first = at(0), same = a => a[0] === first[0] && a[1] === first[1];
  try {
    if (same(at(1)) && same(at(.5))) return 1;
    const r = await shutter(async u => { const [s, html] = at(u), url = URL.createObjectURL(new Blob([s.replace('width="100%" height="100%"', `width="${W}" height="${H}"`)], { type: 'image/svg+xml' }));
      try { x.drawImage(await sky(html), 0, 0, W, H); x.drawImage(await load(url), 0, 0, W, H); } finally { URL.revokeObjectURL(url); } return bytes(B.s).data; }); if (!r) return 1;
    // clear where nothing moved: the page itself shows there. Two pixels more stay round everything that moved, because the page
    // draws the edges of a shape a hair different from a picture of it and would leave a faint line there
    const wide = (m, step) => { const o = m.slice(); for (let i = 0; i < m.length; i++) if (m[i]) for (const k of [-2, -1, 1, 2]) o[i + k * step] = 1; return o; }, near = wide(wide(r.moved, 1), W); for (let i = 0; i < near.length; i++) if (!near[i]) r.pixels[i * 4 + 3] = 0;
    const words = film.frame(t, 'words'); if (words) stage.innerHTML = first[0]; B.c.getContext('2d').putImageData(new ImageData(r.pixels, W, H), 0, 0); B.w.innerHTML = words; B.c.style.display = B.w.style.display = ''; return r.moments;
  } finally { if (window.backdrop) window.backdrop(t); }
}
const inPage = `window.BLUR = (() => { ${shutter}\n${bytes}\n${onCanvas}\n${onPage}\nreturn { onCanvas, onPage }; })();`;
module.exports = { shutter, angle, open, run, inPage };
