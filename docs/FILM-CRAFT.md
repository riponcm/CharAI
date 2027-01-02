# Make a good film

[SCRIPT.md](SCRIPT.md) explains the words. This page explains how to use them well: from an idea to a film that people understand and feel. It is for people and for AI agents. The numbers come from the films we made.

## 1. One sentence first
Write the story in one sentence: **who** wants **what**, and what **changes**.

> A postwoman brings an old shopkeeper a parcel, and he finds his daughter's first book in it.

If you cannot say what changes, it is not a story yet. Then write three to six moments, each with one feeling:

| Moment | Who | Feeling |
| --- | --- | --- |
| Morning in the harbour, Nila arrives | Nila | happy |
| "A parcel for you" | Yusuf | curious |
| He reads, it is very quiet | Yusuf | moved |
| "Her first book!" | both | joy, proud |

A moment is 3 to 6 seconds. A film of 20 to 40 seconds has four to eight. That is enough for a whole story.

## 2. What do you need, and what is ready?
| You need | First look | If it is not there |
| --- | --- | --- |
| people and animals | `node tools/cartoon.cjs list`, [CHARACTERS.md](CHARACTERS.md) | change the colours of somebody who is near (`colors { }`), or [draw a new person](DRAW-A-PERSON.md) |
| a place | the list in [DRAW-SCENERY.md](DRAW-SCENERY.md) | [draw a `scenery`](DRAW-SCENERY.md#a-background) |
| an object | `car` `taxi` `van` `fire` `smoke` `lamp` `bench`; things for the hand are in [CARTOON.md](CARTOON.md#actions) | [draw a `design`](DRAW-SCENERY.md#an-object) |
| a movement | the actions in [SCRIPT.md](SCRIPT.md#what) | put two or three together in an `action { }` |

Do not change the story because something is missing. Draw it.

People must be easy to tell apart: another height, another shape, another main colour. Put the strongest colour on the most important person.

## 3. Where people stand
| | Distance in `x` |
| --- | --- |
| friends who talk | 350 to 450 |
| giving something | 290 to 490 |
| strangers, or a quarrel | 500 to 700 |
| a fight with a stick or a sword | 420 to 550 |
| coming in from outside the picture | start at -1300 or 1300 |
| a car that arrives | start 3000 or more away |

- People who talk look at each other: the left one `facing = right`, the right one `facing = left`.
- Two people never stop at the same place. Three people: two near each other, one apart.
- Leave space in front of somebody who walks or runs.
- When somebody is in danger, they look at the danger: `startle(at=Zed)`. The engine also turns round people who ran away in panic.

## 4. Acting
**Feel first, then move, then speak.** This one rule makes the biggest difference:
```
film "News"
place room evening
actor Nila  { who = cartoon nila,  x = -200 }
actor Yusuf { who = cartoon yusuf, x = 220, facing = left }

scene "News" {
  0.3  Nila: say("She is coming home.")
  then wait(0.4)
  then Yusuf: emotion(surprised, intensity=0.7)
  then wait(0.5)
  then Yusuf: clasp(emotion=moved)
  with 0.4 Yusuf: say("Really?")
  then Nila: nod(emotion=kind)
}
```
- **One idea at a time.** One person acts, the other listens. A listener is not frozen: `nod()`, `look(at=...)`, another `emotion`.
- **Show it, do not say it.** `cower()` is better than "I am afraid". A line has at most eight words.
- **Little, then much.** Begin with `intensity=0.4` and keep `1` for the strongest moment of the film.
- **Different gestures.** Two people side by side do not wave at the same moment in the same way. One waves, the other one nods half a second later: `with 0.5`.
- **The way of walking tells the feeling:** `walk(to=300, emotion=sad)` and `walk(to=300, emotion=proud)` are two different people.
- **Natural speeds:** a walk is 1.3 metres a second, hurry 1.8, a jog 2.5, a run 3.5, panic 5. `speed=stroll`, `brisk`, `jog`, `run`, `panic`.
- **Right hand** for eating, drinking, giving and blessing. The engine does it.

## 5. Camera
| Moment | Camera |
| --- | --- |
| the film begins: where are we? | `camera: drone(down, for=4)` or `camera: all(zoom=0.7)` |
| people talk | no camera line, or a slow `camera: push(Leo, zoom=1.15, for=3)` |
| a strong feeling | `camera: closeup(Leo)`, then 2 seconds of quiet |
| somebody runs | `camera: follow(Leo)` |
| something appears | `camera: pan(to=Zed, for=1)` |
| a crash, a hit | `camera: shake(power=0.6)` |
| the end | `camera: pull(for=3)` or `camera: drone(up, for=5)` |

- The camera needs a reason. If nothing changes, it stands still.
- Not two moves at once, and no move shorter than one second, except `cut=1` and `shake`.
- After a close-up, show everybody again, so that people know where they are.
- Check that no head is cut off. A tall hat needs more space: a smaller `zoom`.

## 6. Time
- Use `then` and `with`. Seconds only for the first line of a scene.
- `say` takes as long as the words need. Do not make it shorter with `for=`.
- After an important sentence: `wait(0.5)`. After the strongest moment: `wait(1)`.
- Somebody always moves a little in the first second. A film that begins with everybody standing still looks broken.
- The last picture stays for at least one second.

## 7. Light and colour
- `day` is open and friendly, `evening` is warm and a little sad, `night` is dangerous or quiet.
- Give every scene one light. Change the light when the feeling of the story changes.
- People must stand out from the background: a light shirt in front of a dark wall, a dark one in front of a light wall. Change it with `colors { top = ... }`.

## 8. Look at it, and be strict
```
node tools/cartoon.cjs check film.char
node tools/cartoon.cjs times film.char
node tools/cartoon.cjs shot film.png film.char 0.3 2 4 6 8 10 12 14 16
```
`times` says when every line begins, so you can choose the right moments, above all the middle of every important action. Open the picture, and answer these questions:
1. Would somebody understand the story without the words?
2. Does everybody look at the person they talk to, or at the danger?
3. Is every head inside the picture, and nobody inside somebody else?
4. Are the hands free of the face, and does nothing grow out of a head?
5. Do two people beside each other do different things?
6. Is anybody frozen for more than two seconds in a busy scene?
7. Is there one picture that you would use as a poster? If not, the strongest moment is not strong enough yet.

Change one thing, and look again. Two or three rounds are normal. Then make the video:
```
node tools/cartoon.cjs render film.char film.mp4 --fps=48
```
There is no sound in the engine. Give the finished sound file with `--audio=sound.wav`.

## A whole film to read
[`stories/her-first-book.char`](../stories/her-first-book.char) is the story from the top of this page: 24 seconds, two people, a harbour and a postbox that are drawn in the script. Each part has a comment that says why it is there.

## Faults we see often
| You see | Write |
| --- | --- |
| Everybody starts to move at the same moment | `with 0.3`, `with 0.6` |
| Somebody slides or hurries strangely | no `for=` on a walk; more distance, or another `speed=` |
| The hands do not meet when somebody gives a thing | the two stand 290 to 490 apart, both stand still |
| The face turns away from a thing that lies close to the feet | `look(at=...)` needs about 200 of distance; or only `emotion=` and no `at=` |
| A touch, a hug, a hand on the shoulder is not there | let one kneel down to the other, stand close (250), and use `clasp(emotion=love)` |
| A person walks through another one | let one stop earlier; nobody steps aside by himself |
| The action is over before people see it | `wait(0.4)` before it and after it |
| It looks empty | another layer in the scenery, something small that moves: a `loop { }`, `leaves(0.5)` |
| It looks restless | fewer camera moves, one gesture for each sentence |
