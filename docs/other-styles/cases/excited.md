# Case: excited announcement

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/excited.webp)

[Watch the clip](../../../website/media/cases/excited.mp4) · [Film](../../../stories/films/case-excited/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Skye tells Baker, framed head to waist.

## What to look for

Big strokes on the key words, a deep breath first, and a listener who recoils then smiles.

## Recipe

- Both hands work at chest height, with the far hand slightly behind the near one. Big strokes land on Guess, what, WON, big and prize.
- The body rises on each down-stroke, and there is a deep breath before "Guess what?".
- The swinging backpack and the hair carry the energy through the body.
- Baker reacts in order: surprised face, a recoil, a happy face, then a nod. Skye ends with claps.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-excited
node tools/render.cjs stories/films/case-excited out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-excited/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "An excited announcement" 5s
stage width=1280 ground=600 scale=60
actor Skye = skin classic-skye at 600
actor Baker = skin classic-baker at 770 facing left
0 cam: frame(on=Skye, top=head, bottom=waist, x=0.26, pad=0.22, over=0)
0 Skye: idle(), look(at=Baker), mood(happy)
0 Baker: idle(), look(at=Skye), face(neutral)
0.1 Skye: face(excited)
0.45 Skye: say("Guess what? We WON the big prize!", for=2.6, style=excited)
2.1 Baker: face(surprised)
2.6 Baker: recoil()
3.25 Skye: clap(times=2), face(happy, strength=1.4)
3.6 Baker: face(happy, strength=1.3)
4.0 Baker: nod()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-excited` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another line of speech: replace the text with `"Look! It WORKED, it really WORKED!"`.
2. Another style: change `style=excited` to `style=calm`.

## Not right yet

Nearly every content word gets a beat. The strokes reach far toward the listener and the two hands mirror each other. Baker's hands stay up after the recoil.
