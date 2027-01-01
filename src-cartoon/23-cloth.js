// Fabric follows the solved skeleton. Derive each drawing from the current
// pose and its delayed sash and wind channels so seeking is deterministic.
const MotionCloth = (() => {
  function solve(R) {
    const { A, G, B, H, N, p } = R;
    const load = a => {
      const raised = clamp(1 - (a.e[1] - a.s[1]) / (108 * B.arm));
      const reach = clamp(Math.abs(a.w[0] - a.s[0]) / (208 * B.arm));
      return clamp(.55 * raised + .40 * reach + 3 * (a.lift || 0));
    };
    const near = load(A.armN), far = load(A.armF);
    const lean = clamp((N[0] - H[0]) / (100 * B.torso), -1, 1);
    const twist = clamp((p.rig.twist || 0) + (p.tw || 0) / 30, -1, 1);
    const lag = p.rig.secondary === false ? 0 : clamp((R.sash + .45 * R.w) / 65, -1.6, 1.6);
    const bend = clamp((p.bend || 0) / (12 * B.torso), -1, 1);
    const compression = clamp(1 - len(sub(N, H)) / (266 * B.torso), 0, .28);
    const strain = clamp(.62 * lean + .42 * (far - near) + .3 * twist + .2 * bend, -1, 1);
    const step = clamp((G.legN.k[0] - G.legF.k[0]) / (225 * B.leg), -1, 1);
    const sway = clamp(lag - .35 * lean - .21 * twist, -1.75, 1.75);
    return { near, far, lean, twist, lag, bend, compression, strain, step, sway };
  }
  function shirtPoint(R, x, y) {
    const { Q, belly, cloth: c } = R;
    const side = x < 0 ? -1 : 1, load = x < 0 ? c.near : c.far;
    const edge = clamp(Math.abs(x) / 68), hem = clamp(1 - y / .56);
    const give = Math.sin(Math.PI * clamp(y + .1));
    const tension = (load + .5 * Math.max(0, -side * c.strain)) * edge;
    const dx = side * (belly * clamp(1 - Math.abs(y - .3) * 1.6) +
      hem * (4 + 5 * tension) * edge + 3 * c.compression * give);
    const dy = .04 * tension * (1 - give) + hem * (.017 * c.sway * x / 72 - .012 * give);
    return Q(x + dx + 5 * c.sway * hem, y + dy);
  }
  function shirtFolds(R) {
    const { Q, C, cloth: c } = R, u = C.upper, hem = u.hem ?? -.1;
    if (u.band) {
      const band = [-90, -48, 0, 48, 90].map(x => shirtPoint(R, x, hem + .035 - .028 * (1 - (x / 90) ** 2)));
      line(curve(band), 25, u.band);
    }
    for (const side of [-1, 1]) {
      const pull = side < 0 ? c.near : c.far;
      const strain = side * c.strain, force = clamp(.45 + .48 * pull + .42 * strain);
      const y = .285 + .095 * side + .15 * pull + .07 * strain;
      const a = Q(side * 76, y), b = Q(side * (39 - 7 * pull), y - .079 - .13 * force);
      const tip = Q(side * (26 - 12 * force), y - .086 - .105 * force);
      ink([a, b, tip], 2.8 + 2.8 * force, u.fold || INK, .16, .04);
      if (pull > .08) {
        ink([Q(side * 74, .73 + .05 * pull), Q(side * 49, .64), Q(side * 19, .61 - .09 * pull)],
          4.4 * pull, u.fold || INK, .25, .12);
      }
    }
    // A narrow underside runs toward the side where the cloth gathers.
    const s = c.strain;
    ink([Q(-56, .076 - .05 * s), Q(-10, .051), Q(33, .074 + .05 * s)], 3.8, u.fold || INK, .09, .08);
  }

  // A loose cuff can travel slightly across the lower leg. The knee and
  // ankle remain fixed and the overlap always covers the shin.
  function dhoti(R, q, e) {
    const { cloth: c, m, B } = R;
    const flex = clamp(1 - len(sub(q.a, q.h)) / (290 * B.leg));
    const drift = clamp(10 * c.sway + (q === R.G.legN ? 6 : -6) * c.step, -13, 13);
    const waist = mix(q.h, q.k, .42), knee = mix(q.h, q.k, .82);
    const end = [e[0] + drift * m, e[1] - 12 * flex * m];
    const T = tube([[...q.h, 62 * m], [waist[0] + .22 * drift, waist[1], (71 + 8 * flex) * m],
      [knee[0] + .6 * drift, knee[1], (66 + 9 * flex) * m], [...end, 50 * m]], { flat1: 1 });
    const out = new Path2D(T); out.addPath(ell(...end, 50 * m, 17, T.dir - Math.PI / 2));
    return Object.assign(out, { hem: T.hem, dir: T.dir });
  }
  function pleat(R) {
    const { Q, C, cloth: c, p, G } = R;
    const show = clamp(p.pleat), start = (Q.surface || Q)(10, .02);
    const knees = mix(G.legN.k, G.legF.k, .5);
    const y = lerp(start[1], knees[1] + 51 * R.m, show);
    if (y < start[1] + 29 * R.m || G.legN.sit) return;
    const x = lerp(start[0], knees[0], .32) + 19 * c.sway + 17 * c.step;
    const mid = [lerp(start[0], x, .5) - 9 * c.twist, lerp(start[1], y, .5)];
    const T = tube([[...start, 18], [...mid, 20], [x, y, 22]], { flat1: 1 });
    shape(T, C.lower.c, 3.5);
    ink([start, [mid[0] + 5, mid[1]], [x + 4, y - 7]], 4, C.lower.fold, .15, .1);
  }

  function skirtHem(R, hem) {
    const c = R.cloth, lift = Math.abs(c.sway) * 11, split = c.step * 10;
    return hem.map(([x, y], i) => {
      const s = i - 1, wave = 1 - Math.abs(s);
      return [x + (23 + wave * 7) * c.sway + s * lift,
        y + s * (split + 9 * c.sway) - lift + wave * (3 + 4 * c.twist)];
    });
  }
  function skirtFold(R, u, a) {
    const { hem: h, cloth: c, C } = R, v = 2 * u - 1;
    const x = lerp(h[0][0], h[2][0], u) + Math.sin(u * Math.PI) * c.sway * 7;
    const y = lerp(h[1][1], h[v < 0 ? 0 : 2][1], v * v);
    const b = mix(a, [x, y], .54);
    b[0] += (12 * c.step * v - 16 * c.sway + 9 * c.twist) * R.B.wide;
    ink([a, b, [x, y]], 4.4 + 2 * v * c.strain, C.lower.fold, .12, .4);
  }

  function sash(R) {
    const { Q, C, p, cloth: c, belly, m } = R, S = C.sash;
    const root = Q(62 + belly, .206 + .026 * c.strain);
    const waist = (x, y) => Q(x, y + .025 * c.strain * x / 68 + .008 * c.lag);
    function belt() {
      const z = belly, b = blob([waist(-62 - z, .33), waist(-11 * c.twist, .28), waist(62 + z, .33),
        waist(68 + z, .16), waist(68, -.03), waist(-8 * c.sway, -.08), waist(-72, -.05), waist(-68 - z, .16)]);
      shape(b, S.c);
      inside(b, null, () => {
        ink([waist(-70 - z, .22), waist(-8, .15 + .03 * c.twist), root], 4.3, S.fold, .22, .12);
        ink([waist(-70, .05), waist(1, .018), waist(33, .068), root], 4.5, S.fold, .20, .3);
      });
    }
    function tail() {
      if (S.tail === 0) return;
      const b = p.tailBack ? Q(-52, .2) : root;
      for (const [bias, length, width] of [[.13, 178, 24], [-.075, 153, 21]]) {
        // Build a hanging ribbon as three links of fixed length. Its free
        // end responds more strongly to the delayed cloth channel.
        const free = p.legN.sit ? Math.min(length * m, Math.max(24, -b[1] - 30 * m)) : length * m;
        const points = [[...b, 12 * m]];
        for (let i = 1; i <= 3; i++) {
          const a = bias + c.sway * (.12 + .24 * i) - .18 * c.lean * (3 - i);
          const [x, y] = points[i - 1], d = free / 3;
          points.push([x + Math.sin(a) * d, y + Math.cos(a) * d, (width - (3 - i) * 3) * m]);
        }
        const T = tube(points, { flat1: 1 });
        shape(T, S.c);
        ink(points.map(([x, y], i) => [x + 3 * i * bias, y - i * 3]), 4, S.fold, .2, .15);
      }
    }
    function knot() {
      if (S.tail === 0) return;
      const [x, y] = root;
      shape(ell(x, y, 21 * m, 22 * m, c.strain * .44), S.c);
      ink([[x - 10, y - 8], [x + 2, y - 2 + c.lag], [x + 8, y + 10]], 3.6, S.fold, .2, .2);
    }
    return { tail, belt, knot };
  }
  return { solve, shirtPoint, shirtFolds, dhoti, pleat, skirtHem, skirtFold, sash };
})();
