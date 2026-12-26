/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A friendly werewolf with a grey-brown wolf head, a torn check shirt, torn jeans and a tail.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'werewolf', look: 'v2',
    body: { height: 1.90, weight: 0.3, shoulders: 1.18, muscle: 0.7, hunch: 0.3, hands: 1.15, feet: 1.15 },
    motion: { weight: 0.75, energy: 0.6, age: 'adult' },
    skin: '#8d7766',
    hair: { style: 'bald' },
    face: { beast: {
      size: 1, yaw: 34,
      palette: { coat: '#8d7766', cream: '#e8dccb', inner: '#d99c94', mark: '#3a2c2a' },
      ears: { type: 'prick', lon: 56, lat: 50, len: 0.95, w: 0.42, tip: 0.3 },
      muzzle: { len: 1.55, w0: 0.5, w1: 0.26, color: '#e8dccb' },
      nose: { w: 0.19, h: 0.15 },
      eyes: { lon: 30, lat: 9, w: 19, h: 20, c: ['#4a2a08', '#d08a14', '#ffe25a'] },
      cheek: { n: 3, from: 6, to: -60, color: 'coat' }, teeth: 1,
    } },
    wear: {
      top: { color: '#c23f36', sleeves: 1.35, length: 0.35, pattern: 'check', trim: '#4a1f28', ragged: true, collar: 'flat' },
      legs: { color: '#44679c', length: 1.5, wide: 0.3, cuff: false },
      fur: '#8d7766', belt: '#4a3020',
      tail: { type: 'wolf', color: '#8d7766', tip: '#e8dccb' },
    },
    shoes: 'bare',
  };
});
