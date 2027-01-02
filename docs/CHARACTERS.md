# Character library

<!-- characters:count -->
235 characters: 204 people, 10 four-legged animals, 5 other animals, 16 creatures.
<!-- /characters:count -->

These are the characters in the new look, the one CharAI draws from v2.0.0. People are small data files in `characters/modern/`; animals are puppets in `characters/animals/`. All are free to use and change, also commercially, under CC BY 4.0. For YouTube and every other creator, credit is optional; companies and apps put in the [credit line](HOSTS.md#credit-charai-in-your-video). You can still draw your own ([PEOPLE.md](other-styles/PEOPLE.md), [ANIMALS-V2.md](other-styles/ANIMALS-V2.md)). The same list, with pictures and two copy buttons per character (the script line, and a ready prompt for your AI agent), is on [`gallery/characters.html`](../website/gallery/characters.html). The characters from v1 are kept: see [Classic characters and motions](other-styles/CLASSIC.md).

## How to use one

Write the character's name in the cast line of a film. No copying, no folder: any film in this repository finds it.

```
actor Baker = skin baker at 500
puppet Rex = dog at 300
```

Then check and look: `node tools/check.cjs stories/films/x`, `node tools/sheet.cjs stories/films/x sheet.png`. A film's own `skins/` or `puppets/` folder is looked at first, so a copy there with the same name wins. Animals start in their own first state (`stand`, `perch`, `rest`, `sit`). The states each animal has are in the tables below; their arguments are in [ANIMALS.md](other-styles/ANIMALS.md), [ANIMALS-OTHER.md](other-styles/ANIMALS-OTHER.md) and [ANIMALS-MORE.md](other-styles/ANIMALS-MORE.md). The classic character of the same name is `classic-<name>`: `skin classic-kai`, `puppet Rex = classic-dog at 300`.

## How to customise one

The quickest way is the page: press "Copy prompt to customise" on a card, paste it to your agent, and say what you want changed. The prompt holds the character's whole file and the instructions. To do it yourself, here are six recipes. Each file below was run through the checker and looked at.

### People: three recipes

A person is changed by a new small file that `extends` the character: it takes everything of the original, and you write only what differs. Make it in your film's folder (`stories/films/<film>/skins/<name>.js`; the file name, `name` and key are the same word), then:

```
node tools/skincheck.cjs stories/films/<film>/skins/<name>.js     # must print OK: 0 errors
node tools/cast.cjs stories/films/<film>/skins/<name>.js out.png  # six poses: look at them
```

Inside `body`, `motion`, `face`, `hair` and `wear`, the fields you write replace the original's fields of the same name and the others stay. A garment such as `wear.top` is replaced as a whole, so write all of it. `null` removes one. Every field is listed in [PEOPLE.md](other-styles/PEOPLE.md).

**1. Recolour.** Kai with auburn hair, a green tunic and a blue scarf.

```js
// characters/modern/ember.js - Kai in other colours: auburn hair, green tunic, blue scarf, darker skin.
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
// characters/modern/bigkai.js - Kai grown up: taller, broader, moving like an adult.
(function (g) {
  (g.CharSkins = g.CharSkins || {}).bigkai = { name: 'bigkai', extends: 'kai',
    body:   { height: 1.82, weight: 0.25, head: 0.96, shoulders: 1.1 },
    motion: { weight: 0.45, energy: 0.6, age: 'adult' },
    face:   { eyes: { color: 'brown', w: 0.2, h: 0.245 }, jaw: 0.62, chin: 1.02, freckles: false, beard: 'stubble' } };
})(typeof self !== 'undefined' ? self : this);
```

**3. Change hair and clothes.** Nora with a black bob, a beanie, a long coat and a scarf, without the belt.

```js
// characters/modern/mina.js - Nora with a black bob, a beanie and a long plum coat instead of the ponytail and T-shirt.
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

A puppet cannot `extends` another. Copy the file to your film's folder (`stories/films/<film>/puppets/<name>.js`), give it a new name (the `name:` field and the key after `CharPuppets`), and change only what you need. Each file below is complete, so you can paste it as it stands. Use it with `puppet Rusty = ginger at 300`, then:

```
node tools/check.cjs stories/films/<film>                    # must print OK: 0 errors
node tools/sheet.cjs stories/films/<film> sheet.png --n=6    # look at the frames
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
| <a href="../characters/modern/kai.js"><img src="https://charai.dev/docs/img/characters/kai.png" width="260" alt="kai"></a> | <a id="kai"></a>**kai** | A boy of about ten with a dark cowlick and freckles: blue tunic, long red scarf, tan trousers, boots and a wooden toy sword on his back. | [`characters/modern/kai.js`](../characters/modern/kai.js) | 1.3 |
| <a href="../characters/modern/tess.js"><img src="https://charai.dev/docs/img/characters/tess.png" width="260" alt="tess"></a> | <a id="tess"></a>**tess** | A girl of about seven with chestnut pigtails: yellow tunic, red scarf, dark trousers and red trainers. | [`characters/modern/tess.js`](../characters/modern/tess.js) | 1.2 |
| <a href="../characters/modern/ren.js"><img src="https://charai.dev/docs/img/characters/ren.png" width="260" alt="ren"></a> | <a id="ren"></a>**ren** | A small girl of about six with a high black bunch: blue dungarees, cream shirt, yellow scarf and trainers. | [`characters/modern/ren.js`](../characters/modern/ren.js) | 1.3 |
| <a href="../characters/modern/mia.js"><img src="https://charai.dev/docs/img/characters/mia.png" width="260" alt="mia"></a> | <a id="mia"></a>**mia** | A small girl with a navy bob and a tuft: oversized mustard coat with buttons, blue trousers and red boots. | [`characters/modern/mia.js`](../characters/modern/mia.js) | 1.0 |
| <a href="../characters/modern/finn.js"><img src="https://charai.dev/docs/img/characters/finn.png" width="260" alt="finn"></a> | <a id="finn"></a>**finn** | A thin boy with untidy auburn hair and freckles: green striped shirt, brown shorts, red socks and a red satchel. | [`characters/modern/finn.js`](../characters/modern/finn.js) | 1.2 |
| <a href="../characters/modern/pia.js"><img src="https://charai.dev/docs/img/characters/pia.png" width="260" alt="pia"></a> | <a id="pia"></a>**pia** | A sturdy, lively girl with a ponytail and an orange headband: green and white striped shirt, dark shorts, white socks and orange trainers. | [`characters/modern/pia.js`](../characters/modern/pia.js) | 1.2 |
| <a href="../characters/modern/tot.js"><img src="https://charai.dev/docs/img/characters/tot.png" width="260" alt="tot"></a> | <a id="tot"></a>**tot** | A toddler (80 cm) with one blond curl: yellow romper with a blue collar and bare feet. | [`characters/modern/tot.js`](../characters/modern/tot.js) | 1.1 |
| <a href="../characters/modern/toddler.js"><img src="https://charai.dev/docs/img/characters/toddler.png" width="260" alt="toddler"></a> | <a id="toddler"></a>**toddler** | A child of about three with fair hair and a cowlick: ochre jumper, teal trousers and small red boots. | [`characters/modern/toddler.js`](../characters/modern/toddler.js) | 1.2 |
| <a href="../characters/modern/teen.js"><img src="https://charai.dev/docs/img/characters/teen.png" width="260" alt="teen"></a> | <a id="teen"></a>**teen** | A lanky teenage boy with a dark quiff: loose green hoodie with a number 7, dark trousers and big orange trainers. | [`characters/modern/teen.js`](../characters/modern/teen.js) | 1.3 |
| <a href="../characters/modern/skye.js"><img src="https://charai.dev/docs/img/characters/skye.png" width="260" alt="skye"></a> | <a id="skye"></a>**skye** | A slim young woman with a teal bob: purple headphones and backpack, grey hoodie, black jeans and white trainers. | [`characters/modern/skye.js`](../characters/modern/skye.js) | 1.3 |
| <a href="../characters/modern/nora.js"><img src="https://charai.dev/docs/img/characters/nora.png" width="260" alt="nora"></a> | <a id="nora"></a>**nora** | A practical woman with a brown ponytail: red T-shirt, blue jeans, a broad belt and brown boots. | [`characters/modern/nora.js`](../characters/modern/nora.js) | 1.3 |
| <a href="../characters/modern/zuri.js"><img src="https://charai.dev/docs/img/characters/zuri.png" width="260" alt="zuri"></a> | <a id="zuri"></a>**zuri** | A tall, slim woman with a round afro and a yellow headband: teal dungarees, cream T-shirt, shoulder bag and orange trainers. | [`characters/modern/zuri.js`](../characters/modern/zuri.js) | 1.1 |
| <a href="../characters/modern/vera.js"><img src="https://charai.dev/docs/img/characters/vera.png" width="260" alt="vera"></a> | <a id="vera"></a>**vera** | A tall, graceful woman with long locs: emerald gown with a gold hem, gold belt and necklace. | [`characters/modern/vera.js`](../characters/modern/vera.js) | 1.3 |
| <a href="../characters/modern/tallwoman.js"><img src="https://charai.dev/docs/img/characters/tallwoman.png" width="260" alt="tallwoman"></a> | <a id="tallwoman"></a>**tallwoman** | A very tall, slim woman with long auburn waves: wide purple dress with turquoise trim, belt and necklace. | [`characters/modern/tallwoman.js`](../characters/modern/tallwoman.js) | 1.3 |
| <a href="../characters/modern/rosa.js"><img src="https://charai.dev/docs/img/characters/rosa.png" width="260" alt="rosa"></a> | <a id="rosa"></a>**rosa** | A large, warm woman with a dark bun: long wine-red dress, short gold cape, gold belt and earrings. | [`characters/modern/rosa.js`](../characters/modern/rosa.js) | 1.2 |
| <a href="../characters/modern/duchess.js"><img src="https://charai.dev/docs/img/characters/duchess.png" width="260" alt="duchess"></a> | <a id="duchess"></a>**duchess** | A tall, haughty older lady with swept-up grey hair: plum gown, wide lilac hat with a feather, gloves and pearls. | [`characters/modern/duchess.js`](../characters/modern/duchess.js) | 1.4 |
| <a href="../characters/modern/athlete.js"><img src="https://charai.dev/docs/img/characters/athlete.png" width="260" alt="athlete"></a> | <a id="athlete"></a>**athlete** | A muscular sprinter with dark skin: red vest, navy shorts, yellow headband and trainers. | [`characters/modern/athlete.js`](../characters/modern/athlete.js) | 1.3 |
| <a href="../characters/modern/titan.js"><img src="https://charai.dev/docs/img/characters/titan.png" width="260" alt="titan"></a> | <a id="titan"></a>**titan** | A very tall, broad man with a fair flat-top: red number 7 vest, black shorts, white headband and long white socks. | [`characters/modern/titan.js`](../characters/modern/titan.js) | 1.4 |
| <a href="../characters/modern/baker.js"><img src="https://charai.dev/docs/img/characters/baker.png" width="260" alt="baker"></a> | <a id="baker"></a>**baker** | A heavy baker with a dark moustache: tall white hat, white jacket, tan apron, red neckerchief and checked trousers. | [`characters/modern/baker.js`](../characters/modern/baker.js) | 1.3 |
| <a href="../characters/modern/bigman.js"><img src="https://charai.dev/docs/img/characters/bigman.png" width="260" alt="bigman"></a> | <a id="bigman"></a>**bigman** | A very large, shy man with brown curls: long blue smock with mustard braces and big boots. | [`characters/modern/bigman.js`](../characters/modern/bigman.js) | 1.3 |
| <a href="../characters/modern/bram.js"><img src="https://charai.dev/docs/img/characters/bram.png" width="260" alt="bram"></a> | <a id="bram"></a>**bram** | A broad barefoot man with a red beard: orange beanie, striped sailor shirt, red braces and rolled-up trousers. | [`characters/modern/bram.js`](../characters/modern/bram.js) | 1.0 |
| <a href="../characters/modern/captain.js"><img src="https://charai.dev/docs/img/characters/captain.png" width="260" alt="captain"></a> | <a id="captain"></a>**captain** | An old sea captain with a white beard: navy coat with brass buttons, peaked cap and a walking stick. | [`characters/modern/captain.js`](../characters/modern/captain.js) | 1.3 |
| <a href="../characters/modern/gramps.js"><img src="https://charai.dev/docs/img/characters/gramps.png" width="260" alt="gramps"></a> | <a id="gramps"></a>**gramps** | A cheerful old man, bald on top, with round glasses: brown jacket, yellow bow tie and red slippers. | [`characters/modern/gramps.js`](../characters/modern/gramps.js) | 1.3 |
| <a href="../characters/modern/gran.js"><img src="https://charai.dev/docs/img/characters/gran.png" width="260" alt="gran"></a> | <a id="gran"></a>**gran** | A small old woman with round glasses: dark beret, lilac dress, plum shawl and a walking stick. | [`characters/modern/gran.js`](../characters/modern/gran.js) | 1.4 |
| <a href="../characters/modern/oldman.js"><img src="https://charai.dev/docs/img/characters/oldman.png" width="260" alt="oldman"></a> | <a id="oldman"></a>**oldman** | A thin old man with long white hair and a pointed beard: long olive coat, orange sash and scarf, and a walking stick. | [`characters/modern/oldman.js`](../characters/modern/oldman.js) | 1.4 |
| <a href="../characters/modern/otto.js"><img src="https://charai.dev/docs/img/characters/otto.png" width="260" alt="otto"></a> | <a id="otto"></a>**otto** | A tall, lean old man, bald on top, with a white moustache and glasses: cream shirt, brown apron and navy trousers. | [`characters/modern/otto.js`](../characters/modern/otto.js) | 1.2 |
| <a href="../characters/modern/mannequin.js"><img src="https://charai.dev/docs/img/characters/mannequin.png" width="260" alt="mannequin"></a> | <a id="mannequin"></a>**mannequin** | The plain base person: bald, grey-blue skin, a plain grey-blue top and trousers. A good one to copy from. | [`characters/modern/mannequin.js`](../characters/modern/mannequin.js) | 1.0 |
<!-- /characters:people -->

## The popular cast

Heroes, wizards, monsters, astronauts and more: 76 people made only from the parts listed in [PEOPLE.md](other-styles/PEOPLE.md), so any hat, wing or sword here also fits a person of your own. Each is an original design of a well-known type, not a copy of somebody's character. The picture shows four poses.

<!-- characters:popular -->
### Heroes and adventure

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/superhero.js"><img src="https://charai.dev/docs/img/characters/superhero.png" width="260" alt="Superhero"></a> | <a id="superhero"></a>**Superhero**<br>`superhero` | A broad hero with a dark quiff and a domino mask: teal suit with a sun badge, cream boots and gloves, long marigold cape. | [`characters/modern/superhero.js`](../characters/modern/superhero.js) | 1.3 |
| <a href="../characters/modern/superheroine.js"><img src="https://charai.dev/docs/img/characters/superheroine.png" width="260" alt="Superheroine"></a> | <a id="superheroine"></a>**Superheroine**<br>`superheroine` | An athletic heroine with a round afro and a gem circlet: violet suit with a lightning bolt, gold bracers and boots, short coral cape. | [`characters/modern/superheroine.js`](../characters/modern/superheroine.js) | 1.4 |
| <a href="../characters/modern/nighthero.js"><img src="https://charai.dev/docs/img/characters/nighthero.png" width="260" alt="Night hero"></a> | <a id="nighthero"></a>**Night hero**<br>`nighthero` | A lean masked hero in a smooth cowl: dark plum suit with a crescent moon, lilac boots and gloves, long ember cape. | [`characters/modern/nighthero.js`](../characters/modern/nighthero.js) | 1.3 |
| <a href="../characters/modern/ninja.js"><img src="https://charai.dev/docs/img/characters/ninja.png" width="260" alt="Ninja"></a> | <a id="ninja"></a>**Ninja**<br>`ninja` | A slim ninja in ink blue: cloth mask, high ponytail, red scarf and sash, wrapped feet and a sword on the back. | [`characters/modern/ninja.js`](../characters/modern/ninja.js) | 1.3 |
| <a href="../characters/modern/samurai.js"><img src="https://charai.dev/docs/img/characters/samurai.png" width="260" alt="Samurai"></a> | <a id="samurai"></a>**Samurai**<br>`samurai` | A sturdy samurai with a dark moustache: crimson layered armour, a helmet with a gold crest, and a katana. | [`characters/modern/samurai.js`](../characters/modern/samurai.js) | 1.4 |
| <a href="../characters/modern/knight.js"><img src="https://charai.dev/docs/img/characters/knight.png" width="260" alt="Knight"></a> | <a id="knight"></a>**Knight**<br>`knight` | A knight in steel plate over a blue tunic: open helmet with an ember plume, sword, and a round shield with a gold star. | [`characters/modern/knight.js`](../characters/modern/knight.js) | 1.5 |
| <a href="../characters/modern/pirate.js"><img src="https://charai.dev/docs/img/characters/pirate.png" width="260" alt="Pirate"></a> | <a id="pirate"></a>**Pirate**<br>`pirate` | A pirate with black curls, an eyepatch and a moustache: skull hat, long plum coat, red sash, tall boots and a sword. | [`characters/modern/pirate.js`](../characters/modern/pirate.js) | 1.5 |
| <a href="../characters/modern/viking.js"><img src="https://charai.dev/docs/img/characters/viking.png" width="260" alt="Viking"></a> | <a id="viking"></a>**Viking**<br>`viking` | A big Viking with a braided ginger beard: horned helmet, fur collar, leather armour, green tunic and an axe. | [`characters/modern/viking.js`](../characters/modern/viking.js) | 1.5 |
| <a href="../characters/modern/treasurehunter.js"><img src="https://charai.dev/docs/img/characters/treasurehunter.png" width="260" alt="Treasure hunter"></a> | <a id="treasurehunter"></a>**Treasure hunter**<br>`treasurehunter` | A red-haired explorer with a ponytail: cream shirt, khaki shorts, teal scarf, shoulder bag and a burning torch. | [`characters/modern/treasurehunter.js`](../characters/modern/treasurehunter.js) | 1.4 |
| <a href="../characters/modern/cowboy.js"><img src="https://charai.dev/docs/img/characters/cowboy.png" width="260" alt="Cowboy"></a> | <a id="cowboy"></a>**Cowboy**<br>`cowboy` | A lanky cowboy: wide tan hat, red neckerchief, blue shirt, leather vest with a star badge, jeans and boots. | [`characters/modern/cowboy.js`](../characters/modern/cowboy.js) | 1.4 |
| <a href="../characters/modern/gladiator.js"><img src="https://charai.dev/docs/img/characters/gladiator.png" width="260" alt="Gladiator"></a> | <a id="gladiator"></a>**Gladiator**<br>`gladiator` | A muscular gladiator: gold helmet with a red crest, one gold shoulder plate, leather skirt, round shield and spear. | [`characters/modern/gladiator.js`](../characters/modern/gladiator.js) | 1.5 |
| <a href="../characters/modern/secretagent.js"><img src="https://charai.dev/docs/img/characters/secretagent.png" width="260" alt="Secret agent"></a> | <a id="secretagent"></a>**Secret agent**<br>`secretagent` | A calm agent with a sleek red bob: sharp black suit, dark glasses and bright soles. | [`characters/modern/secretagent.js`](../characters/modern/secretagent.js) | 1.3 |

### Anime and games

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/spikefighter.js"><img src="https://charai.dev/docs/img/characters/spikefighter.png" width="260" alt="Spiky fighter"></a> | <a id="spikefighter"></a>**Spiky fighter**<br>`spikefighter` | A young fighter with huge spiky teal hair: white sleeveless top, navy sash and wristbands, loose teal trousers. | [`characters/modern/spikefighter.js`](../characters/modern/spikefighter.js) | 1.3 |
| <a href="../characters/modern/magicalgirl.js"><img src="https://charai.dev/docs/img/characters/magicalgirl.png" width="260" alt="Magical girl"></a> | <a id="magicalgirl"></a>**Magical girl**<br>`magicalgirl` | A girl with pink twin tails and a jewelled tiara: cream dress with a bow, pink gloves and boots, and a star wand. | [`characters/modern/magicalgirl.js`](../characters/modern/magicalgirl.js) | 1.4 |
| <a href="../characters/modern/swordhero.js"><img src="https://charai.dev/docs/img/characters/swordhero.png" width="260" alt="Sword hero"></a> | <a id="swordhero"></a>**Sword hero**<br>`swordhero` | A young hero with short dark hair: red tunic, brown belt and pouch, a sword and a round green and gold shield. | [`characters/modern/swordhero.js`](../characters/modern/swordhero.js) | 1.3 |
| <a href="../characters/modern/robotpilot.js"><img src="https://charai.dev/docs/img/characters/robotpilot.png" width="260" alt="Robot pilot"></a> | <a id="robotpilot"></a>**Robot pilot**<br>`robotpilot` | A pilot in a white and ember suit: jet helmet with a blue visor, chest panel, back pack and heavy boots. | [`characters/modern/robotpilot.js`](../characters/modern/robotpilot.js) | 1.3 |
| <a href="../characters/modern/catstreamer.js"><img src="https://charai.dev/docs/img/characters/catstreamer.png" width="260" alt="Cat-eared streamer"></a> | <a id="catstreamer"></a>**Cat-eared streamer**<br>`catstreamer` | A young streamer with long lilac hair, cat ears and mint headphones: oversized cream hoodie with a paw print and long socks. | [`characters/modern/catstreamer.js`](../characters/modern/catstreamer.js) | 1.4 |
| <a href="../characters/modern/elfmage.js"><img src="https://charai.dev/docs/img/characters/elfmage.png" width="260" alt="Elf mage"></a> | <a id="elfmage"></a>**Elf mage**<br>`elfmage` | A slender elf with long silver hair: deep green robe with gold trim, a gold circlet and a staff with a glowing gem. | [`characters/modern/elfmage.js`](../characters/modern/elfmage.js) | 1.4 |
| <a href="../characters/modern/dwarfsmith.js"><img src="https://charai.dev/docs/img/characters/dwarfsmith.png" width="260" alt="Dwarf blacksmith"></a> | <a id="dwarfsmith"></a>**Dwarf blacksmith**<br>`dwarfsmith` | A short, stout smith with a braided red beard: goggles, leather apron, bracers and a hammer. | [`characters/modern/dwarfsmith.js`](../characters/modern/dwarfsmith.js) | 1.5 |
| <a href="../characters/modern/orcwarrior.js"><img src="https://charai.dev/docs/img/characters/orcwarrior.png" width="260" alt="Orc warrior"></a> | <a id="orcwarrior"></a>**Orc warrior**<br>`orcwarrior` | A huge green orc with small tusks and a topknot: leather armour, shoulder guards, bone necklace and an axe. | [`characters/modern/orcwarrior.js`](../characters/modern/orcwarrior.js) | 1.5 |
| <a href="../characters/modern/healer.js"><img src="https://charai.dev/docs/img/characters/healer.png" width="260" alt="Healer"></a> | <a id="healer"></a>**Healer**<br>`healer` | A gentle healer with a dark braid and a circlet: white and mint robe with a heart, and a green book. | [`characters/modern/healer.js`](../characters/modern/healer.js) | 1.4 |
| <a href="../characters/modern/hoodthief.js"><img src="https://charai.dev/docs/img/characters/hoodthief.png" width="260" alt="Hooded thief"></a> | <a id="hoodthief"></a>**Hooded thief**<br>`hoodthief` | A thief whose glowing eyes shine from a dark teal hood: ragged cloak, belts, tall boots and a lantern. | [`characters/modern/hoodthief.js`](../characters/modern/hoodthief.js) | 1.4 |
| <a href="../characters/modern/demonhunter.js"><img src="https://charai.dev/docs/img/characters/demonhunter.png" width="260" alt="Demon hunter"></a> | <a id="demonhunter"></a>**Demon hunter**<br>`demonhunter` | A swordsman with long black hair and a scar: dark coat with ember edges, crossed strap, tall boots and a katana. | [`characters/modern/demonhunter.js`](../characters/modern/demonhunter.js) | 1.3 |
| <a href="../characters/modern/gamer.js"><img src="https://charai.dev/docs/img/characters/gamer.png" width="260" alt="Gamer"></a> | <a id="gamer"></a>**Gamer**<br>`gamer` | A teenager with messy brown hair and a glowing headset: purple number 7 hoodie, grey joggers and a coffee. | [`characters/modern/gamer.js`](../characters/modern/gamer.js) | 1.3 |

### Fairy tales

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/wizard.js"><img src="https://charai.dev/docs/img/characters/wizard.png" width="260" alt="Wizard"></a> | <a id="wizard"></a>**Wizard**<br>`wizard` | An old wizard with a long white beard: midnight-blue robe, a tall starry hat, curled shoes and a gem staff. | [`characters/modern/wizard.js`](../characters/modern/wizard.js) | 1.4 |
| <a href="../characters/modern/witch.js"><img src="https://charai.dev/docs/img/characters/witch.png" width="260" alt="Witch"></a> | <a id="witch"></a>**Witch**<br>`witch` | A young witch with wavy orange hair: bent purple hat, ragged purple dress, orange stockings and a broom. | [`characters/modern/witch.js`](../characters/modern/witch.js) | 1.4 |
| <a href="../characters/modern/princess.js"><img src="https://charai.dev/docs/img/characters/princess.png" width="260" alt="Princess"></a> | <a id="princess"></a>**Princess**<br>`princess` | A princess with long dark braids: rose gown with a gold belt, small tiara, necklace and white gloves. | [`characters/modern/princess.js`](../characters/modern/princess.js) | 1.4 |
| <a href="../characters/modern/prince.js"><img src="https://charai.dev/docs/img/characters/prince.png" width="260" alt="Prince"></a> | <a id="prince"></a>**Prince**<br>`prince` | A young prince with a tall gold crown: cream coat with gold buttons, red sash, short blue cape and tall boots. | [`characters/modern/prince.js`](../characters/modern/prince.js) | 1.3 |
| <a href="../characters/modern/fairy.js"><img src="https://charai.dev/docs/img/characters/fairy.png" width="260" alt="Fairy"></a> | <a id="fairy"></a>**Fairy**<br>`fairy` | A tiny fairy with dark curls and pointed ears: petal-pink dress, golden wings, bare feet and a star wand. | [`characters/modern/fairy.js`](../characters/modern/fairy.js) | 1.3 |
| <a href="../characters/modern/mermaid.js"><img src="https://charai.dev/docs/img/characters/mermaid.png" width="260" alt="Mermaid"></a> | <a id="mermaid"></a>**Mermaid**<br>`mermaid` | A mermaid with midnight-blue hair and a gold circlet: mint top and a coral tail with golden fins. She swims through the air. | [`characters/modern/mermaid.js`](../characters/modern/mermaid.js) | 1.2 |
| <a href="../characters/modern/genie.js"><img src="https://charai.dev/docs/img/characters/genie.png" width="260" alt="Genie"></a> | <a id="genie"></a>**Genie**<br>`genie` | A violet genie with pink and gold hair like a flame: cream vest, green sash, gold bracers and a curling tail of smoke. | [`characters/modern/genie.js`](../characters/modern/genie.js) | 1.3 |
| <a href="../characters/modern/elfking.js"><img src="https://charai.dev/docs/img/characters/elfking.png" width="260" alt="Elf king"></a> | <a id="elfking"></a>**Elf king**<br>`elfking` | A tall elf king with long pale hair: a crown of gold leaves and an emerald robe with gold edges. | [`characters/modern/elfking.js`](../characters/modern/elfking.js) | 1.4 |
| <a href="../characters/modern/ogre.js"><img src="https://charai.dev/docs/img/characters/ogre.png" width="260" alt="Ogre"></a> | <a id="ogre"></a>**Ogre**<br>`ogre` | A very big ogre with sandy skin, small horns, tusks and a moustache: patched red vest, short blue trousers, bare feet. | [`characters/modern/ogre.js`](../characters/modern/ogre.js) | 1.3 |
| <a href="../characters/modern/goblin.js"><img src="https://charai.dev/docs/img/characters/goblin.png" width="260" alt="Goblin"></a> | <a id="goblin"></a>**Goblin**<br>`goblin` | A small green goblin with huge ears, fangs and a purple mohawk: ragged brown tunic and a lantern. | [`characters/modern/goblin.js`](../characters/modern/goblin.js) | 1.2 |
| <a href="../characters/modern/gnome.js"><img src="https://charai.dev/docs/img/characters/gnome.png" width="260" alt="Gnome"></a> | <a id="gnome"></a>**Gnome**<br>`gnome` | A knee-high gnome with a long white beard: tall red hat, blue tunic and curled shoes. | [`characters/modern/gnome.js`](../characters/modern/gnome.js) | 1.2 |
| <a href="../characters/modern/angel.js"><img src="https://charai.dev/docs/img/characters/angel.png" width="260" alt="Angel"></a> | <a id="angel"></a>**Angel**<br>`angel` | An angel with brown curls: wide feathered wings, a halo, a white robe with a gold sash and bare feet. | [`characters/modern/angel.js`](../characters/modern/angel.js) | 1.2 |

### Spooky

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/vampire.js"><img src="https://charai.dev/docs/img/characters/vampire.png" width="260" alt="Vampire"></a> | <a id="vampire"></a>**Vampire**<br>`vampire` | A pale lavender vampire with sleek black hair and fangs: black suit, crimson waistcoat and a red-lined cape with a tall collar. | [`characters/modern/vampire.js`](../characters/modern/vampire.js) | 1.4 |
| <a href="../characters/modern/werewolf.js"><img src="https://charai.dev/docs/img/characters/werewolf.png" width="260" alt="Werewolf"></a> | <a id="werewolf"></a>**Werewolf**<br>`werewolf` | A grey-brown werewolf with a bushy tail: torn red check shirt, ragged jeans and bare paws. | [`characters/modern/werewolf.js`](../characters/modern/werewolf.js) | 1.5 |
| <a href="../characters/modern/zombie.js"><img src="https://charai.dev/docs/img/characters/zombie.png" width="260" alt="Zombie"></a> | <a id="zombie"></a>**Zombie**<br>`zombie` | A goofy green office zombie: messy hair, stitches, a ragged shirt, a loose tie and patched trousers. | [`characters/modern/zombie.js`](../characters/modern/zombie.js) | 1.2 |
| <a href="../characters/modern/skeleton.js"><img src="https://charai.dev/docs/img/characters/skeleton.png" width="260" alt="Skeleton"></a> | <a id="skeleton"></a>**Skeleton**<br>`skeleton` | A dancing skeleton gentleman: top hat with a red band, bow tie, a black suit with bones on it and red shoes. | [`characters/modern/skeleton.js`](../characters/modern/skeleton.js) | 1.1 |
| <a href="../characters/modern/ghost.js"><img src="https://charai.dev/docs/img/characters/ghost.png" width="260" alt="Ghost"></a> | <a id="ghost"></a>**Ghost**<br>`ghost` | A blushing mint-white ghost with a pink bow. It floats: the hem trails where legs would be. | [`characters/modern/ghost.js`](../characters/modern/ghost.js) | 0.9 |
| <a href="../characters/modern/mummy.js"><img src="https://charai.dev/docs/img/characters/mummy.png" width="260" alt="Mummy"></a> | <a id="mummy"></a>**Mummy**<br>`mummy` | A mummy wrapped in sandy bandages, one bright eye showing: loose end at the back of the head and gold bracelets. | [`characters/modern/mummy.js`](../characters/modern/mummy.js) | 1.1 |
| <a href="../characters/modern/reaper.js"><img src="https://charai.dev/docs/img/characters/reaper.png" width="260" alt="Grim reaper"></a> | <a id="reaper"></a>**Grim reaper**<br>`reaper` | A friendly skull in a long black hooded robe, with a tall scythe. | [`characters/modern/reaper.js`](../characters/modern/reaper.js) | 1.2 |
| <a href="../characters/modern/pumpkinhead.js"><img src="https://charai.dev/docs/img/characters/pumpkinhead.png" width="260" alt="Pumpkin-head"></a> | <a id="pumpkinhead"></a>**Pumpkin-head**<br>`pumpkinhead` | A thin figure with a carved, glowing pumpkin for a head: ragged brown coat, green scarf, curled shoes and a lantern. | [`characters/modern/pumpkinhead.js`](../characters/modern/pumpkinhead.js) | 1.2 |
| <a href="../characters/modern/littledevil.js"><img src="https://charai.dev/docs/img/characters/littledevil.png" width="260" alt="Little devil"></a> | <a id="littledevil"></a>**Little devil**<br>`littledevil` | A cheeky little red devil with two horns and fangs: black vest with a flame, a pointed tail and a trident. | [`characters/modern/littledevil.js`](../characters/modern/littledevil.js) | 1.3 |
| <a href="../characters/modern/madscientist.js"><img src="https://charai.dev/docs/img/characters/madscientist.png" width="260" alt="Mad scientist"></a> | <a id="madscientist"></a>**Mad scientist**<br>`madscientist` | A scientist with wild white hair and goggles: lab coat, green gloves and a bubbling pink flask. | [`characters/modern/madscientist.js`](../characters/modern/madscientist.js) | 1.4 |

### Space and future

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/astronaut.js"><img src="https://charai.dev/docs/img/characters/astronaut.png" width="260" alt="Astronaut"></a> | <a id="astronaut"></a>**Astronaut**<br>`astronaut` | An astronaut with a dark bob in a round glass helmet: white suit with ember bands, chest panel and life-support pack. | [`characters/modern/astronaut.js`](../characters/modern/astronaut.js) | 1.3 |
| <a href="../characters/modern/greenalien.js"><img src="https://charai.dev/docs/img/characters/greenalien.png" width="260" alt="Green alien"></a> | <a id="greenalien"></a>**Green alien**<br>`greenalien` | A small green alien with a big head, huge dark eyes and two antennae: lilac suit with a star and a winged collar. | [`characters/modern/greenalien.js`](../characters/modern/greenalien.js) | 1.2 |
| <a href="../characters/modern/robotpal.js"><img src="https://charai.dev/docs/img/characters/robotpal.png" width="260" alt="Friendly robot"></a> | <a id="robotpal"></a>**Friendly robot**<br>`robotpal` | A small cream robot with a smiling screen for a face, an antenna, teal joints and buttons on its chest. | [`characters/modern/robotpal.js`](../characters/modern/robotpal.js) | 0.9 |
| <a href="../characters/modern/android.js"><img src="https://charai.dev/docs/img/characters/android.png" width="260" alt="Android"></a> | <a id="android"></a>**Android**<br>`android` | A porcelain-pale android with a silver bob: slate bodysuit with glowing seams and a round light on the chest. | [`characters/modern/android.js`](../characters/modern/android.js) | 1.1 |
| <a href="../characters/modern/cyberhacker.js"><img src="https://charai.dev/docs/img/characters/cyberhacker.png" width="260" alt="Cyberpunk hacker"></a> | <a id="cyberhacker"></a>**Cyberpunk hacker**<br>`cyberhacker` | A hacker with magenta hair and a see-through visor: black jacket with neon edges, gloves and bright trainers. | [`characters/modern/cyberhacker.js`](../characters/modern/cyberhacker.js) | 1.3 |
| <a href="../characters/modern/bountyhunter.js"><img src="https://charai.dev/docs/img/characters/bountyhunter.png" width="260" alt="Bounty hunter"></a> | <a id="bountyhunter"></a>**Bounty hunter**<br>`bountyhunter` | A space bounty hunter in rust-coloured armour: open helmet with a blue visor, yellow scarf and a jetpack. | [`characters/modern/bountyhunter.js`](../characters/modern/bountyhunter.js) | 1.4 |
| <a href="../characters/modern/timetraveller.js"><img src="https://charai.dev/docs/img/characters/timetraveller.png" width="260" alt="Time traveller"></a> | <a id="timetraveller"></a>**Time traveller**<br>`timetraveller` | A traveller with long auburn hair and a round eyeglass: top hat with a teal band, long brown coat and a cog on a chain. | [`characters/modern/timetraveller.js`](../characters/modern/timetraveller.js) | 1.4 |
| <a href="../characters/modern/starcommander.js"><img src="https://charai.dev/docs/img/characters/starcommander.png" width="260" alt="Starship commander"></a> | <a id="starcommander"></a>**Starship commander**<br>`starcommander` | A calm commander with grey temples: navy uniform with gold trim, peaked cap, red sash, a medal and tall boots. | [`characters/modern/starcommander.js`](../characters/modern/starcommander.js) | 1.3 |

### Old legends

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/sherlock.js"><img src="https://charai.dev/docs/img/characters/sherlock.png" width="260" alt="Sherlock Holmes"></a> | <a id="sherlock"></a>**Sherlock Holmes**<br>`sherlock` | The detective: deerstalker hat, brown check coat with a cape, red scarf, a pipe and a magnifying glass. | [`characters/modern/sherlock.js`](../characters/modern/sherlock.js) | 1.4 |
| <a href="../characters/modern/zeus.js"><img src="https://charai.dev/docs/img/characters/zeus.png" width="260" alt="Zeus"></a> | <a id="zeus"></a>**Zeus**<br>`zeus` | The mighty old god with a white beard: gold laurel, white toga, purple cape and a lightning bolt in his hand. | [`characters/modern/zeus.js`](../characters/modern/zeus.js) | 1.5 |
| <a href="../characters/modern/robinhood.js"><img src="https://charai.dev/docs/img/characters/robinhood.png" width="260" alt="Robin Hood"></a> | <a id="robinhood"></a>**Robin Hood**<br>`robinhood` | The archer in forest green: feathered cap, ragged tunic, short cape, tall boots, a bow and a quiver. | [`characters/modern/robinhood.js`](../characters/modern/robinhood.js) | 1.4 |
| <a href="../characters/modern/kingarthur.js"><img src="https://charai.dev/docs/img/characters/kingarthur.png" width="260" alt="King Arthur"></a> | <a id="kingarthur"></a>**King Arthur**<br>`kingarthur` | The king with a brown beard: gold crown, silver plate armour, a blue cape with a fur collar and a long sword. | [`characters/modern/kingarthur.js`](../characters/modern/kingarthur.js) | 1.5 |
| <a href="../characters/modern/santa.js"><img src="https://charai.dev/docs/img/characters/santa.png" width="260" alt="Santa"></a> | <a id="santa"></a>**Santa**<br>`santa` | A very round Santa with a long white beard and small glasses: red coat with fur, green mittens and black boots. | [`characters/modern/santa.js`](../characters/modern/santa.js) | 1.4 |
| <a href="../characters/modern/monkeyking.js"><img src="https://charai.dev/docs/img/characters/monkeyking.png" width="260" alt="Monkey King"></a> | <a id="monkeyking"></a>**Monkey King**<br>`monkeyking` | The Monkey King with golden fur and a curling tail: gold armour, red sash, a circlet and a long red staff. | [`characters/modern/monkeyking.js`](../characters/modern/monkeyking.js) | 2.2 |
| <a href="../characters/modern/redhood.js"><img src="https://charai.dev/docs/img/characters/redhood.png" width="260" alt="Red Riding Hood"></a> | <a id="redhood"></a>**Red Riding Hood**<br>`redhood` | A girl with a brown fringe: bright red hood and cape, cream dress, brown boots and a small lantern. | [`characters/modern/redhood.js`](../characters/modern/redhood.js) | 1.5 |
| <a href="../characters/modern/alice.js"><img src="https://charai.dev/docs/img/characters/alice.png" width="260" alt="Alice"></a> | <a id="alice"></a>**Alice**<br>`alice` | A curious girl with long dark hair and a big teal bow: sunny yellow dress, teal stockings and a purple book. | [`characters/modern/alice.js`](../characters/modern/alice.js) | 1.3 |
| <a href="../characters/modern/cleopatra.js"><img src="https://charai.dev/docs/img/characters/cleopatra.png" width="260" alt="Cleopatra"></a> | <a id="cleopatra"></a>**Cleopatra**<br>`cleopatra` | The queen with a black bob and a gold circlet: white gown, turquoise top and sash, gold bracelets and sandals. | [`characters/modern/cleopatra.js`](../characters/modern/cleopatra.js) | 1.5 |
| <a href="../characters/modern/medusa.js"><img src="https://charai.dev/docs/img/characters/medusa.png" width="260" alt="Medusa"></a> | <a id="medusa"></a>**Medusa**<br>`medusa` | Medusa with sage-green skin and a head full of small friendly snakes: dark green gown, gold belt and bracers. | [`characters/modern/medusa.js`](../characters/modern/medusa.js) | 1.4 |
| <a href="../characters/modern/thor.js"><img src="https://charai.dev/docs/img/characters/thor.png" width="260" alt="Thor"></a> | <a id="thor"></a>**Thor**<br>`thor` | Thor as in the old stories, with long red hair and beard: brown tunic, fur collar, iron belt, blue cape and a hammer. | [`characters/modern/thor.js`](../characters/modern/thor.js) | 1.6 |
| <a href="../characters/modern/anubis.js"><img src="https://charai.dev/docs/img/characters/anubis.png" width="260" alt="Anubis"></a> | <a id="anubis"></a>**Anubis**<br>`anubis` | The jackal-headed god with tall gold ears: gold armour, white kilt with a blue sash and a golden crook. | [`characters/modern/anubis.js`](../characters/modern/anubis.js) | 1.8 |

### Everyday people

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/angrychef.js"><img src="https://charai.dev/docs/img/characters/angrychef.png" width="260" alt="Angry chef"></a> | <a id="angrychef"></a>**Angry chef**<br>`angrychef` | A round, cross chef with a curled moustache: tall white hat, white jacket, red neckerchief and checked trousers. | [`characters/modern/angrychef.js`](../characters/modern/angrychef.js) | 1.4 |
| <a href="../characters/modern/firefighter.js"><img src="https://charai.dev/docs/img/characters/firefighter.png" width="260" alt="Firefighter"></a> | <a id="firefighter"></a>**Firefighter**<br>`firefighter` | A firefighter with a dark ponytail: red helmet, tan coat with yellow bands, tall boots and an axe on her back. | [`characters/modern/firefighter.js`](../characters/modern/firefighter.js) | 1.5 |
| <a href="../characters/modern/doctor.js"><img src="https://charai.dev/docs/img/characters/doctor.png" width="260" alt="Doctor"></a> | <a id="doctor"></a>**Doctor**<br>`doctor` | A doctor in a teal headscarf and round glasses: white coat over teal scrubs, a stethoscope and a clipboard. | [`characters/modern/doctor.js`](../characters/modern/doctor.js) | 1.4 |
| <a href="../characters/modern/policeofficer.js"><img src="https://charai.dev/docs/img/characters/policeofficer.png" width="260" alt="Police officer"></a> | <a id="policeofficer"></a>**Police officer**<br>`policeofficer` | A tall police officer: navy uniform, peaked cap with a star, gold badge, tie, belt and black boots. | [`characters/modern/policeofficer.js`](../characters/modern/policeofficer.js) | 1.3 |
| <a href="../characters/modern/teacher.js"><img src="https://charai.dev/docs/img/characters/teacher.png" width="260" alt="Teacher"></a> | <a id="teacher"></a>**Teacher**<br>`teacher` | A kind teacher with a grey bun and red glasses: grey cardigan, green skirt, a name badge and a red book. | [`characters/modern/teacher.js`](../characters/modern/teacher.js) | 1.4 |
| <a href="../characters/modern/rockstar.js"><img src="https://charai.dev/docs/img/characters/rockstar.png" width="260" alt="Rock star"></a> | <a id="rockstar"></a>**Rock star**<br>`rockstar` | A rock star with a pink mohawk and a star painted on one eye: black jacket, blue jeans, pink soles and a red guitar. | [`characters/modern/rockstar.js`](../characters/modern/rockstar.js) | 1.4 |
| <a href="../characters/modern/dj.js"><img src="https://charai.dev/docs/img/characters/dj.png" width="260" alt="DJ"></a> | <a id="dj"></a>**DJ**<br>`dj` | A DJ with a small beard, pink glasses and headphones: turquoise and purple jacket and a gold chain. | [`characters/modern/dj.js`](../characters/modern/dj.js) | 1.4 |
| <a href="../characters/modern/skateboarder.js"><img src="https://charai.dev/docs/img/characters/skateboarder.png" width="260" alt="Skateboarder"></a> | <a id="skateboarder"></a>**Skateboarder**<br>`skateboarder` | A girl with long brown hair under a yellow beanie: red check shirt, shorts, long socks and a skateboard under her arm. | [`characters/modern/skateboarder.js`](../characters/modern/skateboarder.js) | 1.4 |
| <a href="../characters/modern/tiredworker.js"><img src="https://charai.dev/docs/img/characters/tiredworker.png" width="260" alt="Tired worker"></a> | <a id="tiredworker"></a>**Tired worker**<br>`tiredworker` | An office worker at the end of a long day: messy hair, stubble, a wrinkled shirt, a name badge and a coffee. | [`characters/modern/tiredworker.js`](../characters/modern/tiredworker.js) | 1.4 |
| <a href="../characters/modern/grumpyboss.js"><img src="https://charai.dev/docs/img/characters/grumpyboss.png" width="260" alt="Grumpy boss"></a> | <a id="grumpyboss"></a>**Grumpy boss**<br>`grumpyboss` | A wide, bald boss with a big grey moustache and cross eyebrows: dark check suit and a red tie. | [`characters/modern/grumpyboss.js`](../characters/modern/grumpyboss.js) | 1.3 |

### People of India

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/rishi.js"><img src="https://charai.dev/docs/img/characters/rishi.png" width="260" alt="Forest sage"></a> | <a id="rishi"></a>**Forest sage**<br>`rishi` | A strong old sage with a long white beard and a high bun tied with beads: saffron cloth over one shoulder, dhoti, prayer beads and bare feet. | [`characters/modern/rishi.js`](../characters/modern/rishi.js) | 1.2 |
| <a href="../characters/modern/jogi.js"><img src="https://charai.dev/docs/img/characters/jogi.png" width="260" alt="Wandering sadhu"></a> | <a id="jogi"></a>**Wandering sadhu**<br>`jogi` | A lean sadhu with ash-grey skin, a brown beard and matted locks in a knot: red dhoti, wooden beads and a tall trident. | [`characters/modern/jogi.js`](../characters/modern/jogi.js) | 1.2 |
| <a href="../characters/modern/babaji.js"><img src="https://charai.dev/docs/img/characters/babaji.png" width="260" alt="Jolly baba"></a> | <a id="babaji"></a>**Jolly baba**<br>`babaji` | A round, cheerful baba with a long grey beard: orange turban and shoulder cloth, cream dhoti, beads, sandals and a walking stick. | [`characters/modern/babaji.js`](../characters/modern/babaji.js) | 1.3 |
| <a href="../characters/modern/maharaja.js"><img src="https://charai.dev/docs/img/characters/maharaja.png" width="260" alt="Maharaja"></a> | <a id="maharaja"></a>**Maharaja**<br>`maharaja` | A bearded king in a red turban with a green jewel and a feather: long blue coat with gold flowers, red sash and curled shoes. | [`characters/modern/maharaja.js`](../characters/modern/maharaja.js) | 1.5 |
| <a href="../characters/modern/maharani.js"><img src="https://charai.dev/docs/img/characters/maharani.png" width="260" alt="Maharani"></a> | <a id="maharani"></a>**Maharani**<br>`maharani` | A graceful queen in a red sari with a gold border: green blouse, forehead jewel, nose ring, gold necklace and bangles. | [`characters/modern/maharani.js`](../characters/modern/maharani.js) | 1.3 |
| <a href="../characters/modern/dadi.js"><img src="https://charai.dev/docs/img/characters/dadi.png" width="260" alt="Indian grandmother"></a> | <a id="dadi"></a>**Indian grandmother**<br>`dadi` | A small grandmother with a grey bun and big round glasses: white sari with a blue border, blue blouse and a walking stick. | [`characters/modern/dadi.js`](../characters/modern/dadi.js) | 1.3 |
| <a href="../characters/modern/chaiwala.js"><img src="https://charai.dev/docs/img/characters/chaiwala.png" width="260" alt="Tea seller"></a> | <a id="chaiwala"></a>**Tea seller**<br>`chaiwala` | A smiling tea seller with a black quiff and a moustache: long light-blue kurta, red scarf, sandals and a steel kettle. | [`characters/modern/chaiwala.js`](../characters/modern/chaiwala.js) | 1.3 |
| <a href="../characters/modern/kisan.js"><img src="https://charai.dev/docs/img/characters/kisan.png" width="260" alt="Farmer"></a> | <a id="kisan"></a>**Farmer**<br>`kisan` | An old farmer with a white moustache and a red turban: white kurta and dhoti, curled leather shoes and a bamboo staff. | [`characters/modern/kisan.js`](../characters/modern/kisan.js) | 1.3 |
| <a href="../characters/modern/priya.js"><img src="https://charai.dev/docs/img/characters/priya.png" width="260" alt="Schoolgirl"></a> | <a id="priya"></a>**Schoolgirl**<br>`priya` | A bright girl with a long black braid: yellow dotted kurta, teal trousers, pink scarf, bangles and pink curled shoes. | [`characters/modern/priya.js`](../characters/modern/priya.js) | 1.3 |
| <a href="../characters/modern/dulhan.js"><img src="https://charai.dev/docs/img/characters/dulhan.png" width="260" alt="Bride"></a> | <a id="dulhan"></a>**Bride**<br>`dulhan` | A bride in an orange-red sari with a pink stole: red flowers round her bun, forehead jewel, nose ring and green bangles. | [`characters/modern/dulhan.js`](../characters/modern/dulhan.js) | 1.5 |
| <a href="../characters/modern/dulha.js"><img src="https://charai.dev/docs/img/characters/dulha.png" width="260" alt="Groom"></a> | <a id="dulha"></a>**Groom**<br>`dulha` | A groom with a short black beard: long mustard kurta with cream cuffs, pink cloth over one shoulder and a pink dhoti. | [`characters/modern/dulha.js`](../characters/modern/dulha.js) | 1.3 |
| <a href="../characters/modern/veer.js"><img src="https://charai.dev/docs/img/characters/veer.png" width="260" alt="Archer king"></a> | <a id="veer"></a>**Archer king**<br>`veer` | A tall warrior king with a curled moustache and a sunburst crown: purple stole, white dhoti, golden bow and a quiver. | [`characters/modern/veer.js`](../characters/modern/veer.js) | 1.6 |

### Hindu gods and epic heroes

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/krishna.js"><img src="https://charai.dev/docs/img/characters/krishna.png" width="260" alt="Krishna"></a> | <a id="krishna"></a>**Krishna**<br>`krishna` | Krishna with blue skin and dark curls: gold crown with a peacock feather, yellow dhoti, long flower garland and a flute. | [`characters/modern/krishna.js`](../characters/modern/krishna.js) | 1.5 |
| <a href="../characters/modern/littlekrishna.js"><img src="https://charai.dev/docs/img/characters/littlekrishna.png" width="260" alt="Little Krishna"></a> | <a id="littlekrishna"></a>**Little Krishna**<br>`littlekrishna` | Krishna as a small child: dark curls with a peacock feather, gold circlet, orange dhoti, beads and anklets. | [`characters/modern/littlekrishna.js`](../characters/modern/littlekrishna.js) | 1.4 |
| <a href="../characters/modern/balram.js"><img src="https://charai.dev/docs/img/characters/balram.png" width="260" alt="Balaram"></a> | <a id="balram"></a>**Balaram**<br>`balram` | Balaram, the strong elder brother of Krishna: gold crown, coral stole, blue dhoti and a wooden plough on his shoulder. | [`characters/modern/balram.js`](../characters/modern/balram.js) | 1.4 |
| <a href="../characters/modern/rama.js"><img src="https://charai.dev/docs/img/characters/rama.png" width="260" alt="Rama"></a> | <a id="rama"></a>**Rama**<br>`rama` | Rama with blue skin and a high bun: orange shoulder cloth and dhoti, gold bangles, a bow and a quiver. | [`characters/modern/rama.js`](../characters/modern/rama.js) | 1.4 |
| <a href="../characters/modern/sita.js"><img src="https://charai.dev/docs/img/characters/sita.png" width="260" alt="Sita"></a> | <a id="sita"></a>**Sita**<br>`sita` | Sita in a green sari with a gold border: white flowers round her bun, forehead jewel, nose ring and gold bangles. | [`characters/modern/sita.js`](../characters/modern/sita.js) | 1.4 |
| <a href="../characters/modern/lakshman.js"><img src="https://charai.dev/docs/img/characters/lakshman.png" width="260" alt="Lakshman"></a> | <a id="lakshman"></a>**Lakshman**<br>`lakshman` | Lakshman, the loyal brother of Rama: high bun, orange stole, red dhoti, a bow and a green quiver. | [`characters/modern/lakshman.js`](../characters/modern/lakshman.js) | 1.4 |
| <a href="../characters/modern/hanuman.js"><img src="https://charai.dev/docs/img/characters/hanuman.png" width="260" alt="Hanuman"></a> | <a id="hanuman"></a>**Hanuman**<br>`hanuman` | Hanuman, strong and kind, with a pale mouth area and a long curling tail: gold crown, red waistcloth and a golden mace. | [`characters/modern/hanuman.js`](../characters/modern/hanuman.js) | 1.5 |
| <a href="../characters/modern/balhanuman.js"><img src="https://charai.dev/docs/img/characters/balhanuman.png" width="260" alt="Little Hanuman"></a> | <a id="balhanuman"></a>**Little Hanuman**<br>`balhanuman` | Hanuman as a cheerful child: brown hair in a beaded bun, big eyes, orange dhoti, gold bracers and a curled tail. | [`characters/modern/balhanuman.js`](../characters/modern/balhanuman.js) | 1.4 |
| <a href="../characters/modern/shiva.js"><img src="https://charai.dev/docs/img/characters/shiva.png" width="260" alt="Shiva"></a> | <a id="shiva"></a>**Shiva**<br>`shiva` | Shiva with blue-grey skin and a third eye: moon and a stream of water in his matted hair, a snake, tiger skin and a trident. | [`characters/modern/shiva.js`](../characters/modern/shiva.js) | 1.4 |
| <a href="../characters/modern/parvati.js"><img src="https://charai.dev/docs/img/characters/parvati.png" width="260" alt="Parvati"></a> | <a id="parvati"></a>**Parvati**<br>`parvati` | Parvati in a magenta sari over a green blouse: gold crown, long braid, nose ring and a pink lotus in her hand. | [`characters/modern/parvati.js`](../characters/modern/parvati.js) | 1.5 |
| <a href="../characters/modern/ganesha.js"><img src="https://charai.dev/docs/img/characters/ganesha.png" width="260" alt="Ganesha"></a> | <a id="ganesha"></a>**Ganesha**<br>`ganesha` | Ganesha with an elephant head, one broken tusk and four arms: gold crown, red stole, lotus, axe and a bowl of sweets. | [`characters/modern/ganesha.js`](../characters/modern/ganesha.js) | 1.5 |
| <a href="../characters/modern/kartikeya.js"><img src="https://charai.dev/docs/img/characters/kartikeya.png" width="260" alt="Kartikeya"></a> | <a id="kartikeya"></a>**Kartikeya**<br>`kartikeya` | Kartikeya, the young warrior god, with dark curls: gold crown with a peacock feather, green waistcloth, red dhoti and a spear. | [`characters/modern/kartikeya.js`](../characters/modern/kartikeya.js) | 1.4 |
| <a href="../characters/modern/vishnu.js"><img src="https://charai.dev/docs/img/characters/vishnu.png" width="260" alt="Vishnu"></a> | <a id="vishnu"></a>**Vishnu**<br>`vishnu` | Vishnu with blue skin and four arms: tall gold crown, long garland, yellow dhoti, conch, discus and mace. | [`characters/modern/vishnu.js`](../characters/modern/vishnu.js) | 1.6 |
| <a href="../characters/modern/lakshmi.js"><img src="https://charai.dev/docs/img/characters/lakshmi.png" width="260" alt="Lakshmi"></a> | <a id="lakshmi"></a>**Lakshmi**<br>`lakshmi` | Lakshmi with four arms and a golden light behind her: gold crown, red sari, two lotuses and a pot of gold coins. | [`characters/modern/lakshmi.js`](../characters/modern/lakshmi.js) | 1.6 |
| <a href="../characters/modern/brahma.js"><img src="https://charai.dev/docs/img/characters/brahma.png" width="260" alt="Brahma"></a> | <a id="brahma"></a>**Brahma**<br>`brahma` | Brahma with three white-bearded faces and four arms: gold crowns, red stole, white dhoti, lotus, scripture and a gold pot. | [`characters/modern/brahma.js`](../characters/modern/brahma.js) | 1.6 |
| <a href="../characters/modern/saraswati.js"><img src="https://charai.dev/docs/img/characters/saraswati.png" width="260" alt="Saraswati"></a> | <a id="saraswati"></a>**Saraswati**<br>`saraswati` | Saraswati with four arms in a white sari with a blue hem: white flowers in her long hair, a veena, a scripture and prayer beads. | [`characters/modern/saraswati.js`](../characters/modern/saraswati.js) | 1.5 |
| <a href="../characters/modern/durga.js"><img src="https://charai.dev/docs/img/characters/durga.png" width="260" alt="Durga"></a> | <a id="durga"></a>**Durga**<br>`durga` | Durga with eight arms: tall gold crown, third eye, red sari and a garland, with trident, sword, discus, mace, conch, lotus and shield. | [`characters/modern/durga.js`](../characters/modern/durga.js) | 1.8 |
| <a href="../characters/modern/kali.js"><img src="https://charai.dev/docs/img/characters/kali.png" width="260" alt="Kali"></a> | <a id="kali"></a>**Kali**<br>`kali` | Kali with deep blue skin, a third eye and four arms: dark curls, wine-red sari, long red flower garland, sword and trident. | [`characters/modern/kali.js`](../characters/modern/kali.js) | 1.6 |
| <a href="../characters/modern/surya.js"><img src="https://charai.dev/docs/img/characters/surya.png" width="260" alt="Surya"></a> | <a id="surya"></a>**Surya**<br>`surya` | Surya, the sun god, with four arms and a sunburst crown: golden light behind his head, red shoulder cloth, yellow dhoti and two lotuses. | [`characters/modern/surya.js`](../characters/modern/surya.js) | 1.6 |
| <a href="../characters/modern/kubera.js"><img src="https://charai.dev/docs/img/characters/kubera.png" width="260" alt="Kubera"></a> | <a id="kubera"></a>**Kubera**<br>`kubera` | Kubera, the round god of wealth, with a curled moustache: gold crown, red stole, green dhoti, a garland and a pot of gold coins. | [`characters/modern/kubera.js`](../characters/modern/kubera.js) | 1.6 |
| <a href="../characters/modern/narasimha.js"><img src="https://charai.dev/docs/img/characters/narasimha.png" width="260" alt="Narasimha"></a> | <a id="narasimha"></a>**Narasimha**<br>`narasimha` | Narasimha with a lion head and mane and four arms: gold crown, garland, orange dhoti, discus and conch. | [`characters/modern/narasimha.js`](../characters/modern/narasimha.js) | 2.4 |

### American legends

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/unclesam.js"><img src="https://charai.dev/docs/img/characters/unclesam.png" width="260" alt="Uncle Sam"></a> | <a id="unclesam"></a>**Uncle Sam**<br>`unclesam` | A tall, lean Uncle Sam with a white goatee: striped top hat with stars, navy tailcoat and striped trousers. | [`characters/modern/unclesam.js`](../characters/modern/unclesam.js) | 1.4 |
| <a href="../characters/modern/ladyliberty.js"><img src="https://charai.dev/docs/img/characters/ladyliberty.png" width="260" alt="Lady Liberty"></a> | <a id="ladyliberty"></a>**Lady Liberty**<br>`ladyliberty` | Lady Liberty come alive, green all over: rayed crown, long gown, a tablet in one arm and her torch held high. | [`characters/modern/ladyliberty.js`](../characters/modern/ladyliberty.js) | 1.4 |
| <a href="../characters/modern/paulbunyan.js"><img src="https://charai.dev/docs/img/characters/paulbunyan.png" width="260" alt="Paul Bunyan"></a> | <a id="paulbunyan"></a>**Paul Bunyan**<br>`paulbunyan` | A giant lumberjack with a huge dark beard: yellow knit cap, red plaid shirt, braces, jeans and a long axe. | [`characters/modern/paulbunyan.js`](../characters/modern/paulbunyan.js) | 1.4 |
| <a href="../characters/modern/headlesshorseman.js"><img src="https://charai.dev/docs/img/characters/headlesshorseman.png" width="260" alt="Headless Horseman"></a> | <a id="headlesshorseman"></a>**Headless Horseman**<br>`headlesshorseman` | A rider with no head, only mist and embers above a high collar: plum coat, long cape and a glowing pumpkin in the hand. | [`characters/modern/headlesshorseman.js`](../characters/modern/headlesshorseman.js) | 1.3 |
| <a href="../characters/modern/johnhenry.js"><img src="https://charai.dev/docs/img/characters/johnhenry.png" width="260" alt="John Henry"></a> | <a id="johnhenry"></a>**John Henry**<br>`johnhenry` | The powerful railroad hero: sand work shirt with rolled sleeves, braces, red neckerchief and a steel hammer. | [`characters/modern/johnhenry.js`](../characters/modern/johnhenry.js) | 1.4 |
| <a href="../characters/modern/johnnyappleseed.js"><img src="https://charai.dev/docs/img/characters/johnnyappleseed.png" width="260" alt="Johnny Appleseed"></a> | <a id="johnnyappleseed"></a>**Johnny Appleseed**<br>`johnnyappleseed` | A merry barefoot wanderer with a tin pot for a hat: patched shirt, rolled green trousers and a sack over the shoulder. | [`characters/modern/johnnyappleseed.js`](../characters/modern/johnnyappleseed.js) | 1.3 |
| <a href="../characters/modern/pecosbill.js"><img src="https://charai.dev/docs/img/characters/pecosbill.png" width="260" alt="Pecos Bill"></a> | <a id="pecosbill"></a>**Pecos Bill**<br>`pecosbill` | A tall-tale cowboy with a ginger moustache: pale hat, turquoise shirt, fringed chaps and a lasso. | [`characters/modern/pecosbill.js`](../characters/modern/pecosbill.js) | 1.5 |
| <a href="../characters/modern/ripvanwinkle.js"><img src="https://charai.dev/docs/img/characters/ripvanwinkle.png" width="260" alt="Rip Van Winkle"></a> | <a id="ripvanwinkle"></a>**Rip Van Winkle**<br>`ripvanwinkle` | An old sleeper with a grey beard down to his belt: floppy hat, patched green coat and a walking stick. | [`characters/modern/ripvanwinkle.js`](../characters/modern/ripvanwinkle.js) | 1.4 |

### American storybooks

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/dorothy.js"><img src="https://charai.dev/docs/img/characters/dorothy.png" width="260" alt="Dorothy"></a> | <a id="dorothy"></a>**Dorothy**<br>`dorothy` | Dorothy as the 1900 book tells it: pink sunbonnet, two plaits, blue gingham dress, silver shoes and a basket. | [`characters/modern/dorothy.js`](../characters/modern/dorothy.js) | 1.4 |
| <a href="../characters/modern/scarecrow.js"><img src="https://charai.dev/docs/img/characters/scarecrow.png" width="260" alt="Scarecrow"></a> | <a id="scarecrow"></a>**Scarecrow**<br>`scarecrow` | The Scarecrow of the book: painted sack face, pointed blue hat, patched blue clothes and straw at every hem. | [`characters/modern/scarecrow.js`](../characters/modern/scarecrow.js) | 1.3 |
| <a href="../characters/modern/tinwoodman.js"><img src="https://charai.dev/docs/img/characters/tinwoodman.png" width="260" alt="Tin Woodman"></a> | <a id="tinwoodman"></a>**Tin Woodman**<br>`tinwoodman` | The Tin Woodman of the book: round riveted head, funnel hat, barrel body with a red heart, and an axe. | [`characters/modern/tinwoodman.js`](../characters/modern/tinwoodman.js) | 1.1 |
| <a href="../characters/modern/cowardlylion.js"><img src="https://charai.dev/docs/img/characters/cowardlylion.png" width="260" alt="Cowardly Lion"></a> | <a id="cowardlylion"></a>**Cowardly Lion**<br>`cowardlylion` | An upright lion with a great golden mane, worried brows, a green waistcoat and a long tail. | [`characters/modern/cowardlylion.js`](../characters/modern/cowardlylion.js) | 2.0 |
| <a href="../characters/modern/wickedwitch.js"><img src="https://charai.dev/docs/img/characters/wickedwitch.png" width="260" alt="Wicked Witch of the West"></a> | <a id="wickedwitch"></a>**Wicked Witch of the West**<br>`wickedwitch` | The old witch of the book, with one eye and a patch: tall yellow hat, grey plaits, mustard coat and an umbrella. | [`characters/modern/wickedwitch.js`](../characters/modern/wickedwitch.js) | 1.5 |
| <a href="../characters/modern/tomsawyer.js"><img src="https://charai.dev/docs/img/characters/tomsawyer.png" width="260" alt="Tom Sawyer"></a> | <a id="tomsawyer"></a>**Tom Sawyer**<br>`tomsawyer` | A freckled barefoot boy in a straw hat: cream shirt, one brace, rolled trousers and a dripping paintbrush. | [`characters/modern/tomsawyer.js`](../characters/modern/tomsawyer.js) | 1.3 |
| <a href="../characters/modern/huckfinn.js"><img src="https://charai.dev/docs/img/characters/huckfinn.png" width="260" alt="Huckleberry Finn"></a> | <a id="huckfinn"></a>**Huckleberry Finn**<br>`huckfinn` | A thin barefoot boy in a ragged straw hat and a torn blue shirt, with a fishing rod over the shoulder. | [`characters/modern/huckfinn.js`](../characters/modern/huckfinn.js) | 1.4 |

### People from American history

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/lincoln.js"><img src="https://charai.dev/docs/img/characters/lincoln.png" width="260" alt="Abraham Lincoln"></a> | <a id="lincoln"></a>**Abraham Lincoln**<br>`lincoln` | A very tall, thin Lincoln with a chin beard: black top hat, long black coat, bow tie and watch chain. | [`characters/modern/lincoln.js`](../characters/modern/lincoln.js) | 1.4 |
| <a href="../characters/modern/washington.js"><img src="https://charai.dev/docs/img/characters/washington.png" width="260" alt="George Washington"></a> | <a id="washington"></a>**George Washington**<br>`washington` | Washington with white rolled hair: black tricorn, navy coat with cream facings, cream breeches and tall boots. | [`characters/modern/washington.js`](../characters/modern/washington.js) | 1.3 |
| <a href="../characters/modern/benfranklin.js"><img src="https://charai.dev/docs/img/characters/benfranklin.png" width="260" alt="Benjamin Franklin"></a> | <a id="benfranklin"></a>**Benjamin Franklin**<br>`benfranklin` | A stout Franklin with long grey hair and round glasses: brown coat, lace collar and a kite with a key. | [`characters/modern/benfranklin.js`](../characters/modern/benfranklin.js) | 1.3 |
| <a href="../characters/modern/harriettubman.js"><img src="https://charai.dev/docs/img/characters/harriettubman.png" width="260" alt="Harriet Tubman"></a> | <a id="harriettubman"></a>**Harriet Tubman**<br>`harriettubman` | A short, strong Harriet Tubman: red headwrap, ochre shawl, plum dress, boots and a lantern to lead the way. | [`characters/modern/harriettubman.js`](../characters/modern/harriettubman.js) | 1.4 |
| <a href="../characters/modern/annieoakley.js"><img src="https://charai.dev/docs/img/characters/annieoakley.png" width="260" alt="Annie Oakley"></a> | <a id="annieoakley"></a>**Annie Oakley**<br>`annieoakley` | The famous show star with long dark waves: wide hat with a star, fringed brown jacket and skirt, and a row of medals. | [`characters/modern/annieoakley.js`](../characters/modern/annieoakley.js) | 1.4 |
| <a href="../characters/modern/ameliaearhart.js"><img src="https://charai.dev/docs/img/characters/ameliaearhart.png" width="260" alt="Amelia Earhart"></a> | <a id="ameliaearhart"></a>**Amelia Earhart**<br>`ameliaearhart` | The pilot with freckles and short light hair: flying cap with goggles, leather jacket, white scarf and tall boots. | [`characters/modern/ameliaearhart.js`](../characters/modern/ameliaearhart.js) | 1.4 |

### Everyday America

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/quarterback.js"><img src="https://charai.dev/docs/img/characters/quarterback.png" width="260" alt="Quarterback"></a> | <a id="quarterback"></a>**Quarterback**<br>`quarterback` | A football player with wide pads: teal and orange helmet and number 12 shirt, cream trousers and a football. | [`characters/modern/quarterback.js`](../characters/modern/quarterback.js) | 1.3 |
| <a href="../characters/modern/cheerleader.js"><img src="https://charai.dev/docs/img/characters/cheerleader.png" width="260" alt="Cheerleader"></a> | <a id="cheerleader"></a>**Cheerleader**<br>`cheerleader` | A cheerleader with blonde pigtails and a bow: violet and yellow outfit, pleated skirt and two pompoms. | [`characters/modern/cheerleader.js`](../characters/modern/cheerleader.js) | 1.3 |
| <a href="../characters/modern/basketballstar.js"><img src="https://charai.dev/docs/img/characters/basketballstar.png" width="260" alt="Basketball star"></a> | <a id="basketballstar"></a>**Basketball star**<br>`basketballstar` | A very tall player with a white headband: orange-red number 7 kit, long shorts and a basketball. | [`characters/modern/basketballstar.js`](../characters/modern/basketballstar.js) | 1.4 |
| <a href="../characters/modern/baseballplayer.js"><img src="https://charai.dev/docs/img/characters/baseballplayer.png" width="260" alt="Baseball player"></a> | <a id="baseballplayer"></a>**Baseball player**<br>`baseballplayer` | A baseball player in a cream kit with navy pinstripes and number 21, with a navy cap and a bat. | [`characters/modern/baseballplayer.js`](../characters/modern/baseballplayer.js) | 1.4 |
| <a href="../characters/modern/cowgirl.js"><img src="https://charai.dev/docs/img/characters/cowgirl.png" width="260" alt="Cowgirl"></a> | <a id="cowgirl"></a>**Cowgirl**<br>`cowgirl` | A cowgirl with a long red plait: coral hat, shirt and boots, blue jeans and a lasso. | [`characters/modern/cowgirl.js`](../characters/modern/cowgirl.js) | 1.5 |
| <a href="../characters/modern/waitress.js"><img src="https://charai.dev/docs/img/characters/waitress.png" width="260" alt="Diner waitress"></a> | <a id="waitress"></a>**Diner waitress**<br>`waitress` | A diner waitress with dark curls: mint dress, white apron, paper cap and a tray with a burger and a milkshake. | [`characters/modern/waitress.js`](../characters/modern/waitress.js) | 1.4 |
| <a href="../characters/modern/biker.js"><img src="https://charai.dev/docs/img/characters/biker.png" width="260" alt="Biker"></a> | <a id="biker"></a>**Biker**<br>`biker` | A big, gentle biker: red dotted bandana, sunglasses, braided grey beard, black vest and anchor tattoos. | [`characters/modern/biker.js`](../characters/modern/biker.js) | 1.4 |
| <a href="../characters/modern/jazztrumpeter.js"><img src="https://charai.dev/docs/img/characters/jazztrumpeter.png" width="260" alt="Jazz trumpeter"></a> | <a id="jazztrumpeter"></a>**Jazz trumpeter**<br>`jazztrumpeter` | A jazz musician in a burgundy suit: small-brim hat, bow tie, a handkerchief and a shining trumpet. | [`characters/modern/jazztrumpeter.js`](../characters/modern/jazztrumpeter.js) | 1.4 |
| <a href="../characters/modern/factoryworker.js"><img src="https://charai.dev/docs/img/characters/factoryworker.png" width="260" alt="Factory woman"></a> | <a id="factoryworker"></a>**Factory woman**<br>`factoryworker` | A 1940s factory worker: red dotted headscarf, dark curls, blue shirt with rolled sleeves and a big wrench. | [`characters/modern/factoryworker.js`](../characters/modern/factoryworker.js) | 1.3 |

### Heroes and mysteries

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/starshield.js"><img src="https://charai.dev/docs/img/characters/starshield.png" width="260" alt="Star-shield hero"></a> | <a id="starshield"></a>**Star-shield hero**<br>`starshield` | A hero in a cream, burgundy and teal suit: winged helmet, striped gloves and a tall shield with a gold star. | [`characters/modern/starshield.js`](../characters/modern/starshield.js) | 1.3 |
| <a href="../characters/modern/flightinventor.js"><img src="https://charai.dev/docs/img/characters/flightinventor.png" width="260" alt="Flying-armour inventor"></a> | <a id="flightinventor"></a>**Flying-armour inventor**<br>`flightinventor` | An inventor in teal and copper armour she built herself: raised visor, a light in the chest and a wrench. | [`characters/modern/flightinventor.js`](../characters/modern/flightinventor.js) | 1.2 |
| <a href="../characters/modern/wallclimber.js"><img src="https://charai.dev/docs/img/characters/wallclimber.png" width="260" alt="Gecko hero"></a> | <a id="wallclimber"></a>**Gecko hero**<br>`wallclimber` | A teenage hero in a lime scale suit, with big orange goggles, dark grip gloves and a gecko tail. | [`characters/modern/wallclimber.js`](../characters/modern/wallclimber.js) | 1.2 |
| <a href="../characters/modern/lavagiant.js"><img src="https://charai.dev/docs/img/characters/lavagiant.png" width="260" alt="Lava giant"></a> | <a id="lavagiant"></a>**Lava giant**<br>`lavagiant` | A huge angry giant of dark stone with glowing cracks, hair of flame, small tusks and rust-red shorts. | [`characters/modern/lavagiant.js`](../characters/modern/lavagiant.js) | 1.1 |
| <a href="../characters/modern/sailortoon.js"><img src="https://charai.dev/docs/img/characters/sailortoon.png" width="260" alt="1930s cartoon sailor"></a> | <a id="sailortoon"></a>**1930s cartoon sailor**<br>`sailortoon` | A black-and-cream sailor like an old cartoon: round sailor cap, striped shirt, white gloves and wide trousers. | [`characters/modern/sailortoon.js`](../characters/modern/sailortoon.js) | 1.3 |
| <a href="../characters/modern/bigfoot.js"><img src="https://charai.dev/docs/img/characters/bigfoot.png" width="260" alt="Bigfoot"></a> | <a id="bigfoot"></a>**Bigfoot**<br>`bigfoot` | A shy forest giant with shaggy red-brown fur from head to ankle and very big bare feet. | [`characters/modern/bigfoot.js`](../characters/modern/bigfoot.js) | 1.1 |
| <a href="../characters/modern/greyalien.js"><img src="https://charai.dev/docs/img/characters/greyalien.png" width="260" alt="Grey alien"></a> | <a id="greyalien"></a>**Grey alien**<br>`greyalien` | A small, thin alien with smooth grey skin, a very big head, huge black eyes and a silver suit. | [`characters/modern/greyalien.js`](../characters/modern/greyalien.js) | 1.1 |
| <a href="../characters/modern/mothman.js"><img src="https://charai.dev/docs/img/characters/mothman.png" width="260" alt="Mothman"></a> | <a id="mothman"></a>**Mothman**<br>`mothman` | A tall, quiet night figure with glowing red eyes, feathery antennae, a pale ruff and folded moth wings. | [`characters/modern/mothman.js`](../characters/modern/mothman.js) | 1.0 |

### Stick people

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/stickman.js"><img src="https://charai.dev/docs/img/characters/stickman.png" width="260" alt="Stick man"></a> | <a id="stickman"></a>**Stick man**<br>`stickman` | The classic: a white round head with big eyes, three hairs and thin black lines for everything else. | [`characters/modern/stickman.js`](../characters/modern/stickman.js) | 0.6 |
| <a href="../characters/modern/stickwoman.js"><img src="https://charai.dev/docs/img/characters/stickwoman.png" width="260" alt="Stick woman"></a> | <a id="stickwoman"></a>**Stick woman**<br>`stickwoman` | A cheerful woman with long brown hair, red lips and an orange dress on thin black legs. | [`characters/modern/stickwoman.js`](../characters/modern/stickwoman.js) | 0.8 |
| <a href="../characters/modern/stickdad.js"><img src="https://charai.dev/docs/img/characters/stickdad.png" width="260" alt="Stick dad"></a> | <a id="stickdad"></a>**Stick dad**<br>`stickdad` | A calm dad with round glasses and a moustache: light-blue shirt, red tie and brown trousers. | [`characters/modern/stickdad.js`](../characters/modern/stickdad.js) | 0.9 |
| <a href="../characters/modern/stickcool.js"><img src="https://charai.dev/docs/img/characters/stickcool.png" width="260" alt="Cool stick man"></a> | <a id="stickcool"></a>**Cool stick man**<br>`stickcool` | A relaxed figure with an oval white body, black curls, sunglasses and teal sneakers. | [`characters/modern/stickcool.js`](../characters/modern/stickcool.js) | 0.7 |
| <a href="../characters/modern/stickboy.js"><img src="https://charai.dev/docs/img/characters/stickboy.png" width="260" alt="Stick boy"></a> | <a id="stickboy"></a>**Stick boy**<br>`stickboy` | A lively boy with spiky brown hair: striped blue T-shirt, dark shorts and red sneakers. | [`characters/modern/stickboy.js`](../characters/modern/stickboy.js) | 0.8 |
| <a href="../characters/modern/stickgirl.js"><img src="https://charai.dev/docs/img/characters/stickgirl.png" width="260" alt="Stick girl"></a> | <a id="stickgirl"></a>**Stick girl**<br>`stickgirl` | A small girl with blonde pigtails, a pink dotted dress and purple shoes. | [`characters/modern/stickgirl.js`](../characters/modern/stickgirl.js) | 0.9 |
| <a href="../characters/modern/stickgrandpa.js"><img src="https://charai.dev/docs/img/characters/stickgrandpa.png" width="260" alt="Stick grandpa"></a> | <a id="stickgrandpa"></a>**Stick grandpa**<br>`stickgrandpa` | An old man with a white beard and round glasses: green cardigan, brown trousers and a walking stick. | [`characters/modern/stickgrandpa.js`](../characters/modern/stickgrandpa.js) | 0.8 |
| <a href="../characters/modern/stickgrandma.js"><img src="https://charai.dev/docs/img/characters/stickgrandma.png" width="260" alt="Stick grandma"></a> | <a id="stickgrandma"></a>**Stick grandma**<br>`stickgrandma` | An old woman with a grey bun and round glasses: long purple dress and a yellow scarf. | [`characters/modern/stickgrandma.js`](../characters/modern/stickgrandma.js) | 0.9 |
| <a href="../characters/modern/stickgamer.js"><img src="https://charai.dev/docs/img/characters/stickgamer.png" width="260" alt="Stick gamer"></a> | <a id="stickgamer"></a>**Stick gamer**<br>`stickgamer` | A teenager with green eyes and big headphones: green hoodie, dark trousers and white sneakers. | [`characters/modern/stickgamer.js`](../characters/modern/stickgamer.js) | 0.9 |
| <a href="../characters/modern/stickskater.js"><img src="https://charai.dev/docs/img/characters/stickskater.png" width="260" alt="Stick skater"></a> | <a id="stickskater"></a>**Stick skater**<br>`stickskater` | A teenager with an orange bob under a blue beanie: yellow T-shirt with a bolt, shorts and a red skateboard. | [`characters/modern/stickskater.js`](../characters/modern/stickskater.js) | 1.0 |

### Stick jobs and heroes

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/stickboss.js"><img src="https://charai.dev/docs/img/characters/stickboss.png" width="260" alt="Stick boss"></a> | <a id="stickboss"></a>**Stick boss**<br>`stickboss` | A serious boss with side-swept black hair: dark-blue suit, white shirt and red tie. | [`characters/modern/stickboss.js`](../characters/modern/stickboss.js) | 0.9 |
| <a href="../characters/modern/stickdoctor.js"><img src="https://charai.dev/docs/img/characters/stickdoctor.png" width="260" alt="Stick doctor"></a> | <a id="stickdoctor"></a>**Stick doctor**<br>`stickdoctor` | A friendly doctor with a dark bun: long white coat with a red cross over teal trousers. | [`characters/modern/stickdoctor.js`](../characters/modern/stickdoctor.js) | 0.9 |
| <a href="../characters/modern/stickchef.js"><img src="https://charai.dev/docs/img/characters/stickchef.png" width="260" alt="Stick chef"></a> | <a id="stickchef"></a>**Stick chef**<br>`stickchef` | A jolly chef with a brown moustache: tall white hat, white jacket and red neckerchief. | [`characters/modern/stickchef.js`](../characters/modern/stickchef.js) | 0.9 |
| <a href="../characters/modern/stickbuilder.js"><img src="https://charai.dev/docs/img/characters/stickbuilder.png" width="260" alt="Stick builder"></a> | <a id="stickbuilder"></a>**Stick builder**<br>`stickbuilder` | A builder with a ponytail under a yellow helmet: orange striped vest, blue trousers and brown boots. | [`characters/modern/stickbuilder.js`](../characters/modern/stickbuilder.js) | 0.9 |
| <a href="../characters/modern/stickgraduate.js"><img src="https://charai.dev/docs/img/characters/stickgraduate.png" width="260" alt="Stick graduate"></a> | <a id="stickgraduate"></a>**Stick graduate**<br>`stickgraduate` | A happy graduate with a dark bob: navy gown and a square cap with a gold tassel. | [`characters/modern/stickgraduate.js`](../characters/modern/stickgraduate.js) | 0.9 |
| <a href="../characters/modern/stickrocker.js"><img src="https://charai.dev/docs/img/characters/stickrocker.png" width="260" alt="Stick rocker"></a> | <a id="stickrocker"></a>**Stick rocker**<br>`stickrocker` | A rocker with spiky pink hair: black top with a bolt, red skirt, boots and an orange guitar. | [`characters/modern/stickrocker.js`](../characters/modern/stickrocker.js) | 0.9 |
| <a href="../characters/modern/stickhero.js"><img src="https://charai.dev/docs/img/characters/stickhero.png" width="260" alt="Stick hero"></a> | <a id="stickhero"></a>**Stick hero**<br>`stickhero` | A hero with a dark quiff: green suit with a gold star and belt, orange boots and cape. | [`characters/modern/stickhero.js`](../characters/modern/stickhero.js) | 0.9 |
| <a href="../characters/modern/stickqueen.js"><img src="https://charai.dev/docs/img/characters/stickqueen.png" width="260" alt="Stick queen"></a> | <a id="stickqueen"></a>**Stick queen**<br>`stickqueen` | A queen with brown curls: gold crown, long purple gown and a crimson cape. | [`characters/modern/stickqueen.js`](../characters/modern/stickqueen.js) | 0.9 |
| <a href="../characters/modern/stickmuscle.js"><img src="https://charai.dev/docs/img/characters/stickmuscle.png" width="260" alt="Stick muscle man"></a> | <a id="stickmuscle"></a>**Stick muscle man**<br>`stickmuscle` | A huge muscle man on thin legs, with a red mohawk, angry brows and blue shorts. | [`characters/modern/stickmuscle.js`](../characters/modern/stickmuscle.js) | 0.7 |
| <a href="../characters/modern/stickchamp.js"><img src="https://charai.dev/docs/img/characters/stickchamp.png" width="260" alt="Stick champion"></a> | <a id="stickchamp"></a>**Stick champion**<br>`stickchamp` | A strong woman with a copper ponytail: teal headband, teal sports top and dark shorts. | [`characters/modern/stickchamp.js`](../characters/modern/stickchamp.js) | 0.8 |

### Solid figures and big-eyed cartoons

| Picture | Name | What it is | File | KB |
| --- | --- | --- | --- | ---: |
| <a href="../characters/modern/stickninja.js"><img src="https://charai.dev/docs/img/characters/stickninja.png" width="260" alt="Stick ninja"></a> | <a id="stickninja"></a>**Stick ninja**<br>`stickninja` | A solid black fighter with big white eyes, a teal headband and a teal belt. | [`characters/modern/stickninja.js`](../characters/modern/stickninja.js) | 0.7 |
| <a href="../characters/modern/stickfighter.js"><img src="https://charai.dev/docs/img/characters/stickfighter.png" width="260" alt="Stick fighter"></a> | <a id="stickfighter"></a>**Stick fighter**<br>`stickfighter` | A solid black fighter with a crimson ponytail, eyelashes and a yellow belt. | [`characters/modern/stickfighter.js`](../characters/modern/stickfighter.js) | 0.7 |
| <a href="../characters/modern/stickshadow.js"><img src="https://charai.dev/docs/img/characters/stickshadow.png" width="260" alt="Grinning shadow"></a> | <a id="stickshadow"></a>**Grinning shadow**<br>`stickshadow` | A solid black prankster with glowing mint eyes and a toothy grin: purple beanie, white gloves and sneakers. | [`characters/modern/stickshadow.js`](../characters/modern/stickshadow.js) | 0.8 |
| <a href="../characters/modern/stickblue.js"><img src="https://charai.dev/docs/img/characters/stickblue.png" width="260" alt="Blue stick man"></a> | <a id="stickblue"></a>**Blue stick man**<br>`stickblue` | A solid blue figure with a yellow quiff and a white smile. | [`characters/modern/stickblue.js`](../characters/modern/stickblue.js) | 0.7 |
| <a href="../characters/modern/toonmax.js"><img src="https://charai.dev/docs/img/characters/toonmax.png" width="260" alt="Max"></a> | <a id="toonmax"></a>**Max**<br>`toonmax` | A cheerful cartoon man with huge blue eyes, brown hair, a red headband and a blue top. | [`characters/modern/toonmax.js`](../characters/modern/toonmax.js) | 0.8 |
| <a href="../characters/modern/toongus.js"><img src="https://charai.dev/docs/img/characters/toongus.png" width="260" alt="Gus"></a> | <a id="toongus"></a>**Gus**<br>`toongus` | A grumpy cartoon man with huge eyes and a brown moustache: green cap and a red top. | [`characters/modern/toongus.js`](../characters/modern/toongus.js) | 0.8 |
| <a href="../characters/modern/toonrita.js"><img src="https://charai.dev/docs/img/characters/toonrita.png" width="260" alt="Rita"></a> | <a id="toonrita"></a>**Rita**<br>`toonrita` | A bright cartoon woman with huge brown eyes, a black ponytail and a yellow dress. | [`characters/modern/toonrita.js`](../characters/modern/toonrita.js) | 0.9 |
| <a href="../characters/modern/toonkid.js"><img src="https://charai.dev/docs/img/characters/toonkid.png" width="260" alt="Cartoon kid"></a> | <a id="toonkid"></a>**Cartoon kid**<br>`toonkid` | An excited child with huge green eyes, spiky orange hair, a striped green top and blue sneakers. | [`characters/modern/toonkid.js`](../characters/modern/toonkid.js) | 0.8 |
| <a href="../characters/modern/toonnana.js"><img src="https://charai.dev/docs/img/characters/toonnana.png" width="260" alt="Nana"></a> | <a id="toonnana"></a>**Nana**<br>`toonnana` | A cartoon grandmother with huge eyes and a white bun: teal dotted dress and pink shoes. | [`characters/modern/toonnana.js`](../characters/modern/toonnana.js) | 0.9 |
| <a href="../characters/modern/toonzed.js"><img src="https://charai.dev/docs/img/characters/toonzed.png" width="260" alt="Zed"></a> | <a id="toonzed"></a>**Zed**<br>`toonzed` | A laid-back cartoon teenager with huge brown eyes and black curls: purple top, white sneakers and a phone. | [`characters/modern/toonzed.js`](../characters/modern/toonzed.js) | 0.8 |
<!-- /characters:popular -->

## Four-legged animals

<!-- characters:four -->
| Picture | Name | What it is | File | KB | States |
| --- | --- | --- | --- | ---: | --- |
| <a href="../characters/animals/dog.js"><img src="https://charai.dev/docs/img/characters/dog.png" width="260" alt="dog"></a> | <a id="dog"></a>**dog** | A small terrier with one flop ear and one folded ear, a tan coat, cream chest and a red spotted neckerchief. | [`characters/animals/dog.js`](../characters/animals/dog.js) | 2.4 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle bark shake startle wag stretch |
| <a href="../characters/animals/cat.js"><img src="https://charai.dev/docs/img/characters/cat.png" width="260" alt="cat"></a> | <a id="cat"></a>**cat** | A sleek midnight-blue cat with a white bib and socks, mint eyes and a bell on a yellow collar. | [`characters/animals/cat.js`](../characters/animals/cat.js) | 2.2 | stand walk trot back chase flee stalk crouch pounce sit lie getup sniff look nuzzle meow shake startle wag stretch |
| <a href="../characters/animals/tiger.js"><img src="https://charai.dev/docs/img/characters/tiger.png" width="260" alt="tiger"></a> | <a id="tiger"></a>**tiger** | An orange tiger with dark stripes, cream cheek ruffs, gold eyes and heavy clawed paws. | [`characters/animals/tiger.js`](../characters/animals/tiger.js) | 2.8 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle roar shake startle wag stretch |
| <a href="../characters/animals/lion.js"><img src="https://charai.dev/docs/img/characters/lion.png" width="260" alt="lion"></a> | <a id="lion"></a>**lion** | A lion with a large two-tone mane, amber eyes and a tufted tail. | [`characters/animals/lion.js`](../characters/animals/lion.js) | 2.4 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle roar shake startle wag stretch |
| <a href="../characters/animals/deer.js"><img src="https://charai.dev/docs/img/characters/deer.png" width="260" alt="deer"></a> | <a id="deer"></a>**deer** | A slender russet stag with pale spots, a white throat and branching antlers. | [`characters/animals/deer.js`](../characters/animals/deer.js) | 2.1 | stand walk trot gallop bound stot back chase flee lie getup sniff look nuzzle shake startle graze wag |
| <a href="../characters/animals/zebra.js"><img src="https://charai.dev/docs/img/characters/zebra.png" width="260" alt="zebra"></a> | <a id="zebra"></a>**zebra** | A sturdy zebra with bold wrapped stripes, an upright brush mane and a dark muzzle. | [`characters/animals/zebra.js`](../characters/animals/zebra.js) | 2.6 | stand walk trot gallop back chase flee lie getup sniff look nuzzle shake startle graze wag |
| <a href="../characters/animals/camel.js"><img src="https://charai.dev/docs/img/characters/camel.png" width="260" alt="camel"></a> | <a id="camel"></a>**camel** | A sandy one-humped camel with a shaggy crown, sleepy lashes and a woven blanket with tassels. | [`characters/animals/camel.js`](../characters/animals/camel.js) | 2.1 | stand walk trot back chase flee lie getup sniff look nuzzle shake startle graze |
| <a href="../characters/animals/elephant.js"><img src="https://charai.dev/docs/img/characters/elephant.png" width="260" alt="elephant"></a> | <a id="elephant"></a>**elephant** | A dusk-blue elephant with big rose-lined ears, ivory tusks and a long trunk. | [`characters/animals/elephant.js`](../characters/animals/elephant.js) | 0.9 | stand walk charge back look reach curl lift trumpet flap swing threat |
| <a href="../characters/animals/bear.js"><img src="https://charai.dev/docs/img/characters/bear.png" width="260" alt="bear"></a> | <a id="bear"></a>**bear** | A big chestnut bear with a cream crescent on its chest and long pale claws. | [`characters/animals/bear.js`](../characters/animals/bear.js) | 1.8 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle roar shake startle wag stretch |
| <a href="../characters/animals/lamb.js"><img src="https://charai.dev/docs/img/characters/lamb.png" width="260" alt="lamb"></a> | <a id="lamb"></a>**lamb** | A woolly lamb with a dark face and legs, soft side ears and a bell on a red collar. | [`characters/animals/lamb.js`](../characters/animals/lamb.js) | 2.1 | stand walk trot bound stot back chase flee lie getup sniff look nuzzle shake startle graze wag |
<!-- /characters:four -->

## Other animals

<!-- characters:other -->
| Picture | Name | What it is | File | KB | States |
| --- | --- | --- | --- | ---: | --- |
| <a href="../characters/animals/bird.js"><img src="https://charai.dev/docs/img/characters/bird.png" width="260" alt="bird"></a> | <a id="bird"></a>**bird** | A round songbird with a bright blue back, a coral breast and a small crest. | [`characters/animals/bird.js`](../characters/animals/bird.js) | 6.7 | perch hop flap fly peck sing flutter |
| <a href="../characters/animals/snake.js"><img src="https://charai.dev/docs/img/characters/snake.png" width="260" alt="snake"></a> | <a id="snake"></a>**snake** | A honey-yellow snake with plum saddles, a cream belly and a forked tongue. | [`characters/animals/snake.js`](../characters/animals/snake.js) | 1.5 | rest slither coil rear flick strike look |
| <a href="../characters/animals/frog.js"><img src="https://charai.dev/docs/img/characters/frog.png" width="260" alt="frog"></a> | <a id="frog"></a>**frog** | A leaf-green frog with gold eyes, dark spots and round toe pads. | [`characters/animals/frog.js`](../characters/animals/frog.js) | 0.8 | sit hop leap crawl croak tongue look |
| <a href="../characters/animals/monkey.js"><img src="https://charai.dev/docs/img/characters/monkey.png" width="260" alt="monkey"></a> | <a id="monkey"></a>**monkey** | A chestnut monkey with a heart-shaped face, grasping hands and feet and a long curled tail. | [`characters/animals/monkey.js`](../characters/animals/monkey.js) | 1.7 | rest walk run sit stand scratch pickup hoot leap swing |
| <a href="../characters/animals/eagle.js"><img src="https://charai.dev/docs/img/characters/eagle.png" width="260" alt="eagle"></a> | <a id="eagle"></a>**eagle** | An eagle with chocolate wings barred in gold, a cream head and tail and a hooked yellow beak. | [`characters/animals/eagle.js`](../characters/animals/eagle.js) | 1.1 | perch takeoff fly glide land flap |
<!-- /characters:other -->

## Creatures

Their states work as in the tables above. A dragon walks and flies; the T. rex, the penguin and the duck walk on two legs; the phoenix perches, flies and glides.

<!-- characters:creatures -->
| Picture | Name | What it is | File | KB | States |
| --- | --- | --- | --- | ---: | --- |
| <a href="../characters/animals/dragon.js"><img src="https://charai.dev/docs/img/characters/dragon.png" width="260" alt="Dragon"></a> | <a id="dragon"></a>**Dragon**<br>`dragon` | A big teal dragon with orange wings, curved horns, a cream belly and small spikes down its back. It walks, roars and flies. | [`characters/animals/dragon.js`](../characters/animals/dragon.js) | 2.4 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle roar shake startle stretch fly hover spread |
| <a href="../characters/animals/babydragon.js"><img src="https://charai.dev/docs/img/characters/babydragon.png" width="260" alt="Baby dragon"></a> | <a id="babydragon"></a>**Baby dragon**<br>`babydragon` | A round purple baby dragon with big eyes, tiny wings and half an eggshell still on its head. | [`characters/animals/babydragon.js`](../characters/animals/babydragon.js) | 2.3 | stand walk trot back chase flee sit lie getup sniff look nuzzle chirp shake startle wag stretch fly hover spread |
| <a href="../characters/animals/unicorn.js"><img src="https://charai.dev/docs/img/characters/unicorn.png" width="260" alt="Unicorn"></a> | <a id="unicorn"></a>**Unicorn**<br>`unicorn` | A slender white unicorn with a gold horn, gold hooves and a pink and blue mane and tail. | [`characters/animals/unicorn.js`](../characters/animals/unicorn.js) | 2.2 | stand walk trot gallop back chase flee lie getup sniff look nuzzle neigh shake startle graze |
| <a href="../characters/animals/trex.js"><img src="https://charai.dev/docs/img/characters/trex.png" width="260" alt="T. rex"></a> | <a id="trex"></a>**T. rex**<br>`trex` | A cheerful green T. rex with purple stripes, tiny arms, a big head and a cream belly. | [`characters/animals/trex.js`](../characters/animals/trex.js) | 2.3 | stand walk run look roar startle wave sniff |
| <a href="../characters/animals/panda.js"><img src="https://charai.dev/docs/img/characters/panda.png" width="260" alt="Panda"></a> | <a id="panda"></a>**Panda**<br>`panda` | A heavy, round panda chewing a sprig of bamboo. | [`characters/animals/panda.js`](../characters/animals/panda.js) | 2.2 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle bleat shake startle wag stretch |
| <a href="../characters/animals/fox.js"><img src="https://charai.dev/docs/img/characters/fox.png" width="260" alt="Fox"></a> | <a id="fox"></a>**Fox**<br>`fox` | A slim orange fox with dark legs, a white chest and a thick white-tipped tail. | [`characters/animals/fox.js`](../characters/animals/fox.js) | 2.2 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle bark shake startle wag stretch |
| <a href="../characters/animals/wolf.js"><img src="https://charai.dev/docs/img/characters/wolf.png" width="260" alt="Wolf"></a> | <a id="wolf"></a>**Wolf**<br>`wolf` | A blue-grey wolf with a shaggy ruff, pale legs and light eyes. It howls. | [`characters/animals/wolf.js`](../characters/animals/wolf.js) | 2.6 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle bark shake startle wag stretch howl |
| <a href="../characters/animals/penguin.js"><img src="https://charai.dev/docs/img/characters/penguin.png" width="260" alt="Penguin"></a> | <a id="penguin"></a>**Penguin**<br>`penguin` | A small navy penguin in a red scarf. It waddles, flaps and slides on its belly. | [`characters/animals/penguin.js`](../characters/animals/penguin.js) | 2.3 | stand walk run look honk flap peck startle slide |
| <a href="../characters/animals/capybara.js"><img src="https://charai.dev/docs/img/characters/capybara.png" width="260" alt="Capybara"></a> | <a id="capybara"></a>**Capybara**<br>`capybara` | A calm, barrel-shaped capybara with an orange balanced on its head. | [`characters/animals/capybara.js`](../characters/animals/capybara.js) | 1.9 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle purr shake startle wag |
| <a href="../characters/animals/axolotl.js"><img src="https://charai.dev/docs/img/characters/axolotl.png" width="260" alt="Axolotl"></a> | <a id="axolotl"></a>**Axolotl**<br>`axolotl` | A smiling pink axolotl with feathery gills and a long flat tail. | [`characters/animals/axolotl.js`](../characters/animals/axolotl.js) | 1.9 | stand walk trot back chase flee sit lie getup sniff look nuzzle squeak shake startle wag |
| <a href="../characters/animals/shiba.js"><img src="https://charai.dev/docs/img/characters/shiba.png" width="260" alt="Shiba dog"></a> | <a id="shiba"></a>**Shiba dog**<br>`shiba` | A tan and cream Shiba dog with a curled tail and a green neckerchief. | [`characters/animals/shiba.js`](../characters/animals/shiba.js) | 2.2 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle bark shake startle wag stretch |
| <a href="../characters/animals/orangecat.js"><img src="https://charai.dev/docs/img/characters/orangecat.png" width="260" alt="Fat orange cat"></a> | <a id="orangecat"></a>**Fat orange cat**<br>`orangecat` | A fat orange tabby cat with a round face and a white muzzle and paws. | [`characters/animals/orangecat.js`](../characters/animals/orangecat.js) | 2.4 | stand walk trot back chase flee sit lie getup sniff look nuzzle meow shake startle wag stretch |
| <a href="../characters/animals/duck.js"><img src="https://charai.dev/docs/img/characters/duck.png" width="260" alt="Duck"></a> | <a id="duck"></a>**Duck**<br>`duck` | A small duck with a glossy green head, a brown chest and a blue wing patch. It quacks. | [`characters/animals/duck.js`](../characters/animals/duck.js) | 2.2 | stand walk run look quack flap peck startle sit |
| <a href="../characters/animals/phoenix.js"><img src="https://charai.dev/docs/img/characters/phoenix.png" width="260" alt="Phoenix"></a> | <a id="phoenix"></a>**Phoenix**<br>`phoenix` | A red and gold phoenix with long tail feathers that end in blue eyes. It perches, flies and glides, but does not walk. | [`characters/animals/phoenix.js`](../characters/animals/phoenix.js) | 1.6 | perch takeoff fly glide land flap |
| <a href="../characters/animals/bison.js"><img src="https://charai.dev/docs/img/characters/bison.png" width="260" alt="Bison"></a> | <a id="bison"></a>**Bison**<br>`bison` | A heavy American bison with a high hump, a shaggy dark front half, a beard and short curved horns. | [`characters/animals/bison.js`](../characters/animals/bison.js) | 2.2 | stand walk trot back chase flee lie getup sniff look nuzzle roar shake startle graze |
| <a href="../characters/animals/turkey.js"><img src="https://charai.dev/docs/img/characters/turkey.png" width="260" alt="Turkey"></a> | <a id="turkey"></a>**Turkey**<br>`turkey` | A round bronze turkey with a blue head, a red wattle and a wide fan of banded tail feathers. | [`characters/animals/turkey.js`](../characters/animals/turkey.js) | 2.1 | stand walk run look gobble flap peck startle sit |
<!-- /characters:creatures -->

## Where the files are

The shared files are `characters/modern/<name>.js` and `characters/animals/<name>.js`; the classic ones are `classic-<name>.js` in the same folders. Some example films keep their own copy of a character in their folder, so they build on their own; the shared file is the one to use and to copy from. After adding a character, regenerate the two pages and these tables with `node tools/characters.cjs`.
