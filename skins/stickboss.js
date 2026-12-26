/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickboss', look: 'v2', body: { height: 1.68, head: 1.3, legs: 0.86, neck: 0.8 }, motion: { weight: 0.6, energy: 0.4, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big' }, face: { smile: -0.1, brow: { tilt: -0.5 } }, hair: { style: 'side', color: '#2a2430' },
    wear: { top: { color: '#3a4260', sleeves: 1.85, open: true, under: '#ffffff', length: 0.14 }, legs: { type: 'trousers', color: '#2f3650' }, tie: '#d8433a' }, shoes: { style: 'plain', color: '#5a3a28' } };
});
