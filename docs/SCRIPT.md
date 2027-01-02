# Write a script

A CharAI film is a text file. You say **who** is there, **what** they do and **when**. The engine plans every step, every hand and every face, and draws the film. This page is the whole language. Three more pages help: [FILM-CRAFT.md](FILM-CRAFT.md) shows how to make a good film with it, [DRAW-SCENERY.md](DRAW-SCENERY.md) and [DRAW-A-PERSON.md](DRAW-A-PERSON.md) how to draw what is missing, and [CARTOON.md](CARTOON.md) lists every word with all its values.

## A complete film
```
film "The lost orange"
place courtyard evening

actor Juno { who = cartoon juno, x = -500, colors { top = red } }
actor Leo  { who = cartoon leo,  x = 700, facing = left, mood = shy }

action say_hello(words) {
  wave(emotion=happy)
  with 0.3 say(words)
}

scene "Courtyard" {
  0.3  Juno: walk(to=-160, emotion=curious)
  then Juno: say_hello("Hi! Are you hungry?")
  then Leo: nod(emotion=hopeful)
  then Leo: walk(to=170)
  with Juno: hold(item=orange)
  then Juno: give(item=orange, to=Leo)
  then Leo: eat(item=orange, emotion=happy)
  with camera: push(Leo, zoom=1.2, for=2)
  then Leo: cheer()
  with Juno: clap(emotion=happy)
}
```
Save it as `orange.char`, or paste it in the [playground](https://charai.dev/playground/).
```
node tools/cartoon.cjs check orange.char                 # names every mistake and the right word
node tools/cartoon.cjs times orange.char                 # when every line begins and ends
node tools/cartoon.cjs shot orange.png orange.char 1 5 12   # pictures of three moments: look at them
node tools/cartoon.cjs render orange.char orange.mp4     # the film
```

### How to read it
- `film` is the name. `place` is the background and the light.
- `actor` says who plays and where they stand at the beginning.
- `action` is a command of your own: here Juno waves and speaks a little later. You write it once and use it for anybody.
- `scene` is what happens, from the top to the bottom. Every line is *when*, *who*, *what*.
- `then` waits for the line before, `with` does not. So Leo walks and Juno takes the orange at the same time, and she gives it to him only when both are ready.

Change one thing, for example `cartoon leo` to `cartoon yusuf` or `evening` to `night`, and run `shot` again. That is the quickest way to learn it.

### The order of a file
1. `film` and `place`
2. `design { }` and `scenery { }`, if you draw something yourself
3. `actor` and `thing`: everybody and everything that is there
4. `action { }`: your own commands
5. `scene { }`, one or more

`#` starts a comment. Names are short words without spaces: `Juno`, `OldMan`.

## Who
```
actor Juno { who = cartoon juno, x = -500, facing = right, mood = calm, colors { top = red, shoes = white } }
actor Nila = copy Juno { who = cartoon nila, x = 400 }
```
- `who` is a style and a name: `cartoon juno`, `modern knight`, `painted meera`, `classic kai`, or an animal such as `dog`. Everybody is listed in [CHARACTERS.md](CHARACTERS.md). `node tools/cartoon.cjs list` prints the cartoon people, and `list modern`, `list painted`, `list classic` and `list animals` the others. To choose a style, see [below](#choose-a-style).
- `x` is the place. 0 is the middle, the picture is 1920 wide, and two people who talk stand about 350 to 450 apart. Somebody who comes in later starts outside, at -1300 or 1300.
- `colors { }` knows `skin` `hair` `eyes` `top` `bottom` `shoes`, and what the person wears, such as `scarf` or `apron`.
- `mood`, `intensity` and `style` say how this person is from the first moment. `size` makes them larger or smaller, `far = 3` puts them 3 metres behind the others.
- `copy` takes everything from somebody else, except what you write.

### Choose a style
![The four styles of CharAI side by side: Juno in Cartoon, Gran in Modern, Meera in Painted and Kai in Classic](img/four-styles.webp)

| Style | How it looks | Who is there | Choose it for |
| --- | --- | --- | --- |
| **1. Cartoon** (the normal one) | bold lines, big faces, lively hands | 45 people, 5 animals: `who = cartoon juno` | stories with feelings, fights, comedy. It can do the most |
| **2. Modern** | soft shading, round shapes, large heads | 204 people, heroes, jobs, legends: `who = modern gran` | many different characters, children's stories |
| **3. Painted** | natural bodies, painted light, folded cloth | 16 people: `who = painted meera` | calm, serious, realistic stories |
| **4. Classic** | flat and simple, seen from the side | 20 people: `who = classic kai` | small, simple, funny films |

To see another style, change only `who`: `cartoon juno`, `modern gran`, `painted meera`, `classic kai`. The rest of the script stays. People of all styles can play together, but a film looks best in one. Only Cartoon people show every feeling with the whole body; what else differs is in [this table](CARTOON.md#every-style-in-one-script). The picture comes from [`stories/four-styles.char`](../stories/four-styles.char).

## What
```
Juno: wave(emotion=happy, intensity=0.8, style=lively, speed=1.2, for=2, at=Leo)
```
An action without words in the brackets is fine: `wave()`. Each word makes it more exact.
| Word | Meaning |
| --- | --- |
| `emotion=` | `calm` `kind` `happy` `laugh` `excited` `proud` `love` `shy` `sad` `cry` `tired` `worried` `afraid` `surprised` `angry` `cross` `curious` `confused` `bored` `hopeful` `cheeky` `relieved` `nervous` and more |
| `intensity=` | 0 hardly seen, 0.6 normal, 1 very strong |
| `style=` | `natural` `soft` `lively` `strong` `formal` `dramatic` |
| `speed=` | 1 is normal. For `walk` and `run`: `stroll` `brisk` `jog` `run` `panic` `sprint`, or metres in a second |
| `for=` | how many seconds |
| `at=` | to whom: a name, `camera` or a place |

| To do this | Write |
| --- | --- |
| Go | `walk(to=300)` `run(to=900, speed=panic)` `jump()` `turn(to=back)` `sit(on=chair)` `kneel()` `stand()` |
| Talk | `say("Hello!")` `explain()` `listen()` `whisper()` `call()` `nod()` `shakehead()` |
| Show | `point(at=Leo)` `look(at=Leo)` `wave()` `beckon()` `shrug()` `think()` `hips()` `crossed()` `sign(ok)` |
| Feel | `cheer()` `clap()` `dance()` `startle()` `cower()` `weep()` `joy()` `anger()` `fear()` `emotion(proud)` |
| Use things | `give(item=orange, to=Leo)` `eat(item=apple)` `drink(item=cup)` `pickup(item=ball)` `hold(item=phone)` `read()` `phone()` |
| Fight | `guard(item=stick)` `windup(item=stick)`, then `strike(item=stick)`; `block(item=sword)` `stagger()` `fists()` |
| React | `startle(at=Zed)` `surprised()` `lookaround()` `scratchhead()` `shush()` `handsup()` `beg()` `salute()` `checkwatch()` `yawn()` |
| Hold your own object | `hold(item=jar)` or `holdup(item=jar)`, if you drew `design jar { }`. It stays in the hand while this person walks and talks |
| Put things away | `stand()`. Before that, a thing stays in the hand from one action to the next |
| Be a zombie | `look = zombie` in the actor |

**Is a movement missing?** Build it from two or three that are there:
```
action sneeze_attack() {
  yawn(for=1, speed=1.5)
  then startle(intensity=0.5)
  then wipebrow(emotion=relieved)
}
```
**How long does it take?** A gesture takes 1 to 2 seconds, `say` as long as the words need, `walk` and `run` as long as the way is: 571 units are one metre, and a walk is 1.3 metres a second. `give` takes about 3 seconds and `drink` about 7.

**What stays, and what goes back?** `sit`, `kneel`, `squat`, `crossed`, `hips`, `hold` and `guard` stay until the next action; `wave`, `nod`, `point` and other short gestures go back to standing. `say()`, `emotion()` and `face()` change only the face, so somebody who kneels goes on kneeling. A new gesture, also `look(at=...)`, makes them stand up again. So let somebody who sits or kneels speak and feel, and do the gestures before or after it.

Several actions can share a line, with commas: `Leo: walk(to=100), say("Wait!")`.

## When
| Word | Meaning |
| --- | --- |
| `2.5` | at second 2.5 of the scene |
| `then` | when the line before is finished; `then 0.5` is half a second later |
| `with` | together with the line before; `with 0.3` is a little later |
| `wait(1)` | nothing new for one second |
| `repeat(3) { }` `loop { }` | three times; until the scene ends |
| `put Leo at 300 facing left` | where somebody stands when this scene begins |

Use `then` and `with` more than seconds: when you change one action, everything behind it moves too. `with` counts from the moment when **the line directly before it** began, so two lines `with 0.5` come 0.5 and 1 second later. And `then` waits for everything in the group before it:
```
then Juno: say("Look there!")
with Juno: point(at=Zed)          # at the same moment
with 0.5 Leo: startle(at=Zed)     # half a second after the line above began
then Leo: run(to=-1200, speed=panic)   # when all three are finished
```
For exact times inside a group, use an `action { }` with plain seconds: there `1.5` means 1.5 seconds after the action began.

**When does what happen?** `node tools/cartoon.cjs times film.char` prints the beginning and the end of every line, and the length of the film. Take the times for `shot` from there.
A film can have many scenes, each with its own `place` and light. They follow each other with a cut. A person who is not named in a scene is not in it, and `put` gives a new place to somebody who is:
```
scene "Night" {
  place street night
  put Leo at -300 facing right
  0.5  Leo: lookaround(emotion=afraid)
}
```

## Camera, cars and fire
```
thing Cab = taxi at -3000
thing Van = van at 1500 facing left

scene "Crash" {
  0    Cab: drive(to=Van, speed=12, start=go, end=crash)
  then camera: shake(power=1)
  then Cab: burn()
  with camera: drone(up, for=4)
}
```
- **Camera:** `all()` `follow(Leo)` `closeup(Leo)` `push(Leo)` `pull()` `pan(to=Leo)` `zoom(to=1.6)` `drone(down)` `shake()`. Without a camera line everybody stays in the picture. `cut=1` jumps.
  | The story needs | Write |
  | --- | --- |
  | to show where we are | `camera: drone(down, for=4)` at second 0 |
  | a strong feeling | `camera: closeup(Leo)`, later `camera: all()` |
  | to run with somebody | `camera: follow(Leo)` |
  | growing tension | `camera: push(Leo, zoom=1.2, for=4)` |
  | a quiet end | `camera: pull(for=3)` |
- `push`, `closeup` and `follow` look only after the person in the brackets. A taller person beside a child loses the head: push to the taller one, or use a small `zoom`, such as 1.15.
- **Things:** `car` `taxi` `van` `fire` `smoke` `lamp` `bench`, or your own, drawn with [`design { }`](DRAW-SCENERY.md#an-object). They can `drive`, `crash`, `burn`, `move`, `throw`, `fall`, `spin`, `grow`, `hide` and `show`.
- **Places:** `beach` `grove` `courtyard` `river` `kailash` `svarga` `ocean` `sea` `deep` `street` `room`, with `day`, `evening` or `night`. Your own: [`scenery { }`](DRAW-SCENERY.md#a-background).
- `far = 1.5` puts a car behind the people. With `far = -1` it is in front and can hide them.
- One metre is 571 units, so a fast car starts far outside the picture.

## Draw a place and an object
```
design kite {
  colors(main=#E0533D, second=#F6B62F)
  path("M0 -260 L110 -130 L0 0 L-110 -130 Z", fill=main)
  path("M0 -260 L110 -130 L0 -130 Z", fill=second)
}
scenery meadow {
  sky(#8CC8EA, #D9EEF0, #FFF4D6)
  layer(0.5)
  hills(-270, 170, fill=#A9C98B, trees=#6F9F68)
  layer(1)
  ground(-230, fill=#9CBF63, edge=#C6D98A)
  tree(-900, -170, times=2, gap=1900)
}
place meadow day
thing Kite { what = kite, x = 250, up = 560 }
```
All the words, our style and a complete example: [DRAW-SCENERY.md](DRAW-SCENERY.md).

## When `check` says something
| It says | It means |
| --- | --- |
| `there is no action "..."` | the word does not exist; take the one it suggests |
| `is still busy until 4.2 s` | the next action begins later than you wrote. Use `then` |
| `has no orange in the hand yet` | `hold(item=orange)` or `pickup(item=orange)` must come before `give` |
| the two hands do not meet | the two people must stand 290 to 490 apart |
| `is still speaking when the film ends` | the scene is too short; leave out its length |

A mistake stops the film. A note does not, but it is often the reason why something looks wrong.

## Before you say it is finished
1. `check` says `ok`, and you have read its notes.
2. You looked at pictures of several moments: nobody stands inside somebody else, people face the one they talk to, and every head is in the picture.
3. Two people side by side do not make the same gesture at the same moment.
4. There is a short pause before a mood changes, and the camera follows the people.

There is no sound in the engine. Add a sound file with `--audio=sound.wav`.

## Ready stories to change
[`stories/`](../stories/) has films in this language: a chase, a hungry zombie, a taxi on fire, a duel of two kings, and one that shows every feeling, and a quiet one with a harbour that is drawn in the script. Copy one, change the names and the words, and it is yours. The 206 short scenes in `stories/scenes/` use the [first script language](other-styles/FIRST-SCRIPT.md).
