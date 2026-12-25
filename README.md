# Dragon-sickness

Dig a dwarven fortress a thousand levels down. A game for the browser about digging and
building under a mountain, and nothing else yet: no enemies, no hunger, only rock, light and
what the roof will bear.

Five dwarfs, a fire, and a gate in the foot of a mountain with nothing behind it but rock. Mark
out a tunnel and they cut it. Ten cells in, you go under the mountain yourself, as their king
and on your own feet. Every ten minutes someone knocks at the gate and asks to join.

This is the second iteration. What is in it, and what is not, is listed under
[What is here, and what is to come](#what-is-here-and-what-is-to-come).

## Playing

```bash
npm install
npm run dev
```

and open the address it prints. The game is kept in the browser, saved by itself every minute
and when the page is left.

### Looking

Out of doors you look through a camera that keeps low and near: the mountain is meant to stand
over you. Nothing that grows stops it: a tree in the way of what you look at is drawn seen
through. Ground in the way lifts it, and only the mountain itself brings it nearer. Under the mountain you are a dwarf, the king, and see with his eyes. For now he looks
like any of the others.

| | Out of doors | Under the mountain |
|---|---|---|
| Move | `W` `A` `S` `D` or the arrows | `W` `A` `S` `D` walk, `Shift` runs |
| Turn | `Q` `E`, or drag with the right button | the mouse: click the view once and it is held; `Esc` lets it go |
| Closer | the wheel | |
| The other view | bring the camera up close to the gate, or `Tab` | walk out of the gate, or `Tab` |

Going in is open once the tunnel is ten cells deep. The camera then goes in at the gate, through
the king who stands there, and is him. He walks, climbs stairs and ladders, and is stopped by rock
and by a shut gate. When he walks out of the gate he stays in the doorway and the camera goes on.

`G` shuts and opens the gate. The dwarfs still push through it; it is the king it stops, and one
day what comes up the road.

From outside the mountain can be **cut open** at a level to plan in: `X`, then `PgUp` and `PgDn`
(with `Shift`, ten levels at a time). `Tab` from deep inside cuts it open just over the king's
head. Every dwarf carries a lantern, and so does the king (`L` puts his out).

`P` pauses. `-` and `=` change the speed, up to four times.

### Marking

Everything is done by marking; the dwarfs do the work. Pick a tool from the list or by its
number, then:

1. **drag** across a wall, a floor or a roof for the outline, and let go;
2. **scroll**, or press `↑` and `↓`, for how deep it goes (with `Shift`, five at a time). Moving
   the mouse changes nothing;
3. **click** to mark it. The right button takes it back.

It works the same from outside, as the king, and on the face of a cut. As the king the mouse is
held, so what is pointed at is the middle of the view: hold the button and turn his head to drag.

| Key | Tool | Costs | |
|---|---|---|---|
| `1` | Dig | | Into rock, whether or not anyone has seen what is in it |
| `2` | Dig up/down | | Marked like Dig. Scroll up and it climbs a step for every cell it goes in; scroll down and it goes down. The steps are left standing in the rock |
| `3` | Stone block | 1 stone | Out from a wall or up from a floor |
| `4` | Pillar | 2 stone a cell | Click a floor: planned up to the roof |
| `5` | Furnace | 8 stone | Makes one iron of one ore and one coal, by itself |
| `6` | Torch | 1 iron, 1 coal | On a wall or a floor |
| `7` | Lantern | 2 iron, 1 coal | On a wall, a floor or under a roof. Brighter, and burns half the coal |
| `8` | Stockpile | | Drag across a floor: what is dug is carried there |
| `9` | Remove | | What was built or placed |
| `0` | Cancel | | What is marked or planned |

### What to know

- **The roof.** Rock over a hollow holds four cells out from a wall, or from a column that
  stands on something. Dig wider than that and it comes down, a piece at a time, until what is
  left is an arch that holds. A built pillar under it carries it two cells further. Rock that
  falls lands as rubble, and is marked to be cleared.
- **Light.** It is dark under the mountain. Every dwarf carries a lantern at the belt, which
  lights the rock some twenty cells round and costs nothing. Torches and lanterns on the walls
  burn coal: a torch one piece in eight minutes, a lantern one in sixteen. The dwarfs keep them
  filled while there is coal, and the furnaces leave enough for them.
- **Stores.** A stockpile cell holds sixty of one thing. Stone may take half the cells and no
  more, so that there is always room for coal, ore and iron; stone there is no room for is
  left where it fell. Dwarfs who stand about with full packs want more stockpile.
- **What is in the rock** is not seen until it has been dug to: coal, iron ore and gold in
  seams, crystal that gives a cold light, great caverns in the deep, and fire under the bottom.
- **The gate.** A newcomer waits two and a half minutes for an answer, and goes away again
  without one. There is room for thirty dwarfs. The gate is plain for now; a better one is to
  be built later.

## What is here, and what is to come

Here: the mountain (256 by 256 cells, a little over a thousand levels below the gate and one
peak 226 above it, with snow on it, a sheer face round the gate, water coming down to either
side of it, and woods and hills before it), digging level and on the slant, carrying and stockpiles, building with blocks, pillars,
furnaces, torches and lanterns, cave-ins, the king and the camera outside, the cut, a gate that
shuts, arrivals at it, saving, and sound.

To come, none of it started:

- goblins that get in through holes, orcs at the main gate, and what comes up from the deep;
- gold dug up and hoarded in great piles, and a king who looks the richer for it;
- a better gate, built for looks and for safety;
- needs for the dwarfs, who for now only work.

## How it keeps up

The mountain is eighty-four million cells, and the game is meant to run on a laptop without a
graphics card of its own. What makes that possible:

- **Chunks that do not exist.** The world is 2,560 chunks of 32 by 32 by 32. A chunk is made
  the first time something touches it; until then it is known only as rock or as sky, and
  costs nothing. A quarter of an hour into a game there are under a hundred.
- **Only surfaces are drawn.** Each chunk is one mesh of the faces between rock and air. Solid
  rock has no faces, so a hall is its walls and nothing more. A chunk is remade only when a
  cell in it changes, a few milliseconds' worth a frame, nearest first.
- **Light is baked.** Daylight, warm light and cold light are three small numbers a cell,
  spread by flood fill when a cell changes and written into the mesh. There is not one
  dynamic light in the scene, so a hall of a hundred torches costs what an empty one does.
- **The lanterns the dwarfs carry are one small texture.** Their light is flooded through an
  80 by 48 by 80 block of cells round the view, on the processor, and read by the shader as a
  3D texture. It takes a fraction of a millisecond, and does so less often if it ever takes more.
- **The dark is the draw distance.** Under the mountain the fog is close and black, and
  nothing beyond it is drawn.
- **A crowd is a handful of draw calls.** The dwarfs are instances of under twenty shared shapes,
  moved on the processor; stockpiles, falling rock and marks are drawn the same way.
- **The roof is a rule, not physics.** When a cell is dug, only the rock near it is asked
  whether it still holds, a few places a tick. What comes loose falls as plain blocks; nothing
  is a rigid body.
- **Paths are found on a budget.** A dwarf looking for work searches towards the nearest
  marks, gives up early when the way is plainly shut, and a tick spends only so much on all
  of them together. Idle dwarfs do not search again until something has changed.
- **The game runs at thirty ticks a second**, apart from the picture, and without a screen:
  `npm run simtest` plays it for a quarter of an hour of game time in a second or two.

The settings (☰) have three levels of picture. The lowest draws at three quarters of the size,
without the fine detail of the stone and with a nearer dark. A game that cannot hold
twenty-four frames a second steps down by itself, once, and says so.

## Working on it

```bash
npm run typecheck   # the types
npm run simtest     # the game played without a screen: digging, building, cave-ins, arrivals
npm run build       # the game, built into dist/
```

| Folder | |
|---|---|
| `src/sim` | The game itself, with nothing of the screen in it: the world and its light (`world.ts`), what is in the rock (`gen.ts`), the dwarfs and their work (`game.ts`), finding the way (`nav.ts`), what the roof bears (`support.ts`), the numbers (`config.ts`) |
| `src/render` | The picture: chunk meshes (`mesher.ts`, `terrainView.ts`), the dwarfs and everything that moves (`actors.ts`), the light they carry (`lamps.ts`), shaders, the camera outside and the king's walk (`camera.ts`), sky, clouds and fog (`stage.ts`) |
| `src/art` | Shapes made in code: the dwarf, and what is built |
| `src/ui` | The mouse and keys, the marking tools (`marker.ts`), and what is written on the screen (`hud.ts`) |
| `src/save.ts`, `src/audio.ts` | Keeping the game in the browser; sound, all of it made in code |
| `scripts` | `simtest.ts`, and `release.mjs`, which puts together what is published |

For looking at a state without playing up to it, the address takes `?demo=hall&run=120`
(a hall cut by hand, then two minutes of work) and `?play=1` (no title screen); `&view=king`
begins as the king. Games started that way are not saved by themselves.

A game saved by the first iteration cannot be read by this one: the mountain itself is another.
The title screen says so, and begins a new one.

## Publishing

CI (`.github/workflows/ci.yml`) tests every push. A push to `main` that passes publishes the
`deploy` branch: the built game as plain files with `index.html` at the root, and a
`version.json` that says which commit it was built from. It is one commit, replaced each time.

Every address in the built page is relative to the page, so the same files run at the root of
a site and in any folder of one. A site that keeps its games up to date by itself, as
[Tidehold's](https://github.com/JFriberg/tidehold#deploying) does, needs one line in its list
of games, and serves the game at `/dragon-sickness/`:

```
dragon-sickness   JFriberg/Dragon-sickness   deploy   files
```

Such a site fetches without signing in anywhere, so it can only fetch a public repository.
