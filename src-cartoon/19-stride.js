// Cartoon motion uses a step clock. Each integer marks a footfall. The body
// travels in character space, while the sole pivots stay fixed in world space.
const MotionStride = (() => {
  const actions = ['walk', 'run', 'jump'];
  const smooth = x => E.io(clamp(x));
  const key = (t, label) => ({ t, label });
  function plan(C, action, o) {
    if (!actions.includes(action)) throw Error('No stride called ' + action);
    const B = props(C), st = fit(C, POSES.stand), run = action === 'run', jump = action === 'jump';
    MotionRig.stance(st, o);
    const D = Math.max(0, o.distance ?? (jump ? 360 : 1300)) / B.scale;
    const strength = clamp(o.intensity ?? .75), mood = o.emotion || 'calm';
    const walk = gaitOf(C, ({ nervous: 'hurry', confident: 'proud', surprised: 'happy' })[mood] || (GAIT[mood] ? mood : 'calm'));
    const faceName = ({ nervous: 'worried', confident: 'happy' })[mood] || (FACES[mood] ? mood : 'calm');
    const L = 290 * B.leg, energy = .63 + .5 * strength;
    const step = L * (run ? (1.03 + .12 * strength) * clamp(walk.step / .6, .85, 1.07) : clamp(walk.step, .28, .72));
    const n = Math.max(run ? 4 : 2, 2 * Math.ceil((D / step + .5) / 2));
    const tau = (run ? .33 * Math.sqrt(B.leg) * clamp(walk.tau / .6, .88, 1.2) : walk.tau) / Math.sqrt(energy);
    const pre = .2, end = n + 1, natural = jump ? 1.42 * Math.sqrt(B.leg) : pre + end * tau + .26;
    const T = o.duration > 0 ? o.duration : natural;
    // Integrate a trapezoidal speed profile. Both ends have zero velocity.
    function root(q) {
      const u = clamp(q, 0, end), z = Math.min(u, end - u);
      const x = D * (z < 1.5 ? z * z / 3 : z - .75) / (end - 1.5);
      return u > end / 2 ? D - x : x;
    }
    const stance = run ? .64 : 1.18;
    // The feet travel on separate tracks head-on and overlap in profile.
    // Keep a minimum projected sole length for the heel-to-toe roll.
    const front = Math.cos((o.view ?? 1) * Math.PI / 2);
    const lane = (18 + 22 * front * front) * B.wide;
    const width = 1 - .38 * front * front;
    return { B, st, run, jump, D, strength, mood, walk, faceName, L, energy, n, tau, pre, end, natural, T, root, stance, lane, width };
  }
  const jumpKeys = [[0, 'Prepare'], [.19, 'Load'], [.31, 'Take-off'], [.51, 'Apex'], [.71, 'Land'], [.79, 'Absorb'], [.91, 'Recover'], [1, 'Settle']];
  const phases = run => run
    ? [[0, 'Contact'], [.22, 'Compression'], [.49, 'Push-off'], [.64, 'Flight']]
    : [[0, 'Contact'], [.18, 'Down'], [.5, 'Passing'], [.8, 'Rise']];
  function keys(C, action, o = {}) {
    const P = plan(C, action, o);
    if (P.jump) return jumpKeys.map(([f, name]) => key(f * P.T, name));
    const time = q => (P.pre + P.tau * q) / P.natural * P.T;
    const out = [key(0, 'Prepare'), key(time(0), 'Launch')];
    for (let k = 1; k <= P.n; k++) {
      for (const [q, name] of phases(P.run)) {
        if (k === P.n && q > .22) break;
        out.push(key(time(k + q), name + (k % 2 ? ' near' : ' far')));
      }
    }
    return [...out, key(time(P.end), 'Close'), key(P.T, 'Settle')];
  }

  // The toe pivot is near the end of the drawing. BALL is farther back
  // than the tip, so hinging there would push the toes through the floor.
  function planted(P, f, base, angle, width) {
    const scale = P.B.foot, up = f ? -4 * P.B.leg : 0;
    const r = RAD * angle, pivot = angle > 0 ? 94 : HEEL;
    const dx = pivot * width * scale, dy = GROUND * scale;
    return { x: base + dx * (1 - Math.cos(r)) + dy * Math.sin(r),
      y: up - dx * Math.sin(r) - dy * Math.cos(r), r: angle, w: width,
      contact: angle > 0 ? 'toe' : angle < 0 ? 'heel' : 'flat',
      anchor: [base + (angle ? dx : 0), up] };
  }
  function foot(P, f, u) {
    const { B, st, n, end, stance, root, run, energy, walk, L, D } = P;
    const leg = f ? st.legF : st.legN;
    const restWidth = leg.foot.w * leg.foot.dir;
    const first = 1 + f;
    // Previous and next contacts of this foot, with the last one held.
    const k = first + 2 * Math.floor((u - first) / 2);
    const off = k < 1 ? (f ? (run ? 1.02 : stance) : 0) : k >= n ? Infinity : k + stance;
    function support(at, q) {
      if (at < 1 || at >= n) return planted(P, f, leg.a[0] + (at < 1 ? 0 : D), 0, restWidth);
      const base = root(at + stance * (run ? .35 : .47)) + (f ? 1 : -1) * P.lane;
      const phase = (q - at) / stance;
      const roll = run ? 32 : clamp(walk.roll, 17, 42);
      const strike = run ? 10 : walk.strike;
      return planted(P, f, base, roll * smooth((phase - .62) / .38) - strike * smooth(1 - phase / .28), P.width);
    }
    if (u < off) return support(k, u);
    const a = support(k, off), b = support(k + 2, k + 2);
    const z = clamp((u - off) / (k + 2 - off));
    const main = k > 0 && k + 2 < n;
    const h = smooth(z), lift = Math.sin(Math.PI * z);
    let x = lerp(a.x, b.x, h), y = lerp(a.y, b.y, h);
    let r = lerp(a.r, b.r, smooth((z - .08) / .84));
    if (run && main) {
      // The heel folds up behind the thigh. Only then does the knee lead
      // the ankle forward. A small late reach lets the foot brake for impact.
      const reach = clamp(D / ((end - 1.5) * L), .28, 1.15);
      x += L * reach * lift * (-.33 * Math.sin(z * 2 * Math.PI) - .12);
      y -= L * energy * lift * (.39 + .12 * Math.cos(z * Math.PI));
      r += 39 * Math.sin(2 * Math.PI * z) * lift;
    } else {
      y -= B.leg * lift * (run ? 52 : clamp(walk.lift, 18, 60)) * energy;
      r += (run ? 12 : 5) * Math.sin(2 * Math.PI * z);
    }
    return { x, y, r, w: lerp(a.w, b.w, h), contact: 'air', anchor: null };
  }
  function finish(P, x, p, feet, phase, cycle) {
    const { B } = P, contacts = {}, anchors = {};
    for (const [f, name, side] of [[0, 'legN', 'near'], [1, 'legF', 'far']]) {
      const q = feet[f];
      p[name] = { ...p[name], a: [q.x - x, q.y], foot: { dir: 1, w: q.w, rot: q.r } };
      contacts[side] = q.contact;
      anchors[side] = q.anchor ? [q.anchor[0] - x, q.anchor[1]] : null;
    }
    return { p, x: x * B.scale, phase, contacts, anchors, cycle };
  }
  function torso(P, feet, x, gain, drop, lean, bend, twist, tilt) {
    const { B, st, faceName, strength } = P;
    const p = { ...st, hip: [0, st.hip[1] + drop * B.leg], bend: bend * B.torso, tw: twist,
      pleat: 1 - gain, neck: [0, 0] };
    const dx = lerp(st.neck[0], lean * B.torso, gain);
    const dy = -Math.sqrt(Math.max(0, (st.neck[1] - st.hip[1]) ** 2 + st.neck[0] ** 2 - dx ** 2));
    // Lower the pelvis if either target needs more reach. Keep the planted
    // sole fixed in world space, including at the end of a long step.
    const Q = trunk(p.hip, [dx, p.hip[1] + dy], p.bend, B.wide);
    let delta = 0;
    for (const [f, q] of feet.entries()) {
      const h = Q(f ? 34 : -34, -.06);
      const span = Math.sqrt(Math.max(0, (287 * B.leg) ** 2 - (q.x - x - h[0]) ** 2));
      delta = Math.max(delta, q.y - h[1] - span);
    }
    p.hip[1] += delta * gain;
    p.neck = [dx, p.hip[1] + dy];
    const target = V(st.head, face(faceName).head);
    p.head = mixP(st.head, target, gain * (.45 + .55 * strength));
    p.head.yaw += gain * .18;
    p.head.tilt += tilt;
    return p;
  }
  function arm(P, p, f, gain, upper, flex, turn, shape, lift) {
    const { B, st } = P, n = f ? 'armF' : 'armN', side = f ? 1 : -1;
    const a = st[n], rest = trunk(st.hip, st.neck, 0, B.wide)(side * 55, .88);
    const S = trunk(p.hip, p.neck, p.bend, B.wide)(side * (55 - p.tw), .88 + lift);
    const u = RAD * upper, v = RAD * (upper + flex);
    const offset = mix(sub(a.w, rest), [
      B.arm * (106 * Math.sin(u) + 104 * Math.sin(v)),
      B.arm * (106 * Math.cos(u) + 104 * Math.cos(v))
    ], gain);
    p[n] = { ...a, lift, stride:{gain,upper:u,fore:v}, w: [S[0] + offset[0], S[1] + offset[1]],
      dir: lerp(a.dir, 1, gain), turn: lerp(a.turn, turn, gain),
      roll: lerp(a.roll, f ? 48 : 154, gain), hand: mixP(a.hand, H[shape], gain) };
  }
  function stride(P, t) {
    const { run, pre, end, natural, tau, root, n, walk, energy, mood } = P;
    const u = (t - pre) / tau + 1e-10, x = root(u);
    const feet = [foot(P, 0, u), foot(P, 1, u)];
    const gain = smooth(t / (pre + .5 * tau)) * smooth((natural - t) / (.26 + .7 * tau));
    const pace = smooth(u / 1.25) * smooth((end - u) / 1.25);
    const cycle = ((u + 1) % 2 + 2) % 2 / 2;
    const armTime = clamp(u, 0, end) - 1;
    const swing = -Math.cos((armTime - .04) * Math.PI);
    const compression = .5 + .5 * Math.cos((u - .23) * 2 * Math.PI);
    const brake = Math.sin(Math.PI * clamp((u - n + .55) / 1.55));
    const prep = Math.sin(Math.PI * clamp(t / (pre + .5 * tau))) ** 2;
    const drop = run ? (3 + 49 * compression) * pace + 24 * prep + 27 * brake
      : (8 + (10 + walk.dip) * compression) * pace + 9 * prep + 7 * brake;
    const lean = run ? 43 * energy + walk.lean * .4 - 47 * brake : walk.lean + 5 - 10 * brake;
    const p = torso(P, feet, x, gain, drop, lean, -4 * gain, 13 * swing * gain,
      (run ? 2 : 0) * gain + 1.1 * pace * Math.sin((u - .11) * 2 * Math.PI));
    // Shift toward the far leg before the near foot leaves the floor.
    // Change support across contact, then settle into the final two-foot base.
    const loading = smooth(t / pre) * (1 - smooth((u - .15) / .78));
    const settle = smooth((u - n + .15) / .38) * (1 - smooth((u - n - .28) / .93));
    const weight = Math.cos(Math.PI * (u - (run ? .32 : .51)));
    const rhythm = smooth((u - .15) / .78) * (1 - smooth((u - n + .15) / .38));
    p.support = loading + (.98 * weight * rhythm + settle) * (run ? .54 : 1);
    for (const f of [0, 1]) {
      const sign = f ? -1 : 1, s = sign * swing;
      const late = -sign * Math.cos((armTime - .14) * Math.PI);
      const upper = run ? -26 + 54 * s * energy : -6 + walk.amp * s * energy;
      const flex = run ? 76 + 19 * late : clamp(walk.flex + walk.flexF * Math.max(0, late), 13, 58);
      arm(P, p, f, gain, upper, flex, 7 * (late - s), mood === 'angry' ? 'fist' : run ? 'loose' : 'easy', .015 * s * gain);
    }
    p.wind = pace * ((run ? -32 : -11) + 6 * compression);
    p.sash = pace * ((run ? -99 : -32) + 12 * swing);
    p.head.ring = pace * 4 * Math.sin((u - .14) * 2 * Math.PI);
    const phase = u < 0 ? 'Prepare' : u < 1 ? 'Launch' : u >= end ? 'Settle' : u >= n ? 'Brake' :
      phases(run).filter(([at]) => u % 1 >= at).pop()[1];
    return finish(P, x, p, feet, phase, cycle);
  }
  function jump(P, u) {
    const { D, st, B, energy } = P;
    const air = u <= .31 + 1e-10 ? 0 : u >= .71 - 1e-10 ? 1 : (u - .31) / .4, arc = 4 * air * (1 - air), x = D * air;
    const gain = smooth(u / .18) * smooth((1 - u) / .18);
    const load = smooth(u / .19) * smooth((.31 - u) / .12);
    const absorb = smooth((u - .71) / .08) * smooth((.94 - u) / .15);
    const lift = 159 * energy * arc;
    const feet = [0, 1].map(f => {
      const leg = f ? st.legF : st.legN;
      const q = planted(P, f, leg.a[0] + x, 0, leg.foot.w * leg.foot.dir);
      if (air > 0 && air < 1) {
        q.y -= (lift + (f ? 70 : 38) * arc) * B.leg;
        q.x += arc * (f ? 36 : -63) * B.leg;
        q.r = (f ? 16 : -31) * arc;
        q.contact = 'air'; q.anchor = null;
      }
      return q;
    });
    // Match vertical velocity across launch and touchdown.
    const speed = 159 * energy * 4 / .4;
    const drop = u > .19 && u < .31 ? herm(77, 0, 0, -speed, .12, (u - .19) / .12)
      : u > .71 && u < .79 ? herm(0, 65, speed, 0, .08, (u - .71) / .08)
      : 77 * load + 65 * absorb - lift;
    const p = torso(P, feet, x, gain, drop,
      9 + 68 * load + 43 * absorb, -8 * (load + absorb), 0, 5 * load - 4 * arc + 4 * absorb);
    // Begin the backswing before the legs finish loading. Separating the
    // arm and pelvis peaks avoids a single large wrist step at lift-off.
    const back = smooth(u / .15) * smooth((.33 - u) / .18);
    const drive = smooth((u - .155) / .255) * smooth((.8 - u) / .25);
    for (const f of [0, 1]) arm(P, p, f, gain, -52 * back + (f ? 85 : 66) * drive + 26 * absorb,
      23 + 10 * drive, 7 * load - 11 * drive, 'soft', .055 * drive);
    p.wind = -25 * arc; p.sash = -56 * arc; p.head.ring = 8 * (absorb - load);
    return finish(P, x, p, feet, jumpKeys.filter(([at]) => u + 1e-10 >= at).pop()[1], u);
  }
  return { actions, keys, duration: (C, action, o = {}) => plan(C, action, o).T,
    sample(C, action, t, o = {}) {
      const P = plan(C, action, o), u = clamp(t / P.T);
      return P.jump ? jump(P, u) : stride(P, u * P.natural);
    } };
})();
