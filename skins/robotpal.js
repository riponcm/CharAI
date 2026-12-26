/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A small cream-coloured helper robot with teal joints and a happy screen face.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'robotpal', look: 'v2',
    body: { height: 1.4, weight: 0.45, belly: 0, head: 1.08 },
    motion: { weight: 0.6, energy: 0.7, age: 'child' },
    skin: '#f2e8cf',
    face: { kind: 'robot', color: '#f2e8cf', screen: '#17323a', glow: '#5ff2dc', smile: 1 },
    hair: { style: 'bald' },
    wear: { machine: { color: '#f2e8cf', joint: '#2aa7a0', trim: '#f08a3c' } },
    shoes: { style: 'plated', color: '#2aa7a0', sole: '#1d5f63' },
  };
});
