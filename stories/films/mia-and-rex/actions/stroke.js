// stroke - the near hand strokes an animal's head from the brow back over the crown to the neck, three times, the wrist leading.
// The animal's nuzzle(at=<this person>) keeps its head under the middle of the strokes.
(function (g) {
  const X = 0.08, Y = 0.19, down = [[-0.14, -0.02, 6], [0.06, 0.02, 14], [0.27, -0.15, 10]], T = 0.86, keys = [];
  const at = (dx, dy) => ['front', X + dx, Y + dy];
  keys.push({ t: 0.26, handNear: at(-0.14, -0.02), wristNear: -20, hands: { near: 'relaxed' }, lean: 4, head: 5 });
  for (let i = 0; i < 3; i++) {
    const t = 0.48 + i * T;
    down.forEach(([x, y, w], k) => keys.push({ t: t + 0.25 * k, handNear: at(x, y), wristNear: w, lean: 4, head: 5, hands: { near: 'open' } }));
    if (i < 2) keys.push({ t: t + 0.68, handNear: at(0.05, 0.10), wristNear: -24, lean: 4, head: 5 });
  }
  for (const [t, x, y] of [[2.98, 0.2, -0.05], [3.24, 0.06, 0.02], [3.5, 0.1, 0]]) keys.push({ t, handNear: at(x, y), wristNear: 8, lean: 4, head: 5 });   // and rests there
  (g.CharActions = g.CharActions || {}).stroke = { channel: 'arms', doc: 'stroke an animal\'s head and neck three times', face: 'happy', contact: true, release: 0.5, keys };
})(typeof self !== 'undefined' ? self : this);
