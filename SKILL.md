---
name: charai
description: Animate 2D cartoon people and animals from a text script. Use when the user wants to animate a character or animal (dog, cat, bird, tiger, elephant, snake), make a short film or cartoon of people walking, running, talking, turning to the camera, hugging, waving or carrying a box, two characters acting together, lip sync a line, write or fix a .char file, design a character (a fat chef, a child, an elder, an animal), add an action such as a cartwheel, render to MP4, transparent WebM, ProRes, PNG frames or animated SVG, or put characters over Remotion, HyperFrames or a web page. Deterministic engine, Node only. Draws characters only; no scenery, no 3D.
---

# CharAI

CharAI is a 2D character animation engine. You write a short script (who, what, when); the engine supplies body, motion, hands, faces, clothes, camera, cars and fire, and draws the film. 336 ready people and animals in four styles play in the same script. Run every command from the engine folder, the one with this file.

**Write the new script language**, the one with `actor { }` and `scene { }`. Draw new people in the Cartoon style, unless the user asks for another one.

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
| a film, a story, a scene | [docs/SCRIPT.md](docs/SCRIPT.md), one page with the whole language | copy the nearest file in `stories/`, change it |
| a new person | [docs/DRAW-A-PERSON.md](docs/DRAW-A-PERSON.md) | copy `characters/lena.js` |
| a new object (rocket, lamp, bike) | [docs/CARTOON.md](docs/CARTOON.md#draw-your-own-thing) | `design name { path(...) }` in the script |
| to know who is there | [docs/CHARACTERS.md](docs/CHARACTERS.md) | `node tools/cartoon.cjs list` |
| the film on a web page | [docs/CARTOON.md](docs/CARTOON.md#on-a-web-page) | `dist/char-all.js` |
| a hug, a handshake, a wild animal, transparent video, a new Modern, Painted or stick person | [docs/other-styles/FIRST-SCRIPT.md](docs/other-styles/FIRST-SCRIPT.md) | the first script language |

## Make a film
1. Write `film.char`:
```
film "Good morning"
place courtyard day
actor Juno { who = cartoon juno, x = -600 }
actor Jack { who = modern pirate, x = 300, facing = left }

scene "Meeting" {
  0.3  Juno: walk(to=-100, emotion=happy)
  then Juno: wave(at=Jack), say("Good morning, captain!")
  then Jack: explain(emotion=proud, intensity=0.8)
  with camera: push(Jack, for=3)
}
```
2. `node tools/cartoon.cjs check film.char`. It names each mistake with its line and the right word. Fix all, read the notes.
3. `node tools/cartoon.cjs shot film.png film.char 1 3 6`. **Open the picture and look.** Nobody inside somebody else, every head in the picture, people face the one they talk to.
4. `node tools/cartoon.cjs render film.char film.mp4`. Options: `--size=1080x1920` `--fps=48` `--audio=sound.wav` `--captions=no` `--blur` `--people=<folder>`.

## Rules for good acting
- Use `then` and `with` instead of counting seconds.
- Talking people stand 300 to 450 apart. One metre is 571 units.
- Right hand for eating, drinking, giving and blessing. The engine does it.
- Never the same gesture side by side at the same moment. A short pause before a mood changes.
- Gods and saints are sacred to many people: keep them warm and dignified. Real people: invent no quotes.
- When somebody asks for a famous owned character, draw an original of that type.

## Check before you say it is done
- `check` says `ok`, and you looked at pictures from the beginning, the middle and the end.
- For a new person: you looked at the sheet from `look`, at the face and at both hands.
- If you changed the engine: `npm run build` and `npm test`.

## Credit
The engine is under Apache 2.0, the characters under CC BY 4.0. For creators, credit is optional. Companies and apps that show our characters need this line:
```
Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
```

## Limits
No sound in the engine. Places are painted from the side, so the camera never looks straight down. People do not step around each other. More: [docs/KNOWN-ISSUES.md](docs/KNOWN-ISSUES.md).
