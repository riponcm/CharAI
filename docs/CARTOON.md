# The cartoon style

Big expressive faces, clean dark outlines and lively hands. One small file describes a person; the engine draws every pose, plans every footstep and keeps the hands natural. You write what happens, in a short script.

Ready to use: 17 people and 5 animals.

- People: `krishna` `radha` `balram` `yashoda` `shiva` `parvati` `ganesha` `kartikeya` `juno` `indra` `deva1` `deva2` `deva3` `asuraking` `asura1` `asura2` `asura3`
- Animals: `calf` `cow` `nandi` `peacock` `mouse`

Try them on the [cartoon page](https://charai.dev/cartoon/), and see every one on its [character sheet](https://charai.dev/gallery/characters.html#cartoon).

The style has its own file, `dist/char-cartoon.js`, and does not need `char.js`. For this reason cartoon characters cannot share a script with the normal or the painted characters.

## Write a scene
```
film "Good morning" 12s
place grove
actor Krishna = cartoon krishna at -700
actor Radha = cartoon radha at 420 facing left
actor Calf = cartoon calf at 760 facing left

0.2  Krishna: walk(to=60, mood=happy)
2.6  Radha: wave(face=laugh)
4.6  Krishna: wave(face=laugh)
6.2  Krishna: say("Good morning! Shall I play for you?"), explain()
9    Radha: cheer()
9.2  Calf: look()
9.4  Krishna: playflute()
```
```
node tools/cartoon.cjs check morning.char
node tools/cartoon.cjs shot morning.png morning.char 1 5 10
node tools/cartoon.cjs render morning.char morning.mp4
```
`check` names every mistake and suggests the right word. `shot` draws one or more moments. Options for `render`: `--fps=48` for long walks and moving cameras, `--size=1080x1920`, `--from=2 --to=6`, `--captions=no`, `--audio=sound.wav`, `--people=<folder>` for your own people, `--blur` for the motion blur of a film camera (see `docs/AUTHORING.md`; drawings held on twos stay on twos). The page is always drawn for a wide picture; in a tall size its left and right sides are cut away, so keep people near the middle.

### The lines
| Line | What it does |
| --- | --- |
| `film "Name" 12s` | the name and the length |
| `place courtyard evening` | `grove` `river` `courtyard` `kailash` (snow mountain) `svarga` (heaven) `ocean` `sea` `beach` `deep` (under the sea), then `day`, `evening` or `night` |
| `actor K = cartoon krishna at 0 facing left size 1.1` | puts somebody on the stage. 0 is the middle, the picture is 1920 wide |
| `2 K: walk(to=400, mood=sad)` | at second 2. Several actions can stand on one line, with commas |
| `4 K: say("Hello!", for=2)` | shows the words and moves the lips. There is no voice; add a sound file with `--audio` |
| `0 camera: follow(K)` | also `close(K)`, `at(300, zoom=1.2)`, `all()`. Add `cut=1` to jump there. Without a camera line, everyone stays in the picture |

### Walking and running
`walk(to=...)` and `run(to=...)` plan the first step, the rhythm and the last step that closes the feet. A person turns round with two small steps when the way changes. Planted feet do not slide.

- Moods for `walk`: `calm` `happy` `proud` `sad` `tired` `angry` `hurry` `shy` `old` `sneak`
- Moods for `run`: `run` `charge` `flee`
- `turn(to=left)` turns without walking.

### Actions
`stand` `wave` `namaste` `hips` `crossed` `think` `shrug` `explain` `listen` `point` `call` `lookfar` `whisper` `giggle` `bellylaugh` `cheer` `tada` `surprised` `startle` `cower` `weep` `scold` `clasp` `heart` `bow` `bless` `sit` `squat` `kneel` `meditate` `doze` `jump` `dance` `reachup` `carry` `stroke` `offer` `giveboth` `receive` `eat` `drink` `hold` `holdup` `playflute` `lowerflute` `sitflute` `sittalk` `tribhanga` `sneak` `guard` `windup` `strike` `block` `stagger` `beaten` `raise` `fists`

- Short gestures, such as `wave`, go back to standing by themselves. The others stay until the next action. `for=3` sets the time, `over=.6` makes the change slower.
- `face=laugh` gives the action another face; `face(sad)` changes only the face. Faces: `calm` `happy` `laugh` `joy` `shy` `love` `surprised` `shocked` `sad` `cry` `angry` `cross` `worried` `sleepy` `asleep` `proud` `sly` `talk`
- `item=` puts a thing in the hand: `flute` `pot` `butter` `flower` `plough` `trishul` `lotus` `axe` `modak` `vel` `mace` `sword` `shield` `vajra` `cup`. Example: `drink(item=cup)`.
- `guard`, `windup`, `strike`, `block`, `stagger` and `raise` take a weapon and a hand: `strike(item=mace, hand=both)`. Use `right`, `left` or `both`, and mix them between fighters.
- Animals know `walk(to=...)`, `look()`, `sleep()` and `stand()`.

`node tools/cartoon.cjs list` prints every word.

## The new body
28 new people have a second kind of body: a skeleton with depth, which can be drawn from every side. They can turn their back, run away from the camera and come back, and they breathe and shift their weight when they wait. They follow the same script lines and share a scene with everybody else.

- New people: `ada` `bashir` `gus` `ines` `nila` `pia` `theo` `tomo`
- People from the film The Last Shutter: `dani` (bike courier) `leo` (the boy) `amara` (his mother) `yusuf` (shopkeeper) `grant` (officer) `moe` (cab driver) `otis` (food cart) `jun` (with the phone) `priya` `worker` (from under the street)
- People of its street: `office` `builder` `nurse` `oldman` `jogger` `chef` `tourist` `headphones` `business` `grandma`
- The 17 older people have it too, as a choice: `actor J = cartoon juno at 0 rig=new`. Without `rig=new` they are drawn exactly as before.

```
film "The last bus" 21s
place courtyard evening
actor Theo = cartoon theo at -760
actor Nila = cartoon nila at 620 facing left

0.3  Theo: walk(to=-40)
4.6  Theo: turn(to=back)
6.2  Theo: run(view=back, far=7, speed=run)
6.4  Nila: surprised()
10   Theo: turn(to=front)
11.1 Theo: run(view=front, speed=jog)
12   Nila: sit(on=chair)
17.5 Theo: say("It was not my bus."), explain()
19   Nila: drink(item=cup)
```

| Words | What they do |
| --- | --- |
| `turn(to=back)` | also `front`, `side`, `threequarter`, `backquarter`, `left`, `right` |
| `walk(view=back, far=5)` | walks 5 metres away from the camera and gets smaller. `walk(view=front)` comes back to the line where people stand. Also `backquarter` and `threequarter`, away or near and to the side at once; add `to=300` to choose the place in the picture |
| `run(to=800, speed=jog)` | `stroll` 0.9, `walk` 1.3, `brisk` 1.8, `jog` 2.5, `run` 3.5, `panic` 5, `sprint` 6.5 metres in a second, or a number. A child is a little slower with the same word |
| `run(to=1500, end=go)` | runs on without slowing down. `start=go` is already running at the first moment |
| `love()` `joy()` `anger()` `fear()` `sadness()` `clap()` | a feeling with the whole body, not only the face |
| `sit(on=chair)` | also `floor` and `cross`; the chair is drawn for you |
| `hold(item=phone, hand=left)` | more things: `glass` `mug` `phone` `stick` `bag` `book` `key` `ball` `coin` `seed` `lever` |
| `actor T = cartoon theo at 0 far=4 look=zombie` | `far` starts 4 metres behind the line. `look=zombie` gives grey skin, pale eyes, faded clothes and a dragging walk |

### A crowd
`crowd People = cartoon 14 at 0 near=1 far=9 going=away speed=panic` fills the street with one line. Everyone gets their own height, colours and rhythm, and two people side by side never do the same thing.

- `going=` is `away`, `toward`, `left`, `right` or `stay`. `width=` is the width in the picture, `near=` and `far=` are metres behind the line, and `from=2` starts the walk at second 2.
- A crowd that goes `left` or `right` never ends: new people follow from behind, so the street stays full. `for=8` lets them come for 8 seconds, `for=0` sends only the people of the line past once. With `from=` nobody follows, unless you write `for=endless`. Nobody in such a crowd walks so near that he fills the picture.
- `of=nila,tomo` chooses the people (without it the first eight are mixed; for a city street write `of=office,builder,nurse,oldman,jogger,chef,tourist,headphones,business,grandma`), `seed=5` gives another mix, `look=zombie` works here too. 1 to 60 people; a crowd cannot speak.
- Each person with the new body takes a little longer to draw than an older one: 6 to 10 ms in a picture 1920 wide, and about 90 ms for fourteen.

## On a web page
```js
const film = CharCartoon.film(script, { width: 1280, height: 720 });
film.draw(canvas, 2.5);   // draws the moment 2.5 s
```
`film.duration`, `film.problems` (mistakes), `film.notes` (things that may surprise you) and `film.says` (who speaks when) are ready at once. The same time always gives the same picture, so a video tool can ask for any frame. `CharCartoon.kit` holds the drawing functions for people who write code.

## Draw a new person
Write one file, `lena.js`. The file name and the name after `CAST.` are the same, small letters only.
```js
CAST.lena = {
  title: 'Lena the baker',
  prop: { leg: 1.28, torso: 1.1, arm: 1.16, head: .95, wide: 1.08, belly: .4, neck: 6 },
  skin: { c: '#E3A878', d: '#B97445' },
  hair: { style: 'tied', c: '#7A3B1E', l: '#A85F35' }, tops: ['bun'], ear: 'hoop', earc: '#F6B62F',
  face: { round: .5, eye: 1, lash: 1, brow: .8, nose: 1.05, lip: '#A33B3B', blush: .5 },
  feet: 'shoe', shoe: { c: '#7B4B32', sole: '#F2E3C6' },
  upper: { kind: 'top', c: '#5C8FBF', fold: '#416C96', band: '#F4E7CC', sleeve: 1 },
  lower: { kind: 'skirt', c: '#F1E4CB', fold: '#CDB792', band: '#C4553B', band2: '#F1E4CB', belt: '#C4553B', flare: 40, long: .25 },
  sash: { c: '#C4553B', fold: '#963C28', tail: 0 },
  gait: { step: .55, tau: .6, amp: 16, dip: 5 }
};
```
```
node tools/cartoon.cjs check lena.js
node tools/cartoon.cjs look lena.png lena.js
```
`look` draws three views, a wave, a greeting, sitting, two steps and the face. Look at the hands, the standing pose and the face, change the file, and look again. Then put the file in a folder and use it: `actor Lena = cartoon lena at 0`, with `--people=<folder>`.

- **Sizes (`prop`).** 1 is a child of about seven. Woman: `leg` 1.3, `torso` 1.08, `arm` 1.16, `head` .94, `limb` .92, `neck` 8. Man: `leg` 1.34, `torso` 1.18, `arm` 1.24, `head` .95, `hand` 1.1, `wide` 1.24, `limb` 1.12, `foot` 1.12, `neck` 6. Strong: `wide` 1.4, `limb` 1.3. `belly` goes from 0 to 2, `scale` changes the whole person. Heads stay large: that is the style.
- **Colours.** `c` is the colour, `d` or `fold` a darker, warmer one for lines, `l` a lighter one for strands of hair.
- **Face.** `round` cheeks 0 to 1, `eye` size, `lash` 0 to 2, `brow` thickness, `nose` 1 small to 1.4, `lip`, `blush` 0 to 1, `iris: ['#4A2614', '#7C4A22']`.
- **Hair.** `curls` or `tied`, with `tops`: `bun`, `puff` or `peacock`. The other characters bring their own hair, for example `radha` (parting and braid) or `indra`.
- **Clothes.** `upper`: leave it out for a bare chest, or `kind: 'top'` or `'choli'`. `sleeve`: 0 none, .55 above the elbow, 1 to the elbow, 1.62 below it, 1.95 to the wrist. `lower`: `kind` `'trousers'`, `'skirt'` or `'dhoti'`. `sash` is the cloth round the waist.
- **Way of walking (`gait`).** `step` length, `tau` seconds for one step, `amp` arm swing, `dip` how much the body sinks, `sway`, `lean`. Children: quick and bouncy. Heavy people: short steps and `sway` 12.

A new hairstyle, jewel or animal head is a drawing function in the same file. `src-cartoon/people/radha.js` is a complete example.

## What makes it look natural
- An empty hand follows the line of its arm, with curled fingers. The engine does this. Do not give both people the same gesture side by side.
- Eating, drinking, giving and blessing use the right hand.
- Let people feel first and move after it: a pause of half a second before a change of mood.
- The camera follows and never leads.
- Many of these characters are sacred to people. Keep them warm and dignified, and show the result to someone who practises that religion before you publish it.

## Not possible yet
- No back view, and no full side view, for the older people without `rig=new`. Animals are drawn from the side.
- Hugs, handshakes and pulling a rope cannot be written in a script. The films do them in code.
- Everyone walks on flat ground, and people do not step around each other.
- Long skirts stay a little stiff when somebody runs.

## Credit
The code is under Apache 2.0. The 22 characters and their sheets are under CC BY 4.0: a video that shows them needs this line in its description.
```
Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
```
A person you write yourself belongs to you. The story films keep all rights; see [NOTICE](../NOTICE).
