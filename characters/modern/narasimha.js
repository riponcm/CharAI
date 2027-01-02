/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Narasimha, the lion-headed protector: golden mane, bare chest, orange dhoti, discus and conch in the upper hands.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'narasimha', look: 'v2',
    body: { height: 1.9, weight: 0.3, belly: 0, muscle: 0.95, shoulders: 1.18, hands: 1.08 },
    motion: { weight: 0.8, energy: 0.55, age: 'adult' },
    skin: '#e3a852',
    face: {
      eyes: { color: 'amber' }, smile: 0.2, earrings: '#f0b42a',
      beast: {
        size: 1.14,
        palette: { coat: '#e3a852', cream: '#fff0d0', mark: '#5b2a22', inner: '#f3c6a0' },
        skull: [[0, 0, 0, 0.98], [0.12, -0.32, -0.32, 0.62], [0.12, -0.32, 0.32, 0.62]],
        ears: { type: 'round', lon: 66, lat: 44, len: 0.46, w: 0.30, dir: [-0.12, 0.80, 0.56], fur: '#fff2de' },
        ruff: [{ f: -0.30, r: 1.74, u: -0.04, n: 15, spike: 0.24, long: 0.14, seed: 1, color: '#9c4520' }, { f: -0.06, r: 1.34, u: 0.0, n: 13, spike: 0.24, long: 0.16, seed: 3, color: '#cd7428' }],
        muzzle: { len: 1.2, w0: 0.50, w1: 0.37, u0: -0.30, u1: -0.36, wide: 0.13, color: '#fff3dc', gape: 30, bridge: '#e3a852', chin: 1 },
        nose: { w: 0.22, h: 0.18, color: '#8a4438', rim: '#e8a48c' },
        eyes: { lon: 31, lat: 8, w: 20, h: 21, c: ['#7a3a14', '#d98a28', '#ffe07a'], iris: 1.05, pupil: 0.46, mark: '#5b2a22', liner: 'mark', brow: { up: 21, tilt: 0.3, w: 9, color: '#7c3520' } },
        patches: [{ color: 'cream', pts: [[-40, -24], [-64, -16], [-100, -30], [-100, -80], [100, -80], [100, -30], [64, -16], [40, -24], [18, -40], [-18, -40]] }],
      },
    },
    hair: { style: 'bald' },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#d8243c', tall: 0.7 },
    wear: {
      arms: { back: ['discus', 'conch'] },
      legs: { type: 'dhoti', color: '#ec6a1e', length: 1.78, wide: 0.9 },
      waistcloth: { color: '#a8202c', trim: '#ffd23c' },
      necklace: '#f0b42a',
      garland: { color: '#fff3dc', second: '#e8487a', length: 1.0 },
      bangles: { color: '#f0b42a', trim: '#a8202c' },
      anklets: { color: '#f0b42a' },
    },
    shoes: 'bare',
  };
});
