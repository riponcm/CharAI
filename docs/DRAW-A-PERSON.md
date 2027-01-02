# Draw a new person

One small file describes a person: size, face, hair, clothes, colours and way of walking. The engine draws every pose and every side from it. You do not draw a single picture.

## In three steps
1. **Copy** [`characters/lena.js`](../characters/lena.js) to `mina.js` and change `RIG.PEOPLE.lena` to `RIG.PEOPLE.mina`. The file and the name are the same, with small letters.
2. **Change** a few words, then check and look:
```
node tools/cartoon.cjs check mina.js
node tools/cartoon.cjs look mina.png mina.js
```
`check` names every mistake and suggests the right word. `look` makes a character sheet: five sides, walking, running, three gestures and six feelings. Look at the face and the hands, change a number, and look again. Three or four rounds are normal.

3. **Use** the person. Put the file in a folder, for example `mypeople/`:
```
actor Mina { who = cartoon mina, x = 0 }
```
```
node tools/cartoon.cjs render film.char film.mp4 --people=mypeople
```
On a web page: `CharCartoon.add("mina", { name: "Mina", build: { ... }, ... })`, with the same description.

**With an AI agent**, say: "Read docs/DRAW-A-PERSON.md and make Lena's brother, a thin fisherman of about 50 with a grey beard and a blue jumper. Look at the picture and improve it."

## From a sentence to a person
Somebody asks for "a tall postwoman of about 30 with short black hair and a yellow jacket". Go through the sentence and turn every part into numbers and words:

| In the sentence | In the file |
| --- | --- |
| tall, a woman | `H: 1010`, a little over the 950 of most women; `leg: 1.05`, narrow `waist` and `limb` |
| about 30 | normal eyes, no wrinkles, `walk` speed 1.5 |
| short black hair | `style: 'bob', len: -.4`. Not pure black: `#23202E`, with a lighter `l` for the shine |
| a postwoman | what does she always carry? A bag. It is red, the strongest colour |
| a yellow jacket | yellow is the main colour. So the trousers are blue and quiet, and the shoes are white |

```js
// Mina, a postwoman. By <your name>, CC BY 4.0
RIG.PEOPLE.mina = {
  name: 'Mina', about: 'about 30, a tall postwoman in a yellow jacket',
  build: { H: 1010, heads: 6.3, neck: 1.1, neckw: .82, shoulder: .9, hips: .96, waist: .84, chest: .94, bust: .4, limb: .88, arms: .84, hand: .95, foot: .9, leg: 1.05 },
  skin: { c: '#C98F66', d: '#9A6040' },
  hair: { style: 'bob', c: '#23202E', l: '#4B4762', len: -.4 },
  face: { eye: 1.14, lash: 1, lid: -.82, brow: 1, browc: '#23202E', nose: .9, mouth: .66, lips: .45, lip: '#A8483F', jaw: .92, cheek: 1, chinw: .88, blush: .35, iris: ['#4A2E1E', '#8A5A38'] },
  top: { kind: 'jacket', c: '#F2B233', fold: '#C07F1C', sleeve: 1.5, inner: '#F6F1E4' },
  bottom: { kind: 'trousers', c: '#2F4A7D', dark: '#263D69', fold: '#1B2C4E', fit: 1.15 },
  shoes: { kind: 'sneaker', c: '#F6F1E4', sole: '#C8452F' },
  extras: [{ kind: 'bag', c: '#C8452F', fold: '#8E2F20' }],
  walk: { text: 'Long, quick steps of somebody with many letters.', speed: 1.5, style: 'normal' }
};
```
The first version also had a blue cap. On the sheet it hid her eyebrows, and "sad" and "angry" looked nearly the same. Without the cap every feeling is clear. That is why you always look at the sheet.

### Look at the sheet in this order
1. **The shape.** Close your eyes a little. Do you know who it is from the outline?
2. **The face.** Are the eyes large and clear? Is the skin light or dark enough against the hair?
3. **The six feelings.** Can you tell them apart without the words below?
4. **Hands and feet.** Do they fit the body? A strong man needs `hand: 1.05`, a slim woman `.9`.
5. **From behind.** Is the bag, the plait or the hood there too?
6. **The run.** Does a long skirt or coat look right?

### If it does not look right
| You see | Change |
| --- | --- |
| looks older than wanted | `eye` larger, `cheek` up, `nose` down, `jaw` down, `lips` down, no `marks` |
| looks too young | `heads` larger, `eye` smaller, `jaw` larger, `marks: [{ kind: 'crow' }]` |
| looks angry or stern, also with `emotion=kind` | `browa` down, `brow` thinner, `lid` nearer to -1 |
| looks sleepy | `lid` nearer to -1 |
| the head is too big or small | `heads`: a larger number makes the head smaller |
| like a doll, without weight | `hips`, `limb` and `foot` a little larger |
| the face disappears | lighter hair, or a light collar |
| too many colours | take the colour of the trousers again for the shoes or the bag |

## The parts
Colours are codes such as `#C58358`. In every part `c` is the colour, `fold`, `dark` or `d` is the same colour darker and a little warmer, and `l` is lighter.

### Body: `build`
1 is normal for everything except `H` and `heads`.

| | H | heads | Others that help |
| --- | --- | --- | --- |
| Child of about 7 | 700 | 4.5 | `face: { child: 1 }`, `neck: .7` |
| Teenager | 900 | 5.8 | `limb: .9` |
| Woman | 950 | 6.4 | `shoulder: .9, hips: 1.05, waist: .88, bust: .5, limb: .92, arms: .86, hand: .92, foot: .86` |
| Man | 1030 | 6.8 | `shoulder: 1.1, chest: 1.05` |
| Strong | 1050 | 6.8 | `shoulder: 1.2, chest: 1.15, limb: 1.12, arms: 1.2` |
| Round | | | `waist: 1.3, belly: 1, hips: 1.12` |

Also `neckw` (width of the neck), `headw` (width of the head), `leg`, `torso` and `arm` (length).

### Face: `face`
| | |
| --- | --- |
| Shape | `jaw` `cheek` `chinw` `len` about 0.8 to 1.2 |
| Eyes | `eye` size, `gap` distance, `lash` 0 to 2, `lid` -1 (wide open) to -0.3 (sleepy), `iris: ['#2F5A4A', '#5B9478']` |
| Brows | `brow` thickness, `browa` angle, `browc` colour |
| Nose and mouth | `nose` 0 to 1.5, `mouth` width 0.5 to 0.8, `lips` 0 to 1, `lip` colour |
| Skin | `blush` 0 to 0.7, `marks: [{ kind: 'freckles' }]` (also `crow` wrinkles, `wide`, `dot`) |

`beard: { kind: 'short', c: '#3A2A22', l: '#6B5040' }`, also `moustache` `full` `stubble`. `w` makes it wider (1 is normal); a longer beard is not there yet. `facewear: [{ kind: 'glasses', shape: 'round', c: '#3A2A22' }]`.

### Hair: `hair`
`style`: `short` `swept` `combed` `crop` `messy` `bowl` `under` `curls` `wildcurls` `bob` `smooth` `long` `bun` `ponytail` `plait` `bunches` `bald`. `len` is the length of a plait or ponytail, `high` and `size` belong to the bun.

`hats: [{ kind: 'beanie', c: '#C8452F', fold: '#8E2F20' }]`, also `flatcap` `sunhat` `hardhat` `bikehelmet` `cap` `phones` `band` `wrap` `flowers`. With `bikehelmet`, `phones`, `band`, `wrap` and `flowers` the eyebrows are free, and the feelings are easy to read. `beanie`, `flatcap`, `sunhat`, `hardhat` and `cap` cover them, and so does a `messy` fringe: use those for people whose feelings are not important, or make the mouth and the eyes larger.

### Clothes
| Part | `kind` | Also |
| --- | --- | --- |
| `top` | `tee` `longtee` `shirt` `hoodie` `cardigan` `jacket` `coat` `tank` `dress` `kurta` `choli` `none` | `sleeve` 0 none, 0.6 short, 1 to the elbow, 1.5 below the elbow, 2 long, to the wrist; `collarc` `button` `inner` |
| `bottom` | `trousers` `jeans` `leggings` `loose` `shorts` `skirt` `dhoti` `bare` | `fit` 1 to 2 (width), `len` for a skirt, `band` |
| `shoes` | `trainer` `sneaker` `leather` `boot` `sandal` `bare` | `sole` `lace`; `shaft` is the height of a boot: .26 ankle, .44 half-way to the knee |
| `extras` (a list) | `apron` `scarf` `backpack` `bag` `belt` `tie` `vest` `necklace` `camera` `badge` `sash` | each with its own `c` and `fold` |
| `ear` `wrist` | `hoop` `stud` `drop`; `watch` `bangle` `band` `beads` | |

### Walking: `walk`
`{ text: 'Firm, steady steps.', speed: 1.3, style: 'normal' }`. `speed` is in metres a second. `style`: `normal` `old` `child` `heavy` `bouncy` `proud` `sad` `tired` `shy`.

## What makes a good character
- **One strong idea.** People should know who it is from the shape alone: a tall thin neck, a round belly, a big scarf.
- **Two or three main colours.** Light against dark at the face, so that the eyes are easy to read.
- **Different from the 45 we have.** Look at [the gallery](https://charai.dev/gallery/characters.html#cartoon) first.
- **Original.** No characters that belong to somebody else, no logos.
- Is something missing, such as a hairstyle? The drawing functions are in `src/cartoon/rig/3-head.js` and `10-wardrobe.js`, and every file in [`characters/cartoon/`](../characters/cartoon/) is an example.

## Share it
A person you draw belongs to you. New people are very welcome. If you want everybody to use yours, [open a pull request](../CONTRIBUTING.md) with the file in `characters/cartoon/` and the picture from `look`. Characters in the library are under CC BY 4.0, with your name in the file.
