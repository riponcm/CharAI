# Case: calm explanation

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/calm.webp)

[Watch the clip](../../../website/media/cases/calm.mp4) · [Film](../../../stories/films/case-calm/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Gramps explains to Skye, framed head to waist.

## What to look for

Slow beats on stressed words, a low cupped hand, and a listener who nods.

## Recipe

- The phrases are split at the commas, so there are three in-breaths and three weight shifts, not one.
- Four beats land on stressed syllables only (see, water, here, comes), about 0.85 s apart: a calm tempo.
- The near hand rests low at the belly with a cupped palm. Each beat is a small drop with a lift before it, so it reads as explaining, not reaching.
- Skye nods twice as the listener.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-calm
node tools/render.cjs stories/films/case-calm out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-calm/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "A calm explanation" 5s
stage width=1280 ground=600 scale=60
actor Gramps = skin classic-gramps at 600
actor Skye = skin classic-skye at 790 facing left
0 cam: frame(on=Gramps, top=head, bottom=waist, x=0.24, over=0)
0 Gramps: idle(), look(at=Skye), face(neutral)
0 Skye: idle(), look(at=Gramps), face(neutral)
0.5 Gramps: say("You see, the water goes in here, and it comes out there.", for=3.6, style=calm)
2.5 Skye: nod()
3.9 Skye: face(happy, strength=0.5)
4.2 Gramps: face(happy, strength=0.4)
4.3 Skye: nod()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-calm` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another style: change `style=calm` to `style=firm`.
2. Another line of speech: replace the text with `"First you fill the pot, then you wait."`.
3. Another skin: change `actor Skye = skin classic-skye at 790 facing left` to `skin classic-tess` (a shared skin in `characters/modern/`).

## Not right yet

The moustache hides the mouth. The wrist and palm angle barely vary from beat to beat, so the strokes look alike. Only one hand moves.
