# Case: carrying a heavy box

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/carry.webp)

[Watch the clip](../../../website/media/cases/carry.mp4) · [Film](../../../stories/films/case-carry/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Gramps and Kai (elderly man, child) carry boxes.

## What to look for

Short careful steps, bent knees and a lean back against the load.

## Recipe

- Short, careful steps (stride 0.66x, cadence 0.8x) with long double support (duty +0.08).
- Knees stay bent (crouch 0.05) and give more after each heel strike (dip 0.045).
- The body leans back against the load (-8 deg on top of the hold's lean); the head stays level (stab 0.9).
- No arm swing: the arms belong to the box.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-carry
node tools/render.cjs stories/films/case-carry out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-carry/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "A heavy box" 5s
stage width=2900 ground=600 scale=60
prop box as boxA
prop box as boxB
actor Gramps = skin classic-gramps at 830
actor Kai = skin classic-kai at 500
0 Gramps: hold(prop=boxA, how=front, weight=1, quick=1), face(determined)
0 Kai: hold(prop=boxB, how=front, weight=1, quick=1), face(determined)
0 cam: frame(on=Gramps+Kai, top=head, bottom=feet, over=0)
0.4 Gramps: walk(to=2000, gait=carry)
0.4 Kai: walk(to=1800, gait=carry)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-carry` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another skin: change `actor Kai = skin classic-kai at 500` to `skin classic-tess` (a shared skin in `characters/modern/`).
2. A lighter load: change `weight=1` to `weight=0.4` on both `hold` lines.
3. Another distance: change Gramps's `walk(to=2000` to `walk(to=2400`.

## Not right yet

During the walk the box is held at chest height with bent elbows, so it looks light; standing, it hangs at the waist. The box does not bob or lag behind the steps. Versus plain `walk()` + the same `hold`: somewhat better (lean and bent knees), but the arms still say "light".
