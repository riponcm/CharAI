// Check a skin file against docs/other-styles/RIG.md.
// Usage: node tools/skincheck.cjs characters/modern/<name>.js        (or stories/films/<film>/skins/<name>.js)
//   Loads the skin, resolves `extends`, and reports every problem with the field name and what to write.
//   Prints ERROR / WARN lines, then `OK: 0 errors, N warnings` (exit 0) or `FAIL: ...` (exit 1).
// Also exports { checkSkinFile, loadSkinFile, parsePath } for tools/cast.cjs and the tests.
const { repo, filesIn, SKINS, isSkinDir } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');

// ---------- loading ----------
function loadSkinFile(file) {
  const sb = {}; sb.self = sb; sb.CharSkins = {};
  // skins written as add-ons to another skin (CharSkins.kai.something) need the shared skins loaded first
  const shared = filesIn('skins').filter(f => f.endsWith('.js'));
  if (!isSkinDir(path.dirname(path.resolve(file)))) for (const f of shared) {
    try { vm.runInNewContext('(function (module, exports, require) {' + fs.readFileSync(repo('skins', f), 'utf8') + '\n}).call(this)', sb); } catch (e) { /* ignore */ }
  }
  const before = new Set(Object.keys(sb.CharSkins));   // hide module/exports so the UMD wrapper registers in sb.CharSkins
  vm.runInNewContext('(function (module, exports, require) {' + fs.readFileSync(file, 'utf8') + '\n}).call(this)', sb, { filename: file });
  const keys = Object.keys(sb.CharSkins || {}).filter(k => !before.has(k) || k === path.basename(file, '.js'));
  return { skins: sb.CharSkins || {}, keys };
}
const CLASSIC_KEYS = ['build', 'proportions', 'parts', 'swaps', 'palette', 'outline', 'headTop', 'farShade', 'grip', 'handZ'];
// the same merge as src/core/stage.js skinOf
function resolveSkin(skin, dirs, errs, seen) {
  seen = seen || [];
  if (!skin.extends) return skin;
  if (seen.includes(skin.extends)) { errs.push(['extends', `'${skin.extends}' extends itself in a loop. Remove one \`extends\`.`]); return skin; }
  const find = n => {
    for (const d of dirs) {
      const f = path.join(d, n + '.js');
      if (fs.existsSync(f)) { try { const L = loadSkinFile(f); return L.skins[n] || L.skins[L.keys[0]]; } catch (e) { errs.push(['extends', `cannot load '${n}' (${f}): ${e.message}`]); } return null; }
    }
    return null;
  };
  let base = find(skin.extends);
  // a classic skin (build, parts, palette ...) on a plain name from before v2.0.0 gets the classic person (src/core/stage.js baseName)
  if (base && base.look === 'v2' && !skin.look && CLASSIC_KEYS.some(k => skin[k] !== undefined)) base = find('classic-' + skin.extends) || base;
  if (!base) { errs.push(['extends', `no skin file '${skin.extends}.js' found in ${dirs.map(d => path.relative(process.cwd(), d) || '.').join(' or ')}. Write extends: 'classic-mannequin'.`]); return skin; }
  base = resolveSkin(base, dirs, errs, seen.concat(skin.extends));
  const m = Object.assign({}, base, skin);
  for (const k of ['palette', 'proportions', 'swaps', 'parts', 'chains', 'build', 'motion', 'springs', 'body', 'face', 'hair', 'wear']) if (base[k] && skin[k]) m[k] = Object.assign({}, base[k], skin[k]);
  for (const k of ['parts', 'swaps', 'chains']) if (m[k]) { m[k] = Object.assign({}, m[k]); for (const q of Object.keys(m[k])) if (m[k][q] === null) delete m[k][q]; }
  delete m.extends;
  return m;
}

// ---------- helpers ----------
const isNum = v => typeof v === 'number' && isFinite(v);
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const HEX = /^#[0-9a-fA-F]{6}$/;
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function nearest(name, list) {
  let best = null, bd = 1e9;
  for (const c of list) { const dd = lev(String(name).toLowerCase(), c.toLowerCase()); if (dd < bd) { bd = dd; best = c; } }
  return best !== null && bd <= Math.max(2, Math.floor(String(name).length / 3)) ? best : null;
}
const q = v => JSON.stringify(v);

// ---------- path parsing ----------
const ARGN = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
// returns { error } or { pts: [[x,y]...] } (endpoints and control points, in the path's own units)
function parsePath(d) {
  if (typeof d !== 'string' || !d.trim()) return { error: 'is empty' };
  const toks = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
  const rest = d.replace(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?|[\s,]/g, '');
  if (rest) return { error: `contains the unexpected character '${rest[0]}'` };
  let i = 0, cmd = null, cx = 0, cy = 0, sx = 0, sy = 0, first = true; const pts = [];
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) {
      cmd = toks[i++];
      if (!(cmd.toUpperCase() in ARGN)) return { error: `uses the unknown command '${cmd}' (allowed: M L H V C S Q T A Z)` };
      if (first && cmd.toUpperCase() !== 'M') return { error: `must start with M (moveto), it starts with '${cmd}'` };
      first = false;
      if (cmd.toUpperCase() === 'Z') { cx = sx; cy = sy; continue; }
    } else if (!cmd) return { error: 'must start with M' };
    else if (cmd.toUpperCase() === 'Z') return { error: 'has numbers after Z; start a new subpath with M' };
    const U = cmd.toUpperCase(), rel = cmd !== U, n = ARGN[U], a = [];
    for (let k = 0; k < n; k++) {
      if (i >= toks.length || /[a-zA-Z]/.test(toks[i])) return { error: `command '${cmd}' needs ${n} numbers but got ${k}` };
      a.push(+toks[i++]);
    }
    const ox = rel ? cx : 0, oy = rel ? cy : 0;
    if (U === 'M' || U === 'L' || U === 'T') { cx = ox + a[0]; cy = oy + a[1]; pts.push([cx, cy]); if (U === 'M') { sx = cx; sy = cy; cmd = rel ? 'l' : 'L'; } }
    else if (U === 'H') { cx = ox + a[0]; pts.push([cx, cy]); }
    else if (U === 'V') { cy = oy + a[0]; pts.push([cx, cy]); }
    else if (U === 'C') { pts.push([ox + a[0], oy + a[1]], [ox + a[2], oy + a[3]], [ox + a[4], oy + a[5]]); cx = ox + a[4]; cy = oy + a[5]; }
    else if (U === 'S' || U === 'Q') { pts.push([ox + a[0], oy + a[1]], [ox + a[2], oy + a[3]]); cx = ox + a[2]; cy = oy + a[3]; }
    else if (U === 'A') { cx = ox + a[5]; cy = oy + a[6]; pts.push([cx, cy]); }
  }
  if (!pts.length) return { error: 'has no drawing commands' };
  return { pts };
}

// ---------- vocabulary (docs/other-styles/RIG.md) ----------
const TOP = ['name', 'extends', 'build', 'motion', 'proportions', 'headTop', 'outline', 'farShade', 'palette', 'parts', 'swaps', 'chains', 'springs', 'grip', 'handZ'];
const PART_KEYS = ['head', 'hair', 'hairBack', 'neck', 'torso', 'pelvis', 'arm', 'leg', 'upperArm', 'foreArm', 'thigh', 'shin', 'foot', 'hand', 'holdNear', 'holdFar', 'skirt'];
const BUILD = { // key: [min, max] = the "Sensible range" column of RIG.md section 4; outside it the body is drawn but looks wrong
  heads: [2.2, 8], legs: [0.28, 0.52], arms: [0.25, 0.45], neck: [0.05, 0.2], neckLength: [0, 1.2],
  shoulders: [0.4, 1.3], chest: [0.4, 1.3], waist: [0.35, 1.3], hips: [0.4, 1.3],
  belly: [0, 0.7], seat: [0, 0.2], bust: [0, 0.15], arm: [0.05, 0.3], leg: [0.1, 0.45],
  muscle: [0, 1], hand: [0.6, 1.5], foot: [0.6, 1.5], headWidth: [0.7, 1.1],
};
const HOLD = ['holdNear', 'holdFar'];
const HIDE = ['head', 'hair', 'neck', 'torso', 'pelvis', 'arm', 'leg', 'foot'];
const MOTION = { weight: [0, 1], energy: [0, 1], posture: [-1, 1] };
const AGES = ['baby', 'child', 'adult', 'elder'];
const PROP_NUM = ['head', 'neck', 'torso', 'shoulderDrop', 'upperArm', 'foreArm', 'thigh', 'shin', 'ankleHeight'];
const PROP_PAIR = ['heel', 'toe', 'farShoulder'];
const PROP_ALL = PROP_NUM.concat(PROP_PAIR, ['footGround', 'radius']);
const RADIUS = ['hip', 'knee', 'shoulder', 'elbow', 'wrist', 'neck', 'hem'];
const LAYERS = ['back', 'arm.far', 'leg.far', 'pelvis', 'leg.near', 'neck', 'torso', 'head', 'arm.near', 'front'];
const SWAPS = { hand: ['relaxed', 'fist', 'open', 'point', 'grip', 'thumb', 'pinch', 'flat', 'cup', 'curl', 'count1', 'count2', 'count3', 'count4', 'count5'], eye: ['open', 'wide', 'narrow', 'closed', 'happy', 'sad'], brow: ['neutral', 'up', 'down', 'worried'], mouth: ['neutral', 'smile', 'open', 'o', 'worried', 'grit', 'sad', 'closed', 'rest', 'mbp', 'ah', 'ee', 'oh', 'oo', 'fv', 'l', 'wq'] };
const ENTRY_KEYS = {
  path: ['d', 'fill', 'stroke', 'w', 'opacity', 'look', 'upright'], swap: ['swap'],
  tube: ['tube', 'from', 'to', 'flat', 'inset', 'fill'], cap: ['cap', 'from', 'to', 'inset', 'fill', 'mid'],
  cover: ['cover', 'loose', 'fill', 'flat', 'inset'], skirt: ['skirt', 'length', 'top', 'flare', 'loose', 'fill', 'shade', 'hem'],
};
const CHAIN_KEYS = ['bone', 'at', 'rest', 'curl', 'seg', 'width', 'fill', 'shade', 'shadeSide', 'layer', 'tip', 'stiff', 'limit', 'gravity', 'drag', 'wind', 'inertia', 'freq', 'end', 'endUpright'];
const CHAIN_BONES = ['head', 'neck', 'torso', 'pelvis'];
// soft frame bounds per part key (head units): [xmin, xmax, ymin, ymax]. A hard error is any coordinate beyond +-8.
const FRAME = {
  head: [-2.5, 2.5, -1.5, 3], hair: [-2.5, 2.5, -1.5, 3], hairBack: [-2.5, 2.5, -1.5, 3], neck: [-1.5, 1.5, -1.5, 1.5],
  torso: [-3, 3, -2.5, 4], pelvis: [-3, 3, -2.5, 2.5], foot: [-2, 3, -1.5, 2], hand: [-1.5, 2, -1.5, 1.5], holdNear: [-3, 3, -6, 3], holdFar: [-3, 3, -6, 3],
  arm: [-2, 3, -3, 3], leg: [-2, 3, -3, 3], upperArm: [-1.5, 2.5, -3, 3], foreArm: [-1.5, 2.5, -3, 3], thigh: [-1.5, 2.5, -3, 3], shin: [-1.5, 2.5, -3, 3],
};

// ---------- the checker ----------
function checkSkin(raw, o) {
  // raw: the skin object as written; o: { fileBase, registeredKeys, dirs }
  const E = [], W = [];
  const err = (field, msg) => E.push({ field, msg }), warn = (field, msg) => W.push({ field, msg });
  const pre = [];
  const skin = resolveSkin(raw, o.dirs || SKINS, pre);
  for (const [f, m] of pre) err(f, m);
  const hasBuild = isObj(skin.build);

  const num = (field, v, lo, hi, what) => {   // hard-range number
    if (!isNum(v)) { err(field, `must be a number, got ${q(v)}. ${what || ''}`.trim()); return false; }
    if (v < lo || v > hi) { err(field, `is ${v}, outside ${lo}..${hi}. Write a number from ${lo} to ${hi}.`); return false; }
    return true;
  };
  const unknownKeys = (field, obj, valid, extra) => {
    for (const k of Object.keys(obj)) if (!valid.includes(k)) {
      const n = nearest(k, valid);
      err(field ? field + '.' + k : k, `unknown field '${k}'.` + (n ? ` Did you mean '${n}'?` : ` Valid fields: ${valid.join(', ')}.`) + (extra || ''));
    }
  };
  const pair = (field, v, what) => {
    if (!Array.isArray(v) || v.length !== 2 || !v.every(isNum)) { err(field, `must be two numbers [x, y]${what ? ' (' + what + ')' : ''}, got ${q(v)}.`); return false; }
    return true;
  };

  // name
  if (typeof raw.name !== 'string' || !raw.name) err('name', `is required. Write name: '${o.fileBase}'.`);
  else if (raw.name !== o.fileBase) err('name', `is '${raw.name}' but the file is ${o.fileBase}.js. Write name: '${o.fileBase}' (or rename the file).`);
  if (o.registeredKeys && o.registeredKeys.length && !o.registeredKeys.includes(o.fileBase))
    err('CharSkins', `the skin is registered as '${o.registeredKeys.join("', '")}' but the file is ${o.fileBase}.js. Register it as (g.CharSkins = g.CharSkins || {}).${o.fileBase} = { name: '${o.fileBase}', ... }.`);
  if (raw.extends !== undefined && typeof raw.extends !== 'string') err('extends', `must be a skin name string, e.g. extends: 'mannequin'.`);
  unknownKeys('', raw, TOP);

  // build
  if (raw.build !== undefined && !isObj(raw.build)) err('build', `must be an object like { heads: 5 }.`);
  if (hasBuild) {
    unknownKeys('build', skin.build, Object.keys(BUILD).concat('hide'));
    for (const [k, v] of Object.entries(skin.build)) {
      if (k === 'hide') {
        if (!Array.isArray(v) || v.some(x => !HIDE.includes(x))) err('build.hide', `must be a list of ${HIDE.join(', ')}. Write for example hide: ['head'].`);
        continue;
      }
      const r = BUILD[k]; if (!r) continue;
      num('build.' + k, v, r[0], r[1], 'RIG.md gives this range; outside it the body looks wrong.');
    }
  }
  // motion
  if (raw.motion !== undefined && !isObj(raw.motion)) err('motion', `must be an object like { weight: 0.3, energy: 0.5, age: 'adult', posture: 0 }.`);
  else if (isObj(skin.motion)) {
    unknownKeys('motion', skin.motion, ['weight', 'energy', 'age', 'posture']);
    for (const [k, r] of Object.entries(MOTION)) if (skin.motion[k] !== undefined) num('motion.' + k, skin.motion[k], r[0], r[1]);
    if (skin.motion.age !== undefined && !AGES.includes(skin.motion.age)) err('motion.age', `is ${q(skin.motion.age)}. Write one of 'baby', 'child', 'adult', 'elder'.`);
  }
  // proportions
  if (raw.proportions !== undefined && !isObj(raw.proportions)) err('proportions', `must be an object of bone lengths.`);
  else if (isObj(skin.proportions)) {
    const P = skin.proportions;
    unknownKeys('proportions', P, PROP_ALL);
    for (const k of PROP_NUM) if (P[k] !== undefined) num('proportions.' + k, P[k], 0, 3, 'In head heights.');
    if (isNum(P.head) && P.head !== 1) warn('proportions.head', `is ${P.head}; the unit is the head, so write head: 1.`);
    for (const k of PROP_PAIR) if (P[k] !== undefined) pair('proportions.' + k, P[k], k === 'farShoulder' ? 'offset of the far shoulder' : 'pivot in the foot frame');
    if (P.footGround !== undefined && (!Array.isArray(P.footGround) || P.footGround.some(p => !Array.isArray(p) || p.length !== 2 || !p.every(isNum))))
      err('proportions.footGround', `must be a list of [x, y] points in the foot frame, e.g. [[-0.13, -0.1], [0.4, -0.1]].`);
    if (P.radius !== undefined) {
      if (!isObj(P.radius)) err('proportions.radius', `must be an object with ${RADIUS.join(', ')}.`);
      else { unknownKeys('proportions.radius', P.radius, RADIUS); for (const [k, v] of Object.entries(P.radius)) num('proportions.radius.' + k, v, 0, 1); }
    }
    if (!hasBuild) {
      const miss = PROP_NUM.concat(PROP_PAIR, 'footGround').filter(k => P[k] === undefined);
      if (miss.length) err('proportions', `a skin without \`build\` must give every bone length; missing: ${miss.join(', ')}. Easier: add extends: 'classic-mannequin' and build: { heads: 5 }.`);
      if (P.radius === undefined) warn('proportions.radius', `missing: limb joints will use defaults. Add radius: { hip, knee, shoulder, elbow, wrist, neck, hem } or use \`build\`.`);
    }
  } else if (!hasBuild) err('build', `the skin has neither \`build\` nor \`proportions\`. Add extends: 'classic-mannequin' and build: { heads: 5 }.`);
  // scalars
  if (raw.headTop !== undefined) num('headTop', raw.headTop, 0.8, 3, 'Top of the hair above the head origin (default 1.04).');
  if (raw.outline !== undefined) { if (num('outline', raw.outline, 0, 0.2) && raw.outline > 0.06) warn('outline', `${raw.outline} is very bold; 0.03 is normal, 0.04 bold.`); }
  if (raw.farShade !== undefined) num('farShade', raw.farShade, 0, 1, 'Default 0.85.');
  if (raw.handZ !== undefined && raw.handZ !== 1 && raw.handZ !== -1) err('handZ', `must be 1 (hand over the forearm) or -1 (under it), got ${q(raw.handZ)}.`);
  if (raw.grip !== undefined) pair('grip', raw.grip, 'where a held prop sits in the hand frame, default [0.1, 0]');
  if (raw.springs !== undefined) {
    if (!isObj(raw.springs)) err('springs', `must be an object { arms: 1, head: 1, torso: 1 }.`);
    else { unknownKeys('springs', raw.springs, ['arms', 'head', 'torso']); for (const [k, v] of Object.entries(raw.springs)) num('springs.' + k, v, 0, 2, '0 = off, 2 = rubbery.'); }
  }

  // palette
  const pal = isObj(skin.palette) ? skin.palette : {};
  if (raw.palette !== undefined && !isObj(raw.palette)) err('palette', `must be an object of colour names to '#rrggbb'.`);
  for (const [k, v] of Object.entries(pal)) {
    if (k === 'shade') { num('palette.shade', v, 0, 1, 'The darkening factor for auto shades (default 0.82).'); continue; }
    if (typeof v !== 'string' || !HEX.test(v)) err('palette.' + k, `is ${q(v)}. Write a six-digit hex colour like '#c68642'.`);
  }
  const colourOk = c => typeof c === 'string' && (HEX.test(c) || c in pal || (/Shade$/.test(c) && c.slice(0, -5) in pal));
  const colour = (field, c, required) => {
    if (c === undefined) { if (required) err(field, `is required. Write a palette name (define it in palette) or a '#rrggbb' colour.`); return; }
    if (typeof c !== 'string') { err(field, `must be a palette name or '#rrggbb', got ${q(c)}.`); return; }
    if (colourOk(c)) return;
    const names = Object.keys(pal).filter(k => k !== 'shade');
    const n = nearest(c.replace(/Shade$/, ''), names);
    err(field, `colour '${c}' is not in the palette.` + (n ? ` Did you mean '${n}'? Or add ${c}: '#rrggbb' to palette.` : ` Add ${c}: '#rrggbb' to palette, or use a hex colour.`));
  };

  // entries
  const pathCheck = (field, d, frame) => {
    const r = parsePath(d);
    if (r.error) { err(field + '.d', `path ${r.error}. Use only M L H V C S Q T A Z with numbers in head units.`); return; }
    let xmin = 1e9, xmax = -1e9, ymin = 1e9, ymax = -1e9;
    for (const [x, y] of r.pts) { xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }
    const big = Math.max(Math.abs(xmin), Math.abs(xmax), Math.abs(ymin), Math.abs(ymax));
    if (big > 8) { err(field + '.d', `path reaches ${Math.round(big * 100) / 100}, far outside the part frame. Coordinates are in head heights (the head is about 1 wide and 1 tall), not pixels: divide by the head height in pixels.`); return; }
    const F = frame && FRAME[frame];
    if (F && (xmin < F[0] || xmax > F[1] || ymin < F[2] || ymax > F[3]))
      warn(field + '.d', `path spans x ${+xmin.toFixed(2)}..${+xmax.toFixed(2)}, y ${+ymin.toFixed(2)}..${+ymax.toFixed(2)}, outside the usual ${F[0]}..${F[1]} by ${F[2]}..${F[3]} for '${frame}'. Check that it is in head units, facing right, y up.`);
  };
  const flatOk = (field, v) => { if (v !== undefined && !['start', 'end', 'both'].includes(v)) err(field, `is ${q(v)}. Write 'start', 'end' or 'both'.`); };
  const range01 = (field, v, lo, hi) => { if (v !== undefined) num(field, v, lo, hi); };
  function entry(field, e, key, o2) {
    o2 = o2 || {};
    if (!isObj(e)) { err(field, `must be an object such as { d: 'M0 0L1 0L1 1Z', fill: 'skin' }, got ${q(e)}.`); return; }
    const kind = e.swap !== undefined ? 'swap' : e.tube !== undefined ? 'tube' : e.cap !== undefined ? 'cap' : e.cover !== undefined ? 'cover' : e.skirt !== undefined ? 'skirt' : e.d !== undefined ? 'path' : null;
    if (!kind) {
      const all = [].concat(...Object.values(ENTRY_KEYS));
      const bad = Object.keys(e).map(k => nearest(k, all) ? `'${k}' (did you mean '${nearest(k, all)}'?)` : `'${k}'`).join(', ');
      err(field, `is not a drawing: it needs one of d (a path), swap, tube, cap, cover or skirt. Its keys are ${bad || 'none'}.`);
      return;
    }
    unknownKeys(field, e, ENTRY_KEYS[kind].filter(k => k !== 'upright' && (k !== 'look' || o2.eye)).concat('upright', 'use', 'length'));   // upright, use, length are judged separately below
    if (e.upright !== undefined && !HOLD.includes(key)) err(field + '.upright', `only works in parts.holdNear and parts.holdFar. Remove it.`);
    if (e.use !== undefined && key !== 'holdNear') err(field + '.use', `only works in parts.holdNear (a walking stick for the near hand). Remove it.`);
    else if (e.use !== undefined && e.use !== 'cane') err(field + '.use', `is ${q(e.use)}. The only value is 'cane'.`);
    if (kind === 'path' && e.length !== undefined && !(HOLD.includes(key) && e.use !== undefined)) err(field + '.length', `only goes with use: 'cane' in parts.holdNear. Remove it, or add use: 'cane'.`);
    else if (kind === 'path' && e.length !== undefined) num(field + '.length', e.length, 0.2, 8, 'Cane length in head heights, about 0.45 x heads.');
    if (e.upright !== undefined && HOLD.includes(key) && e.upright !== true) err(field + '.upright', `must be true (or leave it out).`);
    const needBuild = () => { if (!hasBuild) err(field, `a ${kind} needs a generated body. Add extends: 'classic-mannequin' and build: { heads: ... } to the skin.`); };
    if (kind === 'path') {
      pathCheck(field, e.d, key);
      if (e.fill === undefined && e.stroke === undefined) err(field, `has a path but no colour. Add fill: '<palette name>' (a shape) or stroke: '<palette name>', w: 0.03 (a line).`);
      if (e.fill !== undefined && e.stroke !== undefined) warn(field, `has both fill and stroke; only the stroke is drawn. Split it into two entries.`);
      if (e.fill !== undefined) colour(field + '.fill', e.fill);
      if (e.stroke !== undefined) { colour(field + '.stroke', e.stroke); if (e.w === undefined) warn(field + '.w', `a stroke needs a width. Write w: 0.03 (head units).`); }
      if (e.w !== undefined && e.stroke === undefined) err(field + '.w', `is ignored on a filled shape (only strokes have a width). Remove w, or change fill to stroke.`);
      else if (e.w !== undefined) num(field + '.w', e.w, 0.001, 0.5, 'Line width in head units, 0.02-0.06 is normal.');
      if (e.opacity !== undefined) { if (e.opacity === 0) err(field + '.opacity', `0 is ignored by the engine, so the shape would be fully visible. Remove the entry, or write a value above 0 up to 1.`); else num(field + '.opacity', e.opacity, 0, 1); }
    } else if (kind === 'swap') {
      if (key !== 'head') err(field, `swap entries only work in parts.head. Move it there.`);
      if (!['eye', 'mouth', 'brow'].includes(e.swap)) err(field + '.swap', `is ${q(e.swap)}. Write 'eye', 'mouth' or 'brow'.`);
    } else if (kind === 'tube') {
      if (key !== 'arm' && key !== 'leg') err(field, `tube only works in parts.arm and parts.leg (it spans the whole limb). Use cap in upperArm, foreArm, thigh or shin.`);
      if (!Array.isArray(e.tube) || e.tube.length !== 3 || !e.tube.every(isNum) || e.tube.some(r => r <= 0 || r > 1)) err(field + '.tube', `must be three radii [joint0, joint1, joint2] in head units, each 0..1, e.g. [0.1, 0.08, 0.06].`);
      range01(field + '.from', e.from, 0, 1.1); range01(field + '.to', e.to, 0, 1.1); flatOk(field + '.flat', e.flat); range01(field + '.inset', e.inset, -1, 1);
      colour(field + '.fill', e.fill, true);
    } else if (kind === 'cap') {
      if (!['upperArm', 'foreArm', 'thigh', 'shin'].includes(key)) err(field, `cap only works in parts.upperArm, foreArm, thigh and shin. Use tube in arm or leg.`);
      if (!Array.isArray(e.cap) || (e.cap.length !== 2 && e.cap.length !== 3) || !e.cap.every(isNum) || e.cap.some(r => r <= 0 || r > 1)) err(field + '.cap', `must be two radii [start, end] (or three, with mid) in head units, each 0..1, e.g. [0.09, 0.07].`);
      range01(field + '.from', e.from, 0, 1.1); range01(field + '.to', e.to, 0, 1.1); range01(field + '.inset', e.inset, -1, 1); range01(field + '.mid', e.mid, 0, 1);
      colour(field + '.fill', e.fill, true);
    } else if (kind === 'cover') {
      needBuild();
      if (!['arm', 'leg', 'torso'].includes(key)) err(field, `cover only works in parts.arm, parts.leg and parts.torso.`);
      const c = e.cover;
      if (c !== true && !(Array.isArray(c) && c.length === 2 && c.every(isNum))) err(field + '.cover', `must be [from, to] as fractions (sleeve [0, 0.3], trousers [0, 1]) or true for the whole part, got ${q(c)}.`);
      else if (c !== true) {
        if (c[0] >= c[1]) err(field + '.cover', `from must be smaller than to, got [${c}]. Write for example [0, 0.3].`);
        else if (c[0] < -0.1 || c[1] > 1.2) err(field + '.cover', `[${c}] is outside -0.1..1.2. Fractions run 0..1 along the part.`);
      }
      range01(field + '.loose', e.loose, 0, 0.5); if (isNum(e.loose) && e.loose > 0.15) warn(field + '.loose', `${e.loose} is very baggy; 0.02-0.08 is normal.`);
      flatOk(field + '.flat', e.flat); range01(field + '.inset', e.inset, -1, 1); colour(field + '.fill', e.fill, true);
    } else if (kind === 'skirt') {
      needBuild();
      if (key !== 'skirt') err(field, `a skirt entry belongs in parts.skirt, not parts.${key}.`);
      if (e.skirt !== true) err(field + '.skirt', `must be true.`);
      if (e.length === undefined) warn(field + '.length', `missing: write length: 0.5 (knee) .. 1 (ankle).`); else num(field + '.length', e.length, 0, 1.1, '0 = hips, 0.5 = knee, 1 = ankle.');
      range01(field + '.top', e.top, 0, 1); range01(field + '.flare', e.flare, 0, 0.8); if (isNum(e.flare) && e.flare > 0.4) warn(field + '.flare', `${e.flare} is very wide; 0.15-0.35 is normal.`);
      range01(field + '.loose', e.loose, 0, 0.5);
      colour(field + '.fill', e.fill, true); if (e.shade !== undefined) colour(field + '.shade', e.shade);
      if (e.hem !== undefined) {
        if (!isObj(e.hem)) err(field + '.hem', `must be { fill: '<palette name>', w: 0.05 }.`);
        else { unknownKeys(field + '.hem', e.hem, ['fill', 'w']); colour(field + '.hem.fill', e.hem.fill, true); range01(field + '.hem.w', e.hem.w, 0.001, 0.5); }
      }
    }
  }
  const entries = (field, v, key) => {
    if (Array.isArray(v)) v.forEach((e, i) => entry(`${field}[${i}]`, e, key)); else entry(field, v, key);
  };

  // parts
  if (raw.parts !== undefined && !isObj(raw.parts)) err('parts', `must be an object keyed by bone, e.g. { head: [...], hair: {...} }.`);
  else if (isObj(skin.parts)) {
    for (const [k, v] of Object.entries(skin.parts)) {
      if (!PART_KEYS.includes(k)) {
        const n = nearest(k, PART_KEYS);
        err('parts.' + k, `unknown part '${k}'.` + (n ? ` Did you mean '${n}'?` : ` Valid parts: ${PART_KEYS.join(', ')}.`)); continue;
      }
      entries('parts.' + k, v, k);
    }
  }
  // swaps
  if (raw.swaps !== undefined && !isObj(raw.swaps)) err('swaps', `must be an object { eye: {...}, mouth: {...} }.`);
  else if (isObj(skin.swaps)) {
    for (const [kind, set] of Object.entries(skin.swaps)) {
      if (!SWAPS[kind]) { const n = nearest(kind, Object.keys(SWAPS)); err('swaps.' + kind, `unknown swap kind '${kind}'.` + (n ? ` Did you mean '${n}'?` : ` Valid kinds: hand, eye, brow, mouth.`)); continue; }
      if (!isObj(set)) { err('swaps.' + kind, `must be an object of named drawings, e.g. { ${SWAPS[kind][0]}: [...] }.`); continue; }
      for (const [name, v] of Object.entries(set)) {
        if (!SWAPS[kind].includes(name)) { const n = nearest(name, SWAPS[kind]); err(`swaps.${kind}.${name}`, `'${name}' is never requested.` + (n ? ` Did you mean '${n}'?` : '') + ` Names for ${kind}: ${SWAPS[kind].join(', ')}.`); continue; }
        const list = Array.isArray(v) ? v : [v];
        list.forEach((e, i) => {
          const f = `swaps.${kind}.${name}` + (Array.isArray(v) ? `[${i}]` : '');
          entry(f, e, kind === 'hand' ? 'hand' : 'head', { eye: kind === 'eye' });
        });
      }
    }
  }
  if (isObj(skin.parts) && skin.parts.head !== undefined && !(isObj(skin.swaps) && skin.swaps.mouth))
    warn('swaps.mouth', `the skin draws its own head but has no mouth swaps, so it will talk with the generated mouth (which may not fit your face) or not visibly. Add swaps.mouth with at least open and closed; best all of rest mbp ah ee oh oo fv l wq (docs/other-styles/SPEECH.md).`);
  // chains
  if (raw.chains !== undefined && !isObj(raw.chains)) err('chains', `must be an object of named chains.`);
  else if (isObj(skin.chains)) {
    for (const [name, c] of Object.entries(skin.chains)) {
      const f = 'chains.' + name;
      if (!isObj(c)) { err(f, `must be an object { bone: 'head', at: [x, y], rest: 180, seg: [..], width: [..], fill: '..' }.`); continue; }
      unknownKeys(f, c, CHAIN_KEYS);
      if (c.bone === undefined) err(f + '.bone', `is required: the bone the chain hangs from. Write one of ${CHAIN_BONES.map(b => "'" + b + "'").join(', ')}.`);
      else if (!CHAIN_BONES.includes(c.bone)) { const n = nearest(c.bone, CHAIN_BONES); err(f + '.bone', `'${c.bone}' is not an anchor bone.` + (n ? ` Did you mean '${n}'?` : '') + ` Write one of ${CHAIN_BONES.join(', ')}.`); }
      if (c.at === undefined) err(f + '.at', `is required: [x, y] anchor in the ${c.bone || 'bone'} frame, in head units.`);
      else if (pair(f + '.at', c.at, 'anchor in the bone frame') && (Math.abs(c.at[0]) > 4 || Math.abs(c.at[1]) > 4)) err(f + '.at', `${q(c.at)} is far outside the frame; use head units (head is 1 tall).`);
      if (c.rest !== undefined && num(f + '.rest', c.rest, -360, 720) && (c.rest < 0 || c.rest > 360)) warn(f + '.rest', `${c.rest}: write degrees 0..360 (0 forward, 90 up, 180 back, 270 down).`);
      if (c.rest === undefined) warn(f + '.rest', `missing: write the resting direction in degrees (180 = hangs back, 270 = hangs down).`);
      if (c.curl !== undefined) num(f + '.curl', c.curl, -180, 180);
      if (!Array.isArray(c.seg) || !c.seg.length || !c.seg.every(x => isNum(x) && x > 0 && x <= 2)) err(f + '.seg', `is required: a list of segment lengths in head units, e.g. [0.2, 0.18, 0.14], got ${q(c.seg)}.`);
      if (!Array.isArray(c.width) || !c.width.every(x => isNum(x) && x >= 0 && x <= 2)) err(f + '.width', `is required: a list of widths, one MORE than seg, e.g. [0.2, 0.15, 0.09, 0.01], got ${q(c.width)}.`);
      else if (Array.isArray(c.seg) && c.width.length !== c.seg.length + 1) err(f + '.width', `has ${c.width.length} numbers but seg has ${c.seg.length}; width needs exactly ${c.seg.length + 1} (a width at each joint).`);
      if (c.fill === undefined) err(f + '.fill', `is required. Write a palette name or '#rrggbb'.`); else colour(f + '.fill', c.fill);
      if (c.shade !== undefined) { if (typeof c.shade === 'string') colour(f + '.shade', c.shade); else num(f + '.shade', c.shade, 0, 1, 'Shade strength 0..1 (or a colour name).'); }
      if (c.shadeSide !== undefined && c.shadeSide !== 1 && c.shadeSide !== -1) err(f + '.shadeSide', `must be 1 or -1.`);
      if (c.layer !== undefined && !LAYERS.includes(c.layer)) { const n = nearest(c.layer, LAYERS); err(f + '.layer', `'${c.layer}' is not a layer.` + (n ? ` Did you mean '${n}'?` : '') + ` Layers, back to front: ${LAYERS.join(', ')}.`); }
      if (c.tip !== undefined) num(f + '.tip', c.tip, 0, 1);
      if (c.stiff !== undefined) num(f + '.stiff', c.stiff, 0, 1, '0 loose .. 1 rigid.');
      if (c.limit !== undefined) num(f + '.limit', c.limit, 0, 360, 'Maximum swing in degrees (default 120).');
      for (const k of ['gravity', 'drag', 'wind', 'inertia', 'freq']) if (c[k] !== undefined) num(f + '.' + k, c[k], 0, 20);
      if (c.endUpright !== undefined && typeof c.endUpright !== 'boolean') err(f + '.endUpright', `must be true or false.`);
      if (c.end !== undefined) (Array.isArray(c.end) ? c.end : [c.end]).forEach((e, i) => {
        const g = f + '.end' + (Array.isArray(c.end) ? `[${i}]` : '');
        if (isObj(e) && e.d !== undefined) entry(g, e, null); else err(g, `must be a drawing { d: '...', fill: '...' } in the chain tip's frame.`);
      });
    }
  }
  return { errors: E, warnings: W };
}

function loadMessage(abs, e) {
  const st = String(e.stack || '').split('\n'); let line = 0, text = '';
  const m = st[0] && st[0].match(/:(\d+)$/);
  if (m) { line = +m[1]; text = (st[1] || '').trim(); }   // SyntaxError: first stack line is file:line, then the source line
  else { const r = String(e.stack).match(/skin[^\n]*?:(\d+):\d+/) || String(e.stack).match(new RegExp(abs.replace(/[\\\/.]/g, '.') + ':(\\d+)')); if (r) { line = +r[1]; } }
  if (line && !text) text = (fs.readFileSync(abs, 'utf8').split('\n')[line - 1] || '').trim();
  return `${path.relative(process.cwd(), abs)} line ${line || '?'}: ${e.message}` + (text ? `\n  the line reads: ${text.slice(0, 160)}` : '') + `\n  Fix the JavaScript (missing comma, quote or bracket on or just before that line).`;
}

// ---------- people of the second generation (look: 'v2', docs/other-styles/PEOPLE.md): sizes, colours and clothes by name
const HEXC = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
function checkPerson(raw, o) {
  const errors = [], warnings = [], err = (field, msg) => errors.push({ field, msg }), warn = (field, msg) => warnings.push({ field, msg }), B = require('../src/core/body.js'), ex = [];
  const s = resolveSkin(raw, o.dirs, ex); for (const [f, m] of ex) err(f, m);
  const num = (lo, hi) => (f, v) => { if (typeof v !== 'number' || !isFinite(v)) err(f, `must be a number from ${lo} to ${hi}, got ${JSON.stringify(v)}.`); else if (v < lo || v > hi) err(f, `${v} is outside ${lo} to ${hi}. Write ${v < lo ? lo : hi} or a value between.`); };
  const color = (f, v) => { if (typeof v !== 'string' || !HEXC.test(v)) err(f, `must be a colour like '#e9a62c', got ${JSON.stringify(v)}.`); }, bool = (f, v) => { if (typeof v !== 'boolean') err(f, `must be true or false, got ${JSON.stringify(v)}.`); }, any = fns => (f, v) => fns[typeof v] ? fns[typeof v](f, v) : err(f, `got ${JSON.stringify(v)}; write ${Object.keys(fns).join(' or ')}.`);
  const one = list => (f, v) => { if (!list.includes(v)) { const n = nearest(String(v), list); err(f, `'${v}' is not known.${n ? ` Did you mean '${n}'?` : ''} Write one of: ${list.join(', ')}.`); } };
  const obj = (shape, need = []) => (f, v) => { if (!v || typeof v !== 'object' || Array.isArray(v)) return err(f, `must be { ${Object.keys(shape).join(', ')} }, got ${JSON.stringify(v)}.`); const p = f ? f + '.' : ''; for (const k of need) if (v[k] === undefined) err(p + k, 'is required.'); for (const k of Object.keys(v)) { if (v[k] === undefined || v[k] === null) continue; if (!shape[k]) { const n = nearest(k, Object.keys(shape)); err(p + k, `unknown field '${k}'.${n ? ` Did you mean '${n}'?` : ''} Valid fields: ${Object.keys(shape).join(', ')}.`); } else shape[k](p + k, v[k]); } };
  // costume faces (src/modern/6-faces.js): masks, ears, horns, marks and other heads
  const colorOrOn = any({ string: color, boolean: bool }), someObject = (f, v) => { if (!v || typeof v !== 'object' || Array.isArray(v)) err(f, `must be an object, got ${JSON.stringify(v)}.`); };
  // crowns, elephant head and ornaments (src/modern/6-divine.js)
  const onOr = shape => any({ string: color, boolean: bool, object: obj(shape) });
  const DIVINE = { face: { thirdeye: bool, vanara: colorOrOn, heads: (f, v) => { if (v !== 0 && v !== 2) err(f, `must be 0 or 2 (two more faces), got ${JSON.stringify(v)}.`); }, aura: onOr({ color, rays: colorOrOn }) },
    beast: { trunk: any({ boolean: bool, object: obj({ side: one(['near', 'far', 'left', 'right']), len: num(0.5, 1.4) }) }), tusks: onOr({ color, broken: one(['near', 'far']) }) },
    hair: { moon: colorOrOn, stream: colorOrOn, feather: colorOrOn, flowers: colorOrOn }, hat: { tall: num(0.6, 1.6), rays: colorOrOn, feather: colorOrOn },
    wear: { garland: onOr({ color, second: color, leaf: color, length: num(0.5, 2) }), snake: onOr({ color }), waistcloth: onOr({ color, trim: color }), stole: onOr({ color, trim: color }), anklets: onOr({ color }), drape: onOr({ color, pattern: one(['tiger', 'leopard']), trim: color }) } };
  // American characters (src/modern/6-america.js)
  const PATS = ['stripes', 'pinstripes', 'gingham', 'plaid'];
  const AMERICA = { face: { beardLength: num(1, 2.6), beard: one(['full', 'goatee', 'stubble', 'long', 'braided', 'chin', 'point']), kind: one(['skull', 'pumpkin', 'robot', 'sack', 'alien', 'mummy', 'ghost', 'beast', 'none', 'tin']), painted: colorOrOn, straw: colorOrOn, knot: bool, collar: color, lining: color, mist: color, embers: colorOrOn, trim: color, clasp: colorOrOn },
    beast: { type: one(['ape', 'moth']), glow: color, brows: bool }, hat: { ragged: bool, pattern: one(['dots']), knot: one(['front']), fins: any({ boolean: bool, string: one(['wings', 'fins']) }), rim: color },
    top: { pattern: one(['dots', 'check', 'flowers', ...PATS]), chevron: color }, legs: { pattern: one(['check', 'flowers', 'tiger', 'leopard', ...PATS]), pleats: bool },
    machine: { tin: bool, heart: colorOrOn }, wings: { trim: color, gem: color },
    wear: { tailcoat: onOr({ color, trim: color, under: color, buttons: colorOrOn, facings: color, cuffs: colorOrOn, length: num(0.6, 1.5), frock: bool, plaid: bool }), cravat: onOr({ color, gem: color }), jabot: onOr({ color, gem: color }), straw: onOr({ color, rope: color }), pads: any({ boolean: bool, number: num(0.3, 1.6) }), fringe: onOr({ color, length: num(0.5, 1.6) }), chaps: onOr({ color, trim: color, fringe: bool, buttons: color, buckle: color }), tattoo: onOr({ color, type: one(['anchor', 'star']) }),
      hero: onOr({ color, second: color, trim: color, style: one(['panels', 'scales', 'plates']) }), cracks: onOr({ color }), flightarmor: onOr({ color, trim: color, glow: color }), fur: any({ string: color, object: obj({ color, tip: color, full: bool }) }) } };
  const eyeMore = { white: color, slit: num(0.2, 1), glow: colorOrOn };
  const faceMore = { mask: obj({ type: one(['domino', 'ninja', 'cowl', 'bandana', 'half', 'visorband']), color, trim: color }, ['type']), ears: one(['elf', 'long', 'goblin', 'cat', 'wolf', 'fox', 'bunny']), earColor: color, earInner: color, horns: one(['small', 'curved', 'ram', 'oni', 'antennae']), hornColor: color, fangs: bool, tusks: bool, scar: bool, stitches: bool, bags: bool, eyepatch: colorOrOn, paint: obj({ type: one(['stripes', 'bar', 'dots', 'star', 'tilak', 'naam']), color, dot: color }), bindi: colorOrOn, tikka: colorOrOn, nosering: colorOrOn, monocle: colorOrOn, pipe: colorOrOn, halo: colorOrOn, gem: colorOrOn, sunglasses: colorOrOn,
    moustache: (f, v) => { if (typeof v !== 'boolean') one(['curl', 'big'])(f, v); }, beard: one(['full', 'goatee', 'stubble', 'long', 'braided']),
    kind: one(['skull', 'pumpkin', 'robot', 'sack', 'alien', 'mummy', 'ghost', 'beast']), color, screen: color, glow: color, shape: one(['box', 'dome']), antenna: color, stem: color, rope: color,
    beast: obj({ palette: (f, v) => { someObject(f, v); for (const k of Object.keys(v || {})) color(f + '.' + k, v[k]); }, size: num(0.7, 1.4), yaw: num(-20, 50), skull: () => {}, ears: someObject, muzzle: someObject, nose: someObject, eyes: someObject, tint: someObject, patches: () => {}, lines: () => {}, tuft: someObject, cheek: someObject, ruff: () => {}, horns: someObject, whiskers: () => {}, teeth: num(0, 2), freckles: color, lip: someObject, chin: () => {}, lid: num(0, 1), crownWool: color, end: someObject, back: () => {}, ...DIVINE.beast, ...AMERICA.beast }), ...DIVINE.face, ...AMERICA.face };
  const colorOr = shape => any({ string: color, object: obj(shape) }), eyes = obj({ color: one(B.eyes), w: num(0.12, 0.28), h: num(0.14, 0.34), gap: num(18, 32), y: num(-14, 8), ...eyeMore });
  const HATX = { trim: color, stars: any({ string: color, boolean: bool }), shadow: bool, point: num(0, 1), plume: color, badge: bool, gem: color, stripe: color, cobra: bool, plain: bool, on: bool, lens: color };   // costume hats
  // costume clothes (src/modern/7-outfit.js)
  const EMB = ['star', 'bolt', 'heart', 'moon', 'sun', 'flame', 'paw', 'gear', 'cross', 'shield', 'skull', 'diamond', 'ankh'], flag = any({ string: color, boolean: bool });
  const TOPX = { bell: num(0, 2), ragged: bool, emblem: any({ string: one(EMB), object: obj({ type: one(EMB), color, back: any({ string: one(['disc', 'shield']), boolean: bool }), backColor: color, size: num(0.5, 1.6) }, ['type']) }) };
  const colorOrObj = shape => any({ string: color, boolean: bool, object: obj(shape) });
  const WEARX = { armor: any({ boolean: bool, object: obj({ color, trim: color, style: one(['plate', 'lamellar', 'leather', 'scifi', 'gold']), parts: (f, v) => { if (!Array.isArray(v)) return err(f, 'must be a list of parts.'); v.forEach((p, i) => one(['chest', 'shoulders', 'bracers', 'belt', 'tassets', 'greaves'])(f + '[' + i + ']', p)); } }) }),
    suit: any({ boolean: bool, object: obj({ color, trim: color, pack: bool }) }), robe: any({ string: color, object: obj({ color, trim: color, open: bool, length: num(0.4, 1.9), flare: num(0, 3), bell: num(0, 2), lapel: bool, ragged: bool }) }),
    kimono: any({ string: color, object: obj({ color, trim: color, belt: color, cord: color, length: num(0.3, 1.8) }) }), toga: any({ string: color, boolean: bool, object: obj({ color, trim: color }) }),
    drape: colorOrObj({ color }), sari: colorOrObj({ color, trim: color }), dupatta: colorOrObj({ color, trim: color }), bangles: colorOrObj({ color, trim: color }), beads: colorOrObj({ color, neck: bool, arms: bool, wrists: bool }), sash: color, bandolier: color, lanyard: color, ruff: flag, highcollar: flag, highcollarLining: color, furcollar: flag, bones: flag, wraps: color, patches: color, fur: color, medal: bool, stethoscope: bool, badge: one(['star', 'shield']),
    pendant: any({ string: color, boolean: bool, object: obj({ color, shape: one(EMB), chain: color }) }) };
  const SHOEX = { stitch: color, bell: color };
  // gear and other bodies (src/modern/7-gear.js): a type name alone, or an object with colours
  const GEAR = B.specOf.gear, typed = (list, more) => any({ string: one(list), object: obj(Object.assign({ type: one(list), color }, more), ['type']) });
  const thing = any({ string: one(GEAR.hold), object: obj({ type: one(GEAR.hold), color, gem: color, blade: color }, ['type']) });   // what an extra hand holds (src/modern/7-arms.js)
  // things of 7-america.js: open (umbrella), carry (sack), load (tray); a second thing for the other hand; pouch, medals, watch chain
  const held = typed(GEAR.hold, { hand: one(['near', 'far']), gem: color, blade: color, open: bool, raise: bool, carry: one(['shoulder', 'hand']), load: one(['burger', 'milkshake', 'both']) }), USA_GEAR = { hold2: held, pouch: colorOrObj({ color, gem: color, side: one(['near', 'far']) }), medals: any({ boolean: bool, number: num(1, 6), object: obj({ count: num(1, 6), color, colors: (f, v) => { if (!Array.isArray(v) || !v.length) return err(f, "must be a list of ribbon colours like ['#c8324a', '#3a6ab0']."); v.forEach((c, i) => color(f + '[' + i + ']', c)); } }) }), watchchain: colorOrObj({ color }) };
  const armsField = any({ number: one([4, 6, 8, 10]), object: obj({ back: (f, v) => { if (!Array.isArray(v) || v.length < 1 || v.length > 8) return err(f, "must be a list of 1 to 8 extra arms, like ['discus', 'conch']."); v.forEach((q, i) => any({ string: one(GEAR.hold), object: obj({ hold: thing, pose: one(['soft', 'bless', 'give', 'low']), side: one(['near', 'far']) }) })(f + '[' + i + ']', q)); } }, ['back']) });
  const gearFields = { arms: armsField, wings: typed(GEAR.wings, { size: num(0.5, 1.6), ...AMERICA.wings }), tail: typed(GEAR.tail, { tip: color }), back: typed(GEAR.back, { gem: color }), hold: held, ...USA_GEAR, scales: color,
    lower: one(GEAR.lower), lowerColor: color, lowerTrim: color, machine: colorOr({ color, joint: color, trim: color, light: bool, ...AMERICA.machine }) };
  // stick figures (src/modern/7-stick.js): same bones and actions, their own simple face, hair and clothes
  const K = B.stick, tie = any({ string: color, object: obj({ color }) }), stickShape = { name: () => {}, look: one(['v2']), extends: () => {}, motion: () => {}, chains: () => {}, springs: () => {}, skin: color,
    body: obj({ height: num(0.7, 2.2), weight: num(0, 1), head: num(0.7, 1.6), legs: num(0.8, 1.15), arms: num(0.8, 1.2), neck: num(0.6, 1.5), shoulders: num(0.7, 1.4), hands: num(0.8, 1.25), feet: num(0.8, 1.25), muscle: num(0, 1), hunch: num(0, 1) }),
    stick: obj({ body: one(K.body), eyeStyle: one(K.eyes), hands: one(K.hands), ink: color, fill: color, limbs: color, edge: color, shade: color, faceLine: color, eyeColor: color, iris: color, browColor: color, lips: color, handColor: color, glove: color, shoes: color, line: num(0.6, 1.8), outline: num(0.5, 2), eyeSize: num(0.6, 1.3), eyeGap: num(0.7, 1.3), pupil: num(0.5, 1.6), browSize: num(0.5, 1.6), browT: num(0.8, 3), mouth: num(0.5, 1.5), handSize: num(0.7, 1.4), waist: num(0.025, 0.06), brows: bool, nose: bool, ears: bool, grin: bool, dimples: bool }),
    face: obj({ smile: num(-1, 1), brow: obj({ tilt: num(-1.2, 1.2) }), blush: any({ number: num(0, 1), boolean: bool }), blushColor: color, lashes: bool, wrinkles: bool, ears: bool, beard: color, moustache: color, glasses: any({ string: one(K.glasses), object: obj({ type: one(K.glasses), color }, ['type']) }) }),
    hair: obj({ style: one(K.hair), color, tie: color }), hat: any({ string: one(K.hats), object: obj({ type: one(K.hats), color, trim: color, peak: color, pom: color, gem: color, band: color, mark: obj({ type: one(['star', 'dot']), color }) }, ['type']) }),
    shoes: any({ string: one(K.shoes), object: obj({ style: one(K.shoes), color }) }),
    wear: obj({ top: obj({ color, sleeves: num(0, 1.95), length: num(0, 0.6), loose: num(0, 2), stripes: color, buttons: any({ string: color, boolean: bool }), open: bool, under: color, hood: bool, cuff: color, mark: obj({ type: one(['star', 'heart', 'bolt', 'cross', 'dot']), color }) }), legs: obj({ type: one(K.legs), color, length: num(0.2, 1.95), wide: num(0, 2.5), trim: color, dots: color, stripe: color }, ['type']),
      tie: color, belt: tie, scarf: tie, cape: tie, apron: tie, cane: any({ string: color, boolean: bool, object: obj({ color }) }), hold: held, hold2: held }) };
  if (s.stick) {
    obj(stickShape)('', s); if (raw.name !== o.fileBase) err('name', `is '${raw.name}' but the file is ${o.fileBase}.js. Write name: '${o.fileBase}'.`);
    if (s.stick && s.stick.body === 'solid' && s.stick.fill && !s.stick.limbs) warn('stick.fill', 'colours only the head of a solid figure. Add limbs with the same colour for a whole coloured body.');
    return { errors, warnings };
  }
  obj({ name: () => {}, look: one(['v2']), extends: () => {}, motion: () => {}, chains: () => {}, springs: () => {},
    body: obj({ height: num(0.7, 2.2), weight: num(0, 1), head: num(0.7, 1.4), legs: num(0.8, 1.15), arms: num(0.8, 1.2), neck: num(0.6, 1.5), shoulders: num(0.7, 1.4), hips: num(0.7, 1.5), hands: num(0.8, 1.25), feet: num(0.8, 1.25), muscle: num(0, 1), belly: num(0, 1), bust: num(0, 1), hunch: num(0, 1) }),
    skin: color, face: obj({ eyes: any({ string: one(B.eyes), object: eyes }), nose: any({ number: num(0, 32), object: obj({ size: num(0, 32), y: num(-24, -6), color, bridge: bool }) }), brow: obj({ tilt: num(-1.2, 1.2), t: num(3, 16), c: color, w: num(8, 18), y: num(12, 30) }), jaw: num(0.4, 0.8), chin: num(0.85, 1.12), cheek: num(0.8, 1.05), mouth: num(0.6, 1.4), smile: num(-1, 1), lips: color, lashes: bool, blush: num(0, 1), blushColor: color, freckles: bool, cheekLines: bool, wrinkles: bool, glasses: any({ string: color, boolean: bool }), earrings: any({ string: color, boolean: bool }), beard: one(['full', 'goatee', 'stubble']), moustache: bool, beardColor: color, ...faceMore }),
    hair: obj({ style: one(B.hair), color, fringe: one(['full', 'side', 'short', 'none']), cowlick: bool, length: num(1.1, 2.6), tie: color, ...DIVINE.hair }), hat: any({ string: one(B.hats), object: obj({ type: one(B.hats), color, band: color, peak: color, feather: color, bow: bool, ...HATX, ...DIVINE.hat, ...AMERICA.hat }, ['type']) }),
    shoes: any({ string: one(['bare', ...B.shoes]), object: obj({ ...SHOEX, style: one(B.shoes), color, sole: color, toe: color, cuff: color, laceColor: color, high: num(0, 0.24), wide: num(0.9, 1.3) }) }),
    wear: obj({ ...WEARX, ...DIVINE.wear, ...AMERICA.wear, top: obj({ ...TOPX, color, sleeves: num(0, 1.92), length: num(0, 1.8), loose: num(0, 3), flare: num(0, 4), collar: one(['round', 'flat', 'turtle', 'hood', 'none']), trim: color, cuff: any({ string: color, boolean: bool }), buttons: any({ number: num(0, 4), boolean: bool }), buttonColor: color, pockets: bool, open: bool, stripes: any({ string: color, boolean: bool }), hem: color, ...AMERICA.top, number: any({ number: num(0, 99), string: (f, v) => { if (!/^\d{1,2}$/.test(v)) err(f, `must be a number from 0 to 99, got '${v}'.`); } }), lapel: any({ string: color, boolean: bool }), under: color, double: bool }),
      ...gearFields,
      legs: obj({ type: one(['trousers', 'skirt', 'dhoti']), color, length: num(0.2, 1.95), wide: num(0, 3), cuff: any({ string: color, boolean: bool }), trim: color, hem: color, waist: bool, ...AMERICA.legs }), vest: colorOr({ color, buttons: color }), shawl: colorOr({ color }), backpack: colorOr({ color }), sword: any({ string: color, boolean: bool, object: obj({ color }) }), cane: any({ string: color, boolean: bool, object: obj({ color }) }), gloves: colorOr({ color }), tie: color, bowtie: color, necklace: color, bib: colorOr({ color }), belt: colorOr({ color }), braces: colorOr({ color }), scarf: colorOr({ color, length: num(0.6, 2), stripe: color }), apron: colorOr({ color }), cape: colorOr({ color, length: num(0.2, 1.6) }), socks: colorOr({ color, length: num(0.1, 0.9) }), strap: obj({ color, bag: any({ string: color, boolean: bool }) }) }) })('', s);
  if (s.face && s.face.kind === 'beast' && !s.face.beast) err('face.beast', "is required with kind: 'beast'. Write beast: { palette: { coat: '#7a7488' }, muzzle: { len: 1.4 } }.");
  if (raw.name !== o.fileBase) err('name', `is '${raw.name}' but the file is ${o.fileBase}.js. Write name: '${o.fileBase}'.`);
  for (const k of ['body', 'skin', 'hair', 'wear']) if (s[k] === undefined) warn(k, 'is missing, so the plain default is used.');
  if (s.wear && !s.wear.legs) warn('wear.legs', 'is missing: this person wears nothing below the waist unless wear.top.length covers it. Add legs: { color, length }.');
  if (s.wear && (s.wear.machine || s.wear.hero || s.wear.flightarmor || (s.wear.fur && s.wear.fur.full) || (s.wear.lower && s.wear.lower !== 'legs'))) { const n = warnings.findIndex(w => w.field === 'wear.legs'); if (n >= 0) warnings.splice(n, 1); }   // these bodies need no trousers
  if (s.motion && s.motion.age === 'baby') warn('motion.age', "'baby' is not drawn well by this body yet. Use 'child'.");
  if (!errors.length) { const S = B.specOf(s).S; if (!(S.leg > 0.1 && S.sh - S.hip > 0.12 && S.headY - S.R > S.sh - 0.03)) err('body', `these numbers do not fit together (legs ${S.leg.toFixed(2)} m, trunk ${(S.sh - S.hip).toFixed(2)} m). Bring body.head, body.legs and body.neck closer to 1.`); }
  return { errors, warnings };
}
function checkSkinFile(file) {
  const abs = path.resolve(file), base = path.basename(abs, '.js');
  let L;
  try { L = loadSkinFile(abs); } catch (e) { return { errors: [{ field: 'file', msg: loadMessage(abs, e) }], warnings: [] }; }
  if (!L.keys.length) return { errors: [{ field: 'file', msg: `registers no skin. Start from: (function (g) { (g.CharSkins = g.CharSkins || {}).${base} = { name: '${base}', ... }; })(typeof self !== 'undefined' ? self : this);` }], warnings: [] };
  const raw = L.skins[base] || L.skins[L.keys[0]];
  const dirs = [path.dirname(abs), ...SKINS];
  if (raw && (raw.look !== undefined || (raw.extends && (() => { try { return resolveSkin(raw, dirs, []).look; } catch (e) { return 0; } })()))) return checkPerson(raw, { fileBase: base, dirs });
  try { return checkSkin(raw, { fileBase: base, registeredKeys: L.keys, dirs }); }
  catch (e) { return { errors: [{ field: 'file', msg: `cannot evaluate the skin: ${e.message}. The skin file must be plain data (no helpers from other files).` }], warnings: [] }; }
}

module.exports = { checkSkinFile, checkSkin, loadSkinFile, parsePath, resolveSkin };

if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.error('usage: node tools/skincheck.cjs characters/modern/<name>.js'); process.exit(2); }
  if (!fs.existsSync(file)) { console.error(`no such file: ${file}`); process.exit(2); }
  const r = checkSkinFile(file);
  console.log(path.relative(process.cwd(), path.resolve(file)));
  for (const e of r.errors) console.log(`ERROR ${e.field}: ${e.msg}`);
  for (const w of r.warnings) console.log(`WARN ${w.field}: ${w.msg}`);
  console.log(r.errors.length ? `FAIL: ${r.errors.length} error(s), ${r.warnings.length} warning(s). Fix the errors and run skincheck again.` : `OK: 0 errors, ${r.warnings.length} warnings`);
  process.exit(r.errors.length ? 1 : 0);
}
