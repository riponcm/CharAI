// Writes SVG text through the few canvas calls the drawing code uses.
const F1 = v => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
class SvgPath {
  constructor() { this.d = ''; this.bb = null; }
  moveTo(x, y) { this.d += 'M' + F1(x) + ' ' + F1(y); } lineTo(x, y) { this.d += 'L' + F1(x) + ' ' + F1(y); } closePath() { this.d += 'Z'; }
  bezierCurveTo(a, b, c, e, x, y) { this.d += 'C' + F1(a) + ' ' + F1(b) + ' ' + F1(c) + ' ' + F1(e) + ' ' + F1(x) + ' ' + F1(y); }
  rect(x, y, w, h) { this.d += `M${F1(x)} ${F1(y)}h${F1(w)}v${F1(h)}h${F1(-w)}Z`; }
  arc(x, y, r) { this.ellipse(x, y, r, r, 0); }
  ellipse(x, y, a, b, r) { const c = Math.cos(r) * a, s = Math.sin(r) * a, R = F1(r * 180 / Math.PI), e = `A${F1(a)} ${F1(b)} ${R} 1 1 `; this.d += `M${F1(x + c)} ${F1(y + s)}${e}${F1(x - c)} ${F1(y - s)}${e}${F1(x + c)} ${F1(y + s)}Z`; }
  addPath(p) { this.d += p.d; }
}
class SvgCtx {
  constructor(prefix = 'c') { this.pre = prefix; this.n = 0; this.reset(); }
  reset() { this.o = []; this.n = 0; this.st = []; this.s = { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, globalCompositeOperation: 'source-over', open: 0 }; }
  id() { return this.pre + (this.n++); }
  save() { this.st.push(this.s); this.s = { ...this.s, open: 0 }; }
  restore() { if (this.s.open) this.o.push('</g>'.repeat(this.s.open)); this.s = this.st.pop(); }
  grp(a) { this.o.push('<g ' + a + '>'); this.s.open++; }
  translate(x, y) { this.grp(`transform="translate(${F1(x)} ${F1(y)})"`); } scale(x, y) { this.grp(`transform="scale(${x.toFixed(4)} ${y.toFixed(4)})"`); } rotate(a) { this.grp(`transform="rotate(${(a * 180 / Math.PI).toFixed(2)})"`); }
  clip(p, rule) { if (HB && p.d.includes('NaN')) p = { d: rule === 'evenodd' ? HUGE : 'M0 0' }; const i = this.id(); this.o.push(`<clipPath id="${i}"><path d="${p.d}"${rule === 'evenodd' ? ' clip-rule="evenodd"' : ''}/></clipPath>`); this.grp(`clip-path="url(#${i})"`); }
  op() { return (this.s.globalAlpha < 1 ? ` opacity="${this.s.globalAlpha.toFixed(2)}"` : '') + (this.s.globalCompositeOperation === 'multiply' ? ' style="mix-blend-mode:multiply"' : ''); }
  paint(v) { if (typeof v === 'string') return v; const i = this.id(); this.o.push(v.kind === 'l' ? `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${F1(v.a[0])}" y1="${F1(v.a[1])}" x2="${F1(v.a[2])}" y2="${F1(v.a[3])}">` : `<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${F1(v.a[3])}" cy="${F1(v.a[4])}" r="${F1(v.a[5])}">`, ...v.stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`), v.kind === 'l' ? '</linearGradient>' : '</radialGradient>'); return `url(#${i})`; }
  createLinearGradient(...a) { return { kind: 'l', a, stops: [], addColorStop(o, c) { this.stops.push([o, c]); } }; } createRadialGradient(...a) { return { kind: 'r', a, stops: [], addColorStop(o, c) { this.stops.push([o, c]); } }; }
  fill(p) { if (HB && p.d.includes('NaN')) return; const f = this.paint(this.s.fillStyle); this.o.push(`<path d="${p.d}" fill="${f}"${this.op()}/>`); }
  fillRect(x, y, w, h) { if (HB && !(x === x && y === y)) return; const f = this.paint(this.s.fillStyle); this.o.push(`<rect x="${F1(x)}" y="${F1(y)}" width="${F1(w)}" height="${F1(h)}" fill="${f}"${this.op()}/>`); }
  stroke(p) { if (HB && p.d.includes('NaN')) return; this.o.push(`<path d="${p.d}" fill="none" stroke="${this.s.strokeStyle}" stroke-width="${F1(this.s.lineWidth)}" stroke-linejoin="round" stroke-linecap="round"${this.op()}/>`); }
  toString() { return this.o.join(''); }
}
for (const k of ['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'globalCompositeOperation', 'lineJoin', 'lineCap', 'filter']) Object.defineProperty(SvgCtx.prototype, k, { get() { return this.s[k]; }, set(v) { this.s[k] = v; } });
const clear = c => /rgba\([^)]*,\s*0\)$/.test(c || '');
// same result as kit.js form(): merged ink, fill, then shade and rim as "the form minus itself moved"
function svgForm(paths, o) {
  if (HB && !(paths = paths.filter(p => !p.d.includes('NaN'))).length) return;
  const lw = o.lw === undefined ? 3.4 : o.lw, s = o.sh === undefined ? 16 : o.sh, d = paths.map(p => `<path d="${p.d}"/>`).join(''), id = g.id(), P = [], q = LX;
  if (o.shade && s) P.push([o.shade, s * q, -s * 0.55, s * 0.12, 1]); if (o.shade2 && s) P.push([o.shade2, s * 0.42 * q, -s * 0.3, s * 0.3, 0.75]); if (o.rim) P.push([o.rim, -(o.rw || 3.4) * q, (o.rw || 3.4) * 0.55, 0.5, 1]);
  const ghost = clear(o.fill); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of paths) if (p.bb) { x0 = Math.min(x0, p.bb[0]); y0 = Math.min(y0, p.bb[1]); x1 = Math.max(x1, p.bb[2]); y1 = Math.max(y1, p.bb[3]); }
  let f = ''; if (P.length) f = `<filter id="${id}f" filterUnits="userSpaceOnUse" x="${F1(x0 - 2)}" y="${F1(y0 - 2)}" width="${F1(x1 - x0 + 4)}" height="${F1(y1 - y0 + 4)}" color-interpolation-filters="sRGB">` + P.map(([c, dx, dy, b, a], i) => `<feOffset in="SourceAlpha" dx="${F1(dx)}" dy="${F1(dy)}" result="o${i}"/>` + (b >= 0.3 ? `<feGaussianBlur in="o${i}" stdDeviation="${F1(b)}" result="o${i}"/>` : '') + `<feComposite in="SourceAlpha" in2="o${i}" operator="out" result="m${i}"/><feFlood flood-color="${c}" flood-opacity="${a}"/><feComposite in2="m${i}" operator="in" result="p${i}"/>`).join('') + `<feMerge>${ghost ? '' : '<feMergeNode in="SourceGraphic"/>'}${P.map((_, i) => `<feMergeNode in="p${i}"/>`).join('')}</feMerge></filter>`;
  g.o.push(`<defs>${f}<g id="${id}">${d}</g></defs>`);
  if (lw) g.o.push(`<g fill="none" stroke="${o.ink || INK}" stroke-linejoin="round" stroke-linecap="round"${g.op()}><use href="#${id}" stroke-width="${F1(lw * 1.25)}"/><use href="#${id}" x="${F1(-lw * 0.42 * q)}" y="${F1(lw * 0.42)}" stroke-width="${F1(lw * 1.5)}"/></g>`);
  g.o.push(`<use href="#${id}" fill="${ghost ? '#000' : o.fill}"${P.length ? ` filter="url(#${id}f)"` : ''}${g.op()}/>`);
}
const Path2D = SvgPath, form = (P, o) => svgForm(AM_RAYS ? amFurred(P) : P, o);
