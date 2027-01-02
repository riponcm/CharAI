// stage.js - composes a parsed film script into frames (STAGE.md sections 4-5).
// UMD: window.CharStage in the browser, module.exports in Node.
//
//   CharStage.compile(parsed, lib) -> film { duration, diagnostics, frame(t) -> SVG string, ...helpers for tools }
//   CharStage.mount(el, parsed, lib) -> { seek(t), duration, diagnostics, film }
//
// lib = { skins, sets, puppets, props } (defaults to the globals CharSkins, CharSets, CharPuppets, CharProps).
// Everything is a pure function of time: frame(t) reads no state left by an earlier frame.
// Actors are driven by CharPerform when it is loaded, otherwise by the small Standin below.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root, require('./script.js'));
  else root.CharStage = factory(root, root.CharScript);
})(typeof self !== 'undefined' ? self : this, function (root, CharScript) {
  'use strict';
  const G = typeof globalThis !== 'undefined' ? globalThis : root;
  function dep(name, file) {
    if (G[name]) return G[name];
    if (typeof require === 'function' && file) { try { const m = require(file); G[name] = m; return m; } catch (e) { /* not available */ } }
    return null;
  }
  const FW = 1280, FH = 720;   // frame size

  // ---------- math ----------
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const ease = u => { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const fx = v => (Math.round(v * 100) / 100).toString();
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function lerpObj(a, b, u) {   // numeric blend of two plain objects/arrays; non-numbers switch at the middle
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return b.map((v, i) => lerpObj(a[i] === undefined ? v : a[i], v, u));
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      const o = {};
      for (const k of Object.keys(b)) o[k] = k in a ? lerpObj(a[k], b[k], u) : b[k];
      for (const k of Object.keys(a)) if (!(k in b)) o[k] = a[k];
      return o;
    }
    return u < 0.5 ? (a === undefined ? b : a) : b;
  }
  function blinkAt(t, seed) {   // irregular deterministic blinks, 0..1 closed
    const P = 2.7, k = Math.floor(t / P + seed);
    let b = 0;
    for (const j of [k - 1, k]) {
      const bt = (j - seed) * P + 0.3 + hash(j + seed * 13) * (P - 0.6);
      const d = Math.abs(t - bt);
      if (d < 0.09) b = Math.max(b, 1 - d / 0.09);
    }
    return b;
  }

  // ---------- skins -> rig character ----------
  const charCache = new WeakMap();
  function charOf(skin) {
    const R = dep('CharRig', './rig.js');
    if (!skin) return R.defaultCharacter();
    if (charCache.has(skin)) return charCache.get(skin);
    if (R.skinCharacter) { const c = R.skinCharacter(skin); charCache.set(skin, c); return c; }
    const ch = R.defaultCharacter();
    const pr = skin.proportions || {};
    ch.proportions = Object.assign({}, ch.proportions, pr, { radius: Object.assign({}, ch.proportions.radius, pr.radius || {}) });
    if (skin.palette) ch.palette = Object.assign({}, ch.palette, skin.palette);
    if (skin.style) ch.style = Object.assign({}, ch.style, skin.style);
    if (skin.hair) ch.hair = skin.hair;
    charCache.set(skin, ch);
    return ch;
  }

  // ======================================================================================
  // Standin performer: used only when CharPerform is not loaded. Stand, idle breathing,
  // walk/run/sneak/enter through CharGait (no foot slide while moving), turn, hold/drop,
  // wave/cheer, face moods via the mouth. Other actions are shown as standing.
  // ======================================================================================
  const Standin = {
    standin: true,
    actions: CharScript.STANDIN_ACTIONS,
    compile(skin, events, env) {
      const R = dep('CharRig', './rig.js'), Gt = dep('CharGait', './gait.js');
      const ch = charOf(skin), pr = ch.proportions, s = env.scale || 62;
      const ground = typeof env.ground === 'function' ? env.ground : () => env.ground;
      const anchors = env.anchors || {};
      const diagnostics = [];
      const gaitOf = (preset, speed) => {
        const prm = { preset, speed: speed || 1 }, p = Gt.resolve(prm);
        const S = p.stride * (pr.thigh + pr.shin) * Math.sqrt(p.speed);
        return { prm, S, v: S * Gt.cycleRate(prm) * s };   // v in px/s
      };
      let x = env.x === undefined ? 200 : env.x, facing = env.facing || 1;
      const moves = [], arms = [], faces = [], turns = [], ends = [];
      const placeX = v => typeof v === 'number' ? v : anchors[v] ? anchors[v][0] : null;
      events.forEach((ev, i) => {
        const a = ev.args || {};
        let end = ev.t + 0.25;
        const mv = { walk: 'walk', run: 'run', sneak: 'sneak', enter: 'walk', jump: 'run' }[ev.action];
        if (mv) {
          let x0 = x, to = placeX(a.to);
          if (ev.action === 'enter') { to = x; x0 = clamp(x + (a.from === 'right' ? 700 : -700), -90, (env.width || 2000) + 90); }
          if (to === null) { diagnostics.push({ code: 'bad-arg', t: ev.t, line: ev.line, message: `cannot find place '${a.to}'.` }); to = x; }
          const g = gaitOf(mv, a.speed);
          const dur = Math.abs(to - x0) / g.v;
          if (dur > 0.01) {
            const dir = Math.sign(to - x0);
            moves.push({ t0: ev.t, t1: ev.t + dur, x0, x1: to, dir, g });
            turns.push({ t: ev.t, f: dir });
            facing = dir;
            end = ev.t + dur + 0.3;
          }
          x = to;
          if (ev.action === 'jump') diagnostics.push({ code: 'standin', t: ev.t, line: ev.line, severity: 'info', message: 'stand-in performer: jump shown as a run' });
        } else if (ev.action === 'turn') { facing = -facing; turns.push({ t: ev.t, f: facing }); end = ev.t + 0.3; }
        else if (ev.action === 'hold') arms.push({ t: ev.t, kind: 'hold', prop: a.prop, how: a.how || 'front' });
        else if (ev.action === 'drop') arms.push({ t: ev.t, kind: 'drop' });
        else if (ev.action === 'wave' || ev.action === 'cheer' || ev.action === 'point' || ev.action === 'reach') { arms.push({ t: ev.t, kind: ev.action, dur: 1.6 }); end = ev.t + 1.6; }
        else if (ev.action === 'face') { faces.push({ t: ev.t, mood: a.mood }); end = ev.t + 0.2; }
        else if (ev.action === 'stand' || ev.action === 'idle' || ev.action === 'look' || ev.action === 'nod') { /* standing is the default */ }
        else diagnostics.push({ code: 'standin', t: ev.t, line: ev.line, severity: 'info', message: `stand-in performer: '${ev.action}' shown as standing` });
        ends[i] = end;
      });

      function stand(t, rootX) {
        const br = Math.sin(t * 2.1) * 0.012;
        return {
          root: [rootX, pr.thigh + pr.shin + pr.ankleHeight - 0.045 + br],
          pelvisTilt: 0, spineLean: 0.03 + br, chestTwist: 0, neck: 0, headTilt: 0.02 + br,
          legs: { near: { foot: [rootX + 0.12, pr.ankleHeight], footAngle: 0 }, far: { foot: [rootX - 0.13, pr.ankleHeight], footAngle: 0 } },
          arms: { near: { shoulder: 0.1 + br, elbow: 0.28, wrist: 0.1 }, far: { shoulder: -0.1, elbow: 0.32, wrist: 0.1 } },
          face: { blink: 0, mouth: 'neutral', eye: [0.3, 0], brow: 0.2 },
          secondary: { hair: 0.05, hair2: 0.05, cloth: 0.03 },
        };
      }
      function walkPose(m, t) {
        const d = m.g.v * clamp(t - m.t0, 0, m.t1 - m.t0), cyc = d / (m.g.S * s);
        return { pose: Gt.pose(m.g.prm, cyc - Math.floor(cyc), ch), x: m.x0 + m.dir * d };
      }
      function bodyAt(t) {
        let m = null;
        for (const mm of moves) if (mm.t0 <= t) m = mm;
        if (!m) return { pose: stand(t, 0), x: env.x === undefined ? 200 : env.x, walking: false };
        const w = walkPose(m, t);
        if (t <= m.t1) {   // blend in from standing over 0.2 s
          const u = smooth((t - m.t0) / 0.2);
          return { pose: u < 1 ? lerpObj(stand(t, w.pose.root[0]), w.pose, u) : w.pose, x: w.x, walking: true };
        }
        const u = smooth((t - m.t1) / 0.3);   // settle into standing
        return { pose: u < 1 ? lerpObj(w.pose, stand(t, w.pose.root[0]), u) : stand(t, w.pose.root[0]), x: m.x1, walking: false };
      }
      const ARM = {
        hold: { up: { shoulder: 2.5, elbow: 0.25, wrist: -0.2 }, front: { shoulder: 1.05, elbow: 0.75, wrist: -0.3 }, side: { shoulder: 0.25, elbow: 0.15, wrist: 0 } },
        cheer: { shoulder: 2.8, elbow: 0.2, wrist: 0 },
        point: { shoulder: 1.5, elbow: 0.05, wrist: 0 },
        reach: { shoulder: 1.3, elbow: 0.2, wrist: 0 },
      };
      function armsAt(t, base) {
        const near = Object.assign({}, base.near), far = Object.assign({}, base.far);
        let held = null, holdW = 0, holdArm = null;
        // the latest hold/drop before t decides what the near hand carries
        for (const a of arms) if (a.t <= t && (a.kind === 'hold' || a.kind === 'drop')) {
          if (a.kind === 'hold') { held = a; holdW = smooth((t - a.t) / 0.3); holdArm = ARM.hold[a.how] || ARM.hold.front; }
          else { holdW = held ? 1 - smooth((t - a.t) / 0.3) : 0; held = null; }
        }
        let out = holdArm ? lerpObj(near, holdArm, holdW) : near;
        let outFar = far;
        for (const a of arms) if (a.dur && t >= a.t && t < a.t + a.dur) {
          const w = smooth((t - a.t) / 0.3) * smooth((a.t + a.dur - t) / 0.3);
          let tgt = a.kind === 'wave' ? { shoulder: 2.55, elbow: 0.55 + 0.45 * Math.sin((t - a.t) * 15), wrist: 0.2 } : ARM[a.kind];
          if (a.kind === 'cheer') outFar = lerpObj(far, { shoulder: 2.7, elbow: 0.25, wrist: 0 }, w);
          if (!held) out = lerpObj(out, tgt, w); else outFar = lerpObj(outFar, tgt, w);
        }
        return { near: out, far: outFar, held: held && t >= held.t + 0.15 ? held : null };
      }
      const MOUTH = { happy: 'smile', scared: 'open', surprised: 'open', determined: 'neutral', sad: 'neutral', neutral: 'neutral' };
      function sample(t) {
        const b = bodyAt(t), pose = b.pose;
        let f = env.facing || 1;
        for (const tr of turns) if (tr.t <= t) f = tr.f;
        const ar = armsAt(t, pose.arms);
        pose.arms = { near: ar.near, far: ar.far };
        let mood = null;
        for (const fc of faces) if (fc.t <= t) mood = fc.mood;
        pose.face = Object.assign({}, pose.face, { blink: blinkAt(t, (env.x || 0) % 7), mouth: mood ? MOUTH[mood] || 'neutral' : pose.face.mouth || 'neutral' });
        // feet follow uneven ground: each foot target is moved by the ground height under it
        const gx = ground(b.x);
        let drop = 0;
        for (const side of ['near', 'far']) {
          const L = pose.legs[side], wx = b.x + f * (L.foot[0] - pose.root[0]) * s;
          const dy = (ground(wx) - gx) / s;   // + = ground lower under this foot
          L.foot = [L.foot[0], L.foot[1] - dy];
          drop = Math.max(drop, dy);
        }
        pose.root = [pose.root[0], pose.root[1] - drop * 0.8];
        const held = ar.held ? { prop: ar.held.prop, joint: 'wrist.near', angle: 0 } : null;
        return { x: b.x, y: gx, facing: f, pose, swaps: { hand: held ? 'grip' : 'relaxed', mouth: pose.face.mouth, eye: 'open', brow: 'neutral' }, held, scale: s };
      }
      return { sample, end: i => ends[i] === undefined ? 0 : ends[i], diagnostics };
    },
    draw(skin, smp) {
      const R = dep('CharRig', './rig.js'), s = smp.scale || 62;
      const drawn = skin && (skin.parts || skin.swaps || skin.chains || skin.build) ? skin : charOf(skin);   // rig.js draws skins itself
      return `<g transform="scale(${smp.facing || 1} 1)">${R.render(drawn, smp.pose, { x: -smp.pose.root[0] * s, y: 0, scale: s })}</g>`;
    },
  };

  // rig joints of a sample in stage px (used for held props and by tools/check.cjs)
  // Convention (CharPerform.draw): rig point p maps to (x + facing*p.x*scale*sq.x, y - p.y*scale*sq.y).
  // The stand-in draws its gait pose shifted by -root.x instead (standin = true).
  function jointsOf(skin, smp, scale, standin) {
    const R = dep('CharRig', './rig.js');
    if (!smp || !smp.pose || !smp.pose.root) return null;
    const ch = charOf(skin), sol = R.solve(ch, smp.pose), J = sol.joints;
    const s = smp.scale || scale, f = smp.facing || 1, r0 = standin ? smp.pose.root[0] : 0;
    const sq = (!standin && smp.pose.squash) || [1, 1];
    const W = p => [smp.x + f * (p[0] - r0) * s * sq[0], smp.y - p[1] * s * sq[1]];
    const out = { root: W(J.root), head: W([J.headBase[0], J.headBase[1] + ch.proportions.head * 1.1]), feet: {}, hands: {} };
    for (const side of ['near', 'far']) {
      const fp = R.footPoints(ch, J['ankle.' + side], sol.angles['foot.' + side]);
      out.feet[side] = { heel: W(fp.heel), toe: W(fp.toe), ankle: W(J['ankle.' + side]), low: Math.max(...fp.ground.map(p => W(p)[1])) };
      const ha = sol.angles['hand.' + side], hs = (ch.proportions.hand || 1) * 0.1;
      const wr = J['wrist.' + side];
      out.hands[side] = W([wr[0] + Math.cos(ha) * hs, wr[1] + Math.sin(ha) * hs]);
    }
    return out;
  }

  // ---------- fallback set ----------
  const PLAIN_SET = {
    name: 'plain', width: 1280, height: 720, ground: 600, actorScale: 62, anchors: { left: 200, center: 640, right: 1080 },
    layers: [{ depth: 0, draw: () => '<rect x="-50" y="-50" width="1380" height="820" fill="#cfe3ee"/><rect x="-50" y="600" width="1380" height="200" fill="#8fb37a"/>' }],
  };

  // bare stage (a film with no set line): transparent, flat ground, no scenery. stage width= ground= scale=
  function bareSet(st) {
    st = st || {};
    return { name: 'bare', bare: true, width: st.width || 2400, height: FH, ground: st.ground || 600, actorScale: st.scale || 68, anchors: { left: 200, center: 640, right: 1080 }, layers: [] };
  }

  function normalizeLib(lib) {
    lib = lib || {};
    return {
      skins: lib.skins || G.CharSkins || {}, sets: lib.sets || G.CharSets || {},
      puppets: lib.puppets || G.CharPuppets || {}, props: lib.props || G.CharProps || {},
    };
  }

  // text helpers for captions, bubbles and cards
  function wrap(text, size, maxW) {
    const cw = size * 0.53, out = [];
    for (const para of String(text).split('\n')) {
      let line = '';
      for (const w of para.split(/\s+/)) {
        const tryL = line ? line + ' ' + w : w;
        if (tryL.length * cw > maxW && line) { out.push(line); line = w; } else line = tryL;
      }
      out.push(line);
    }
    return { lines: out, width: Math.max(...out.map(l => l.length * cw)) };
  }
  const FONT = `'Trebuchet MS', 'Segoe UI', Verdana, sans-serif`;
  const SERIF = `Georgia, 'Palatino Linotype', 'Times New Roman', serif`;

  // ======================================================================================
  // The skin a skin extends. Before v2.0.0 every person was drawn in the classic format; those people are now
  // called classic-<name>, so a classic skin that extends a plain name still gets the body it was written for.
  const CLASSIC_KEYS = ['build', 'proportions', 'parts', 'swaps', 'palette', 'outline', 'headTop', 'farShade', 'grip', 'handZ'];
  function baseName(skin, skins) {
    const n = skin.extends, b = skins[n];
    return !skin.look && CLASSIC_KEYS.some(k => skin[k] !== undefined) && b && b.look === 'v2' && skins['classic-' + n] ? 'classic-' + n : n;
  }

  function compile(parsed, libIn, opts) {
    opts = opts || {};
    if (typeof parsed === 'string') parsed = CharScript.parse(parsed);
    const P = parsed, lib = normalizeLib(libIn);
    const realPerf = dep('CharPerform', null);
    const Perf = opts.standin ? Standin : (realPerf || Standin);
    const libDiag = CharScript.validate(P, lib);

    // ----- set -----
    const sdecl = P.sets[0] || { name: 'plain' };
    const set = P.sets[0] ? (lib.sets[sdecl.name] || PLAIN_SET) : bareSet(P.stage);
    const variantName = (sdecl.variant && set.variants && set.variants[sdecl.variant]) ? sdecl.variant : (set.defaultVariant || null);
    const pal = Object.assign({}, set.palette || {}, (set.variants && variantName && set.variants[variantName]) || {});
    const W = set.width || FW, H = set.height || FH;
    const ground = typeof set.ground === 'function' ? (x => set.ground(x)) : (() => (set.ground === undefined ? H - 120 : set.ground));
    const actorScale = set.actorScale || 62;
    const horizon = (P.stage && P.stage.horizon) || set.horizon;   // px from the top; people who walk away rise toward it
    const anchors = {};
    for (const k of Object.keys(set.anchors || {})) {
      const v = set.anchors[k];
      anchors[k] = Array.isArray(v) ? [v[0], v[1] === undefined || v[1] === null ? ground(v[0]) : v[1]] : [v, ground(v)];
    }
    const placeOf = v => typeof v === 'number' ? [v, ground(v)] : (anchors[v] ? (typeof anchors[v] === 'function' ? anchors[v](0).slice() : anchors[v].slice()) : null);
    // declared puppets, props and actors are also places (where they were put at the start)
    for (const d of P.puppets.concat(P.props, P.actors)) { const p = placeOf(d.at); if (p && !anchors[d.name]) anchors[d.name] = p; }

    // ----- mistakes the page would only show as a wrong picture: errors with the line to change -----
    {
      const acts = (typeof globalThis !== 'undefined' ? globalThis : {}).CharActions || {};
      const actorNames = P.actors.map(d => d.name);
      const stageX = v => { const p = typeof v === 'number' ? [v] : (anchors[v] && typeof anchors[v] !== 'function' ? anchors[v] : null); return p ? p[0] : null; };
      for (const st of P.statements) if (st.kind === 'actor') for (const c of st.calls) {
        // a body move must end on the stage: 0 .. width
        if (c.moves && c.given && 'to' in c.given) {
          const x = stageX(c.given.to);
          if (x !== null && (x < 0 || x > W)) {
            const edge = x < 0 ? 0 : W, what = typeof c.given.to === 'number' ? '' : ` ('${c.given.to}' is at x=${Math.round(x)})`;
            libDiag.push({ code: 'off-stage', line: st.line, severity: 'error', message: `${st.target}: ${c.name}(to=${c.given.to}) is off the stage${what}; the stage is ${W} wide. Write a place from 0 to ${W}, for example ${c.name}(to=${edge}).` });
          }
        }
        // a pair action needs a partner who is another actor
        const pd = acts[c.name];
        if (pd && typeof pd === 'object' && pd.pair) {
          const w = c.given && c.given.with, others = actorNames.filter(n => n !== st.target);
          const eg = `${c.name}(with=${others[0] || 'Name'})`;
          if (w === undefined || w === '') libDiag.push({ code: 'pair-partner', line: st.line, severity: 'error', message: `${st.target}: ${c.name} needs a partner. Write ${eg}. Actors it could be: ${others.length ? others.join(', ') : '(none, declare a second actor first)'}.` });
          else if (others.indexOf(w) < 0) libDiag.push({ code: 'pair-partner', line: st.line, severity: 'error', message: `${st.target}: ${c.name}(with=${w}) names ${w === st.target ? 'itself' : 'no actor'}.${w === st.target ? '' : CharScript.suggest(w, others)} Write ${eg}. Actors it could be: ${others.length ? others.join(', ') : '(none, declare a second actor first)'}.` });
        }
      }
    }

    // ----- clock: beat grids (tempo) and world freezes -----
    // Script times are real (film) time. Actors, puppets and the water live in world time, which
    // stands still during a freeze: world = real minus the frozen time before it. On a beat grid an
    // actor's pose holds between grid steps and moves quickly into the next one, landing on it.
    const freezes = [], tempos = [];
    for (const st of P.tracks.clock || []) for (const c of st.calls) {
      if (!isFinite(st.t)) continue;
      if (c.name === 'freeze') freezes.push({ t: st.t, d: Math.max(0, +c.args.for || 0) });
      else if (c.name === 'tempo') tempos.push({ t: st.t, bpm: +c.args.bpm || 0, div: Math.max(1, Math.round(+c.args.div || 1)), snap: clamp(+c.args.snap || 0.3, 0.02, 1), who: c.args.who || '' });
    }
    freezes.sort((a, b) => a.t - b.t); tempos.sort((a, b) => a.t - b.t);
    const toWorld = r => { let w = r; for (const f of freezes) w -= clamp(r - f.t, 0, f.d); return w; };
    const toReal = w => { let r = w; for (const f of freezes) if (w > toWorld(f.t) + 1e-9) r += f.d; return r; };
    const gridAt = (name, r) => {
      let g = null;
      for (const q of tempos) if (q.t <= r + 1e-6 && (!q.who || q.who === name)) g = q;
      return g && g.bpm > 0 ? { g: 60 / g.bpm / g.div, snap: g.snap } : null;
    };
    const quant = (name, r) => {
      const G = gridAt(name, r);
      if (!G) return r;
      const g = G.g, sn = G.snap * g, n = Math.ceil(r / g - 1e-7), rn = n * g;
      return (n - 1) * g + (r >= rn - sn ? g * smooth((r - (rn - sn)) / sn) : 0);
    };

    // ----- wind (script target `wind`): amount at real time r, + blows toward +x. Performers read it
    // for their spring chains (hair, scarf, cloth). gust: up in the first quarter, gone by the end.
    const windAt = r => {
      const list = [];
      for (const st of P.tracks.wind || []) for (const c of st.calls) if (isFinite(st.t)) list.push({ t: st.t, c });
      list.sort((a, b) => a.t - b.t);
      let base = 0, g = 0;
      for (const { t, c } of list) {
        if (t > r) break;
        const a = (+c.args.amount || 0) * (c.args.from === 'left' ? 1 : -1), u = (r - t) / Math.max(0.05, +c.args.over || 0);
        if (c.name === 'blow') base = lerp(base, a, smooth(u));
        else if (u < 1) g += a * smooth(u / 0.25) * (1 - smooth((u - 0.35) / 0.65));
      }
      return base + g;
    };

    // ----- actors -----
    // a skin may say extends: '<other skin>' and change only some keys (usually the palette);
    // a key set to null in parts, swaps or chains removes that item of the base skin
    // a skin written in the classic format (build, parts, palette ...) on a name that is now a new-look person
    // is built on the classic one: extends: 'mannequin' from before v2.0.0 means 'classic-mannequin'
    const skinOf = name => {
      const s = lib.skins[name];
      if (!s || !s.extends) return s || null;
      const from = baseName(s, lib.skins);
      if (!lib.skins[from] || from === name) return s;
      const base = skinOf(from);
      const m = Object.assign({}, base, s);
      for (const k of ['palette', 'proportions', 'swaps', 'parts', 'chains', 'build', 'motion', 'springs', 'body', 'face', 'hair', 'wear']) if (base[k] && s[k]) m[k] = Object.assign({}, base[k], s[k]);
      for (const k of ['parts', 'swaps', 'chains']) if (m[k]) { m[k] = Object.assign({}, m[k]); for (const q of Object.keys(m[k])) if (m[k][q] === null) delete m[k][q]; }
      delete m.extends;
      return m;
    };
    const actors = P.actors.map(a => {
      let skin = skinOf(a.skin);
      if (skin && set.silhouette) skin = Object.assign({}, skin, { silhouette: set.silhouette });   // a silhouette set draws every figure in one colour
      const start = placeOf(a.at) || [200, ground(200)];
      const env = { ground, anchors, scale: actorScale * a.scale, x: start[0], facing: a.facing, width: W, height: H, horizon,
        grid: w => { const G = gridAt(a.name, toReal(w)); return G ? G.g : 0; },
        wind: w => windAt(toReal(w)), carry: {} };   // beat grid step (s) at world time w, 0 = none
      // two-handed props a v2 person holds against the belly (docs/PROPS.md), with their scale=
      for (const p of P.props) if (((lib.props || {})[p.kind] || {}).carry) env.carry[p.name] = p.scale || 1;
      return { name: a.name, decl: a, skin, env, events: [], perf: null, P: Perf };
    });
    // who says what, for idle listeners (listen=off on the actor or the stage switches it off)
    for (const A of actors) {
      A.env.name = A.name;
      A.env.listen = A.decl.listen !== false && !(P.stage && P.stage.listen === false);
      const cache = new Map();
      A.env.hear = () => {
        const out = [];
        for (const B of actors) {
          if (B === A || !B.perf || !B.perf.lines) continue;
          let c = cache.get(B);
          if (!c || c.perf !== B.perf) cache.set(B, c = { perf: B.perf, lines: B.perf.lines().map(q => Object.assign(q, { at: w => B.perf.place(w) })) });
          out.push(...c.lines);
        }
        return out;
      };
    }
    const actorBy = {};
    actors.forEach(A => { actorBy[A.name] = A; });
    // an actor as a place is where it is at that moment, at the height of its eyes (look, point, reach at it)
    for (const A of actors) {
      const start = anchors[A.name];
      let busy = false;
      anchors[A.name] = t => {
        if (!A.perf || busy || !isFinite(t)) return start;
        busy = true;
        try { const s = A.perf.sample(t); return [s.x, s.y - (s.height || 3 * A.env.scale) * 0.82]; } catch (e) { return start; } finally { busy = false; }
      };
    }
    // the performer wants events sorted by time; A.order maps a source-order index to the sorted one
    const compileActor = A => {
      const idx = A.events.map((e, i) => i).sort((a, b) => A.events[a].t - A.events[b].t || a - b);
      A.order = [];
      idx.forEach((orig, k) => { A.order[orig] = k; });
      A.sorted = idx.map(i => A.events[i]);
      try { return A.P.compile(A.skin, A.sorted, A.env); }
      catch (e) {
        libDiag.push({ code: 'performer', line: A.decl.line, severity: 'error', message: `the performer failed for ${A.name}: ${e.message}. The stand-in is used instead.` });
        A.P = Standin;
        return Standin.compile(A.skin, A.sorted, A.env);
      }
    };

    // ----- puppets: state changes and moves, built in order while times resolve -----
    const puppets = P.puppets.map(p => {
      const def = lib.puppets[p.kind] || null;
      const start = placeOf(p.at) || [300, ground(300)];
      const initial = def ? (def.initial || Object.keys(def.states)[0]) : 'none';
      return { name: p.name, decl: p, def, scale: p.scale, changes: [{ t: -1e9, state: initial }], moves: [], turns: [], start, pending: null, facing0: p.facing };
    });
    const pupBy = {};
    puppets.forEach(p => { pupBy[p.name] = p; });
    // an animal of the new look as a place is where it is at that moment, at the top of its head (a person looks, points, reaches at it)
    for (const U of puppets) if (U.def && U.def.crown && anchors[U.name] && typeof anchors[U.name] !== 'function') {
      const start = anchors[U.name], POST = { sit: 1, lie: 1, crouch: 1 };
      anchors[U.name] = t => {
        if (!(t > 0)) return start;
        let a = 'stand', b = 'stand', t0 = -9;
        for (const c of U.changes) if (c.t <= t && c.state !== 'look' && c.state !== 'nuzzle' && !(c.auto && c.state === 'stand')) { const n = POST[c.state] ? c.state : 'stand'; if (n !== b) { a = b; b = n; t0 = c.t; } }
        const q = pupPos(U, t), A = U.def.crown(a, t), B = U.def.crown(b, t), k = smooth((t - t0) / 0.6), f = flipsOf(U).reduce((s, e) => e.t <= t ? e.f : s, U.facing0);
        return [q.x + f * U.scale * lerp(A[0], B[0], k), q.y + U.scale * lerp(A[1], B[1], k)];
      };
    }
    function pupPos(U, t) {
      let m = null;
      for (const mm of U.moves) if (mm.t0 <= t) m = mm;
      if (!m) return { x: U.start[0], y: U.start[1], moving: false };
      if (t >= m.t1) return { x: m.to[0], y: m.to[1], moving: false };
      const u = (t - m.t0) / (m.t1 - m.t0);
      let pu;
      if (U.def && U.def.ease) pu = U.def.ease(u, m, U.moves);   // the puppet's own speed profile (src/quad.js)
      else if (m.step) { const n = m.n, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; pu = (k + smooth(f)) / n; }
      else pu = ease(u);
      const x = lerp(m.from[0], m.to[0], pu);
      let y;
      const onGround = Math.abs(m.from[1] - ground(m.from[0])) < 3 && Math.abs(m.to[1] - ground(m.to[0])) < 3;
      if (m.travel === 'air') y = lerp(m.from[1], m.to[1], pu) - m.arc * Math.sin(Math.PI * pu);
      else y = onGround ? ground(x) : lerp(m.from[1], m.to[1], pu);
      return { x, y, moving: true, dir: Math.sign(m.to[0] - m.from[0]) };
    }
    function pupEnds(st) {
      const U = pupBy[st.target];
      let c = st.calls[0];
      if (!U || !U.def) return [st.t];
      if (U.pending && U.pending.t < st.t) U.changes.push(U.pending);   // a state that starts as the last ends replaces its 'then'
      U.pending = null;
      if (c.name === 'turn') { U.turns.push({ t: st.t }); return [st.t + 0.2]; }
      const sd = U.def.states[c.name];
      if (!sd) return [st.t];
      // a state may pick its own goal from a moving target (src/quad.js chase, flee, pounce): sd.aim -> { to, for, speed }
      if (sd.aim) { const r = sd.aim(c.args, pupPos(U, st.t), st.t, v => pupBy[v] ? (tt => pupPos(pupBy[v], tt)) : (q => q ? () => ({ x: q[0], y: q[1] }) : null)(placeOf(v))); if (r) c = Object.assign({}, c, { args: Object.assign({}, c.args, r) }); }
      U.changes.push({ t: st.t, state: c.name, args: c.args });
      let end = st.t;
      if (sd.travel && c.args.to !== undefined) {
        const from = pupPos(U, st.t);
        // cut short any move still running
        for (const mm of U.moves) if (mm.t1 > st.t) { mm.to = [from.x, from.y]; mm.t1 = st.t; }
        let to = placeOf(c.args.to) || [from.x, from.y];
        if (sd.travel === 'air' && c.args.up) to = [to[0], to[1] - c.args.up];   // up= px above the place: a branch, another animal's back
        const dist = Math.hypot(to[0] - from.x, to[1] - from.y);
        const mv = { t0: st.t, state: c.name, from: [from.x, from.y], to, travel: sd.travel, arc: sd.travel === 'air' ? (c.args.arc || Math.min(160, 0.3 * dist + 30)) : 0 };
        if (sd.step) { mv.n = Math.max(1, Math.round(dist / (sd.stepLength || 40))); mv.step = sd.step; mv.t1 = st.t + mv.n * sd.step; }
        else mv.t1 = st.t + (c.args.for || dist / (c.args.speed || sd.speed || 200) + (sd.ramp || 0));   // ramp: s lost speeding up and slowing down
        if (dist < 0.5) mv.t1 = st.t;
        U.moves.push(mv);
        end = mv.t1;
      } else if (c.args.for || sd.dur) end = st.t + (c.args.for || (typeof sd.dur === 'function' ? sd.dur(c.args) : sd.dur));
      if (end > st.t && (sd.then || (!sd.loop && !sd.travel))) U.pending = { t: end, state: sd.then || U.changes[0].state, auto: true };
      return [end];
    }

    // ----- paired actions (docs/PAIRS.md): 'A: hug(with=B)' -----
    // A walks (or turns) to the distance the pair file asks for, B turns to face A, then both play their
    // role from the same moment: A 'hug.a', B 'hug.b'. Each role is told how far apart the two stand
    // (apart, in its own head heights), how tall the partner is (size, partner / self) and how heavy
    // (push, partner / self), so keys can kneel for a child or stagger more for a heavier shove.
    const pairDef = name => { const g = typeof globalThis !== 'undefined' ? globalThis : {}; const p = (g.CharActions || {})[name]; return p && p.pair && p.a && p.b ? p : null; };
    function bodyOf(A, smp) {
      const ch = charOf(A.skin), pr = ch.proportions, k = smp.scale || A.env.scale;
      const front = ch.body ? Math.max(...[0.25, 0.4, 0.55, 0.7, 0.85].map(f => ch.body.profile(f * pr.torso).front)) : 0.28;   // the belly counts
      const b = ch.body ? ch.body.b : {}, mot = (A.skin && A.skin.motion) || {};
      const mass = Math.pow(smp.height || 3 * k, 2) * (0.5 + (b.chest || 0.9) + 0.8 * (b.belly || 0)) * (0.7 + 0.6 * (mot.weight === undefined ? 0.5 : mot.weight));
      return { k, front: front * k, arm: (pr.upperArm + pr.foreArm) * k, height: smp.height || 3 * k, mass };
    }
    // speed=2 plays both roles twice as fast; for=s sets the length of the action itself (not the walk-up)
    const roleLen = pd => Math.max(...['a', 'b'].map(r => Math.max(0, ...(pd[r].keys || []).map(k => +k.t || 0))));
    function pairSpeed(c) {
      const pd = pairDef(c.name), f = +c.args.for, sp = +c.args.speed;
      if (f > 0) return Math.max(0.2, Math.min(5, roleLen(pd) / f));
      return sp > 0 ? Math.max(0.2, Math.min(5, sp)) : 1;
    }
    const lastEnd = A => { const i = A.events.length - 1; try { const e = A.perf.end(A.order[i]); return isFinite(e) ? e : A.events[i].t; } catch (e) { return A.events[i].t; } };
    // the closest the two torsos come while both play their roles (px; negative = they overlap)
    // free space between two facing torsos (px; negative = overlap), compared height by height where both
    // torsos are (a child's head does not count); a child's front against a grown-up's knee
    function torsoGap(A, B, sA, sB, side) {
      const la = A.perf.pointOf(sA, 'torsoLine'), lb = B.perf.pointOf(sB, 'torsoLine');
      let g = Infinity;
      for (const p of la) for (let i = 0; i + 1 < lb.length; i++) {
        const q = lb[i], r = lb[i + 1], lo = Math.min(q[1], r[1]), hi = Math.max(q[1], r[1]);
        if (p[1] < lo || p[1] > hi || hi - lo < 1e-6) continue;
        const x = q[0] + (r[0] - q[0]) * (p[1] - q[1]) / (r[1] - q[1]);
        g = Math.min(g, side * x - side * p[0]);
      }
      if (!isFinite(g)) {
        const aHigh = Math.max(...la.map(p => -p[1])) > Math.max(...lb.map(p => -p[1]));
        g = aHigh ? side * B.perf.pointOf(sB, 'torso')[0] - side * A.perf.pointOf(sA, 'knee')[0] : side * B.perf.pointOf(sB, 'knee')[0] - side * A.perf.pointOf(sA, 'torso')[0];
      }
      return g;
    }
    function clearance(A, B, t0, t1, side) {
      let m = Infinity, mc = Infinity, miss = 0, lastT = Infinity;
      // overlap counts until the first touch has landed: after a hit the partner's reaction (a stagger, a fall) is its own
      for (let t = t0; t <= t1 + 1e-6; t += 0.08) { const a = A.perf.sample(t), b = B.perf.sample(t); if ([a, b].some(s => s.contacts && s.contacts.some(q => q.w > 0.99))) { lastT = t; break; } }
      if (!isFinite(lastT)) lastT = t1;   // over the whole role, while a hand is on the partner; how far a hand falls short (px)
      for (let t = t0; t <= t1 + 1e-6; t += 0.08) {
        const sA = A.perf.sample(t), sB = B.perf.sample(t);
        if (!A.perf.pointOf || !B.perf.pointOf) return Infinity;
        const touching = [sA, sB].some(s => s.contacts && s.contacts.some(q => q.w > 0.5));
        const g = torsoGap(A, B, sA, sB, side);
        if (t <= lastT + 0.1 || [sA, sB].some(s => s.contacts && s.contacts.some(q => q.w > 0.99))) m = Math.min(m, g);   // while holding on; after a hit lets go the partner may fall anywhere
        if (touching) mc = Math.min(mc, g);
        if (touching) for (const X of [A, B]) { const s = contactSolve(X, t); for (const q of (s && s.contactErr) || []) if (q.w > 0.99 && !q.reachable) miss = Math.max(miss, q.err * s.scale); }
      }
      return { all: m, touch: isFinite(mc) ? mc : m, miss };
    }
    function playPair(A, B, c, wt, line) {
      if (!A.perf) A.perf = compileActor(A);
      if (isV2(A) && isV2(B)) return playPairV2(A, B, c, wt, line);
      const nA = A.events.length, nB = B.events.length;
      const sA = A.perf.sample(wt), sB = B.perf.sample(wt), bA = bodyOf(A, sA), bB = bodyOf(B, sB);
      const pd = pairDef(c.name), want = (pd.gap === undefined ? 0.5 : +pd.gap) * Math.min(bA.arm, bB.arm);
      let dist = bA.front + bB.front + want, end = wt;
      // the pair file's gap is the closest the torsos come during the action: play it, measure, correct
      // then: torsos never overlap; a hand that falls short brings the two closer while there is room
      const tol = 0.03 * Math.min(bA.k, bB.k);
      const tried = [];
      const replay = dd => { A.events.length = nA; B.events.length = nB; A.perf = compileActor(A); B.perf = compileActor(B); return placePair(A, B, c, wt, line, dd, bA, bB); };
      for (let i = 0; i < 6; i++) {
        const r = replay(dist);
        end = r.end;
        const m = clearance(A, B, r.t, r.end, r.side);
        if (!isFinite(m.touch)) break;
        tried.push({ dist, end, bad: (m.all < -tol ? 1e6 + -m.all : 0) + Math.max(0, m.miss - tol) });
        let d = 0;
        if (m.all < -tol) d = -m.all;
        else if (m.miss > tol && m.all > tol) d = -Math.min(m.miss, m.all);
        else if (Math.abs(want - m.touch) > tol && !(m.miss > tol && want > m.touch)) d = want - m.touch;
        if (Math.abs(d) < tol) break;
        dist += d;
      }
      // keep the best try: no overlap first, then the hands closest to their targets
      const best = tried.reduce((p, q) => q.bad < p.bad - 1e-6 ? q : p, tried[tried.length - 1] || { dist });
      if (tried.length && best !== tried[tried.length - 1]) end = replay(best.dist).end;
      // the release leaves them apart: if they would stand closer than a third of an arm, A steps back
      if (A.perf.pointOf && B.perf.pointOf) {
        const side = Math.sign(B.perf.sample(end).x - A.perf.sample(end).x) || 1, rest = Math.max(0.35 * Math.min(bA.arm, bB.arm), want);
        const g = torsoGap(A, B, A.perf.sample(end + 0.3), B.perf.sample(end + 0.3), side);
        if (isFinite(g) && g < rest - tol) {
          const prA = charOf(A.skin).proportions, Lpx = (prA.thigh + prA.shin) * bA.k;
          A.events.push({ t: end, action: 'stepback', args: { dist: Math.max(0.15, Math.min(1.5, (rest - g) / Lpx)) }, line });
          A.perf = compileActor(A); end = Math.max(end, lastEnd(A));
        }
      }
      return end;
    }
    // get A to x facing 'side': a walk when it is more than a leg length away, else a turn and one or two
    // small steps (forward or back), so a short adjustment does not cost a whole walk
    function approach(A, sA, tx, side, t, line) {
      const pr = charOf(A.skin).proportions, Lpx = (pr.thigh + pr.shin) * (sA.scale || A.env.scale), d = tx - sA.x;
      const hasStep = !!((typeof globalThis !== 'undefined' ? globalThis : {}).CharActions || {}).stepback;   // actions/stepback.js loaded (pages made by check.cjs always load it)
      if (Math.abs(d) > (hasStep ? 1.0 : 0.1) * Lpx) { A.events.push({ t, action: 'walk', args: { to: tx }, line }); A.perf = compileActor(A); t = lastEnd(A); }
      if ((A.perf.sample(t).facing || 1) !== side) { A.events.push({ t, action: 'turn', args: {}, line }); A.perf = compileActor(A); t = lastEnd(A); }
      const d2 = tx - A.perf.sample(t).x;
      if (hasStep && Math.abs(d2) > 0.06 * Lpx && Math.abs(d2) <= 1.05 * Lpx) { A.events.push({ t, action: 'stepback', args: { dist: -(d2 * side) / Lpx, v2: isV2(A) ? 1 : 0 }, line }); A.perf = compileActor(A); t = lastEnd(A); }
      return t;
    }
    function placePair(A, B, c, wt, line, dist, bA, bB, more) {
      const sA = A.perf.sample(wt), sB = B.perf.sample(wt);
      const side = Math.sign(sB.x - sA.x) || sA.facing || 1;
      const tx = sB.x - side * dist;
      let t = approach(A, sA, tx, side, wt, line);
      if ((B.perf.sample(t).facing || 1) !== -side) { B.events.push({ t: more ? wt : Math.max(wt, t - 0.35), action: 'turn', args: {}, line }); B.perf = compileActor(B); t = Math.max(t, lastEnd(B)); }
      const xA = A.perf.sample(t).x, xB = B.perf.sample(t).x, apart = Math.abs(xB - xA);
      const extra = Object.assign({}, c.args); delete extra.with;
      extra.speed = pairSpeed(c); delete extra.for;
      const clampR = v => Math.max(0.2, Math.min(5, v)), xt = more ? more(side) : {}, legs = X => { const pr = charOf(X.skin).proportions; return pr.thigh + pr.shin; };
      if (more) { xt.a.legs = apart / bA.k / legs(A); xt.b.legs = apart / bB.k / legs(B); }
      A.events.push({ t, action: c.name + '.a', args: Object.assign({}, extra, { with: B.name, apart: apart / bA.k, size: bB.height / bA.height, push: clampR(bB.mass / bA.mass) }, xt.a), line });
      B.events.push({ t, action: c.name + '.b', args: Object.assign({}, extra, { with: A.name, apart: apart / bB.k, size: bA.height / bB.height, push: clampR(bA.mass / bB.mass) }, xt.b), line });
      A.perf = compileActor(A); B.perf = compileActor(B);
      const end = Math.max(lastEnd(A), lastEnd(B));
      pairProps(A, B, Object.assign({ line }, c), t + (xt.a && xt.a.late || 0) / pairSpeed(c));
      return { t, side, end };
    }

    // ----- two v2 people (docs/PAIRS.md, "v2 people") -----
    // The body is drawn turned a little toward the viewer, so its hands are not where the flat rig has them. Everything
    // here is measured on the drawing: drawn(A, smp, fn) gives fn the drawn points of A in stage px.
    const isV2 = A => !!charOf(A.skin).human && A.P !== Standin && !!A.P.draw;
    const drawn = (A, smp, fn) => A.P.draw(charOf(A.skin), Object.assign({}, smp, { _marks: fn }));
    const HATH = { chef: 1.95, peaked: 1.35, beret: 1.3, flatcap: 1.2, widehat: 1.45, sunhat: 1.5, beanie: 1.6, cap: 1.42, headband: 1.2, headphones: 1.25, bow: 1.2 }, HAIRH = { bald: 1.03, balding: 1.05, afro: 1.62, curly: 1.42, bun: 1.25, chignon: 1.3, highpony: 1.3, spiky: 1.45, short: 1.24, buzz: 1.08, wisp: 1.1 };
    const HEADW = { afro: 1.5, curly: 1.35, long: 1.2, wavy: 1.2, locs: 1.2, pigtails: 1.25, bob: 1.12, widehat: 1.85, sunhat: 1.9, headphones: 1.18, beret: 1.15, chef: 1.15, beanie: 1.12 };   // how wide the head is with its hair or hat, in head radii
    const headW = A => { const h = charOf(A.skin).human; return Math.max(1.06, HEADW[h.hair && h.hair.style] || 0, HEADW[h.hat && h.hat.type] || 0); };
    // cheek to cheek, the one with the wider hair or hat is behind, so both faces show; beside a child the grown-up is behind
    const inFront = (A, B, hA, hB) => hA < 0.8 * hB ? A : hB < 0.8 * hA ? B : headW(A) <= headW(B) ? A : B;
    // where a hand goes on the partner: a drawn point (stage px), z (metres toward the viewer), the direction of the
    // hand (radians, 0 = toward the partner, up positive), turn (0 = thumb up, 90 = palm forward or down), off and palm
    // (metres from the wrist to the part of the hand that touches, along the hand and out of the palm)
    function graspOf(A, s, B, sB, c, mutual) {
      const near = c.side === 'near', i = near ? 0 : 1, sg = near ? 1 : -1, dy = c.dy, R = Math.PI / 180, at = { around: 'hug', top: 'crown', hand: 'meet' }[c.at] || c.at;
      if (mutual) {
        const a = drawn(A, s, m => ({ sh: m.P(m.arms[i].sh), L: (m.S.up + m.S.fo) * m.px, hd: m.P(m.headC), r: m.S.R * m.px })), b = drawn(B, sB, m => ({ sh: m.P(m.arms[mutual.side === 'near' ? 0 : 1].sh), L: (m.S.up + m.S.fo) * m.px, hd: m.P(m.headC), r: m.S.R * m.px }));
        const u = a.L / (a.L + b.L), sh = Math.max(a.sh[1], b.sh[1]), L = Math.min(a.L, b.L), off = (dy * s.scale + mutual.dy * sB.scale) / 2, x = lerp(a.sh[0], b.sh[0], u);
        let y = at === 'five' ? Math.max(a.hd[1] - (0.35 + 0.9 * clamp((a.hd[1] - b.hd[1]) / (2 * a.r), 0, 1)) * a.r, b.hd[1] - (0.35 + 0.9 * clamp((b.hd[1] - a.hd[1]) / (2 * b.r), 0, 1)) * b.r) : at === 'pass' ? sh + 0.52 * L : sh + 0.46 * L; y -= off;
        let p = [x, y];
        for (let n = 0; n < 6; n++) for (const o of [a, b]) { const d = Math.hypot(p[0] - o.sh[0], p[1] - o.sh[1]), r = 1.02 * o.L; if (d > r) p = [o.sh[0] + (p[0] - o.sh[0]) * r / d, o.sh[1] + (p[1] - o.sh[1]) * r / d]; }
        const z = near === (mutual.side === 'near') ? 0.05 : 0;
        if (at === 'five') return { p, z, ang: 88 * R, turn: near ? 52 : 124, off: 0.085, palm: 0.013, hand: 'flat', pole: [-0.5, -1, sg * 0.5] };
        if (at === 'pass') return { p, z: near ? 0.05 : -0.02, ang: 8 * R, turn: near ? -58 : -58, off: 0.10, palm: 0.02, pole: [-0.2, -1, sg * 0.45] };
        return { p, z, ang: -20 * R, turn: near ? 6 : 0, off: 0.068, palm: 0.014, hand: near === (mutual.side === 'near') ? undefined : 'clasp', pole: [-0.2, -1, sg * 0.4] };
      }
      const drawnArm = drawn(A, s, m => (m.S.up + m.S.fo) * m.px), myY = drawn(A, s, m => m.P(m.arms[i].sh)[1]) + 0.20 * drawnArm;
      return drawn(B, sB, m => {
        const { P, T, S } = m, on = (q, o) => { const v = P(q); return Object.assign({ p: [v[0], v[1] - dy * s.scale], z: v[2] }, o); };
        const y0 = P(T(0, 0, 0))[1], y1 = P(T(1, 0, 0))[1], u = clamp((myY - y0) / (y1 - y0 || 1), 0.34, 0.90);
        // a point on the front of the body at height u, but not above what a small person reaches level: then the belly or the thigh
        const me = drawn(A, s, n => n), far3 = q => { const e = P(q); return me.reach(i, e, q[2]); }, ok = q => far3(q) < (at === 'neck' ? 1.3 : 1.08);
        // the first point along a line of points that the arm reaches (the nearest one when none is)
        const slide = pts => { for (let j = 0; j + 1 < pts.length; j++) for (let n = 0; n < 6; n++) { const q = at3(pts[j], pts[j + 1], n / 6); if (ok(q)) return q; } return pts.reduce((p, q) => far3(q) < far3(p) ? q : p); }, fronts = (us, x) => us.map(v => m.front(v, x, 0.012)).filter(Boolean), thigh = j => [0.5, 1].map(v => add3(at3(m.legs[j].hip, m.legs[j].knee, v), [0, 0.9 * S.rH, 0]));
        const low = (v, x, out) => { const mine = (myY - y0) / (y1 - y0 || 1) + 0.12; if (v <= mine) return m.front(v, x, out); if (mine > 0.05) return m.front(mine, x, out); const l = m.legs[0], a = P(l.hip)[1], b = P(l.knee)[1]; return add3(at3(l.hip, l.knee, clamp((myY - a) / (b - a || 1), 0.25, 1)), [0.9 * S.rH, 0, 0]); };
        if (at === 'hug' || at === 'back' || at === 'waist' || at === 'side') { const h = m.headC, chin = P(h)[1] + (1.15 * S.R + 0.05) * m.px, v = (y0 - chin) / (y0 - y1 || 1), uu = at === 'waist' ? 0.25 : clamp(Math.min(u, v), 0.3, 0.9), w = m.ring(uu, sg * 90 * R, 0) || T(uu, 0, sg * S.rib.r), sh = me.P(me.arms[i].sh);
          let th = 150, q = null; for (; th >= (near ? 60 : 20); th -= 10) { q = m.ring(uu, th * R, 0) || w; const e = P(q); if (Math.hypot(e[0] - sh[0], e[1] - dy * s.scale - sh[1]) < 1.12 * drawnArm && (ok(q) || near)) break; } return on([q[0] + (near ? 0.01 : 0.05), q[1], q[2]], { z: w[2] * 0.8, ang: (near ? 20 : 8) * R, turn: near ? 8 : 0, off: 0.16, palm: 0.012, pole: [-0.25, -0.8, sg * 1.1] }); }   // the finger tips end at the edge of the back
        if (at === 'neck') { const q = near ? slide([add3(T(0.93, 0.0, 1.0 * S.shW), [0, S.rS * 0.5, 0]), ...[[0.88, 0.75], [0.75, 0.6], [0.6, 0.45], [0.5, 0.2]].map(q => m.front(q[0], q[1] * S.shW, 0.012)).filter(Boolean), ...thigh(0)]) : slide([T(1.04, -0.08, -0.35 * S.shW), ...fronts([0.93, 0.8, 0.65, 0.5], -0.35 * S.shW), ...thigh(1)]); return on(q, { z: q[2], ang: (near ? 4 : 10) * R, turn: near ? 24 : 30, off: 0.085, palm: 0.012, pole: [-0.2, -1, sg * 0.9] }); }
        if (at === 'crown') { const f = Math.max((HATH[m.hat && m.hat.type] || 0), (HAIRH[m.hair && m.hair.style] || 1.2)); return on(add3(m.headC, [0.02 * S.R, S.R * f * 0.97, 0.15 * S.R]), { z: 0.1, ang: -14 * R, turn: 74, off: 0.095, palm: 0.012, pole: [-0.3, -1, sg * 0.5] }); }
        if (at === 'pat' || at === 'shoulder') { const far = add3(T(0.97, 0.0, sg * 0.8 * S.shW), [0, S.rS * 0.98, 0]), fr = add3(m.front(0.9, sg * 0.25 * S.shW, 0.0) || far, [0, 0.03, 0]), q = slide([far, fr, ...fronts([0.75, 0.6, 0.45, 0.3, 0.15], sg * 0.4 * S.shW), ...[0.35, 0.7, 1].map(v => { const q = at3(m.arms[1].sh, m.arms[1].el, v); return [q[0] + S.rS * 0.5, q[1], q[2] * 0.3]; }), ...thigh(i)]);   // as far onto the shoulder as the arm goes; from a small child the chest, the arm or the knee
          return on(q, { ang: -16 * R, turn: 66, off: 0.095, palm: 0.012, pole: [-0.2, -1, sg * 0.5] }); }
        if (at === 'push' || at === 'chest') return on(low((near ? 0.80 : 0.72) - (S.H < 0.72 * drawn(A, s, q => q.S.H) ? 0.36 : 0), (near ? 0.3 : -0.5) * Math.min(S.shW, me.S.shW * 1.1), 0.012), { ang: 66 * R, turn: near ? 48 : 118, off: 0.075, palm: 0.015, pole: [-0.2, -1, sg * 0.6] });
        if (at === 'guard') { const a = m.arms[1], q = at3(a.el, a.wr, 0.55); return on(q, { z: 0.02, turn: 10, off: 0.098, palm: 0, pole: [-0.3, -1, sg * 0.5] }); }
        if (at === 'jaw' || at === 'face') return on(add3(m.headC, [S.R * 0.98, -S.R * 0.30, 0]), { z: 0.02, turn: 10, off: 0.098, palm: 0, pole: [-0.3, -1, sg * 0.5] });
        if (at === 'ribs' || at === 'belly' || at === 'front') return on(low(0.60, 0, 0), { z: 0.03, turn: 10, off: 0.098, palm: 0, pole: [-0.3, -1, sg * 0.5] });
        return null;
      });
    }
    const add3 = (a, b) => a.map((v, i) => v + b[i]), at3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
    // hand the contact to the drawing (src-human/7-body.js, pose.grab) and say how far the drawn hand ends from it
    function grabV2(A, out, B, sB, c, mutual) {
      const q = graspOf(A, out, B, sB, c, mutual);
      if (!q) return false;
      const i = c.side === 'near' ? 0 : 1, pm = drawn(A, out, m => m.px), f = out.facing || 1;
      const g = { x: (q.p[0] + f * c.dx * out.scale - out.x) * f / pm, y: (out.y - q.p[1]) / pm, z: q.z, ang: q.ang, turn: q.turn, off: q.off, palm: q.palm, pole: q.pole, hand: q.hand, w: c.w };
      A.perf.reach(out, c.side, q.p, c.w);
      out.pose.grab = Object.assign({}, out.pose.grab, { [c.side]: g });
      const miss = drawn(A, out, () => g.miss || 0) * pm;
      (out.contactErr = out.contactErr || []).push({ side: c.side, at: c.at, w: c.w, reachable: miss < 0.05 * out.scale, err: miss / out.scale, v2: 1 });
      if (out.held && out.held.hand === c.side && Array.isArray(out.held.joint)) out.held = Object.assign({}, out.held, { joint: [lerp(out.held.joint[0], q.p[0], c.w), lerp(out.held.joint[1], q.p[1], c.w)] });
      return true;
    }
    // how much further apart two samples would have to stand (px; negative = room to spare): faces, then each face
    // against the other body, then the two bodies. want: { face, body } in px, face may be negative (cheek to cheek)
    function roomV2(A, sA, B, sB, side, want) {
      const G = (X, s) => drawn(X, s, m => ({ hd: m.P(m.headC), r: m.S.R * m.px, balls: m.balls.concat(want.face > 0 ? m.legs.flatMap(l => [m.R4(at3(l.hip, l.knee, 0.5), m.S.rH * 0.8), m.R4(l.knee, m.S.rH * 0.7), m.R4(at3(l.knee, l.ank, 0.6), m.S.rH * 0.5), m.R4(add3(l.ank, [0.07 * m.S.leg, 0, 0]), 0.03)]) : []).map(b => { const p = m.P(b); return [p[0], p[1], b[3] * m.px]; }) })), a = G(A, sA), b = G(B, sB);
      const need = (p, q, r) => { const d = q[1] - p[1]; return Math.abs(d) >= r ? -Infinity : Math.sqrt(r * r - d * d) - side * (q[0] - p[0]); };
      const fr = inFront(A, B, sA.height, sB.height) === A, close = want.face < 0 ? (fr ? headW(A) * a.r + 0.64 * b.r : headW(B) * b.r + 0.64 * a.r) : a.r + b.r + want.face;
      // soft: the same when a head may lie a little over the other's body (a small child close to a grown-up)
      let face = need(a.hd, b.hd, Math.max(1, close)), body = -Infinity, soft = -Infinity;
      for (const p of a.balls) for (const q of b.balls) body = Math.max(body, need(p, q, p[2] + q[2] + want.body));
      const balls = body;
      if (want.face > 0) for (const [h, r, Q, m] of [[a.hd, a.r, b.balls, 1], [b.hd, b.r, a.balls, -1]]) for (const q of Q) { const f = e => m > 0 ? need(h, q, r + q[2] + e) : need(q, h, r + q[2] + e), n = f(want.air || 0); body = Math.max(body, n); soft = Math.max(soft, f(-0.75 * r)); }
      return { face, body, soft: Math.max(soft, balls), max: Math.max(face, body), heads: Math.min(a.r, b.r) };
    }
    const pairsV2 = [];   // { A, B, t0, t, end, name, speed }: who looks at whom, and when each face reacts
    function playPairV2(A, B, c, wt, line) {
      const pd = pairDef(c.name), v = pd.v2 || {}, nA = A.events.length, nB = B.events.length, sA = A.perf.sample(wt), sB = B.perf.sample(wt), bA = bodyOf(A, sA), bB = bodyOf(B, sB);
      const G = (X, s) => drawn(X, s, m => ({ L: (m.S.up + m.S.fo) * m.px, r: m.S.R * m.px, y: m.P(m.headC)[1], leg: m.S.leg * m.px })), a = G(A, sA), b = G(B, sB), r2 = a.r + b.r;
      const want = { face: (v.face === undefined ? 0.35 : +v.face) * r2, body: (v.body === undefined ? 0.06 : +v.body) * Math.min(a.L, b.L) };
      const hats = 0.8 * ((headW(A) - 1.06) * a.r + (headW(B) - 1.06) * b.r);   // wide hair and hats need room too
      if (want.face > 0) want.face += (v.hats === undefined ? 0.6 : +v.hats) * hats;
      const lvl = (p, q) => Math.max(0, (q.y - p.y) / p.leg);   // leg lengths the taller one's head has to come down to be level
      const late = v.kneel && Math.max(lvl(a, b), v.kneelB === 0 ? 0 : lvl(b, a)) > (v.kneelAt || 0.75) ? v.kneel : 0;   // more time when one of them kneels
      const extra = side => ({ a: { v2: 1, flip: v.right && side < 0 ? 1 : 0, drop: lvl(a, b), late }, b: { v2: 1, flip: v.right && side > 0 ? 1 : 0, drop: lvl(b, a), late } });
      const replay = dd => { A.events.length = nA; B.events.length = nB; A.perf = compileActor(A); B.perf = compileActor(B); return placePair(A, B, c, wt, line, dd, bA, bB, extra); };
      const held = s => (s.contacts || []).filter(q => q.w > 0.6);
      let dist = 1.2 * r2 + 0.3 * (a.L + b.L) * (v.arms || 0), r = null;
      if (v.apart) dist = v.apart * Math.min(a.L, b.L);
      for (let n = 0; n < 5; n++) {
        r = replay(dist);
        let need = -Infinity, least = -Infinity, last = r.t, arms = -Infinity, most = Infinity, hit = Infinity;
        for (let t = r.t; t <= r.end + 1e-6; t += 0.06) if (held(A.perf.sample(t)).length || held(B.perf.sample(t)).length) last = t;
        for (let t = r.t; t <= Math.max(last, r.t + 0.12) + 1e-6; t += 0.06) {
          const x = contactSolve(A, t), y = contactSolve(B, t), k = roomV2(A, x, B, y, r.side, want);
          need = Math.max(need, k.max); least = Math.max(least, want.face > 0 ? Math.max(k.soft, k.face - (want.face - (v.hit ? 0.09 : 0.12) * r2 - 0.35 * hats)) : k.max);
          for (const [X, s, Y, o] of [[A, x, B, y], [B, y, A, x]]) for (const q of held(s)) {
            const m2 = (o.contacts || []).find(e => e.side && e.w > 0.6), sh = drawn(X, s, m => { const p = m.P(m.arms[q.side === 'near' ? 0 : 1].sh); return [p[0], (m.S.up + m.S.fo) * m.px, p[1]]; });
            if (v.arms && !m2) { const g = graspOf(X, s, Y, o, q, null); if (g) { const i = q.side === 'near' ? 0 : 1, f = u => -drawn(X, s, m => m.far(i, g.p, g.z, u)); arms = Math.max(arms, f(v.arms)); if (q.w > 0.95) { hit = Math.min(hit, t); if (!v.hit || t < hit + 0.05) most = Math.min(most, f(1.0)); } } }
            if (v.arms && m2) { const s2 = drawn(Y, o, m => [m.P(m.arms[m2.side === 'near' ? 0 : 1].sh)[0], (m.S.up + m.S.fo) * m.px]); arms = Math.max(arms, v.arms * (sh[1] + s2[1]) - r.side * (X === A ? 1 : -1) * (s2[0] - sh[0])); }
          }
        }
        // hands come first: when the faces want more air than the arms can bridge, the arms stretch, then the air shrinks
        const d = v.apart ? Math.max(0, need) : Math.max(least, Math.min(Math.max(need, arms), most));
        if (!isFinite(d) || Math.abs(d) < 1.5) break;
        dist += d;
      }
      r = replay(dist);
      let end = r.end;
      const P = { A, B, t0: wt, t: r.t, end: r.end, name: c.name, speed: pairSpeed(c), late };
      pairsV2.push(P);
      // they end at a natural distance: a small step back, shared when both were close
      const tr = v.release ? r.t + (v.release + late) / P.speed : end;
      const rest = roomV2(A, A.perf.sample(end + 0.3), B, B.perf.sample(end + 0.3), r.side, { face: 0.5 * r2 + hats, body: 0.2 * (a.L + b.L), air: 0.3 * r2 });
      if (rest.max > 0.04 * r2) {
        const part = v.part === undefined ? 0 : Math.max(lvl(a, b), lvl(b, a)) > 0.12 ? (a.y < b.y ? 1 : 0) : v.part, step = (X, d, at) => { const pr = charOf(X.skin).proportions, Lpx = (pr.thigh + pr.shin) * bodyOf(X, sA).k; X.events.push({ t: at || tr, action: 'stepback', args: { dist: Math.max(0.12, Math.min(X.y !== undefined && pr.heads < 5 ? 2.4 : 1.5, d / Lpx)), v2: 1 }, line }); X.perf = compileActor(X); return lastEnd(X); };
        let e0 = part < 1 ? step(A, rest.max * (1 - part)) : 0, e1 = part ? step(B, rest.max * part) : 0;
        if (v.part !== undefined && part % 1 === 0) { const X = part ? A : B, k = Math.max(e0, e1), more = roomV2(A, A.perf.sample(k + 0.3), B, B.perf.sample(k + 0.3), r.side, { face: 0.5 * r2 + hats, body: 0.2 * (a.L + b.L), air: 0.3 * r2 }).max; if (more > 0.12 * r2) e0 = step(X, more, r.end); }   // a small child cannot step that far: the grown-up steps back too
        end = Math.max(end, e0, e1); P.end = end;
      }
      return end;
    }
    // both look at each other through a pair action, and each face reacts at the times the pair file gives (v2 face: [...])
    const FACE0 = { smile: 0, browH: 0, browA: 0, lid: 1, blink: 0 };
    function pairFaceV2(A, s, w) {
      if (!s || !s.pose || !s.pose.face) return s;
      let P = null; for (const p of pairsV2) if ((p.A === A || p.B === A) && w > p.t0 - 0.2 && w < p.end + 0.6) P = p;
      if (!P) return s;
      const B = P.A === A ? P.B : P.A, u = Math.min(smooth((w - P.t0 + 0.2) / 0.35), smooth((P.end + 0.6 - w) / 0.5)), hd = m => m.P(m.headC), a = drawn(A, s, hd), b = drawn(B, B.perf.sample(w), hd);
      const th = Math.atan2(a[1] - b[1], Math.abs(b[0] - a[0]) + 1), dir = Math.sign(b[0] - a[0]) * (s.facing || 1), f = Object.assign({}, s.pose.face), pd = pairDef(P.name), role = pd && pd.v2 && pd.v2[P.A === A ? 'a' : 'b'], mouth = {};
      f.eye = [lerp(f.eye[0], dir * 1.15 * Math.max(0.35, Math.cos(th)), u), lerp(f.eye[1], clamp(1.5 * th, -1.2, 1.2), u)];
      const tw = (w - P.t) * P.speed, tau = tw < 0.3 + P.late ? tw * 0.3 / (0.3 + P.late) : tw - P.late; let hush = 0;
      for (const k of (role && role.face) || []) {
        const q = Math.min(smooth((tau - k.from + 0.07) / 0.14), smooth((k.to - tau + 0.1) / 0.2));
        if (q <= 0) continue;
        for (const n of Object.keys(FACE0)) if (k[n] !== undefined) f[n] = lerp(f[n] === undefined ? FACE0[n] : f[n], k[n], q);
        if (k.look) f.eye = f.eye.map((e, i) => lerp(e, k.look[i], q));
        if (k.mouth && q > 0.5 && !f.speaking) f.mouth = k.mouth;
        if (k.eye && q > 0.5) mouth.eye = k.eye;
        hush = Math.max(hush, k.still ? q : 0);
      }
      const nod = clamp(-0.45 * th, -0.24, 0.24) * u * (1 - hush);
      return Object.assign({}, s, { pose: Object.assign({}, s.pose, { face: f, headTilt: s.pose.headTilt + nod, swaps: Object.assign({}, s.pose.swaps, mouth) }) });
    }

    // ----- props in actions (docs/PROPS.md) -----
    const flights = [];   // { prop, t0, t1, A, B }: a thrown prop between a release and a catch
    const propDecl = n => n ? P.props.find(p => p.name === n) || null : null;
    const propDefOf = pd => pd ? (lib.props || {})[pd.kind] || null : null;
    const keyTime = (def, test) => { const k = (def && def.keys || []).find(test); return k ? +k.t : null; };
    // the moments a pair's roles hand over, throw or catch a prop: keys with give / take / release / catch
    // a giver or thrower who does not hold the prop yet picks it up first (from where it lies)
    function holding(A, pr, t) {
      let h = false;
      for (const e of A.events.slice().sort((p, q) => p.t - q.t)) if (e.t <= t + 1e-6) { if (e.action === 'hold') h = e.args.prop === pr; else if (e.action === 'drop') h = false; }
      return h;
    }
    function ensureHeld(A, c, wt, line) {
      const pdf = pairDef(c.name), pr = c.args.prop;
      if (!pr || !propDecl(pr) || !keyTime(pdf.a, k => k.give || k.release)) return wt;
      if (!A.perf) A.perf = compileActor(A);
      if (holding(A, pr, wt)) return wt;
      const e = playProp(A, { name: 'pickup', args: { prop: pr } }, wt, line);
      return e === null ? wt : e;
    }
    function pairProps(A, B, c, t) {
      const pdf = pairDef(c.name), pr = c.args.prop, pd = propDecl(pr);
      if (!pd) return;
      const tsA = 1 / pairSpeed(c), tsB = tsA;   // paired roles share one clock
      const tg = keyTime(pdf.a, k => k.give || k.release), tk = keyTime(pdf.b, k => k.take || k.catch);
      if (tg === null || tk === null) return;
      const def = propDefOf(pd), weight = def && def.weight || 0;
      const cA = A.perf.carryBox && A.perf.carryBox(pr), cB = B.perf.carryBox && B.perf.carryBox(pr);
      if (cA && cB && cB.size[1] > 0) B.env.carry[pr] *= cA.size[1] * cA.m / (cB.size[1] * cB.m);   // a box keeps its size when it changes hands
      A.events.push({ t: t + tg * tsA, action: 'drop', args: { quiet: 1 }, line: c.line });
      B.events.push({ t: t + tk * tsB, action: 'hold', args: { prop: pr, how: 'front', weight, quick: 1, one: isV2(B) && !(def && def.grips) ? 1 : 0 }, line: c.line });   // taken from the hand: no reach, no jump
      if (keyTime(pdf.a, k => k.release) !== null) flights.push({ prop: pr, t0: t + tg * tsA, t1: t + tk * tsB, A, B });
      A.perf = compileActor(A); B.perf = compileActor(B);
    }
    // 'A: pickup(prop=box)' walks to the prop and takes it at the key marked grab (or the first that
    // reaches the ground); 'A: sit(on=chair)' sits on a seat prop; 'A: knock(on=door)' stands at the
    // action's wall distance from an upright prop. Returns the end time, or null when not a prop call.
    function playProp(A, c, wt, line) {
      const pd = propDecl(c.args.prop) || propDecl(c.args.on), def = propDefOf(pd);
      if (!pd || !def) return null;
      if (!A.perf) A.perf = compileActor(A);
      const g = typeof globalThis !== 'undefined' ? globalThis : {}, adef = (g.CharActions || {})[c.name] || null;
      const place = pd.at !== null ? placeOf(pd.at) : null;
      if (!place) return null;
      const s0 = A.perf.sample(wt), b = bodyOf(A, s0), Lpx = (charOf(A.skin).proportions.thigh + charOf(A.skin).proportions.shin) * b.k;
      const args = Object.assign({}, c.args); delete args.prop; delete args.on;
      let tx, face = 0;
      const side = Math.sign(place[0] - s0.x) || s0.facing || 1;
      if (c.name === 'sit' && def.seat) {   // the sitter's back to the chair's back (the chair faces +x)
        tx = place[0] + 0.12 * Lpx; face = 1;
        args.on = Math.max(1, (def.base ? def.base[1] : 0) - def.seat[1]);
      } else if (def.upright && adef && adef.wall !== undefined) tx = place[0] - side * (+adef.wall) * Lpx;
      else if (adef && c.args.prop) tx = place[0] - side * ((A.perf.carryBox && (A.perf.carryBox(pd.name) || {}).floor) || (b.front + 0.3 * b.arm));
      else return null;
      const n0 = A.events.length;
      let t, end;
      const go = () => {
        A.events.length = n0; A.perf = compileActor(A); t = approach(A, s0, tx, face || side, wt, line);
        A.events.push({ t, action: c.name, args, line }); A.perf = compileActor(A);
        end = lastEnd(A);
      };
      go();
      for (let i = 0; face && A.perf.pointOf && i < 3; i++) {   // seated: the hips land over the seat (measured, corrected)
        const hip = A.perf.pointOf(A.perf.sample(end + 0.5), 'hip'), dx = place[0] + (def.seat[0] || 0) - hip[0];
        if (Math.abs(dx) < 0.05 * b.k) break;
        tx += dx; go();
      }
      if (c.args.prop && adef) {
        const kg = keyTime(adef, k => k.grab) ?? keyTime(adef, k => [k.handNear, k.handFar].some(h => h === 'ground' || (Array.isArray(h) && h[0] === 'ground')));
        if (kg !== null) { A.events.push({ t: t + kg * (A.perf.timeScale || 1), action: 'hold', args: { prop: pd.name, how: 'front', weight: def.weight || 0 }, line }); A.perf = compileActor(A); }
      }
      return end;
    }

    // ----- resolve times with exact ends -----
    CharScript.timeline(P, st => {
      if (st.kind === 'actor') {
        const A = actorBy[st.target];
        if (!A) return [st.t];
        const wt = toWorld(st.t);
        const withB = c => { const B = c.args && actorBy[c.args.with]; if (!pairDef(c.name) || !B || B === A) return null; if (!B.perf) B.perf = compileActor(B); return B; };
        const propCall = c => !withB(c) && (propDecl(c.args && c.args.prop) || propDecl(c.args && c.args.on));
        if (st.calls.some(withB) || st.calls.some(propCall)) return st.calls.map(c => {
          const B = withB(c);
          if (B) return toReal(playPair(A, B, c, ensureHeld(A, c, wt, st.line), st.line));
          if (propCall(c)) { const e = playProp(A, c, wt, st.line); if (e !== null) return toReal(e); }
          A.events.push({ t: wt, action: c.name, args: Object.assign({}, c.args), line: st.line }); A.perf = compileActor(A);
          return toReal(lastEnd(A));
        });
        const first = A.events.length;
        for (const c of st.calls) A.events.push({ t: wt, action: c.name, args: Object.assign({}, c.args), line: st.line });
        A.perf = compileActor(A);
        return st.calls.map((c, i) => { try { const e = A.perf.end(A.order[first + i]); return isFinite(e) ? toReal(e) : st.t; } catch (e) { return st.t; } });
      }
      if (st.kind === 'puppet') return pupEnds(Object.assign({}, st, { t: toWorld(st.t) })).map(toReal);
      return CharScript.builtinEnds(st);
    });
    for (const U of puppets) if (U.pending) U.changes.push(U.pending);
    for (const A of actors) if (!A.perf) A.perf = compileActor(A);
    const duration = P.film.duration || Math.ceil((P.contentEnd || 0) + 1);

    const diagnostics = P.diagnostics.concat(libDiag);
    for (const A of actors) for (const d of (A.perf.diagnostics || [])) diagnostics.push(Object.assign({ severity: d.severity || 'warning' }, d, { message: `${A.name}: ${d.message}` }));
    if (Perf === Standin && actors.length) diagnostics.push({ code: 'standin', line: 0, severity: 'info', message: 'CharPerform is not loaded; actors use the stand-in performer (stand, walk, run, sneak, turn, hold, wave).' });

    // contacts (docs/PAIRS.md): after each body has done everything else (breath, springs, mood), a hand
    // that a key puts on a partner is moved onto that partner's landmark as the partner is drawn
    function contactSolve(A, w) {
      const s = A.perf.sample(w);
      if (!s || !s.contacts || !A.perf.reach) return s;
      if (A._cs && A._cs.w === w && A._cs.perf === A.perf) return A._cs.smp;
      const out = Object.assign({}, s, { pose: Object.assign({}, s.pose, { arms: { near: Object.assign({}, s.pose.arms.near), far: Object.assign({}, s.pose.arms.far) } }) });
      const order = s.contacts.slice().sort((p, q) => (p.at === 'hand' || p.at === 'arm') - (q.at === 'hand' || q.at === 'arm'));
      for (const c of order) {
        const B = actorBy[c.who];
        if (!B || !B.perf || !B.perf.pointOf) continue;
        const sB = B.perf.sample(w);
        if (isV2(A) && isV2(B) && grabV2(A, out, B, sB, c, /^(hand|shake|five|pass)$/.test(c.at) && sB.contacts ? sB.contacts.find(q => q.who === A.name && q.at === c.at) : null)) { if (c.side === 'near') out.pose = Object.assign({}, out.pose, { caneTuck: Math.max(out.pose.caneTuck || 0, c.w) }); continue; }
        let P, own = false;   // own: the point already carries this hand's offsets
        if (c.at === 'hand' || c.at === 'arm') {   // a hand meeting a hand: both go to the middle; else to the partner's hand as drawn
          const mutual = sB.contacts && sB.contacts.find(q => q.who === A.name && (q.at === 'hand' || q.at === 'arm'));
          if (mutual && c.at === 'hand' && mutual.at === 'hand') {   // hands meet halfway, at the shorter one's chest (plus both keys' offsets, averaged)
            const a = A.perf.pointOf(s, 'shoulder', c.side), b = B.perf.pointOf(sB, 'shoulder', mutual.side), kk = Math.min(s.scale, sB.scale);
            const fa = A.perf.pointOf(s, 'torso'), fb = B.perf.pointOf(sB, 'torso');   // halfway between the two fronts
            P = [(fa[0] + fb[0]) / 2, Math.max(a[1], b[1]) + 0.55 * kk - (c.dy * s.scale + mutual.dy * sB.scale) / 2]; own = true;
            // a point both arms reach, if there is one (alternate projections onto the two reach circles)
            const sa = A.perf.pointOf(s, 'shoulderJoint', c.side), sb = B.perf.pointOf(sB, 'shoulderJoint', mutual.side), ra = 0.95 * (A.perf.armReach || 1e9), rb = 0.95 * (B.perf.armReach || 1e9);
            for (let i = 0; i < 6; i++) for (const [o, r] of [[sa, ra], [sb, rb]]) { const d = Math.hypot(P[0] - o[0], P[1] - o[1]); if (d > r) P = [o[0] + (P[0] - o[0]) * r / d, o[1] + (P[1] - o[1]) * r / d]; }
          }
          else {
            const sB2 = mutual ? sB : contactSolve(B, w), act = sB2.contacts && sB2.contacts.find(q => q.who === A.name);
            P = B.perf.pointOf(sB2, c.at, act ? act.side : 'near');
          }
        } else if (c.at === 'front') {   // the partner's front (body or knee) at my own shoulder height: what a child reaches on a grown-up
          const sh = A.perf.pointOf(s, 'shoulderJoint', c.side), lb = B.perf.pointOf(sB, 'torsoLine');
          // the nearest point of the partner's front (torso line, knee) to my shoulder
          const cand = [B.perf.pointOf(sB, 'knee', 'near')];
          for (let i = 0; i + 1 < lb.length; i++) for (let u = 0; u <= 1; u += 0.25) cand.push([lb[i][0] + (lb[i + 1][0] - lb[i][0]) * u, lb[i][1] + (lb[i + 1][1] - lb[i][1]) * u]);
          P = cand.reduce((p, q) => Math.hypot(q[0] - sh[0], q[1] - sh[1]) < Math.hypot(p[0] - sh[0], p[1] - sh[1]) ? q : p);
        } else if (c.at === 'around') {   // round the partner's body at my own shoulder height (kept within their torso)
          const fl = B.perf.pointOf(sB, 'side', 'near'), lo = B.perf.pointOf(sB, 'waist', 'near')[1], hi = B.perf.pointOf(sB, 'shoulder', 'near')[1] + 0.1 * sB.scale;
          const my = A.perf.pointOf(s, 'shoulder', c.side)[1] + 0.65 * s.scale;
          P = [fl[0], Math.max(hi, Math.min(lo, my))];
          // as far round as this arm goes: a short arm stops on the partner's near side
          const sh = A.perf.pointOf(s, 'shoulderJoint', c.side), Rr = 0.95 * (A.perf.armReach || 1e9), dx = P[0] - sh[0], dy = P[1] - sh[1];
          if (Math.hypot(dx, dy) > Rr) P = Math.abs(dy) < Rr ? [sh[0] + Math.sign(dx) * Math.sqrt(Rr * Rr - dy * dy), P[1]] : [sh[0] + dx * Rr / Math.hypot(dx, dy), sh[1] + dy * Rr / Math.hypot(dx, dy)];
        } else P = B.perf.pointOf(sB, c.at, 'near');
        if (!P) continue;
        if (!own) P = [P[0] + s.facing * c.dx * s.scale, P[1] - c.dy * s.scale];
        const w0 = out.held && out.held.hand === c.side && Array.isArray(out.held.joint) ? A.perf.pointOf(out, 'hand', c.side) : null;
        if (c.side === 'near') out.pose = Object.assign({}, out.pose, { cane: null, caneTuck: Math.max(out.pose.caneTuck || 0, c.w) });   // a walking stick in a busy hand is tucked
        const ok = A.perf.reach(out, c.side, P, c.w);
        const wr = A.perf.pointOf(out, 'hand', c.side);
        (out.contactErr = out.contactErr || []).push({ side: c.side, at: c.at, w: c.w, reachable: ok, err: Math.hypot(wr[0] - P[0], wr[1] - P[1]) / s.scale });
        if (w0) { const w1 = A.perf.pointOf(out, 'hand', c.side); out.held = Object.assign({}, out.held, { joint: [out.held.joint[0] + w1[0] - w0[0], out.held.joint[1] + w1[1] - w0[1]] }); }
      }
      A._cs = { w, smp: out, perf: A.perf };
      return out;
    }
    // a prop with two grips (a box): the far hand goes to its far grip, wherever the near hand holds it
    function gripSolve(A, s) {
      if (!s || !s.held || !s.held.prop || !A.perf.reach || !Array.isArray(s.held.joint)) return s;
      const pd = P.props.find(p => p.name === s.held.prop), def = pd && (lib.props || {})[pd.kind];
      if (s.held.carry || !def || !def.grips || !def.grips.far || !def.grips.near) return s;   // a carried box: the performer has placed both hands
      const sz = pd.scale || 1, f = s.facing || 1, hp = s.held.joint, g0 = def.grips.near.map(v => v * sz), g1 = def.grips.far.map(v => v * sz);
      const out = Object.assign({}, s, { pose: Object.assign({}, s.pose, { arms: { near: Object.assign({}, s.pose.arms.near), far: Object.assign({}, s.pose.arms.far) } }) });
      A.perf.reach(out, 'far', [hp[0] + f * (g1[0] - g0[0]), hp[1] + (g1[1] - g0[1])], 1);
      return out;
    }
    const sampleActor = (A, t) => { const w = toWorld(quant(A.name, t)), s = gripSolve(A, contactSolve(A, w)); return pairsV2.length && isV2(A) ? pairFaceV2(A, s, w) : s; };   // real time -> what is drawn
    const drawActor = (A, smp) => (A.P.draw || Standin.draw)(A.skin, smp);
    const handOf = (A, smp) => {
      if (isV2(A) && smp.held && smp.pose) { const d = propDefOf(propDecl(smp.held.prop)); if (d && !d.grips) return drawn(A, smp, m => { const gr = (smp.pose.grab || {})[smp.held.hand === 'far' ? 'far' : 'near'], gw = gr && Array.isArray(smp.held.joint) ? gr.w : 0, a = m.arms[smp.held.hand === 'far' ? 1 : 0], v = a.wr.map((q, i) => q - a.el[i]), l = Math.hypot(...v) || 1; return m.P(a.wr.map((q, i) => q + 0.085 * v[i] / l)).slice(0, 2).map((q, i) => gw ? lerp(q, smp.held.joint[i], gw) : q); }); }   // a small thing lies in the hand as it is drawn
      if (A.P.hand) { const h = A.P.hand(A.skin, smp); if (h) return h; }
      if (smp.held && Array.isArray(smp.held.joint)) return smp.held.joint;   // CharPerform gives the grip point in stage px
      const j = jointsOf(A.skin, smp, A.env.scale, A.P.standin);
      if (!j) return [smp.x, smp.y - 100];
      const side = smp.held && /far/.test(smp.held.joint || '') ? 'far' : 'near';
      return j.hands[side];
    };

    // ----- props -----
    const props = P.props.map(pd => {
      const def = lib.props[pd.kind] || null;
      const holds = [];
      for (const A of actors) {
        let cur = null;
        for (const ev of A.events.slice().sort((a, b) => a.t - b.t)) {
          if (ev.action === 'hold') { if (cur) { cur.t1 = ev.t; cur = null; } if (ev.args.prop === pd.name) { cur = { A, t0: ev.t, t1: Infinity }; holds.push(cur); } }
          else if (ev.action === 'drop' && cur) { cur.t1 = ev.t; cur = null; }
        }
      }
      holds.sort((a, b) => a.t0 - b.t0);
      // a carried box is left on the ground by putdown() itself (src/perform.js does the same with the arms)
      if (def && def.carry) for (const h of holds) {
        const put = h.A.perf.carryBox && h.A.perf.carryBox(pd.name) && h.A.events.find(e => e.action === 'putdown' && e.t > h.t0 && e.t < h.t1);
        if (put) h.t1 = Math.min(h.t1, put.t + 1.25 * (h.A.perf.timeScale || 1));
      }
      // the moment the performer's hand actually closes on it (after its reach), found once here
      for (const h of holds) {
        h.attach = Infinity;
        for (let t = h.t0; t < Math.min(h.t1, h.t0 + 4); t += 1 / 60) {
          const s = h.A.perf.sample(t);
          if (s.held && s.held.prop === pd.name) { h.attach = t; break; }
        }
      }
      return { name: pd.name, decl: pd, def, rest: pd.at !== null ? placeOf(pd.at) : null, holds };
    });
    // where the grip of a prop is while nobody holds it: its start place, or where it was dropped
    function looseAt(R, t) {   // t: world time
      const base = (R.def && R.def.base) || [0, 0];
      for (const f of flights) if (f.prop === R.name && t >= f.t0 && t <= f.t1 + 0.3) {   // thrown: an arc from hand to hand
        const p0 = handOf(f.A, sampleActor(f.A, toReal(f.t0))), p1 = handOf(f.B, sampleActor(f.B, toReal(f.t1)));
        const u = clamp((t - f.t0) / Math.max(0.05, f.t1 - f.t0), 0, 1), hgt = 0.25 * Math.abs(p1[0] - p0[0]) + 20;
        return [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - 4 * hgt * u * (1 - u)];
      }
      let last = null;
      for (const hh of R.holds) if (hh.t1 <= t && hh.attach < hh.t1) last = hh;
      if (last) {   // dropped: falls from the hand to the ground under it
        const sl = isV2(last.A) ? sampleActor(last.A, toReal(last.t1 - 1e-3)) : last.A.perf.sample(last.t1 - 1e-3), hp = handOf(last.A, sl);
        const gy = floorAt(hp[0], sl) - base[1] * sizeOf(last.A, sl), u = clamp((t - last.t1) / 0.35, 0, 1);
        return [hp[0], lerp(hp[1], gy, u * u)];
      }
      return R.rest ? [R.rest[0], R.rest[1] - base[1]] : null;
    }
    // a box carried by a v2 person is drawn in space: centre (stage px), px per metre, facing, size, view
    const TH0 = Math.asin(0.58), boxTurn = v => v < 0 ? lerp(TH0, -Math.PI / 2, 1 - Math.pow(1 + Math.max(-1, v), 2.13)) : lerp(TH0, Math.PI / 2, clamp(v, 0, 1));   // as setView and setBack in src-human/5-wear.js
    const sizeOf = (A, smp) => smp && smp.slope ? smp.scale / A.env.scale : 1;   // smaller when farther away (walk(view=back))
    const floorAt = (x, smp) => ground(x) - ((smp && smp.lift) || 0);
    function boxAt(A, smp, c) {
      const m = A.perf.carryBox(c.name).m * sizeOf(A, smp), f = smp.facing || 1, sq = (smp.pose && smp.pose.squash) || [1, 1];
      const a = boxTurn(c.view), kF = a <= 0 && a > -TH0 ? 1 : Math.cos(a) / Math.cos(TH0);   // turned to the camera, forward is depth
      return { at: [smp.x + f * c.c[0] * kF * m * sq[0], smp.y - c.c[1] * m * sq[1]], m, facing: f, size: c.size, tilt: c.tilt, view: c.view };
    }
    function carryState(R, t, w, h) {
      const own = h || R.holds.filter(q => q.t1 <= w && q.attach < q.t1).pop(), A = (own || R.holds[0] || {}).A;
      const info = A && A.perf.carryBox && A.perf.carryBox(R.name);
      if (!info) return null;
      const lift = info.size[1] / 2 * info.m;
      const rest = () => {
        let x, y, facing;
        const last = R.holds.filter(q => q.t1 <= w && q.attach < q.t1).pop();
        if (last) {   // set down or dropped: falls from where it was to the ground under it
          const s = last.A.perf.sample(last.t1 - 1e-3), from = s.held && s.held.carry ? boxAt(last.A, s, Object.assign({ name: R.name }, s.held.carry)) : null;
          if (!from) return null;
          const u = clamp((w - last.t1) / 0.3, 0, 1);
          x = from.at[0]; y = lerp(from.at[1], floorAt(x, s) - lift * sizeOf(last.A, s), u * u); facing = from.facing;
          if (s.slope) return { at: [x, y], m: from.m, facing, size: info.size, tilt: from.tilt * (1 - u), view: from.view };
        } else {
          if (!R.rest) return null;
          x = R.rest[0]; y = R.rest[1] - lift; facing = R.holds[0] ? (R.holds[0].A.perf.sample(R.holds[0].attach).facing || 1) : 1;
        }
        return { at: [x, y], m: info.m, facing, size: info.size, tilt: 0, view: 0 };
      };
      if (h && w >= h.attach) {
        const smp = sampleActor(h.A, t);
        if (!smp.held || !smp.held.carry) return null;
        const b = boxAt(h.A, smp, Object.assign({ name: R.name }, smp.held.carry)), u = (w - h.attach) / 0.2;
        if (u < 1) {
          const from = R.rest && !R.holds.some(q => q !== h && q.t1 <= h.t0) ? [R.rest[0], R.rest[1] - lift] : null;
          if (from && Math.hypot(from[0] - b.at[0], from[1] - b.at[1]) < 3 * lift) { const e = smooth(u); b.at = [lerp(from[0], b.at[0], e), lerp(from[1], b.at[1], e)]; }
        }
        return { held: true, at: b.at, swing: 0, box: b };
      }
      const b = rest();
      return b ? { held: false, at: b.at, swing: 0, box: b } : null;
    }
    function propState(R, t) {   // t: real time; holds are in world time
      const w = toWorld(t);
      let h = null;
      for (const hh of R.holds) if (hh.t0 <= w && w < hh.t1) h = hh;
      if (R.def && R.def.carry) { const st = carryState(R, t, w, h); if (st) return st; }
      if (h && w >= h.attach) {
        const smp = sampleActor(h.A, t);
        let hp = handOf(h.A, smp), swing = 0;
        if (R.def && R.def.hang) {   // a hanging prop trails the hand: lagged horizontal velocity
          const a = handOf(h.A, sampleActor(h.A, Math.max(0, t - 0.16))), b = handOf(h.A, sampleActor(h.A, Math.max(0, t - 0.06)));
          swing = clamp(-(b[0] - a[0]) * 1.2, -28, 28) + 3 * Math.sin(t * 2.3);
        } else swing = (smp.held && smp.held.angle) || 0;   // degrees in stage space
        const u = (w - h.attach) / 0.2, from = u < 1 ? looseAt(R, h.attach) : null;
        if (from) { const e = smooth(u); hp = [lerp(from[0], hp[0], e), lerp(from[1], hp[1], e)]; swing *= e; }   // picked up, not teleported
        if (R.def && R.def.grips && R.def.grips.near) { const f = smp.facing || 1, sz = (R.decl.scale || 1) * sizeOf(h.A, smp), g = R.def.grips.near; hp = [hp[0] - f * g[0] * sz, hp[1] - g[1] * sz]; swing = 0; }   // two-handed: the near hand on its grip
        return { held: true, at: hp, swing, k: sizeOf(h.A, smp) };
      }
      const p = looseAt(R, w);
      const last = p && R.holds.filter(q => q.t1 <= w && q.attach < q.t1).pop();
      return p ? { held: false, at: p, swing: 0, k: last ? sizeOf(last.A, last.A.perf.sample(last.t1 - 1e-3)) : 1 } : null;
    }

    // ----- camera -----
    const camSet = set.camera || {};
    const sc = actorScale / 68;
    const home = { x: camSet.x !== undefined ? camSet.x : FW / 2, focusY: camSet.focusY !== undefined ? camSet.focusY : null,
      lift: camSet.lift || [54 * sc, 192 * sc] };   // centre = ground - lift[0] - lift[1] / zoom
    const petsOnly = !P.actors.length && P.puppets.length > 0 && P.puppets.every(p => (lib.puppets[p.kind] || {}).look === 'v2');
    const posMoves = [], zoomMoves = [], shakes = [], fades = [], frames = [];
    for (const st of P.tracks.cam || []) for (const c of st.calls) {
      if (c.name === 'pan') posMoves.push({ t: st.t, kind: 'pan', to: c.args.to, over: c.args.over });
      else if (c.name === 'follow') posMoves.push({ t: st.t, kind: 'follow', target: c.args.target, over: c.args.over });
      else if (c.name === 'cut') { posMoves.push({ t: st.t, kind: 'pan', to: c.args.to, over: 0 }); if (c.args.zoom) zoomMoves.push({ t: st.t, to: c.args.zoom, over: 0 }); }
      else if (c.name === 'zoom') zoomMoves.push({ t: st.t, to: Math.max(1, c.args.to), over: c.args.over });
      else if (c.name === 'shake') shakes.push({ t: st.t, amount: c.args.amount, over: c.args.over });
      else if (c.name === 'fade') fades.push({ t: st.t, to: c.args.dir === 'out' ? 1 : 0, over: c.args.over });
      else if (c.name === 'frame' || c.name === 'home') frames.push(Object.assign({ t: st.t, kind: c.name }, c.args));
    }
    // depth-aware zoom (set field dolly: true): the camera moves closer instead of magnifying, so a
    // layer of depth d < 1 grows by 1 / (1 - d (1 - 1/z)) (the sky hardly at all); d >= 1 and the
    // actors keep 1 + (z - 1) d (= z at d = 1). Without the field every layer grows by 1 + (z - 1) d.
    const dolly = !!(set.dolly || camSet.dolly);
    const layerZ = (z, d) => dolly && d < 1 ? 1 / Math.max(0.12, 1 - d * (1 - 1 / z)) : 1 + (z - 1) * d;
    // frame(on, top, bottom, x): a close-up that tracks an actor; home() goes back to the base camera
    const levelsOf = A => {
      const chA = charOf(A.skin), pr = chA.proportions, k = A.perf.scale || 1, R0 = dep('CharRig', './rig.js');
      // the real top of the drawing (a hat, a bun) rather than the head's nominal top
      const H0 = (A.perf.height || 3 * k) / k, Hh = H0 + (R0.headTopOf ? Math.max(0, R0.headTopOf(chA) - (chA.headTop || 1.04)) : 0);
      const kn = pr.ankleHeight + pr.shin, hip = kn + pr.thigh, nb = hip + pr.torso;
      return { k, H0, lv: { feet: 0, knee: kn, thigh: kn + 0.45 * pr.thigh, hip, waist: hip + 0.3 * pr.torso, chest: hip + 0.75 * pr.torso, chin: nb + pr.neck + 0.12 * pr.head, head: Hh } };
    };
    // two actors: both whole from the higher head top (plus hands raised over it) to the feet, side by side
    function frameTwo(m, t, names) {
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      for (const n of names) {
        const A = actorBy[n];
        if (!A || !A.perf) return null;
        const { k, lv } = levelsOf(A), s = sampleActor(A, t), j = jointsOf(A.skin, s, A.env.scale, A.P.standin), reach = (A.perf.armReach || 1.2 * k);
        const pts = [[s.x - 0.5 * k, s.y - k * lv.head], [s.x + 0.5 * k, s.y]];
        if (j) for (const sd of ['near', 'far']) pts.push(j.hands[sd]);
        for (const p of pts) { box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); }
        void reach;
      }
      const pad = 1 + Math.max(0.3, +m.pad || 0), w = (box[2] - box[0]) * pad, h = (box[3] - box[1]) * pad;   // at least 30% room round the two
      const z = Math.max(1, Math.min(FH / h, FW / w));
      return { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, z };
    }
    function frameView(m, t) {
      if (String(m.on).includes('+')) return frameTwo(m, t, String(m.on).split('+'));
      const A = actorBy[m.on];
      if (!A || !A.perf) return null;
      const { k, H0, lv } = levelsOf(A), smp = A.perf.sample(toWorld(t));
      const a = lv[m.top] !== undefined ? lv[m.top] : lv.head, b = lv[m.bottom] !== undefined ? lv[m.bottom] : lv.thigh;
      const hi = Math.max(a, b), lo = Math.min(a, b), z = Math.max(1, FH / (k * (hi - lo) * (1 + (m.pad === undefined ? 0.1 : Math.max(0, +m.pad))) + 1));
      // a close-up follows where the head really is (a stoop, a bow, a lean), not just the standing levels
      let hx = 0, hy = 0;
      if (!A.P.standin && smp.pose && smp.pose.root) {
        const R = dep('CharRig', './rig.js'), sol = R.solve(charOf(A.skin), smp.pose), J = sol.joints, ha = sol.angles.head, sq = smp.pose.squash || [1, 1];
        const hc = [J.headBase[0] - 0.5 * Math.sin(ha), J.headBase[1] + 0.5 * Math.cos(ha)];   // head centre, rig units
        const w = clamp(((hi + lo) / 2 - lv.hip) / Math.max(0.01, H0 - 0.5 - lv.hip), 0, 1);
        hx = smp.facing * k * sq[0] * hc[0] * w; hy = (-k * sq[1] * hc[1] + k * (H0 - 0.5)) * w;
      }
      return { x: smp.x + hx - ((+m.x || 0) * FW - FW / 2) / z, y: smp.y - k * (hi + lo) / 2 + hy, z };
    }
    const mixView = (p, q, u) => ({ x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), z: Math.exp(lerp(Math.log(p.z), Math.log(q.z), u)) });
    function framedAt(i, t, base) {   // view if frames[i] were the last command, or null = base camera
      if (i < 0) return null;
      const m = frames[i], u = m.over > 0 ? ease((t - m.t) / m.over) : 1;
      const to = m.kind === 'frame' ? frameView(m, t) : null;
      if (u >= 1) return to;
      const from = framedAt(i - 1, t, base) || base;
      return mixView(from, to || base, u);
    }
    const thingX = (name, t) => {
      if (actorBy[name]) return actorBy[name].perf.sample(toWorld(t)).x;   // smooth: the camera does not snap to the beat
      if (pupBy[name]) {   // chase(Prey, lead=0.5): a camera that follows the hunter looks that share of the way on to its prey, so both stay in the frame
        const w = toWorld(t), x = pupPos(pupBy[name], w).x, c = pupBy[name].changes.filter(q => q.t <= w && q.args && q.args.lead && pupBy[q.args.prey]).pop();
        return c ? lerp(x, pupPos(pupBy[c.args.prey], w).x, clamp(+c.args.lead, 0, 1) * smooth((w - c.t) / 0.6)) : x;
      }
      const p = placeOf(name);
      return p ? p[0] : null;
    };
    function tween(list, t, initial, valueOf) {   // sequential tweens; each starts from where the last one was
      let v = initial;
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        if (m.t > t) break;
        if (m.from === undefined) m.from = tween(list.slice(0, i), m.t, initial, valueOf);
        const target = valueOf ? valueOf(m, t) : m.to;
        const u = m.over > 0 ? (t - m.t) / m.over : 1;
        v = lerp(m.from, target === null ? m.from : target, ease(u));
      }
      return v;
    }
    const camX = t => tween(posMoves, t, home.x, (m, tt) => m.kind === 'follow' ? thingX(m.target, tt) : (typeof m.to === 'number' ? m.to : thingX(m.to, tt)));
    function camera(t) {
      const z = Math.max(1, tween(zoomMoves, t, 1));
      const want = camX(t);
      const hw = FW / 2 / z, hh = FH / 2 / z;
      // height: follows the ground under the camera. Zoom 1-2 keeps whole actors in frame with
      // the ground near the bottom; above that it frames the upper body (a close-up).
      let x = clamp(want, hw, W - hw);
      let y = clamp(home.focusY !== null ? home.focusY : ground(x) - home.lift[0] - home.lift[1] / z, hh, H - hh);
      if (petsOnly && home.focusY === null) y = clamp(Math.max(y, ground(x) + 70 / z - hh), hh, H - hh);   // small animals: a strong zoom keeps their feet in the frame
      let zz = z;
      if (frames.length) {
        let i = -1;
        for (let j = 0; j < frames.length; j++) if (frames[j].t <= t) i = j;
        const f = framedAt(i, t, { x, y, z });
        if (f) { zz = Math.max(1, f.z); x = clamp(f.x, FW / 2 / zz, W - FW / 2 / zz); y = clamp(f.y, FH / 2 / zz, H - FH / 2 / zz); }
      }
      let sx = 0, sy = 0;
      for (const sk of shakes) if (t >= sk.t && t < sk.t + sk.over) {
        const a = sk.amount * Math.pow(1 - (t - sk.t) / sk.over, 2);
        sx += a * (0.6 * Math.sin(t * 47.3) + 0.4 * Math.sin(t * 83.1 + 1.3));
        sy += a * (0.6 * Math.sin(t * 53.9 + 0.7) + 0.4 * Math.sin(t * 71.7 + 2.1));
      }
      return { x, y, z: zz, sx, sy, want, clamped: !frames.length && Math.abs(want - x) > 2 ? want - x : 0 };
    }
    const fadeAt = t => clamp(tween(fades, t, 0), 0, 1);
    function toScreen(p, cam, depth) {
      const d = depth === undefined ? 1 : depth, zd = layerZ(cam.z, d);
      const cx = FW / 2 + (cam.x - FW / 2) * d, cy = FH / 2 + (cam.y - FH / 2) * d;
      return [(p[0] - cx) * zd + FW / 2 + cam.sx, (p[1] - cy) * zd + FH / 2 + cam.sy];
    }
    function layerTransform(cam, d) {
      const zd = layerZ(cam.z, d), cx = FW / 2 + (cam.x - FW / 2) * d, cy = FH / 2 + (cam.y - FH / 2) * d;
      return `translate(${fx(FW / 2 + cam.sx)} ${fx(FH / 2 + cam.sy)}) scale(${fx(zd * 1000) / 1000}) translate(${fx(-cx)} ${fx(-cy)})`;
    }

    // ----- captions and cards -----
    const caps = [], cards = [];
    for (const st of P.tracks.caption || []) for (const c of st.calls) caps.push({ t: st.t, line: st.line, name: c.name, args: c.args });
    for (const st of P.tracks.card || []) for (const c of st.calls) cards.push({ t: st.t, args: c.args });
    function activeCaptions(t) {
      const slots = {};
      for (let i = 0; i < caps.length; i++) {
        const c = caps[i];
        if (c.t > t) continue;
        if (c.name === 'clear') { for (const k of Object.keys(slots)) if (slots[k].t1 > c.t) slots[k].t1 = c.t; continue; }
        const slot = c.args.by ? 'by:' + c.args.by : c.args.at;
        slots[slot] = { c, t0: c.t, t1: c.t + c.args.for };   // a new caption in the same place replaces the old one
      }
      return Object.values(slots).filter(s => t < s.t1).map(s => Object.assign({}, s, { a: Math.min(smooth((t - s.t0) / 0.2), smooth((s.t1 - t) / 0.25)) }));
    }

    const staticCache = {};
    const layers = (set.layers || []).slice().sort((a, b) => a.depth - b.depth);
    // contacts: every moment a foot touches down on or lifts off the ground, in world time, found
    // once by sampling (sets use them for ripples and splashes). { t, x, y, kind: down|up, speed px/s, air (s in the air before a touch-down), actor, facing }
    let contactCache = null;
    function contacts() {
      if (contactCache) return contactCache;
      const out = [], dt = 1 / 60, wEnd = toWorld(duration);
      for (const A of actors) {
        const prev = {};
        for (let i = 0; i * dt <= wEnd + 1e-9; i++) {
          const w = i * dt, smp = A.perf.sample(w), j = jointsOf(A.skin, smp, A.env.scale, A.P.standin);
          if (!j) continue;
          for (const side of ['near', 'far']) {
            const f = j.feet[side], mx = (f.heel[0] + f.toe[0]) / 2, h = ground(mx) - f.low;
            const p = prev[side] || (prev[side] = { h, on: h <= 1.5 });
            const v = (p.h - h) / dt;   // + = moving down
            if (!p.on && h <= 1.5) { p.on = true; out.push({ t: w, x: mx, y: ground(mx), kind: 'down', speed: Math.max(0, v, p.vd || 0), air: w - (p.up || 0), actor: A.name, facing: smp.facing }); }
            else if (p.on && h > 3) { p.on = false; p.up = w; out.push({ t: w, x: mx, y: ground(mx), kind: 'up', speed: Math.max(0, -v), actor: A.name, facing: smp.facing }); }
            p.vd = Math.max(0, v); p.h = h;
          }
        }
      }
      contactCache = out.sort((a, b) => a.t - b.t);
      return contactCache;
    }
    // ctx.t is real time (skies keep moving through a freeze); ctx.wt is world time (water, splashes)
    const ctxOf = t => ({ t, wt: toWorld(t), W, H, pal, ground, anchors, variant: variantName, contacts });

    function drawCaption(s, cam) {
      const { c, a } = s;
      if (a <= 0.01) return '';
      if (c.args.by) {
        let head = null;
        if (actorBy[c.args.by]) {
          const A = actorBy[c.args.by], smp = sampleActor(A, s.tNow);
          const j = jointsOf(A.skin, smp, A.env.scale, A.P.standin);
          head = smp.height ? [j ? j.head[0] : smp.x, smp.y - smp.height] : (j ? j.head : [smp.x, smp.y - 3.4 * A.env.scale]);
        } else if (pupBy[c.args.by]) {
          const U = pupBy[c.args.by], p = pupPos(U, toWorld(s.tNow)), h = ((U.def && U.def.height) || 40) * U.scale;
          head = [p.x, p.y - h];
        }
        if (!head) return '';
        const hp = toScreen(head, cam);
        const size = 26, wr = wrap(c.args.text, size, 380), bw = wr.width + 36, bh = wr.lines.length * size * 1.25 + 22;
        const bx = clamp(hp[0] - bw / 2 + 30, 12, FW - bw - 12), by = clamp(hp[1] - bh - 34, 12, FH - bh - 60);
        const tx = clamp(hp[0], bx + 18, bx + bw - 18);
        let o = `<g opacity="${fx(a)}"><path d="M${fx(tx - 12)} ${fx(by + bh - 2)} L${fx(tx + 4)} ${fx(Math.min(hp[1] - 8, by + bh + 26))} L${fx(tx + 12)} ${fx(by + bh - 2)} Z" fill="#fffdf6" stroke="#2b2622" stroke-width="3" stroke-linejoin="round"/>`;
        o += `<rect x="${fx(bx)}" y="${fx(by)}" width="${fx(bw)}" height="${fx(bh)}" rx="18" fill="#fffdf6" stroke="#2b2622" stroke-width="3"/>`;
        o += `<rect x="${fx(tx - 10)}" y="${fx(by + bh - 4)}" width="20" height="5" fill="#fffdf6"/>`;
        wr.lines.forEach((l, i) => { o += `<text x="${fx(bx + bw / 2)}" y="${fx(by + 11 + size * 0.95 + i * size * 1.25)}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="#2b2622" text-anchor="middle">${esc(l)}</text>`; });
        return o + '</g>';
      }
      const size = 34, wr = wrap(c.args.text, size, 1040), bw = wr.width + 56, lh = size * 1.28, bh = wr.lines.length * lh + 26;
      const by = c.args.at === 'top' ? 34 : FH - 44 - bh, bx = (FW - bw) / 2;
      let o = `<g opacity="${fx(a)}"><rect x="${fx(bx)}" y="${fx(by)}" width="${fx(bw)}" height="${fx(bh)}" rx="14" fill="#120f1a" fill-opacity="0.66"/>`;
      wr.lines.forEach((l, i) => { o += `<text x="${FW / 2}" y="${fx(by + 13 + size * 0.92 + i * lh)}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="#fffaf0" stroke="#120f1a" stroke-width="5" stroke-opacity="0.55" paint-order="stroke" text-anchor="middle">${esc(l)}</text>`; });
      return o + '</g>';
    }
    function drawCard(t) {
      let o = '';
      for (const cd of cards) {
        if (t < cd.t || (cd.args.for && t >= cd.t + cd.args.for)) continue;
        const fd = cd.args.fade === undefined ? 0.7 : Math.max(0.01, +cd.args.fade), bg = cd.args.bg || '';
        const a = Math.min(smooth((t - cd.t) / fd), cd.args.for ? smooth((cd.t + cd.args.for - t) / Math.min(0.5, fd)) : 1);
        const size = 54, wr = wrap(cd.args.text, size, 980), lh = size * 1.3;
        const sub = cd.args.sub ? wrap(cd.args.sub, 28, 900) : null;
        const total = wr.lines.length * lh + (sub ? 30 + sub.lines.length * 36 : 0);
        let y = FH / 2 - total / 2 + size * 0.8;
        o += `<g opacity="${fx(a)}">` + (bg === 'none' ? '' : `<rect x="-10" y="-10" width="${FW + 20}" height="${FH + 20}" fill="${bg ? esc(bg) : 'url(#cardbg)'}"/>`);
        o += `<rect x="${FW / 2 - 60}" y="${fx(FH / 2 - total / 2 - 46)}" width="120" height="3" rx="1.5" fill="#e9c46a" opacity="0.85"/>`;
        const ta = smooth((t - cd.t - 0.36 * fd) / (1.14 * fd)), dy = (1 - ta) * 14;
        for (const l of wr.lines) { o += `<text x="${FW / 2}" y="${fx(y + dy)}" opacity="${fx(ta)}" font-family="${SERIF}" font-size="${size}" font-style="italic" fill="#fbf4e4" text-anchor="middle">${esc(l)}</text>`; y += lh; }
        if (sub) { y += 18; for (const l of sub.lines) { o += `<text x="${FW / 2}" y="${fx(y)}" opacity="${fx(ta)}" font-family="${FONT}" font-size="28" fill="#cbbfa8" text-anchor="middle" letter-spacing="2">${esc(l)}</text>`; y += 36; } }
        o += '</g>';
      }
      return o;
    }

    // the moments an animal changes the way it faces: a move sets it (a state with back: true moves tail first), a turn flips it
    function flipsOf(U) {
      if (U.flips) return U.flips;
      const evs = [], isBack = m => ((U.def && U.def.states && U.def.states[m.state]) || {}).back;
      for (const m of U.moves) if (m.to[0] !== m.from[0]) evs.push({ t: m.t0, f: Math.sign(m.to[0] - m.from[0]) * (isBack(m) ? -1 : 1) });
      for (const tr of U.turns) evs.push({ t: tr.t, flip: true });
      evs.sort((a, b) => a.t - b.t);
      let f = U.facing0;
      U.flips = evs.map(e => { const n = e.flip ? -f : e.f, o = { t: e.t, f: n, turned: n !== f, own: !!e.flip }; f = n; return o; });
      return U.flips;
    }
    function drawPuppet(U, t) {
      if (!U.def) return '';
      t = toWorld(t);
      const pos = pupPos(U, t);
      let f = U.facing0, turning = null, own = false;
      // turning round takes time: turning runs -1..1 over def.turnTime s with the change of side at 0. The body comes
      // round toward the viewer (view 0..1), so it is shortest at the change; the head leads (docs/ANIMALS.md)
      const half = ((U.def && U.def.turnTime) || 0.4) / 2;
      for (const e of flipsOf(U)) { if (e.t <= t) f = e.f; const u = (t - e.t) / half; if (e.t > 0.05 && e.turned && Math.abs(u) < 1 && !(e.own && U.def.ownTurn)) { turning = u; own = e.own; } }
      const view = turning === null ? 0 : 0.97 * smooth(1 - Math.abs(turning)), viewHead = turning === null ? 0 : smooth(Math.pow(1 - Math.abs(turning), turning < 0 ? 0.6 : 1.5));
      let ci = 0;
      for (let i = 0; i < U.changes.length; i++) if (U.changes[i].t <= t) ci = i;
      const cur = U.changes[ci], since = t - Math.max(0, cur.t);
      const def = U.def, BL = ((def.states || {})[cur.state] || {}).blend || def.blend || 0.25;
      // what a pose may read besides the time: its arguments, its own path and moves, where a named place is now
      const ctx = c => Object.assign({}, pos, { facing: f, args: c.args || {}, moves: U.moves, changes: U.changes, change: c, turns: U.turns, turning, facing0: U.facing0, scale: U.scale, path: tt => pupPos(U, tt), place: (v, tt) => {   // tt: where it was at another time (a strike aims where its prey was)
        const o = pupBy[v], a = anchors[v], at = tt === undefined ? t : tt;
        if (typeof v === 'string' && v.endsWith('.hand')) { const A = actorBy[v.slice(0, -5)], j = A && A.perf && jointsOf(A.skin, sampleActor(A, toReal(at)), A.env.scale, A.P.standin); return j ? j.hands.near : null; }   // where a person's near hand is now (a dog's nuzzle)
        if (o) { const q = pupPos(o, at); return [q.x, q.y - ((o.def && o.def.height) || 40) * o.scale * 0.8]; }
        return typeof a === 'function' ? a(at) : a ? a.slice() : typeof v === 'number' ? [v, ground(v) - 60] : null; } });
      let body;
      if (def.pose && def.render) {
        let prm = def.pose(cur.state, since, t, ctx(cur));
        if (ci > 0 && since < BL) {
          const prev = U.changes[ci - 1];
          const pp = def.pose(prev.state, t - Math.max(0, prev.t), t, ctx(prev));
          prm = lerpObj(pp, prm, smooth(since / BL));
        }
        body = def.render(prm, t, view && def.turnView ? { facing: f, scale: U.scale, name: U.name, view, viewHead } : { facing: f, scale: U.scale, name: U.name });
      } else body = def.draw(t, cur.state, since);
      if (view && !def.turnView && (own || !def.trackBody)) body = `<g transform="scale(${fx(1 - 0.74 * view)} 1)">${body}</g>`;   // a flat drawing only gets narrow
      const sc = U.scale;
      return `<g transform="translate(${fx(pos.x)} ${fx(pos.y)}) scale(${fx(f * sc)} ${fx(sc)})">${body}</g>`;
    }
    function drawProp(R, t, glows) {
      if (!R.def) return '';
      const st = propState(R, t);
      if (!st) return '';
      const tr = st.at, ang = st.swing;
      if (st.box) {   // in space, seen by the same camera as the person (src/body.js: 35 degrees round, 6 down)
        const b = st.box, a = boxTurn(b.view), away = a < 0, sP = Math.sin(Math.abs(a)), cP = Math.cos(a), kF = away && a > -TH0 ? 1 : cP / Math.cos(TH0), bf = away ? -b.facing : b.facing, sT = Math.sin(Math.PI / 30), cT = Math.cos(Math.PI / 30);
        const iso = (x, y, z) => [bf * (x * kF - z * sP) * b.m, (-y * cT + z * cP * sT) * b.m];
        return `<g transform="translate(${fx(tr[0])} ${fx(tr[1])}) rotate(${fx(b.facing * b.tilt)})">${R.def.draw(t, { held: !!st.held, swing: 0, iso, size: b.size })}</g>`;
      }
      const sz = (R.decl.scale || 1) * (st.k || 1);
      const body = R.def.draw(t, { held: !!st.held, swing: ang });
      if (R.def.glow) {
        const g = R.def.glow, a = ang * Math.PI / 180, gx = g.at[0] * Math.cos(a) - g.at[1] * Math.sin(a), gy = g.at[0] * Math.sin(a) + g.at[1] * Math.cos(a);
        const fl = 1 + 0.06 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 23.7 + 1.1);
        const k = pal.glow === undefined ? 1 : pal.glow;   // sets dim lights in daylight
        glows.push({ p: [tr[0] + gx, tr[1] + gy], r: g.r * fl * (0.6 + 0.4 * Math.min(1, k)), color: g.color, strength: (g.strength || 0.8) * k });
      }
      return `<g transform="translate(${fx(tr[0])} ${fx(tr[1])}) rotate(${fx(ang)})${sz !== 1 ? ` scale(${fx(sz)})` : ''}">${body}</g>`;
    }
    // a v2 person cut in two where the arms start (after the face), so a box goes between body and near arm
    function splitArms(svg) {
      const head = /<g transform="translate\([^"]*\)"><g transform="rotate\([^"]*\)"><g transform="scale\([^"]*\)">/.exec(svg);
      const at = head ? svg.indexOf(head[0], head.index + 1) : -1;
      if (at < 0) return null;
      const tag = /<g[\s>]|<\/g>/g;
      tag.lastIndex = at;
      let depth = 0, m, end = -1;
      while ((m = tag.exec(svg))) { depth += m[0] === '</g>' ? -1 : 1; if (!depth) { end = tag.lastIndex; break; } if (m[0] === '</g>' && depth < 0) break; }
      const open = svg.slice(0, svg.indexOf('>') + 1);
      return end < 0 ? null : [svg.slice(0, end) + '</g>', open + svg.slice(end)];
    }

    const CharRig0 = () => dep('CharRig', './rig.js');
    // part (for motion blur, tools/blur.cjs): 'scene' leaves out captions, cards and fades, 'words' draws only those ('' when there are none)
    function frame(tIn, part) {
      const t = clamp(+tIn || 0, 0, duration);
      const cam = camera(t), ctx = ctxOf(t);
      const parts = [];
      parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${FH}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block;background:${set.bare ? 'transparent' : '#000'}">`);
      parts.push(`<defs><linearGradient id="cardbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1828"/><stop offset="1" stop-color="#0d0b12"/></linearGradient>`);
      if (set.defs) parts.push(set.defs(ctx));
      parts.push(`</defs><clipPath id="frameclip"><rect width="${FW}" height="${FH}"/></clipPath><g clip-path="url(#frameclip)">`);
      const layerSvg = L => {
        if (L.static) { const k = (L.name || layers.indexOf(L)) + '|' + variantName; if (!(k in staticCache)) staticCache[k] = L.draw(ctx); return staticCache[k]; }
        return L.draw(ctx);
      };
      for (const L of layers) if (!L.front && !L.pass) parts.push(`<g transform="${layerTransform(cam, L.depth)}">${layerSvg(L)}</g>`);
      const smps = new Map();
      for (const A of actors) smps.set(A, sampleActor(A, t));
      // reflections: set.reflect = { opacity, color, level (water y; default the ground under the actor), filter }
      if (set.reflect) {
        const R = set.reflect, ref = [];
        for (const A of actors) {
          const smp = smps.get(A);
          if (smp.offstage) continue;
          const yw = typeof R.level === 'number' ? R.level : ground(smp.x);
          if (!A.reflSkin) A.reflSkin = Object.assign({}, A.skin, { silhouette: R.color || set.silhouette || '#000' });
          ref.push(`<g transform="translate(0 ${fx(2 * yw)}) scale(1 -1) translate(${fx(smp.x)} ${fx(smp.y)})">${drawActor(Object.assign({}, A, { skin: A.reflSkin }), smp)}</g>`);
        }
        parts.push(`<g transform="${layerTransform(cam, 1)}"><g opacity="${R.opacity === undefined ? 0.5 : R.opacity}"${R.filter ? ` filter="${R.filter}"` : ''}>${ref.join('')}</g></g>`);
      }
      // layers with pass: 'water' lie over the reflections and under the actors (ripples, glitter)
      for (const L of layers) if (!L.front && L.pass === 'water') parts.push(`<g transform="${layerTransform(cam, L.depth)}">${layerSvg(L)}</g>`);
      // world: resting props, then actors and puppets in the order they were declared
      const glows = [];
      const world = [];
      const items = actors.map(A => ({ line: A.decl.line, A })).concat(puppets.map(U => ({ line: U.decl.line, U }))).sort((a, b) => a.line - b.line);
      const zOf = it => (it.A && smps.get(it.A).z) || 0;
      if (items.some(zOf)) items.sort((a, b) => zOf(b) - zOf(a) || a.line - b.line);   // who is farther away is drawn first
      const heldNow = {};
      const boxOf = new Map();   // actor -> a box in (or just under) their hands, drawn between body and near arm
      for (const R of props) {
        const st = propState(R, t);
        if (st && st.box && !st.held) {
          const A = actors.find(q => { const s = smps.get(q), i = q.perf.carryBox && q.perf.carryBox(R.name); return i && !s.contacts && Math.abs(st.at[1] - s.y) < 2 * i.m && (st.at[0] - s.x) * s.facing > 0 && Math.abs(st.at[0] - s.x) < 1.25 * i.floor; });
          if (A) { boxOf.set(A, R); continue; }
        }
        if (st && st.held) heldNow[R.name] = 1; else world.push(drawProp(R, t, glows));
        if (st && st.held && st.box) for (const A of actors) { const s = smps.get(A); if (s.held && s.held.prop === R.name) boxOf.set(A, R); }
      }
      // actors in contact are drawn together in three passes: their far arms, their bodies, their near
      // arms, so an arm round a partner's back goes behind the partner and the near arm over them
      const groupOf = new Map();
      for (const A of actors) { const s = smps.get(A); if (s.contacts) for (const c of s.contacts) { const B = actorBy[c.who]; if (B && c.w > 0.02) { const g = groupOf.get(A) || groupOf.get(B) || new Set(); g.add(A); g.add(B); groupOf.set(A, g); groupOf.set(B, g); } } }
      const w2 = toWorld(t); for (const p of pairsV2) if (w2 > p.t0 && w2 < p.end && !groupOf.has(p.A) && !groupOf.has(p.B)) { const g = new Set([p.A, p.B]); groupOf.set(p.A, g); groupOf.set(p.B, g); }   // the same order from the first reach to the last
      const drawnG = new Set();
      const LBODY = CharRig0().LAYERS ? CharRig0().LAYERS.filter(l => l !== 'arm.far' && l !== 'arm.near') : null;
      for (const it of items) {
        if (it.U) { world.push(drawPuppet(it.U, t)); continue; }
        const A = it.A, smp = smps.get(A), g = groupOf.get(A);
        if (g && LBODY) {
          if (drawnG.has(g)) continue;
          drawnG.add(g);
          const mem = items.filter(q => q.A && g.has(q.A)).map(q => q.A);
          const put = (M, pass) => { const s = smps.get(M); world.push(`<g transform="translate(${fx(s.x)} ${fx(s.y)})">${drawActor(M, pass ? Object.assign({}, s, { _layers: pass }) : s)}</g>`); };
          if (mem.length === 2 && mem.every(isV2)) { const p = pairsV2.find(q => w2 > q.t0 && w2 < q.t && g.has(q.A) && g.has(q.B)); if (p) { const fr = inFront(mem[0], mem[1], smps.get(mem[0]).height, smps.get(mem[1]).height); mem.sort((x, y) => (x === fr) - (y === fr)); for (const M of mem) { const s = smps.get(M), bx = boxOf.get(M), ct = bx && splitArms(drawActor(M, s)), mv = v => `<g transform="translate(${fx(s.x)} ${fx(s.y)})">${v}</g>`; if (ct) world.push(mv(ct[0]), drawProp(bx, t, glows), mv(ct[1])); else put(M); for (const R of props) if (heldNow[R.name] && s.held && s.held.prop === R.name && !(ct && R === bx)) world.push(drawProp(R, t, glows)); } continue; } }   // walking up: whole people, the front one last
          const byH = mem.slice().sort((p, q) => (smps.get(q).height || 0) - (smps.get(p).height || 0));
          for (const M of mem) put(M, ['arm.far']);
          if (mem.every(isV2)) { const fr = mem.length === 2 ? inFront(mem[0], mem[1], smps.get(mem[0]).height, smps.get(mem[1]).height) : byH[byH.length - 1]; for (const M of mem) if (M !== fr) put(M, LBODY); put(fr, LBODY); for (const M of mem) if (boxOf.has(M)) world.push(drawProp(boxOf.get(M), t, glows)); for (const M of byH) put(M, ['arm.near']); for (const M of byH) { const gb = smps.get(M).pose.grab, q = gb && gb.far; if (q && q.hand === 'clasp' && q.w > 0.75) put(M, ['clasp']); } }   // one a little in front, then the near arms round both
          else {
          const wraps = (smps.get(byH[0]).contacts || []).some(q => q.side === 'near' && /around|back|waist|side/.test(q.at));
          if (byH.length === 2 && wraps && (smps.get(byH[1]).height || 0) < 0.6 * (smps.get(byH[0]).height || 1)) {
            // a grown-up with a child: the grown-up's near arm goes behind the child's head and shows on its back
            put(byH[0], LBODY); put(byH[0], ['arm.near']); put(byH[1], LBODY); put(byH[1], ['arm.near']);
          } else { for (const M of mem) put(M, LBODY); for (const M of mem) put(M, ['arm.near']); }
          }
          for (const M of mem) { const s = smps.get(M); for (const R of props) if (heldNow[R.name] && s.held && s.held.prop === R.name && !(mem.every(isV2) && boxOf.get(M) === R)) world.push(drawProp(R, t, glows)); }
          continue;
        }
        const at = v => `<g transform="translate(${fx(smp.x)} ${fx(smp.y)})">${v}</g>`, box = boxOf.get(A), cut = box && splitArms(drawActor(A, smp));
        const behind = smp.pose && smp.pose.back > 0.2;   // seen from behind, what the hands hold is on the other side of the body
        if (behind) { for (const R of props) if ((heldNow[R.name] && smp.held && smp.held.prop === R.name) || R === box) world.push(drawProp(R, t, glows)); world.push(at(drawActor(A, smp))); continue; }
        if (cut) world.push(at(cut[0]), drawProp(box, t, glows), at(cut[1]));
        else world.push(at(drawActor(A, smp)));
        for (const R of props) if ((heldNow[R.name] && smp.held && smp.held.prop === R.name && !(cut && R === box)) || (!cut && R === box && !heldNow[R.name])) world.push(drawProp(R, t, glows));
      }
      if (part === 'world') return world.join('');   // only the people, animals and things, in stage pixels: another stage paints them (src-cartoon/20-guests.js)
      parts.push(`<g transform="${layerTransform(cam, 1)}">${world.join('')}</g>`);
      for (const L of layers) if (L.front) parts.push(`<g transform="${layerTransform(cam, L.depth)}">${layerSvg(L)}</g>`);
      if (set.overlay) parts.push(set.overlay(ctx));
      if (glows.length) {
        parts.push(`<g transform="${layerTransform(cam, 1)}" style="mix-blend-mode:screen">`);
        glows.forEach((g, i) => {
          parts.push(`<radialGradient id="glow${i}"><stop offset="0" stop-color="${g.color}" stop-opacity="0.95"/><stop offset="0.18" stop-color="${g.color}" stop-opacity="0.55"/><stop offset="0.5" stop-color="${g.color}" stop-opacity="0.18"/><stop offset="1" stop-color="${g.color}" stop-opacity="0"/></radialGradient>`);
          parts.push(`<circle cx="${fx(g.p[0])}" cy="${fx(g.p[1])}" r="${fx(g.r)}" fill="url(#glow${i})" opacity="${fx(g.strength)}"/>`);
        });
        parts.push('</g>');
      }
      if (part === 'scene') return parts.join('') + '</g></svg>';
      const scene = parts.length;
      for (const s of activeCaptions(t)) { s.tNow = t; parts.push(drawCaption(s, cam)); }
      parts.push(drawCard(t));
      const fa = fadeAt(t);
      if (fa > 0.001) parts.push(`<rect x="-10" y="-10" width="${FW + 20}" height="${FH + 20}" fill="#000" opacity="${fx(fa)}"/>`);
      if (part === 'words') { const w = parts.slice(scene).join(''); return w && parts[0].replace('#000', 'transparent') + parts[1] + '</defs>' + w + '</svg>'; }
      parts.push('</g></svg>');
      return parts.join('');
    }

    return {
      duration, diagnostics, set, W, H, ground, anchors, camera, toScreen, frame, standin: Perf === Standin,
      actors: actors.map(A => ({
        name: A.name, decl: A.decl, events: A.sorted || [], perf: A.perf, scale: A.env.scale, skin: A.skin,   // events sorted as the performer saw them
        sample: t => sampleActor(A, t),
        joints: t => jointsOf(A.skin, sampleActor(A, t), A.env.scale, A.P.standin),
      })),
      puppets: puppets.map(U => ({ name: U.name, pos: t => pupPos(U, toWorld(t)), def: U.def })),
      toWorld, toReal, contacts,
      cuts: [...new Set([...posMoves, ...zoomMoves, ...frames].filter(m => !(m.over > 0)).map(m => m.t))].sort((a, b) => a - b).map(t => [t, t]),   // the moments the camera jumps
      statements: P.statements,
    };
  }

  function mount(el, parsed, lib) {
    const film = compile(parsed, lib);
    return {
      film, duration: film.duration, diagnostics: film.diagnostics,
      seek(t) { el.innerHTML = film.frame(t); },
    };
  }

  // Char.mount(element, { script, skins, width, height }) -> { duration, seek(t), destroy() }
  // For host pages: draws only the characters on a transparent layer (a bare stage unless the script has a set line).
  G.Char = {
    mount(el, o) {
      o = o || {};
      const film = compile(CharScript.parse(o.script || ''), o.skins ? { skins: o.skins } : undefined);
      if (o.width) el.style.width = typeof o.width === 'number' ? o.width + 'px' : o.width;
      if (o.height) el.style.height = typeof o.height === 'number' ? o.height + 'px' : o.height;
      return { duration: film.duration, diagnostics: film.diagnostics, film, seek(t) { el.innerHTML = film.frame(t); }, destroy() { el.innerHTML = ''; } };
    },
  };

  return { compile, baseName, mount, Standin, jointsOf, charOf, lerpObj, blinkAt };
});
