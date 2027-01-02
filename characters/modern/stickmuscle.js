/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickmuscle', look: 'v2', body: { height: 1.9, head: 0.98, legs: 0.86, neck: 0.8, muscle: 1 }, motion: { weight: 0.8, energy: 0.5, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big' }, face: { smile: 0.1, brow: { tilt: -0.8 } }, hair: { style: 'mohawk', color: '#d8433a' },
    wear: { legs: { type: 'shorts', color: '#3a63c8' } } };
});
