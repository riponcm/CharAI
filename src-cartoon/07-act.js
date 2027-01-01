// Acting: keys on a time line, drawn on twos, with anticipation, overshoot, late hair and cloth, breathing and blinking.
const E = { io: x => x * x * (3 - 2 * x), out: x => 1 - (1 - x) ** 3, in: x => x * x * x, lin: x => x, snap: x => x < .22 ? -.09 * Math.sin(x / .22 * Math.PI / 2) : x > .72 ? 1 + .07 * Math.sin((1 - x) / .28 * Math.PI) : lerp(-.09, 1, E.io((x - .22) / .5)) };
function mixP(a, b, t) { if (typeof b === 'number' && typeof a === 'number') return lerp(a, b, t); if (Array.isArray(b) && Array.isArray(a)) return b.map((v, i) => mixP(a[i], v, t)); if (b && typeof b === 'object' && a && typeof a === 'object') { const o = { ...a }; for (const k in b) o[k] = k in a ? mixP(a[k], b[k], t) : b[k]; for (const k in a) if (!(k in b) && t > .4 && k !== 'fitted') delete o[k]; return o; } return t > .4 ? b : a; }
const osc = (t, f, a = 1, ph = 0) => a * Math.sin(t * f * 6.283 + ph), tw = t => Math.floor(t * 12 + 1e-6) / 12;
// a pose: 'wave' | ['wave', 'laugh'] | ['wave', 'laugh', { changes }] | a pose object
const pose = q => { const l = Array.isArray(q) ? q : [q]; let p = typeof l[0] === 'string' ? POSES[l[0]] : l[0]; if (!p) throw new Error('no pose called ' + l[0]); for (const x of l.slice(1)) if (x) p = V(p, typeof x === 'string' ? face(x) : x); return p; };
const alive = (a, b, t, ph) => { const v = sub(a.w, b.w), d = sub(a.w, a.s || [0, -300]), l = len(d) || 1, side = (v[0] * -d[1] + v[1] * d[0]) / l, k = clamp(a.tap || 0), f = a.hand.f.map((j, i) => { const up = k * [13, 0, 12, 14][i] * E.io(clamp((Math.sin(t * 6.283 * 1.35 + (i > 1 ? 2.6 : 0) + ph * 1.7) - .1) / .6)), br = (1 - k) * 3 * osc(t, .4, 1, ph - i * .5); return [j[0] - up + br, j[1] - up * .8 + br, j[2]]; }), wob = osc(t, .38, 1.6, ph) - clamp(side * .22, -20, 20) * (1 - (a.aw || 0)); return { ...a, hand: { ...a.hand, f }, turn: a.turn + wob, abs: a.abs + wob * .6 }; };
// Work between fitted wrists so the gesture starts and ends on this person's knee.
// The wrist sweeps forward before rising. Fingers trail the lift and the hand settles
// just below its high point. The return takes the same arc without a second accent.
function seatedGesture(p, rest, raised, phase, lifting) {
  const a = rest.armN, b = raised.armN;
  const t = lifting ? phase : 1 - phase;
  const reach = E.io(clamp(t / (lifting ? .56 : 1)));
  const height = lifting
    ? (t < .52 ? 1.10 * E.io(t / .52) : 1 + .10 * E.io((1 - t) / .48))
    : E.io(t);
  const sweep = reach + .12 * Math.sin(Math.PI * reach);
  const arm = mixP(a, b, reach);
  arm.w = [lerp(a.w[0], b.w[0], sweep), lerp(a.w[1], b.w[1], height)];
  const follow = E.io(clamp((t - .13) / (lifting ? .49 : .87)));
  arm.abs = lerp(a.abs, b.abs, follow);
  arm.roll = lerp(a.roll, b.roll, follow);
  arm.hand = mixP(a.hand, b.hand, follow);
  p.armN = arm;
}
// keys: [[time, pose, length of the move, 'snap' | 'io' | 'out']]. o: x, y, flip, add(pose, t) before fitting, shadow
function act(C, keys, t, o = {}) {
  t = o.ones ? t : tw(t);
  const fitted = keys.map(k => fit(C, pose(k[1]))), at = u => {
    let p = fitted[0];
    for (let i = 1; i < keys.length; i++) {
      const [s, , d = .35, e = 'snap'] = keys[i];
      if (u < s) continue;
      const from = p, to = fitted[i], phase = u >= s + d ? 1 : (u - s) / d;
      p = mixP(from, to, phase === 1 ? 1 : E[e](phase));
      if (phase < 1 && from.name === 'sit' && to.name === 'sitexplain') {
        seatedGesture(p, from, to, phase, true);
        const sincePeak = (phase - .57) * d;
        if (o.blink !== 0 && sincePeak >= 0 && sincePeak < Math.min(.15, .34 * d)) p.head.eye.shut = 1;
      }
      if (phase < 1 && from.name === 'sitexplain' && to.name === 'sit')
        seatedGesture(p, to, from, phase, false);
    }
    p = V(p, {});
    return o.add ? o.add(p, u) : p;
  };
  const p = at(t), q = at(Math.max(0, t - .125)), hx = z => z.neck[0] + Math.sin((z.head.tilt || 0) * RAD) * 200, lag = clamp((hx(q) - hx(p)) * .55, -34, 34) + (o.lag || 0), ph = o.ph || 0;
  p.neck = [p.neck[0], p.neck[1] + osc(t, .38, 2.2, ph)]; p.wind = (p.wind || 0) + lag + osc(t, .45, 5, ph) + osc(t, .77, 3, 1 + ph); p.sash = (p.sash || 0) + lag * 1.1 + osc(t, .5, 7, ph);
  if (o.blink !== 0 && p.head.eye.shut < .5 && (t + .2 + ph + 290) % 2.9 < .11) p.head = V(p.head, { eye: { shut: 1 } });
  p.armN = alive(p.armN, q.armN, t, ph); p.armF = alive(p.armF, q.armF, t, 2.1 + ph); p.head = V({ ring: 0, fea: 0, ...p.head }, { ring: -lag * .3 + osc(t, .5, 2, ph), fea: .28 + lag * .006 + osc(t, .6, .03) });
  return show(C, p, o); }
// walk or run: d = distance covered in world px
function go(C, kind, d, t, o = {}) { const c = CYCLES[kind], B = props(C), S = c.stride * B.leg * B.scale * (o.step || 1), p0 = c.make(((d / S) % 1 + 1) % 1, o); let p = fit(C, o.with ? V(p0, typeof o.with === 'string' ? face(o.with) : o.with) : p0); if (o.add) p = o.add(p, t); p.wind = (p.wind || 0) - (kind === 'walk' ? 10 : 0) + osc(t, 1.6, 6); p.sash = (p.sash || 0) + osc(t, 1.7, 9); if (o.blink !== 0 && p.head.eye.shut < .5 && (t + .2) % 2.9 < .09) p.head = V(p.head, { eye: { shut: 1 } }); return show(C, p, o); }
function show(C, p, o) { p = { ...p, x: o.x || 0, y: o.y || 0, flip: o.flip, size: o.size || 1 }; if (p.dock) MotionCup.paint(p,props(C)); if (o.shadow !== 0) { const B = props(C), s = B.scale * p.size, r = 165 * B.wide * s; fill(ell(p.x + p.hip[0] * .5 * s * (o.flip ? -1 : 1), p.y + 2, r, r * .13), 'rgba(48,74,36,.38)'); } return person(C, p); }
