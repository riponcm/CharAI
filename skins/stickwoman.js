/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickwoman', look: 'v2', body: { height: 1.56, head: 1.34, legs: 0.86, neck: 0.8 }, motion: { weight: 0.25, energy: 0.6, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big', eyeSize: 0.94, lips: '#d8405a' }, face: { smile: 0.8, lashes: true, blush: 1 }, hair: { style: 'long', color: '#5a3020' },
    wear: { top: { color: '#f2a03a', sleeves: 0.35 }, legs: { type: 'skirt', color: '#f2a03a', length: 0.9, wide: 1 } } };
});
