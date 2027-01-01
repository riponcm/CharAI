// Measure the solved joints returned by the actual Cartoon drawing pass.
// The thresholds are review hints, not an automatic score for the acting.
const MotionReview = (() => {
  const dist = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  const angle = (a,b,c) => {
    const u = [a[0]-b[0], a[1]-b[1]], v = [c[0]-b[0], c[1]-b[1]];
    return Math.atan2(u[0]*v[1]-u[1]*v[0], u[0]*v[0]+u[1]*v[1]) * 180 / Math.PI;
  };
  const sides = ['near','far'];
  function measure(frame, last, dt, scale) {
    const j = frame.joints, angles = {}, speeds = {};
    for (const side of sides) {
      angles[side + 'Elbow'] = angle(j[side+'Shoulder'], j[side+'Elbow'], j[side+'Wrist']);
      angles[side + 'Knee'] = angle(j[side+'Hip'], j[side+'Knee'], j[side+'Ankle']);
    }
    for (const k in j) speeds[k] = last && dt ? scale*dist(j[k],last.joints[k])/dt : 0;
    return { angles, speeds };
  }
  function scan(clip, ctx, hz = 24) {
    const flags = [], frames = [], B = clip.B, action = clip.options.action;
    let drift = 0, peak = 0, error = 0, supports = 0;
    const count = Math.min(720, Math.ceil(clip.duration * hz));
    for (let i = 0; i <= count; i++) {
      const t = Math.min(i / Math.min(hz, count/clip.duration), clip.duration);
      const { joints, reach, contacts, anchors, phase, x, contact } = clip.draw(ctx, t, { shadow:0, measureOnly:true });
      const f = { t, joints, reach, contacts, anchors, phase, x, contact };
      const last = frames[i-1], dt = last ? t-last.t : 0;
      Object.assign(f, measure(f, last, dt, B.scale));
      frames.push(f);
      const flag = (kind, side, value) => {
        const prev = flags.findLast(z => z.kind === kind && z.side === side);
        if (prev && t - prev.end <= 1.51/hz) { prev.end = t; prev.value = Math.max(value, prev.value); }
        else flags.push({ t, end:t, kind, side, value });
      };
      if (contact) {
        if (contact.clearance < -1) flag('Prop overlap','far',-contact.clearance);
        if (contact.gap > .5) flag('Finger gap', 'far', contact.gap);
        if (contact.engaged && dist(contact.rim,contact.lip) > 1) flag('Lip gap','far',dist(contact.rim,contact.lip));
      }
      for (const k in joints) if (!joints[k].every(Number.isFinite)) flag('Invalid joint', k, 1);
      for (const side of sides) {
        const wrist = joints[side+'Wrist'];
        peak = Math.max(peak, f.speeds[side+'Wrist']);
        error = Math.max(error, reach[side]);
        if (reach[side] > 4*B.arm) flag('Reach limited', side, reach[side]);
        if (dist(joints.head, wrist) < 72*B.head && !['think','listen','whisper','drink'].includes(action)) flag('Face overlap', side, dist(joints.head, wrist));
        if (!last) continue;
        for (const part of ['Elbow','Knee']) {
          const key = side+part, a = f.angles[key], b = last.angles[key];
          const change = Math.min(Math.abs(a-b), 360-Math.abs(a-b));
          if (a*b < 0 && change > 55) flag(part+' reversal', side, change);
          else if (change > 70) flag(part+' jump', side, change);
        }
        if (dist(wrist,last.joints[side+'Wrist']) > 100*B.arm) flag('Wrist jump', side, f.speeds[side+'Wrist']);
        if (anchors[side] && last.anchors[side] && contacts[side] === last.contacts[side]) {
          const d = dist(anchors[side],last.anchors[side]);
          drift = Math.max(drift,d); supports++;
          if (d > 1) flag('Foot drift',side,d);
        }
      }
    }
    return { frames, flags, drift, peak, error, supports };
  }
  return { scan, measure };
})();
if (typeof module === 'object') module.exports = MotionReview;
