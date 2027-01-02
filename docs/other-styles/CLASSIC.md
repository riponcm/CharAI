# Classic characters and motions (v1)

"Classic" means the characters and motion clips of CharAI v1. In v2.0.0 the plain names (`kai`, `dog`) became the new look, and the v1 characters were renamed `classic-<name>`. Everything from v1 still works.

- Use a classic person with `actor Kai = skin classic-kai at 200`, and a classic animal with `puppet Rex = classic-dog at 300`.
- A home-made v1 skin that says `extends: 'mannequin'` still gets the classic body: a skin written in the classic format (`build`, `parts`, `palette` and so on) that extends a plain name is given the classic character of that name.
- For new films, choose the new look ([CHARACTERS.md](../CHARACTERS.md)). Its people can turn to face the camera, have hands and feet with real structure, run out of a walk without stopping, and are a few lines of data to make ([PEOPLE.md](PEOPLE.md)).

<!-- classic:gallery -->
## The v1 gallery

Click a preview for the MP4. All of them on one page, with live examples: [`gallery/classic.html`](../../website/gallery/classic.html).

<p align="center">
<a href="../../website/media/cast-lineup.mp4"><img src="https://charai.dev/media/cast-lineup.webp" alt="Six people in a line-up" width="32%"></a>
<a href="../../website/media/toddler-and-captain.mp4"><img src="https://charai.dev/media/toddler-and-captain.webp" alt="A toddler and a captain" width="32%"></a>
<a href="../../website/media/together.mp4"><img src="https://charai.dev/media/together.webp" alt="A hug, a handover, a scuffle" width="32%"></a>
<a href="../../website/media/talk-voice.mp4"><img src="https://charai.dev/media/talk-voice.webp" alt="A voiced talking scene" width="32%"></a>
<a href="../../website/media/gallery-moods.mp4"><img src="https://charai.dev/media/gallery-moods.webp" alt="One walk in four moods" width="32%"></a>
<a href="../../website/media/gallery-actions.mp4"><img src="https://charai.dev/media/gallery-actions.webp" alt="Ten actions on three bodies" width="32%"></a>
</p>

**From the experiments.** Made with an earlier engine, from the measured tests in the evidence page:

<p align="center">
<a href="../../website/media/kai-the-bridge.mp4"><img src="https://charai.dev/media/kai-the-bridge.webp" alt="Kai, episode 1, the bridge" width="32%"></a>
<a href="../../website/media/kai-the-cave.mp4"><img src="https://charai.dev/media/kai-the-cave.webp" alt="Kai, episode 2, the cave" width="32%"></a>
<a href="../../website/media/first-jump.mp4"><img src="https://charai.dev/media/first-jump.webp" alt="First Jump, a silhouette film" width="32%"></a>
</p>

- **Kai, the bridge:** Claude Sonnet, 203,205 tokens, 10.9 minutes.
- **Kai, the cave:** Claude Sonnet, 221,852 tokens, 13.9 minutes.
- **First Jump:** Claude Opus, 391,611 tokens, 35.7 minutes. CharAI lost this comparison on cost and looks, and it has not been re-run.

## The v1 motion library

Thirty five-second clips, each with a short recipe and the complete script that made it. Click a preview for the MP4, or a name for its recipe and script.

**Walking**

<table>
<tr><td align="center" width="25%"><a href="../../website/media/cases/stroll.mp4"><img src="https://charai.dev/media/cases/stroll.webp" alt="Relaxed stroll" width="100%"></a><br><a href="cases/stroll.md"><b>Relaxed stroll</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/hurry.mp4"><img src="https://charai.dev/media/cases/hurry.webp" alt="Hurrying, late" width="100%"></a><br><a href="cases/hurry.md"><b>Hurrying, late</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/trudge.mp4"><img src="https://charai.dev/media/cases/trudge.webp" alt="Tired trudge" width="100%"></a><br><a href="cases/trudge.md"><b>Tired trudge</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/carry.mp4"><img src="https://charai.dev/media/cases/carry.webp" alt="Carrying a heavy box" width="100%"></a><br><a href="cases/carry.md"><b>Carrying a heavy box</b></a></td></tr>
</table>

**Hands**

<table>
<tr><td align="center" width="25%"><a href="../../website/media/cases/count.mp4"><img src="https://charai.dev/media/cases/count.webp" alt="Counting one, two, three" width="100%"></a><br><a href="cases/count.md"><b>Counting one, two, three</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/pinch.mp4"><img src="https://charai.dev/media/cases/pinch.webp" alt="Pinch and examine" width="100%"></a><br><a href="cases/pinch.md"><b>Pinch and examine</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/point-beckon.mp4"><img src="https://charai.dev/media/cases/point-beckon.webp" alt="Point, then beckon" width="100%"></a><br><a href="cases/point-beckon.md"><b>Point, then beckon</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/explain.mp4"><img src="https://charai.dev/media/cases/explain.webp" alt="Explaining with both hands" width="100%"></a><br><a href="cases/explain.md"><b>Explaining with both hands</b></a></td></tr>
</table>

**Talking**

<table>
<tr><td align="center" width="25%"><a href="../../website/media/cases/calm.mp4"><img src="https://charai.dev/media/cases/calm.webp" alt="Calm explanation" width="100%"></a><br><a href="cases/calm.md"><b>Calm explanation</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/excited.mp4"><img src="https://charai.dev/media/cases/excited.webp" alt="Excited announcement" width="100%"></a><br><a href="cases/excited.md"><b>Excited announcement</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/whisper.mp4"><img src="https://charai.dev/media/cases/whisper.webp" alt="Whisper" width="100%"></a><br><a href="cases/whisper.md"><b>Whisper</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/disagree.mp4"><img src="https://charai.dev/media/cases/disagree.webp" alt="Disagreeing" width="100%"></a><br><a href="cases/disagree.md"><b>Disagreeing</b></a></td></tr>
</table>

**Animals: four-legged**

<table>
<tr><td align="center" width="25%"><a href="../../website/media/cases/animal-dog-trot.mp4"><img src="https://charai.dev/media/cases/animal-dog-trot.webp" alt="Dog: walk, trot, sit" width="100%"></a><br><a href="cases/animal-dog-trot.md"><b>Dog: walk, trot, sit</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-dog-bark.mp4"><img src="https://charai.dev/media/cases/animal-dog-bark.webp" alt="Dog: sniff, bark, lie down" width="100%"></a><br><a href="cases/animal-dog-bark.md"><b>Dog: sniff, bark, lie down</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-cat-stretch.mp4"><img src="https://charai.dev/media/cases/animal-cat-stretch.webp" alt="Cat: walk, stretch, sit" width="100%"></a><br><a href="cases/animal-cat-stretch.md"><b>Cat: walk, stretch, sit</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-tiger-stalk.mp4"><img src="https://charai.dev/media/cases/animal-tiger-stalk.webp" alt="Tiger: stalk, freeze, pounce" width="100%"></a><br><a href="cases/animal-tiger-stalk.md"><b>Tiger: stalk, freeze, pounce</b></a></td></tr>
<tr><td align="center" width="25%"><a href="../../website/media/cases/animal-deer-graze.mp4"><img src="https://charai.dev/media/cases/animal-deer-graze.webp" alt="Deer: graze, startle, bound away" width="100%"></a><br><a href="cases/animal-deer-graze.md"><b>Deer: graze, startle, bound away</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-lion-walk-roar.mp4"><img src="https://charai.dev/media/cases/animal-lion-walk-roar.webp" alt="Lion: walk in, roar, look around" width="100%"></a><br><a href="cases/animal-lion-walk-roar.md"><b>Lion: walk in, roar, look around</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-zebra-trot.mp4"><img src="https://charai.dev/media/cases/animal-zebra-trot.webp" alt="Zebra: walk, trot, graze" width="100%"></a><br><a href="cases/animal-zebra-trot.md"><b>Zebra: walk, trot, graze</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-camel-walk.mp4"><img src="https://charai.dev/media/cases/animal-camel-walk.webp" alt="Camel: pacing, then slow and stop" width="100%"></a><br><a href="cases/animal-camel-walk.md"><b>Camel: pacing, then slow and stop</b></a></td></tr>
</table>

**Animals: other bodies**

<table>
<tr><td align="center" width="25%"><a href="../../website/media/cases/animal-bird-hop.mp4"><img src="https://charai.dev/media/cases/animal-bird-hop.webp" alt="Bird: hop, peck, flutter" width="100%"></a><br><a href="cases/animal-bird-hop.md"><b>Bird: hop, peck, flutter</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-bird-flight.mp4"><img src="https://charai.dev/media/cases/animal-bird-flight.webp" alt="Eagle: take off, fly, glide, land" width="100%"></a><br><a href="cases/animal-bird-flight.md"><b>Eagle: take off, fly, glide, land</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-snake-slither.mp4"><img src="https://charai.dev/media/cases/animal-snake-slither.webp" alt="Snake: slither, coil, rear, flick" width="100%"></a><br><a href="cases/animal-snake-slither.md"><b>Snake: slither, coil, rear, flick</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-frog-hop.mp4"><img src="https://charai.dev/media/cases/animal-frog-hop.webp" alt="Frog: croak, two hops, a long leap" width="100%"></a><br><a href="cases/animal-frog-hop.md"><b>Frog: croak, two hops, a long leap</b></a></td></tr>
<tr><td align="center" width="25%"><a href="../../website/media/cases/animal-elephant-walk.mp4"><img src="https://charai.dev/media/cases/animal-elephant-walk.webp" alt="Elephant: walk in, flap, trumpet" width="100%"></a><br><a href="cases/animal-elephant-walk.md"><b>Elephant: walk in, flap, trumpet</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-monkey-play.mp4"><img src="https://charai.dev/media/cases/animal-monkey-play.webp" alt="Monkey: lope in, sit, scratch, pick up, stand" width="100%"></a><br><a href="cases/animal-monkey-play.md"><b>Monkey: lope in, sit, scratch, pick up, stand</b></a></td></tr>
</table>

**Animals: encounters**

<table>
<tr><td align="center" width="25%"><a href="../../website/media/cases/animal-tiger-deer-chase.mp4"><img src="https://charai.dev/media/cases/animal-tiger-deer-chase.webp" alt="Tiger and deer: stalk, startle, chase" width="100%"></a><br><a href="cases/animal-tiger-deer-chase.md"><b>Tiger and deer: stalk, startle, chase</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-snake-frog.mp4"><img src="https://charai.dev/media/cases/animal-snake-frog.webp" alt="Snake and frog: the strike that misses" width="100%"></a><br><a href="cases/animal-snake-frog.md"><b>Snake and frog: the strike that misses</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-lion-elephant.mp4"><img src="https://charai.dev/media/cases/animal-lion-elephant.webp" alt="Lion and elephant: a standoff" width="100%"></a><br><a href="cases/animal-lion-elephant.md"><b>Lion and elephant: a standoff</b></a></td><td align="center" width="25%"><a href="../../website/media/cases/animal-dog-child.mp4"><img src="https://charai.dev/media/cases/animal-dog-child.webp" alt="A dog and a child" width="100%"></a><br><a href="cases/animal-dog-child.md"><b>A dog and a child</b></a></td></tr>
</table>

All thirty are also on [`gallery/cases.html`](../../website/gallery/cases.html), with copy buttons for the script and for a ready prompt for your agent. The index with the notes, films and open faults is [`cases/README.md`](cases/README.md).

The calls these clips use. They work for the new characters too:

- **Walk styles:** `walk(to=2200, gait=stroll)`; also `hurry`, `trudge`, `carry`; per call `cadence=0.7, lean=-6`.
- **Finger poses:** `count(n=3)`, `pointbeckon(times=2)`, `pluck(ahead=1.3, up=-0.9)` then `examine(for=1.3)`.
- **Speaking styles:** `say("Psst.", for=2.8, style=whisper)`; also `calm`, `excited`, `firm`.
- **Animals:** `puppet Rex = classic-dog at 300`, then `Rex: trot(to=900)` and `Rex: sit(wag=1)`; the same puppet line works for `cat`, `tiger` (`Tig: pounce(to=780)`), `deer` (`Doe: bound(to=1450)`), `lion` (`Leo: roar()`), `zebra` (`Zed: trot(to=300)`), `camel` (`Cam: trot(to=1800, speed=540)`, a pace), `snake` (`Sable: coil()`), `frog` (`Fern: leap(to=785)`), `elephant` (`Tembo: trumpet()`), `monkey` (`Miko: pickup(for=1.5)`) and `eagle` (`Aru: fly(to=560, height=220, speed=380)`). The states are in [`ANIMALS.md`](ANIMALS.md), [`ANIMALS-OTHER.md`](ANIMALS-OTHER.md) and [`ANIMALS-MORE.md`](ANIMALS-MORE.md).
<!-- /classic:gallery -->

## The characters

<!-- characters:classic-count -->
35 characters: 20 people, 10 four-legged animals, 5 other animals.
<!-- /characters:classic-count -->

The same list with copy buttons is on [`gallery/classic-characters.html`](../../website/gallery/classic-characters.html).

### People

<!-- characters:classic-people -->
| Picture | Name | What it is | File | KB | Speaking |
| --- | --- | --- | --- | ---: | --- |
| <a href="../../characters/classic/classic-mannequin.js"><img src="https://charai.dev/docs/img/characters/classic-mannequin.png" width="260" alt="classic-mannequin"></a> | <a id="classic-mannequin"></a>**classic-mannequin** | The plain base body: a grey-blue adult in a plain suit. Every number-only person is this body with other numbers. | [`characters/classic/classic-mannequin.js`](../../characters/classic/classic-mannequin.js) | 1.0 | yes |
| <a href="../../characters/classic/classic-tess.js"><img src="https://charai.dev/docs/img/characters/classic-tess.png" width="260" alt="classic-tess"></a> | <a id="classic-tess"></a>**classic-tess** | A small girl (3 heads tall) with chestnut pigtails, a yellow tunic, a red scarf and red trainers; thin ink outline. | [`characters/classic/classic-tess.js`](../../characters/classic/classic-tess.js) | 16.9 | yes |
| <a href="../../characters/classic/classic-kai.js"><img src="https://charai.dev/docs/img/characters/classic-kai.png" width="260" alt="classic-kai"></a> | <a id="classic-kai"></a>**classic-kai** | A ten-year-old boy (3 heads) with messy dark hair, a red knitted scarf, a blue tunic and a wooden sword on his back. | [`characters/classic/classic-kai.js`](../../characters/classic/classic-kai.js) | 17.2 | yes |
| <a href="../../characters/classic/classic-ren.js"><img src="https://charai.dev/docs/img/characters/classic-ren.png" width="260" alt="classic-ren"></a> | <a id="classic-ren"></a>**classic-ren** | A small girl (3 heads) with black hair in a high bunch, a blue pinafore and a yellow scarf: tess recoloured. | [`characters/classic/classic-ren.js`](../../characters/classic/classic-ren.js) | 0.9 | yes |
| <a href="../../characters/classic/classic-tot.js"><img src="https://charai.dev/docs/img/characters/classic-tot.png" width="260" alt="classic-tot"></a> | <a id="classic-tot"></a>**classic-tot** | A toddler (2.3 heads) with a wisp of blond hair and a yellow romper. | [`characters/classic/classic-tot.js`](../../characters/classic/classic-tot.js) | 1.8 | no |
| <a href="../../characters/classic/classic-toddler.js"><img src="https://charai.dev/docs/img/characters/classic-toddler.png" width="260" alt="classic-toddler"></a> | <a id="classic-toddler"></a>**classic-toddler** | A toddler (2.3 heads) with short fair hair in an ochre top: numbers only. | [`characters/classic/classic-toddler.js`](../../characters/classic/classic-toddler.js) | 0.5 | yes |
| <a href="../../characters/classic/classic-teen.js"><img src="https://charai.dev/docs/img/characters/classic-teen.png" width="260" alt="classic-teen"></a> | <a id="classic-teen"></a>**classic-teen** | A teenager (6.2 heads) with short dark hair in a green tunic: numbers only. | [`characters/classic/classic-teen.js`](../../characters/classic/classic-teen.js) | 0.5 | yes |
| <a href="../../characters/classic/classic-nora.js"><img src="https://charai.dev/docs/img/characters/classic-nora.png" width="260" alt="classic-nora"></a> | <a id="classic-nora"></a>**classic-nora** | A woman (7 heads) in a red T-shirt, jeans and boots, with a swinging ponytail. | [`characters/classic/classic-nora.js`](../../characters/classic/classic-nora.js) | 1.1 | yes |
| <a href="../../characters/classic/classic-skye.js"><img src="https://charai.dev/docs/img/characters/classic-skye.png" width="260" alt="classic-skye"></a> | <a id="classic-skye"></a>**classic-skye** | A teenage girl with teal hair, a grey hoodie, black jeans, white trainers, a purple backpack and headphones. | [`characters/classic/classic-skye.js`](../../characters/classic/classic-skye.js) | 5.1 | yes |
| <a href="../../characters/classic/classic-vera.js"><img src="https://charai.dev/docs/img/characters/classic-vera.png" width="260" alt="classic-vera"></a> | <a id="classic-vera"></a>**classic-vera** | A tall woman with dark skin and her hair in a bun, in a long green dress with a gold hem. | [`characters/classic/classic-vera.js`](../../characters/classic/classic-vera.js) | 1.4 | yes |
| <a href="../../characters/classic/classic-tallwoman.js"><img src="https://charai.dev/docs/img/characters/classic-tallwoman.png" width="260" alt="classic-tallwoman"></a> | <a id="classic-tallwoman"></a>**classic-tallwoman** | A tall thin woman (7.6 heads) with auburn hair in a long purple dress: numbers and one garment. | [`characters/classic/classic-tallwoman.js`](../../characters/classic/classic-tallwoman.js) | 0.8 | yes |
| <a href="../../characters/classic/classic-athlete.js"><img src="https://charai.dev/docs/img/characters/classic-athlete.png" width="260" alt="classic-athlete"></a> | <a id="classic-athlete"></a>**classic-athlete** | A tall, muscular athlete (7.6 heads) with dark skin, a red vest and short shorts: numbers only. | [`characters/classic/classic-athlete.js`](../../characters/classic/classic-athlete.js) | 0.6 | yes |
| <a href="../../characters/classic/classic-titan.js"><img src="https://charai.dev/docs/img/characters/classic-titan.png" width="260" alt="classic-titan"></a> | <a id="classic-titan"></a>**classic-titan** | A basketball player in a red number 7 vest, black shorts, a white headband and white socks. | [`characters/classic/classic-titan.js`](../../characters/classic/classic-titan.js) | 1.7 | no |
| <a href="../../characters/classic/classic-baker.js"><img src="https://charai.dev/docs/img/characters/classic-baker.png" width="260" alt="classic-baker"></a> | <a id="classic-baker"></a>**classic-baker** | A heavy baker with a moustache, a tall white hat, a white tunic, a cream apron and checked trousers; speaks with an open-and-closed mouth. | [`characters/classic/classic-baker.js`](../../characters/classic/classic-baker.js) | 3.0 | yes |
| <a href="../../characters/classic/classic-bigman.js"><img src="https://charai.dev/docs/img/characters/classic-bigman.png" width="260" alt="classic-bigman"></a> | <a id="classic-bigman"></a>**classic-bigman** | A fat man (5.6 heads) in a blue smock with short brown hair: numbers only. | [`characters/classic/classic-bigman.js`](../../characters/classic/classic-bigman.js) | 0.6 | yes |
| <a href="../../characters/classic/classic-captain.js"><img src="https://charai.dev/docs/img/characters/classic-captain.png" width="260" alt="classic-captain"></a> | <a id="classic-captain"></a>**classic-captain** | An old sea captain with a white beard, a navy coat with gold buttons, a peaked cap and a walking stick. | [`characters/classic/classic-captain.js`](../../characters/classic/classic-captain.js) | 2.2 | yes |
| <a href="../../characters/classic/classic-duchess.js"><img src="https://charai.dev/docs/img/characters/classic-duchess.png" width="260" alt="classic-duchess"></a> | <a id="classic-duchess"></a>**classic-duchess** | A tall old lady with a grey bun in a long plum dress and a wide lilac hat. | [`characters/classic/classic-duchess.js`](../../characters/classic/classic-duchess.js) | 2.0 | yes |
| <a href="../../characters/classic/classic-gramps.js"><img src="https://charai.dev/docs/img/characters/classic-gramps.png" width="260" alt="classic-gramps"></a> | <a id="classic-gramps"></a>**classic-gramps** | A stooped old man, bald with a white fringe, glasses and a brown jacket with a fleece collar. | [`characters/classic/classic-gramps.js`](../../characters/classic/classic-gramps.js) | 2.2 | no |
| <a href="../../characters/classic/classic-gran.js"><img src="https://charai.dev/docs/img/characters/classic-gran.png" width="260" alt="classic-gran"></a> | <a id="classic-gran"></a>**classic-gran** | An old woman in a lilac dress and a dark beret, with round glasses, earrings and a walking stick. | [`characters/classic/classic-gran.js`](../../characters/classic/classic-gran.js) | 1.7 | yes |
| <a href="../../characters/classic/classic-oldman.js"><img src="https://charai.dev/docs/img/characters/classic-oldman.png" width="260" alt="classic-oldman"></a> | <a id="classic-oldman"></a>**classic-oldman** | A stooped old man (6.6 heads) with white hair in an olive smock: numbers only. | [`characters/classic/classic-oldman.js`](../../characters/classic/classic-oldman.js) | 0.6 | yes |
<!-- /characters:classic-people -->

Speaking: "yes" means the mouth moves with speech; "no" means the head is drawn without mouth shapes, so the mouth will not move well. Add `swaps.mouth` ([SPEECH.md](SPEECH.md)) to fix that in your own copy.

### Four-legged animals

<!-- characters:classic-four -->
| Picture | Name | What it is | File | KB | States |
| --- | --- | --- | --- | ---: | --- |
| <a href="../../characters/animals/classic-dog.js"><img src="https://charai.dev/docs/img/characters/classic-dog.png" width="260" alt="classic-dog"></a> | <a id="classic-dog"></a>**classic-dog** | A medium tan dog with a white blaze and socks, folded dark ears and a teal collar. | [`characters/animals/classic-dog.js`](../../characters/animals/classic-dog.js) | 4.8 | stand walk trot gallop back chase flee sit lie getup sniff look nuzzle bark shake startle wag stretch |
| <a href="../../characters/animals/classic-cat.js"><img src="https://charai.dev/docs/img/characters/classic-cat.png" width="260" alt="classic-cat"></a> | <a id="classic-cat"></a>**classic-cat** | A grey tabby with white socks and bib, green eyes and a long ringed tail. | [`characters/animals/classic-cat.js`](../../characters/animals/classic-cat.js) | 4.8 | stand walk trot back chase flee stalk crouch pounce sit lie getup sniff look nuzzle meow shake startle stretch |
| <a href="../../characters/animals/classic-tiger.js"><img src="https://charai.dev/docs/img/characters/classic-tiger.png" width="260" alt="classic-tiger"></a> | <a id="classic-tiger"></a>**classic-tiger** | A heavy striped big cat: burnt-orange coat, white cheek ruff, amber eyes and a black-tipped ringed tail. | [`characters/animals/classic-tiger.js`](../../characters/animals/classic-tiger.js) | 5.3 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle roar shake startle stretch |
| <a href="../../characters/animals/classic-lion.js"><img src="https://charai.dev/docs/img/characters/classic-lion.png" width="260" alt="classic-lion"></a> | <a id="classic-lion"></a>**classic-lion** | A male lion with a tawny coat, a big dark-brown mane and a dark tail tuft. | [`characters/animals/classic-lion.js`](../../characters/animals/classic-lion.js) | 4.4 | stand walk trot gallop back chase flee stalk crouch pounce sit lie getup sniff look nuzzle roar shake startle wag stretch |
| <a href="../../characters/animals/classic-deer.js"><img src="https://charai.dev/docs/img/characters/classic-deer.png" width="260" alt="classic-deer"></a> | <a id="classic-deer"></a>**classic-deer** | A white-tailed buck with a warm brown coat, big leaf ears and four-point antlers; the tail flags white when it bolts. | [`characters/animals/classic-deer.js`](../../characters/animals/classic-deer.js) | 4.1 | stand walk trot gallop bound stot back chase flee lie getup sniff look nuzzle shake startle graze |
| <a href="../../characters/animals/classic-zebra.js"><img src="https://charai.dev/docs/img/characters/classic-zebra.png" width="260" alt="classic-zebra"></a> | <a id="classic-zebra"></a>**classic-zebra** | A plains zebra: cream coat, black stripes, an upright striped mane and a tufted tail. | [`characters/animals/classic-zebra.js`](../../characters/animals/classic-zebra.js) | 3.8 | stand walk trot gallop back chase flee lie getup sniff look nuzzle shake startle graze wag |
| <a href="../../characters/animals/classic-camel.js"><img src="https://charai.dev/docs/img/characters/classic-camel.png" width="260" alt="classic-camel"></a> | <a id="classic-camel"></a>**classic-camel** | A one-humped dromedary with a sand coat, a long arched neck and a shaggy throat; it paces rather than trots. | [`characters/animals/classic-camel.js`](../../characters/animals/classic-camel.js) | 3.9 | stand walk trot back chase flee lie getup sniff look nuzzle shake startle graze |
| <a href="../../characters/animals/classic-elephant.js"><img src="https://charai.dev/docs/img/characters/classic-elephant.png" width="260" alt="classic-elephant"></a> | <a id="classic-elephant"></a>**classic-elephant** | A savanna elephant with warm grey hide, big rose-lined ears, ivory tusks and a trunk on springs. | [`characters/animals/classic-elephant.js`](../../characters/animals/classic-elephant.js) | 1.6 | stand walk charge back look reach curl lift trumpet flap swing threat |
| <a href="../../characters/animals/classic-bear.js"><img src="https://charai.dev/docs/img/characters/classic-bear.png" width="260" alt="classic-bear"></a> | <a id="classic-bear"></a>**classic-bear** | A very large dark-brown bear with gentle eyes. It starts lurking in the dark (two glowing eyes): use stand to bring it up. | [`characters/animals/classic-bear.js`](../../characters/animals/classic-bear.js) | 16.5 | stand lurk whimper relief sit rise bow nuzzle walk |
| <a href="../../characters/animals/classic-lamb.js"><img src="https://charai.dev/docs/img/characters/classic-lamb.png" width="260" alt="classic-lamb"></a> | <a id="classic-lamb"></a>**classic-lamb** | A small white lamb with a black face and legs and a tiny bell on a red collar (58 px tall). | [`characters/animals/classic-lamb.js`](../../characters/animals/classic-lamb.js) | 8.3 | stand bleat tremble walk pronk nuzzle lie |
<!-- /characters:classic-four -->

### Other animals

<!-- characters:classic-other -->
| Picture | Name | What it is | File | KB | States |
| --- | --- | --- | --- | ---: | --- |
| <a href="../../characters/animals/classic-bird.js"><img src="https://charai.dev/docs/img/characters/classic-bird.png" width="260" alt="classic-bird"></a> | <a id="classic-bird"></a>**classic-bird** | A small songbird with a blue back and an orange breast; hops, flies and sings. | [`characters/animals/classic-bird.js`](../../characters/animals/classic-bird.js) | 9.8 | perch hop flap fly peck sing flutter |
| <a href="../../characters/animals/classic-snake.js"><img src="https://charai.dev/docs/img/characters/classic-snake.png" width="260" alt="classic-snake"></a> | <a id="classic-snake"></a>**classic-snake** | A sand-coloured ground snake with chocolate saddles, a dark cap and a cream belly; no legs. | [`characters/animals/classic-snake.js`](../../characters/animals/classic-snake.js) | 1.2 | rest slither coil rear flick strike look |
| <a href="../../characters/animals/classic-frog.js"><img src="https://charai.dev/docs/img/characters/classic-frog.png" width="260" alt="classic-frog"></a> | <a id="classic-frog"></a>**classic-frog** | A leaf-green pond frog with olive blotches, a dark eye mask, gold eyes and a throat that swells. | [`characters/animals/classic-frog.js`](../../characters/animals/classic-frog.js) | 1.3 | sit hop leap crawl croak tongue look |
| <a href="../../characters/animals/classic-monkey.js"><img src="https://charai.dev/docs/img/characters/classic-monkey.png" width="260" alt="classic-monkey"></a> | <a id="classic-monkey"></a>**classic-monkey** | A chestnut monkey with a dark cap, a cream face mask, long arms and a spring-rooted tail. | [`characters/animals/classic-monkey.js`](../../characters/animals/classic-monkey.js) | 3.4 | rest walk run sit stand scratch pickup hoot leap swing |
| <a href="../../characters/animals/classic-eagle.js"><img src="https://charai.dev/docs/img/characters/classic-eagle.png" width="260" alt="classic-eagle"></a> | <a id="classic-eagle"></a>**classic-eagle** | A sea eagle with a dark-brown body and wings, a cream head and tail, a yellow beak and feet; flies and glides. | [`characters/animals/classic-eagle.js`](../../characters/animals/classic-eagle.js) | 2.6 | perch takeoff fly glide land flap |
<!-- /characters:classic-other -->

## How to customise a classic character

Six recipes. Each file below was run through the checker.

### People: three recipes

A person is changed by a new skin that `extends` the character: it takes everything of the original and only the fields you write change. Make it in your film's folder (`stories/films/<film>/skins/<name>.js`; the file name, `name` and key are the same word), then:

```
node tools/skincheck.cjs stories/films/<film>/skins/<name>.js     # must print OK: 0 errors
node tools/cast.cjs stories/films/<film>/skins/<name>.js out.png  # six poses: look at them
```

**1. Recolour: change `palette`.** Kai in other colours. The palette names are the ones in `characters/classic/classic-kai.js` (shades are written out when the skin has them).

```js
// characters/modern/ember.js - Kai in other colours: green tunic, ginger hair, darker skin, blue scarf.
(function (g) {
  (g.CharSkins = g.CharSkins || {}).ember = { name: 'ember', extends: 'classic-kai',
    palette: {
      skin: '#a8704a', skinShade: '#8a5636',
      hair: '#8a3a1e', hairShade: '#5e2612', hairLight: '#b85a34',
      top: '#2f8f5b', topShade: '#216b43', trim: '#f4d35e',
      accent: '#2a6fb5', accentShade: '#1f5388', stripe: '#4a90d4' } };
})(typeof self !== 'undefined' ? self : this);
```

**2. Change the body: `build` numbers (and `motion`).** The baker as a tall, thin man. This works for every skin that extends `mannequin` (all of them except `classic-tess`, `classic-kai` and `classic-ren`, which draw their own body and use `proportions`). `heads` is the height in heads; the numbers are in [CHARACTER.md](CHARACTER.md) "Choosing numbers". His apron and hat are the baker's, fitted to the new body.

```js
// characters/modern/lank.js - the baker as a tall, thin man: same hat, apron and moustache on a new body.
(function (g) {
  (g.CharSkins = g.CharSkins || {}).lank = { name: 'lank', extends: 'classic-baker',
    build:  { heads: 7.4, belly: 0.02, chest: 0.72, waist: 0.55, hips: 0.78, arm: 0.1, leg: 0.17 },
    motion: { weight: 0.1, energy: 0.6, posture: 0.2 } };
})(typeof self !== 'undefined' ? self : this);
```

**3. Add or swap a garment or hair: `parts` and `chains`.** Nora with a bob, a beanie and a long coat. A part you write replaces the original's part of that name (`hair`, `torso`, `arm`, `leg`, `skirt`); `null` removes one, here the ponytail chain. Garments are covers that fit any body ([CHARACTER.md](CHARACTER.md) "Clothes").

```js
// characters/modern/mina.js - Nora with a bob, a beanie and a long plum coat instead of the ponytail and T-shirt.
(function (g) {
  (g.CharSkins = g.CharSkins || {}).mina = { name: 'mina', extends: 'classic-nora',
    palette: { coat: '#7a3b5e', hat: '#e0b84a', hair: '#3a2a22' },
    parts: {
      hair: [
        { d: 'M-0.52 0.55C-0.6 1.05 0.1 1.2 0.44 0.82C0.2 0.92 -0.05 0.9 -0.1 0.4C-0.3 0.2 -0.5 0.3 -0.52 0.55Z', fill: 'hair' },
        { d: 'M-0.5 0.88C-0.45 1.3 0.45 1.3 0.5 0.88C0.2 0.96 -0.2 0.96 -0.5 0.88Z', fill: 'hat' } ],
      torso: [{ cover: true, loose: 0.02, fill: 'shirt' }, { cover: [0, 1.05], loose: 0.04, fill: 'coat' }],
      arm: { cover: [0, 0.95], loose: 0.03, fill: 'coat' },
      skirt: { skirt: true, length: 0.55, flare: 0.12, fill: 'coat', hem: { fill: 'hat', w: 0.04 } } },
    chains: { tail: null } };
})(typeof self !== 'undefined' ? self : this);
```

### Animals: three recipes


A puppet cannot `extends` another, because its head is code. Copy the classic file (`characters/animals/classic-<name>.js`) to your film's folder (`stories/films/<film>/puppets/<name>.js`), give it a new name in two places (`name:` and the last line), and change only the one thing the recipe is about. Each file below is the complete puppet, so you can paste it as it stands. Use it with `puppet Rusty = ginger at 300`, then:

```
node tools/check.cjs stories/films/<film>                    # must print OK: 0 errors
node tools/sheet.cjs stories/films/<film> sheet.png --n=6    # look at the frames
```

**1. Colours: the palette.** The cat as a ginger tabby: the coat, its shadow tone (`coatDark`), the stripes, the eyes and the tail tip. Every colour has a darker twin for the far side, so change both.

```js
// puppets/ginger.js - the cat in a ginger tabby coat with green eyes: only the palette changed.
//   puppet Rusty = ginger at 300
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/core/quad.js loaded first
  const C = { coat: '#dd8a32', coatDark: '#b0641c', stripe: '#a85a16', white: '#f2eee6', whiteDark: '#cdc8bd',
    nose: '#d98a93', eye: '#7ab648', pupil: '#1c1d1a', inner: '#d9a3a6', mouth: '#7a3036', whisker: '#f7f4ee',
    paw: '#f2eee6', pawDark: '#cdc8bd', tailTip: '#a85a16' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    let o = '';
    // far ear first (behind the skull), then the skull
    o += k.ear('prick', [0.08 * s, -0.36 * s], 0.5 * s, -14 - p.earFar * 0.8, C.coatDark);
    const ja = 26 * p.jaw, hinge = [0.32 * s, 0.14 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.36 * s)} ${r(0.1 * s)}L${r(0.82 * s)} ${r(0.1 * s)}L${r(0.74 * s)} ${r(0.2 * s)}L${r(0.4 * s)} ${r(0.22 * s)}Z" fill="${C.mouth}"/>` : '') +
      `<path d="M${r(0.3 * s)} ${r(0.12 * s)}C${r(0.5 * s)} ${r(0.18 * s)} ${r(0.66 * s)} ${r(0.16 * s)} ${r(0.76 * s)} ${r(0.16 * s)}C${r(0.72 * s)} ${r(0.26 * s)} ${r(0.5 * s)} ${r(0.3 * s)} ${r(0.34 * s)} ${r(0.26 * s)}Z" fill="${C.white}"/></g>`;
    o += k.blob([[-0.08 * s, 0.02 * s], [0.02 * s, -0.3 * s], [0.34 * s, -0.42 * s], [0.62 * s, -0.3 * s], [0.8 * s, -0.08 * s],
      [0.84 * s, 0.06 * s], [0.66 * s, 0.17 * s], [0.3 * s, 0.24 * s], [0.04 * s, 0.2 * s]], C.coat);
    // tabby stripes on the forehead, white muzzle and cheek
    o += `<path d="M${r(0.3 * s)} ${r(-0.4 * s)}L${r(0.34 * s)} ${r(-0.27 * s)}M${r(0.42 * s)} ${r(-0.39 * s)}L${r(0.44 * s)} ${r(-0.27 * s)}M${r(0.2 * s)} ${r(-0.36 * s)}L${r(0.25 * s)} ${r(-0.25 * s)}M${r(0.06 * s)} ${r(-0.05 * s)}L${r(0.2 * s)} ${r(-0.02 * s)}M${r(0.08 * s)} ${r(0.06 * s)}L${r(0.2 * s)} ${r(0.05 * s)}" stroke="${C.stripe}" stroke-width="${r(0.045 * s)}" stroke-linecap="round" fill="none"/>`;
    o += k.blob([[0.6 * s, -0.12 * s], [0.84 * s, -0.04 * s], [0.84 * s, 0.07 * s], [0.68 * s, 0.17 * s], [0.48 * s, 0.14 * s], [0.5 * s, 0.0]], C.white);
    o += `<path d="M${r(0.8 * s)} ${r(-0.07 * s)}L${r(0.87 * s)} ${r(-0.05 * s)}L${r(0.82 * s)} ${r(0.02 * s)}Z" fill="${C.nose}"/>`;
    // eye: almond, green, slit pupil; shut = a curve
    const ex = 0.55 * s, ey = -0.17 * s, shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.08 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.08 * s)} ${r(ey - 0.01 * s)}" stroke="${C.pupil}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<path d="M${r(ex - 0.09 * s)} ${r(ey)}Q${r(ex)} ${r(ey - 0.1 * s)} ${r(ex + 0.09 * s)} ${r(ey - 0.02 * s)}Q${r(ex)} ${r(ey + 0.08 * s)} ${r(ex - 0.09 * s)} ${r(ey)}Z" fill="${C.eye}"/>` +
      `<ellipse cx="${r(ex + 0.01 * s)}" cy="${r(ey - 0.01 * s + (p.eye || 0) * -0.02 * s)}" rx="${r(0.018 * s)}" ry="${r(0.05 * s)}" fill="${C.pupil}"/>`;
    // whiskers
    o += `<path d="M${r(0.72 * s)} ${r(0.06 * s)}L${r(1.12 * s)} ${r(-0.02 * s)}M${r(0.72 * s)} ${r(0.08 * s)}L${r(1.1 * s)} ${r(0.12 * s)}M${r(0.7 * s)} ${r(0.1 * s)}L${r(1.02 * s)} ${r(0.22 * s)}" stroke="${C.whisker}" stroke-width="${r(0.018 * s)}" stroke-linecap="round" opacity="0.9"/>`;
    // near ear
    o += k.ear('prick', [0.26 * s, -0.38 * s], 0.52 * s, -6 - p.ear * 0.8, C.coat, C.inner);
    return o;
  }
  function marks(p, B, C, k) {   // white bib and tabby stripes over the back
    let o = k.blob([k.at(1, 0.42, 0.05), k.at(1, 0.36, -0.3), k.at(1, 0.05, -0.48), k.at(0.88, 0, -0.42), k.at(0.94, 0.08, -0.05)], C.white);
    for (const s of [0.12, 0.3, 0.48, 0.66]) {
      const a = k.at(s, 0, 0.47), b = k.at(s - 0.04, 0, 0.12), m = k.at(s + 0.03, 0, 0.3);
      o += `<path d="M${k.P2(a)}Q${k.P2(m)} ${k.P2(b)}" stroke="${C.stripe}" stroke-width="${k.r1(0.1 * B.chest)}" stroke-linecap="round" fill="none"/>`;
    }
    return o;
  }

  const cat = Q.make({
    name: 'ginger', seed: 7, voice: 'meow', curl: true, wag: false, tailRun: 4,
    body: { length: 72, chest: 31, leg: 33, head: 32, neck: 16, tail: 68, ear: 'prick', tuck: 0.35, thick: 1.15, paw: 1,
      tailWidth: [0.34, 0.24], tailCarry: 40, neckAngle: 38, headAngle: -6, gallop: false, trotAt: 5.2, ramp: 0.4, hunter: true },
    palette: C, head, marks,
  });
  (g.CharPuppets = g.CharPuppets || {}).ginger = cat;
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

**2. Body: the `body` numbers.** The dog on a long, low body (a basset): `length` 140, `leg` 26, bigger paws, a lower belly (`tuck`), a lower tail and a lower head carriage. The meaning of every number is in the table in [ANIMALS.md](ANIMALS.md).

```js
// puppets/basset.js - the dog on a long, low body: only the body numbers changed.
//   puppet Bo = basset at 300
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/core/quad.js loaded first
  const C = { coat: '#c8894a', coatDark: '#9c6532', white: '#f4ead9', whiteDark: '#d3c3aa', ear: '#6e4327', earDark: '#4e2d18',
    nose: '#2a1d17', eye: '#211712', mouth: '#7a2b2b', tongue: '#e37b84', collar: '#2f8a92', tag: '#e8b84a',
    paw: '#f4ead9', pawDark: '#d3c3aa', tailTip: '#f4ead9' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    const ja = 30 * p.jaw;                        // lower jaw drop, degrees
    let o = '';
    // lower jaw hinged under the eye
    const hinge = [0.42 * s, 0.12 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.42 * s)} ${r(0.05 * s)}L${r(0.98 * s)} ${r(0.05 * s)}L${r(0.92 * s)} ${r(0.16 * s)}L${r(0.45 * s)} ${r(0.2 * s)}Z" fill="${C.mouth}"/>` : '') +
      (p.tongue > 0.05 ? `<path d="M${r(0.6 * s)} ${r(0.13 * s)}C${r(0.8 * s)} ${r(0.12 * s)} ${r(0.92 * s)} ${r((0.2 + 0.25 * p.tongue) * s)} ${r(0.82 * s)} ${r((0.26 + 0.25 * p.tongue) * s)}C${r(0.72 * s)} ${r((0.3 + 0.2 * p.tongue) * s)} ${r(0.62 * s)} ${r(0.22 * s)} ${r(0.6 * s)} ${r(0.13 * s)}Z" fill="${C.tongue}"/>` : '') +
      `<path d="M${r(0.36 * s)} ${r(0.08 * s)}C${r(0.6 * s)} ${r(0.14 * s)} ${r(0.82 * s)} ${r(0.12 * s)} ${r(0.92 * s)} ${r(0.12 * s)}C${r(0.92 * s)} ${r(0.2 * s)} ${r(0.7 * s)} ${r(0.26 * s)} ${r(0.42 * s)} ${r(0.24 * s)}Z" fill="${C.white}"/></g>`;
    // skull and muzzle
    o += k.blob([[-0.12 * s, -0.05 * s], [0.08 * s, -0.36 * s], [0.42 * s, -0.4 * s], [0.62 * s, -0.24 * s], [0.98 * s, -0.16 * s],
      [1.04 * s, 0.0], [0.9 * s, 0.1 * s], [0.45 * s, 0.14 * s], [0.08 * s, 0.22 * s]], C.coat);
    // white blaze down the face and the muzzle
    o += k.blob([[0.5 * s, -0.36 * s], [0.62 * s, -0.22 * s], [0.98 * s, -0.15 * s], [1.03 * s, 0.0], [0.9 * s, 0.1 * s], [0.6 * s, 0.1 * s], [0.52 * s, -0.12 * s]], C.white);
    // nose
    o += k.ell([0.99 * s, -0.1 * s], 0.085 * s, 0.07 * s, -10, C.nose);
    // eye: a soft dark eye with a light; closes as a line
    const ex = 0.46 * s, ey = -0.2 * s;
    const shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.06 * s)} ${r(ey + 0.01 * s)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.06 * s)} ${r(ey + 0.01 * s)}" stroke="${C.eye}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<circle cx="${r(ex)}" cy="${r(ey + (p.eye || 0) * -0.02 * s)}" r="${r(0.055 * s)}" fill="${C.eye}"/><circle cx="${r(ex + 0.02 * s)}" cy="${r(ey - 0.025 * s)}" r="${r(0.018 * s)}" fill="#fff"/>` +
      `<path d="M${r(ex - 0.08 * s)} ${r(ey - 0.09 * s)}Q${r(ex)} ${r(ey - 0.13 * s)} ${r(ex + 0.07 * s)} ${r(ey - 0.08 * s)}" stroke="${C.coatDark}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    // near ear: a folded flap that swings on its spring
    o += k.ear('drop', [0.1 * s, -0.3 * s], 0.5 * s, -18 - p.ear * 0.9, C.ear);
    return o;
  }
  // far ear, drawn behind the head in the darker tone
  const headFar = (p, B, C, k) => k.ear('drop', [0.16 * B.head, -0.34 * B.head], 0.46 * B.head, -40 - p.earFar * 0.9, C.earDark);
  function marks(p, B, C, k) {   // white chest blaze
    return k.blob([k.at(1, 0.4, 0.12), k.at(1, 0.36, -0.28), k.at(1, 0.05, -0.48), k.at(0.86, 0, -0.44), k.at(0.92, 0.05, -0.05)], C.white);
  }
  function collar(p, B, C, k, N0, N1) {
    const q = [k.lerp(N0[0], N1[0], 0.55), k.lerp(N0[1], N1[1], 0.55)], d = [N1[0] - N0[0], N1[1] - N0[1]], l = Math.hypot(d[0], d[1]) || 1;
    const nx = -d[1] / l, ny = d[0] / l, w = 0.3 * B.chest;
    const a = [q[0] + nx * w, q[1] + ny * w], b = [q[0] - nx * w, q[1] - ny * w];
    return k.limb(a, b, 0.11 * B.chest, 0.11 * B.chest, C.collar) + `<circle cx="${k.r1(a[0] + 2)}" cy="${k.r1(a[1] + 0.09 * B.chest)}" r="${k.r1(0.07 * B.chest)}" fill="${C.tag}"/>`;
  }

  const dog = Q.make({
    name: 'basset', seed: 3, voice: 'bark', pant: true,
    body: { length: 140, chest: 44, leg: 26, head: 46, neck: 34, tail: 48, ear: 'drop', tuck: 0.2, thick: 1.15, paw: 1.3,
      tailWidth: [0.26, 0.1], tailCarry: 30, neckAngle: 38, headAngle: -16, gallop: true, trotAt: 4.6, gallopAt: 11 },
    palette: C, head, headFar, marks, collar,
  });
  (g.CharPuppets = g.CharPuppets || {}).basset = dog;
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

**3. Markings: `pattern`.** The dog as a dalmatian: a white coat and black ears in the palette, and `pattern: { type: 'spots', n: 22, size: 0.06 }` in the body, which places the spots once and carries them with the spine. `'stripes'` and `'rosettes'` work the same way (the table "Parts and patterns" in [ANIMALS.md](ANIMALS.md)); the spot colour is `stripe`.

```js
// puppets/dalmatian.js - the dog with a white coat, black ears and a spotted body: palette plus a spots pattern.
//   puppet Dot = dalmatian at 300
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/core/quad.js loaded first
  const C = { coat: '#f3efe6', coatDark: '#cfc8ba', white: '#fffdf8', whiteDark: '#d9d3c6', ear: '#2b2521', earDark: '#1b1714', stripe: '#2b2521',
    nose: '#2a1d17', eye: '#211712', mouth: '#7a2b2b', tongue: '#e37b84', collar: '#2f8a92', tag: '#e8b84a',
    paw: '#f3efe6', pawDark: '#cfc8ba', tailTip: '#f3efe6' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    const ja = 30 * p.jaw;                        // lower jaw drop, degrees
    let o = '';
    // lower jaw hinged under the eye
    const hinge = [0.42 * s, 0.12 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.42 * s)} ${r(0.05 * s)}L${r(0.98 * s)} ${r(0.05 * s)}L${r(0.92 * s)} ${r(0.16 * s)}L${r(0.45 * s)} ${r(0.2 * s)}Z" fill="${C.mouth}"/>` : '') +
      (p.tongue > 0.05 ? `<path d="M${r(0.6 * s)} ${r(0.13 * s)}C${r(0.8 * s)} ${r(0.12 * s)} ${r(0.92 * s)} ${r((0.2 + 0.25 * p.tongue) * s)} ${r(0.82 * s)} ${r((0.26 + 0.25 * p.tongue) * s)}C${r(0.72 * s)} ${r((0.3 + 0.2 * p.tongue) * s)} ${r(0.62 * s)} ${r(0.22 * s)} ${r(0.6 * s)} ${r(0.13 * s)}Z" fill="${C.tongue}"/>` : '') +
      `<path d="M${r(0.36 * s)} ${r(0.08 * s)}C${r(0.6 * s)} ${r(0.14 * s)} ${r(0.82 * s)} ${r(0.12 * s)} ${r(0.92 * s)} ${r(0.12 * s)}C${r(0.92 * s)} ${r(0.2 * s)} ${r(0.7 * s)} ${r(0.26 * s)} ${r(0.42 * s)} ${r(0.24 * s)}Z" fill="${C.white}"/></g>`;
    // skull and muzzle
    o += k.blob([[-0.12 * s, -0.05 * s], [0.08 * s, -0.36 * s], [0.42 * s, -0.4 * s], [0.62 * s, -0.24 * s], [0.98 * s, -0.16 * s],
      [1.04 * s, 0.0], [0.9 * s, 0.1 * s], [0.45 * s, 0.14 * s], [0.08 * s, 0.22 * s]], C.coat);
    // white blaze down the face and the muzzle
    o += k.blob([[0.5 * s, -0.36 * s], [0.62 * s, -0.22 * s], [0.98 * s, -0.15 * s], [1.03 * s, 0.0], [0.9 * s, 0.1 * s], [0.6 * s, 0.1 * s], [0.52 * s, -0.12 * s]], C.white);
    // nose
    o += k.ell([0.99 * s, -0.1 * s], 0.085 * s, 0.07 * s, -10, C.nose);
    // eye: a soft dark eye with a light; closes as a line
    const ex = 0.46 * s, ey = -0.2 * s;
    const shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.06 * s)} ${r(ey + 0.01 * s)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.06 * s)} ${r(ey + 0.01 * s)}" stroke="${C.eye}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<circle cx="${r(ex)}" cy="${r(ey + (p.eye || 0) * -0.02 * s)}" r="${r(0.055 * s)}" fill="${C.eye}"/><circle cx="${r(ex + 0.02 * s)}" cy="${r(ey - 0.025 * s)}" r="${r(0.018 * s)}" fill="#fff"/>` +
      `<path d="M${r(ex - 0.08 * s)} ${r(ey - 0.09 * s)}Q${r(ex)} ${r(ey - 0.13 * s)} ${r(ex + 0.07 * s)} ${r(ey - 0.08 * s)}" stroke="${C.coatDark}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    // near ear: a folded flap that swings on its spring
    o += k.ear('drop', [0.1 * s, -0.3 * s], 0.5 * s, -18 - p.ear * 0.9, C.ear);
    return o;
  }
  // far ear, drawn behind the head in the darker tone
  const headFar = (p, B, C, k) => k.ear('drop', [0.16 * B.head, -0.34 * B.head], 0.46 * B.head, -40 - p.earFar * 0.9, C.earDark);
  function marks(p, B, C, k) {   // white chest blaze
    return k.blob([k.at(1, 0.4, 0.12), k.at(1, 0.36, -0.28), k.at(1, 0.05, -0.48), k.at(0.86, 0, -0.44), k.at(0.92, 0.05, -0.05)], C.white);
  }
  function collar(p, B, C, k, N0, N1) {
    const q = [k.lerp(N0[0], N1[0], 0.55), k.lerp(N0[1], N1[1], 0.55)], d = [N1[0] - N0[0], N1[1] - N0[1]], l = Math.hypot(d[0], d[1]) || 1;
    const nx = -d[1] / l, ny = d[0] / l, w = 0.3 * B.chest;
    const a = [q[0] + nx * w, q[1] + ny * w], b = [q[0] - nx * w, q[1] - ny * w];
    return k.limb(a, b, 0.11 * B.chest, 0.11 * B.chest, C.collar) + `<circle cx="${k.r1(a[0] + 2)}" cy="${k.r1(a[1] + 0.09 * B.chest)}" r="${k.r1(0.07 * B.chest)}" fill="${C.tag}"/>`;
  }

  const dog = Q.make({
    name: 'dalmatian', seed: 3, voice: 'bark', pant: true,
    body: { length: 112, chest: 46, leg: 64, head: 42, neck: 44, tail: 56, ear: 'drop', tuck: 0.6, thick: 1, paw: 1,
      tailWidth: [0.26, 0.1], tailCarry: 18, neckAngle: 50, headAngle: -10, gallop: true, trotAt: 4.6, gallopAt: 11,
      pattern: { type: 'spots', n: 22, size: 0.06 } },
    palette: C, head, headFar, marks, collar,
  });
  (g.CharPuppets = g.CharPuppets || {}).dalmatian = dog;
})(typeof globalThis !== 'undefined' ? globalThis : this);
```
