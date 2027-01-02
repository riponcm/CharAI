# Case: tired trudge

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/trudge.webp)

[Watch the clip](../../../website/media/cases/trudge.mp4) · [Film](../../../stories/films/case-trudge/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Baker and Gramps (heavy, elderly) trudge home.

## What to look for

Short steps, feet close to the ground, arms hanging, head dropped.

## Recipe

- Short stride (0.68x) at slow cadence (0.7x); long stance share (duty +0.06).
- Low foot clearance (clear 0.5) and weak heel strike: feet stay close to the ground, almost a scuff.
- Arms hang and barely swing (0.4x), lagging behind the body.
- Head and neck drop (neck 6, head 8 deg) on a small forward slump; the knee sinks after each heel strike (dip).

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-trudge
node tools/render.cjs stories/films/case-trudge out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-trudge/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "End of the day" 5s
stage width=2900 ground=600 scale=60
actor Gramps = skin classic-gramps at 830
actor Baker = skin classic-baker at 500
0 Gramps: walk(to=2000, gait=trudge), face(tired)
0 Baker: walk(to=1800, gait=trudge), face(tired)
0 cam: frame(on=Gramps+Baker, top=head, bottom=feet, over=0)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-trudge` and printed `OK` (with the same planted-foot warnings as the original). Copy the folder first if you want to keep the original.

1. Another gait: change `gait=trudge` to `gait=stroll` on both walk lines.
2. Another distance: change Baker's `walk(to=1800` to `walk(to=1200`.
3. Another face: change Baker's `face(tired)` to `face(sad)`.

## Not right yet

The scuff makes check warn of 3-5 px planted-foot slides; Gramps already stoops (elder posture), so he looks old rather than tired. Adding `mood(tired)` on top over-hunches. Versus `walk()` + `mood(tired)`: clearly better; the old version is a normal walk with a sad posture, this one has tired legs.
