// One seekable clock shared by scripts, the inspector and frame exports.
// All distances are in stage units before the actor's optional size multiplier.
const MotionLab = (() => {
  const rates = [12, 24, 30, 48, 60, 120];
  const locks = ['legs', 'torso', 'near', 'far', 'head'];
  function check(o) {
    const action = o.action ?? 'explain';
    if (o.pickup && (action !== 'drink' || o.locks?.includes('far')))
      throw Error('pickup requires drink and a free far arm');
    if (![...MotionAct.actions, ...MotionStride.actions].includes(action)) throw Error('Unknown motion ' + action);
    if (o.emotion != null && !MotionAct.emotions.includes(o.emotion)) throw Error('Unknown emotion ' + o.emotion);
    if (o.hand != null && !MotionAct.hands.includes(o.hand)) throw Error('Unknown hand shape ' + o.hand);
    for (const k of ['fps', 'faceFPS', 'handFPS']) if (o[k] != null && !rates.includes(o[k])) throw Error(k + ' must be one of ' + rates.join(', '));
    for (const [k, min, max] of [['blend', 0, 3], ['duration', .1, 600], ['distance', 0, 50000], ['intensity', 0, 1], ['speed', .1, 4], ['view', 0, 1], ['spread', 0, 2]]) {
      if (o[k] != null && !(Number.isFinite(o[k]) && o[k] >= min && o[k] <= max)) throw Error(k + ' must be between ' + min + ' and ' + max);
    }
    if (o.locks && (!Array.isArray(o.locks) || o.locks.some(k => !locks.includes(k)))) throw Error('Invalid motion lock');
    for (const [k, n] of [['target', 2], ['curve', 2], ['fingerCurl', 5]]) {
      const a = o[k];
      if (a && !(Array.isArray(a) && a.length === n && a.every(v => Number.isFinite(v) && (k === 'target' || v >= 0 && v <= 1)))) throw Error('Invalid ' + k);
    }
  }
  // Cubic Hermite-like ease with two editable Bezier ordinates at x = 1/3 and 2/3.
  const easing = ([a, b]) => u => u * (3 * (1 - u) ** 2 * a + u * (3 * (1 - u) * b + u));
  function create(options = {}) {
    check(options);
    const action = options.action ?? 'explain', C = CAST[options.character ?? 'juno'];
    if (!C || !C.skin) throw Error('Unknown Cartoon character ' + options.character);
    const B = props(C), travel = MotionStride.actions.includes(action), speed = options.speed ?? 1;
    const o = { intensity: .75, view: travel ? .95 : .48, emotion: 'calm', fps: 120, ...options, action, locomotion: travel };
    if (o.curve) o.ease = easing(o.curve);
    if (travel) o.distance ??= action === 'jump' ? 360 : 1300;
    const length = travel ? MotionStride.duration(C, action, o) : MotionAct.duration(action, o);
    const duration = length / speed;
    const keys = (travel ? MotionStride.keys(C, action, o) : MotionAct.keys(action, o)).map(k => ({ ...k, t: k.t / speed }));
    if (o.pickup) {
      for (const k of keys) k.t = .18*duration + .64*k.t;
      keys.unshift({t:0,label:'Approach'},{t:.14*duration,label:'Grip'});
      keys.push({t:.86*duration,label:'Release'},{t:duration,label:'Rest'});
    }
    const stage = t => keys.filter(k => k.t <= t + 1e-7).pop()?.label || 'rest';
    const clock = (t, rate) => t >= duration ? length : Math.floor(Math.max(0, t) * rate + 1e-7) / rate * speed;
    function base(t) {
      const time = rate => o.pickup ? clamp((clock(t,rate)/length-.18)/.64)*length : clock(t,rate);
      const u = time(o.fps);
      const frame = travel ? MotionStride.sample(C, action, u, o) : { p: MotionAct.sample(C, action, u, o), x: 0, phase: stage(u / speed) };
      const p = frame.p;
      if (!travel) {
        const finger = time(o.handFPS ?? o.fps), faceTime = time(o.faceFPS ?? o.fps);
        if (finger !== u) {
          const a = MotionAct.sample(C, action, finger, o);
          for (const k of ['armN','armF']) if (!p[k].item) p[k].hand = a[k].hand;
        }
        if (faceTime !== u) p.head = MotionAct.sample(C, action, faceTime, o).head;
      }
      const timed = { ...o, phase: frame.cycle, progress: u / length, duration: length };
      frame.p = MotionRig.apply(C, p, u, timed);
      const faceTime = travel ? u : time(o.faceFPS ?? o.fps);
      frame.p = MotionExpression.apply(C, frame.p, faceTime, { ...timed, progress: faceTime / length });
      if (!travel) MotionAct.resolveContacts(C, frame.p, timed);
      return frame;
    }
    const start = o.pickup && base(0).p.armF.contact.center;
    function sample(t) {
      const frame = base(t);
      if (o.pickup) {
        const u = clock(t,o.fps)/length;
        MotionCup.position(frame.p,B,start,u,o.locks);
        frame.phase = stage(u*duration);
      }
      return frame;
    }
    const rest = action === 'sitexplain' ? 'sit' : action === 'drink' ? 'hold' : 'stand';
    const original = ({ surprise: 'surprised', reach: 'offer', give: 'giveboth', clap: 'clasp' })[action] || action;
    let plan;
    function draw(ctx, t, opts = {}) {
      const saved = g, width = L;
      g = ctx; L = 5.5;
      try {
        const f = clamp(t / duration), base = !!opts.before, size = opts.size || 1;
        let frame, p;
        if (base && (action === 'walk' || action === 'run')) {
          plan ||= planWalk(C, o.distance, action === 'run' ? 'run' : 'calm');
          frame = walkPose(C, plan, f * plan.T);
        } else if (!base) frame = opts.motionFrame || sample(t);
        const x = frame?.x || 0, origin = opts.follow ? 0 : x;
        const at = { ...opts, x: (opts.x || 0) + (opts.flip ? -1 : 1) * size * origin };
        if (frame) p = opts.measureOnly ? person(C, frame.p, true) : show(C, frame.p, at);
        else {
          const d = duration;
          p = act(C, [[0, rest], [.1*d, original, .28*d, 'io'], [.7*d, rest, .26*d, 'io']], f*d, { ...at, ones: 1 });
        }
        const { A, G, at: head } = p.out;
        const joints = { head, neck: p.neck, pelvis: p.hip };
        const anchors = {}, reach = {};
        for (const [side, id] of [['near','N'], ['far','F']]) {
          const a = A['arm' + id], b = G['leg' + id];
          for (const [name, pt] of Object.entries({ Shoulder:a.s, Elbow:a.e, Wrist:a.w, Hip:b.h, Knee:b.k, Ankle:b.a })) joints[side + name] = pt;
          // Recompute actual pivots from the solved ankle. This catches an
          // accidental change after the stride planner pinned the foot.
          const foot = b.foot || {}, r = (foot.rot || 0) * RAD;
          const sole = d => {
            const dx = d * (foot.w ?? 1) * (foot.dir ?? 1);
            return [b.a[0] + B.foot * (dx * Math.cos(r) - GROUND * Math.sin(r)),
              b.a[1] + B.foot * (dx * Math.sin(r) + GROUND * Math.cos(r))];
          };
          joints[side + 'Toe'] = sole(94);
          const state = frame?.contacts?.[side];
          if (state && state !== 'air') {
            const pivot = sole(state === 'toe' ? 94 : state === 'heel' ? HEEL : 0);
            anchors[side] = [x + pivot[0] * B.scale, pivot[1] * B.scale];
          }
          reach[side] = a.short;
        }
        return { joints, reach, anchors, x, contact: A.armF.contact, phase: frame?.phase || stage(t), contacts: frame?.contacts, p };
      } finally { g = saved; L = width; }
    }
    return { C, B, duration, keys, travel, rest, original, options: o, sample, draw };
  }
  return { create, check, easing, rates, locks,
    sequence: clips => MotionSequence.create(clips.map(create)),
    get actions() { return [...MotionAct.actions, ...MotionStride.actions]; },
    get hands() { return MotionAct.hands.slice(); }, get emotions() { return MotionAct.emotions.slice(); } };
})();
