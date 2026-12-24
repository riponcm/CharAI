# Motion library

Classic cases, made with the v1 characters (in the scripts they are `classic-<name>`). New scenes: [docs/SCENES.md](../SCENES.md). The case film folders keep their own copies of the skins under the plain names.

Thirty motions, each a five-second, 30 fps clip with a short recipe and the complete `film.char` that made it. Twelve are human (on two different bodies each), eighteen are animals. The page with all clips, copy buttons and a ready prompt for an AI agent is [`gallery/cases.html`](../../gallery/cases.html).

## How to use a case

1. **Watch.** Open the clip (or the preview below) and read "What to look for" in the note.
2. **Copy.** The note has the recipe (the three to five things that make it read as real) and the full script in a code block. The page `gallery/cases.html` has a "Copy script" button and a "Copy recipe for my agent" button.
3. **Adapt.** Each note lists two or three changes to try: another skin, another gait number, another line of speech. Copy `films/case-<slug>` to a new folder first if you want to keep the original.
4. **Check.** Run `node tools/check.cjs films/case-<slug>`; it must print `OK`. Render with `node tools/render.cjs films/case-<slug> out.mp4 --fps=30 --bg=warm` and look at the result.

An AI agent should read [`SKILL.md`](../../SKILL.md) first, then the note for the motion it wants.

## Walking

| Preview | Case | Main calls | Verdict | Links |
| --- | --- | --- | --- | --- |
| <a href="../../media/cases/stroll.mp4"><img src="../../media/cases/stroll.webp" alt="Relaxed stroll" width="180"></a> | **[Relaxed stroll](stroll.md)**<br>Unhurried walking with loose arms that trail the shoulders. | `walk(to, gait=stroll)` | somewhat better | [note](stroll.md) · [film](../../films/case-stroll/film.char) · [clip](../../media/cases/stroll.mp4) |
| <a href="../../media/cases/hurry.mp4"><img src="../../media/cases/hurry.webp" alt="Hurrying, late" width="180"></a> | **[Hurrying, late](hurry.md)**<br>Quick, pumping steps with a forward lean and eyes on the goal. | `walk(to, gait=hurry)` | clearly better | [note](hurry.md) · [film](../../films/case-hurry/film.char) · [clip](../../media/cases/hurry.mp4) |
| <a href="../../media/cases/trudge.mp4"><img src="../../media/cases/trudge.webp" alt="Tired trudge" width="180"></a> | **[Tired trudge](trudge.md)**<br>Short steps, feet close to the ground, arms hanging, head dropped. | `walk(to, gait=trudge)`, `face(tired)` | clearly better | [note](trudge.md) · [film](../../films/case-trudge/film.char) · [clip](../../media/cases/trudge.mp4) |
| <a href="../../media/cases/carry.mp4"><img src="../../media/cases/carry.webp" alt="Carrying a heavy box" width="180"></a> | **[Carrying a heavy box](carry.md)**<br>Short careful steps, bent knees and a lean back against the load. | `hold(prop=box, weight=1)`, `walk(to, gait=carry)` | somewhat better | [note](carry.md) · [film](../../films/case-carry/film.char) · [clip](../../media/cases/carry.mp4) |

## Hands

| Preview | Case | Main calls | Verdict | Links |
| --- | --- | --- | --- | --- |
| <a href="../../media/cases/count.mp4"><img src="../../media/cases/count.webp" alt="Counting one, two, three" width="180"></a> | **[Counting one, two, three](count.md)**<br>Each finger unfolds on a beat, with a small nod. | `count(n=3)` | clearly better | [note](count.md) · [film](../../films/case-count/film.char) · [clip](../../media/cases/count.mp4) |
| <a href="../../media/cases/pinch.mp4"><img src="../../media/cases/pinch.webp" alt="Pinch a small thing, examine it" width="180"></a> | **[Pinch a small thing, examine it](pinch.md)**<br>The fingers close on a pebble, lift it and turn it, with the free hand cupped under. | `pluck(ahead, up)`, `hold(prop, quick=1)`, `examine(for)` | somewhat better | [note](pinch.md) · [film](../../films/case-pinch/film.char) · [clip](../../media/cases/pinch.mp4) |
| <a href="../../media/cases/point-beckon.mp4"><img src="../../media/cases/point-beckon.webp" alt="Point, then beckon" width="180"></a> | **[Point, then beckon](point-beckon.md)**<br>A fist cocks back and the index shoots out; then the fingers curl hard toward the palm. | `pointbeckon()` | clearly better | [note](point-beckon.md) · [film](../../films/case-point-beckon/film.char) · [clip](../../media/cases/point-beckon.mp4) |
| <a href="../../media/cases/explain.mp4"><img src="../../media/cases/explain.webp" alt="Explaining with both hands" width="180"></a> | **[Explaining with both hands](explain.md)**<br>Palms up on the offer, then a size shown vertically, then the flat hands press down. | `explain(for)` | somewhat better | [note](explain.md) · [film](../../films/case-explain/film.char) · [clip](../../media/cases/explain.mp4) |

## Talking

| Preview | Case | Main calls | Verdict | Links |
| --- | --- | --- | --- | --- |
| <a href="../../media/cases/calm.mp4"><img src="../../media/cases/calm.webp" alt="Calm explanation" width="180"></a> | **[Calm explanation](calm.md)**<br>Slow beats on stressed words, a low cupped hand, and a listener who nods. | `say(..., style=calm)` | clearly better | [note](calm.md) · [film](../../films/case-calm/film.char) · [clip](../../media/cases/calm.mp4) |
| <a href="../../media/cases/excited.mp4"><img src="../../media/cases/excited.webp" alt="Excited announcement" width="180"></a> | **[Excited announcement](excited.md)**<br>Big strokes on the key words, a deep breath first, and a listener who recoils then smiles. | `say(..., style=excited)` | clearly better | [note](excited.md) · [film](../../films/case-excited/film.char) · [clip](../../media/cases/excited.mp4) |
| <a href="../../media/cases/whisper.mp4"><img src="../../media/cases/whisper.webp" alt="Whisper" width="180"></a> | **[Whisper](whisper.md)**<br>The hand rises beside the mouth, the speaker leans in, the eyes dart. | `say(..., style=whisper)` | clearly better | [note](whisper.md) · [film](../../films/case-whisper/film.char) · [clip](../../media/cases/whisper.mp4) |
| <a href="../../media/cases/disagree.mp4"><img src="../../media/cases/disagree.webp" alt="Disagreeing" width="180"></a> | **[Disagreeing](disagree.md)**<br>A head shake that shrinks, then a dismissing flick of the hand on "bread". | `shakehead()`, `say(..., style=firm)`, `dismiss()` | somewhat better | [note](disagree.md) · [film](../../films/case-disagree/film.char) · [clip](../../media/cases/disagree.mp4) |

## Animals

Eighteen animal clips in three groups. Their notes follow the same five headings as the human ones; the tables have no verdict column, because the library has no earlier animal motion to compare with. The animal documents are [`docs/ANIMALS.md`](../ANIMALS.md) (four-legged rig: dog, cat, tiger, deer, lion, zebra, camel), [`docs/ANIMALS-OTHER.md`](../ANIMALS-OTHER.md) (snake, frog) and [`docs/ANIMALS-MORE.md`](../ANIMALS-MORE.md) (elephant, monkey, eagle).

### Four-legged

| Preview | Case | Main calls | Links |
| --- | --- | --- | --- |
| <a href="../../media/cases/animal-dog-trot.mp4"><img src="../../media/cases/animal-dog-trot.webp" alt="Dog: walk, trot, sit" width="180"></a> | **[Dog: walk, trot, sit](animal-dog-trot.md)**<br>The walk speeds up into a trot with no stop, and the paws stay planted. | `walk`, `trot`, `sit(wag=1)` | [note](animal-dog-trot.md) · [film](../../films/case-animal-dog-trot/film.char) · [clip](../../media/cases/animal-dog-trot.mp4) |
| <a href="../../media/cases/animal-dog-bark.mp4"><img src="../../media/cases/animal-dog-bark.webp" alt="Dog: sniff, bark, lie down" width="180"></a> | **[Dog: sniff, bark, lie down](animal-dog-bark.md)**<br>Nose to the ground, then two sharp barks, then the hind end goes down first. | `sniff`, `look`, `bark(times=2)`, `lie` | [note](animal-dog-bark.md) · [film](../../films/case-animal-dog-bark/film.char) · [clip](../../media/cases/animal-dog-bark.mp4) |
| <a href="../../media/cases/animal-cat-stretch.mp4"><img src="../../media/cases/animal-cat-stretch.webp" alt="Cat: walk, stretch, sit" width="180"></a> | **[Cat: walk, stretch, sit](animal-cat-stretch.md)**<br>Front paws reach forward, chest drops, rear stays high; then the tail curls round. | `walk`, `stretch`, `sit` | [note](animal-cat-stretch.md) · [film](../../films/case-animal-cat-stretch/film.char) · [clip](../../media/cases/animal-cat-stretch.mp4) |
| <a href="../../media/cases/animal-tiger-stalk.mp4"><img src="../../media/cases/animal-tiger-stalk.webp" alt="Tiger: stalk, freeze, pounce" width="180"></a> | **[Tiger: stalk, freeze, pounce](animal-tiger-stalk.md)**<br>Low body and still head on one placed paw at a time; in the freeze only the tail tip moves, then the leap. | `stalk`, `crouch`, `pounce` | [note](animal-tiger-stalk.md) · [film](../../films/case-animal-tiger-stalk/film.char) · [clip](../../media/cases/animal-tiger-stalk.mp4) |
| <a href="../../media/cases/animal-deer-graze.mp4"><img src="../../media/cases/animal-deer-graze.webp" alt="Deer: graze, startle, bound away" width="180"></a> | **[Deer: graze, startle, bound away](animal-deer-graze.md)**<br>Muzzle to the grass, one sharp startle snap, then a bound with both hind feet pushing together. | `graze`, `startle`, `bound` | [note](animal-deer-graze.md) · [film](../../films/case-animal-deer-graze/film.char) · [clip](../../media/cases/animal-deer-graze.mp4) |
| <a href="../../media/cases/animal-lion-walk-roar.mp4"><img src="../../media/cases/animal-lion-walk-roar.webp" alt="Lion: walk in, roar, look around" width="180"></a> | **[Lion: walk in, roar, look around](animal-lion-walk-roar.md)**<br>The mane rides the neck, the jaw opens wide on the roar, and the paws stay planted. | `walk`, `roar`, `look(at)` | [note](animal-lion-walk-roar.md) · [film](../../films/case-animal-lion-walk-roar/film.char) · [clip](../../media/cases/animal-lion-walk-roar.mp4) |
| <a href="../../media/cases/animal-zebra-trot.mp4"><img src="../../media/cases/animal-zebra-trot.webp" alt="Zebra: walk, trot, graze" width="180"></a> | **[Zebra: walk, trot, graze](animal-zebra-trot.md)**<br>The stripes ride the body through the trot, and the diagonal pairs of hooves land together. | `walk`, `trot`, `graze` | [note](animal-zebra-trot.md) · [film](../../films/case-animal-zebra-trot/film.char) · [clip](../../media/cases/animal-zebra-trot.mp4) |
| <a href="../../media/cases/animal-camel-walk.mp4"><img src="../../media/cases/animal-camel-walk.webp" alt="Camel: pacing, then slow and stop" width="180"></a> | **[Camel: pacing, then slow and stop](animal-camel-walk.md)**<br>A pace: both legs of one side swing together; then the camel slows, stops and lowers its head. | `trot(speed=540)`, `graze` | [note](animal-camel-walk.md) · [film](../../films/case-animal-camel-walk/film.char) · [clip](../../media/cases/animal-camel-walk.mp4) |

### Other bodies

| Preview | Case | Main calls | Links |
| --- | --- | --- | --- |
| <a href="../../media/cases/animal-bird-hop.mp4"><img src="../../media/cases/animal-bird-hop.webp" alt="Bird: hop, peck, flutter" width="180"></a> | **[Bird: hop, peck, flutter](animal-bird-hop.md)**<br>Crouch, spring and arc on each hop; fast pecks; a hover and a landing squash. | `hop`, `peck`, `flutter` | [note](animal-bird-hop.md) · [film](../../films/case-animal-bird-hop/film.char) · [clip](../../media/cases/animal-bird-hop.mp4) |
| <a href="../../media/cases/animal-bird-flight.mp4"><img src="../../media/cases/animal-bird-flight.webp" alt="Eagle: take off, fly, glide, land" width="180"></a> | **[Eagle: take off, fly, glide, land](animal-bird-flight.md)**<br>A real downstroke and upstroke on each beat, then a landing flare with wings cupped and legs forward. | `takeoff`, `fly`, `glide`, `land` | [note](animal-bird-flight.md) · [film](../../films/case-animal-bird-flight/film.char) · [clip](../../media/cases/animal-bird-flight.mp4) |
| <a href="../../media/cases/animal-snake-slither.mp4"><img src="../../media/cases/animal-snake-slither.webp" alt="Snake: slither, coil, rear, flick" width="180"></a> | **[Snake: slither, coil, rear, flick](animal-snake-slither.md)**<br>The body travels through its own bends on a track that stays still on the ground. | `slither`, `coil`, `rear`, `flick` | [note](animal-snake-slither.md) · [film](../../films/case-animal-snake-slither/film.char) · [clip](../../media/cases/animal-snake-slither.mp4) |
| <a href="../../media/cases/animal-frog-hop.mp4"><img src="../../media/cases/animal-frog-hop.webp" alt="Frog: croak, two hops, a long leap" width="180"></a> | **[Frog: croak, two hops, a long leap](animal-frog-hop.md)**<br>Crouch, legs opening all the way, then the arc; front feet land first and the hind legs fold under. | `croak`, `hop`, `leap` | [note](animal-frog-hop.md) · [film](../../films/case-animal-frog-hop/film.char) · [clip](../../media/cases/animal-frog-hop.mp4) |
| <a href="../../media/cases/animal-elephant-walk.mp4"><img src="../../media/cases/animal-elephant-walk.webp" alt="Elephant: walk in, flap, trumpet" width="180"></a> | **[Elephant: walk in, flap, trumpet](animal-elephant-walk.md)**<br>Nearly straight legs, planted feet, a back that hardly bobs and a head that nods on each front step. | `walk(speed)`, `flap`, `trumpet` | [note](animal-elephant-walk.md) · [film](../../films/case-animal-elephant-walk/film.char) · [clip](../../media/cases/animal-elephant-walk.mp4) |
| <a href="../../media/cases/animal-monkey-play.mp4"><img src="../../media/cases/animal-monkey-play.webp" alt="Monkey: lope in, sit, scratch, pick up, stand" width="180"></a> | **[Monkey: lope in, sit, scratch, pick up, stand](animal-monkey-play.md)**<br>A bounding lope, a tail that overshoots on each change of posture, and a fruit the monkey keeps. | `run`, `sit`, `scratch`, `pickup`, `stand` | [note](animal-monkey-play.md) · [film](../../films/case-animal-monkey-play/film.char) · [clip](../../media/cases/animal-monkey-play.mp4) |

### Encounters

| Preview | Case | Main calls | Links |
| --- | --- | --- | --- |
| <a href="../../media/cases/animal-tiger-deer-chase.mp4"><img src="../../media/cases/animal-tiger-deer-chase.webp" alt="Tiger and deer: stalk, startle, chase" width="180"></a> | **[Tiger and deer: stalk, startle, chase](animal-tiger-deer-chase.md)**<br>A rotary gallop after a bounding deer; the gap grows and both stay in frame to the end. | `stalk`, `startle`, `flee(from)`, `chase(Doe)` | [note](animal-tiger-deer-chase.md) · [film](../../films/case-animal-tiger-deer-chase/film.char) · [clip](../../media/cases/animal-tiger-deer-chase.mp4) |
| <a href="../../media/cases/animal-snake-frog.mp4"><img src="../../media/cases/animal-snake-frog.webp" alt="Snake and frog: the strike that misses" width="180"></a> | **[Snake and frog: the strike that misses](animal-snake-frog.md)**<br>A strike that lands where the frog was; the frog's toes leave the ground as the head arrives. | `slither(rise)`, `strike(at)`, `leap` | [note](animal-snake-frog.md) · [film](../../films/case-animal-snake-frog/film.char) · [clip](../../media/cases/animal-snake-frog.mp4) |
| <a href="../../media/cases/animal-lion-elephant.mp4"><img src="../../media/cases/animal-lion-elephant.webp" alt="Lion and elephant: a standoff" width="180"></a> | **[Lion and elephant: a standoff](animal-lion-elephant.md)**<br>The elephant stands two and a half times the lion's height: ears out, a trumpet, then a charge that is never airborne. | `threat`, `trumpet`, `charge`, `trot` | [note](animal-lion-elephant.md) · [film](../../films/case-animal-lion-elephant/film.char) · [clip](../../media/cases/animal-lion-elephant.mp4) |
| <a href="../../media/cases/animal-dog-child.mp4"><img src="../../media/cases/animal-dog-child.webp" alt="Dog trots to a child (bonus)" width="180"></a> | **[Dog trots to a child (bonus)](animal-dog-child.md)**<br>A dog slows from trot to walk and sits wagging next to a toddler. | `trot`, `sit(wag=1)` | [note](animal-dog-child.md) · [film](../../films/case-animal-dog-child/film.char) · [clip](../../media/cases/animal-dog-child.mp4) |

The verdict compares each human case with what `walk()`, `wave()`, `point()` and `say()` did before the library; the animal tables have no verdict column.

What the library added to the engine (details in `docs/ACTIONS.md` "Gait", `docs/SPEECH.md` "Co-speech", `docs/RIG.md` "Hands", `docs/ANIMALS.md`, `docs/ANIMALS-OTHER.md`, `docs/ANIMALS-MORE.md`):

- **Gait characters**: `walk(gait=...)` plus `stride`, `cadence`, `swing`, `bounce`, `lean` per call; the characters are a few numbers each in `src/clips.js` (`gaits`).
- **Hands**: five fingers of two segments each on every generated hand, 15 named poses that blend, wrists that trail and overshoot the forearm, `wristNear` / `wristFar` in action keys.
- **Talking with the body**: `say(style=calm|excited|whisper|firm)`: beats on chosen stressed syllables, a breath before each phrase, weight shifts, gaze away and back, brows and lids.
- **Animals**: four-legged puppets (`dog`, `cat`, `tiger`, `deer`, `lion`, `zebra`, `camel`) with walk, trot, gallop, sit, lie, sniff, bark, stretch, stalk, pounce, chase, flee and graze; the legless `snake`, the leaping `frog`, the `elephant`, the `monkey` and the flying `eagle`, plus the hand-made `bird`.

Still out of reach without motion-capture data or a new view: true pelvis rotation and lateral sway (front view), hands crossing in depth, a head shake that turns away from the camera, and the timing variety of real conversation gesture (beats are rule-based). The open points of each case are in [`docs/KNOWN-ISSUES.md`](../KNOWN-ISSUES.md).
