/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickman', look: 'v2', body: { height: 1.6, head: 1.34, legs: 0.86, neck: 0.8 }, motion: { weight: 0.3, energy: 0.6, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big' }, face: { smile: 0.8 }, hair: { style: 'strands' },
    wear: {} };
});
