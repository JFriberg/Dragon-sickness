# Dragon-sickness

Dig a dwarven fortress a thousand levels down. A game for the browser about digging and
building under a mountain, and little else yet: no hunger, and no enemy but the raiders who
come for the market by night - only rock, light and what the roof will bear.

Five dwarfs on a road, with what they could carry, and a hole in the foot of a mountain with
nothing behind it but rock. Mark out a tunnel and they cut it. Ten cells in, you go under the
mountain yourself, as their king and on your own feet. Build a gate for the hole, and a better
one after it. Every ten minutes someone comes up the road and asks to join.

This is the sixth iteration. What is in it, and what is not, is listed under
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
over you. It is the camera of [Tidehold](https://github.com/JFriberg/tidehold): it looks at a
point on the ground and circles, pans and zooms about it, and it follows what it is asked for
smoothly. Rough ground does not shake it, because what it goes by is the ground with the bumps
smoothed out. Nothing that grows stops it: a tree in the way of what you look at is drawn seen
through. Only the mountain itself brings it nearer. Under the mountain you are a dwarf, the king,
and see with his eyes. For now he looks like any of the others.

| | Out of doors | Under the mountain |
|---|---|---|
| Move | `W` `A` `S` `D` or the arrows; or drag the ground with the middle button | `W` `A` `S` `D` walk, `Shift` runs |
| Turn | `Q` `E`, or drag with the right button | the mouse: click the view once and it is held; `Esc` lets it go |
| Closer | the wheel: it goes towards what the cursor is on | |
| The other view | bring the camera up close to the way in, or `Tab` | walk out of doors, or `Tab` |

Going in is open once the tunnel is ten cells deep. The camera then goes in by the way in - the
hole in the rock, or the gate that has been built in it - through the king who stands there, and
is him. He walks, climbs stairs and ladders, and is stopped by rock and by a shut gate. When he
walks out by the way in he stays in the doorway and the camera goes on.
It is the same wherever a tunnel of his own breaks out through the side of the mountain: he stops
in its mouth, and the camera flies out and looks back at where he stands. He waits there, and
**the way back into him is there too**: bring the camera up close to that mouth and zoom in, or
press `Tab` when it is near. From further off `Tab` only says where he is, and the camera
brought to the way in does not fetch him there. A small mark shows where he waits, at the edge
of the picture when he is out of it.

`G` shuts and opens the gate, once one is built - with the king's own hand, so only while he
stands within six cells of it. The dwarfs still push through a shut gate; it stops the king, the
traders, and those who come by night. `K` has the dwarfs keep it instead: see
[Night](#what-to-know). Until there is a gate, both keys only say that there is none.

From outside the mountain can be **cut open** at a level to plan in: `X`, then `PgUp` and `PgDn`
(with `Shift`, ten levels at a time). `Tab` from deep inside cuts it open just over the king's
head. Every dwarf carries a lantern, and so does the king (`L` puts his out).

`P` pauses. `-` and `=` change the speed, up to four times.

### Marking

Everything is done by marking; the dwarfs do the work. The tools are in seven groups. A number
opens a group, and a number again picks a tool from it: `1` `1` digs. `0`, or `Esc`, goes back.

| | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` |
|---|---|---|---|---|---|---|---|---|
| `1` **Dig** | Flat | Up stairs | Down stairs | | | | | |
| `2` **Build** | Block | Pillar | Great pillar | Stairs | of rock or stone | | | |
| `3` **Construct** | Workbench | Iron furnace | Market | Stockpile | Gate | Stone furnace | Gold furnace | Mint |
| `4` **Place** | Torch | Lantern | Ladder | | | | | |
| `5` **Clear** | Take down | Cancel orders | | | | | | |
| `6` **Gather** | Fell trees | | | | | | | |
| `7` **Arms** | Armourer's bench | Weapon rack | | | | | | |

With a tool in hand:

1. **drag** across a wall, a floor or a roof for the outline, and let go. Until then what you
   point at and what you drag is shown flat, on the face of the rock;
2. **scroll**, or press `↑` and `↓`, for how deep it goes (with `Shift`, five at a time). Now it
   is shown in the round, faintly. Moving the mouse changes nothing;
3. **click**, or press `Enter`, to mark it. The right button takes it back.

It works the same from outside, as the king, and on the face of a cut. As the king the mouse is
held, so what is pointed at is the middle of the view: hold the button and turn his head to drag.

- **Up stairs** and **Down stairs** are marked like Flat. Scroll up for more steps climbing, one
  for every cell they go in; scroll down for steps going down. The steps are left in the rock.
- **Pillar** and **Great pillar** (two cells by two) are planned from the floor to the roof by
  one click: one pillar a click, however the mouse is dragged. A plain pillar holds the roof
  six cells out, a great one eight.
- **Stairs** are built steps, where Up stairs and Down stairs are steps left in the rock. Drag
  across a floor for how wide, and let go: the flight climbs away from you, one step for each
  level, on masonry of its own. Pointed at a ledge, it is planned up to that ledge. Scroll up
  for more steps.
- In the Build group `5` changes what the pieces are built of: **rock**, as it was dug, or
  **stone**, which is rock burnt in the stone furnace. Every piece comes in both.
- **The works** - the workbench, the three furnaces, the mint, the stockpile, the market, the
  armourer's bench and the weapon rack - are set down by a click on a floor, turned with the
  wheel, and confirmed by a second click. They are shown green where there is room, and say
  why where there is not: the cells that are in the way are shown red. Pointed at a wall, they
  stand with their back against it. What is as wide as it is deep keeps its place as it is
  turned, and only its way in goes round. All of them stand **under the mountain only**:
  nothing of the kind is built out of doors. (Blocks, pillars and lights still are.)
- **Gate** has its place already, so there is nothing to point at: with it in hand a click
  anywhere, or `Enter`, orders the next gate. The opening it will have is shown on the face of
  the cliff, and its name and cost under the cursor. See [The gate](#what-to-know).
- **Fell trees** is in hand as soon as `6` is pressed. Click a tree, by its stem or its crown,
  or drag across the ground for every tree that stands there. There is no depth to it.
  **Cancel orders**, pointed at a marked tree, lets it off.
- A **Ladder** marked on a wall is planned from there down to the floor: one that hangs in the
  air takes nobody anywhere. Drag up the wall for a longer one.
- With **nothing in hand**, a click on a furnace or the mint says whether it is at work, a
  click on a workbench or the armourer's bench says what is to be made there, a click on a
  weapon rack says whether the dwarfs go armed, and a click on a trader trades.

`Enter` also welcomes whoever knocks.

### What to know

- **Reach.** A dwarf digs only what is next to it: one cell away, level, up, down or
  cornerwise. So a tall cut is taken from the top down: they dig the top layer first and leave
  steps of rock to stand on, and take the steps last. Where that is not enough one dwarf lifts
  another onto its shoulders, to reach one cell higher. For anything further they want a
  **ladder**: one takes a dwarf up one cell against a wall, more of them go higher, and every
  dwarf carries two. A ladder they put up for their own work they take down again when the
  work is done - once nobody is on it, nothing near it is left to dig or build, and nobody and
  nothing that is wanted would be left cut off without it - and carry back to the stores. A
  ladder you asked for stays. If something marked cannot be reached at all, the game says so.
- **The roof.** Rock over a hollow holds four cells out from a wall, or from a column that
  stands on something. Dig wider than that and it comes down, a piece at a time, until what is
  left is an arch that holds. A built pillar under it carries it two cells further, a great
  pillar four. Rock that falls lands as rubble, and is marked to be cleared.
- **Light.** It is dark under the mountain. Every dwarf carries a lantern at the belt, which
  lights the rock some twenty cells round and costs nothing. Torches and lanterns on the walls
  burn coal: a torch one piece in eight minutes, a lantern one in sixteen. The dwarfs keep them
  filled while there is coal, and the furnaces leave enough for them.
- **Rock and stone.** What is dug is **rock**: dark grey, and what the works, the market's wall
  and the plain pieces are built of. A piece of rock shows it: rough stones fitted together, a
  pillar of drums one on another, stairs of chipped slabs. Burnt in the stone furnace rock becomes
  **stone**: pale, dressed smooth, and what the finer pieces are built of. A piece taken down
  gives back what it was built of.
- **The workbench** (two cells wide, one deep, two high; 6 rock). Torches are made there of
  1 iron, lanterns of 2 iron, ladders of 2 wood. The dwarfs make what the plans call for by
  themselves; click the bench to ask for more.
- **The furnaces** are three, each for one thing, and each holds ten coal:

  | | wide × deep × high | costs | holds | makes |
  |---|---|---|---|---|
  | **Stone furnace** | 2 × 2 × 2 | 6 rock | 20 rock | a stone from a rock in twenty seconds, four to a coal |
  | **Iron furnace** | 2 × 2 × 4 | 8 rock | 10 ore | a bar of iron from an ore and a coal in a minute |
  | **Gold furnace** | 4 × 4 × 8 | 40 rock, 6 iron | 10 gold ore | a nugget from a gold ore and a coal in a minute |

  Each shows what it holds: coal in the bin to one side of its mouth, what it burns in the bin
  to the other, as full as they are; and what it has made lies on the slab before the mouth,
  until there is enough of it to be worth carrying off. Feeding them comes before digging and
  building, and goes on until everything is melted. A thing that costs more than a dwarf can
  carry is built a load at a time. A click opens a furnace's panel: lit or banked.
- **Gold** is dug as **ore**, melted into **nuggets** in the gold furnace, and struck into
  **coin** at the **mint** (six cells wide, two deep, two high; 12 rock and 4 iron). The mint
  holds six nuggets, burns nothing, and strikes one coin a second: four hundred from a nugget,
  in four hundred seconds. A coin counts from the moment it is struck. Coin is what the market
  counts in, and is carried and stored fifty to the place of one of anything else.
- **Arms.** The **armourer's bench** (three cells wide, one deep, two high; 8 rock and 4 iron)
  makes, to order, a **suit of armour** of 4 iron, a **great shield** of 2 iron and 1 wood, and
  a **spear** of 1 iron and 1 wood: click it to say how many. A **weapon rack** (of stone;
  three wide, one deep, two high; 8 rock) keeps four of each. What is made is carried to the
  racks, and what stands on a rack is no longer counted in the stores. Click a rack for **Go
  armed** and **At ease**. When they go armed, each dwarf takes a suit, a shield and a spear
  from the racks - as many dwarfs as there are whole sets, and a set may be made up from more
  than one rack - and keeps them by it at its work: shield on the arm and spear in the hand
  while its hands are free, both on its back while they are not. At ease, each brings its set
  back to a rack; what no rack has room for is set down and goes to the stores. A rack that
  is taken down lays what it held on the floor. There is nobody to fight yet, and the king
  goes as he is.
- **The start.** There is no camp and no stockpile. What the dwarfs brought - coal, iron, wood,
  a few torches and ladders - lies in heaps beside the road, and counts as yours where it lies.
  What is dug is carried until a dwarf has eight of it, and is then set down in a heap
  where the dwarf stands. Nothing is lost that way, and the dwarfs build from heaps as readily
  as from a stockpile, but a fortress with rock all over its floors wants one.
- **What a dwarf carries** is seen: coal, ore and gold ore in a wide basket held before it, a
  nugget of gold in both hands, coin in an open coffer, iron as one great ingot across the
  arms, rock and stone in the arms, wood as logs on the shoulder, a suit of armour or a shield
  before it, spears on the shoulder.
  While its hands are at work, what it carries stands on the floor behind it. The bag on its
  back is for tools: the pick is strapped to it whenever it is not in hand, and ladders stand
  behind it.
- **Stockpiles** (four cells by four and one high, behind a stone fence, under the mountain;
  4 rock). A place
  in one holds sixty of one thing. Rock may take half the places and no more, so that there is
  always room for the rest. Once one stands, the dwarfs gather the heaps into it when they have
  nothing better to do, and carry what they dig straight there. What there is no room for stays
  in its heap until there is.
- **Wood** grows out of doors. One dwarf fells one tree, in a minute, and ten wood lies where it
  stood. A small bar over the tree and over the dwarf shows how far it has got.
- **The gate** is built, and built again. The game begins with none: the way in is a hole in
  the foot of the cliff, two cells wide and two high, with fallen stones about it and ivy over
  it, and nothing shuts it. *Construct*, then *Gate*, orders the next of three:

  | | wide × high | costs | |
  |---|---|---|---|
  | **Plank door** | 2 × 2 | 20 wood | Rough planks on a frame of logs. It shuts, and can be kept by night. The folk of the valley are too tall for it: no trader comes, and no raider. |
  | **Timber gate** | 2 × 3 | 40 wood | Framed and braced, under a hood of shingles. High enough for the valley folk and their barrows - and for those who rob markets. |
  | **Great gate** | 3 × 4 | 60 wood, 10 iron | Oak bound with iron, in a frame of carved stone: the gate the earlier iterations began with. |

  Each is built on the one before, in that order. The dwarfs bring what it costs to the way
  in, a pack at a time - eight of a thing - and a scaffold stands there while they do: the
  timber stood against the rock beside it, a bar before the way in, and a line by the clock
  show how much has been brought. With the last load the gate stands, and the rock is cut to
  its size. If the stores run short the gate waits, and the game says what for; nobody stands
  about over it. *Cancel orders* dragged across the gate calls it off, and what was brought is
  laid down before it. The rock the gate is set in - the face of the cliff two cells either
  side of the way in, and five above it - is not dug: the next gate is cut out of it. A gate
  that is shut while a greater one is built is shut when that one stands.
- **The road** runs past the way in, from one town to another, nine cells out from it. It is the
  way newcomers come, and the traders.
- **The market** (the floor of a hall under the mountain, twenty cells by twenty and five high;
  80 rock). The hall is yours to dig: it stands on roof pillars, which may be anywhere but
  where the wall, the way in and the tables go. Set down near enough, the market finds its own
  place in the hall. The dwarfs build a wall round it with a way in four cells wide, and lay a
  branch of the road up to the gate. Then people come along the road with barrows, one a
  minute, and in by the gate: each sets up a stall at one of six places - a table two cells
  wide under a striped awning of its keeper's colour, with the barrow set down beside it -
  stays five minutes and goes home. They are farmers of the valley, men and women, no two
  dressed alike: straw hats, felt caps and kerchiefs, aprons, jerkins and satchels. They are
  twice as tall as a dwarf, so the gate has to be a **timber gate** at the least, and the way
  from it to the market three cells high: a market planned behind a hole or a plank door says
  at once that none will come. They come by day only, and not to a shut gate; one who is inside when
  the gate is shut stays at the table, however long, and goes when it is opened. They walk
  cornerwise as well as straight, take stairs with their barrows, go in by the market's way in
  and nowhere else, and walk round the king. Eight lanterns light the market, and cost nothing.
  Click a trader to trade, as much as you like: 100 rock, 100 coal or 10 iron for 1 gold, and
  1 gold for 20 wood.
- **Night.** A day is twenty-five minutes: eighteen of light and seven of dark, shown by the
  clock in the lower left corner. Once there is a market, three **raiders** come up the road
  three quarters of a minute after nightfall: hooded and cloaked in the colours of the dark, a
  red cloth over the face and a cudgel in the fist - nobody takes them for traders. One that
  has robbed goes off with a full sack on its back. If the gate stands open they go in, and each
  goes for a trader at its table: strikes it down, and breaks up its stall and its barrow. The
  traders lie where they fell until the raiders are gone from under the mountain. Then they
  come round, say that they have been robbed and what they think of the keeping of the gate,
  and go home without their barrows; what was broken lies in the market until the next
  nightfall, and no trader comes the day after. If the gate is shut the raiders go up to it,
  beat on it and shout for a while - the leaves shake under the blows - and go off
  empty-handed. Nobody fights them yet: shutting the gate is the whole defence. The king shuts it himself (`G`, at the gate), or the dwarfs **keep** it
  (`K`): then the nearest of them runs to shut it at nightfall - it still has to get there -
  and one opens it at daybreak. Raiders who are inside when the gate is shut open it on their
  way out.
- **Room.** There is one dwarf to a cell, and one trader. Where two meet in a narrow place one
  waits, or goes round, or they squeeze past each other; none stands in another, and none in
  the king, whom they walk round. With many dwarfs and one stair or ladder, those behind one
  another wait in a line while it moves, two who meet face to face pass once and not again
  straight away, idle dwarfs keep off the ladders, stairs and narrow ways that others are
  going through, and only a few take work by the same ladder at a time. A barrow takes up room as its trader does, and so does a
  stall: nobody walks through either, and two traders who meet go round each other's barrows.
  One who sets out for the market waits at the end of the road until whoever is going home by
  it has gone.
- **What is in the rock** is not seen until it has been dug to: coal, iron ore and gold in
  seams, crystal that gives a cold light, great caverns in the deep, and fire under the bottom.
  The rock holds more the deeper it is dug: coal and iron grow richer with depth, and from
  forty levels down small veins of gold begin.
- **Newcomers.** One who comes up the road waits two and a half minutes for an answer, and
  goes away again without one. There is room for thirty dwarfs.
- **The king.** The dwarfs know him: they greet him as he comes by, each in its own way.

## What is here, and what is to come

Here: the mountain (256 by 256 cells, a little over a thousand levels below the way in and one
peak 226 above it, with snow on it, a sheer face round the way in, water coming down to either
side of it, woods and hills before it, and a road going by), digging level and in stairs by
dwarfs who reach one cell, lift each other, set ladders and keep out of each other's way,
heaps on the ground and fenced stockpiles, felling trees, building with blocks, pillars and
great pillars and built stairs, of rock or of stone, the workbench, furnaces for stone, for iron
and for gold, a mint that strikes coin, rock that is richer the deeper it lies, an armourer's
bench and racks of stone for armour, shields and spears, dwarfs that go armed, torches and
lanterns, a gate that is built in three sizes, the market hall and its traders, day and night,
raiders and a gate that is kept against them, cave-ins, the king and the camera outside, the
cut, newcomers, saving, and sound.

To come later, none of it started:

- goblins that get in through holes, orcs at the main gate, and what comes up from the deep -
  and fighting them: the dwarfs can go armed, but there is nobody to fight;
- gold hoarded in great piles, and a king who looks the richer for it;
- a gate made stronger still, for when there is something to hold it against;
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
| `src/art` | Shapes made in code: the dwarf, the people of the valley, what is built (`stone.ts` has the two colours of what is built: of rock and of stone), the gates (`gate.ts`), the furnaces and the mint (`works.ts`), and armour, shields, spears, the armourer's bench and the rack (`arms.ts`) |
| `src/ui` | The mouse and keys, the marking tools (`marker.ts`), and what is written on the screen (`hud.ts`) |
| `src/save.ts`, `src/audio.ts` | Keeping the game in the browser; sound, all of it made in code |
| `scripts` | `simtest.ts`; `traffic.ts`, which measures how long thirty dwarfs take through one narrow place, and how often they change places to and fro; and `release.mjs`, which puts together what is published |

For looking at a state without playing up to it, the address takes `?demo=hall&run=120`
(a hall cut by hand with a furnace, a workbench and a stockpile in it, then two minutes of
work), `?demo=town&run=500` (that, and a market in a hall of its own, built and visited),
`?demo=heaps&run=150` (the first tunnel being cut, with nowhere to put the stone),
`?demo=fell` (trees marked by the gate), `?demo=mouth` (a second tunnel that comes out of the
mountain's side), `?demo=stone` (every piece, of rock and of stone, side by side),
`?demo=throng` (thirty dwarfs and one shaft), `?demo=works` (the three furnaces and the mint,
at work), `?demo=gold` (the same, with gold ore in the stores), `?demo=arms` (an armourer's
bench and three racks planned, and four sets ordered), `?demo=armoury` (those standing and
hung, and twelve dwarfs called to arms) and `?play=1` (no title screen); `&view=king` begins as the king, `&day=0.7` sets the hour
(the night begins at 0.72), `&gate=2` has a gate standing (1 the plank door, 2 the timber gate,
3 the great gate) and `&gateplan=0.5` has the next being built, half brought. Games started
that way are not saved by themselves.

A game saved by the fifth iteration is read as it was: a furnace that burnt rock is an iron
furnace now, and what rock and stone was in it lies beside it. One saved before that cannot be
read. The title screen says so, and begins a new one.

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
