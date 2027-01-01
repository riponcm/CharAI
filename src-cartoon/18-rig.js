// Optional pass over fitted cartoon poses. Work entirely in the character's
// local coordinates so the same rig can face either way and scrub in time.
const MotionRig = (() => {
  const shift = (p, dx, dy) => [p[0] + dx, p[1] + dy];
  const contact = a => a.tied || a.gw || a.join || a.item || a.grip;

  // A second bend control gives the ribs and pelvis opposing curves. Width
  // is the projected cross section of an ellipse, not the joint separation.
  function trunkAt(p, B) {
    const r = p.rig, Q = trunk(p.hip, p.neck, p.bend, B.wide);
    return (u, v) => {
      const t = clamp(v), ribs = E.io(t);
      return Q(u * lerp(r.waist, r.chest, ribs) + r.curve * 10 * t * (1 - t) * (2 * t - 1), v);
    };
  }

  function apply(C, source, t = 0, o = {}) {
    const B = props(C), p = { ...source }, locks = o.locks || [];
    const traveling = o.locomotion, seated = p.legN.sit || p.legF.sit;
    const body = !locks.includes('torso'), lower = !seated && !locks.includes('legs');
    const touch = p.fl?.lip || p.armF.sip || /^(drink|think|listen|whisper|playflute|sitflute)$/.test(o.action || p.name);
    const head = !locks.includes('head') && !touch;
    const v = clamp(o.view ?? .5), yaw = Math.PI * .5 * v;
    const side = Math.sin(yaw), spread = Math.cos(yaw);
    const power = clamp(o.intensity ?? 1), moving = traveling ? 0 : power;
    const rig = p.rig = {
      waist: body ? Math.hypot(spread, .86 * side) : 1,
      chest: body ? Math.hypot(spread, .73 * side) : 1,
      curve: 0, correctives: o.correctives !== false
    };
    const Q0 = trunk(p.hip, p.neck, p.bend || 0, B.wide);
    const arms = ['armN', 'armF'].map((key, i) => {
      const a = p[key], sign = i ? 1 : -1, y = .88 + (a.lift || 0);
      const old = Q0(sign * (55 - (p.tw || 0)), y);
      const locked = locks.includes(i ? 'far' : 'near');
      const up = E.io(clamp(.78 - (a.w[1] - old[1]) / (205 * B.arm)));
      const reach = clamp((a.w[0] - old[0]) / (180 * B.arm), -1, 1);
      return { key, sign, locked, old, y, up, reach };
    });
    const [n, f] = arms;
    const drive = moving * (n.up * n.reach + f.up * f.reach);
    const tilt = moving * (f.up - n.up);
    // Breathing and follow through are functions of time, never frame deltas.
    // For a cyclic stride the caller can supply a normalized phase.
    const wave = traveling ? (o.phase ?? 0) * 4 * Math.PI : t * 2.18;
    const follow = o.secondary === false || (traveling && o.phase == null) ? 0 : power;
    const inhale = traveling ? 0 : follow * Math.sin(wave);
    if (body && !touch) {
      if (lower && !traveling) p.hip = shift(p.hip, (-6 * drive + 3 * tilt) * B.wide, 0);
      if (head) p.neck = shift(p.neck, (9 * drive + 3 * tilt) * B.torso, -2.6 * inhale * B.torso);
      p.bend = (p.bend || 0) + (4 * drive - 3 * tilt) * B.torso;
      rig.curve = -4 * drive + 4 * tilt + .8 * inhale;
    }
    if (head) {
      const h = p.head = { ...p.head };
      h.yaw = clamp(v + .48 * ((h.yaw ?? .6) - (traveling ? .74 : .6)), -1, 1);
      h.profile = E.io(clamp((Math.abs(h.yaw) - .68) / .29));
      h.tilt = (h.tilt || 0) - 1.8 * tilt - .55 * inhale;
      h.ring = (h.ring || 0) + 3.5 * follow * Math.sin(wave - .86) - 2 * tilt;
    }
    if (o.secondary !== false) {
      p.wind = (p.wind || 0) + 4 * follow * Math.sin(wave - .62) - 5 * drive;
      p.sash = (p.sash || 0) + 7 * follow * Math.sin(wave - 1.25) - 9 * drive;
    }
    const Q = trunkAt(p, B);
    for (const { key, sign, locked, old, y, up, reach } of arms) {
      const leg = sign < 0 ? 'legN' : 'legF';
      rig[leg] = lower ? Q(sign * (34 * lerp(1, .25, 1 - spread) / rig.waist), -.06 + sign * .009 * tilt)
        : Q0(sign * 34, -.06);
      if (locked) { rig[key] = old; continue; }
      const a = p[key] = { ...p[key] };
      const rise = body ? moving * .042 * up : 0;
      const u = sign * (55 * lerp(.12, 1, spread) - (p.tw || 0)) / rig.chest;
      const S = rig[key] = body ? Q(u + 9 * moving * reach * up, y + rise) : old;
      if (!a.grip && !a.join && !a.item && !a.gw && !(o.target && sign > 0)) {
        // Carry a relaxed arm with its socket. Keep the reach of a high
        // gesture in screen space. A runner's swing is entirely shoulder local.
        const free = 1 - clamp(a.tied || 0);
        const k = free * (traveling ? 1 : 1 - .74 * up);
        a.w = shift(a.w, k * (S[0] - old[0]), k * (S[1] - old[1]));
        // The thumb needs space beside the nose in a profile wave. Move
        // the clavicle forward as well, keeping the hand on its authored arc.
        if (sign > 0 && body && (o.action || p.name) === 'wave') {
          const clear = 29 * B.head * up * side * side * free;
          S[0] += .45 * clear;
          a.w[0] += clear;
        }
        a.depth = 1 - sign * side * .045 * free;
        if (!traveling && rig.correctives) {
          const shorten = .09 * up * side * (1 - Math.abs(reach)) * power * free;
          a.l1 *= 1 - shorten * .55;
          a.l2 *= 1 - shorten;
        }
      }
    }
    return p;
  }

  // Resolve projected lengths after flute and two-hand targets have been
  // evaluated. Recover the unprojected length before moving a free wrist.
  function reach(a, l1, l2) {
    const d = len(sub(a.w, a.s)), reach = l1 * a.l1 + l2 * a.l2;
    const target = contact(a) ? d + 1 : Math.min(d + 1, l1 + l2);
    if (reach > 0 && reach < target) {
      a.l1 *= target / reach;
      a.l2 *= target / reach;
    }
  }

  // Split contours at hinge joints. A single spline around a folded elbow
  // turns inside out. Two overlapping, rounded caps keep a solid silhouette.
  function flexion(a, b, c) {
    const u = sub(a, b), v = sub(c, b);
    return clamp(.5 + .5 * (u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v) || 1));
  }
  function armPath(a, m) {
    const { s, e, w } = a, k = flexion(s, e, w);
    const T = tube([[...s, 29 * m], [...mix(s, e, .48), (26 + 3 * k) * m], [...e, 23 * m]]);
    T.addPath(tube([[...e, 23.5 * m], [...mix(e, w, .32), (22 + 1.5 * k) * m],
      [...mix(e, w, .78), 16.5 * m], [...w, 13.8 * a.hs]]));
    return T;
  }
  function crease(a, m) {
    const { s, e, w } = a, k = E.io(clamp((flexion(s, e, w) - .12) / .5));
    if (!k) return;
    const u = sub(s, e), v = sub(w, e), D = len(u) || 1, F = len(v) || 1;
    const p = (x, y) => shift(e, m * (x * u[0] / D + y * v[0] / F), m * (x * u[1] / D + y * v[1] / F));
    inside(a.T, null, () => ink([p(22, 16), p(12, 17), p(6, 20)], 3.8 * k, SKD));
  }
  function trousers(q, e, m) {
    const { h, k, a } = q, bend = flexion(h, k, a);
    const T = tube([[...h, 46 * m], [...mix(h, k, .52), 43 * m], [...k, (37 + 3 * bend) * m]]);
    const calf = tube([[...k, 37 * m], [...mix(k, a, .38), (36 + 2 * bend) * m], [...e, 34 * m]], { flat1: 1 });
    T.addPath(calf);
    return Object.assign(T, { hem: calf.hem, dir: calf.dir });
  }
  // At the instant the toes cross the camera the drawing must be symmetric.
  // Interpolate only the compressed part of the turn, keeping the sole down.
  function turnFoot(S, t) {
    if (!S.points) return S;
    const left = [[-35, -24], [-37, 4], [-46, 26], [-55, 46], [-47, 62], [-19, 65]];
    const front = left.concat(left.slice().reverse().map(([x,y]) => [-x,y]));
    const path = blob(S.points.map((point, i) => mix(front[i], point, E.io(t))));
    return { path, c: S.c, over(C) {
      inside(path, null, () => {
        if (S.c) {
          fill(poly([[-70, 52], [140, 52], [140, 80], [-70, 80]]), C.shoe.sole || C.shoe.c);
          line(curve([[-70, 52], [110, 52]]), 3.6);
        } else {
          g.globalAlpha *= t;
          S.over(C);
        }
      });
    } };
  }
  return { apply, trunkAt, reach, armPath, crease, trousers, turnFoot };
})();
