# Write a script

A CharAI film is a text file. You say **who** is there, **what** they do and **when**. The engine plans every step, every hand and every face, and draws the film. This page is the whole language in short; [CARTOON.md](CARTOON.md) explains every word.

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
node tools/cartoon.cjs shot orange.png orange.char 1 5 12   # pictures of three moments: look at them
node tools/cartoon.cjs render orange.char orange.mp4     # the film
```

## Who
```
actor Juno { who = cartoon juno, x = -500, facing = right, mood = calm, colors { top = red, shoes = white } }
actor Nila = copy Juno { who = cartoon nila, x = 400 }
```
- `who` is a style and a name: `cartoon juno`, `modern knight`, `painted meera`, `classic kai`, or an animal such as `dog`. Everybody is listed in [CHARACTERS.md](CHARACTERS.md), and `node tools/cartoon.cjs list` prints the cartoon people.
- `x` is the place. 0 is the middle, the picture is 1920 wide, and two people who talk stand about 300 to 450 apart.
- `colors { }` knows `skin` `hair` `eyes` `top` `bottom` `shoes`, and what the person wears, such as `scarf` or `apron`.
- `copy` takes everything from somebody else, except what you write.

## What
```
Juno: wave(emotion=happy, intensity=0.8, style=lively, speed=1.2, for=2, at=Leo)
```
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
| Fight | `guard(item=stick)` `hit(item=stick)` `strike(item=sword)` `block()` `stagger()` |
| Change the look | `look = zombie` in the actor |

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

Use `then` and `with` more than seconds: when you change one action, everything behind it moves too. A film can have many scenes, each with its own `place`.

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
- **Things:** `car` `taxi` `van` `fire` `smoke`, or your own, drawn with [`design { }`](CARTOON.md#draw-your-own-thing).
- **Places:** `grove` `river` `courtyard` `kailash` `svarga` `ocean` `sea` `beach` `deep`, with `day`, `evening` or `night`.
- One metre is 571 units, so a fast car starts far outside the picture.

## Before you say it is finished
1. `check` says `ok`, and you have read its notes.
2. You looked at pictures of several moments: nobody stands inside somebody else, people face the one they talk to, and every head is in the picture.
3. Two people side by side do not make the same gesture at the same moment.
4. There is a short pause before a mood changes, and the camera follows the people.

There is no sound in the engine. Add a sound file with `--audio=sound.wav`.

## Ready stories to change
[`stories/`](../stories/) has films in this language: a chase, a hungry zombie, a taxi on fire, a duel of two kings, and one that shows every feeling. Copy one, change the names and the words, and it is yours. The 206 short scenes in `stories/scenes/` use the [first script language](other-styles/FIRST-SCRIPT.md).
