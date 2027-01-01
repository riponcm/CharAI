// Optional pass over fitted cartoon poses. Work entirely in the character's
// local coordinates so the same rig can face either way and scrub in time.
const MotionRig = (() => {
  const shift = (p, dx, dy) => [p[0] + dx, p[1] + dy];
  const contact = a => a.tied || a.gw || a.join || a.item || a.grip;

  // A free hand swings from its shoulder. Sample a signed movement curve
  // at successive delays (seconds) so scrubbing and playback agree. Build
  // the wrist target from two rotating bones for the existing IK pass.
  function followArm(a, socket, hip, B, far, drive, weight = 1) {
    if (weight <= 0 || contact(a)) return a;
    const upper = drive(.045), fore = drive(.115), wrist = drive(.18);
    const tilt = (socket[0] - hip[0]) / B.arm;
    const breadth = clamp((B.wide - B.arm) * 24 + .26 * (tilt + 30), -6, 10);
    const alpha = 124 + breadth + 17 * upper;
    const beta = Math.min(alpha - 14, 104 + breadth + 26 * fore + (far ? 5 : 0));
    const bone = (pt, angle, length) => shift(pt,
      Math.cos(angle * RAD) * length * B.arm, Math.sin(angle * RAD) * length * B.arm);
    const elbow = bone(socket, alpha, 106 * a.l1);
    const w = bone(elbow, beta, 104 * a.l2);
    // Keep the fingertips curving towards the thigh on either side.
    const hand = mixP(H.relax, H.soft, clamp(.32 + .64 * drive(.21)));
    hand.f = H.rest.f.map((row,i) => {
      const ease = clamp(.25 + .72 * drive(.22 + i * .018));
      return mixP(row, H.soft.f[i], ease);
    });
    hand.taper = .85 * weight;
    const pose = { ...a, w, dir:1, hand, aw:1, turn:0, sway:fore*weight,
      abs:98 + 26 * wrist, roll:(far ? -1 : 1) * (112 - 10 * wrist) };
    return weight >= 1 ? pose : mixP(a, pose, weight);
  }

  // Project the two bones separately. Lateral spread disappears in profile,
  // whereas a forward swing is most visible there. Preserve the result as
  // screen coordinates instead of solving full-length IK a second time.
  function project(a, rig, B) {
    if (a.cupElbow && a.item==='cup') a.e = a.cupElbow;
    const q = a.projection;
    if (!q || !rig || a.grip || a.join || a.item || a.gw) return;
    const side = -a.side, yaw = rig.view * Math.PI / 2;
    const lateral = side * Math.cos(yaw), ahead = Math.sin(yaw);
    const limit = (v, length) => {
      const scale = Math.max(1,len(v)/(length*B.arm));
      return [v[0]/scale,v[1]/scale];
    };
    const bone = (length, spread, angle) => {
      const across = Math.sin(spread * RAD);
      const forward = Math.cos(spread * RAD) * Math.sin(angle);
      return [length*B.arm*(across*lateral + forward*ahead),
        length*B.arm*Math.cos(spread*RAD)*Math.cos(angle)];
    };
    const swing = q.sway || 0, lean = .55*rig.lean;
    let upper = bone(106, 19, (-8 - 9*swing)*RAD - lean);
    let fore = bone(104, 9, (12 - 11*swing)*RAD - lean);
    if (a.stride) {
      const {gain,upper:u,fore:v} = a.stride;
      // Let the elbows clear the waist on a head-on stride. A bone
      // aimed straight at the camera would otherwise collapse to a dot.
      const plane = E.io(clamp((rig.view-.28)/.58));
      const pitched = angle => lerp(clamp(angle,-1.03,1.03),angle,plane);
      upper = mix(upper,bone(106,12,pitched(u)),gain);
      fore = mix(fore,bone(104,6,pitched(v)),gain);
    }
    const amount = q.idle + q.open + q.raised + q.paired;
    if (q.open > 0) {
      // Open hands face the listener. At intermediate views the near
      // forearm points towards the camera and the palm turns upwards.
      const up = clamp((a.s[1]-a.w[1])/B.arm + 100,-35,80);
      const elbow = bone(106,15, (side<0 ? 5 : 10)*RAD);
      const x = 104*B.arm*(lateral*.62 + ahead*.77);
      const depth = 1-Math.min(1,Math.abs(x)/(90*B.arm));
      const y = B.arm*(-14 - .43*up - (side<0 ? 11 : 0) - 27*depth);
      // Let the near hand lead as the shoulders overlap. The other
      // hand returns towards the ribs instead of pointing backwards.
      const active = q.open/amount * (side>0 ? 1-.93*ahead**4 : 1);
      upper = mix(upper,elbow,active);
      fore = mix(fore,[x,y],active);
      fore[0] += B.arm*Math.sin(active*Math.PI)*(35*lateral+62*ahead);
      const palm = Math.atan2(y,x)/RAD;
      a.abs = lerp(a.abs, palm, amount);
      a.aw = lerp(a.aw,active,amount);
      if (side>0) a.hand = mixP(a.hand,H.relax,(q.open-active*amount));
      a.pitch = (a.pitch || 0) + active*amount*29*depth;
    }
    if (q.raised > 0) {
      // A two-handed reaction opens across the chest in front view.
      // In profile the elbows come forward and the fists overlap in depth.
      const k = q.raised/amount;
      const high = clamp((a.s[1]-a.w[1])/B.arm/112);
      const across = 75*lateral + 91*ahead;
      // Lower the elbows during a turn so a fist passes under the chin.
      const room = E.io(clamp((Math.abs(across)-42*B.head/B.arm)/49));
      const elbow = [B.arm*across, B.arm*(81 - (32+61*high)*room)];
      upper = mix(upper,elbow,k);
      // Rotate through the lift. A straight interpolation can reverse a
      // bent elbow in one frame when the forearm faces the camera.
      const target = Math.atan2(-69 - 17*high - 6*side*ahead,
        51*lateral + (86+side*6)*ahead);
      const angle = lerp(Math.atan2(fore[1],fore[0]),target+(side<0 ? 2*Math.PI : 0),k);
      const depth = side<0 ? ahead*Math.sin(k*Math.PI) : 0;
      const radius = lerp(len(fore),100*B.arm,k)*(1-.64*depth);
      fore = [radius*Math.cos(angle),radius*Math.sin(angle)];
      a.abs = lerp(a.abs,near(angle,a.abs*RAD)/RAD,k);
    }
    if (q.paired > 0) {
      // The joined palms share a single plane ahead of the sternum.
      // Project the gap between them too, including the opening of a clap.
      const center = rig.palmCenter;
      const wrist = [center + (a.w[0]-center)*Math.cos(yaw) + 103*ahead*B.arm, a.w[1]];
      const elbow = ik(a.s,wrist,106*a.l1*B.arm,104*a.l2*B.arm,1);
      upper = mix(upper,sub(elbow,a.s),q.paired/amount);
      fore = mix(fore,sub(wrist,elbow),q.paired/amount);
    }
    const e = shift(a.s, ...limit(upper,106));
    a.e = mix(a.e,e,amount);
    a.w = mix(a.w,shift(e,...limit(fore,104)),amount);
    if (side>0 && q.behind) a.top=0;
  }

  // A second bend control gives the ribs and pelvis opposing curves. Width
  // is the projected cross section of an ellipse, not the joint separation.
  function trunkAt(p, B) {
    const r = p.rig, Q = trunk(p.hip, p.neck, p.bend, B.wide);
    const span = Math.max(1, len(sub(p.neck, p.hip)));
    const ribs = v => E.io(clamp((v - .06) / .8));
    const project = (u, v) => {
      const t = clamp(v), w = ribs(t);
      const roll = lerp(r.hipRoll, r.ribRoll, w);
      const bend = r.curve * 10 * t * (1 - t) * (2 * t - 1);
      return Q(u * lerp(r.waist, r.chest, w) + bend, v + u * B.wide * roll / span);
    };
    // Outline coordinates stay on the silhouette. Front-facing details
    // travel round the elliptical rib cage and compress on the far side.
    project.surface = (u, v) => {
      const w = ribs(v), angle = Math.PI * .5 * lerp(r.pelvisTurn, r.turn, w);
      const drift = 51 * Math.sin(angle) * lerp(.85, 1, w);
      return project(u + drift * Math.max(0, 1 - Math.abs(u) / 74), v);
    };
    return project;
  }

  // Rotate the foot about its fitted ankle. Signed width is the projected
  // toe direction. The front drawing takes over as the foot faces the lens.
  // Camera yaw, not the oscillating pelvis, sets the resting toe angles.
  function stance(p, o) {
    if (o.view == null || o.locks?.includes('legs') || p.legN.sit || p.legF.sit) return;
    const yaw = clamp(o.view) * Math.PI / 2;
    const turnout = .29 * Math.cos(yaw);
    for (const [key,side] of [['legN',-1],['legF',1]]) {
      const leg = p[key], f = leg.foot;
      if (leg.k || f.hide || f.rot) continue;
      const w = Math.sin(yaw + side * turnout);
      p[key] = { ...leg, foot:{ ...f, dir:1, w } };
    }
  }

  // Keep the planted anchors immobile and move the load between them.
  // The pelvis leads the reach, with a smaller counter-move at the start.
  function balance(p, B, o, t, side) {
    const ease = (a,b,u) => E.io(clamp((u-a)/(b-a)));
    const u = clamp(o.progress ?? t / o.duration);
    const power = clamp(o.intensity ?? .75);
    const r = p.rig;
    let amount = 0, bend = 0;
    if (o.locomotion) {
      amount = p.support ?? 0;
    } else {
      stance(p, o);
      const cue = MotionAct.actions.includes(o.action) && MotionAct.keys(o.action, o);
      const arrive = cue ? cue[2].t / o.duration : .28;
      const release = cue ? cue[5].t / o.duration : .72;
      const prep = arrive * .32;
      const load = ease(prep,arrive,u) * (1 - ease(release,.97,u));
      const wind = ease(0,prep,u) * (1 - ease(prep,arrive,u));
      const drive = ({ give:.72, reach:.92, point:.82, scold:.64, explain:.46,
        wave:-.48, think:-.58, listen:.53, surprise:-.86, whisper:.48,
        bless:-.32, heart:-.26, drink:.2 })[o.action] ?? 0;
      amount = drive * (load - .37 * wind);
      bend = 4 * wind + (o.action === 'bow' || o.action === 'shrug' ? 6 : 2) * load;
    }
    if (o.locks?.includes('torso')) return;
    const load = amount * power;
    const span = Math.abs(p.legF.a[0] - p.legN.a[0]);
    const distance = o.locomotion ? 16 * B.wide * (1 - .86 * side) : Math.min(span * .22, 23 * B.wide);
    const dx = distance * load;
    r.support = load;
    r.hipRoll += .066 * load * (1 - .55 * side);
    p.hip = shift(p.hip, dx, (bend * power + 3 * Math.abs(load)) * B.leg);
  }

  function apply(C, source, t = 0, o = {}) {
    const B = props(C), p = { ...source }, locks = o.locks || [];
    const traveling = o.locomotion, seated = p.legN.sit || p.legF.sit;
    const body = !locks.includes('torso'), lower = !seated && !locks.includes('legs');
    const touch = p.fl?.lip || p.armF.sip || /^(drink|playflute|sitflute)$/.test(o.action || p.name);
    const head = !locks.includes('head') && !touch;
    const v = clamp(o.view ?? .5), yaw = Math.PI * .5 * v;
    const side = Math.sin(yaw);
    const power = clamp(o.intensity ?? 1), moving = traveling ? 0 : power;
    const rig = p.rig = {
      view:v, curve: 0, correctives: o.correctives !== false, secondary: o.secondary !== false
    };
    const Q0 = trunk(p.hip, p.neck, p.bend || 0, B.wide);
    const arms = ['armN', 'armF'].map((key, i) => {
      const a = p[key], sign = i ? 1 : -1, y = .88 + (a.lift || 0);
      const old = Q0(sign * (55 - (p.tw || 0)), y);
      const locked = locks.includes(i ? 'far' : 'near');
      const up = E.io(clamp(.78 - (a.w[1] - old[1]) / (205 * B.arm)));
      const reach = clamp((a.w[0] - old[0]) / (180 * B.arm), -1, 1);
      const lift = E.io(clamp((189 - (a.w[1] - old[1]) / B.arm) / 139));
      const effort = locked ? 0 : lift * (.35 + .65 * Math.abs(reach));
      return { key, sign, locked, old, y, up, reach, effort };
    });
    const [n, f] = arms;
    const drive = moving * (n.up * n.reach + f.up * f.reach);
    const tilt = moving * (f.up - n.up);
    // Yaw uses quarter turns (0 front, .5 three-quarter, 1 profile). The
    // stride's signed shoulder travel already contains its attack and brake.
    // Convert that travel to a turn once, instead of adding it a second time.
    const stride = clamp((p.tw || 0) / 13, -1, 1);
    const lead = n.effort * (1 + .52 * n.reach) - f.effort * (1 - .52 * f.reach);
    // With the hips planted, leave room for the near elbow to tuck below
    // the ribs. The hand can still cross the chest without moving the seat.
    const intent = traveling ? .155 * stride : (seated ? .068 : .19) * lead;
    const swing = body ? clamp(power * intent + (o.turn ?? 0), -.35, .35) : 0;
    rig.turn = body ? v + swing : 0;
    rig.pelvisTurn = !body || !lower ? 0 : v - swing * (traveling ? .6 : .34);
    rig.twist = rig.turn - rig.pelvisTurn;
    const chestAngle = Math.PI * .5 * rig.turn, hipAngle = Math.PI * .5 * rig.pelvisTurn;
    const chestSide = Math.sin(chestAngle), hipSide = Math.sin(hipAngle);
    const shoulderSpan = Math.cos(chestAngle), hipSpan = Math.cos(hipAngle);
    rig.waist = Math.hypot(hipSpan, .86 * hipSide);
    rig.chest = Math.hypot(shoulderSpan, .73 * chestSide);
    rig.ribRoll = body ? .23 * swing + .046 * tilt : 0;
    rig.hipRoll = lower && body ? -.15 * swing + .035 * tilt : 0;
    rig.shoulderDepth = 55 * chestSide * B.wide;
    rig.hipDepth = 34 * hipSide * B.wide;
    // Breathing and follow through are functions of time, never frame deltas.
    // For a cyclic stride the caller can supply a normalized phase.
    const wave = traveling ? (o.phase ?? 0) * 4 * Math.PI : t * 2.18;
    const follow = o.secondary === false || (traveling && o.phase == null) ? 0 : power;
    const inhale = traveling ? 0 : follow * Math.sin(wave);
    if (body && !touch) {
      if (lower && !traveling) p.hip = shift(p.hip, (-6 * drive + 3 * tilt) * B.wide, 0);
      if (head) p.neck = shift(p.neck, (9 * drive + 3 * tilt) * B.torso, -2.6 * inhale * B.torso);
      p.bend = (p.bend || 0) + (4 * drive - 3 * tilt) * B.torso;
      rig.curve = -4 * drive + 4 * tilt + .8 * inhale + 23 * swing;
    }
    if (head) {
      const h = p.head = { ...p.head };
      h.yaw = clamp(v + .48 * ((h.yaw ?? .6) - (traveling ? .74 : .6)) * 4*v*(1-v), -1, 1);
      h.profile = E.io(clamp((Math.abs(h.yaw) - .68) / .29));
      h.tilt = (h.tilt || 0) - 1.8 * tilt - .55 * inhale;
      h.ring = (h.ring || 0) + 3.5 * follow * Math.sin(wave - .86) - 2 * tilt;
    }
    if (o.secondary !== false) {
      p.wind = (p.wind || 0) + 4 * follow * Math.sin(wave - .62) - 5 * drive;
      p.sash = (p.sash || 0) + 7 * follow * Math.sin(wave - 1.25) - 9 * drive;
    }
    if (lower && o.action && o.duration) balance(p, B, o, t, side);
    rig.lean = Math.atan2(p.neck[0]-p.hip[0], p.hip[1]-p.neck[1]);
    rig.palmCenter = (p.armN.w[0]+p.armF.w[0])/2;
    const Q = trunkAt(p, B);
    for (const { key, sign, locked, old, y, up, reach } of arms) {
      const leg = sign < 0 ? 'legN' : 'legF';
      rig[leg] = lower && body ? Q(sign * 34 * lerp(.25, 1, hipSpan) / rig.waist, -.06 + sign * .009 * tilt)
        : Q0(sign * 34, -.06);
      if (locked) { rig[key] = old; continue; }
      const a = p[key] = { ...p[key] };
      if (head && a.tied) {
        const mark = sign < 0 ? (o.action==='listen' && 'earN')
          : ({think:'chin',whisper:'mouth'})[o.action];
        if (mark) {
          const point = pose => anchor(mark,{h:pose.head,...headAt(pose.neck,pose.head,B)},B);
          const delta = sub(point(p),point(source));
          a.w = shift(a.w,delta[0]*a.tied,delta[1]*a.tied);
        }
      }
      const rise = body ? moving * .042 * up : 0;
      const u = sign * 55 * lerp(.12, 1, shoulderSpan) / rig.chest;
      const S = rig[key] = body ? Q(u + 9 * moving * reach * up, y + rise) : old;
      // On an outward offer the far upper arm passes behind the ribs. Keep
      // that layer through the windup and return, including the relaxed pose.
      // Cross-body reaches and face contacts need their authored layer.
      if (sign > 0 && rig.correctives && !o.target &&
          ['give', 'reach', 'explain', 'point', 'shrug'].includes(o.action)) {
        a.top = 0;
        a.elbowEdge = Q(65 + 12 * B.belly, .5)[0] + 15 * B.limb;
      }
      // Solve once to find the upper arm elevation. A high wrist with the
      // elbow tucked in moves the clavicle much less than an overhead reach.
      // The final IK solve uses this socket and the original contact target.
      if (body && rig.correctives && !a.gw && !a.join && !a.grip && !a.item) {
        const hand = traveling ? shift(a.w, S[0] - old[0], S[1] - old[1]) : a.w;
        const e = ik(S, hand, 106 * a.l1 * B.arm, 104 * a.l2 * B.arm, a.dir ?? -sign);
        const bone = sub(e, S), d = len(bone) || 1;
        const axis = sub(p.neck, p.hip), D = len(axis) || 1;
        const lift = E.io(clamp(.58 + .62 * (bone[0] * axis[0] + bone[1] * axis[1]) / (d * D)));
        const slide = power * (bone[0] / d) * (2 + 6 * lift) * B.wide;
        S[0] += slide + 9 * power * lift * axis[0] / D * B.torso;
        S[1] += 9 * power * lift * axis[1] / D * B.torso;
      }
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
        a.depth = 1 - sign * chestSide * .045 * free;
        if (!traveling && rig.correctives) {
          // A raised arm carries the clavicle with it as it nears full
          // extension. Leave targets, planted wrists and locks untouched.
          const delta = sub(a.w,S), distance = len(delta);
          const extra = clamp(distance-209*B.arm,0,25*B.arm)*free;
          if (body && extra>0) {
            S[0] += extra*delta[0]/distance;
            S[1] += extra*delta[1]/distance;
          }
          const shorten = .09 * up * side * (1 - Math.abs(reach)) * power * free;
          a.l1 *= 1 - shorten * .55;
          a.l2 *= 1 - shorten;
        }
      }
    }
    if (rig.secondary && !traveling && !seated && !locks.includes('near') &&
        ['reach','wave','point'].includes(o.action) && o.duration && power) {
      const u = t / o.duration;
      const [,prep,peak,settle,,release] = MotionAct.keys(o.action,o).map(k=>k.t/o.duration);
      const ease = (x,a,b) => E.io(clamp((x-a)/(b-a)));
      const drive = lag => {
        const x = u - Math.min(lag/o.duration, .08);
        return power * (ease(x,prep,peak) * (1 - .4*ease(x,peak,settle)) *
          (1-ease(x,release,.93)) - .14*ease(x,0,prep)*(1-ease(x,prep,peak)));
      };
      p.armN = followArm(p.armN,rig.armN,p.hip,B,false,drive,
        ease(u,0,peak)*(1-ease(u,release,1))*power);
    }
    if (body && !seated && o.action) for (const {key,locked} of arms) {
      const a = p[key];
      if (locked || a.grip || a.item || a.join || a.gw || (o.target && key==='armF')) continue;
      const open = ['explain','shrug'].includes(o.action);
      const active = clamp(a.gesture ?? a.tied ?? 0);
      const raised = ['surprise','cheer'].includes(o.action);
      const paired = ['namaste','clap','bow'].includes(o.action) && !n.locked && !f.locked;
      const profile = E.io(clamp((v-.56)/.44));
      const wave = o.action==='wave' ? profile : 1;
      a.projection = { idle:(1-active)*wave, open:open ? active : 0,
        raised:raised ? active : 0, paired:paired ? active*profile : 0, sway:a.sway || 0,
        behind:!['whisper','think','namaste','clap','bow'].includes(o.action) };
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
    if (a.elbowEdge != null && a.dir > 0 && !a.tied && !a.join && !a.gw) {
      // A bent forearm can also point towards the camera. Project its
      // length instead of forcing the elbow back through the chest. Slide
      // on the upper-arm arc, keeping the wrist and the shoulder fixed.
      const upper = l1 * a.l1, fore = l2 * a.l2;
      const e = ik(a.s, a.w, upper, fore, 1);
      const x = Math.min(a.elbowEdge, a.w[0] - .62 * fore, a.s[0] + .65 * upper);
      if (e[0] < x && e[1] > a.s[1]) {
        const y = a.s[1] + Math.sqrt(upper ** 2 - (x - a.s[0]) ** 2);
        const projected = Math.hypot(a.w[0] - x, a.w[1] - y);
        const limit = Math.max(.64 * fore, d + 1 - upper);
        a.l2 = lerp(fore, Math.min(fore, Math.max(projected, limit)), E.io(a.dir)) / l2;
      }
    }
  }

  // Local drawing coordinates. Along the bone use fractions of its projected
  // length, across it use actual thickness. Even a short, foreshortened bone
  // keeps its full silhouette. Positive offsets lie on the clockwise side.
  function frame(start, end, m) {
    const d = sub(end, start), D = len(d) || 1;
    return (x, y, advance = 0) => shift(start,
      x * d[0] + m * (advance * d[0] + y * d[1]) / D,
      x * d[1] + m * (advance * d[1] - y * d[0]) / D);
  }

  // Two cubic strokes per side. Each side has its own six control values,
  // allowing an S-shaped outer edge and a compressed inner muscle. Round
  // caps overlap with matching winding so fill() erases the internal seam.
  function contour(start, end, m, root, tip, edge, cuff = false) {
    const p = frame(start, end, m), T = new Path2D();
    const path = sign => {
      const [x, a, b, c, d, e] = edge(sign);
      return [p(0, sign * root), p(x * .36, sign * a), p(x * .68, sign * b), p(x, sign * c),
        p(x + (1 - x) * .32, sign * d), p(.83 + .17 * x, sign * e), p(1, sign * tip)];
    };
    const A = path(1), B = path(-1).reverse();
    const stroke = z => {
      T.bezierCurveTo(...z[1], ...z[2], ...z[3]);
      T.bezierCurveTo(...z[4], ...z[5], ...z[6]);
    };
    T.moveTo(...A[0]); stroke(A);
    if (cuff) T.lineTo(...B[0]);
    else T.bezierCurveTo(...p(1, tip, 1.26 * tip), ...p(1, -tip, 1.26 * tip), ...B[0]);
    stroke(B);
    T.bezierCurveTo(...p(0, -root, -1.32 * root), ...p(0, root, -1.32 * root), ...A[0]);
    T.closePath();
    T.hem = [A[6], B[0]];
    T.dir = Math.atan2(end[1] - start[1], end[0] - start[0]);
    return T;
  }

  // Blend continuously through straight rather than switching an elbow or
  // knee drawing when a gesture reverses its bend.
  function flexion(a, b, c) {
    const u = sub(a, b), v = sub(c, b);
    return clamp(.5 + .5 * (u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v) || 1));
  }
  function bendSide(a, b, c) {
    const u = sub(b, a), v = sub(c, b);
    return clamp(3 * (u[1] * v[0] - u[0] * v[1]) / (len(u) * len(v) || 1), -1, 1);
  }
  // Round the inside corner between two bones. Intersect their offset edges,
  // then draw a quadratic tangent to each. Fade the patch away before a
  // tight fold can carry it past the wrist, cuff, or heel.
  function fold(T, a, b, c, r) {
    const u = sub(a, b), v = sub(c, b), U = len(u), V = len(v);
    const k = flexion(a, b, c);
    if (k < .035 || k > .97) return;
    const d = r * Math.sqrt(k / (1 - k));
    const span = Math.min(r * 1.08 * E.io(clamp((k - .035) / .33)), U * .89 - d, V * .89 - d);
    if (span <= 0) return;
    const t = r / (2 * Math.sqrt(k * (1 - k)));
    const corner = shift(b, t * (u[0] / U + v[0] / V), t * (u[1] / U + v[1] / V));
    const p = shift(corner, span * u[0] / U, span * u[1] / U);
    const q = shift(corner, span * v[0] / V, span * v[1] / V);
    const clockwise = u[0] * v[1] > u[1] * v[0];
    T.moveTo(...b);
    T.lineTo(...(clockwise ? p : q));
    T.quadraticCurveTo(...corner, ...(clockwise ? q : p));
    T.closePath();
  }
  function armPath(a, m, cloth) {
    const { s, e, w } = a, k = flexion(s, e, w), side = bendSide(s, e, w);
    const f = cloth?.sleeve, puff = cloth?.puff || 0, cuff = cloth?.cuff || 0;
    if (f && f <= 1) return contour(s, mix(s, e, f), m, 32, 30 + cuff,
      () => [.42, 34 + puff, 34 + puff, 33 + puff, 32, 30 + cuff], true);
    const root = f ? 32 : 29, elbow = f ? 29 : 22;
    const T = contour(s, e, m, root, elbow, sign => {
      const biceps = k * (.5 + .5 * side * sign);
      const bulge = 6 * biceps + puff;
      return [.46, root + 3, root - 4 + bulge, root - 3 + bulge,
        root - 2 + bulge, elbow - 3 - 3 * biceps];
    });
    const fore = contour(e, f ? mix(e, w, f - 1) : w, m, elbow, f ? 26 + cuff : 13.8 * a.hs / m, sign => {
      const swell = (.5 - .5 * side * sign) * 3;
      return f ? [.45, 29, 29 + puff, 28 + puff, 27, 26 + cuff]
        : [.33, 21, 24 + swell, 23 + swell, 21 + swell, 14];
    }, !!f);
    T.addPath(fore);
    fold(T, s, e, f ? mix(e, w, f - 1) : w, (f ? 27 : 21.5) * m);
    return Object.assign(T, { hem: fore.hem, dir: fore.dir });
  }

  function crease(a, m, cloth) {
    const { s, e, w } = a, side = bendSide(s, e, w);
    const k = E.io(clamp((flexion(s, e, w) - .055) / .56));
    const cap = frame(s, e, m), fore = frame(e, w, m);
    const c = cloth?.fold || SKD, r = cloth ? 32 : 28, inner = a.side * -1;
    // Deltoid seam tapers back into the chest at the arm socket.
    inside(cloth ? a.sl : a.T, null, () => {
      if (a.side === 1 && a.grip === 'cradle') {
        // Show where the near arm turns over the chest on a bent offer.
        ink([cap(-.22, 9), cap(-.13, r - 7), cap(.08, r - 2), cap(.32, r - 2)],
          3.6 * m, INK, .1, .25);
      }
      ink([cap(.01, inner * (r - 7)), cap(.20, inner * (r - 6)), cap(.34, inner * r)],
        3.1 * m, c);
      if (!k || (cloth && cloth.sleeve <= 1)) return;
      const z = side * (cloth ? 28 : 22);
      ink([fore(.25 + .26 * k, z * 1.14), fore(.21, z * .64), fore(.12, z * .12)], 4.5 * k * m, c);
      if (k > .45) ink([fore(.33, .81 * z), fore(.31, .49 * z), fore(.28, .32 * z)], 5 * (k - .45) * m, c);
    });
  }
  function trousers(q, e, m) {
    const { h, k, a } = q, bend = flexion(h, k, a), side = bendSide(h, k, a);
    const T = contour(h, k, m, 46, 36, sign => {
      const pull = bend * side * sign;
      return [.5, 47, 46, 43 - 2 * pull, 40 - 4 * pull, 35 - 4 * pull];
    });
    const calf = contour(k, e, m, 36, 32, sign => {
      const bulge = sign * side * 3;
      return [.36, 33, 36 + bulge, 36 + bulge, 36 + bulge, 31];
    }, true);
    T.addPath(calf);
    fold(T, h, k, e, 34 * m);
    return Object.assign(T, { hem: calf.hem, dir: calf.dir });
  }
  function kneeFold(R, q, T) {
    if (q.sit || !R.p.rig?.correctives) return;
    const { h, k, a } = q, bend = E.io(clamp((flexion(h, k, a) - .025) / .5));
    if (!bend) return;
    const p = frame(k, a, R.m), z = bendSide(h, k, a);
    inside(T, null, () => {
      ink([p(.36, 36 * z), p(.18, 19 * z), p(.13, -4 * z)], 5.2 * bend * R.m, R.C.lower.fold);
      ink([p(.27, 29 * z), p(.31, 17 * z), p(.30, 5 * z)], 3.5 * bend * R.m, R.C.lower.fold);
    });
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
          // Continue the toe creases through the front drawing. Symmetric
          // spacing at zero keeps the mirrored halves of the turn aligned.
          for (const [i,x] of [-30,-10,10,30].entries()) {
            const u = E.io(t), base = lerp(x, 48 + 13 * i, u);
            const y = lerp(51, 47 + i * 1.3, u);
            ink([[base,y],[base+3*u,y+6],[base+2*u,y+13]], 4, INK, .45, .2);
          }
        }
      });
    } };
  }
  return { apply, stance, trunkAt, reach, followArm, project, armPath, crease, trousers, kneeFold, turnFoot };
})();
