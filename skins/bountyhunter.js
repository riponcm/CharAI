/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A space bounty hunter in rust and slate armour with a round visor helmet, a jetpack and a long scarf.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'bountyhunter', look: 'v2',
    body: { height: 1.84, weight: 0.2, shoulders: 1.12, muscle: 0.5 },
    motion: { weight: 0.75, energy: 0.45, age: 'adult' },
    skin: '#b5795a',
    face: { eyes: { color: 'amber', w: 0.2, h: 0.235 }, nose: 16, jaw: 0.66, smile: 0.15, brow: { t: 11, c: '#2a1c18' }, beard: 'stubble', beardColor: '#3a2a24' },
    hair: { style: 'buzz', color: '#2a1c18' },
    hat: { type: 'jet', color: '#b4532e', trim: '#e9c27a', lens: '#59d8d0', band: '#4d5a70' },
    wear: {
      top: { color: '#46526a', sleeves: 1.8, length: 0.2, collar: 'turtle' },
      legs: { color: '#3a4358', length: 1.85, wide: 0.3 },
      armor: { color: '#b4532e', trim: '#e9c27a', style: 'scifi' },
      back: { type: 'jetpack', color: '#7c889c', gem: '#f08a3c' },
      scarf: { color: '#e8b23c', length: 1.3 },
      gloves: '#2c3242',
    },
    shoes: { style: 'plated', color: '#8e3f26', sole: '#2c3242' },
  };
});
