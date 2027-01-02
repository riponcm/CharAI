# Painted people

A drawing style of its own: natural proportions, painted light and folded cloth. One person is one small text file. You only describe the person. The painter draws the body, face, hair, clothes, light and folds, and the engine makes them move. You never write drawing code.

Sixteen people are ready to use: `wren`, `pip`, `bram`, `oda`, `tilda`, `amos`, `kofi`, `suki`, `mara`, `emil`, `meera`, `finn`, `rosa`, `leo`, `raj` and `amara`. Their files are in `characters/painted/`. Try them, and your own, on the [painted people page](https://charai.dev/painted/).

Use the normal CharAI characters when people hug, shake hands, carry things or stand in a crowd. Painted people cannot do that yet.

## Use them in a film
In a script, write `painted` where you would write `skin`. 300 units are one metre, so 600 is two metres to the right.
```
film "Tea time" 9s
actor Raj = painted raj at 0
actor Tilda = painted tilda at 900 facing left
0    Tilda: walk(to=330)
0.5  Raj: turn(to=threequarter), face(happy)
1.5  Raj: wave()
4    Tilda: turn(to=threequarter), nod()
5    Raj: say("Hot tea, fresh from the pot!")
```
```
node tools/painted.cjs render tea.char tea.mp4
node tools/painted.cjs shot tea.png tea.char 2.6
```
Add `--people=<folder>` to use your own files, `--size=1080x1920` for a tall video, `--background=none|paper|#rrggbb` instead of the hills, and `--fps=30`. `--blur` adds the motion blur of a film camera to `render` (see `docs/other-styles/AUTHORING.md`).

These actions were looked at on several bodies: `walk` `run` `turn` `wave` `hi` `nod` `shakehead` `clap` `cheer` `dance` `disco` `twist` `armsup` `jumpjoy` `yawn` `shrug` `sigh` `handsonhips` `bow` `lookaround` `explain` `stomp` `stepback` `gasp` `fistpump` `crouch` `sit(on=130)` `say` `face`. Others run, but a hand may miss its place, so look at the picture first. `sit(on=130)` is a seat 43 cm high; a tree stump is drawn under the person. Turn a person to `threequarter` or `front` before they wave.

### From behind
People can turn their back to the camera, stay like that, turn round again, and walk away.
```
film "Goodbye" 11s
actor Mara = painted mara at 0
0    Mara: turn(to=threequarter), wave()
3.5  Mara: turn(to=back)
5    Mara: walk(view=back, far=3)
9    Mara: turn(to=front)
```
| Write | You see |
| --- | --- |
| `turn(to=back)` | the back. It holds until the next `turn`, or a walk or run without `view` |
| `turn(to=backquarter)` | the back and a little of the side; good for somebody who looks at something far away |
| `turn(to=front)`, `turn(to=side)` and so on | they turn round again, in small steps |
| `walk(view=back, far=3)`, `run(view=back, far=8)` | they go away from the camera and get smaller; `far` is metres |
| `walk(view=front, far=3)`, `run(view=front, far=8)` | they come back toward the camera and get bigger |
| `walk(to=900, view=backquarter)` | they go away and to the side |

- `turn()` with nothing inside still means: face the other way, left or right.
- `view=back` and `view=front` go into the picture and out of it, not across it. Add `to=` if they should also drift to another place on the page. They stay at the distance they reached: `view=front` brings them back.
- The arms swing against the legs, and the hips and shoulders tilt with each step. Nothing to write for it. A busy hand does not swing.
- Nobody has a face from behind. Turn them round before they speak.
- Look at a person from behind: `node tools/painted.cjs look out.png tilda --back`.

In a web page, load `dist/char.js`, then `dist/char-painted.js`:
```js
const film = CharPainted.film(script, { width: 1280, height: 720 });
film.draw(canvas, 2.5);   // paints the moment 2.5 s; film.duration, film.problems
```
Options: `background` 'hills', 'paper', 'none' or a colour; `people: { mine: {...} }` for your own files; `follow: 'Raj'` keeps one actor in the middle; `view: { zoom, at, ground }` in pixels per metre, script units and pixels; `camera: t => ({ x, y, z })`; `seats: false`. The same time always gives the same picture, so a video tool can ask for any frame.

## Draw a new person
1. Decide who it is in one sentence: age, job, mood, one thing people will remember.
2. Write `<name>.json`. The file name and `"name"` are the same, lower-case letters only.
3. Run `node tools/painted.cjs check <name>.json`. It names every mistake and lists the words that are allowed. Fix until it says `ok`.
4. Run `node tools/painted.cjs look out.png <name>.json` and look at the picture: side, three-quarter, front, a wave, two steps and the face up close. Add names to compare: `node tools/painted.cjs look out.png mine.json tilda amos`.
5. Go through the checklist at the end, change the file, look again. Two or three rounds are normal. Then look once with `--back`.

## A complete example
```json
{ "name": "oda", "note": "a woman of 72 who sells apples",
  "body": { "age": "old", "height": 1.56, "weight": 0.32, "hunch": 0.12 },
  "manner": { "energy": 0.3, "weight": 0.5 },
  "skin": "#dfa284",
  "face": { "cheek": 0.98, "jaw": 0.94, "lines": 1, "lips": "#a4504a",
            "eyes": { "color": "blue", "size": 0.92, "lid": 0.16 }, "nose": { "w": 1.15, "l": 1.08 }, "brow": { "t": 0.7 } },
  "hair": { "style": "bun", "color": "#cfc8c6" },
  "wear": { "shirt": { "color": "#8d6a86", "sleeves": "long" }, "skirt": { "color": "#544566", "length": 1.75, "trim": "#d9b873" },
            "shawl": { "color": "#c2882c" }, "shoes": { "style": "boot", "color": "#4a3634" } } }
```
Leave out what you do not need. A missing number means "average". Colours are always `"#rrggbb"`.

## Body
| Word | Range | Meaning |
| --- | --- | --- |
| `age` | `child` `teen` `adult` `old` | sets the proportions. Must be given |
| `height` | 0.9 to 2.05 | metres. Child of 7: 1.2. Woman: 1.6 to 1.7. Man: 1.7 to 1.85. Must be given |
| `weight` | 0 to 1 | 0.15 slim, 0.3 average, 0.5 strong, 0.8 very big. Steps under 0.15 hardly show; to look heavy add `belly` too. Must be given |
| `belly` | 0 to 1 | only for a round belly |
| `hunch` | 0 to 0.2 | old people only, 0.12 is plenty. Everyone else stands straight |
| `head` | 0.9 to 1.25 | child 1.1, adult 1 |
| `legs` `hands` `feet` | about 0.94 to 1.1 | small changes only |

`manner`: `energy` 0 (slow) to 1 (lively), `weight` 0 (light steps) to 1 (heavy steps). Both must be given.
`lean`: 0 or 1, which leg carries the weight when standing.

`stance`: what the arms do while the person just stands. Give everyone one that suits them, so nobody stands like a doll with both arms down:
`hang` (loose, the default), `strap` (one hand on a shoulder strap or bag), `belt` (a hand at the belt), `hip` (a hand on the hip), `clasp` (hands folded in front). Any action, such as a wave, a clap or a walk, takes the arms over by itself and gives them back.

## Face
The face is what people look at. Change four or five of these, not one, or everybody looks like cousins.

| Word | Range | Meaning |
| --- | --- | --- |
| `cheek` `jaw` `temple` | 0.88 to 1.15 | width at the cheeks, jaw and temples |
| `chin` `chinW` | 0.8 to 1.2 | length and width of the chin |
| `fore` `crown` | 0.95 to 1.2 | height of the forehead, height of the skull |
| `eyes` | `color` green, brown, blue, grey; `size` 0.82 to 1.25; `y` -4 to 10 (lower on a child: 7); `gap` -3 to 4; `lid` 0 to 0.3 (sleepy or old); `lashes` true | |
| `nose` | `w` 0.75 to 1.55; `l` 0.6 to 1.2 (short on a child: 0.7); `y`; `red` true | |
| `mouth` | `w` 0.8 to 1.15; `y` | |
| `brow` | `t` 0.5 thin to 1.5 thick; `y` | |
| `lips` `blush` | colour; 0 to 1.6 | |
| `lines` | 0 to 1 | wrinkles: 0.3 at 45, 1 at 70 |
| `freckles` `gap` | true | `gap` is a gap between the teeth; it only shows when the mouth opens |
| `beard` + `beardCut` | colour + `full` (round, to the chest), `long` (narrow, old man), `moustache` (hangs over the mouth corners), `stubble` (a shadow, for young men) | |
| `glasses` `earring` `bindi` | colour | |

Good start for a child: `"eyes": {"size": 1.18, "y": 7}, "nose": {"w": 0.85, "l": 0.7, "y": 3}, "mouth": {"w": 0.88, "y": 2}, "chin": 0.88` with `"head": 1.1` in `body`.

## Hair
`style` (must be given) and `color` (must be given):

| Style | Looks like | Extra |
| --- | --- | --- |
| `crop` | short and neat, side parting | |
| `messy` | short and wild | |
| `swept` | thick, blown back | `streak` colour |
| `curly` | round curls | `size` 0.9 short to 1.3 big |
| `locs` | hanging to the jaw | |
| `bob` | straight with a fringe, to the jaw | |
| `long` | straight, over the shoulders | |
| `braid` | one braid over the shoulder | `ties` colour, `part` colour |
| `ponytail` | high tail | `ties` colour |
| `puffs` | two round puffs, for a child | `ties` colour |
| `bun` | knot on top | |
| `bald` | no hair on top, hair at the sides | |

`"hat": { "style": "beanie" | "flatcap" | "straw" | "headwrap", "color": "...", "band": "..." }` goes inside `hair`. Use a short style, `bob`, `long` or `braid` under a hat; not `puffs`, `bun`, `swept` or `ponytail`.

## Clothes (`wear`)
Must have: `shirt`, `shoes`, and `trousers` or `skirt`.

| Word | What to give |
| --- | --- |
| `shirt` | `color`, `sleeves` short / rolled / long, `collar` round (two pale flaps, for children and uniforms) / open (wide flaps and a bare throat); leave it out for a plain neck, `stripes` colour, `pattern` colour (small dots), `knit` true (sweater) |
| `trousers` | `color`, `length` knee / long |
| `skirt` | `color`, `length` 0.5 to 1.85 (0.85 above the knee, 1.2 below it, 1.75 to the ankle), `trim`, `dots`, `bands` like `[[0.8, "#f0c65a", 12]]` (place from 0 to 1, colour, thickness) |
| a dress | `skirt` with `bodice: true`; give `shirt` the same colour |
| `coat` | `color`, `length` 0 (jacket or waistcoat) to 1.6 (to the shin), `sleeveless` true for a waistcoat, `closed` true, `pockets` true, `buttons` colour, `trim` colour, `lapel` colour, or false for none |
| `shoes` | `style` boot / shoe, `color` |
| `socks` | `color`, `length` 0.2 to 1 |
| `apron` | `color`, `length`, `pocket` true |
| `shawl` `drape` | round the shoulders; across the chest like a sari. Both take `color`, `trim` |
| `cowl` `hood` | a colour. `cowl` is a very big scarf that covers the chin and has a long tail; `hood` lies on the back. One of `cowl`, `shawl`, `hood` only |
| `sash` `belt` `tie` `strap` `bracer` `wraps` `cloak` | a colour. `sash` and `belt` go over a coat |
| `bag` `bagSize` | true or a colour (needs `strap`); size 0.8 to 1.8, letter bag 1.5 |

## Colours that look painted
- Choose three clothing colours: one strong, one quiet, one dark. Repeat the strong one once somewhere small.
- Use slightly dirty colours: `#b5432c`, not `#ff0000`. Shadows and light are added for you.
- Shoes darker than the trousers or skirt. Light clothes on dark skin and strong colours on pale skin read best.
- Skin: pale `#edbb94`, peach `#e0a885`, tan `#c98a5c`, brown `#8a5236`, dark `#5c3626`.

## Checklist
- Can you tell the age and the job from the outline alone?
- Same person from all sides, also from behind? Hair, hat and beard must agree.
- Is the face different from the people in `characters/painted/`?
- Do they stand straight: ear, shoulder, hip and ankle on one line?
- Are both hands visible and free of the clothes? Is any body part showing through cloth?
- Original only: no famous people and no characters from films, games or books.

## Know the limits
- Between two views the head melts into the other drawing for a few frames.
- Two people touching, holding and carrying are not built.
- Painting takes longer than the normal drawing: one or two people run smoothly in a page, a crowd is for video.
- There is no word for mood. The film sets it: `face(happy)`, `face(proud)`, `face(sad)`.
- Turn a person to three-quarter or front before they wave. In side view the arm covers the face.
- A `drape` covers the hands when somebody claps in front view. Let them wave instead.


## Credit
The painter is Apache 2.0. The sixteen people are CC BY 4.0: put `Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)` in your video's description. A person you wrote yourself is yours.
