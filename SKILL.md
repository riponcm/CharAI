---
name: charai
description: Make animated 2D cartoon films from a text script, with ready people, animals, places, cars and fire, in a style the user chooses (cartoon, modern, painted, classic), and draw what is missing. Use when the user wants to animate a character or animal (dog, cat, bird, tiger, elephant, snake), make a short film, story or cartoon of people walking, running, talking, fighting, dancing or crying, two characters acting together, lip sync a line, write or fix a .char file, design a new character (a fat chef, a child, an elder), draw a background or place (a harbour, a farm, a school) or an object (a boat, a lamp, a rocket), add an action, render to MP4, transparent WebM, ProRes, PNG frames or animated SVG, or put characters over Remotion, HyperFrames or a web page. Deterministic engine, Node only. 2D only, no sound.
---

# CharAI

CharAI is a 2D animation engine. You write a short script (who, what, when); the engine supplies body, motion, hands, faces, clothes, places, camera, cars and fire, and draws the film. 336 ready people and animals in four styles (Cartoon, Modern, Painted, Classic) play in the same script. **What is not there, you draw yourself:** a person, a background or an object is a few lines of text.

You are the director, not a typist. The user gives an idea, often one sentence. You find the story, choose or draw everything it needs, look at the pictures, and improve them until the film is good.

Run every command from the engine folder, the one with this file. Write the **new script language**, the one with `actor { }` and `scene { }`.

## Setup
```
node --version                                          # 22.12 or higher
node tools/cartoon.cjs check stories/hello.char         # says: hello.char: ok
node tools/cartoon.cjs shot hello.png stories/hello.char 1 3   # needs Chrome or Edge; run npm install once if it asks for puppeteer
```
MP4 also needs ffmpeg.

## Pick your job
| The user wants | Read | Then |
| --- | --- | --- |
| a film, a story, a scene | [docs/SCRIPT.md](docs/SCRIPT.md) (the language) and [docs/FILM-CRAFT.md](docs/FILM-CRAFT.md) (how to make it good) | the workflow below |
| a new person | [docs/DRAW-A-PERSON.md](docs/DRAW-A-PERSON.md) | copy `characters/lena.js` |
| a new place or background | [docs/DRAW-SCENERY.md](docs/DRAW-SCENERY.md) | `scenery name { }` in the script |
| a new object (boat, lamp, rocket) | [docs/DRAW-SCENERY.md](docs/DRAW-SCENERY.md#an-object) | `design name { }` in the script |
| one exact word, with all its values | [docs/CARTOON.md](docs/CARTOON.md) | the long reference |
| to know who is there | [docs/CHARACTERS.md](docs/CHARACTERS.md) | `node tools/cartoon.cjs list` |
| the film on a web page | [docs/CARTOON.md](docs/CARTOON.md#on-a-web-page) | `dist/char-all.js` |
| a hug, a handshake, a wild animal, transparent video, a new Modern, Painted or stick person | [docs/other-styles/FIRST-SCRIPT.md](docs/other-styles/FIRST-SCRIPT.md) | the first script language |

Read the pages for the job before you write. They are short, and guessing words costs more time.

## Let the user choose the style
There are four. The script is the same for all of them; only `who` changes.

| Style | How it looks | Who is there | Choose it for |
| --- | --- | --- | --- |
| **1. Cartoon** (the normal one) | bold lines, big faces, lively hands | 45 people, 5 animals: `who = cartoon juno` | stories with feelings, fights, comedy. It can do the most |
| **2. Modern** | soft shading, round shapes, large heads | 204 people, heroes, jobs, legends: `who = modern gran` | many different characters, children's stories |
| **3. Painted** | natural bodies, painted light, folded cloth | 16 people: `who = painted meera` | calm, serious, realistic stories |
| **4. Classic** | flat and simple, seen from the side | 20 people: `who = classic kai` | small, simple, funny films |

- **The user named a style, or described one:** take it and do not ask. "Like a comic" is Cartoon, "realistic" or "like a painting" is Painted, "simple and flat" is Classic.
- **The user said nothing about it:** ask one short question, and show the four looks in one picture, so that they choose with their eyes:
```
node tools/cartoon.cjs shot styles.png stories/four-styles.char 1.5
```
  > Which style do you like? 1 Cartoon (my suggestion), 2 Modern, 3 Painted, 4 Classic
- **No answer, or nobody is there to answer:** take Cartoon, go on, and say so at the end.
- **One film, one style.** Mix styles only when the user wants it; it works.
- **Names:** `node tools/cartoon.cjs list` for Cartoon, `list modern`, `list painted`, `list classic` and `list animals` for the others.
- **What the others cannot do:** they show fewer feelings than Cartoon people, `colors { }` works for Cartoon and Modern only, only Cartoon people throw water, become zombies or make a crowd, and Classic people have no back view. `check` says which action becomes another one. Tell the user when their story needs one of these.
- **A new person** is drawn in the Cartoon style. If the user wants one in Modern or Painted, follow [FIRST-SCRIPT.md](docs/other-styles/FIRST-SCRIPT.md). Backgrounds and objects that you draw fit all four.

## Make a film: the whole way

**1. The story.** One sentence: who wants what, and what changes. Then three to six moments, each with one feeling, 3 to 6 seconds each. If the user gave only a topic, choose the story yourself and say it in one sentence.

**2. The style, and what the film needs.** Settle the [style](#let-the-user-choose-the-style) first. Then make a list: people, place, objects, special movements. For each one:
- It is there: use it. `node tools/cartoon.cjs list` shows people, places, actions and things.
- Something near is there: change its colours with `colors { }`.
- It is not there: **draw it.** Do not change the story, and do not tell the user that it is impossible. A person goes into its own file, a background and objects go into the script.

**3. The script.** Start with the people and the place, then the moments. For another style write `who = modern gran` or `who = painted meera` here; the rest stays:
```
film "Good morning"
place courtyard day
actor Juno { who = cartoon juno, x = -600 }
actor Yusuf { who = cartoon yusuf, x = 300, facing = left }

scene "Meeting" {
  0.3  Juno: walk(to=-100, emotion=happy)
  then Juno: wave(at=Yusuf), say("Good morning, Yusuf!")
  then wait(0.3)
  then Yusuf: explain(emotion=proud, intensity=0.8)
  with camera: push(Yusuf, zoom=1.2, for=3)
}
```

**4. Check.** `node tools/cartoon.cjs check film.char` names each mistake with its line and the right word. Fix all of them. Read the notes too: they say when somebody is still busy, stands too far away, or has nothing in the hand.

**5. Look.** `times` prints when every line begins and ends. Choose about nine moments from it, also the first and the last second:
```
node tools/cartoon.cjs times film.char
node tools/cartoon.cjs shot film.png film.char 0.3 2 4 6 8 10 12 14 16
```
**Open the picture and look at it like a strict viewer**, with the seven questions in [FILM-CRAFT.md](docs/FILM-CRAFT.md#8-look-at-it-and-be-strict). Change one thing and look again. Two or three rounds are normal. A script that passes `check` can still be a bad film.

**6. The video.** `node tools/cartoon.cjs render film.char film.mp4`. Options: `--size=1080x1920` (upright; keep people near the middle) `--fps=48` `--audio=sound.wav` `--captions=no` `--blur` `--people=<folder>` for your own people.

**7. Tell the user** what the film shows, where it is, which style it has, what you drew yourself, and what is still weak.

## Draw what is missing
**A person** is a small file with size, face, hair and clothes. The engine draws every side, every step and every feeling from it.
```
node tools/cartoon.cjs check mypeople/mina.js
node tools/cartoon.cjs look mina.png mypeople/mina.js      # five sides, walk, run, gestures, six feelings
```
Look at the face, both hands and the feet. Can you read the feelings? Then use it: `who = cartoon mina`, and `--people=mypeople` with **every** command: `check`, `times`, `shot` and `render`.

**An object** is three to eight simple shapes:
```
design postbox {
  colors(main=#C8452F, second=#8E2F20)
  box(-110, -60, 220, 60, fill=second)
  path("M-95 -60 L-95 -560 Q-95 -680 0 -680 Q95 -680 95 -560 L95 -60 Z", fill=main)
  box(-62, -520, 124, 26, fill=#2A2030, round=12)
}
thing Box = postbox at 800
```
A small one can lie in a hand: `hold(item=jar)` for a `design jar`.
**A background** is a sky and a few layers, from far to near:
```
scenery meadow {
  sky(#8CC8EA, #D9EEF0, #FFF4D6)
  layer(0.25)
  mountains(-300, 480, fill=#C6D3EA, second=#9AAAD0)
  layer(1)
  ground(-230, fill=#9CBF63, edge=#C6D98A)
  tree(-1100, -170, times=3, gap=1300, mix=0.5)
  layer(front)
  grass(70, 190)
}
place meadow evening
```
Evening light, moon, lamps and depth come by themselves.

### The numbers for everything
One metre is 571 units. The line under the feet is `y = 0`, and up is negative. The middle is `x = 0`, and the picture is 1920 wide. A grown-up is about 1000 tall, a child 700, a door 1150, a table 430, a street lamp 1800.

### Our style
- **Lines:** near things have a dark line of the same strength all round, colour `#2A2030`, never pure black. Far things have no line.
- **Colours:** flat and warm, one darker colour for shadows and folds, no photo texture, hardly any gradients. Three main colours for each person and each place.
- **Far is pale:** lighter, bluer and with fewer details.
- **People first:** calm shapes behind heads and hands, and clothes that stand out from the background.
- **One strong idea** for each person: you know who it is from the shape alone.
- **Original:** no characters, brands or logos that belong to somebody else. If the user asks for a famous one, draw an original of that type.

## Rules for good acting
- Feel first, then move, then speak. A short pause before and after a strong moment: `wait(0.5)`.
- Use `then` and `with` instead of counting seconds.
- Talking people stand 350 to 450 apart and look at each other. Who is in danger looks at the danger.
- Never the same gesture side by side at the same moment. Use `with 0.5` and another gesture.
- Nobody is frozen: a listener nods, looks or changes the feeling.
- Right hand for eating, drinking, giving and blessing. The engine does it.
- Natural speeds: walk 1.3 metres a second, run 3.5, panic 5.
- The camera needs a reason. Quiet scenes need almost no camera.
- Gods and saints are sacred to many people: keep them warm and dignified. Real people: invent no quotes.

## When something is wrong
| You see | Do |
| --- | --- |
| `there is no action "..."` | take the word that the line suggests, or build the movement from two actions in an `action { }` |
| `is still busy until` | begin the line with `then`, or give the person more time |
| heads are cut off | a smaller `zoom`, or `camera: all()` |
| somebody hides somebody else | another `x`, 300 or more apart |
| a car stands in front of people | `far = 1.5` puts it behind them |
| it looks stiff | different start times, a feeling for each action, a listener who reacts |
| a feeling is hard to read | `closeup`, more `intensity`, a hat that leaves the eyebrows free (`band`, `wrap`, `phones`, `bikehelmet`) |
| a line comes too late | `with 1` counts from the line before it, not from the last `then`; look at `times` |
| somebody who kneels stands up | only `say` and `emotion` keep the pose |
| the place looks empty or restless | one more layer; or fewer things behind the heads |

## Check before you say it is done
- `check` says `ok`, and you looked at pictures from the beginning, the middle and the end.
- The story is clear without the words.
- For a new person: you looked at the sheet, at the face and at both hands.
- For a new background: you looked at it with two people, in its own light, and from far away.
- If you changed the engine: `npm run build` and `npm test`.

## Give something back
If the user likes a new person, background or object, tell them that the library is open: with a pull request everybody can use it, with the user's name in the file. People go to `characters/cartoon/`, backgrounds to `scenery/`, objects to `objects/`. [CONTRIBUTING.md](CONTRIBUTING.md) has the steps. Never open a pull request without asking the user.

## Examples to learn from
| File | It shows |
| --- | --- |
| `stories/hello.char` | the shortest useful film |
| `stories/her-first-book.char` | its own harbour, a boat and a postbox; a quiet story with comments |
| `stories/the-hungry-zombie.char` | actions of its own, panic, a fight, two scenes |
| `stories/the-runaway-taxi.char` | cars, a crash, fire, camera |
| `stories/every-feeling.char` | every `emotion=` word |
| `scenery/street.char`, `scenery/room.char` | a city and a room |

## Credit
The engine is under Apache 2.0, the characters under CC BY 4.0. For creators, credit is optional. Companies and apps that show our characters need this line:
```
Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
```

## Limits
No sound in the engine. Places are painted from the side, so the camera never looks straight down. People do not step around each other. Cartoon people cannot hug or hold hands in a script yet. More: [docs/KNOWN-ISSUES.md](docs/KNOWN-ISSUES.md).
