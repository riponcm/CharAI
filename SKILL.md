---
name: charai
description: Animate 2D cartoon people and animals from a text script. Use when the user wants to animate a character or animal (dog, cat, bird, tiger, elephant, snake), make a short film or cartoon of people walking, running, talking, turning to the camera, hugging, waving or carrying a box, two characters acting together, lip sync a line, write or fix a .char file, design a character (a fat chef, a child, an elder, an animal), add an action such as a cartwheel, render to MP4, transparent WebM, ProRes, PNG frames or animated SVG, or put characters over Remotion, HyperFrames or a web page. Deterministic engine, Node only. Draws characters only; no scenery, no 3D.
---

# CharAI

CharAI is a 2D character animation engine. You write a `.char` script (who, what, when) and, only for a new person or animal, one small data file; the engine supplies skeleton, motion, hair and cloth, lip sync and contact. Characters only: no scenery, no 3D. Run every command from the engine folder (the one holding this file).

## Setup

```
node --version                                             # v22.12 or higher
node tools/check.cjs stories/examples/hello.char                   # last line: OK: 0 errors, ...
node tools/sheet.cjs stories/examples/hello.char hello.png --n=8   # last line: ... 8 frames of 8s (no page errors)
```

It works if the second prints `OK:` and the third writes the PNG. Sheet, look, cast, render and export need `puppeteer-core` plus Chrome or Edge (MP4 also needs ffmpeg); if the third fails on puppeteer, run `npm install` once. The check tools need nothing.

## Pick your job

| The user says | Do this |
| --- | --- |
| "a film of a girl waving", "two friends hug", "a dog trots in" | Start from a scene, then Write a film |
| "a longer story", "keep the same character" | One character, a long film |
| "a fat chef", "a grandmother with a cane" | Draw a character (or use one from the cast) |
| "cartoon", "funny", "big expressions", Krishna or Shiva stories in the film look | Cartoon style |
| "natural", "painted", "less cartoon" people | Painted people |
| "an otter", "a grey cat" | A new animal (look in the cast first) |
| "make him do a cartwheel" | Add an action (`ls src/actions/` first) |
| "put it on my page", "MP4", "transparent video" | Embed or export |

## Cast

Use any by name, no copying. People (`actor Mia = skin mia at 500`): mia child in a yellow raincoat, tess schoolgirl with pigtails, ren small girl in dungarees, finn red-haired boy, kai boy with a red scarf, toddler three-year-old, tot baby toddler, pia sporty girl, teen lanky boy, skye girl with headphones, zuri woman in dungarees, nora practical woman, vera tall elegant woman, tallwoman dreamy giantess, duchess haughty lady, rosa big woman in a gown, athlete sprinter, titan huge strongman, bigman shy big man, baker chef, bram bearded sailor, captain old sea captain, otto tall lean old man, gramps cheerful grandpa, gran small old lady, oldman old man with a cane, mannequin plain base.

Animals (`puppet Rex = dog at 300`): dog terrier, cat black cat, tiger striped, lion maned, bear brown, deer stag, zebra striped, camel blanketed, lamb woolly, elephant grey-blue, monkey chestnut, eagle flying, bird songbird, frog green, snake honey-coloured.

The popular cast, people too (`actor Merlin = skin wizard at 300`):

- Heroes: superhero superheroine nighthero ninja samurai knight pirate viking treasurehunter cowboy gladiator secretagent
- Games: spikefighter magicalgirl swordhero robotpilot catstreamer elfmage dwarfsmith orcwarrior healer hoodthief demonhunter gamer
- Fairy tales: wizard witch princess prince fairy mermaid genie elfking ogre goblin gnome angel
- Spooky: vampire werewolf zombie skeleton ghost mummy reaper pumpkinhead littledevil madscientist
- Space: astronaut greenalien robotpal android cyberhacker bountyhunter timetraveller starcommander
- Legends: sherlock zeus robinhood kingarthur santa monkeyking redhood alice cleopatra medusa thor anubis
- Everyday: angrychef firefighter doctor policeofficer teacher rockstar dj skateboarder tiredworker grumpyboss
- India: rishi jogi babaji maharaja maharani dadi chaiwala kisan priya dulhan dulha veer
- Hindu gods and epic heroes (people pray to many of them: keep scenes respectful): krishna littlekrishna balram rama sita lakshman hanuman balhanuman shiva parvati ganesha kartikeya vishnu lakshmi brahma saraswati durga kali surya kubera narasimha
- American legends: unclesam ladyliberty paulbunyan headlesshorseman johnhenry johnnyappleseed pecosbill ripvanwinkle
- American storybooks (as in the old books, not the films): dorothy scarecrow tinwoodman cowardlylion wickedwitch tomsawyer huckfinn
- American history (real people: keep scenes respectful, invent no quotes): lincoln washington benfranklin harriettubman annieoakley ameliaearhart
- Everyday America: quarterback cheerleader basketballstar baseballplayer cowgirl waitress biker jazztrumpeter factoryworker
- Heroes and mysteries: starshield flightinventor wallclimber lavagiant sailortoon bigfoot greyalien mothman
- Stick figures (simple lines, funny and quick to read; use a light or colourful place): stickman stickwoman stickdad stickcool stickboy stickgirl stickgrandpa stickgrandma stickgamer stickskater stickboss stickdoctor stickchef stickbuilder stickgraduate stickrocker stickhero stickqueen stickmuscle stickchamp stickninja stickfighter stickshadow stickblue toonmax toongus toonrita toonkid toonnana toonzed

Creatures (`puppet Ember = dragon at 300`): dragon babydragon unicorn trex panda fox wolf penguin capybara axolotl shiba orangecat duck phoenix bison turkey. Their states: `docs/CHARACTERS.md`. When someone asks for a famous owned character, use or draw an original of that type instead.

The older drawings are `classic-<name>` (`skin classic-kai`, `puppet Rex = classic-dog at 300`). Props: `ball box chair door lantern loaf thorn`. Pictures: `docs/CHARACTERS.md`.

## Start from a scene

`stories/scenes/` holds 206 ready scripts, 5 seconds or less each (list: `docs/other-styles/SCENES.md`). For most film jobs, copy the nearest one and change it. Names start with the character (`mia-skip`, `tiger-roar`), or `pair-`, `carry-`, `stumble-`, `listen-`, `wild-` for several characters or props. Each also has a clip in `media/scenes/` if the folder has it.

```
ls scenes | grep -i hug                      # find one (pair-hug.char)
node tools/check.cjs stories/scenes/pair-hug.char    # it runs as it is
```

Copy it to `stories/films/<name>/film.char`, change cast, places and times, then check and look. If it uses an action from `stories/scenes/actions/` (the check says it has no such action), copy that file into `stories/films/<name>/actions/`.

## Write a film

1. Make `stories/films/<name>/film.char`: header, then timed lines. Start from a scene or `stories/examples/skill-demo.char`. Only a character you draw yourself goes in `stories/films/<name>/skins/` or `puppets/`.
2. Check: `node tools/check.cjs stories/films/<name> --timeline`. Success: `OK: 0 errors`. Fix every ERROR, read every WARNING. `--timeline` prints real end times.
3. Look: `node tools/sheet.cjs stories/films/<name> sheet.png --n=12`, open it. Every actor visible, nobody inside another.
4. Render: `node tools/render.cjs stories/films/<name> out.mp4 --fps=24 --bg=warm` (`--bg` paints a plain backdrop; without it the background of the MP4 is dark; `--scale=1.5` gives 1920x1080; `--blur` adds film motion blur for running, fights and dances, three to five times slower).

`stories/examples/skill-demo.char`:

```
film "Fresh loaf" 14s        # title, length
stage width=1400 ground=610 scale=80    # bare stage: no scenery
actor Baker = skin baker at 700 facing left
actor Tot = skin tot at 150
prop loaf at 850     # a prop lying at x=850

0.0  cam: cut(to=520, zoom=1.3) # absolute time
0.0  Baker: mood(happy), idle() # two channels, one line
0.0  Tot: face(happy)
0.5  Tot: run(to=420)
0.5  Baker: say("Hello, little one!", for=1.8)  # lip sync from the text
0.5  caption: "Hello, little one!", by=Baker, for=1.8   # a speech bubble
+0   Baker: give(with=Tot, prop=loaf, speed=2.5)  # pair action: one line drives both
+0   Tot: turn(to=front), face(proud) # faces the camera
2.0  cam: frame(on=Tot+Baker, over=1.2)  # close-up on both
+0.5 Tot: wave() # 0.5 s after Tot's last line ends
9.5  cam: home(over=1.0) # leave the close-up
9.5  cam: pan(to=600, over=1.0)
11.6 card: "Fresh loaf" # end card
```

### Grammar

One statement per line; `#` starts a comment; names are case-sensitive.

| Header line | Meaning |
| --- | --- |
| `film "Title" 12s` | first line: title, length |
| `stage width=2400 ground=600 scale=68` | bare stage (defaults shown); `scale` = px per head unit; `listen=off` stops idle listening |
| `set hillside [dusk]` | scenery; variants `day dawn dusk night` |
| `actor N = skin S at X [facing left] [scale=1] [listen=off]` | a person. `X` = pixels, an anchor, or a name |
| `puppet N = dog at X [facing left] [scale=1]` | an animal |
| `prop K [as N] [at X] [scale=1]` | object; without `at` it appears when first held |

Timed line: `<time> <target>: call(args), call(args)`. Time is seconds (`4.5`) or `+n` = n seconds after the same target's previous line finishes. A target's lines go forward in time. Targets: an actor or puppet, `cam`, `caption`, `card`, `wind`, `clock`. Arguments: positional (`wave(both)`) or `key=value`; text in `"quotes"`.

Calls on one line start together and use different channels. Actor channels: `body` (one at a time; start the next body line with `+0`), `arms`, `face`, `mood`, `look`, `say`; all but `body` run beside a walk. Camera channels: pos (`pan follow cut`), `zoom`, `shake`, `fade`, frame (`frame home`).

| Group | Calls (required arguments first) |
| --- | --- |
| moving | `walk(to, speed=1, gait=stroll\|hurry\|trudge\|carry)` `run(to, speed=1, end=stop\|skid)` `sneak(to)` `enter(from=left)` `jump(to, height=1)` `turn()` (other way) `turn(to=front\|threequarter\|side\|backquarter\|back)` `walk(view=back, far=4)` (away from the camera; `view=front` toward it, also on `run`) `bounce(times=3)` |
| poses | `idle()` `stand()` `kneel()` `crouch()` `sit(on=0)` `recoil()` |
| gestures | `wave(hand=near\|far\|both)` `hi()` `point(at, for=1.5)` `reach(at, for=1.2)` `cheer()` `jumpjoy()` `bow()` `shrug()` `clap(times=4, beat=0.34)` `dance()` `disco()` `twist()` `armsup()` (the four dances: write `for=4`, `8`, `12`; one beat is 0.5 s) `skip()` `thumbsup()` `namaste()` `bless(for=2)` `meditate()` (sits cross-legged) `playflute(for=3)` `salute()` `think()` `yawn()` `cry()` `gasp()` `laugh()` `facepalm()` `armscrossed()` `handsonhips()` `count(n=3)` `explain(for)` `beckon()` `dismiss()` `shakehead()` `tantrum()` `stumble()` `tripfall()` (all files in `src/actions/`) |
| with a thing in `wear.hold` | `ready(for=2)` `swing(times=1, hands=2)` (the blow lands after 0.7 to 1.2 s, later for the heavy and old) `sweep(for=3)` (a broom): both hands on the sword, axe, staff or broom; `dribble(for=3)` a basketball; `throwball()` a football, baseball or basketball; `playtrumpet(for=3)` |
| feelings | `mood(name, strength=1)` neutral happy sad angry scared tired proud shy; `face(mood, strength=1)` adds excited surprised determined |
| face, speech | `look(at=front)` a name or up down front back; `nod()`; `say("text", for=0, beats=0, style=calm\|excited\|whisper\|firm)` |
| pairs | `hug(with)` `handshake(with)` `highfive(with)` `pat(with)` `shove(with)` `punchblock(with)` `punchfall(with)` `give(with, prop)` `throwto(with, prop)`; `speed=` or `for=` sets length |
| props | `pickup(prop)` `putdown()` `hold(prop, how=front\|up\|side\|pinch, weight=0, quick=0)` `drop()` `sit(on=chair)` `knock(on=door)` |
| camera | `cam: pan(to, over=1.5)` `follow(target)` `cut(to, zoom=0)` `zoom(to, over=1)` `shake()` `fade(dir=out\|in)` `frame(on, top=head, bottom=thigh, x=0.35)` `home()` |
| text, world | `caption: "text", for=3, by=Name` `caption: clear` `card: "text", sub="..."` `wind: gust(amount=1, over=1.5)` |

`speed` multiplies the normal pace for people (`speed=1.2`), but is pixels per second for animals (`speed=200`). `zoom` above about 1.5 can cut off feet: look at the picture. For a close-up of a face, `top=head` can clip the hair; zoom out a little if it does. `card` darkens the whole picture; use `caption` for a light "The End".

`frame` levels: head chin chest waist hip thigh knee feet. Full tables: `docs/other-styles/AUTHORING.md`.

People turn: clapping, folded arms, hands on hips, singing and waving read best after `turn(to=front)`; bowing, pointing and looking around read best from the side. A walk goes back to the side by itself. `walk(to=1300)` then `+0 ... run(to=3000)` speeds up with no stop. Someone idle near a speaker looks over, nods and blinks by itself. A box (`hold(prop=box, how=front, weight=1, quick=1)`, then `walk(to=..., gait=carry)`) is held at the belly.

On screen a person is about `height` x `scale` x 3 px tall: 1.7 m at `scale=80` is about 410 px. Use `scale=80` for adults, about 110 for a child alone.

## One character, a long film

Keep one character file (or one library name) and write the film as many short scenes. Same file, same `scale`, `ground` and `--bg` give the same look everywhere. Two ways, both tried:

**A. Separate clips, joined with ffmpeg** (simplest). One `.char` per scene with the same `stage` line, rendered with the same `--fps` and `--bg`:

```
node tools/render.cjs stories/films/story/1.char stories/films/story/1.mp4 --fps=24 --bg=warm    # and 2, 3
printf "file '1.mp4'\nfile '2.mp4'\nfile '3.mp4'\n" > stories/films/story/list.txt
ffmpeg -y -f concat -safe 0 -i stories/films/story/list.txt -c copy stories/films/story/story.mp4
```

(PowerShell: `Set-Content stories/films/story/list.txt "file '1.mp4'","file '2.mp4'","file '3.mp4'"`.) Each scene starts fresh: put the actor where the last one ended, with the same `facing`. A finished example, one minute in 12 scenes: `stories/films/mia-and-rex/`. For a story with an adult and a child, `scale=68` leaves room to zoom in.

**B. One `.char`, camera cuts.** One actor line per scene with the same skin, placed far apart on a wide stage, and a `cam: cut` at each scene start:

```
film "Mia and the key" 12s
stage width=4000 ground=610 scale=107
actor MiaA = skin mia at 640
actor MiaB = skin mia at 1700
actor MiaC = skin mia at 3200

0.0  cam: cut(to=640, zoom=1)
0.0  MiaA: turn(to=front), mood(happy)
0.8  MiaA: wave()
1.0  MiaA: say("Today I find the key!", for=1.6)
4.0  cam: cut(to=2140, zoom=1)
4.0  MiaB: walk(to=2200), mood(happy)
+0   MiaB: lookaround()
8.0  cam: cut(to=3200, zoom=1)
8.0  MiaC: turn(to=front), mood(happy)
8.8  MiaC: jumpjoy()
9.0  MiaC: say("Here it is!", for=1.2, style=excited)
```

`check` warns `has nothing to do` for the copies that are off camera; that is expected here.

## Draw a character

A person is one data file: sizes, colours and names of clothes. The engine draws the body, hands and feet. Full tables: `docs/other-styles/PEOPLE.md`.

1. Copy the template to `stories/films/<film>/skins/ada.js`. File name and `name` are the same word.
2. Set `body` and `motion` from the table, then colours, hair and clothes.
3. Check: `node tools/skincheck.cjs stories/films/<film>/skins/ada.js`. Success: `OK: 0 errors, 0 warnings`.
4. Look: `node tools/look.cjs ada.png stories/films/<film>/skins/ada.js stand:0,walk:1.45,run:1.6 --px=200` (add `--front` for the face), and `node tools/cast.cjs stories/films/<film>/skins/ada.js cast.png` for six poses. Open both.

```js
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    name: 'ada', look: 'v2',
    body: { height: 1.68, weight: 0.2 },
    motion: { weight: 0.3, energy: 0.5, age: 'adult' },
    skin: '#d99a72',
    face: { eyes: { color: 'green' } },
    hair: { style: 'ponytail', color: '#5a2f1c' },
    wear: { top: { color: '#d8433f', sleeves: 1.8 }, legs: { color: '#46558a' } },
    shoes: { style: 'sneaker', color: '#f2b63c' },
  };
});
```

To vary someone who exists, write only the differences: `{ name: 'ada2', extends: 'ada', hair: { color: '#222038' } }`.

| Person | `body` | `motion` |
| --- | --- | --- |
| toddler | `{ height: 0.95, weight: 0.15 }` | `{ weight: 0.2, energy: 0.85, age: 'child' }` |
| child | `{ height: 1.2, weight: 0.15 }` | `{ energy: 0.8, age: 'child' }` |
| adult | `{ height: 1.72, weight: 0.2 }` | `{ weight: 0.4, energy: 0.6, age: 'adult' }` |
| heavy adult | `{ height: 1.8, weight: 0.9 }` | `{ weight: 0.9, energy: 0.35, age: 'adult' }` |
| tall thin | `{ height: 1.95, weight: 0.02 }` | `{ weight: 0.1, energy: 0.5, age: 'adult' }` |
| elder | `{ height: 1.64, weight: 0.3, hunch: 0.2 }` | `{ weight: 0.5, energy: 0.3, age: 'elder' }` |

`height` is metres (0.7 to 2.2); `weight` 0 to 1. Other `body` fields: `head legs arms neck shoulders hips hands feet` (about 0.85 to 1.15, 1 = normal), `muscle belly bust hunch` (0 to 1).

Wardrobe (all of `skin`, `face`, `hair`, `hat`, `wear`, `shoes` in `docs/other-styles/PEOPLE.md`):

- `hair.style`: bald balding short spiky curly bob long ponytail bun afro pigtails highpony braid wavy locs buzz wisp quiff chignon.
- `hat.type`: beanie cap sunhat headband chef peaked beret flatcap widehat headphones bow.
- `wear`: `top` (color, sleeves 0 to 1.8, length 0.35 jumper .. 1.75 gown, collar round flat turtle hood none), `legs` (trousers or skirt, length 0.6 shorts .. 1.85 full), `vest shawl apron cape scarf tie bowtie necklace gloves backpack belt braces bib socks strap`, `cane`, `sword`.
- `shoes`: sneaker shoe slipper boot sandal, or `'bare'`.
- `face`: eyes, nose, jaw, smile, `beard` full goatee stubble, `moustache`, `glasses`, `earrings`, `lashes`, `freckles`.

Pick three or four colours, one of them bright, and one signature item. Do not draw hands or feet. The older hand-drawn format (SVG paths, `extends: 'classic-mannequin'`): `docs/other-styles/CHARACTER.md`.

## Cartoon style

Big faces, lively hands and planned footsteps, for stories where people act. It has its own file (`dist/char-cartoon.js`), its own script words and its own places:

- Ready people: `krishna radha balram yashoda shiva parvati ganesha kartikeya juno indra deva1 deva2 deva3 asuraking asura1 asura2 asura3`. Animals: `calf cow nandi peacock mouse`.
- Script: `film "Name" 12s`, `place courtyard evening`, `actor K = cartoon krishna at 0`, then `0.2 K: walk(to=400, mood=happy)`, `3 K: say("Hello!"), explain()`. 0 is the middle and the picture is 1920 wide. `node tools/cartoon.cjs list` prints every place, action, face, walk and thing to hold.
- Film: `node tools/cartoon.cjs check film.char`, then `node tools/cartoon.cjs shot out.png film.char 1 4 8`, look at the hands and faces, then `node tools/cartoon.cjs render film.char out.mp4` (`--fps=48` when the camera follows a walk, `--blur` for film motion blur).
- New person: read `docs/CARTOON.md`, write one small `.js` file, then `node tools/cartoon.cjs look out.png mine.js`.
- Sacred characters: keep them warm and dignified. Never put them in jokes about religion, adverts or contests between religions.
- Cartoon characters cannot share a script with normal or painted characters.

## Painted people

A second style with natural proportions and painted light. Use it when the user wants people who look less like a cartoon, and the film has one to four people who walk, talk, gesture, dance or sit. Not for hugs, props, carrying, animals or crowds: use the normal cast there.

- Ready: `wren pip bram oda tilda amos kofi suki mara emil meera finn rosa leo raj amara` (`characters/painted/*.json`).
- In the script write `actor Raj = painted raj at 0`. 300 units are one metre. Turn people to `threequarter` or `front` before a wave. From behind: `turn(to=back)`, `turn(to=backquarter)`, `walk(view=back, far=3)` and back with `view=front` (metres).
- New person: one JSON file. Read `docs/other-styles/PAINTED.md`, copy the nearest file, then `node tools/painted.cjs check mine.json` and `node tools/painted.cjs look out.png mine.json`. Look at the hands, the standing pose and the face, change the file, look again.
- Film: `node tools/painted.cjs shot out.png film.char 2.5`, then `node tools/painted.cjs render film.char out.mp4` (`--people=<folder>` for your own files, `--blur` for film motion blur).
- Painted and normal characters cannot share one script.

## A new animal

One data file per animal; the engine already moves it. Shortest path (`docs/other-styles/ANIMALS-V2.md`, "Which to copy"):

1. Copy the nearest file, for example `characters/animals/dog.js` to `stories/films/<film>/puppets/pepper.js`.
2. Change the name in both places (`name: 'dog'` and the last line `.dog = dog`) to `pepper`, then numbers and colours in `v2.palette` (`coat`, `cream`, `mark`...), `v2.head` and `body`.
3. `node tools/check.cjs stories/films/<film>`, then `node tools/sheet.cjs stories/films/<film> s.png --n=12` and look: feet on the ground, both eyes, nose on the muzzle.

States: four-legged `walk(to)` `trot(to)` `gallop(to)` `back(to=)` `stand` `sit(wag=1)` `lie` `getup` `sniff` `look(at=Name)` `nuzzle(at=Name)` `bark(times=2)`/`meow`/`roar` `chase(Name, lead=0.5)` `flee(from=Name)`; which animal has which: `docs/other-styles/ANIMALS.md`. Snake, frog: `docs/other-styles/ANIMALS-OTHER.md`; elephant, monkey, eagle: `docs/other-styles/ANIMALS-MORE.md`.

## Add an action

1. `ls src/actions/`; copy the closest file to `stories/films/<film>/actions/<name>.js` (or `src/actions/<name>.js`).
2. Write 2 to 4 keys; `t` is seconds and increases. Use landmarks (`['chin', 0.05, 0.05]` = forward, up in head heights), not raw angles, so one file fits a toddler and a tall man.
3. Check: `node tools/actioncheck.cjs src/actions/<name>.js`. Success: `OK: 0 errors, 0 warning(s)`.
4. Look: `node tools/action.cjs <name> out.png --skin=toddler,baker,vera` (add `--film=<film>` for a film's own action).
5. Use it: `2.0 Mia: <name>()`.

`src/actions/ponder.js` (passes `actioncheck`):

```js
(function (g) { (g.CharActions = g.CharActions || {}).ponder = {   // key = file name
  channel: 'arms',                    // 'arms' = gesture over the body; 'body' = whole body
  doc: 'hand to the chin and a slow nod',
  args: { hold: 1 },
  face: 'determined',                 // mood face while it plays
  contact: true,                      // the hand touches the head on purpose
  keys: [
    { t: 0.4, handNear: 'chin', hands: 'relaxed', head: 8 },          // hand to the chin, head tips down
    { t: 0.8, handNear: ['chin', 0.05, 0.05], head: 12 },
    { t: 1.2, handNear: 'chin', head: 4, hold: true },                // hold: true = the pose to read
  ] }; })(typeof self !== 'undefined' ? self : this);
```

Hand shapes for `hands:` relaxed open flat cup curl fist grip point pinch thumb count1..count5. Landmarks: top forehead eye mouth chin ear backhead neck chest belly hip back seat knee ground front up out down wall wallHigh wallLow. Pair files (`pair: true`, roles `a` and `b`): `docs/other-styles/PAIRS.md`. All key fields: `docs/other-styles/ACTIONS.md`.

## Embed or export

| Goal | Command or snippet |
| --- | --- |
| Web page | `node tools/build.cjs`, then `<script src="dist/char.js"></script><char-stage width="1280" height="720" skins="characters/modern/kai.js" autoplay loop><script type="text/plain">film "x" 4s ...</script></char-stage>` |
| Page-owned clock | `const m = Char.mount(el, { script, skins: CharSkins, width: 1280, height: 720 }); m.seek(t);` (load `dist/char.js` and the skin files first) |
| MP4 | `node tools/render.cjs stories/films/<name> out.mp4 --fps=24` (`--audio=voice.wav` adds sound, `--blur` adds film motion blur) |
| Transparent WebM | `node tools/export.cjs stories/films/<name> out.webm --format=webm --fps=30` |
| ProRes 4444 | `node tools/export.cjs stories/films/<name> out.mov --format=mov` |
| PNG sequence | `node tools/export.cjs stories/films/<name> frames --format=png` |
| Animated SVG | `node tools/svgloop.cjs stories/films/<name> out.svg --fps=10 --crop=0,360,1280,360` |

Transparent output needs a bare-stage film (a `set` line paints scenery). Keep the host's ground line at the script's `ground=`. Remotion, HyperFrames and GSAP snippets are untested: `docs/HOSTS.md`.

**Credit.** The library characters are CC BY 4.0. For YouTubers and other creators credit is optional, also when they earn money: offer them `Made with CharAI 2D Animation Engine`. A company, an advert or paid work with a library character, changed or not, must put the line below in the description or caption, not in the video itself. `render.cjs` and `export.cjs` print it when a film has our characters (`node tools/credit.cjs stories/films/<name>` prints it again). Give it to the user with the finished video, ready to paste, and say when it is required:

```text
Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
```

A film with only characters you drew yourself needs no credit; when you copy a library character to change it, keep the first line of its file. When you put CharAI in an app, website or tool that will be shared or sold, copy `LICENSE`, `LICENSE-CHARACTERS` and `NOTICE` into it, keep the comment at the top of `char.js`, show the same line on its About page, footer or readme, and tell the user you did.

## Check before you say it is done

- [ ] The user has the credit line and knows when it is required, if the film uses a library character.
- [ ] `node tools/check.cjs` prints `OK: 0 errors`, and every warning was read.
- [ ] You opened the sheet (films) or the look/cast picture (characters) and looked at it.
- [ ] No actor is outside the frame while it acts.
- [ ] After pair actions nobody stands inside the other.
- [ ] The last line ends before the film length (`--timeline`) and the length fits the request.
- [ ] Skins pass `skincheck`, actions pass `actioncheck`; after editing `src/`, `node --test tests/*.cjs` passes.

## When a check fails

| Message (shortened) | Fix |
| --- | --- |
| `Tot has no action 'wallk'. Did you mean 'walk'?` | Use the suggested name; the message lists all valid ones. |
| `this starts at 7.00s but the film is 6s long` | Raise the length in the `film` line or move the line earlier. |
| `Tot's walk from line 5 runs until 6.79s, but this line starts run at 2.00s and cuts it short` | Start the line with `+0` (or at 6.8). |
| `unknown skin 'zed'. Available skins: ...` | Use a cast name, or put the skin file in `stories/films/<name>/skins/`. |
| `unknown target 'Bob'. Did you mean 'Tot'?` | Declare `actor Bob = skin ... at ...` or fix the name. |
| `Tot is outside the frame ... Pan the camera to Tot first` | Add `cam: follow(Tot)` or `cam: pan(to=Tot)` before the line. |
| `walk(to=5000) is off the stage; the stage is 1400 wide` | Move `to=` inside the stage, or widen `stage width=`. |
| `Kai: hug needs a partner. Write hug(with=Tess).` | Add `with=<actor>` to every pair action. |
| `say: the text must be in quotes` | Put the text of say, caption and card in "quotes". |
| `'happyy' is not a face name` | Use the listed name it suggests. |
| `'pinky' is not a landmark` (actioncheck) | Use a landmark from the list above. |

Warnings do not fail the check. `camera wants x=5000 but stops at x=760` means the script is wrong; `planted foot slides` of a few px for a moment is known.

## Limits

- New-look people turn to every side, also their back, and walk away from and toward the camera (`docs/other-styles/PEOPLE.md`, "Seen from behind"). Classic characters are side view; animals are side view except short turns.
- Flat cartoon characters; believable, not simulated, physics. No scenery beyond the one `hillside` set.
- Not built: walking hand in hand, carrying a child, three or more people in one action, contact between animals.
- Cartoon style: animals are side view only, no hugs or handshakes in a script, flat ground only.
- Painted people: no touching or holding, no animals.
- Speech is text-driven, not polished. Details: `docs/KNOWN-ISSUES.md`.

## Where to read more

- `docs/other-styles/SCENES.md`: the ready scenes. `docs/other-styles/AUTHORING.md`: exact argument, camera and set rules.
- `docs/other-styles/PEOPLE.md`, `docs/other-styles/ANIMALS-V2.md`: new characters. `docs/CARTOON.md`: the cartoon style. `docs/other-styles/PAINTED.md`: painted people. `docs/other-styles/STICK.md`: stick figures (`stick: {}` in a person's file). `docs/CHARACTERS.md`: pictures of the cast; `docs/other-styles/CLASSIC.md`: the classic ones.
- `docs/other-styles/ACTIONS.md`, `docs/other-styles/PAIRS.md`, `docs/other-styles/PROPS.md`, `docs/other-styles/SPEECH.md` (`docs/other-styles/VOICE-WINDOWS.md` for a voice track on Windows).
- `docs/other-styles/cases/README.md`: 30 classic motion cases (walks, hands, talking, animals).
- `docs/HOSTS.md`: web pages and video. `docs/KNOWN-ISSUES.md`: something looks wrong. `stories/examples/README.md`: one runnable file per idea.
