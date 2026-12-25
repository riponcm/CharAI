# Character library

<!-- characters:count -->
42 characters: 27 people, 10 four-legged animals, 5 other animals.
<!-- /characters:count -->

These are the characters in the new look, the one CharAI draws from v2.0.0. People are small data files in `skins/`; animals are puppets in `extras/puppets/`. All are free to use and change under the Apache License 2.0, and you can still draw your own ([PEOPLE.md](PEOPLE.md), [ANIMALS-V2.md](ANIMALS-V2.md)). The same list, with pictures and two copy buttons per character (the script line, and a ready prompt for your AI agent), is on [`gallery/characters.html`](../gallery/characters.html). The characters from v1 are kept: see [Classic characters and motions](CLASSIC.md).

## How to use one

Write the character's name in the cast line of a film. No copying, no folder: any film in this repository finds it.

```
actor Baker = skin baker at 500
puppet Rex = dog at 300
```

Then check and look: `node tools/check.cjs films/x`, `node tools/sheet.cjs films/x sheet.png`. A film's own `skins/` or `puppets/` folder is looked at first, so a copy there with the same name wins. Animals start in their own first state (`stand`, `perch`, `rest`, `sit`). The states each animal has are in the tables below; their arguments are in [ANIMALS.md](ANIMALS.md), [ANIMALS-OTHER.md](ANIMALS-OTHER.md) and [ANIMALS-MORE.md](ANIMALS-MORE.md). The classic character of the same name is `classic-<name>`: `skin classic-kai`, `puppet Rex = classic-dog at 300`.

## How to customise one

The quickest way is the page: press "Copy prompt to customise" on a card, paste it to your agent, and say what you want changed. The prompt holds the character's whole file and the instructions. To do it yourself, here are six recipes. Each file below was run through the checker and looked at.

### People: three recipes

A person is changed by a new small file that `extends` the character: it takes everything of the original, and you write only what differs. Make it in your film's folder (`films/<film>/skins/<name>.js`; the file name, `name` and key are the same word), then:

```
node tools/skincheck.cjs films/<film>/skins/<name>.js     # must print OK: 0 errors
node tools/cast.cjs films/<film>/skins/<name>.js out.png  # six poses: look at them
```

Inside `body`, `motion`, `face`, `hair` and `wear`, the fields you write replace the original's fields of the same name and the others stay. A garment such as `wear.top` is replaced as a whole, so write all of it. `null` removes one. Every field is listed in [PEOPLE.md](PEOPLE.md).

**1. Recolour.** Kai with auburn hair, a green tunic and a blue scarf.

```js
// skins/ember.js - Kai in other colours: auburn hair, green tunic, blue scarf, darker skin.
(function (g) {
  (g.CharSkins = g.CharSkins || {}).ember = { name: 'ember', extends: 'kai',
    skin: '#a8704a',
    hair: { color: '#8a3a1e' },
    wear: {
      top: { color: '#2f8f5b', sleeves: 1.35, length: 0.6, flare: 1, collar: 'round', trim: '#f4d35e' },
      scarf: { color: '#2a6fb5', length: 1.7 } } };
})(typeof self !== 'undefined' ? self : this);
```

**2. Change age and size: `body` and `motion`.** Kai grown up.

```js
// skins/bigkai.js - Kai grown up: taller, broader, moving like an adult.
(function (g) {
  (g.CharSkins = g.CharSkins || {}).bigkai = { name: 'bigkai', extends: 'kai',
    body:   { height: 1.82, weight: 0.25, head: 0.96, shoulders: 1.1 },
    motion: { weight: 0.45, energy: 0.6, age: 'adult' },
    face:   { eyes: { color: 'brown', w: 0.2, h: 0.245 }, jaw: 0.62, chin: 1.02, freckles: false, beard: 'stubble' } };
})(typeof self !== 'undefined' ? self : this);
```

**3. Change hair and clothes.** Nora with a black bob, a beanie, a long coat and a scarf, without the belt.

```js
// skins/mina.js - Nora with a black bob, a beanie and a long plum coat instead of the ponytail and T-shirt.
(function (g) {
  (g.CharSkins = g.CharSkins || {}).mina = { name: 'mina', extends: 'nora',
    hair: { style: 'bob', color: '#2a1d22' },
    hat:  { type: 'beanie', color: '#e0b84a' },
    wear: {
      top: { color: '#7a3b5e', sleeves: 1.8, length: 1.05, flare: 0.8, collar: 'flat', trim: '#e0b84a', buttons: 3 },
      belt: null,
      scarf: '#e0b84a' } };
})(typeof self !== 'undefined' ? self : this);
```

### Animals: three recipes

A puppet cannot `extends` another. Copy the file to your film's folder (`films/<film>/puppets/<name>.js`), give it a new name (the `name:` field and the key after `CharPuppets`), and change only what you need. Each file below is complete, so you can paste it as it stands. Use it with `puppet Rusty = ginger at 300`, then:

```
node tools/check.cjs films/<film>                    # must print OK: 0 errors
node tools/sheet.cjs films/<film> sheet.png --n=6    # look at the frames
```

**1. Colours: `v2.palette`.** The cat as a ginger. The shade colours (`tint`, `lineC`) and the eyes change with it.

```js
// puppets/ginger.js - the cat as a ginger: only colours changed (palette, tint, line colour, eyes).
//   puppet Rusty = ginger at 300
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).ginger = Q.make({
    name: 'ginger', seed: 8, voice: 'meow',
    body: { length: 66, chest: 30, leg: 36, head: 32, neck: 17, tail: 72, ear: 'prick', tuck: 0.35, thick: 1.12, paw: 1,
      tailWidth: [0.34, 0.24], tailCarry: 44, tailCurve: 6, neckAngle: 46, headAngle: -2, gallop: false, trotAt: 5.2, ramp: 0.4, hunter: true },
    look: 'v2',
    v2: {
      palette: { coat: '#e59a45', cream: '#fff3e6', mark: '#b4621f', inner: '#f0a3a6', claw: '#ffffff' },
      tint: { shade: '#a5522a', shade2: '#bd6a30', rim: '#ffd9a0' }, lineC: 'rgba(90,40,10,.8)', R: 0.345, paw: 0.080, line: 0.78, neck1: 0.55,
      socks: { front: 0.24, hind: 0.20 }, bib: { w: 0.66 }, under: { w: 0.16 },
      tail: { r: [0.13, 0.125, 0.12, 0.12, 0.125, 0.11], tip: '#fff3e6' }, collar: { color: '#f2b632', at: 0.60, bell: 0.20, w: 0.12 },
      head: {
        yaw: 32, seat: [0.20, 0.20], skull: [[0, 0, 0, 0.96], [0.12, -0.30, -0.36, 0.62], [0.12, -0.30, 0.36, 0.62]],
        ears: { type: 'prick', lon: 58, lat: 56, len: 0.82, w: 0.42, dir: [-0.10, 0.92, 0.36], out: 0.80, fur: '#fff3e6' },
        cheek: { n: 2, r: 1.0, spike: 0.24, from: -6, to: -52 },
        muzzle: { len: 1.08, w0: 0.36, w1: 0.24, u0: -0.34, u1: -0.36, wide: 0.11, color: '#fff3e6', gape: 44 },
        nose: { w: 0.12, h: 0.12, color: '#ef8f94', rim: '#ffd9d4' }, whiskers: 1, teeth: 0, lip: { w: 3.2 },
        eyes: { lon: 31, lat: 0, w: 25, h: 29, c: ['#2c4a12', '#6f9e2c', '#e3f08a'], iris: 1.22, pupil: 0.60, slit: 0.72 },
        patches: [{ color: 'cream', pts: [[0, 40], [-10, 8], [-26, -24], [-60, -40], [-80, -84], [80, -84], [60, -40], [26, -24], [10, 8]] }],
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

**2. Body numbers.** The dog on a long, low body with two long ears and bigger paws.

```js
// puppets/basset.js - the dog on a long, low body with two long ears: body numbers, ears and paw size.
//   puppet Bo = basset at 300
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  const dog = Q.make({
    name: 'basset', seed: 3, voice: 'bark', pant: true,
    body: { length: 122, chest: 48, leg: 28, head: 44, neck: 32, tail: 56, ear: 'drop', tuck: 0.5, thick: 1.12, paw: 1,
      tailWidth: [0.26, 0.1], tailCarry: 34, tailCurve: 10, neckAngle: 42, headAngle: -10, gallop: true, trotAt: 4.6, gallopAt: 11, sitChord: 0.93 },
    look: 'v2',
    v2: {
      palette: { coat: '#d99a5b', cream: '#f8e8cf', dark: '#7a4639', mark: '#7a4639', inner: '#c98a7a' },
      tint: { shade: '#96594e' }, R: 0.27, paw: 0.095,
      socks: { front: 0.30, hind: 0.26 }, under: { w: 0.30 }, bib: { w: 0.62 },
      tail: { r: [0.13, 0.13, 0.13, 0.12, 0.10, 0.05], fluff: 0.20, tip: '#f8e8cf' },
      scarf: { color: '#d8433f', at: 0.52 },
      head: {
        yaw: 34, seat: [0.16, 0.30], skull: [[0, 0, 0, 0.96], [0.12, -0.34, -0.34, 0.60], [0.12, -0.34, 0.34, 0.60]],
        ears: { near: { type: 'flop', lon: 80, lat: 50, len: 1.35, w: 0.42, dir: [-0.12, -0.92, 0.34], face: [0.55, 0.15, 0.85], color: '#7a4639' },
          far: { type: 'flop', lon: 80, lat: 50, len: 1.25, w: 0.40, dir: [-0.12, -0.92, 0.34], face: [0.55, 0.15, 0.85], color: '#7a4639' } },
        muzzle: { len: 1.42, w0: 0.50, w1: 0.33, u0: -0.30, u1: -0.30, wide: 0.12, color: '#fff4e2', gape: 44 },
        nose: { w: 0.22, h: 0.20 }, freckles: '#a87868',
        eyes: { lon: 28, lat: 6, w: 21, h: 25, c: ['#1c1118', '#4a2418', '#a8602c'], iris: 1.25, pupil: 0.62, brow: { fur: '#f3cf97', up: 25 } },
        patches: [{ color: 'cream', pts: [[-9, 88], [9, 88], [12, 34], [24, 6], [60, -16], [80, -80], [-80, -80], [-62, -16], [-24, 6], [-11, 34]] }, { color: 'dark', pts: [[-12, 32], [-34, 40], [-60, 20], [-58, -14], [-30, -20], [-12, 0]] }],
        cheek: { n: 3, r: 1.0, spike: 0.2, from: 6, to: -66, color: 'cream' }, tuft: { n: 3, len: 0.24 },
      },
    },
  });
  (g.CharPuppets = g.CharPuppets || {}).basset = dog;
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

**3. Markings: `v2.pattern`.** The dog with a white coat, black ears and spots. `rows` places the spots as `[degrees down from the back, count]`.

```js
// puppets/dalmatian.js - the dog with a white coat, black ears and spots: palette plus a v2.pattern.
//   puppet Dot = dalmatian at 300
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  const dog = Q.make({
    name: 'dalmatian', seed: 3, voice: 'bark', pant: true,
    body: { length: 88, chest: 46, leg: 56, head: 42, neck: 40, tail: 50, ear: 'drop', tuck: 0.5, thick: 1.12, paw: 1,
      tailWidth: [0.26, 0.1], tailCarry: 34, tailCurve: 10, neckAngle: 56, headAngle: -4, gallop: true, trotAt: 4.6, gallopAt: 11, sitChord: 0.93 },
    look: 'v2',
    v2: {
      palette: { coat: '#f6f1e9', cream: '#fffdf8', dark: '#332b33', mark: '#332b33', inner: '#d9a09a' },
      tint: { shade: '#b9b0b8', shade2: '#d5ced4', rim: '#ffffff' }, shadeOver: '#c9c0cc', shadeOver2: '#ddd6de', R: 0.27, paw: 0.074,
      socks: { front: 0.30, hind: 0.26 }, under: { w: 0.30 }, bib: { w: 0.62 },
      tail: { r: [0.13, 0.13, 0.13, 0.12, 0.10, 0.05], fluff: 0.20, tip: '#332b33' },
      pattern: { type: 'spots', size: 0.085, rows: [[20, 6], [46, 7], [74, 5]] },
      scarf: { color: '#d8433f', at: 0.52 },
      head: {
        yaw: 34, seat: [0.16, 0.30], skull: [[0, 0, 0, 0.96], [0.12, -0.34, -0.34, 0.60], [0.12, -0.34, 0.34, 0.60]],
        ears: { near: { type: 'flop', lon: 80, lat: 50, len: 0.98, w: 0.36, dir: [-0.12, -0.92, 0.34], face: [0.55, 0.15, 0.85], color: '#332b33' },
          far: { type: 'prick', lon: 52, lat: 52, len: 0.74, w: 0.36, dir: [-0.05, 0.86, 0.40], color: '#332b33', fold: 0.58, shut: 1 } },
        muzzle: { len: 1.42, w0: 0.50, w1: 0.33, u0: -0.30, u1: -0.30, wide: 0.12, color: '#fffaf2', gape: 44 },
        nose: { w: 0.22, h: 0.20 }, freckles: '#8a7a80',
        eyes: { lon: 28, lat: 6, w: 21, h: 25, c: ['#1c1118', '#4a2418', '#a8602c'], iris: 1.25, pupil: 0.62, brow: { fur: '#8a8290', up: 25 } },
        patches: [{ color: 'cream', pts: [[-9, 88], [9, 88], [12, 34], [24, 6], [60, -16], [80, -80], [-80, -80], [-62, -16], [-24, 6], [-11, 34]] }, { color: 'dark', pts: [[-12, 32], [-34, 40], [-60, 20], [-58, -14], [-30, -20], [-12, 0]] }],
        cheek: { n: 3, r: 1.0, spike: 0.2, from: 6, to: -66, color: 'cream' }, tuft: { n: 3, len: 0.24 },
      },
    },
  });
  (g.CharPuppets = g.CharPuppets || {}).dalmatian = dog;
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

## People

<!-- characters:people -->
| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../skins/kai.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/kai.png" width="260" alt="kai"></a> | <a id="kai"></a>**kai** | A boy of about ten with a dark cowlick and freckles: blue tunic, long red scarf, tan trousers, boots and a wooden toy sword on his back. | [`skins/kai.js`](../skins/kai.js) | 1.2 |
| <a href="../skins/tess.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/tess.png" width="260" alt="tess"></a> | <a id="tess"></a>**tess** | A girl of about seven with chestnut pigtails: yellow tunic, red scarf, dark trousers and red trainers. | [`skins/tess.js`](../skins/tess.js) | 1.1 |
| <a href="../skins/ren.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/ren.png" width="260" alt="ren"></a> | <a id="ren"></a>**ren** | A small girl of about six with a high black bunch: blue dungarees, cream shirt, yellow scarf and trainers. | [`skins/ren.js`](../skins/ren.js) | 1.2 |
| <a href="../skins/mia.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/mia.png" width="260" alt="mia"></a> | <a id="mia"></a>**mia** | A small girl with a navy bob and a tuft: oversized mustard coat with buttons, blue trousers and red boots. | [`skins/mia.js`](../skins/mia.js) | 0.9 |
| <a href="../skins/finn.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/finn.png" width="260" alt="finn"></a> | <a id="finn"></a>**finn** | A thin boy with untidy auburn hair and freckles: green striped shirt, brown shorts, red socks and a red satchel. | [`skins/finn.js`](../skins/finn.js) | 1.1 |
| <a href="../skins/pia.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/pia.png" width="260" alt="pia"></a> | <a id="pia"></a>**pia** | A sturdy, lively girl with a ponytail and an orange headband: green and white striped shirt, dark shorts, white socks and orange trainers. | [`skins/pia.js`](../skins/pia.js) | 1.1 |
| <a href="../skins/tot.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/tot.png" width="260" alt="tot"></a> | <a id="tot"></a>**tot** | A toddler (80 cm) with one blond curl: yellow romper with a blue collar and bare feet. | [`skins/tot.js`](../skins/tot.js) | 1.0 |
| <a href="../skins/toddler.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/toddler.png" width="260" alt="toddler"></a> | <a id="toddler"></a>**toddler** | A child of about three with fair hair and a cowlick: ochre jumper, teal trousers and small red boots. | [`skins/toddler.js`](../skins/toddler.js) | 1.1 |
| <a href="../skins/teen.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/teen.png" width="260" alt="teen"></a> | <a id="teen"></a>**teen** | A lanky teenage boy with a dark quiff: loose green hoodie with a number 7, dark trousers and big orange trainers. | [`skins/teen.js`](../skins/teen.js) | 1.2 |
| <a href="../skins/skye.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/skye.png" width="260" alt="skye"></a> | <a id="skye"></a>**skye** | A slim young woman with a teal bob: purple headphones and backpack, grey hoodie, black jeans and white trainers. | [`skins/skye.js`](../skins/skye.js) | 1.2 |
| <a href="../skins/nora.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/nora.png" width="260" alt="nora"></a> | <a id="nora"></a>**nora** | A practical woman with a brown ponytail: red T-shirt, blue jeans, a broad belt and brown boots. | [`skins/nora.js`](../skins/nora.js) | 1.1 |
| <a href="../skins/zuri.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/zuri.png" width="260" alt="zuri"></a> | <a id="zuri"></a>**zuri** | A tall, slim woman with a round afro and a yellow headband: teal dungarees, cream T-shirt, shoulder bag and orange trainers. | [`skins/zuri.js`](../skins/zuri.js) | 1.0 |
| <a href="../skins/vera.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/vera.png" width="260" alt="vera"></a> | <a id="vera"></a>**vera** | A tall, graceful woman with long locs: emerald gown with a gold hem, gold belt and necklace. | [`skins/vera.js`](../skins/vera.js) | 1.2 |
| <a href="../skins/tallwoman.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/tallwoman.png" width="260" alt="tallwoman"></a> | <a id="tallwoman"></a>**tallwoman** | A very tall, slim woman with long auburn waves: wide purple dress with turquoise trim, belt and necklace. | [`skins/tallwoman.js`](../skins/tallwoman.js) | 1.2 |
| <a href="../skins/rosa.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/rosa.png" width="260" alt="rosa"></a> | <a id="rosa"></a>**rosa** | A large, warm woman with a dark bun: long wine-red dress, short gold cape, gold belt and earrings. | [`skins/rosa.js`](../skins/rosa.js) | 1.1 |
| <a href="../skins/duchess.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/duchess.png" width="260" alt="duchess"></a> | <a id="duchess"></a>**duchess** | A tall, haughty older lady with swept-up grey hair: plum gown, wide lilac hat with a feather, gloves and pearls. | [`skins/duchess.js`](../skins/duchess.js) | 1.3 |
| <a href="../skins/athlete.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/athlete.png" width="260" alt="athlete"></a> | <a id="athlete"></a>**athlete** | A muscular sprinter with dark skin: red vest, navy shorts, yellow headband and trainers. | [`skins/athlete.js`](../skins/athlete.js) | 1.2 |
| <a href="../skins/titan.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/titan.png" width="260" alt="titan"></a> | <a id="titan"></a>**titan** | A very tall, broad man with a fair flat-top: red number 7 vest, black shorts, white headband and long white socks. | [`skins/titan.js`](../skins/titan.js) | 1.3 |
| <a href="../skins/baker.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/baker.png" width="260" alt="baker"></a> | <a id="baker"></a>**baker** | A heavy baker with a dark moustache: tall white hat, white jacket, tan apron, red neckerchief and checked trousers. | [`skins/baker.js`](../skins/baker.js) | 1.2 |
| <a href="../skins/bigman.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/bigman.png" width="260" alt="bigman"></a> | <a id="bigman"></a>**bigman** | A very large, shy man with brown curls: long blue smock with mustard braces and big boots. | [`skins/bigman.js`](../skins/bigman.js) | 1.2 |
| <a href="../skins/bram.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/bram.png" width="260" alt="bram"></a> | <a id="bram"></a>**bram** | A broad barefoot man with a red beard: orange beanie, striped sailor shirt, red braces and rolled-up trousers. | [`skins/bram.js`](../skins/bram.js) | 0.9 |
| <a href="../skins/captain.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/captain.png" width="260" alt="captain"></a> | <a id="captain"></a>**captain** | An old sea captain with a white beard: navy coat with brass buttons, peaked cap and a walking stick. | [`skins/captain.js`](../skins/captain.js) | 1.2 |
| <a href="../skins/gramps.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/gramps.png" width="260" alt="gramps"></a> | <a id="gramps"></a>**gramps** | A stooped, cheerful old man, bald on top, with round glasses: brown jacket, yellow bow tie and red slippers. | [`skins/gramps.js`](../skins/gramps.js) | 1.2 |
| <a href="../skins/gran.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/gran.png" width="260" alt="gran"></a> | <a id="gran"></a>**gran** | A small, stooped old woman with round glasses: dark beret, lilac dress, plum shawl and a walking stick. | [`skins/gran.js`](../skins/gran.js) | 1.3 |
| <a href="../skins/oldman.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/oldman.png" width="260" alt="oldman"></a> | <a id="oldman"></a>**oldman** | A thin, very stooped old man with long white hair and a pointed beard: long olive coat, orange sash and scarf, and a walking stick. | [`skins/oldman.js`](../skins/oldman.js) | 1.3 |
| <a href="../skins/otto.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/otto.png" width="260" alt="otto"></a> | <a id="otto"></a>**otto** | A tall, very stooped old man, bald on top, with a white moustache and glasses: cream shirt, brown apron and navy trousers. | [`skins/otto.js`](../skins/otto.js) | 1.1 |
| <a href="../skins/mannequin.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/mannequin.png" width="260" alt="mannequin"></a> | <a id="mannequin"></a>**mannequin** | The plain base person: bald, grey-blue skin, a plain grey-blue top and trousers. A good one to copy from. | [`skins/mannequin.js`](../skins/mannequin.js) | 1.0 |
<!-- /characters:people -->

## Four-legged animals

<!-- characters:four -->
| Picture | Name | What it is | File | KB | States |
| --- | --- | --- | --- | ---: | --- |
| <a href="../extras/puppets/dog.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/dog.png" width="260" alt="dog"></a> | <a id="dog"></a>**dog** | A small terrier with one flop ear and one folded ear, a tan coat, cream chest and a red spotted neckerchief. | [`extras/puppets/dog.js`](../extras/puppets/dog.js) | 2.3 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle bark shake startle wag stretch |
| <a href="../extras/puppets/cat.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/cat.png" width="260" alt="cat"></a> | <a id="cat"></a>**cat** | A sleek midnight-blue cat with a white bib and socks, mint eyes and a bell on a yellow collar. | [`extras/puppets/cat.js`](../extras/puppets/cat.js) | 2.0 | stand walk trot back chase flee stalk crouch pounce sit lie getup sniff look nuzzle meow shake startle wag stretch |
| <a href="../extras/puppets/tiger.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/tiger.png" width="260" alt="tiger"></a> | <a id="tiger"></a>**tiger** | An orange tiger with dark stripes, cream cheek ruffs, gold eyes and heavy clawed paws. | [`extras/puppets/tiger.js`](../extras/puppets/tiger.js) | 2.7 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle roar shake startle wag stretch |
| <a href="../extras/puppets/lion.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/lion.png" width="260" alt="lion"></a> | <a id="lion"></a>**lion** | A lion with a large two-tone mane, amber eyes and a tufted tail. | [`extras/puppets/lion.js`](../extras/puppets/lion.js) | 2.3 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle roar shake startle wag stretch |
| <a href="../extras/puppets/deer.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/deer.png" width="260" alt="deer"></a> | <a id="deer"></a>**deer** | A slender russet stag with pale spots, a white throat and branching antlers. | [`extras/puppets/deer.js`](../extras/puppets/deer.js) | 2.0 | stand walk trot gallop bound stot back chase flee lie getup sniff look nuzzle shake startle graze wag |
| <a href="../extras/puppets/zebra.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/zebra.png" width="260" alt="zebra"></a> | <a id="zebra"></a>**zebra** | A sturdy zebra with bold wrapped stripes, an upright brush mane and a dark muzzle. | [`extras/puppets/zebra.js`](../extras/puppets/zebra.js) | 2.5 | stand walk trot gallop back chase flee lie getup sniff look nuzzle shake startle graze wag |
| <a href="../extras/puppets/camel.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/camel.png" width="260" alt="camel"></a> | <a id="camel"></a>**camel** | A sandy one-humped camel with a shaggy crown, sleepy lashes and a woven blanket with tassels. | [`extras/puppets/camel.js`](../extras/puppets/camel.js) | 2.0 | stand walk trot back chase flee lie getup sniff look nuzzle shake startle graze |
| <a href="../extras/puppets/elephant.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/elephant.png" width="260" alt="elephant"></a> | <a id="elephant"></a>**elephant** | A dusk-blue elephant with big rose-lined ears, ivory tusks and a long trunk. | [`extras/puppets/elephant.js`](../extras/puppets/elephant.js) | 0.8 | stand walk charge back look reach curl lift trumpet flap swing threat |
| <a href="../extras/puppets/bear.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/bear.png" width="260" alt="bear"></a> | <a id="bear"></a>**bear** | A big chestnut bear with a cream crescent on its chest and long pale claws. | [`extras/puppets/bear.js`](../extras/puppets/bear.js) | 1.7 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle roar shake startle wag stretch |
| <a href="../extras/puppets/lamb.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/lamb.png" width="260" alt="lamb"></a> | <a id="lamb"></a>**lamb** | A woolly lamb with a dark face and legs, soft side ears and a bell on a red collar. | [`extras/puppets/lamb.js`](../extras/puppets/lamb.js) | 2.0 | stand walk trot bound stot back chase flee lie getup sniff look nuzzle shake startle graze wag |
<!-- /characters:four -->

## Other animals

<!-- characters:other -->
| Picture | Name | What it is | File | KB | States |
| --- | --- | --- | --- | ---: | --- |
| <a href="../extras/puppets/bird.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/bird.png" width="260" alt="bird"></a> | <a id="bird"></a>**bird** | A round songbird with a bright blue back, a coral breast and a small crest. | [`extras/puppets/bird.js`](../extras/puppets/bird.js) | 6.5 | perch hop flap fly peck sing flutter |
| <a href="../extras/puppets/snake.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/snake.png" width="260" alt="snake"></a> | <a id="snake"></a>**snake** | A honey-yellow snake with plum saddles, a cream belly and a forked tongue. | [`extras/puppets/snake.js`](../extras/puppets/snake.js) | 1.4 | rest slither coil rear flick strike look |
| <a href="../extras/puppets/frog.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/frog.png" width="260" alt="frog"></a> | <a id="frog"></a>**frog** | A leaf-green frog with gold eyes, dark spots and round toe pads. | [`extras/puppets/frog.js`](../extras/puppets/frog.js) | 0.7 | sit hop leap crawl croak tongue look |
| <a href="../extras/puppets/monkey.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/monkey.png" width="260" alt="monkey"></a> | <a id="monkey"></a>**monkey** | A chestnut monkey with a heart-shaped face, grasping hands and feet and a long curled tail. | [`extras/puppets/monkey.js`](../extras/puppets/monkey.js) | 1.6 | rest walk run sit stand scratch pickup hoot leap swing |
| <a href="../extras/puppets/eagle.js"><img src="https://riponcm.github.io/CharAI/docs/img/characters/eagle.png" width="260" alt="eagle"></a> | <a id="eagle"></a>**eagle** | An eagle with chocolate wings barred in gold, a cream head and tail and a hooked yellow beak. | [`extras/puppets/eagle.js`](../extras/puppets/eagle.js) | 1.0 | perch takeoff fly glide land flap |
<!-- /characters:other -->

## Where the files are

The shared files are `skins/<name>.js` and `extras/puppets/<name>.js`; the classic ones are `classic-<name>.js` in the same folders. Some example films keep their own copy of a character in their folder, so they build on their own; the shared file is the one to use and to copy from. After adding a character, regenerate the two pages and these tables with `node tools/characters.cjs`.
