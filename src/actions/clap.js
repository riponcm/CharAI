// actions/clap.js - real clapping: the elbows stay at the sides, the hands open wide and the palms meet. times = number of claps, or for = seconds.
// beat = seconds from one clap to the next. In a crowd give each person another beat and start, or they clap like one machine.
(function (g) { (g.CharActions = g.CharActions || {}).clap = {
  channel: 'arms', contact: true, doc: 'clap: the hands open and meet in front of the chest (times = claps, or for = seconds; beat = seconds per clap)', args: { times: 4, for: 0, beat: 0.34 }, loop: a => [0.3, 0.3 + Math.max(0.2, Math.min(1.5, +a.beat || 0.34))], release: 0.35, face: 'happy',
  depth: (t, a, len) => { const b = Math.max(0.2, Math.min(1.5, +a.beat || 0.34)), span = Math.max(b, len - 0.65), n = Math.max(1, Math.round(span / b)), q = Math.max(0, Math.min(n, (t - 0.3) / span * n)); return { clap: 1, apart: Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * (t < 0.3 ? 0.5 : q + 0.5)), 0.85) * (a.deep || 1) }; },
  // the keys move the hands of the classic characters; the others follow `depth` above. The palms meet half way through each beat
  keys: [0, 0.5, 1].map(q => ({ t: a => 0.3 + q * Math.max(0.2, Math.min(1.5, +a.beat || 0.34)), handNear: ['chest', q === 0.5 ? 0.32 : 0.35, q === 0.5 ? 0.02 : 0.12], handFar: ['chest', q === 0.5 ? 0.32 : 0.3, q === 0.5 ? 0 : -0.08], hands: 'open' })) }; })(typeof self !== 'undefined' ? self : this);
