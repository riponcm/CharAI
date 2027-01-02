# CharAI: known issues

What is known to be wrong, missing or untested in version 3.0.0. Agents wrote all of the code; no person has
reviewed it line by line.

## Not built

- **Views.** New-look people turn between side, three-quarter, front, back and back at an angle, and walk away from the
  camera and toward it. Classic characters are side view only, and animals are side view apart from short turns.
- **Actions between characters:** walking hand in hand, lifting and carrying a child, pushing or pulling a heavy
  object, three or more people in one action, contact between animals (a chase never catches).
- **One airborne phase per action.** A double hop needs two actions.

## Seen from behind

- Not every costume has a back of its own. Still wrong or too simple: the skeleton shows the same ribs as from the front;
  the armour of Anubis and the Monkey King repeats its front lines; Brahma's side faces do not turn; a strap corner of
  Zeus sticks out beside his neck; a very wide sleeve (the wizard) looks like a ball at a bent elbow.
- In the middle of a turn from the side to the back the head changes from one drawing to the other in one frame.
- In a run toward the camera the hand that swings back goes behind the body in one frame. At an angle
  (`view=backquarter`) the hips and shoulders tilt less than straight from behind.
- Painted: when Amara runs away, a large dark inside of her skirt shows.
- Hugs, handshakes and other actions with a partner go back to the side view and expect both people at the same distance.
- `sneak`, `enter` and `jump` have no `view=`. `end=skid` is left out when `view=` is used.
- Scenery does not know about distance. On a hill or in front of a near wall people who walk far away can look as if they
  float; set the horizon or keep `far` small. The same is true in a `scenery { }` of your own.
- A `scenery { }` is flat layers: nobody can walk up its hills or behind its houses, and a door in it does not open.

## New-look people and animals

- Mia's and Tess's skip and Ren's dash slip a few pixels in single frames.
- The arms of very small children stretch a little to reach an adult.
- Faces come close in shoves.
- The back bends deeply when picking up a box.
- A cane disappears while a box is carried.
- Camel, deer and zebra can land the first steps slightly late.
- The popular cast has no scenes of its own yet. Its characters were checked in still pictures (standing, walking and a few
  gestures), not in moving video.
- The 206 scene clips were recorded before shoulders were joined to the body, so people in them show the older shoulders.
- Those clips, the films and the moving pictures in the readme were also recorded before people stood upright: in them people stand and walk
  with bent knees and the head pushed forward. The library pictures show the new posture.
- The scene clips with clapping were recorded before the clap was redrawn: in them the palms hardly open.
- `ready`, `swing` and `sweep` are new. They were checked in still pictures and by measuring every frame, not by watching video. Swinging a
  staff or a scythe needs a lot of room above the head: leave space in the picture. Sweeping with a sword looks odd; use a broom.
- A staff can touch a hat or helmet in a deep bow. The phoenix perches, flies and glides but cannot walk.
- Eight arms with items look crowded from the side, and a tall crown hides most of a forehead mark. Ganesha's hands cross his
  trunk in `namaste` and `playflute`. The legs change quickly when someone sits down with `meditate`.
- Stick figures were checked in still pictures and one short clip. Four of them were checked talking. Black limbs disappear on a dark background, and
  black hands merge into one shape when arms are crossed.
- The American characters were checked in still pictures (standing, walking, running, clapping, bowing), not in moving video. Hats and
  long hair tip stiffly with the head in a bow, the grey alien's hand covers part of its face when it waves, and the
  peak of the baseball cap is hard to see from the front. `dribble`, `throwball` and `playtrumpet` are new too.
- New-look and classic characters can share a film, but they were not judged side by side.
- They draw more slowly than classic ones. Measured live on a test machine with an RTX 4060 laptop-class GPU:
  about 65 frames a second with one, 29 with two, 22 with three. Rendered video is not affected.

## Cartoon style

- The body turns all the way round. The first body of the 17 first characters (`rig=old`) is drawn only from the front and
  slightly from the side, and animals are drawn only from the side.
- Hugs, handshakes, carrying each other and pulling a rope cannot be written in a script. The films do them in code.
- On the new body, Ganesha's trunk hides most of the cup while he drinks.
- Everyone walks on flat ground, and people do not step around each other. The script warns when two people stand in the
  same place (new body).
- Long skirts stay a little stiff in a run. When Ganesha raises a front hand, it comes close to the arm with the axe.
- Lips move from the letters of the line, not from a recorded voice.
- A tall video shows only the middle of the picture.

## Painted people

- Between two views the head melts into the other drawing for a few frames.
- Hugs and handshakes are not built. In the first script language, painted people cannot share a script with the others; in the `actor { }` language they can.
- Some hand gestures miss their place, for example `cry`, `scratchhead`, `salute`, `knock` and `think`. The guide lists the
  actions that were looked at.
- In side view a waving arm covers the face, and a long coat stays stiff when its owner kneels.
- One person takes about 10 ms to paint, so a page with many of them is slow. Video is not affected.

## Faults in classic characters

- **A hand can jump** in one frame when an arm has to get out of the way of the body or head. It was not found in the new-look characters that were measured.
- **Hug with a small child.** A grown-up's arm is drawn behind the child but still passes the back of its head. A
  toddler's arms are too short to go round a large belly, so its hands rest on the front.
- **Very different sizes.** A toddler's punch can fall short of a grown-up's knee. A very fat, short-armed character
  reaches a toddler only by kneeling on the heels.
- **Handover.** The two hands meet slightly off the object.
- **Long garments.** A standing ankle-length skirt follows the legs too closely. A large belly overlaps raised thighs.
- **A beard** hides most mouth movement.
- **Motion cases** (`docs/other-styles/cases/`; each note has its own "Not right yet"): a heavy box rides high in the carry walk
  and looks light; after a pinch a hand dips into the belly for about 0.3 s; when counting and explaining the far
  hand is mostly hidden behind the near arm; the head shake is weak in side view.
- **Animals** (the notes in `docs/other-styles/cases/animal-*.md` list each one): far legs are a flat darker copy of the near
  legs; the dog's wag is a shortening tail, not a sweep; the pounce and the frog's `turn` are instant flips or
  flat-ground only; birds' wings are a flat fan; the elephant's ears are a flat cheat.

## Faults in both

- **An object** is taken from where the script placed it, not from where it was last dropped.
- **`throw` and `throwball`** are quick on purpose. `fallsit` lands with a quick move of the arms on tall characters.
- **Every style in one script** (`dist/char-all.js`): when people of two styles give something, the two hands meet only roughly. Modern, Classic and Painted people show fewer feelings than Cartoon people. Handshake, high five and hug need two Modern or Classic people.
- **Movement** was checked by measuring the hands in every frame and in still pictures, not by watching video. The recorded scene clips show the older, stiffer movement.
- **Speech.** Lip sync matches the words but is not polished: mouths are small in side view, head nods are guessed
  from the text and not taken from the audio, and the mouth rests for about half a second at commas.
- **Foot slides.** The film checker warns of planted feet sliding a few px for a single frame in some films, mostly
  while giving, dancing and running.
- **Animal motion.** The pace shows only from about 490 px/s for the camel. The frog's leap always lasts the same
  time, and a frog cannot see behind it. Monkey: the fruit pops into being at pickup.
- **Paired actions are long.** With the walk-up they take 3 to 5 seconds or more. `docs/other-styles/PAIRS.md` gives each length;
  use `speed=` or `for=` to change it.

## Untested

- The Remotion, HyperFrames and GSAP snippets in `HOSTS.md`.
- `<char-stage>` inside a real host application, and its `src` attribute over http.
- Any system other than Windows, and Node versions other than the one used to build it (Node 22.12 or newer is
  assumed).
- `tools/winvoice.cjs` works on Windows only, because it uses Windows speech.
- Films longer than about one minute. One of 61 seconds was made as 12 separate scenes and joined (`stories/films/mia-and-rex/`).
