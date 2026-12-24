// src/wing.js - CharWing: a large bird that really flies (side view), for puppets such as extras/puppets/eagle.js.
// CharWing.make({ name, body, palette, head }) -> a puppet (contract of extras/puppets/bird.js).
//
// Wing: shoulder, humerus, forearm, hand, with primaries fanned from the hand (the feathered tips) and
// secondaries along the forearm. The wing is posed in 3D on the body (elevation e about the body axis,
// sweep angles of each bone toward the tail) and drawn in a slightly front-and-above view, so a wing held
// straight out toward the camera still shows as a shape. One beat (CharWing.beat):
//   downstroke  wing extended, swept from high to low, the body rises
//   upstroke    wing folded at the wrist (hand swept back), raised again, the body sinks
// Height above the ground comes from the bird's own timeline (ctx.changes and ctx.moves from the stage):
//   takeoff  crouch, push, heavy beats up to about one body height
//   fly      climbs toward height= (px) while beating;  glide  wings held, slow loss of height, banks
//   land     glides down, then flares: body rears back, wings spread and cup, legs reach forward
//   perch    standing; after land a few settling beats and the wings fold
// Everything is a function of t and the timeline: any seek order gives the same frame. Docs: docs/ANIMALS-MORE.md.
(function (g) {
  'use strict';
  const D2R = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const cosE = u => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  const bell = u => (u <= 0 || u >= 1) ? 0 : Math.sin(Math.PI * u);
  const frac = x => x - Math.floor(x);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const r1 = v => Math.round(v * 10) / 10;
  const win = (x, a, b, c, d) => smooth((x - a) / (b - a)) * (1 - smooth((x - c) / (d - c)));
  const dirv = deg => [Math.cos(deg * D2R), -Math.sin(deg * D2R)];
  const P2 = p => r1(p[0]) + ' ' + r1(p[1]);
  const add = (a, b, k) => [a[0] + b[0] * (k === undefined ? 1 : k), a[1] + b[1] * (k === undefined ? 1 : k)];

  // ---------- one wing beat ----------
  // phase 0..1 (0 = top of the stroke). style: 'cruise', 'power' (take-off, climb), 'hover'.
  // Returns elevation e (deg, + up), sweep of humerus/forearm/hand toward the tail (deg), spread 0..1,
  // lift -1..1 (body height: rises through the downstroke) and down (1 while the wing goes down).
  const STYLES = { cruise: [62, -38], power: [82, -58], hover: [70, -30], settle: [40, -20] };
  const DOWN = 0.52;
  function beat(phase, style) {
    const [top, bot] = STYLES[style] || STYLES.cruise, f = frac(phase);
    if (f < DOWN) {
      const u = f / DOWN, k = cosE(u);
      return { e: lerp(top, bot, k), ph: 22, pf: -8, pm: 6, spread: 1, lift: -1 + 2 * k, down: 1 };
    }
    const u = (f - DOWN) / (1 - DOWN), k = cosE(u), w = 0.85 * Math.pow(bell(u), 0.6);
    return { e: lerp(bot, top, k), ph: 22 + 36 * w, pf: -8 - 42 * w, pm: 6 + 112 * w, spread: 1 - 0.75 * w, lift: 1 - 2 * k, down: 0 };
  }

  // ---------- height above the ground from the timeline ----------
  function altAt(ctx, t, H) {
    const chs = (ctx.changes || []).filter(c => c.t <= t + 1e-9);
    let h = 0;
    for (let k = 0; k < chs.length; k++) {
      const c = chs[k], tb = k + 1 < chs.length ? chs[k + 1].t : t, tau = tb - c.t, a = c.args || {};
      if (c.t < -1e6) continue;
      if (c.state === 'perch') h = h * (1 - smooth(tau / 0.9));
      else if (c.state === 'takeoff') h = h + H.lift * smooth((tau - 0.3) / 0.8);
      else if (c.state === 'fly' || c.state === 'glide' || c.state === 'land') {
        const m = (ctx.moves || []).find(o => Math.abs(o.t0 - c.t) < 1e-6);
        if (!m || !ctx.path) continue;
        const dist = Math.abs(m.to[0] - m.from[0]), s = dist > 0.5 ? clamp(Math.abs(ctx.path(tb).x - m.from[0]) / dist, 0, 1) : clamp(tau / Math.max(1e-3, m.t1 - m.t0), 0, 1);
        if (c.state === 'fly') { const h1 = a.height !== undefined ? +a.height : H.cruise; h = h + (h1 - h) * (1 - (1 - s) * (1 - s)); }
        else if (c.state === 'glide') { const h1 = Math.max(0, h - (a.drop !== undefined ? +a.drop : Math.min(0.2 * dist, 0.5 * h))); h = lerp(h, h1, s); }
        else h = h * Math.pow(1 - s, 2);
      }
    }
    return h;
  }

  // ---------- drawing helpers ----------
  const blobD = pts => {
    const n = pts.length; let d = 'M' + P2(pts[0]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + P2([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + P2([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + P2(p2);
    }
    return d + 'Z';
  };
  const blob = (pts, fill) => `<path d="${blobD(pts)}" fill="${fill}"/>`;
  const poly = (pts, fill) => `<path d="M${pts.map(P2).join('L')}Z" fill="${fill}" stroke="${fill}" stroke-width="1.2" stroke-linejoin="round"/>`;
  function limb(a, b, wa, wb, fill) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, nx = -dy / l, ny = dx / l, ra = wa / 2, rb = wb / 2;
    return `<path d="M${P2([a[0] + nx * ra, a[1] + ny * ra])}L${P2([b[0] + nx * rb, b[1] + ny * rb])}A${r1(rb)} ${r1(rb)} 0 0 0 ${P2([b[0] - nx * rb, b[1] - ny * rb])}L${P2([a[0] - nx * ra, a[1] - ny * ra])}A${r1(ra)} ${r1(ra)} 0 0 0 ${P2([a[0] + nx * ra, a[1] + ny * ra])}Z" fill="${fill}"/>`;
  }
  const feather = (a, b, w, fill) => {   // a pointed feather from root a to tip b
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, nx = -dy / l * w / 2, ny = dx / l * w / 2;
    const m = [a[0] + dx * 0.55, a[1] + dy * 0.55];
    return `<path d="M${P2([a[0] + nx * 0.6, a[1] + ny * 0.6])}Q${P2([m[0] + nx * 1.4, m[1] + ny * 1.4])} ${P2(b)}Q${P2([m[0] - nx * 1.4, m[1] - ny * 1.4])} ${P2([a[0] - nx * 0.6, a[1] - ny * 0.6])}Z" fill="${fill}"/>`;
  };
  function twoBone(A, C, l1, l2, bend) {
    const dx = C[0] - A[0], dy = C[1] - A[1], dd = Math.hypot(dx, dy) || 1e-6, d = clamp(dd, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
    const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend, ux = dx / dd, uy = dy / dd;
    const M = [A[0] + (ux * Math.cos(al) - uy * Math.sin(al)) * l1, A[1] + (ux * Math.sin(al) + uy * Math.cos(al)) * l1];
    return [M, [M[0] + (C[0] - M[0]), M[1] + (C[1] - M[1])]];
  }

  // ---------- the bird ----------
  const BODY = { body: 66, depth: 30, head: 24, tail: 42, leg: 34, wing: [26, 34, 26], primary: 54, secondary: 34,
    cruise: 170, speed: 230, glide: 200, land: 170 };
  const FOLD = { e: 6, ph: 88, pf: -86, pm: 90, spread: 0 };

  function make(spec) {
    const b = Object.assign({}, BODY, spec.body || {});
    const C = Object.assign({ body: '#6b4a2f', bodyDark: '#4f3521', head: '#efe3c6', headDark: '#cdbd99', flight: '#3f2d21', flightDark: '#2b1f17',
      tail: '#efe3c6', tailDark: '#cdbd99', beak: '#f0b63a', beakDark: '#c58f22', eye: '#f3c94c', pupil: '#1a1310', claw: '#2a2320' }, spec.palette || {});
    const standH = 0.85 * b.leg + 0.35 * b.depth;
    const H = { lift: 1.1 * (standH + b.body * 0.5), cruise: b.cruise };
    const blink = t => { const k = Math.floor(t / 3.1), bt = k * 3.1 + 0.5 + hash(k + (spec.seed || 2)) * 2; return clamp(1 - Math.abs(t - bt) / 0.07, 0, 1); };
    const states = {
      perch: { loop: true, doc: 'perch: stand, wings folded, quick head turns; after land a few settling beats' },
      takeoff: { dur: 1.1, then: 'flap', blend: 0.15, doc: 'takeoff: crouch, push off, heavy beats up to about one body height' },
      fly: { travel: 'ground', speed: b.speed, ramp: 0.6, then: 'flap', args: { height: b.cruise }, doc: 'fly to= height= (px above the ground): beating, climbing or levelling' },
      glide: { travel: 'ground', speed: b.glide, ramp: 0.3, then: 'flap', args: { drop: null }, doc: 'glide to=: wings held, small corrections, banking; loses drop= px (default a fifth of the distance)' },
      land: { travel: 'ground', speed: b.land, ramp: 0.5, then: 'perch', blend: 0.3, doc: 'land at= (or to=): glide down, flare, legs forward, touch down' },
      flap: { dur: 1.2, then: 'perch', blend: 0.2, doc: 'flap: hover beats in the air, or a wing display on the ground' },
    };
    const prevOf = (ctx, t0) => { let p = null; for (const ch of ctx.changes || []) if (ch.t < t0 - 1e-6) p = ch; return p; };
    function wingSet(p, w, k) { for (const key of ['e', 'ph', 'pf', 'pm', 'spread']) p[key] = lerp(p[key], w[key], k); }

    function pose(state, since, t, ctx) {
      ctx = ctx || {};
      const args = ctx.args || {};
      const alt = ctx.changes ? altAt(ctx, t, H) : 0;
      const p = Object.assign({ alt, lift: 0, pitch: 48, roll: 0, head: 0, beak: 0, cup: 0, fan: 0.2, tailP: 0, tuck: 0, reach: 0, crouch: 0, blink: blink(t), toes: 0 }, FOLD);
      const vy = ctx.changes ? (altAt(ctx, t + 1 / 30, H) - altAt(ctx, t - 1 / 30, H)) * 15 : 0;   // px/s, + rising
      const airK = smooth(alt / 25);
      const fly = (style, hz, ph0) => { const bt = beat((since - (ph0 || 0)) * hz, style); wingSet(p, bt, 1); p.lift = bt.lift; return bt; };
      if (state === 'perch') {
        const pr = prevOf(ctx, t - since);
        // raptor head: quick turns, then still
        const n = Math.floor(t / 1.3), e = t - n * 1.3;
        p.head = lerp((hash(n + 1) - 0.5) * 30, (hash(n + 2) - 0.5) * 30, smooth(e / 0.12));
        p.lift = 0.15 * Math.sin(t * 2);
        if (alt > 2) { fly('hover', 3.2); p.pitch = 40; p.reach = 0.8; p.cup = 0.5; p.fan = 1; }
        else if (pr && pr.state === 'land' && since < 1.6) {
          const amp = 1 - smooth(since / 1.0), bt = beat(since * 3.4, 'settle');
          const k = 1 - smooth((since - 0.7) / 0.8);
          wingSet(p, Object.assign({}, bt, { e: lerp(10, bt.e, amp) }), k);
          p.crouch = 0.6 * win(since, 0, 0.05, 0.2, 0.6); p.pitch = 48 - 12 * win(since, 0, 0.05, 0.2, 0.7); p.fan = 0.2 + 0.6 * k; p.toes = 0;
        }
      } else if (state === 'takeoff') {
        const crouch = win(since, 0, 0.28, 0.3, 0.42), push = smooth((since - 0.3) / 0.15);
        p.crouch = crouch; p.pitch = lerp(48, 62, crouch) - 30 * push;
        // the wings open and rise during the crouch, then heavy power strokes
        const open = smooth(since / 0.3);
        wingSet(p, { e: 80, ph: 30, pf: -20, pm: 30, spread: 0.6 }, open);
        if (since > 0.3) { fly('power', 3.0, 0.3); }
        p.tuck = smooth((since - 0.45) / 0.4); p.head = -10 * crouch; p.fan = 0.8; p.tailP = -15 * crouch;
      } else if (state === 'fly' || state === 'flap' || state === 'glide' || state === 'land') {
        const climb = clamp(vy / 120, -1, 1);
        if (state === 'flap') {
          if (alt > 2) { fly('hover', 3.2); p.pitch = 38; p.reach = 0.3; p.fan = 0.9; p.tuck = 0.5; }
          else { fly('power', 2.6); p.pitch = 55; p.lift = 0; p.crouch = 0.2; }
        } else if (state === 'fly') {
          const bt = fly(climb > 0.2 ? 'power' : 'cruise', lerp(2.3, 2.9, clamp(climb, 0, 1)));
          p.pitch = 4 + 18 * clamp(climb, -0.5, 1) + 3 * bt.lift; p.tuck = 1; p.fan = 0.3;
          p.roll = 10 * clamp(climb, -1, 1) * Math.sin(TAU * 0.4 * since);
        } else {
          // glide (and the start of a landing): wings held out, small corrections, a slow bank
          const cor = Math.sin(TAU * 0.8 * t), cor2 = Math.sin(TAU * 1.3 * t + 1);
          wingSet(p, { e: 10 + 3 * cor, ph: 20, pf: -6 + 3 * cor2, pm: 8 + 5 * cor2, spread: 1 }, 1);
          p.pitch = -4 + 3 * cor; p.tuck = 1; p.fan = 0.4 + 0.15 * cor2;
          p.roll = 16 * Math.sin(TAU * 0.3 * since); p.tailP = 6 * cor;
          if (state === 'land') {
            const m = (ctx.moves || []).find(o => Math.abs(o.t0 - (t - since)) < 1e-6);
            const dist = m ? Math.abs(m.to[0] - m.from[0]) : 1, s = m && ctx.path && dist > 0.5 ? clamp(Math.abs(ctx.path(t).x - m.from[0]) / dist, 0, 1) : clamp(since, 0, 1);
            const k = smooth((s - 0.5) / 0.38);
            // flare: rear back, wings forward and cupped with braking flutters, tail fanned down, legs forward
            const br = beat(since * 4, 'settle');
            wingSet(p, { e: lerp(28, br.e + 20, 0.5 * k), ph: -6, pf: -30, pm: -8, spread: 1 }, k);
            p.pitch = lerp(p.pitch, 55, k); p.roll *= 1 - k; p.cup = k; p.fan = lerp(p.fan, 1, k); p.tailP = lerp(0, -40, k);
            p.tuck = 1 - smooth((s - 0.45) / 0.25); p.reach = k; p.toes = k; p.head = -lerp(0, 40, k) * 0.5;
          }
        }
        if (state !== 'land' && state !== 'flap') p.reach = 0;
      }
      p.legK = 1 - airK;
      return p;
    }

    // ---- render ----
    function render(p, t, env) {
      const bl = b.body, bd = b.depth;
      const base = p.alt + 6 * p.lift * smooth(p.alt / 30);
      const legLen = b.leg * (1 - 0.45 * p.crouch);
      const pitch = p.pitch, u = dirv(pitch), n = dirv(pitch + 90);
      // body centre: above the feet when standing; the legs fold away in the air
      const BC = [-0.06 * bl * Math.cos(pitch * D2R), -base - legLen - 0.28 * bd];
      const at = (s, h) => add(add(BC, u, s * bl), n, h * bd);
      // 3D wing -> screen: body frame (forward, up, toward the camera), seen a little from the front and above
      const roll = p.roll * D2R;
      const proj = (o, v) => { const y = v[1] * Math.cos(roll) - v[2] * Math.sin(roll), z = v[1] * Math.sin(roll) + v[2] * Math.cos(roll);
        return add(add(add(o, u, v[0] - 0.36 * z), n, y - 0.16 * z), [0, 0]); };
      function wing(side) {
        const e = p.e * D2R, d = [0, Math.sin(e), side * Math.cos(e)];
        const v = phi => { const a = phi * D2R; return [-Math.sin(a), Math.cos(a) * d[1], Math.cos(a) * d[2]]; };
        const mul = (q, k) => q.map(x => x * k), plus = (q, r) => q.map((x, i) => x + r[i]);
        const S3 = [0, 0, 0], E3 = plus(S3, mul(v(p.ph), b.wing[0])), W3 = plus(E3, mul(v(p.pf), b.wing[1])), T3 = plus(W3, mul(v(p.pm), b.wing[2]));
        const S = at(0.16, 0.28), pr = q => proj(S, q);
        const cup = [0, -0.45 * p.cup, 0];
        const norm = q => { const l = Math.hypot(...q) || 1; return q.map(x => x / l); };
        const prim = [], sec = [];
        const np = 6, sp = 0.35 + 0.65 * p.spread;
        for (let k = 0; k < np; k++) {   // primaries from the wing tip inward, fanning toward the tail
          const root = plus(W3, mul(plus(T3, mul(W3, -1)), 1 - k / np));
          const dir = norm(plus(v(p.pm + (6 + 15 * k) * sp), cup));
          prim.push([pr(root), pr(plus(root, mul(dir, b.primary * (1 - 0.07 * k))))]);
        }
        for (let k = 0; k <= 4; k++) {   // secondaries along the forearm, then tertials by the body
          const root = k < 4 ? plus(W3, mul(plus(E3, mul(W3, -1)), k / 4)) : plus(E3, mul(plus(S3, mul(E3, -1)), 0.6));
          const dir = norm(plus(v(lerp(p.pf + 95, 90, 0.5)), mul(cup, 0.5)));
          sec.push([pr(root), pr(plus(root, mul(dir, b.secondary * (k < 4 ? 1 : 0.8))))]);
        }
        return { S, E: pr(E3), W: pr(W3), T: pr(T3), prim, sec };
      }
      const drawWing = (Wg, far) => {
        const cov = far ? C.bodyDark : C.body, fl = far ? C.flightDark : C.flight;
        let o = '';
        const outline = [Wg.S, Wg.E, Wg.W, Wg.T].concat(Wg.prim.map(q => q[1]), Wg.sec.map(q => q[1]), [add(Wg.S, u, -0.3 * bl)]);
        o += poly(outline.slice(0, 4).concat(Wg.prim.slice(3).map(q => q[1]), Wg.sec.map(q => q[1]), [add(Wg.S, u, -0.3 * bl)]), fl);
        for (const q of Wg.prim) o += feather(q[0], q[1], 0.17 * b.primary, fl);   // the separate fingers at the tip
        for (const q of Wg.sec) o += feather(q[0], q[1], 0.3 * b.secondary, fl);
        // coverts: the front half of the wing, body coloured
        const mid = i => [lerp(Wg.sec[i][0][0], Wg.sec[i][1][0], 0.45), lerp(Wg.sec[i][0][1], Wg.sec[i][1][1], 0.45)];
        o += poly([Wg.S, Wg.E, Wg.W, [lerp(Wg.W[0], Wg.T[0], 0.55), lerp(Wg.W[1], Wg.T[1], 0.55)], mid(0), mid(2), mid(4), add(Wg.S, u, -0.25 * bl)], cov);
        return o;
      };
      const near = wing(1), far = wing(-1);
      // legs: standing, tucked back under the tail, or reaching forward to land
      const hip = at(-0.02, -0.3);
      const tuckFoot = add(hip, u, -0.5 * bl), reachFoot = add(hip, [0.55 * b.leg, 0.75 * b.leg]);
      let foot = [lerp(tuckFoot[0], 0, p.legK), lerp(tuckFoot[1], 0, p.legK)];
      foot = [lerp(foot[0], reachFoot[0], p.reach), lerp(foot[1], reachFoot[1], p.reach)];
      if (foot[1] > 0) foot[1] = 0;
      if (spec.v2 && g.CharBody && g.CharBody.wild) {
        const TR2 = at(-0.48, 0.05), td2 = pitch + 180 + p.tailP;
        return g.CharBody.wild.eagle(spec, p, { at, bd, bl, near, far, hip, foot, knee: f => twoBone(hip, f, 0.5 * b.leg, 0.62 * b.leg, 1)[0], leg: b.leg, tw: b.tail, pw: b.primary, sw: b.secondary,
          tail: [-2, -1, 0, 1, 2].map(k => [TR2, add(TR2, dirv(td2 + k * (4 + 7 * p.fan)), b.tail)]), NC: at(0.5, 0.18), ha: pitch * 0.35 + p.head, head: b.head }, Object.assign({ t }, env));
      }
      const drawLeg = (dx, col, colD) => {
        const f = [foot[0] + dx, foot[1]], [kn] = twoBone(hip, f, 0.5 * b.leg, 0.62 * b.leg, 1);
        let o = limb(hip, kn, 0.42 * bd, 0.22 * bd, colD) + limb(kn, f, 0.09 * bd, 0.08 * bd, col);
        const open = 0.4 + 0.6 * p.toes;
        for (const a of [-12 - 30 * open, 8 + 10 * open, 180 + 10 - 20 * open]) {
          const d = dirv(a), q = add(f, d, 0.32 * b.leg * (a > 90 ? 0.6 : 1));
          o += limb(f, q, 0.06 * bd, 0.05 * bd, col) + limb(q, add(q, dirv(a - 70), 0.08 * b.leg), 0.05 * bd, 0.02 * bd, C.claw);
        }
        return o;
      };
      // tail fan
      const TR = at(-0.48, 0.05), td = pitch + 180 + p.tailP;
      let tail = '';
      for (let k = -2; k <= 2; k++) tail += feather(TR, add(TR, dirv(td + k * (4 + 7 * p.fan)), b.tail), 0.38 * b.tail, k < 0 ? C.tailDark : C.tail);
      // body
      const bodyPts = [at(0.5, 0.05), at(0.42, 0.42), at(0.1, 0.5), at(-0.3, 0.32), at(-0.52, 0.08), at(-0.4, -0.2), at(-0.05, -0.48), at(0.3, -0.45), at(0.5, -0.2)];
      // head on a short neck; a raptor keeps its head nearly level
      const NC = at(0.5, 0.18), ha = pitch * 0.35 + p.head, s = b.head;
      const kit = { r1, P2, blob, limb, feather, dirv, lerp, C, B: b };
      const headSvg = spec.head ? spec.head(p, b, C, kit) : `<circle cx="${r1(0.4 * s)}" cy="0" r="${r1(0.5 * s)}" fill="${C.head}"/>`;
      let o = '';
      o += drawWing(far, true);
      o += drawLeg(3, C.beakDark, C.bodyDark) + tail;
      o += blob(bodyPts, C.body);
      o += blob([at(0.5, 0.06), at(0.42, 0.36), at(0.3, 0.3), at(0.32, -0.1), at(0.46, -0.18)], C.head);   // pale neck ruff
      o += `<g transform="translate(${P2(NC)}) rotate(${r1(-ha)})">${headSvg}</g>`;
      o += drawLeg(0, C.beak, C.body);
      o += drawWing(near, false);
      return o;
    }

    return { name: spec.name || 'eagle', look: spec.v2 ? 'v2' : 'classic', height: Math.round(standH + 0.8 * b.body), initial: 'perch', blend: 0.25, turnView: !!spec.v2, turnTime: 0.4, flier: true, body: b,
      states, pose, render, ease: g.CharQuad ? g.CharQuad.easeFor({ ramp: 0.7 }) : undefined, altAt: (ctx, t) => altAt(ctx, t, H),
      draw: (t, state, since) => render(pose(state, since, t, {})) };
  }

  const CharWing = { make, beat, altAt, STYLES };
  g.CharWing = CharWing;
  if (typeof module !== 'undefined' && module.exports) module.exports = CharWing;
})(typeof globalThis !== 'undefined' ? globalThis : this);
