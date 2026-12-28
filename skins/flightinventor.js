/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Flying-armour inventor, our own: a Black woman engineer in teal and copper powered armour, warm chest light, open visor, copper wrench.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'flightinventor', look: 'v2',
    body: { height: 1.76, weight: 0.18, bust: 0.3, muscle: 0.3 },
    motion: { weight: 0.6, energy: 0.7, age: 'adult' },
    skin: '#8a5434',
    face: { eyes: { color: 'amber', w: 0.225, h: 0.27 }, nose: 14, jaw: 0.52, smile: 0.8, lashes: true, lips: '#a8483f', brow: { t: 8, c: '#2a1a1c' } },
    hair: { style: 'curly', color: '#2a1a1c' },
    hat: { type: 'powered', color: '#1f8088', trim: '#d2854c', lens: '#16505a' },
    wear: {
      flightarmor: { color: '#1f8088', trim: '#d2854c', glow: '#ffd27a' },
      gloves: '#d2854c',
      hold: { type: 'wrench', color: '#d2854c' },
    },
    shoes: { style: 'boot', color: '#1f8088', sole: '#8a4a2a' },
  };
});
