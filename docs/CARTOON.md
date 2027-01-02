# The cartoon style

Big expressive faces, clean dark outlines and lively hands. One small file describes a person; the engine draws every pose, plans every footstep and keeps the hands natural. You write what happens, in a short script.

Ready to use: 45 people and 5 animals.

- Everyday people: `juno` `theo` `nila` `bashir` `ines` `gus` `tomo` `pia` `ada`
- People of the city, from The Last Shutter: `dani` `leo` `amara` `yusuf` `grant` `moe` `otis` `jun` `priya` `worker` `office` `builder` `nurse` `oldman` `jogger` `chef` `tourist` `headphones` `business` `grandma`
- Gods and legends of India: `krishna` `radha` `balram` `yashoda` `shiva` `parvati` `ganesha` `kartikeya` `indra` `deva1` `deva2` `deva3` `asuraking` `asura1` `asura2` `asura3`
- Animals: `calf` `cow` `nandi` `peacock` `mouse`

Try them on the [cartoon page](https://charai.dev/cartoon/), and see every one on its [character sheet](https://charai.dev/gallery/characters.html#cartoon).

The style has its own file, `dist/char-cartoon.js`, and works alone. With `dist/char-all.js` instead, the Modern, Classic and Painted people and the animals can play in the same script: see [Every style in one script](#every-style-in-one-script).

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
`check` names every mistake and suggests the right word. `shot` draws one or more moments. Options for `render`: `--fps=48` for long walks and moving cameras, `--size=1080x1920`, `--from=2 --to=6`, `--captions=no`, `--audio=sound.wav`, `--people=<folder>` for your own people, `--blur` for the motion blur of a film camera (see `docs/other-styles/AUTHORING.md`; drawings held on twos stay on twos). The page is always drawn for a wide picture; in a tall size its left and right sides are cut away, so keep people near the middle.

### The lines
| Line | What it does |
| --- | --- |
| `film "Name" 12s` | the name and the length |
| `place courtyard evening` | `grove` `river` `courtyard` `kailash` (snow mountain) `svarga` (heaven) `ocean` `sea` `beach` `deep` (under the sea), then `day`, `evening` or `night` |
| `actor K = cartoon krishna at 0 facing left size 1.1` | puts somebody on the stage. 0 is the middle, the picture is 1920 wide |
| `2 K: walk(to=400, mood=sad)` | at second 2. Several actions can stand on one line, with commas |
| `4 K: say("Hello!", for=2)` | shows the words and moves the lips. There is no voice; add a sound file with `--audio` |
| `0 camera: follow(K)` | also `close(K)`, `at(300, zoom=1.2)`, `all()`. Add `cut=1` to jump there. Without a camera line, everyone stays in the picture. More moves: [The camera](#the-camera) |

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
- The first 17 people (Krishna, Shiva, Juno and the others) have it too, in every script. `rig=old` at the end of the actor line gives one of them the first body, drawn exactly as in older versions: `actor J = cartoon juno at 0 rig=old`. Scripts that say `rig=new` still work.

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
| `run(to=1500, end=go)` | runs on without slowing down. `start=go` is already running at the first moment. A place has no end, so he can run as far as you like |
| `love()` `joy()` `anger()` `fear()` `sadness()` `clap()` | a feeling with the whole body, not only the face |
| `drink(item=cup, from=stand)` | a small table with the cup is drawn for you. The hand takes the cup, he drinks and puts it back. Also `glass` and `mug`; it takes about 7 seconds |
| `give()` | `give(item=orange, to=J)`: one line for two people: A holds the thing out, J takes it and keeps it. Both need the new body and stand about 290 to 490 apart; if that does not fit, the script says how far it should be. Also `apple` `ball` `cup` `glass` `book` `key` `coin` `phone`. Then, for example, `J: eat(item=orange)` |
| `sign()` | `sign(ok)`, a sign with one hand: `one` `two` `three` `four` `five` `ok` `stop` `thumbup` `promise` `callme` `fist` |
| `beckon()` | come here: the fingers close and open |
| `listen()` | a hand behind the ear first, then quiet listening. `explain()` opens both hands wide first |
| `nod()` `shakehead()` `lookaround()` | yes, no, and a look to both sides |
| `shush()` `salute()` `scratchhead()` `wipebrow()` | one hand at the lips, the forehead, the hair or above the eyes. The face stays free |
| `stretch()` `yawn()` `checkwatch()` | getting up, being tired, waiting |
| `phone()` `usephone()` `read()` | a phone at the ear, a phone in front of him, a book |
| `pickup()` | `pickup(item=ball)`: it lies on the floor in front of him from the start; he goes down, takes it and keeps it. Also `orange` `apple` `book` `key` `coin` `phone` `bucket` |
| `splash()` | `splash(at=Cab)` throws the water out of a bucket. It flies in an arc, and where it lands it puts the fire out. Take the bucket first: `pickup(item=bucket)`, then walk to about 2 metres from the fire (1 metre is 571), then `splash(at=Cab)`. More than 3 metres is too far, and the script says so. After that he holds an `emptybucket` until `stand()` |
| `knock()` `push()` | knocks three times at a door; pushes something heavy with both hands |
| `handsup()` `beg()` `blowkiss()` | both hands up, both hands together, a kiss over the hand |
| `sit(on=chair)` | also `floor` and `cross`; the chair is drawn for you |
| `hold(item=phone, hand=left)` | more things: `glass` `mug` `phone` `stick` `bag` `book` `key` `ball` `coin` `seed` `lever` `orange` `apple` |
| `actor T = cartoon theo at 0 far=4 look=zombie` | `far` starts 4 metres behind the line. `look=zombie` gives grey skin, pale eyes, faded clothes and a dragging walk |

A thing stays in the hand from one action to the next (new body): a stick, a sword, a cup or an orange is still there while he walks, talks, points or waves with the other hand. `stand()`, or an action that needs both hands, such as `clap()`, puts it away. Shiva takes his trident again afterwards.

### How somebody does it
These words go into the brackets of every action of the new body. A command may stand on one line or on several; `#` starts a comment.

```
film "The teacher" 9s
place kailash evening
actor Shiva = cartoon shiva at -300
actor Boy = cartoon leo at 300 facing left

0.0 Shiva: sit()

1.0 Shiva: explain(
    emotion=calm,
    intensity=0.6,
    style=natural,
    for=3
)

4.5 Shiva: point(
    at=Boy,
    emotion=kind,
    speed=0.85
)

5.0 Boy: look(at=Shiva, emotion=happy)
```

| Word | What it does |
| --- | --- |
| `emotion=kind` | the face, the upper body, and how quick and how big the gestures are: `calm` `kind` `serious` `happy` `laugh` `excited` `proud` `love` `shy` `sad` `cry` `tired` `worried` `afraid` `surprised` `angry` `cross` `curious` `confused` `bored` `disgusted` `hurt` `relieved` `nervous` `guilty` `hopeful` `cheeky` `thoughtful` `confident` `moved`. It stays until another one comes. With `walk` and `run` it also changes the steps; with `say` it is there while he speaks |
| `intensity=0.6` | 0 is hardly seen, 0.6 is normal, 1 is very strong. For the feeling and for the size of the gesture |
| `style=soft` | the way of moving: `natural` `soft` `lively` `strong` `formal` `dramatic` |
| `speed=0.85` | 1 is normal, 0.5 half as fast, 2 twice as fast; also `slow` and `fast`. With `walk` and `run` a plain number is metres in a second, and `speed=1.5x` is half as fast again as this person's own pace. The steps get longer, not only quicker |
| `for=3` | how long in seconds. `walk(to=600, for=3)` is there after exactly 3 seconds |
| `at=Boy` | to whom: he turns to this person, looks at the face and follows it, and `point` points there. Also `at=camera` and `at=400`, a place |

- `look()`: `look(at=Boy)` only looks. `emotion()`: `emotion(proud)` changes the feeling without a gesture.
- Things that need an exact hand, such as `drink`, `eat` and `give`, keep their size; the feeling is then only in the face.
- A word that is not known, or a name that is not there, is named with its line.

### Blocks: who, what, when
Write **who** somebody is once, **what** they do once, and use both as often as you like.

```
film "Street"
place courtyard day

actor Juno {
  who    = cartoon juno
  x      = -700
  facing = right
  body   = new
  mood   = calm
  colors { top = red, trousers = navy, shoes = white }
}
actor Theo = cartoon theo at -1000
actor Nila = copy Juno { who = nila, x = 420, facing = left }

action angry_entry(place, mood=cross) {
  walk(to=place, speed=brisk, emotion=mood, style=dramatic)
  then point(at=camera, intensity=0.8)
  then wait(1)
}

scene "Street" {
  0.1  Juno: angry_entry(place=60)
  1.0  Theo: angry_entry(place=-300, emotion=sad)
  then Juno, Theo: wave()
  then Juno: repeat(2) { nod() }
  0    Nila: loop { lookaround(); then wait(.5) }
}
```

**An actor**

| Word | What it does |
| --- | --- |
| `who` `x` `facing` `size` `far` `seed` | the person and the place. `x` is the place, because `at` means "to whom" in `point(at=Boy)` |
| `body = new` | the new body. It is already there for everybody who has it; `body = old` takes the first one |
| `mood` `intensity` `style` | how this person is from the first moment, and how they move if an action says nothing else |
| `look = zombie` | as in the line `actor ... look=zombie` |
| `colors { top = red }` | `skin` `hair` `beard` `eyes` `lips` `top` `bottom` `shoes` `soles` `trim`, and what this person wears, by its name: `scarf` `apron` `backpack` `hat` `hairband` `glasses`. Names such as `navy`, or a code such as `#F6B62F`. Shadows and folds follow. `CharCartoon.rig.parts('amara')` lists what one person has, `CharCartoon.rig.colors()` all the names |
| `copy Juno { ... }` | everything from Juno except what you write |

**An action** is your own command. It can have values, also with a default (`mood=cross`), and can use other actions. Who does it is decided in the scene, so everyone does it with their own body, size and steps. `emotion=`, `intensity=`, `style=` and `speed=` in the call change it only this once. An action for two people takes them as values: `action meet(a, b) { a: wave(); then b: nod() }`, then `meet(Juno, Theo)`.

**When**

| Word | What it does |
| --- | --- |
| `2.5 Juno: wave()` | at second 2.5 of the scene; inside an action, 2.5 seconds after it began |
| `then` | when the line before is finished; `then 0.5` half a second later. A slower walk moves everything behind it |
| `with` | together with the line before; `with 0.3` a little later |
| `wait(1)` | nothing new for one second |
| `repeat(3) { }` | three times |
| `loop { }` | again and again until the scene ends, or until this person has a line with a time |
| `walk(by=300)` | 300 further the way he looks; `by=-300` goes back |
| `put Juno at 300 facing left` | where somebody stands when this scene begins |

A scene may have a length, `scene "Street" 8s { }`; without one it lasts as long as its actions. Several scenes follow each other with a cut, each may have its own `place`, and a person who is not named in a scene is not in it. Old scripts in single lines work as before, and both kinds can be mixed. A `}` that is missing, and a name, a value or a colour that does not exist, is named with its line.

### The camera
`camera` is the name of the camera. It takes commands in the same way as a person.

| command | what it does |
|---|---|
| `camera: all()` | everybody is in the picture |
| `camera: at(300, zoom=1.2)` | looks at a place |
| `camera: follow(Leo)` `camera: close(Leo)` | goes with somebody, from far or from near. It keeps up with a sprinter |
| `camera: closeup(Leo)` | the face fills the picture |
| `camera: push(Leo, for=3)` | goes slowly nearer, for a strong moment |
| `camera: pull(for=3)` | goes slowly back until everybody is in the picture |
| `camera: pan(to=Leo, for=2)` | moves sideways to a place or to somebody |
| `camera: zoom(to=1.6, for=2)` | 1 is normal, 2 is twice as near |
| `camera: drone(down, for=5)` | starts high and wide and comes down to the people. `drone(up)` rises from where the camera is, `drone(over)` flies along. `from=`, `to=` and `zoom=` are possible |
| `camera: shake(power=1, for=0.7)` | shakes, on top of any other move. Good with a crash |

`push`, `pull`, `pan`, `zoom` and `drone` start and stop softly, and `then` waits for them. `cut=1` jumps, for `at`, `follow`, `close`, `closeup` and `all`. The places are painted from the side, so a drone looks from high up over the scene, never straight down.

### Cars, fire, smoke and your own things
A thing stands in the scene like an actor, and takes commands like an actor.
```
thing Cab {
  what   = taxi        # car, taxi, van, fire, smoke, or your own design
  x      = -3000
  facing = right
  far    = 1.5         # metres behind the line where the people stand
  color  = yellow
}
thing Van = van at 1500 facing left far=1.5

scene "Crash" {
  0    Cab: lights(on)
  1    Cab: drive(to=Van, speed=10, start=go, end=crash)
  then camera: shake(power=1)
  then Cab: burn()
}
```
People face what matters: `startle(at=Cab)` and `look(at=Cab)` turn to the fire when the car burns, and who runs away from a zombie in panic turns round to it when he stops. `turn(to=left)` or `at=` decides it yourself.

A thing knows `what`, `x`, `up` (how high above the floor), `far`, `facing`, `size`, `seed`, `color` or `colors { main = red, second = white }`, and `copy`.

| command | what it does |
|---|---|
| `drive(to=600)` | only for `car`, `taxi`, `van`. `to=` is a place or another thing. `speed=` is `slow` `normal` `fast` `chase` or metres in a second. `start=go` comes in at full speed. `end=` is `stop`, `brake` (hard), `crash` or `go` (drives on at full speed) |
| `crash()` `lights(on)` `lights(off)` | a crash where it stands; the lamps |
| `burn()` `smoke()` | fire with smoke, or only smoke. `for=4` ends it, `stop()` too. `power=0.5` is half as strong |
| `start()` `stop()` | for `fire` and `smoke`, which burn from the beginning if there is no `start()` |
| `move(to=300, up=200, for=2)` | glides to a place, a height, or both |
| `throw(to=700, high=600)` `fall()` | flies and falls as real things fall, and bounces once |
| `spin(by=360, for=1)` `grow(to=2, for=1)` `shake()` | turns, grows, trembles |
| `hide(for=1)` `show(for=1)` | goes and comes; with `for=` slowly |

A car needs real metres: one metre is 571 units, so a car at 12 metres in a second should start at least 3000 units away. It speeds up, leans, brakes and rolls its wheels with the way it really goes. What it hits is pushed away.

#### Draw your own thing
`design` draws a new thing with simple shapes. You can write it yourself, or ask an AI for it: give it this section and say what you need.
```
design rocket {
  path("M-60 0 L-60 -260 Q-60 -400 0 -480 Q60 -400 60 -260 L60 0 Z", fill=main)
  path("M-60 -110 L-130 0 L-60 0 Z", fill=second)
  path("M60 -110 L130 0 L60 0 Z", fill=second)
  circle(0, -290, 32, fill=sky)
  text("C1", 0, -130, size=54, fill=white)
  flame(0, 0, down)
}
thing R { what = rocket, x = 300, colors { main = red, second = cream } }

scene "Start" {
  1    R: burn()
  then R: move(up=1600, for=3)
}
```
| shape | |
|---|---|
| `path("M0 0 L100 0 L50 -80 Z")` | a line in the language of SVG |
| `circle(x, y, radius)` `oval(x, y, half width, half height)` | |
| `box(x, y, width, height, round=10)` | from the corner at the top left |
| `wheel(x, y, radius)` | rolls when the thing moves |
| `text("TAXI", x, y, size=60)` | |
| `flame(x, y)` `flame(x, y, down)` | where the fire of `burn()` comes out |

- The middle of the bottom is 0, 0. Up is negative. The thing looks to the right. A grown-up is about 1000 units tall, a hand about 90 wide.
- `fill=` and `line=` take a colour name, a code like `#F6B62F`, `none`, or `main`, `second`, `third`: these are the colours that every thing can change. `width=` is the width of the line.
- `spin=1` turns a shape once in a second, `swing=10` swings it by 10 degrees. `px=` and `py=` are the point it turns around.
- Shapes are drawn in the order of the lines: first the back, last the front.

On a web page, `CharCartoon.addThing("lamp", { w: 200, h: 600, draw(q) { q.canvas.fillRect(-20, -600, 40, 600); } })` adds a thing that is drawn by your own code. `q.t` is the second, `q.color` the colours.

### Every style in one script
One language for everybody. Load `dist/char-all.js` (about 3.7 MB, every style in one file) and name anyone in `who`:
```
film "Two worlds"
place courtyard day
actor Jack  { who = pirate           x = -400 }
actor Juno  { who = cartoon juno     x = 60   facing = left }
actor Meera { who = painted meera    x = 420  facing = left }
actor Kai   { who = classic kai      x = 780  facing = left }
actor Rex   { who = dog              x = 1230 facing = left }

scene "Meeting" {
  0.3  Jack: raise(item=sword)
  then Juno: give(item=orange, to=Jack)
  then Jack: eat(item=orange, emotion=happy)
  with Rex: bark()
  then Jack, Juno, Meera, Kai: wave(emotion=happy)
}
```
In one line it is `actor Jack = pirate at -400`. A name that two styles share needs the style in front: `modern krishna`, `painted meera`, `classic kai`.

Everybody keeps their own look and their own way of moving. What works for whom:

| | Cartoon | Modern, Classic, Painted | Animals |
|---|---|---|---|
| `actor`, `action`, `scene`, `then`, `with`, `repeat`, `loop` | yes | yes | yes |
| Camera, cars, fire, smoke, `design`, places | yes | yes | yes |
| `walk`, `run`, `say`, `turn`, `look`, `speed=`, `for=`, `at=` | yes | yes | yes |
| Actions | all | all; a few become the closest movement, and a note names them | what that animal can do |
| `emotion=` | face and body | the nearest of their own moods | no |
| `style=` | the whole movement | how fast, and the walk | no |
| `colors { }` | new body | Modern | no |
| `give` | yes | yes, also to another style | no |
| `handshake`, `highfive`, `hug`, `pat` | no | two Modern or Classic people | no |
| `look=zombie`, crowds | yes | no | no |

Their other actions work here too, for example `disco()`, `armscrossed()` or `laugh()`. In Node, hand the other styles over once: `CharCartoon.others({ CharStage, CharScript, skins, puppets, painted })`. `CharCartoon.guests()` lists everybody who can play.

### One after another
Lines one after another flow together: `wave()` at 0.3, `point()` at 1.8 and `explain()` at 3.3 is one movement, and the fingers arrive last.

`tools/body-lab.html` is a workshop page for this body. Open it in a browser: it shows one person in any action from any side, with the joints and the path of the hands, and **Find faults** looks for jumps, wrists that bend too far and feet that slide.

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
film.joints("Juno", 2.5);    // where her joints are in the 1920 x 1080 picture: { spine, armR, armL, legR, legL }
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

A new hairstyle, jewel or animal head is a drawing function in the same file. `src/cartoon/first-body/radha.js` is a complete example.

## What makes it look natural
- An empty hand follows the line of its arm, with curled fingers. The engine does this. Do not give both people the same gesture side by side.
- Eating, drinking, giving and blessing use the right hand.
- Let people feel first and move after it: a pause of half a second before a change of mood.
- The camera follows and never leads.
- Many of these characters are sacred to people. Keep them warm and dignified, and show the result to someone who practises that religion before you publish it.

## Not possible yet
- No back view, and no full side view, for the first 17 people with `rig=old`. Animals are drawn from the side.
- Hugs, handshakes and pulling a rope cannot be written in a script. The films do them in code.
- Everyone walks on flat ground, and people do not step around each other.
- Long skirts stay a little stiff when somebody runs.

## Credit
The code is under Apache 2.0. The 22 characters and their sheets are under CC BY 4.0: a video that shows them needs this line in its description.
```
Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
```
A person you write yourself belongs to you. The story films keep all rights; see [NOTICE](../NOTICE).
