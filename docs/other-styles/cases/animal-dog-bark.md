# Case: dog sniffs, looks up, barks twice, lies down

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-dog-bark.webp)

[Watch the clip](../../../website/media/cases/animal-dog-bark.mp4) · [Film](../../../stories/films/case-animal-dog-bark/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A dog sniffs, looks up, barks twice and lies down.

## What to look for

Nose to the ground, then two sharp barks, then the hind end goes down first.

## Recipe

- During the sniff the elbows bend, the neck drops until the nose is at the ground, and the nose twitches in bursts while the tail lifts.
- Each bark snaps the jaw open for about a tenth of a second.
- The shoulders jolt up and back on a bark, the ears flick back and the tail stiffens.
- To lie down, the hind end goes down first, then the front paws lift and walk forward until the elbows are on the ground.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-dog-bark
node tools/render.cjs stories/films/case-animal-dog-bark out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-dog-bark/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Dog: sniff, bark, lie down" 5s
stage width=1280 ground=560 scale=68
puppet Rex = classic-dog at 600

0.0  cam: cut(to=640, zoom=2.2)
0.2  Rex: sniff(for=1.8)
+0   Rex: look(at=up)
+0.5 Rex: bark(times=2)
+0   Rex: lie()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-dog-bark` and printed `OK`. Copy the folder first if you want to keep the original.

1. More barks: change `bark(times=2)` to `bark(times=4)`.
2. A shorter sniff: change `sniff(for=1.8)` to `sniff(for=1)`.
3. A cat instead: change `dog` to `cat` in the puppet line and `bark(times=2)` to `meow(times=2)`.

## Not right yet

The barks have no sound and no chest heave. The sniff never moves the paws. When lying, the hind legs fold flat with no rounded hip on top.
