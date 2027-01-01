// A gesture is a pure function of local time. Fit the two drawings before
// moving between them, so the same action can use anybody's proportions.
const MotionAct = (() => {
  // Thumb opposition and finger flexion run from open (0) to closed (1).
  // Use the original joint chains as endpoints, including their unequal lengths.
  function shapeHand(curls, fan) {
    return {
      th: mixP(H.open.th, H.fist.th, clamp(curls[0])),
      f: H.palm.f.map((row, i) => mixP(row, H.fist.f[i], clamp(curls[i + 1]))),
      fan
    };
  }
  const hands = {
    ...H,
    running: shapeHand([.72, .56, .68, .76, .8], .25),
    tense: shapeHand([.88, .87, .91, .98, 1], .12),
    two: shapeHand([.85, 0, 0, .96, .98], 2.4),
    three: shapeHand([.92, .01, 0, .02, .96], 1.8),
    four: shapeHand([.98, 0, 0, .01, .03], 1.65),
    thumb: shapeHand([0, .9, .94, .97, .99], .12),
    phone: shapeHand([0, .9, .95, .92, 0], .85),
    promise: shapeHand([.91, .94, .97, .93, .03], .4),
    beckon: shapeHand([.48, .54, .92, .95, .99], .45),
    indicate: shapeHand([.55, .01, .3, .52, .58], 1.3),
    fan: shapeHand([.05, .04, .07, .08, .09], 2.8),
    stop: shapeHand([.28, 0, .01, .01, .01], 1.25),
    cradle: shapeHand([.3, .21, .31, .37, .42], .8),
    claw: shapeHand([.32, .43, .38, .42, .45], 2.45),
    droop: shapeHand([.5, .23, .3, .37, .46], .38),
    hook: shapeHand([.75, .48, .58, .64, .72], .54),
    pinch: { ...shapeHand([.63, .52, .54, .66, .8], .45),
      f: [[32, 63, 48], [39, 55, 26], [51, 66, 34], [59, 70, 39]],
      th: [[10, 12, 5], [29, 24, 15], [44, 26, 25], [56, 26, 32]] }
  };
  hands.ok = { ...hands.pinch, f: [hands.pinch.f[0], [8, 10, 4], [3, 6, 3], [2, 4, 2]], fan: 1.9 };

  // Peak drawing, active arms, arrival and release fractions, body weight
  // shift and vertical accent. Contacts do not overshoot.
  const actions = {
    wave:       ['wave',      'F',  .26, .73,  10,  9],
    point:      ['point',     'F',  .23, .74,  16,  7],
    explain:    ['explain',   'FN', .28, .72,   7,  8],
    sitexplain: ['sitexplain','N',  .19, .79,   0, 16],
    shrug:      ['shrug',     'NF', .28, .62,  -5, 10],
    cheer:      ['cheer',     'FN', .25, .73,   5, 12],
    think:      ['think',     'NF', .34, .76,  -9,  0],
    namaste:    ['namaste',   'NF', .29, .71,   0,  0],
    reach:      ['offer',     'F',  .26, .71,  19,  4],
    give:       ['giveboth',  'NF', .31, .72,  12,  4],
    drink:      ['drink',     'F',  .37, .66,   0,  0],
    surprise:   ['surprised', 'FN', .18, .61, -11, 13],
    listen:     ['listen',    'N',  .31, .73,  12,  0],
    heart:      ['heart',     'N',  .29, .76,  -7,  0],
    scold:      ['scold',     'NF', .25, .72,  12,  6],
    bow:        ['bow',       'NF', .37, .62,   0,  0],
    clap:       ['namaste',   'NF', .23, .75,   0,  0],
    whisper:    ['whisper',   'F',  .31, .74,   9,  0],
    bless:      ['bless',     'F',  .29, .73,   2,  5]
  };
  // Face drawing, speed of attack, accent, head tilt, change in spine height.
  const emotions = {
    calm: ['calm', 1, .75, 0, 0], happy: ['happy', .88, 1.2, -4, -4],
    sad: ['sad', 1.24, .3, 6, 10], angry: ['angry', .76, 1.1, 5, 4],
    nervous: ['worried', .91, .82, -6, 5], confident: ['sly', .93, .88, -3, -5],
    surprised: ['surprised', .71, 1.3, -7, -6]
  };
  function lookup(table, id, kind) {
    if (!Object.prototype.hasOwnProperty.call(table, id)) throw Error('Unknown ' + kind + ' ' + id);
    return table[id];
  }
  function duration(action, o = {}) {
    lookup(actions, action, 'gesture');
    const seconds = o.duration ?? 3.2;
    if (!(Number.isFinite(seconds) && seconds > 0)) throw Error('Gesture duration must be positive');
    return seconds;
  }
  function timing(action, o) {
    const d = duration(action, o), spec = actions[action];
    const mood = lookup(emotions, o.emotion ?? 'calm', 'emotion');
    const peak = spec[2] * mood[1], release = spec[3];
    return { d, spec, mood, prep: peak * .29, peak, settle: peak + .085, release };
  }
  function keys(action, o = {}) {
    const { d, prep, peak, settle, release } = timing(action, o);
    return [[0, 'Rest'], [prep, 'Anticipation'], [peak, 'Accent'], [settle, 'Settle'],
      [lerp(settle, release, .25), 'Hold'], [release, 'Release'], [1, 'Rest']]
      .map(([u, label]) => ({ t: u * d, label }));
  }
  const smooth = (u, a, b) => E.io(clamp((u - a) / (b - a)));
  const pulse = (u, a, b, c) => smooth(u, a, b) * (1 - smooth(u, b, c));
  const shoulder = (p, side, B) => trunk(p.hip, p.neck, p.bend, B.wide)(
    side === 'N' ? -55 : 55, .88 + p['arm' + side].lift);

  // Tween a signed bend, not the IK pole. As an elbow changes sides it
  // straightens, then folds on the other side without a one-frame inversion.
  function sweep(a, b, arm, start, end, pivot, B, u) {
    const arc = (z, s) => {
      const v = sub(z.w, s), l = 106 * z.l1, r = 104 * z.l2;
      const c = ((len(v) / B.arm) ** 2 - l * l - r * r) / (2 * l * r);
      return [Math.atan2(v[1], v[0]), z.dir * Math.acos(clamp(c, -1, 1))];
    };
    const [a0, f0] = arc(a, start), [a1, f1] = arc(b, end);
    const f = lerp(f0, f1, u), l = 106 * arm.l1 * B.arm, r = 104 * arm.l2 * B.arm;
    const max = l + r - 1, minFold = Math.acos((max * max - l * l - r * r) / (2 * l * r));
    const radius = Math.min(max, Math.sqrt(l * l + r * r + 2 * l * r * Math.cos(f)));
    const angle = lerp(a0, near(a1, a0), u);
    arm.dir = clamp(f / minFold, -1, 1);
    arm.w = [pivot[0] + radius * Math.cos(angle), pivot[1] + radius * Math.sin(angle)];
  }

  function configureHand(base, o) {
    const h = o.hand ? lookup(hands, o.hand, 'hand') : base;
    const fan = clamp(h.fan * (o.spread ?? 1), 0, 3.5);
    const curls = o.fingerCurl;
    if (!curls) return { ...h, fan };
    const x = shapeHand(Array.from({ length: 5 }, (_, i) => curls[i] ?? 0), fan);
    return { th: curls[0] == null ? h.th : x.th, fan,
      f: x.f.map((row, i) => curls[i + 1] == null ? h.f[i] : row) };
  }
  function articulate(a, b, weight) {
    const channel = (v, w, i) => v.map((n, j) => lerp(n, w[j], weight(.009 + i * .004 + j * .005)));
    return {
      fan: lerp(a.fan, b.fan, weight(.016)),
      th: a.th.map((row, i) => mixP(row, b.th[i], weight(.012 + i * .006))),
      f: a.f.map((row, i) => channel(row, b.f[i], i))
    };
  }

  // The rim follows the same three transforms as cradle() and HELD.cup.
  // Keep the same side of the hand visible from pickup to release.
  function sip(C, p, amount) {
    const a = p.armF, B = props(C), h = p.head, { at, ta } = headAt(p.neck, h, B);
    const lip = headPoint(h, B, at, ta, 93 * .92 * h.yaw + (h.mx || 0),
      30 * ((C.face?.h || 1) + 1) + 13.2 * h.pitch + .3 * h.jaw);
    const x = a.abs * RAD, y = a.ia * RAD;
    const dx = 50 * Math.cos(x) + 3 * Math.sin(x) - 29 * Math.cos(y) + 52 * Math.sin(y);
    const dy = 50 * Math.sin(x) - 3 * Math.cos(x) - 29 * Math.sin(y) - 52 * Math.cos(y);
    a.w = mix(a.w, [lip[0] - B.hand * dx, lip[1] - B.hand * dy], amount);
    a.sip = amount;
  }

  function sample(C, action, t, o = {}) {
    const { d, spec, mood, prep, peak, settle, release } = timing(action, o);
    const [drawing, active, , , shift, accent] = spec;
    const u = clamp(t / d), power = clamp(o.intensity ?? .75);
    const seated = action === 'sitexplain', cup = action === 'drink';
    const B = props(C), locked = part => o.locks?.includes(part);
    const start = fit(C, seated ? POSES.sit : cup
      ? V(POSES.hold, { armF: { w: [190, -484], abs: -174, sip: 0 } }) : POSES.stand);
    const rest = mixP(start, start, 0);
    if (!power || u === 0 || u === 1) return rest;

    const ease = o.ease || E.io;
    const ramp = (a, b) => clamp(ease(clamp((u - a) / (b - a))));
    const weight = lag => ramp(prep + lag, peak + lag) * (1 - ramp(release + lag, .95 + lag));
    const windup = pulse(u, 0, prep, peak);
    const accentBeat = pulse(u, prep, peak, settle);
    const hold = smooth(u, peak, settle) * (1 - smooth(u, release - .08, release));
    const timeHeld = clamp((u - peak) / (release - peak));
    const rhythm = (n, delay = 0) => hold * Math.sin(2 * Math.PI * (n * timeHeld - delay));
    const force = power * mood[2], body = weight(-prep * .55) * power;
    const lead = weight(-prep * .85) * power;
    const offset = shift * body;
    const target = V(POSES[drawing], {});
    if (cup) target.armF = { ...target.armF, grip: 'cradle', item: 'cup', abs: -168, ia: -24 };
    if (action === 'reach') target.armF = { ...target.armF, hand: hands.cradle, roll: 160, abs: 2 };
    if (action === 'clap') target.head = V(POSES.stand.head, FACES.happy);
    if (o.emotion && o.emotion !== 'calm' && !cup)
      target.head = V(target.head, V({ eye: EYE }, FACES[mood[0]]));
    const goal = fit(C, target);
    const p = mixP(start, goal, body);
    if (!locked('torso')) {
      p.neck[0] += B.torso * (offset - shift * windup * power * .35 + 2 * rhythm(1) * force);
      p.neck[1] += B.torso * (mood[4] * body + (action === 'cheer' ? 19 : 6) * windup * power - 3 * accentBeat * force);
      p.bend -= offset * B.torso * .31;
    } else { p.neck = rest.neck; p.bend = rest.bend; }
    if (!locked('legs') && !seated && !locked('torso')) {
      p.hip[0] += B.leg * (offset * .49 - shift * windup * power * .3);
      p.hip[1] += B.leg * windup * power * (action === 'cheer' ? 12 : 3);
    } else { p.hip = rest.hip; p.legN = rest.legN; p.legF = rest.legF; }
    if (!locked('head')) {
      p.head = mixP(start.head, goal.head, lead);
      p.head.tilt += mood[3] * body + force * (rhythm(1.2) - 2 * windup);
      p.head.pitch += force * (.11 * windup + .04 * rhythm(1.5));
      p.head.brow.up += force * (.36 * windup + .17 * accentBeat);
      if (o.blink !== false && o.blink !== 0 && action !== 'surprise' &&
          u >= peak + .008 && u < peak + Math.min(.065, .12 / d)) p.head.eye.shut = 1;
    } else p.head = rest.head;

    for (const side of ['N', 'F']) {
      const key = 'arm' + side, nearArm = side === 'N', sign = nearArm ? -1 : 1;
      const a = start[key], b = goal[key];
      if (locked(nearArm ? 'near' : 'far') || !active.includes(side)) {
        p[key] = rest[key];
        // A free resting wrist rides the moving rib cage. A hand resting on a
        // knee or a locked track must instead stay on its original mark.
        if (!locked(nearArm ? 'near' : 'far') && !p[key].tied) {
          const delta = sub(shoulder(p, side, B), shoulder(start, side, B));
          p[key].w = p[key].w.map((v,i) => v + delta[i]);
        }
        continue;
      }
      const prop = !!(b.item || b.grip || b.join || b.gw);
      const paired = ['clap', 'bow', 'namaste'].includes(action);
      const lag = active.indexOf(side) && !paired ? .013 : 0;
      const amplitude = prop || b.tied || o.target ? 1 : 1 - (1 - power) ** 2;
      const w = weight(lag), travel = w * amplitude;
      if (action === 'point' && o.target) {
        const s = shoulder(p, side, B), v = sub(o.target, s);
        const angle = Math.atan2(v[1], v[0]);
        const dist = clamp(len(v) - 98 * B.hand, 60 * B.arm, 208 * B.arm);
        b.w = [s[0] + Math.cos(angle) * dist, s[1] + Math.sin(angle) * dist];
        b.aw = 1; b.abs = angle / RAD; b.free = 0;
        if (!locked('head')) {
          p.head.eye.px = Math.cos(angle) * .75 * lead;
          p.head.eye.py = Math.sin(angle) * .75 * lead;
        }
      }
      const z = p[key] = mixP(a, b, travel);
      const follow = weight(lag + .012);
      z.roll = lerp(a.roll, near(b.roll * RAD, a.roll * RAD) / RAD, follow);
      z.abs = lerp(a.aw ? a.abs : b.abs, b.abs, follow);
      z.aw = lerp(a.aw, b.aw, follow);
      z.lift += (windup * .016 + .026 * weight(-prep * .4)) * power;
      if (a.dir !== b.dir) {
        sweep(a, b, z, shoulder(start, side, B), shoulder(goal, side, B), shoulder(p, side, B), B, travel);
      } else {
        z.w[0] += B.arm * (seated ? 24 : sign * 18) * Math.sin(Math.PI * travel);
        z.w[1] += B.arm * (u > release ? 17 : 10) * Math.sin(Math.PI * travel);
      }
      if (prop) {
        z.ia = -24 * pulse(u, peak - .06, settle, release + .05);
        sip(C, p, smooth(w, .62, 1));
        continue;
      }
      z.hand = articulate(a.hand, configureHand(b.hand, o), delay => weight(lag + delay));
      z.w[1] -= B.arm * accent * force * accentBeat;
      if (action === 'wave' || (action === 'scold' && !nearArm)) {
        z.w[0] += B.arm * force * 32 * rhythm(3);
        z.abs += force * 42 * rhythm(3, .06);
      } else if (action === 'explain' || seated) {
        const swing = rhythm(seated ? 1 : 1.5, nearArm ? .36 : 0);
        z.w[1] -= B.arm * force * (seated ? 4 : 15) * swing;
        z.abs -= force * 8 * swing;
      } else if (action === 'cheer') {
        z.w[1] += B.arm * force * 30 * rhythm(2, nearArm ? .1 : 0);
      } else if (action === 'clap') {
        const gap = hold * (1 - Math.cos(6 * Math.PI * timeHeld)) / 2;
        z.w[0] += sign * (gap * 76 * B.arm - 6 * B.hand * w);
        z.abs += sign * gap * 25;
      }
    }
    return p;
  }
  return { actions: Object.keys(actions), hands: Object.keys(hands), emotions: Object.keys(emotions), sample, keys, duration };
})();
