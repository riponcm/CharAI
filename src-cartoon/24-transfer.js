// A paired cue uses one world path and one exposure clock. No ownership state
// survives a sample, so a seek across the exchange works in both directions.
const MotionTransfer = (() => {
  const smooth = (t,a,b) => E.io(clamp((t-a)/(b-a)));
  const pulse = (u,a,b,c,d) => smooth(u,a,b)*(1-smooth(u,c,d));
  const phases = [[0,'Notice'],[.13,'Offer'],[.28,'Reach'],[.46,'Contact'],
    [.5,'Secure'],[.54,'Release'],[.59,'Withdraw'],[.76,'Lift'],[.9,'Settle']];

  function prepare(f, bad) {
    for (const actor of f.actors) for (const cue of actor.cues) {
      if (cue.motion?.action !== 'give' || cue.args.to == null) continue;
      const target = f.actors.find(a=>a.id === cue.args.to);
      if (!target || target === actor || target.pet) {
        bad(cue.line,'give needs a different Cartoon person as its recipient');
        continue;
      }
      const other = target.cues.find(c=>Math.abs(c.t-cue.t)<.001 && c.name !== 'say');
      if (cue.pair || (other && (other.pair || other.motion?.action !== 'reach'))) {
        bad(cue.line,target.id+' already has another action at the exchange');
        continue;
      }
      const receive = other || {name:'motion',args:{},t:cue.t,line:cue.line,motion:{action:'reach'}};
      if (!other) target.cues.push(receive);
      const options = cue.motion;
      const seconds = MotionAct.duration('give',options)/(options.speed || 1);
      if (other && receive.motion.duration && Math.abs(receive.motion.duration/(receive.motion.speed || 1)-seconds)>.001) {
        bad(cue.line,'The offer and reach must have matching durations');
        continue;
      }
      // Inherit the giver's clock when the reach is implicit.
      Object.assign(receive.motion,{duration:options.duration ?? 3.2,speed:options.speed ?? 1,fps:options.fps ?? 120});
      if ([cue,receive].some(c=>c.motion.locks?.includes('far'))) {
        bad(cue.line,'The far hand must be free to pass the orange');
        continue;
      }
      const pair = {giver:actor.id,receiver:target.id,line:cue.line};
      cue.pair = receive.pair = pair;
    }
  }

  function participant(actor, q) {
    const C = actor.C, B = props(C), scale = B.scale*actor.size;
    return {id:actor.id, C, B, scale, q,
      local: p => [(p[0]-q.x)*q.dir/scale,p[1]/scale],
      world: p => [q.x+q.dir*p[0]*scale,p[1]*scale] };
  }

  function plan(giver, receiver) {
    const a = giver.q, b = receiver.q;
    const distance = (b.x-a.x)*a.dir;
    if (distance <= 0 || a.dir === b.dir) throw Error('Face the two actors toward each other to pass the orange');
    const span = v=>v.scale*(204*v.B.arm+52*v.B.hand+26*v.B.wide);
    const fraction = distance/(span(giver)+span(receiver));
    if (fraction < .7 || fraction > 1.035) throw Error('Move the two actors to a reachable separation, about '+Math.round(.95*(span(giver)+span(receiver)))+' stage units');
    const middle = lerp(a.x,b.x,span(giver)/(span(giver)+span(receiver)));
    const height = v => v.world(v.q.clip.sample(0).p.rig.armF)[1]+47*v.B.arm*v.scale;
    // The taller actor spends more of the arm span reaching downward.
    // Shift the meeting point toward that shoulder before solving the wrists.
    const x = middle + .22*a.dir*(height(giver)-height(receiver));
    const y = (height(giver)+height(receiver))*.5;
    if (Math.abs(height(giver)-height(receiver)) > .33*distance) throw Error('The two hands are too far apart vertically. Adjust actor size.');
    const hand = giver.scale*giver.B.hand;
    // Stage the offer across the front of the giver. Keep the same arm
    // throughout the shot. A long reach or a locked pose needs the far arm.
    let nearOffer = fraction < .99 && !a.clip.options.locks?.length &&
      a.clip.options.correctives !== false && (a.clip.options.view ?? .5) >= .35;
    const at = (v,dx,dy)=>v.world([dx*v.B.arm,fit(v.C,POSES.stand).neck[1]+dy*v.B.arm]);
    const home = at(giver,186,96), gift = at(receiver,184,91);
    function path(u) {
      const extend = smooth(u,.13,.465), take = smooth(u,.59,.83);
      const pos = mix(mix(home,[x,y],extend),gift,take);
      // A short shared dip marks loading the receiving palm. A lifted
      // inspection of the fruit follows before it settles into the cradle.
      pos[1] += hand*(10*pulse(u,.04,.13,.13,.23)-14*Math.sin(Math.PI*extend)
        +8*pulse(u,.46,.53,.54,.63)-30*pulse(u,.7,.82,.84,.99));
      return pos;
    }

    function poseAt(v,u,t,center) {
      const giving = v === giver, {C,B,q} = v;
      const near = giving && nearOffer;
      const reach = giving ? pulse(u,.085,.39,.6,.86) : pulse(u,.22,.44,.61,.86);
      const linked = giving ? 1-smooth(u,.59,.825) : smooth(u,.29,.46);
      const close = giving ? 1-smooth(u,.54,.59) : smooth(u,.46,.52);
      const own = giving === (u+1e-9 < .54);
      const options = q.clip.options;
      const strength = options.secondary === false ? 0 : (options.intensity ?? .75);
      // The free arm checks the lean, follows the load and swings through
      // once on recovery. Keep the delay proportional on very short shots.
      const swing = lag => {
        const x = u - lag * Math.min(1/q.T, .32);
        return strength * (giving
          ? -.11*pulse(x,0,.08,.08,.19) + .98*pulse(x,.105,.33,.33,.52)
            + .57*pulse(x,.36,.55,.59,.71) - .17*pulse(x,.63,.75,.75,.87)
            + .17*pulse(x,.76,.86,.86,.95)
          : -.1*pulse(x,.08,.17,.17,.26) + .5*pulse(x,.27,.45,.45,.57)
            + .23*pulse(x,.49,.55,.57,.7));
      };
      const focus = pulse(u,giving ? .05 : .16,giving ? .2 : .33,.7,.92);
      const o = { ...options, action:'give', duration:q.T, progress:u,
        view:clamp((options.view ?? .5)+.135*focus), turn:near ? .28 : .10*reach, locomotion:false };
      const k = giving ? .47*smooth(u,.08,.4)+.53*smooth(u,.61,.88)
        : .47*smooth(u,.2,.45)+.53*smooth(u,.63,.92);
      const p = MotionAct.sample(C,'give',k*q.T,o);
      const nod = giving ? pulse(u,.585,.68,.68,.79) : pulse(u,.74,.83,.84,.95);
      // Arm leading from the shoulder, followed by a smaller shift of weight.
      if (!o.locks?.includes('torso')) {
        p.neck[0] += B.torso*(19*reach+6*nod);
        p.neck[1] += B.torso*(5*reach+8*nod);
        p.bend += 5*reach;
        p.neck[0] += B.torso*(near ? 17 : 9)*(1-reach)*(giving ? linked : 1-linked);
        const lean = strength * (giving ? 1 : .78) * (1-smooth(u,.63,.88));
        p.neck[0] += B.torso*(21*lean + 12*swing(0));
        p.neck[1] += B.torso*7*lean;
        if (!o.locks?.includes('legs')) {
          p.hip[0] += B.leg*((6+15*strength)*reach-3*nod-9*lean);
          p.hip[1] += B.leg*(6+5*reach)*strength;
          p.legN.a[0] -= 43*B.leg*strength;
          p.legF.a[0] += 29*B.leg*strength;
        }
      }
      p.head.tilt += 4*nod-2*reach;
      // The giver relaxes the spare hand toward the hip. The recipient
      // lifts theirs to their heart in thanks.
      const spare = giving ? smooth(u,.6,.86) : smooth(u,.62,.81);
      const rest = fit(C,POSES.stand).armN;
      const finish = fit(C,giving ? POSES.hips : POSES.heart).armN;
      if (!o.locks?.includes('near')) {
        p.armN = mixP(rest,finish,spare);
        p.armN.w[0] += B.arm*(giving ? 21*reach : 14*Math.sin(Math.PI*spare));
        p.armN.w[1] -= B.arm*(giving ? 11*reach : 9*Math.sin(Math.PI*spare));
        p.armN.abs = finish.abs;
      }
      const posed = MotionRig.apply(C,p,t,o);
      const r = MotionExpression.apply(C,posed,t,o);
      if (!near && strength && !o.locks?.includes('near')) {
        const free = MotionRig.followArm(rest,r.rig.armN,r.hip,B,false,swing);
        // Fold the elbow before bringing the fingertips to the chest.
        const lift = smooth(u,.56,.81);
        r.armN = mixP(free,finish,lift);
        r.armN.projection = {idle:1-lift,open:0,raised:0,paired:0,sway:free.sway};
        r.armN.w[0] += B.arm * 19 * Math.sin(Math.PI * lift);
        r.armN.w[1] += B.arm * 17 * Math.sin(Math.PI * lift);
      }
      const h = r.head, a = r.armF;
      h.eye = { ...h.eye, px:.62-.3*focus, py:.04+.49*focus };
      // The underlying give pose is sampled on a warped clock. Schedule
      // blinks on the real beat so neither actor blinks during shared contact.
      const blink = giving ? .68 : .168;
      h.eye.shut = 0;
      h.eye.lid = pulse(t,blink*q.T-.056,blink*q.T,blink*q.T+.042,blink*q.T+.125);
      h.mouth = (!giving && u>.74 && u<.91) ? 'laugh' : 'smile';
      // Present the receiving palm before advancing. The released hand
      // lowers on a separate arc once the other actor has taken the load.
      const key = near ? 'armN' : 'armF';
      const shoulder = r.rig[key];
      if (near) shoulder[0] = Math.min(shoulder[0]+(15+12*reach)*B.wide, r.neck[0]+15*B.wide);
      const empty = (giving ? [72,183] : [106,125]).map((n,i)=>shoulder[i]+n*B.arm);
      if (giving) {
        const settle = strength*smooth(u,.73,.93);
        empty[0] -= 24*settle*B.arm;
        empty[1] += 15*settle*B.arm;
        a.relax = strength*smooth(u,.72,.9);
      }
      a.open = reach;
      a.abs = giving ? lerp(46,-6,linked)+4*reach+29*a.relax : -8-reach-7*nod;
      a.aw = 1; a.ia = 0; a.depth = 1;
      a.contact = {hideItem:!own, mirrorItem:!giving, itemScale:hand/(v.scale*B.hand)};
      // Solve the palm in world space, then recompute each pad from the
      // final wrist. The orange is drawn only inside the owner's hand.
      const grip = MotionAct.orangeContact(C,r,close);
      const target = sub(v.local(center),sub(grip.center,a.w));
      a.w = mix(empty,target,linked);
      a.w[1] += (giving ? 13 : 12)*B.arm*Math.sin(Math.PI*linked);
      if (linked < 1) {
        const offset = sub(a.w,shoulder), d = len(offset);
        if (d > 208*B.arm) a.w = mix(shoulder,a.w,208*B.arm/d);
      }
      MotionAct.orangeContact(C,r,close);
      if (near) {
        // The contact solver uses the prop track. Bind it to the visible
        // arm only once both pads and wrist are final.
        delete a.elbowEdge;
        r.armN = a;
        // Keep the far arm on its own socket. The torso occludes its
        // projected silhouette as the giver turns towards profile.
        const back = r.rig.armF;
        r.armF = MotionRig.followArm({ ...rest,top:0 },back,r.hip,B,true,swing);
        r.armF.projection = {idle:1,open:0,raised:0,paired:0,sway:r.armF.sway,behind:true};
      }
      return {p:r,key,x:0,center:v.world(a.contact.center),owner:own,grip:close,linked,
        reach:len(sub(a.w,shoulder))/(210*B.arm)};
    }

    function sample(seconds) {
      const fps = a.clip.options.fps;
      const t = seconds>=a.T ? a.T : Math.floor(Math.max(0,seconds)*fps+1e-7)/fps;
      const u = t/a.T, center = path(u);
      const phase = phases.findLast(([start])=>u+1e-9>=start)[1];
      const from = poseAt(giver,u,t,center), to = poseAt(receiver,u,t,center);
      // When the giver leaves first the receiver keeps the fruit. Let
      // the eyes follow the departure, then release the thank-you pose.
      if (seconds>a.T && receiver.q.clip.options.secondary !== false) {
        const elapsed=seconds-a.T, p=to.p, locks=b.clip.options.locks || [];
        if (!locks.includes('head')) {
          p.head.eye.px+=.26*smooth(elapsed,0,.36);
          p.head.eye.lid=pulse(elapsed,.38,.47,.49,.6);
          p.head.tilt+=3*Math.sin(2.6*elapsed)*Math.exp(-elapsed);
        }
        if (!locks.includes('near')) {
          const w=smooth(elapsed,.16,1.18);
          p.armN=mixP(p.armN,fit(receiver.C,POSES.stand).armN,w);
          p.armN.projection={idle:w,open:0,paired:0,raised:0,sway:0};
        }
      }
      return {t,phase,center,owner:from.owner?giver.id:receiver.id,from,to};
    }
    function paint(frame) {
      const prev = [SK, SKD, L], [cx,cy] = frame.center;
      const radius = GRIP_PROFILE.orange.radius*hand;
      g.save();
      try {
        L = 5.5*hand;
        place(cx,cy,0,hand*a.dir,hand,()=>HELD.orange());
        g.clip(ell(cx,cy,radius+1.8*hand,radius+1.8*hand));
        for (const [v,h] of [[giver,frame.from],[receiver,frame.to]]) {
          const arm = h.p[h.key];
          SK = v.C.skin.c; SKD = v.C.skin.d;
          place(v.q.x,0,0,v.scale*v.q.dir,v.scale,()=>{
            L = 5.5;
            contactHand(arm.w,arm.abs*RAD,v.B.hand,null,null,{...arm.contact,frontOnly:true});
          });
        }
      } finally { g.restore(); [SK,SKD,L] = prev; }
    }
    const reachable = () => [0,.32,.47,.53,.58,.78,1].every(u=>{
      const frame = sample(u*a.T);
      return Math.max(frame.from.reach,frame.to.reach)<=1.01;
    });
    if (nearOffer && !reachable()) nearOffer = false;
    if (!nearOffer && !reachable()) throw Error('The shared grip is out of reach. Move the actors closer.');
    return {sample,paint,start:a.t,end:a.t+a.T,giver:giver.id,receiver:receiver.id};
  }
  function bind(f, bad) {
    const pairs=[];
    for (const actor of f.actors) for (const q of actor.parts || []) {
      if (!q.pair || q.pair.giver!==actor.id) continue;
      const target = f.actors.find(a=>a.id===q.pair.receiver);
      const b = target.parts.find(p=>p.pair===q.pair);
      if (!b || Math.abs(q.t-b.t)>.001) {
        bad(q.pair.line,'Both actors must be available at the start of the transfer');
        continue;
      }
      try {
        const pair = plan(participant(actor,q),participant(target,b));
        q.transfer = b.transfer = pair;
        q.role='from'; b.role='to';
        pair.until = Math.min(...[actor,target].map(a=>a.parts.find(c=>c.t>q.t)?.t ?? Infinity));
        pairs.push(pair);
      } catch(e) { bad(q.pair.line,e.message); }
    }
    return pairs;
  }
  function sampleAll(pairs,t) {
    return pairs.filter(p=>p.start<=t && t<p.until).map(pair=>({pair,frame:pair.sample(t-pair.start)}));
  }
  function report(pairs,t) {
    return sampleAll(pairs,t).map(({pair,frame})=>{
      const {phase,center,owner,from,to}=frame;
      const grasp = h=>({arm:h.key,center:h.center,grip:h.grip,linked:h.linked,reach:h.reach,draws:!h.p[h.key].contact.hideItem});
      return {item:'orange',giver:pair.giver,receiver:pair.receiver,phase,center,owner,from:grasp(from),to:grasp(to)};
    });
  }
  return {prepare,bind,sampleAll,report};
})();
