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

  // The body and face can be exposed at different frame rates. Sample
  // this score independently at each clock, never from the previous frame.
  // The first beat stresses the main idea. The smaller one adds a thought
  // on the other hand or acknowledges a speaker during a listening pose.
  function phrase(C, action, u, o = {}, times) {
    if (!['explain','sitexplain','shrug','listen','whisper','point'].includes(action)
        || (action === 'point' && o.target)) return null;
    const { prep, peak, settle, release, mood, d } = times || timing(action,o);
    const B = props(C), strength = clamp(o.intensity ?? .75);
    const mass = clamp((B.torso + B.limb - 1.9) * .85);
    const gain = strength * (.4 + .6*mood[2]) * (1 - .23*mass);
    const listening = action === 'listen', question = action === 'shrug';
    const seated = action === 'sitexplain';
    const span = release - peak;
    const answer = peak + span*(listening ? .61 : .49 + .09*mass);
    // On a short line, leave room for one clean gesture and its release.
    const second = smooth(span*d,.32,.92) *
      (action === 'point' ? 0 : question || seated || action === 'whisper' ? .54 : 1);
    const gather = pulse(u,0,prep*.83,peak*.75);
    const load = pulse(u,prep*.45,peak*.62,settle);
    const accent = pulse(u,prep,peak*.83,settle);
    const hand = pulse(u,peak+.14*span,answer,release-.05*span)*second;
    const ribs = pulse(u,peak+.06*span,answer-.09*span,release-.12*span)*second;
    const look = pulse(u,peak+.03*span,answer-.14*span,answer+.13*span)*second;
    const nod = pulse(u,answer-.15*span,answer+.04*span,release-.04*span)*second;
    const easeOut = pulse(u,release-.055,release+.035,.965);
    const bias = listening ? -1 : 1;
    return {
      // Pelvis leads the rib cage, then counters it as support changes.
      hip: gain * (-5*gather + 7*load - 5*ribs),
      lean: gain * ((question ? -1 : 1)*(-6*gather + 12*accent + 7*ribs) - 4*easeOut),
      rise: gain * (-4*gather + (question ? 5 : -2)*accent + 3*nod + 3*easeOut),
      bend: gain * (3*gather - 4*accent + 3*ribs),
      // Relative clavicle height on the trunk, independent of arm length.
      near: gain * (.008*gather + (question ? .037 : seated ? .041 : -.017*bias)*load + .054*ribs),
      far: gain * (.021*gather + (question ? .058 : .049*bias)*load - .022*ribs),
      tilt: gain * (2.8*gather - 3.8*accent + (listening ? 6 : 3.3)*nod - 2*easeOut),
      pitch: gain * (-.18*gather + .13*accent + (listening ? .40 : .21)*nod - .10*easeOut),
      glance: gain*look, syllable: gain*hand,
      attention: gain*(.65*gather + look),
      hand: gain*hand, lead: gain*accent
    };
  }

  function bodyPhrase(p, B, score, locked, action) {
    const seated = action === 'sitexplain';
    const mark = action === 'listen' ? 'earN' : action === 'whisper' ? 'mouth' : null;
    const contact = () => anchor(mark,{ h:p.head, ...headAt(p.neck,p.head,B) },B);
    const before = mark && contact();
    if (!locked('torso')) {
      if (!locked('legs') && !seated) p.hip[0] += B.leg*score.hip;
      p.neck[0] += B.torso*score.lean;
      p.neck[1] += B.torso*score.rise;
      p.bend += B.torso*score.bend;
      if (!locked('near')) p.armN.lift += score.near;
      if (!locked('far') && !seated) p.armF.lift += score.far;
    }
    if (!locked('head')) {
      p.head.tilt += score.tilt;
      p.head.pitch += score.pitch;
    }
    // Follow the moving ear or lips without changing the held hand shape.
    if (mark && !locked(action === 'listen' ? 'near' : 'far')) {
      const arm = action === 'listen' ? p.armN : p.armF;
      const delta = sub(contact(),before);
      arm.w = arm.w.map((v,i) => v + delta[i]*arm.tied);
    }
  }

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

  // Open silhouettes need daylight between the thumb and index. On a
  // wave each finger also catches up with the palm at a different time.
  function gestureFingers(hand, action, amount, rhythm, force, o) {
    // A hand chosen by the animator retains its own spacing and articulation.
    if (o.hand || o.fingerCurl || o.spread != null) return;
    hand.taper = amount;
    if (action === 'wave' || action === 'surprise') {
      const cycles = action === 'wave' ? 3 : 1;
      hand.fan = clamp(hand.fan + .28*force*rhythm(cycles,.12),0,3.4);
      hand.f.forEach((row,i) => {
        const lag = force * rhythm(cycles,.09 + i*.045);
        row[0] += lag*(2 + i);
        row[1] += lag*(3 + i);
      });
    }
    if (action === 'explain' || action === 'shrug' || action === 'reach') {
      hand.th = mixP(hand.th,H.open.th,(action === 'reach' ? .36 : .86)*amount);
      hand.fan += amount * (action === 'reach' ? .36 : .77);
      hand.f.forEach((row,i) => {
        row[0] += amount*(i-1)*3.1;
        row[1] += amount*i*2;
      });
    }
  }

  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const rotate = ([x, y], r, scale = 1) => [
    scale * (x * Math.cos(r) - y * Math.sin(r)), scale * (x * Math.sin(r) + y * Math.cos(r))
  ];
  // Transform the solid into palm space and seat its lowest support point
  // on the slope of the palm. Pad targets lie on the actual hull. Front
  // fingers project over its surface, while the back two hug the outline.
  function grip(a, amount = 1, itemScale = 1) {
    const profile = GRIP_PROFILE[a.item], open = a.open || 0;
    const flip = a.item !== 'cup' && Math.cos(a.abs * RAD) < 0 ? -1 : 1;
    const theta = flip * ((a.ia - a.abs) * RAD + (flip < 0 ? Math.PI : 0));
    const radius = profile.radius, turn = v => rotate(v, theta);
    const x = 50 + 6 * open;
    const support = radius ? radius * Math.hypot(1,.12)
      : Math.max(...profile.body.map(turn).map(([dx,dy]) => dy - .12 * dx));
    const origin = [x, 5 + .12 * (x - 50) - support];
    const surface = v => add(origin, turn(v));
    const pads = [], chains = [], depths = [], radii = [8.2, 6.4, 6.8, 7, 6.2];
    const bases = [[4,-4,11],[55,2,7],[54,6,7.4],[48,11,8],[42,13,8]];
    const angles = [174 - 14*open, 7 + 14*open, 26 + 13*open, 40 + 14*open, 65 + 10*open];
    const cupSides = [[0,.59],[5,.39],[5,.18],[5,.26],[5,.04]];
    // In a transfer the prop has one world size. Keep the same palm anchor
    // while the lower fingers conform to the effective radius in this hand.
    const drop = radius ? radius * (itemScale - 1) : 0;
    // A waiting palm is still slightly cupped. Group the lower digits,
    // with the longest tips rising just above the line of the knuckles.
    const released = [[43,-16],[91,-5],[96,1],[88,7],[76,13]];
    const rest = [[49,-9],[85,-12],[82,-10],[75,-8],[65,-4]];
    const peel = [.14,.08,.02,0,.06];
    for (let i = 0; i < 5; i++) {
      let point, normal;
      if (radius) {
        normal = rotate([1,0], angles[i] * RAD);
        point = normal.map(v => v * radius * itemScale);
      } else {
        const [k, t] = cupSides[i], v = profile.body[k], w = profile.body[k+1];
        point = mix(v,w,t);
        const [dx,dy] = sub(w,v), length = Math.hypot(dx,dy);
        normal = [-dy/length,dx/length];
      }
      // The thumb and two front pads wrap toward the viewer around the
      // cylinder/sphere. Project their normals into the drawing plane and
      // keep the third component to measure the actual fingertip distance.
      const wrap = [1.05,0,0,.76,.95][i] * (1 - open*.38);
      const depth = Math.sin(wrap), scale = Math.cos(wrap);
      point[0] *= scale;
      normal[0] *= scale;
      if (radius) { point[1] *= scale; normal[1] *= scale; }
      const pad = surface(point), n = turn(normal), r = radii[i];
      const closed = add(pad, n.map(v => v * r));
      const curl = smooth(amount,peel[i],.85 + peel[i]);
      // Let the empty hand curl back in, little finger first, after the
      // object has left the palm. The full grip still uses exact pads.
      const free = a.relax ? mix(released[i],rest[i],smooth(a.relax,(4-i)*.06,1)) : released[i];
      if (i) free[1] += drop;
      const tip = mix(free,closed,curl);
      // Extend outward before curling upward. The index and middle pass
      // behind the fruit, the lower fingers and thumb come toward us.
      const arc = 4 * curl * (1 - curl);
      tip[0] += arc * (i ? 6 : -12);
      tip[1] += arc * (i ? 3 : -5);
      const base = bases[i];
      if (i) base[1] += drop;
      const mid = mix(base,tip,.52);
      mid[0] += i ? 7*curl : -2;
      mid[1] += i ? 7 - 3*curl : -3 - 3*curl;
      pads.push(pad);
      depths.push(r * depth * curl);
      chains.push([base,[...mid,(r + base[2]) / 2],[...tip,r]]);
    }
    return { origin, pads, depths, chains, drop,
      rim: profile.rim ? surface([flip * profile.rim[0],profile.rim[1]]) : surface([0,-radius*itemScale]) };
  }

  function mouth(C, h, B, at, ta) {
    const custom = C.head === 'ganesha';
    const x = custom ? 84*h.yaw - 53 : 93*.92*h.yaw + 9*(h.profile || 0) + (h.mx || 0);
    const y = (custom ? 57 : 30*((C.face?.h || 1) + 1)) + 13.2*h.pitch + .3*h.jaw;
    return headPoint(h, B, at, ta, x*(h.sx || 1), y*(h.sy || 1));
  }

  // Signed horizontal clearance against the chest and upper face. Ignore
  // the intentional contact patch at the mouth. Include the lower forearm
  // so a clear wrist alone cannot pull the elbow through the ribs.
  function clearance(C, p, a, B, at, wrist, center, rim) {
    const s = p.rig?.armF || shoulder(p,'F',B);
    const elbow = a.cupElbow || ik(s,wrist,106*B.arm*a.l1,104*B.arm*a.l2,a.dir);
    const torso = trunk(p.hip,p.neck,p.bend,B.wide);
    const chest = ([x,y], r) => {
      const f = clamp((y - p.hip[1]) / (p.neck[1] - p.hip[1]));
      const neck = smooth(f,.78,1);
      const edge = torso(0,f)[0] + lerp(57*B.wide,18*B.head,neck) + 20*B.belly*(1 - f);
      return x - edge - r + Math.max(0,p.neck[1] - y)*1.4;
    };
    const face = ([x,y],r) => {
      const dy = (y - at[1]) / B.head;
      const edge = at[0] + B.head * (40*p.head.yaw + 69*(C.face?.w || 1) - Math.max(0,dy - 22)*1.65);
      return x - edge - r;
    };
    const mid = mix(elbow,wrist,.56);
    // A cup nearing the lips is intentionally in front of the chin and
    // neckline. Check the part above the rim against the eyes instead.
    const approach = a.sip || 0;
    const vessel = Math.min(chest(center,30*B.hand), face(rim,5*B.hand));
    const eye = rim[1] - at[1] - 31*B.head;
    return Math.min(chest(mid,16*B.limb), chest(wrist,14*B.limb),
      face(wrist,15*B.limb),face(mid,19*B.limb),lerp(vessel,eye,approach));
  }

  // Repeat after the rig/face passes when the head is sampled on a different
  // exposure. Recompute from the uncorrected wrist to avoid accumulating drift.
  function resolveContacts(C, p, o = {}, transfer = false) {
    const a = p.armF;
    if (!a?.carry || !GRIP_PROFILE[a.item]) return p;
    const B = props(C), h = p.head, { at, ta } = headAt(p.neck,h,B);
    const lip = a.item === 'cup' ? mouth(C,h,B,at,ta) : null;
    // A forward mouth needs less wrist flexion than a recessed one.
    // Recompute from the authored angle on every contact solve.
    if (lip && a.sip && p.rig && !o.locks?.includes('far')) {
      const reach = (lip[0]-p.rig.armF[0])/B.arm;
      a.abs = (a.liftAngle ??= a.abs) + 21*a.sip*smooth(reach,-30,40);
    }
    const angle = a.abs * RAD, sign = a.item !== 'cup' && Math.cos(angle) < 0 ? -1 : 1;
    const hand = B.hand * (p.rig ? a.depth ?? 1 : 1);
    const offset = ([x,y]) => rotate([x,sign*y],angle,hand);
    const { hideItem = false, mirrorItem = false, itemScale = 1, amount = 1 } = a.contact || {};
    const geom = grip(a,amount,itemScale), center = offset(geom.origin), rim = offset(geom.rim);
    const raw = transfer ? a.w.slice() : a.contact?.raw || a.w, sip = a.sip || 0;
    const w = lip ? mix(raw, sub(lip,rim),sip) : raw.slice();
    // A folded arm points partly into the scene. When wrist and shoulder
    // coincide in projection, use the grip direction to keep the elbow out.
    if (lip && sip && p.rig && !o.locks?.includes('far')) {
      const s = p.rig.armF;
      const dx = clamp(w[0]-s[0]+34*B.arm,0,87*B.arm);
      const dy = Math.min(90*B.arm,Math.sqrt((106*B.arm)**2-dx*dx));
      const e = [s[0]+dx,s[1]+dy];
      const base = ik(s,w,106*B.arm*a.l1,104*B.arm*a.l2,a.dir);
      a.cupElbow = mix(base,e,smooth(sip,0,.74));
    }
    const measure = () => clearance(C,p,a,B,at,w,add(w,center),add(w,rim));
    const locked = transfer || o.locks?.includes('far');
    const correction = locked ? 0 : Math.max(0, 12*B.hand - measure()) * (1 - sip);
    w[0] += correction;
    if (!transfer) a.w = w;
    const toWorld = v => add(w,offset(v));
    const pads = geom.pads.map(toWorld);
    const errors = geom.chains.map((chain,i) => {
      const tip = chain[chain.length - 1];
      return Math.abs(Math.hypot(...sub(toWorld(tip),pads[i]),geom.depths[i]*hand) - tip[2]*hand);
    });
    a.contact = { item:a.item, raw, origin:geom.origin, chains:geom.chains, center:add(w,center),
      pads, lip, rim:add(w,rim), padDepths:geom.depths.map(z => z*hand),
      hideItem, mirrorItem, itemScale, amount, drop:geom.drop,
      engaged:!!lip && sip === 1, gap:Math.max(...errors),
      clearance:measure(), correction };
    return p;
  }

  // The transfer solves both wrists against one world-space prop. Never
  // reapply reach or collision corrections after those wrists have met.
  function orangeContact(C, p, amount = 1) {
    const a = p.armF;
    a.item = 'orange'; a.grip = 'cradle'; a.carry = 1;
    a.aw = 1; a.ia ??= 0; a.sip = 0;
    a.contact = { ...a.contact, amount:clamp(amount) };
    resolveContacts(C,p,{},true);
    return a.contact;
  }

  function sample(C, action, t, o = {}) {
    const times = timing(action,o);
    const { d, spec, mood, prep, peak, settle, release } = times;
    const [drawing, active, , , shift, accent] = spec;
    const u = clamp(t / d), power = clamp(o.intensity ?? .75);
    const seated = action === 'sitexplain', cup = action === 'drink', give = action === 'give';
    const B = props(C), locked = part => o.locks?.includes(part);
    const start = fit(C, seated ? POSES.sit : cup || give
      ? V(POSES.hold, { armF: { w: cup ? [145, -522] : [156, -504], abs: cup ? -16 : -8,
        item:cup ? 'cup' : 'orange', sip:0, open:0, carry:1 } }) : POSES.stand);
    const rest = mixP(start, start, 0);
    if (!power || u === 0 || u === 1) return resolveContacts(C,rest,o);
    const score = phrase(C,action,u,o,times);

    const ease = o.ease || E.io;
    const ramp = (a, b) => clamp(ease(clamp((u - a) / (b - a))));
    const weight = lag => ramp(prep + lag, peak + lag) * (1 - ramp(release + lag, Math.min(1,.95 + lag)));
    const windup = pulse(u, 0, prep, peak);
    const accentBeat = pulse(u, prep, peak, settle);
    const hold = smooth(u, peak, settle) * (1 - smooth(u, release - .08, release));
    const timeHeld = clamp((u - peak) / (release - peak));
    const rhythm = (n, delay = 0) => hold * Math.sin(2 * Math.PI * (n * timeHeld - delay));
    const force = power * mood[2], body = weight(-prep * .55) * power;
    const lead = weight(-prep * .85) * power;
    const offset = shift * body;
    const target = V(POSES[drawing], {});
    if (cup || give) target.armF = { ...target.armF, grip:'cradle', item:cup ? 'cup' : 'orange',
      abs:cup ? -120 : -3, ia:0, sip:0, open:0, carry:1 };
    if (action === 'reach') target.armF = { ...target.armF, hand: hands.cradle, roll: -53, abs: -7 };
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
      const lag = active.indexOf(side) && !paired ? (action === 'explain' ? .027 : .013) : 0;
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
      z.gesture = travel;
      // The spare palm cups upward underneath the offering wrist.
      if (give && nearArm) {
        z.w[1] += 17*B.arm*travel;
        z.w[0] -= 22*B.arm*travel;
        z.free = 1-travel;
      }
      const follow = weight(lag + .012);
      z.roll = lerp(a.roll, near(b.roll * RAD, a.roll * RAD) / RAD, follow);
      if (give && nearArm) z.roll = lerp(a.roll,76,follow);
      z.abs = lerp(a.aw ? a.abs : b.abs, b.abs, follow);
      if (give && nearArm) z.abs += 10*follow;
      z.aw = lerp(a.aw, b.aw, follow);
      z.lift += (windup * .016 + .026 * weight(-prep * .4)) * power;
      if (a.dir !== b.dir) {
        sweep(a, b, z, shoulder(start, side, B), shoulder(goal, side, B), shoulder(p, side, B), B, travel);
      } else {
        z.w[0] += B.arm * (seated ? 24 : sign * 18) * Math.sin(Math.PI * travel);
        z.w[1] += B.arm * (u > release ? 17 : 10) * Math.sin(Math.PI * travel);
      }
      if (prop) {
        // Start tilting just before contact. Keep the rim clear on retreat
        // until the wrist has actually moved away from the mouth.
        z.ia = cup ? -24 * smooth(w,.55,1) : 0;
        if (cup) {
          z.abs = lerp(a.abs,b.abs,smooth(w,0,.96));
          z.l2 *= 1 - .18*smooth(w,.45,1);
        }
        z.sip = cup ? smooth(w, .62, 1) : 0;
        z.open = give ? weight(.032) : 0;
        continue;
      }
      if (seated && nearArm) {
        // In the seated lift the upper arm turns toward the viewer. Shorten
        // its projected length as the forearm passes the chest. The wrist
        // leads horizontally and settles lower after the small upward flick.
        const turn = E.io(clamp(travel));
        z.l1 *= 1 - .27 * turn;
        z.w[0] += B.arm * (17 * Math.sin(Math.PI * travel) - 22 * turn);
        z.w[1] += B.arm * (8 * turn - 12 * force * accentBeat);
      }
      z.hand = articulate(a.hand, configureHand(b.hand, o), delay => weight(lag + delay));
      gestureFingers(z.hand, action, follow, rhythm, force, o);
      z.w[1] -= B.arm * accent * force * accentBeat;
      if (action === 'wave' || (action === 'scold' && !nearArm)) {
        z.w[0] += B.arm * force * 32 * rhythm(3);
        z.abs += force * 42 * rhythm(3, .06);
      } else if (action === 'explain' || seated) {
        // The second palm answers the first. Each wrist follows the earlier
        // shoulder accent and settles before the hands come home.
        const beat = seated ? score.hand*.38
          : nearArm ? score.hand - .44*score.lead : .65*score.lead - .55*score.hand;
        z.w[1] -= B.arm*22*beat;
        z.abs -= 12*beat;
      } else if (action === 'cheer') {
        z.w[1] += B.arm * force * 30 * rhythm(2, nearArm ? .1 : 0);
      } else if (action === 'clap') {
        const gap = hold * (1 - Math.cos(6 * Math.PI * timeHeld)) / 2;
        z.w[0] += sign * (gap * 76 * B.arm - 6 * B.hand * w);
        z.abs += sign * gap * 25;
      }
    }
    if (score) bodyPhrase(p,B,score,locked,action);
    return resolveContacts(C,p,o);
  }
  return { actions: Object.keys(actions), hands: Object.keys(hands), emotions: Object.keys(emotions), sample, keys, duration, resolveContacts, orangeContact, phrase };
})();
