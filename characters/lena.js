// Lena: an example to copy. Everything about one person is in this file; the engine draws every pose and every side from it.
//   1. Copy it to <name>.js and change "lena" below to the same name (small letters and numbers).
//   2. node tools/cartoon.cjs check <name>.js        finds mistakes and says what you can write instead
//   3. node tools/cartoon.cjs look <name>.png <name>.js        a picture from every side, in action and with six feelings
// Every word and number is explained in docs/DRAW-A-PERSON.md. 1 is normal for most sizes; leave out what you do not need.
RIG.PEOPLE.lena = {
  name: 'Lena', about: 'about 40, a strong baker with a red bun',
  // H height (a grown-up is about 1000, a child 700), heads = how many heads tall (6.5 grown-up, 4.5 child)
  build: { H: 970, heads: 6.3, neck: .9, neckw: .9, shoulder: 1, hips: 1.1, waist: 1.02, chest: 1.02, bust: .5, limb: 1.06, arms: 1.06, hand: 1, foot: .9 },
  // c is a colour, d, fold or dark the same colour darker and warmer, l the same lighter
  skin: { c: '#F3C5A2', d: '#C98A63' },
  hair: { style: 'bun', c: '#B5432A', l: '#DE7350', high: .3, size: .17 },
  face: { eye: 1.1, lash: 1, lid: -.8, brow: .95, browc: '#8E3320', nose: .95, mouth: .66, lips: .6, lip: '#B8463F', jaw: .98, cheek: 1.12, chinw: .95, blush: .45, iris: ['#2F5A4A', '#5B9478'] },
  top: { kind: 'shirt', c: '#4F86B8', fold: '#33628F', sleeve: .6, collarc: '#F6F1E4', button: '#F6F1E4' },
  bottom: { kind: 'trousers', c: '#5A4A42', dark: '#483A33', fold: '#352A25', fit: 1.4, hemw: .03 },
  shoes: { kind: 'leather', c: '#7B4B32', sole: '#3A2A22' },
  ear: { kind: 'hoop', c: '#F2B233' },
  extras: [{ kind: 'apron', c: '#FBF6EA', fold: '#D2C7B0' }],
  walk: { text: 'Firm, steady steps.', speed: 1.3, style: 'normal' }
};
