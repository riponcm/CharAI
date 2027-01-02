// Joins src/modern/*.js into src/core/body.js (one closure, so its short names stay private).
const { repo } = require('./paths.cjs');
const fs = require('fs'), path = require('path'), dir = repo('src/modern');
const out = ['1-svg.js', '2-kit.js', '3-space.js', '4-gait.js', '5-wear.js', 'hand3.js', 'foot3.js', '6-head.js', '6-wardrobe.js', '6-costume.js', '6-faces.js', '6-sage.js', '6-india.js', '6-joint.js', '6-divine.js', '6-america.js', '6-back.js', '7-outfit.js', '7-gear.js', '7-arms.js', '7-two.js', '7-america.js', '7-stick.js', '7-body.js', '8-beast.js', '9-wild.js', '9-beings.js'];
const src = Object.fromEntries(out.map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n').trimEnd()]));
const order = ['1-svg.js', '2-kit.js', '3-space.js', '4-gait.js', 'hand3.js', 'foot3.js', '5-wear.js', '6-head.js', '6-wardrobe.js', '6-costume.js', '6-faces.js', '6-sage.js', '6-india.js', '6-joint.js', '6-divine.js', '6-america.js', '6-back.js', '7-outfit.js', '7-gear.js', '7-arms.js', '7-two.js', '7-america.js', '7-stick.js', '7-body.js', '8-beast.js', '9-wild.js', '9-beings.js'];
const text = `// Built by tools/human.cjs from src/modern/. Edit those files, not this one.
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(() => require('./rig.js')); else root.CharBody = factory(() => root.CharRig); })(typeof self !== 'undefined' ? self : this, function (CharRigRef) {
'use strict';
${order.map(f => `// ===== ${f} =====\n${src[f]}`).join('\n')}
return { prepare, draw, specOf, quad: drawQuad, wild: drawWild, gait: G2, hair: Object.keys(HAIR), hats: Object.keys(HATS), shoes: Object.keys(SHOES), eyes: Object.keys(EYEC), stick: STICK };
});
`;
fs.writeFileSync(repo('src/core/body.js'), text); console.log('src/core/body.js', (text.length / 1024).toFixed(0) + ' KB');
