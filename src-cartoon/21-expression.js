// Facial performance for Motion Lab. Each row controls eyelid taper, iris
// size, brow offset, mouth width, chin and the delay of the eyes on a hold.
// Existing character colours, makeup, marks and accessories remain in use.
const MotionExpression = (() => {
  const styles = {
    krishna:   [.12, 1.04, .17, 1.02, -5, .11],
    radha:     [.22, 1.04, .14, .95, -6, .15],
    balram:    [.10, 1.00, .13, 1.05, 1, .16],
    yashoda:   [.32, .98, .11, .93, 3, .24],
    shiva:     [.42, .97, .07, .88, 7, .29],
    parvati:   [.36, .98, .09, .90, 3, .25],
    ganesha:   [.10, 1.06, .18, .92, 0, .14],
    kartikeya: [.20, .99, .17, 1, -2, .16],
    juno:      [.19, 1.03, .25, 1.04, -3, .12],
    indra:     [.38, .92, .12, .95, 8, .25],
    deva1:     [.32, .98, .15, 1.04, 6, .22],
    deva2:     [.27, 1.01, .13, .95, 2, .17],
    deva3:     [.37, .96, .12, 1, 4, .23],
    asuraking: [.42, .92, .24, 1.02, 9, .19],
    asura1:    [.35, .95, .20, 1.1, 7, .17],
    asura2:    [.30, .98, .15, 1.1, 5, .20],
    asura3:    [.37, .92, .26, .97, 8, .15]
  };
  const byPerson = new Map(Object.entries(styles).map(([name, row]) => [CAST[name], row]));
  const ramp = (x, a, b) => E.io(clamp((x - a) / (b - a)));
  const pulse = (x, a, b, c, d) => ramp(x, a, b) * (1 - ramp(x, c, d));
  const gaze = {
    think: [-.32, -.58], drink: [.4, .65], listen: [.58, -.16], bow: [.15, .62],
    heart: [.05, .3], reach: [.62, .35], give: [.56, .44], cheer: [.24, -.55],
    scold: [.56, .13], whisper: [.66, 0], run: [.68, -.08], jump: [.4, -.26]
  };
  function apply(C, p, t, o = {}) {
    if (o.locks?.includes('head')) return p;
    const [taper, iris, asymmetry, width, chin, delay] = byPerson.get(C) || [.2, 1, .15, 1, 0, .18];
    const { action, emotion } = o, d = o.duration || 3.2;
    const h = { ...p.head }, eye = { ...h.eye }, brow = { ...h.brow };
    const u = clamp(o.progress ?? t / d), strength = clamp(o.intensity ?? .75);
    const keys = MotionAct.actions.includes(action) && MotionAct.keys(action, o);
    const phrase = MotionAct.phrase(C,action,u,o);
    const peak = keys ? keys[2].t / d : .21, release = keys ? keys[5].t / d : .83;
    const lead = pulse(u, 0, peak * .45, release, .95) * strength;
    const hit = pulse(u, peak * .28, peak * .8, peak, peak + .13) * strength;
    const settle = pulse(u, peak, peak + .13, release, .96) * strength;
    // Keep the profile visible during authored head turns toward a partner.
    // Contact poses rely on their own yaw and lip coordinates.
    const profile = action === 'drink' ? 0 : ramp(Math.abs(h.yaw || 0), .66, .93);
    const far = 1 - ramp(Math.abs(h.yaw || 0), .53, .855);
    h.expression = { sip: action === 'drink', profile, far, width, chin, hit, settle };
    h.profile = profile;
    const sign = h.yaw < 0 ? -1 : 1;
    if (!(o.target && action === 'point')) {
      const [x, y] = gaze[action] || [.36, 0];
      // Eyes find the listener first. A short glance follows the hand, then
      // attention returns to the listener before the arm comes home.
      // Briefly follow the accent, then reconnect with the listener. On
      // a long hold avoid staring down at the hand for the entire line.
      const check = phrase ? phrase.glance
        : pulse(t, peak * d + delay, peak * d + delay + .08, release * d - .23, release * d);
      const glance = emotion === 'nervous' ? -.63 : action === 'sitexplain' || action === 'explain' ? -.21 : 0;
      const down = emotion === 'sad' ? .36 : action === 'sitexplain' || action === 'explain' ? .21 * check : 0;
      const aim = lerp(x * sign, .61 * sign, profile);
      eye.px = clamp(lerp(eye.px || 0, aim + check * glance, lead) + .26 * sign * profile * (1 - lead), -.9, .9);
      eye.py = clamp(lerp(eye.py || 0, y + down, lead), -.86, .86);
    }
    const alarm = emotion === 'surprised' || action === 'surprise';
    const focus = emotion === 'angry' || action === 'scold';
    eye.taper = alarm ? taper * .35 : taper;
    eye.size = (eye.size || 1) * iris * (1 - (alarm ? .15 : .05) * hit);
    eye.big = (eye.big || 1) * (1 + .055 * hit - (focus ? .055 : .018) * settle);
    if (emotion === 'happy') eye.smile = (eye.smile || 0) + .055 * settle;
    brow.up = (brow.up || 0) + (focus ? -.09 : .21) * hit;
    brow.ang = (brow.ang || 0) + (focus ? .12 : -.07) * hit;
    const lift = asymmetry * (action === 'think' || emotion === 'nervous' ? 2 : 1);
    h.brow2 = { ...h.brow2, up: (h.brow2?.up ?? brow.up) - lift * (hit + .5 * settle) };
    brow.up += lift * (.6 * hit + settle);
    if (phrase) {
      brow.up += .35*phrase.attention;
      h.brow2.up += .21*phrase.attention;
      // The listener's eyes soften slightly as the head nods. Do not
      // overwrite the mouth drawing, which may be controlled by speech.
      if (action === 'listen') eye.bot -= .18*phrase.syllable;
      if (h.mouth === 'talk') {
        h.jaw = (h.jaw || 0) + 5*phrase.syllable;
        h.ms = (h.ms || 1)*(1 + .075*phrase.syllable);
      }
    }
    if (o.blink !== false && o.blink !== 0 && !alarm) {
      // Ease into the keyed shut drawing and release a little more slowly.
      const start = peak * d + .008 * d, end = peak * d + Math.min(.065 * d, .12);
      const lid = keys ? pulse(t, start - .055, start, end, end + .084) : 0;
      // Long holds have their own deterministic blink clock, even on seek.
      const period = 2.3 + delay * 3, beat = (t + delay + .2) % period;
      eye.lid = Math.max(lid, pulse(beat, 0, .06, .103, .193) * pulse(u, 0, .1, .9, 1));
    }
    h.eye = eye; h.brow = brow;
    if (action !== 'drink' && h.mouth !== 'none') {
      h.ms = (h.ms || 1) * (1 + .055 * hit - .025 * settle);
      if (['gasp', 'talk', 'laugh', 'o'].includes(h.mouth)) h.jaw = (h.jaw || 0) + 4 * hit + settle;
    }
    return { ...p, head: h };
  }
  return { apply };
})();
