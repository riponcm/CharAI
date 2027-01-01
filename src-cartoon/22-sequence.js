// Link consecutive motion cues without moving either cue or retiming footsteps.
// Both .char and the inspector call the same seekable transition sampler.
const MotionSequence = (() => {
  const item = clip => ({ drink: 'cup', give: 'orange' })[clip.options.action];
  const when = (clip, label) => clip.keys.find(k => k.label === label)?.t;
  const ease = (u, start, end) => E.io(clamp((u-start)/(end-start)));

  // Interpolate in the shoulder frame. A crossing elbow straightens in
  // projection before bending in the opposite direction, avoiding a pole flip.
  function arm(p, left, right, key, B, u) {
    const a = left[key], b = right[key], s = p.rig[key];
    const x = sub(a.w, left.rig[key]), y = sub(b.w, right.rig[key]);
    const w = ease(u,.08,.98), lag = ease(u,.16,1), z = p[key] = mixP(a,b,w);
    // A stride can end partway through a swing. Fade its contribution
    // to zero when blending into a speaking or reaching gesture.
    if (a.stride || b.stride) {
      const still = { ...(a.stride || b.stride), gain:0 };
      z.stride = mixP(a.stride || still,b.stride || still,w);
    }
    if (a.projection || b.projection) {
      const fixed = {idle:0,open:0,raised:0,paired:0,sway:0,behind:false};
      z.projection = mixP(a.projection || fixed,b.projection || fixed,w);
    }
    const angle = (a,b) => lerp(a,near(b*RAD,a*RAD)/RAD,lag);
    z.roll = angle(a.roll,b.roll);
    z.abs = angle(a.abs,b.abs);
    z.hand = mixP(a.hand,b.hand,lag);
    const lift = Math.sin(Math.PI*w);
    if (a.dir*b.dir < 0) {
      const fold = (q,v) => {
        const l = 106*q.l1*B.arm, r = 104*q.l2*B.arm;
        return q.dir * Math.acos(clamp((len(v)**2-l*l-r*r)/(2*l*r),-1,1));
      };
      const start = Math.atan2(x[1],x[0]), finish = near(Math.atan2(y[1],y[0]),start);
      const theta = lerp(start,finish,w), bend = lerp(fold(a,x),fold(b,y),w);
      const l = 106*z.l1*B.arm, r = 104*z.l2*B.arm;
      const limit = l+r-1;
      const radius = Math.min(limit,Math.sqrt(l*l+r*r+2*l*r*Math.cos(bend)));
      const flat = Math.acos(clamp((limit*limit-l*l-r*r)/(2*l*r),-1,1));
      z.dir = clamp(bend/flat,-1,1);
      z.w = [s[0]+radius*Math.cos(theta),s[1]+radius*Math.sin(theta)];
    } else {
      const delta = sub(y,x), n = Math.min(1,len(delta)/(150*B.arm));
      const dx = (key === 'armN' ? -1 : 1)*lift*n*10*B.arm;
      z.w = [s[0]+lerp(x[0],y[0],w)+dx, s[1]+lerp(x[1],y[1],w)+lift*n*14*B.arm];
    }
  }
  function link(left,right) {
    // An absent item or a change in leg topology requires an authored cut.
    if (left.options.pickup || right.options.pickup || left.C !== right.C || left.rest !== right.rest || item(left) !== item(right) || right.options.blend === 0) return null;
    const move = left.travel || right.travel;
    const repeat = item(left) || left.options.action === right.options.action;
    const A = left.duration, B = right.duration;
    const lead = left.travel || repeat ? Math.min(.14,A*.09) : A-when(left,'Release');
    const tail = right.travel || repeat ? Math.min(.16,B*.09) : when(right,'Accent');
    const inTime = Math.min(lead,right.options.blend ?? .66);
    const outTime = Math.min(tail,right.options.blend ?? .66);
    const start = left.sample(A-inTime).p, end = right.sample(outTime).p;
    return { inTime, outTime, sample(dt, raw) {
      if (dt < -inTime || dt >= outTime) return raw;
      const rate = (dt<0 ? left : right).options.fps;
      const u = clamp((Math.floor(dt*rate+1e-7)/rate+inTime)/(inTime+outTime));
      const current = dt<0 ? left : right, p = mixP(start,end,ease(u,.03,.94));
      p.head = mixP(start.head,end.head,ease(u,0,.84));
      p.head.eye = mixP(start.head.eye,end.head.eye,ease(u,0,.61));
      // A blink belongs to its original exposure. Stretching a sampled
      // blink across the bridge creates a half-closed stare.
      p.head.eye.lid = raw.p.head.eye.lid;
      p.head.eye.shut = raw.p.head.eye.shut;
      // Borrow the unmodified stride's feet and root even while facing turns.
      for (const k of ['legN','legF']) {
        p[k] = raw.p[k];
        if (left.options.view === right.options.view || left.options.locks?.includes('legs') ||
            right.options.locks?.includes('legs') || p[k].sit || p[k].foot.rot) continue;
        // Pivot at the planted ankle, one foot at a time. Restore the
        // incoming foot direction before its first swing begins.
        const far = k === 'legF', foot = p[k].foot;
        const turn = ease(u, far ? .03 : .26, far ? .53 : .91);
        const a = start[k].foot, b = end[k].foot;
        const w = lerp(a.dir*a.w,b.dir*b.w,turn);
        p[k] = { ...p[k], foot:{ ...foot, dir:1, w } };
      }
      if (move) {
        p.hip = raw.p.hip;
        p.rig.legN = raw.p.rig.legN;
        p.rig.legF = raw.p.rig.legF;
      }
      for (const k of ['armN','armF']) {
        if (item(left) && k === 'armF') p[k] = raw.p[k];
        else arm(p,start,end,k,left.B,u);
      }
      if (item(left)) MotionAct.resolveContacts(left.C,p,current.options);
      return { ...raw, p, phase:'Transition' };
    }};
  }
  function connect(parts) {
    for (let i=1; i<parts.length; i++) {
      const a = parts[i-1], b = parts[i];
      if (a.pair || b.pair || a.what !== 'motion' || b.what !== 'motion' || Math.abs(a.t+a.T-b.t) > .001) continue;
      a.exit = b.enter = link(a.clip,b.clip);
    }
    return parts;
  }
  function frame(q,u, separate = false) {
    const raw = q.clip.sample(u);
    if (separate) return raw;
    if (q.enter && u < q.enter.outTime) return q.enter.sample(u,raw);
    if (q.exit && u >= q.T-q.exit.inTime) return q.exit.sample(u-q.T,raw);
    return raw;
  }
  function create(clips) {
    if (!clips.length || clips.some(c => c.C !== clips[0].C)) throw Error('A sequence needs one Cartoon character');
    let duration = 0, x = 0;
    const parts = connect(clips.map(clip => {
      const q = { what:'motion', clip, t:duration, T:clip.duration, x };
      duration += q.T;
      x += clip.sample(q.T).x;
      return q;
    }));
    const keys = [];
    for (const q of parts) {
      for (const k of q.clip.keys) {
        if ((q.enter && k.t < q.enter.outTime) || (q.exit && k.t > q.T-q.exit.inTime)) continue;
        keys.push({ t:q.t+k.t, label:k.label });
      }
      if (q.exit) keys.push({t:q.t+q.T,label:'Transition'});
    }
    const at = t => parts.findLast(q => q.t <= t) || parts[0];
    function sample(t,separate) {
      const q = at(t), f = frame(q,Math.max(0,t-q.t),separate);
      return { ...f, x:q.x+f.x };
    }
    function draw(ctx,t,opts = {}) {
      const q = at(t);
      return q.clip.draw(ctx,t-q.t,{ ...opts, before:false, motionFrame:sample(t,opts.before) });
    }
    return { ...clips[0], clips, duration, keys, travel:clips.some(c=>c.travel), sample, draw };
  }
  return { connect, frame, create };
})();
