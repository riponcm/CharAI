/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickdad', look: 'v2', body: { height: 1.68, head: 1.3, legs: 0.86, neck: 0.8 }, motion: { weight: 0.5, energy: 0.4, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true }, face: { smile: 0.7, moustache: '#4a2f22', glasses: 'round' }, hair: { style: 'side', color: '#4a2f22' },
    wear: { top: { color: '#a8d4ea', sleeves: 0.7, length: 0.08 }, legs: { type: 'trousers', color: '#8a6a4a' }, tie: '#c8343f' }, shoes: { style: 'plain', color: '#4a2f22' } };
});
