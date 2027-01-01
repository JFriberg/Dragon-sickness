# Dragon-sickness

Dig a dwarven fortress a thousand levels down. A game for the browser about digging and
building under a mountain, and about keeping what is dug: there is no hunger, and the only
enemies are the bandits who come for the market by night and the goblins who come for the
gold - the rest is rock, light and what the roof will bear.

Five dwarfs on a road, with what they could carry, and a hole in the foot of a mountain with
nothing behind it but rock. Mark out a tunnel and they cut it. Ten cells in, you go under the
mountain yourself, as their king and on your own feet. Build a gate for the hole, and a better
one after it. Most days somebody comes up the road and asks to join. Deeper down there
is gold: strike it into coin, heap the coin in a hoard, hang gates before it, and post guards
at the way in.

This is the seventh iteration. What is in it, and what is not, is listed under
[What is here, and what is to come](#what-is-here-and-what-is-to-come).

## Playing

```bash
npm install
npm run dev
```

and open the address it prints. The game is kept in the browser, saved by itself every minute
and when the page is left. While it opens - the models are fetched, the kept game is read back
and the land about the eye is drawn - **a bar shows how far it has got**, and says which of
those it is at; the game waits behind it.

**A new game begins with its opening.** A king and the five who would not leave him come up
the valley, find the mountain, and he chooses it; they put their picks to the foot of the
cliff and cut the first four blocks of it. Then **a lesson**: a mouse, shown on the picture,
opens *Dig*, takes *Flat*, drags across the four blocks behind those, lets go and clicks - and
two dwarfs go in and dig them. With those eight blocks cut the game begins where it always
did: the dwarfs on the road, the king in the mouth of the cleft. `Esc` (or *Skip*) goes past
the story to the lesson, and `Esc`, `Enter` or *Begin* from the lesson to the game; a kept
game that is gone on with has no opening.

### Looking

Out of doors you look through a camera that keeps low and near: the mountain is meant to stand
over you. It is the camera of [Tidehold](https://github.com/JFriberg/tidehold): it looks at a
point on the ground and circles, pans and zooms about it, and it follows what it is asked for
smoothly. Rough ground does not shake it, because what it goes by is the ground with the bumps
smoothed out. Nothing that grows stops it, and only the mountain itself brings it nearer. Trees
are drawn whole; with *See through trees at the mouse* ticked in the menu, those round the
cursor are drawn seen through. Under the mountain you are a dwarf, the king, and see with his
eyes. For now he looks like any of the others.

| | Out of doors | Under the mountain |
|---|---|---|
| Move | `W` `A` `S` `D` or the arrows; or drag the ground with the middle button | `W` `A` `S` `D` walk, `Shift` runs - not in armour |
| Turn | `Q` swings the camera round to the left, `E` to the right; or drag with the left button | the mouse: click the view once and it is held; `Esc` lets it go |
| Closer | the wheel: it goes towards what the cursor is on | |
| The other view | bring the camera up close to the way in, or `Tab`; or send the king in at the way in | walk out of doors, or `Tab` |

**The two mouse buttons change places with the view.** Out of doors the left button turns the
camera, and the right one does the work: it marks, clicks and sends the king. As the king it is
the other way round: the left button marks and digs, and the right takes a step back. Where
this page says *click*, it is the button that does the work.

Going in is open once the tunnel is ten cells deep. The camera then goes in by the way in - the
hole in the rock, or the gate that has been built in it - through the king who stands there, and
is him. He walks, climbs stairs and ladders, rides a lift (`Space` up, `Ctrl` down), and is stopped by rock and by a shut gate. When he
walks out by the way in he stays in the doorway and the camera goes on.
It is the same wherever a tunnel of his own breaks out through the side of the mountain: he stops
in its mouth, and the camera flies out and looks back at where he stands. He waits there, and
**the way back into him is there too**: bring the camera up close to that mouth and zoom in, or
press `Tab` when it is near. From further off `Tab` only says where he is, and the camera
brought to the way in does not fetch him there. A small mark shows where he waits, at the edge
of the picture when he is out of it.

Out of doors **the king goes where you click**, with nothing in hand: the camera stays yours, and
he walks there - straight, whichever way it lies, to the very spot. **Click the floor inside the
way in and he walks in, and as he comes in under the mountain you are him again.** While he is
abroad, bringing the camera up close to the way in does not make you him, and `Tab` walks him
home first. Those who are under arms go with him, and where he stops they close up round him:
see [Arms](#what-to-know).

**Out of doors nobody walks by the squares.** The king, his band, the dwarfs at their work, the
bandits, the goblins and the merchants all go straight, at whatever angle; the merchants and
those who come to knock keep to the road, and take its own line where it runs on the slant.
Under the mountain a way still goes from one cell to the next.

`G` shuts and opens the entrance gate, once one is built - with the king's own hand, so only
while he stands within six cells of it. The dwarfs still push through a shut gate; it stops the
king, the traders, and those who come by night. `K` has the dwarfs keep it instead - and posts
a guard at every guard stand and a crossbow dwarf at every crossbow stand: see *Night* and *Guards* under [What to know](#what-to-know).
Until there is a gate, both keys only say that there is none. The same `G` opens and shuts a
wooden gate or a metal gate that the king stands right before.

From outside the mountain can be **cut open** at a level to plan in: `X`, then `PgUp` and `PgDn`
(with `Shift`, ten levels at a time). `Tab` from deep inside cuts it open just over the king's
head. Every dwarf carries a lantern, and so does the king (`L` puts his out). One who goes in
armour has left the lantern with its bag: the stone on the brow of its helm gives the same light.

`P` pauses. `-` and `=` change the speed, up to four times.

### Marking

Everything is done by marking; the dwarfs do the work. The tools are in five groups. A number
opens a group, and a number again picks a tool from it: `1` `1` digs. Three entries of *Build*
open a menu of their own - **Furnace**, **Light** and **Treasury** - and a third number picks
from that: `3` `2` `1` is the stone furnace. `§` - the key left of
`1` - goes one step back, and so does the button that does not mark; `Esc` goes all the way
back. With nothing to go back from, `Esc` opens **the menu**: picture, sound, mouse, game and
keys. `Esc` again, or a click beside it, puts it away.

| | the tools, from `1` on |
|---|---|
| `1` **Dig** | Flat, Up stairs, Down stairs |
| `2` **Blocks** | Block, Pillar, Great pillar, Stairs, Battlement - of rock or of stone |
| `3` **Build** | Workbench, **Furnace ▸** (Stone furnace, Large stone furnace, Iron furnace, Gold furnace), **Market ▸** (Market, Timber hall, Stone hall), Stockpile, **Gates ▸** (Entrance, Wooden gate, Metal gate), **Light ▸** (Torch, Lantern, Fire bowl), **Treasury ▸** (Mint, Treasury chest), Mead barrel, Lift |
| `4` **Arms** | Armourer's bench, Weapon rack, King's rack, Guard stand, Crossbow stand |

At the top are the counts of what is in the stores: rock, stone, coal, ore, iron, gold ore,
gold nuggets, wood, **gold** - the coin - and kegs of mead once there are any. Torches, lanterns, ladders
and arms are not counted there. A thing that a plan is waiting for is marked with a red ground.
Nothing is said of the block that is pointed at: what a tool will do is seen in what it marks.

With a tool in hand:

1. **drag** across a wall, a floor or a roof for the outline, and let go. Until then what you
   point at and what you drag is shown flat, on the face of the rock;
2. **scroll**, or press `↑` and `↓`, for how deep it goes (with `Shift`, five at a time). Now it
   is shown in the round, faintly. Moving the mouse changes nothing;
3. **click**, or press `Enter`, to mark it. The other button, or `§`, takes it back.

It works the same from outside, as the king, and on the face of a cut. As the king the mouse is
held, so what is pointed at is the middle of the view: hold the button and turn his head to drag.

- **The king's pick** is the king's own, and marks nothing: as the king, with nothing in hand,
  press on a cell of rock within his reach and **hold the button down**. He digs it himself, a
  little slower than a dwarf would, and a bar over the rock goes from 0 to 100. Let go and he
  stops; hold on and he goes on to the next cell that is pointed at. It is for the day he has
  walked into a place with no way out of it.
- **Up stairs** and **Down stairs** are marked like Flat. Scroll up for more steps climbing, one
  for every cell they go in; scroll down for steps going down. The steps are left in the rock.
- **Pillar** and **Great pillar** (two cells by two) are planned from the floor to the roof by
  one click: one pillar a click, however the mouse is dragged. A plain pillar holds the roof
  six cells out, a great one eight. However high the hall, a pillar is built to the top: the
  dwarfs lean ladders against it as it grows, and take them down again when it stands.
- **Stairs** are built steps, where Up stairs and Down stairs are steps left in the rock. Drag
  across a floor for how wide, and let go: the flight climbs away from you, one step for each
  level, on masonry of its own. Pointed at a ledge, it is planned up to that ledge. Scroll up
  for more steps.
- In the Build group `5` changes what the pieces are built of: **rock**, as it was dug, or
  **stone**, which is rock burnt in the stone furnace. Every piece comes in both.
- **The works** - the workbench, the three furnaces, the mint, the stockpile, the market, the
  armourer's bench and the weapon rack - are set down by **one click** on a floor; `R` turns
  them before it. They are shown green where there is room, and say
  why where there is not: the cells that are in the way are shown red. Pointed at a wall, they
  stand with their back against it. What is as wide as it is deep keeps its place as it is
  turned, and only its way in goes round. All of them stand **under the mountain only**:
  nothing of the kind is built out of doors. (Blocks, pillars and lights still are.)
- **Entrance** (under *Gates*) is pointed at on the face of the cliff. On the entrance there is - or
  anywhere off the face, or with `Enter` - a click orders the next gate for it. Anywhere else on the
  face, from the road to fifteen cells above it, it orders a **new entrance** there. The opening
  is shown where it will be, with its height above the road, its gate and the cost under the cursor - or
  why it cannot be there. See [The gate](#what-to-know).
- **Wooden gate** and **Metal gate** are hung by one click on the floor of a way through,
  under the mountain, two cells wide and three high. There has to be rock, or something
  built, to either side and overhead. See [Gates within](#what-to-know).
- **Battlement** is dragged along the top of a wall or the edge of a ledge, like a block: one
  in each cell. From out of doors, where only the side of a balcony is seen, point at that side,
  at the wall behind it or at the roof over it: the edge of it is meant, and the teeth are shown
  where they will stand. Over the gate, the balcony has to be dug first. See [Battlements](#what-to-know).
- **Guard stand** and **Crossbow stand** are each set down by one click on a floor under the
  mountain, one cell of it. See [Guards](#what-to-know).
- **Treasury chest** is set down by one click on a floor under the mountain, two cells long:
  that is where the coin is kept from then on. See [The hoard](#what-to-know).
- **Mead barrel** is set down by one click on a floor under the mountain.
- **Trees** are felled with nothing in hand: click a tree, by its stem or its crown, and it is
  marked to come down. A click on a marked tree lets it off.
- **Ladders** are the dwarfs' own: there is no tool for them. They set one where they need it,
  and take it away again.
- With **no menu open**, a click works things, and nothing else: on a furnace or the mint it
  lights it or banks it, on a workbench or the armourer's bench it says what is to be made
  there, on a weapon rack whether the dwarfs go armed, on the treasury chest or the pile about
  it it counts the coins, on a lift it calls the cage to the king, on a merchant it shows what can be bought and sold, on a gate under the
  mountain it opens or shuts it, and out of doors a click
  on the ground sends the king there. It cancels nothing and takes nothing down.
- **To take something back, open the menu it came from.** With a group open and no tool taken
  from it, a click on an order of that group takes it back (`Shift`-click: the whole order),
  and a click on what was built from that group takes it down: digging in *Dig*; blocks,
  pillars, stairs and battlements in *Blocks*; the works, the gates, the lights, the mead
  barrel and the treasury chest in *Build*; the benches, racks, guard stands and crossbow stands of *Arms*. In
  another group, or
  with none open, the same click leaves them alone. **One click does it**: nothing is asked
  twice.

`Enter` also welcomes whoever knocks, and puts away **a message** - word of bandits or of
goblins on their way (see *Night* and *Goblins* below).

### What to know

- **Reach.** A dwarf digs only what is next to it: one cell away, level, up, down or
  cornerwise. So a tall cut is taken from the top down: they dig the top layer first and leave
  steps of rock to stand on, and take the steps last. Where that is not enough one dwarf lifts
  another onto its shoulders, to reach one cell higher. For anything further they use
  **ladders**: one takes a dwarf up one cell, more of them go higher, and every dwarf carries
  two. A ladder of their own may hang on a wall, or stand free on the floor and on the rung
  under it, so they climb to a roof in the middle of a hall. Where there are ladders to be had,
  a deep pit or a high loft is dug whole: the step that is somebody's only way out is left
  until a ladder stands in its stead - the ladder that is there goes on down the wall, rung by
  rung, before another is begun - and then the step goes too. A way is begun only when there
  are ladders enough to end it; what is short is made at the workbench, while there is wood.
  One who is shut in a hole has a ladder let down to it before any other work is done. When a
  ladder is wanted no more - nobody on it, nothing left to dig, build or fetch where it leads,
  and nobody who would be cut off without it - they take it down again, a string of them
  from the bottom up, and carry it back to the stores; whoever stands about where it leads is
  called out first. A ladder you asked for stays. If something marked cannot be reached at
  all, the game says so.
- **A layer at a time.** A big dig is taken in order, and not as a maze. **A pit** goes down
  level by level: no level is begun while more of the one over it stands than the step they
  climb out by. **A tunnel that is high and wide** goes in one cell at a time, all the height
  of it, from the top down - from ladders, which come down again when that slice is out - so
  that nothing of it is left standing behind them. With no ladders to be had the order gives
  way rather than the work stand still. **What is built** goes up the same way: a row at a
  time from the floor, and each row from the middle outwards, so that no piece is walled in
  before it is set; a pit is filled in from the bottom.
- **The lift** (*Build*; 10 wood and 4 iron) is for a deep mine. Dig a hole two cells by two,
  as deep as it is to go, and click the floor at its edge: a head frame of timber is set over
  the hole, with a winding drum on it, and a **cage** hangs in the shaft on a rope. The cage
  goes as deep as the hole is dug - dig the hole deeper and it goes deeper - and stops where
  somebody gets on or off: a level whose floor has been dug away is none any more, and it does
  not hang there. The dwarfs ride it wherever that is quicker than their legs and their
  ladders: one who waits by the shaft calls it, **four** go at a time, and after one has got
  on it waits **a second**, in case there are more. They get **on by one side of the shaft and
  off by another**, each two cells wide where there is floor for it, and nobody stands about in
  either. **Nobody stands under it**: whoever picks something up at the foot of the shaft goes
  from there at once, and one who is there when the cage comes down is sent off by the floor -
  the cage waits a level above until he is out. As the king you walk
  onto the deck: **Space** takes it up and **Ctrl** down, and it comes to you when you stand by
  the shaft. **Click it, and it comes to you from wherever it is**, whoever is aboard: it turns
  about, one place on it is kept for you, and it waits a quarter of a minute for you to get on. Nobody else works it - not a trader, a bandit or a goblin - so for the tall folk
  a shaft with no other way down is a way they cannot take. **Goblins can**: the cage does
  not carry them, but they go down the shaft hand over hand, whether the cage is up or down,
  and up again with their sacks - a lift keeps no goblin from the gold. Lamps and ladders in the shaft are left where
  they are. Taken down (in *Build*, a click on it), the shaft is a hole again.
- **Several biddings at once.** Dig here, dig there and build a third thing, and the dwarfs
  share themselves out between the three: each gets its share of those who dig and build, so
  that no bidding waits for another to be done. What the king has bidden comes before the
  coal and ore the dwarfs dig of themselves.
- **The roof.** Rock over a hollow holds four cells out from a wall, or from a column that
  stands on something. Dig wider than that and it comes down, a piece at a time, until what is
  left is an arch that holds. A built pillar under it carries it two cells further, a great
  pillar four. That a roof has come down is said the first ten times, and after that no more.
  Rock that falls lands as rubble, and is marked to be cleared - **before
  anything new is dug**. On one of the works - a stockpile, a bench, a furnace - it does not
  stay: it rolls off, and lies loose beside it to be carried in. Rock that is marked to be dug
  is dug before what holds it up; but if nobody can get a pick at it where it is, what holds it
  is dug all the same, and down it comes like any other roof.
- **Loads.** A dwarf does not set down what it carries to do a piece of work: the load goes up
  on a shoulder, out of the way of the hand that works.
- **Light.** It is dark under the mountain. Every dwarf carries a lantern at the belt, which
  lights the rock some twenty cells round and costs nothing. Torches and lanterns on the walls
  burn coal: a torch one piece in eight minutes, a lantern one in sixteen. The dwarfs keep them
  filled while there is coal, and the furnaces leave enough for them. A **fire bowl** (two
  cells by two, two high with its fire; 3 iron and 2 coal) is the brightest light there is: a
  wide dish of black iron on a short foot, heaped with coal. It burns a piece in five minutes
  and holds six, and the dwarfs keep it fed; out of coal it goes out, and stands black until
  it is fed again.
- **Rock and stone.** What is dug is **rock**: dark grey, and what the works, the market's wall
  and the plain pieces are built of. A piece of rock shows it: rough stones fitted together, a
  pillar of drums one on another, stairs of chipped slabs. Burnt in the stone furnace rock becomes
  **stone**: pale, dressed smooth, and what the finer pieces are built of. A piece taken down
  gives back what it was built of.
- **The workbench** (two cells wide, one deep, two high; 6 rock). Torches are made there of
  1 iron, lanterns of 2 iron, ladders of 2 wood. The dwarfs make what the plans call for by
  themselves; click the bench to ask for more.
- **The furnaces** are four, each for one thing; each holds ten coal, and the large one
  twenty-four:

  | | wide × deep × high | costs | holds | makes |
  |---|---|---|---|---|
  | **Stone furnace** | 2 × 2 × 2 | 6 rock | 20 rock | a stone from a rock in twenty seconds, four to a coal |
  | **Large stone furnace** | 6 × 2 × 3 | 40 stone, 10 iron | 60 rock | three stones from three rocks in twenty seconds, four to a coal: as much as three small ones, with one keeper |
  | **Iron furnace** | 2 × 2 × 4 | 8 rock | 10 ore | a bar of iron from an ore and a coal in a minute |
  | **Gold furnace** | 4 × 4 × 8 | 40 rock, 6 iron | 10 gold ore | a nugget from a gold ore and a coal in a minute |

  Each shows what it holds: coal in the bin to one side of its mouth, what it burns in the bin
  to the other, as full as they are; and what it has made lies on the slab before the mouth,
  until there is enough of it to be worth carrying off. **Every furnace has a keeper**: one
  dwarf who stays by it for as long as it is lit and there is anything for it to melt. It
  fetches the coal and what is to be melted, carries off what is made, and between whiles
  stands at the mouth and tends the fire. Keeping a furnace, and the work at the benches, come
  before digging and building: to get more digging done, bank a furnace or ask less of a
  bench. A thing that costs more than a dwarf can carry is built a load at a time. A click
  lights a furnace or banks it, and its coals show which: **red** when it is lit, **black**
  when it is banked, and with **flames** over them while it is at work.
- **Seams that show.** Coal and ore that lie open in what has been dug are dug out by dwarfs
  who have nothing else to do, a few cells at a time, where it can be done without bringing
  anything down. It is spare-time work: whatever you have marked is looked for first, and a
  seam is dug only by one who cannot get at any of that. *Cancel orders* over such a seam
  leaves it in the rock.
- **Gold** is dug as **ore**, melted into **nuggets** in the gold furnace, and struck into
  **coin** at the **mint** (six cells wide, two deep, two high; 12 rock and 4 iron). The mint
  takes **one nugget at a time**, burns nothing, and strikes one coin a second: four hundred
  from a nugget, in four hundred seconds. **A dwarf works it**: one stands at the press for as
  long as there is a nugget to strike, and while nobody stands there no coin is struck. **The
  others carry the coin off**, from the chest at the end of it to the treasury, as soon as there
  are a hundred in it, or what is left when the gold has run out. The mint's chest holds **four hundred
  coins**: full, it stands still until some have been taken. A coin counts from the moment it is struck,
  and is in the treasury when a dwarf has picked it up and carried it there. Coin is what the market
  counts in, and is carried fifty to the place of one of anything else.
- **The hoard.** Coin is not kept in a stockpile: it is kept in the **treasury chest**. *Build*,
  then *Treasury chest*, on a floor under the mountain, says where; until then it lies loose
  where it was set down. The chest is two cells long and holds a thousand coins, and **every
  coin in it is there to be counted, and none besides**: stacks of ten side by side, the last
  of them as high as the coins left over, layer on layer until it is full to the brim. Nobody
  walks through it: the king is stopped by it, and the dwarfs go round. All the gold there is
  is counted at the top of the screen, beside the wood; **click the chest**, and what is in it
  stands over it for a while. What the chest has no room for is heaped about it, and **chest and
  pile are one**: a dwarf lays down its coin wherever it comes to the edge of the gold, and a
  goblin fills its sack there. The first couple of hundred lie about the chest one by one; from there
  on it is **one heap with one slope**, highest at the chest and running out thin at the foot, and
  every coin more raises the whole of it by a hair, so that there is no step in it from the
  first handful to a hall full. It lies as coin does when it is poured: up against the walls, round
  the pillars and through open ways, but not in a doorway, a shaft or before a work. It grows
  **out and up together**, over the height of a dwarf if there is enough of it, and lifts the chest
  with it. As it gets deeper, what else is in it **comes to light**: cups, jugs, crowns, helms, dishes, bars,
  pearls and cut stones from some twenty thousand coins on, then swords and small chests. At **a
  hundred thousand** it is a great hoard. What is paid for is taken from loose coin first, then from the
  mint, then from the hoard. With *Build* open, a click on the chest takes it up, and its coin lies loose.
  A vault is whatever you dig round it, and the doors you hang.
- **Gates within.** A **wooden gate** (two cells wide, three high; 12 wood and 4 iron) and a
  **metal gate** (the same size, of bars and plate; 20 iron and 4 wood) are hung in a way
  through, under the mountain, and are shut when they are hung. Both are high enough for the
  tall folk of the valley. Your own folk and the merchants go through a shut gate as if it were
  not there; it stops the king until he opens it (a click with no menu open, or `G` right
  before it), and it stops bandits and goblins on their way in - not on their way out. **A
  wooden gate they beat down**, bandits and goblins alike: it has a life of 250 (see *The life of
  a gate* below); it then hangs open, askew, and will not shut until the dwarfs have hung it again - which
  they do by themselves once nobody of the band is left about, for a quarter of its wood:
  three. **A metal gate holds**: nobody beats it down, and what lies behind it is safe. Both
  are taken down like any of the works: in *Build*, a click on them. (The one-cell **door** of
  earlier games is not built any more; one that hangs in an old game still works, and is
  beaten down by goblins at their twentieth blow - and by bandits at their tenth.) The gate in the face of the mountain is the
  **entrance gate**.
- **Goblins.** When more than a hundred coins can be got at and the way in stands open - or is
  shut with no more than a gate they can beat down - ten goblins come for them: gaunt, bent
  and ash-grey, half as tall again as a dwarf, long in the arm and clawed, with eyes like
  embers. No two need be alike: one is bare and starved with a ridge of bone down its back,
  one in scraps of black iron, one in a ragged cloak; one bare-headed and scarred, one in a
  spiked iron helm, one under a horned beast's skull; and they come with cleavers, clubs full
  of nails and hooked blades. Each carries off up to ten coins. **They make up their minds as night falls or as day breaks**, and not between. Then
  **they pitch a camp**: one fire among the trees on one bank of the valley, fifty cells or
  more from the gate, with the ten of
  them squatting round it, and word of it comes at once, *a
  message* in the middle of the view, which `Enter` puts away. **Three minutes after it they
  set out**, time enough to arm and go out to meet them. A goblin's head in the upper right
  corner fills a bar while they wait; once they are on their way it shows **how many of them
  are left**, and counts down to nought as they are struck down or leave the land.
  **They do not give up.** If the gate stands open they go straight in. If it is shut they
  beat on it: the plank door, the timber gate and the great gate come down - the great gate in
  about a minute - and the **iron gate** and the **gate of the king** hold. Inside they beat
  down every wooden gate between them and the gold; a metal gate stops them, and a lift shaft
  does not - they climb down it. Each stuffs its
  sack and **goes back to the fire**, and there they sit until the day or the night they came
  in is over: then they break camp, walk off the land and are gone - and only then is what
  they carried counted as stolen. Whatever they are at when that hour comes, at the gate or
  under the mountain, they leave off and go. **So they can be gone after**: one who is struck
  down drops its sack where it falls, and the dwarfs carry the coin home. They sit quiet for
  one who comes by with empty hands, and **go for whoever comes within nine cells of the fire
  under arms** - the king in his armour, a dwarf of his band, a guard. They find nothing to
  come for when every coin lies behind shut gates of iron, and do not make up their minds to
  come at all while the entrance is shut with a gate of iron. A band does not come twice in
  twenty-five minutes.
- **Troll caves.** There are five of them in every mountain, each with a hall some thirty cells
  long, its floor no more than ten above or below the road, and a door of its own to the open:
  two cells broad, three high, black, with a stake hung with skulls to either side of it and
  a heap of bones before it. They lie all round the mountain, and none of them near the gate. **Until
  somebody has been near one nobody knows of it**: cut the mountain open and there is rock
  where it is. It is found when the king comes within seven cells of its door, or when a dwarf
  digs into it or close by. In it sit **a cave troll and ten goblins** round a fire. They want
  nothing of anybody and do not come out after the gold - but they wake when somebody comes
  into their hall, and go for him, armed or not. **The cave troll** is two cells broad and
  three high, slabs of rock grown into its back and its arms, and half a tree with a boulder
  in the roots of it for a club. It has a hundred points of life and an armour of ninety in
  the hundred: a spear takes ten. Its own blow takes forty, every two and a half
  seconds, and armour counts only half against it. **A hole it does not fit into it breaks wider**,
  a blow to a cell or a few, until it can get to whoever is at the other end. Whoever they fell -
  the king too - is thrown out on the mountainside before the door, and nothing of his is lost.
  Dwarfs do no work in a cave, or close before one, that is lived in; once the last
  of its folk is dead it is a hall like any other, with what ore there is in its walls. To clear one,
  lead a band at arms there out of doors and **click into the black of its door**: the king goes in, you
  are him again, and the band comes after in a file.
- **Arms.** The **armourer's bench** (three cells wide, one deep, two high; 8 rock and 4 iron)
  makes, to order: click it to say how many.

  | | of | takes |
  |---|---|---|
  | **Spear** | 1 iron, 1 wood | one minute |
  | **Great shield** | 2 iron | two minutes |
  | **Suit of armour** | 5 iron | five minutes |

  **The bench has its armourer**: one dwarf who stays at it for as long as something is asked
  for, there is iron and wood for it, and a rack has room. It fetches what the piece is made
  of, hammers at it - a bar over the bench shows how far the piece has got - and carries it to
  a rack itself. A **weapon rack** (of stone; three wide, one deep, two high; 8 rock) keeps
  four of each: suits on stumps before it, shields hung on its wall, spears laid along under
  its coping. What stands on a rack is no longer counted in the stores, and a rack that is
  taken down lays what it held on the floor. All of it is **dark iron**, grim and without
  ornament, alike on every dwarf; only the spearheads are bright. A spear is over three metres
  long, twice a dwarf and more. A shield is a metre high and exactly as wide as a dwarf's place
  in the line: flat across the top with the corners taken off, straight down the sides, and
  drawn to **a point at the foot**; a low ridge runs down the middle, a band crosses its
  shoulders, and in the middle of its top edge is **a cut for a spear to lie in**. Two of them,
  one stood on the other with the point of the upper lapped over the top of the lower, are as
  tall as the king in his armour to the tip of his crest.
  **Nothing is made twice.** A set that is worn keeps its place on its rack: while the king or
  a dwarf is under arms, nothing is brought to that place and the armourer makes nothing for
  it. And the dwarfs go for their sets **together** - each to the rack with the most room to
  stand at - and lay them by together.
- **The king's rack** (of stone, with a crown cut into it; two wide, one deep, three high;
  10 rock and 2 iron). There is one, and no more. The first armour, shield and spear that are
  made are carried to it: they are the king's own, and his helm is the only one of its kind -
  a crown of gold for a brow band, and a crest of steel blades edged in gold from brow to
  nape. **Only here is the call to arms given**: click it, say **how many dwarfs go with the
  king** - `−` and `+`, five at a time with `Shift`; from none at all, which arms the king
  alone, to every dwarf there is - and then **Call to arms**. The king takes his set, and that
  many dwarfs go to the weapon racks for theirs: as many as he said, or as many as there are
  whole sets for if that is fewer. **Those who are called drop what they are doing where they
  stand** and go for their arms at once; the rest work on. The number can be changed while
  they are under arms: more are called, or those who are too many lay their arms by and go
  back to their work. It is kept for the next call, and with a saved game.
  **At ease**, at the same rack, sends everything back to the racks.
- **Under arms.** A dwarf that goes armed does no work, carries no pack and does not run - nor
  does the king, in his armour. It follows the king, in a line behind him under the mountain.
  **No tool can be taken in hand while the king is under arms**: where the tools were there are
  the two ways the shields go up, **Shield wall** (`1`, or `V`) and **Shield line** (`2`).
  The same again puts the shields down. Out of doors, where the king stops, they close up into
  **a block** with him in it: side by side, two deep. **Press, pull and let go** when you send
  him, and the block faces the way you pulled; a plain click leaves it facing as it was.
  **The other button, pressed while you pull, takes it back**: nobody is sent.
  Shields down, it turns to the way it goes as it marches. **Shields up, it goes as it stands**
  - forward, sideways or back, whichever way it is sent, without coming round to it - and
  turns, as it goes or where it stands, only to the way you pull.
  - **Shields down** they march: quick on their feet, each with its shield before it and its
    spear upright in its fist.
  - **The shield wall** is two ranks. The front rank **sits down on its heels**, feet flat on
    the ground and knees out, behind shields set edge to edge with their points in the earth;
    the rear rank stands a pace behind it and reaches forward over it, to hold its own shields
    above the first, each over the joint between two, with their points lapped over the tops of
    the lower course as slates lie on a roof. Every shield leans back in one face: the wall is
    two shields high - as high as the king to his crest - and nobody of one rank stands in
    anybody of the other. **Each spear goes out through the cut in the top of its bearer's own
    shield**: the front rank's between the two courses, the rear rank's over the top. Both
    ranks hold their spears **by the binding of dark leather** - the front rank at the fore end
    of it, the rank behind at the after end - so that **the points of both ranks stand in one
    line** before the wall.
  - **The shield line** is a single rank, **bent like a bow** towards whoever comes, the king
    at the middle of it and the furthest forward. Each stands behind its own shield, stood
    upright on its point, and faces outwards from the bow; the shields close edge to edge all
    the way round it. It is twice as long as the wall and half as deep.
  - Either moves, but very slowly - and while it moves **every dwarf of it steps on the
    spot**, a foot at a time and all in time, behind shields that do not stir.
  - **The block goes through nobody.** Where a merchant on the road or a dwarf at its work
    stands in its way it waits - a dwarf is asked to step aside - and if they do not move it
    says so and stands: send it round. One who comes out late takes a place at the end of a
    rank; one who is kept from its place by another changes places with it, and does not push
    through. Standing down out of doors, each takes the cell it stands in or steps to the
    nearest that is nobody's, by a way that crosses nobody else's.
- **Fighting.** Everybody has a hundred points of life - a goblin and a bandit too. Armour
  takes a part of every blow: fifty in a hundred, wherever it comes from - and with the
  shields up, ninety-nine in a hundred of one that comes from in front. A spear does a hundred
  and reaches three cells, a bandit's cudgel ten, a goblin's knife five. **What a blow took
  is shown** over whoever it struck. **Nobody strikes through what stands between**: not through
  rock, a wall, a battlement or a shut gate, from either side of it. Shields down, each
  strikes of itself at whoever comes within reach. **Shields up, the spears wait for your
  word: `Space` is a thrust**, as the king and looking on from above alike. In the wall the
  front rank's spears go out, and come back; at the next the rear rank's; and so on, turn
  about. **In the shield line every spear goes out at once**, every time. **Hold `Space`, and
  they go on** for as long as you hold it. The mouse is left for sending them and for the
  camera: from above the right button sends them, as it always did, and the left turns the
  camera - or, pressed while the right one is held and pulled, takes that order back.
  It is said once, the first time the shields go up.
  A spear goes home at its full reach, in whoever is nearest before it; a thrust at nobody
  costs nothing. Bandits and goblins go for whoever of the block stands between
  them and the gate, or has drawn their blood. One of theirs that is struck down lies a little and is gone -
  and is in nobody's way while it lies: everybody walks over the fallen. One of
  yours, or the king, is down for nine seconds and gets up with half. With nobody about to
  fight, the block mends. **The shield wall and the shield line are for the open**: where the
  king goes in under the mountain again, the shields come down of themselves.
- **Without arms** a dwarf keeps out of their way: when a bandit or a goblin is nearer than
  **five cells** it leaves what it is at and walks off, and comes back to it a little after
  they have gone. One on its way to its arms, or to shut the gate, goes there all the same.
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
  behind it. Under arms there is no bag: a shield on the left arm, by a grip a hand can be seen
  to hold, and a spear in the right fist.
- **How tall they are.** A dwarf stands 1.4 m; the people of the valley - merchants and
  bandits - stand 1.8 m; a goblin stands 2.1 m, half as tall again as a dwarf, and goes bent:
  it still gets through wherever a dwarf does.
- **Stockpiles** (four cells by four and one high, behind a stone fence, under the mountain;
  4 rock). A place
  in one holds sixty of one thing. Rock may take half the places and no more, so that there is
  always room for the rest. Once one stands, the dwarfs gather the heaps into it when they have
  nothing better to do, and carry what they dig straight there. What there is no room for stays
  in its heap until there is. A dwarf with a full pack looks for the nearest place that will
  take something of what it carries - not the nearest stockpile, which may be the full one -
  and the game says which it is when it finds none: that the stockpiles take no more rock,
  that they take no more of anything, or that **there is no way** to one that would. A
  stockpile is taken down with whatever lies in it: the goods are left on the floor where
  they lay, and carried to another when there is one.
- **What cannot be got to.** A stockpile, a bench, a furnace, the mead barrel or any other of
  the works that no dwarf can walk to - walled in, or beyond a pit - has **a red `!`** over it
  for as long as that is so, and the game says so once. Nothing is carried to it or fetched
  from it meanwhile. The same goes for the **treasury chest**: coin is put in it, and paid out
  of it, only while a dwarf can get to it.
- **Wood** grows out of doors. One dwarf fells one tree, in a minute, and ten wood lies where it
  stood. A small bar over the tree shows how far it has got.
- **The gate** is built, and built again. The game begins with none: the way in is a hole in
  the foot of the cliff, two cells wide and two high, with fallen stones about it and ivy over
  it, and nothing shuts it. *Build*, *Gates*, then *Entrance*, orders the next of five:

  | | wide × high | costs | |
  |---|---|---|---|
  | **Plank door** | 2 × 2 | 20 wood | Rough planks on a frame of logs. It shuts, and can be kept by night. The folk of the valley are too tall for it: no trader comes, and no bandit. Shut, it does not hold: bandits and goblins beat it down. |
  | **Timber gate** | 2 × 3 | 40 wood | Framed and braced, under a hood of shingles. High enough for the valley folk and their barrows - and for those who rob markets. Shut, it holds against bandits; goblins beat it down. |
  | **Great gate** | 3 × 4 | 60 wood, 10 iron | Oak bound with iron, in a frame of carved stone: the gate the earlier iterations began with. Shut, it holds against bandits; a band of goblins beats it down in about a minute. |
  | **Iron gate** | 3 × 4 | 60 iron, 20 wood | The same way in, with leaves of black iron plate riveted over oak, and spikes along the top. Shut, nobody beats it down. |
  | **Gate of the king** | 3 × 4 | 80 iron, 40 stone, 200 gold | Leaves of iron bordered and inlaid with gold, the runes of the hold on them. Nobody beats it down - and it is seen from the far side of the valley. |

  Each is built on the one before, in that order. The dwarfs bring what it costs to the way
  in, a pack at a time - eight of a thing - and a scaffold stands there while they do: the
  timber stood against the rock beside it, a bar before the way in, and a line by the clock
  show how much has been brought. With the last load the gate stands, and the rock is cut to
  its size. If the stores run short the gate waits, and the game says what for; nobody stands
  about over it. *Cancel orders* dragged across the gate calls it off, and what was brought is
  laid down before it. The rock the gate is set in - the face of the cliff two cells either
  side of the way in, and five above it - is not dug: the next gate is cut out of it. **The
  gate that stands is taken out first**: from the moment the next is ordered until it hangs,
  there is no gate - only the scaffold - and the way in stands open to everybody, friend or
  foe; it cannot be shut or kept, and the game says so. Called off, the old gate hangs again.

  **The entrance can be moved.** A new one goes anywhere in the face of the mountain from the level of the road
  to fifteen cells above it: five cells or more beside the one there is, or seven above it, with whole rock
  about it. It is built with a gate of the same kind as the old one has, for the price of that gate, and the dwarfs
  have to be able to get at it: dig a tunnel up to it from within, or build a way up to it before the cliff. The old
  entrance stands meanwhile, and `G` and `K` work both. Two stand at a time at the most. As soon as **everybody can
  come in by the new one** - merchants with their barrows from both ends of the road, which takes stairs or a ramp and three
  cells of room over them, and on from it to the market or to the halls behind the old one - they all do: merchants,
  newcomers, bandits and goblins. Until then the game says what is in the way, and the old entrance can neither be taken
  down nor walled up. After that a click on it with *Build* open has it taken down, and then the hole can be filled with *Blocks*.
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
  dressed alike: straw hats, felt caps and kerchiefs, aprons, jerkins and satchels. They stand
  1.8 m - a head and more over a dwarf's 1.4 m - and push loaded barrows, so the gate has to be
  a **timber gate** at the least, and the way
  from it to the market three cells high: a market planned behind a hole or a plank door says
  at once that none will come. They come by day only, and not to a shut gate; one who is inside when
  the gate is shut stays at the table, however long, and goes when it is opened. They walk
  cornerwise as well as straight, take stairs with their barrows, go in by the market's way in
  and nowhere else, and walk round the king. Eight lanterns light the market, and cost nothing.
  **Trading.** Click a merchant, and say what is to be bought and sold: that is all the king
  does. Every merchant does all five trades:

  | | |
  |---|---|
  | 40 stone | for 1 gold |
  | 30 coal | for 1 gold |
  | 10 iron | for 1 gold |
  | 1 gold | for 20 wood |
  | 1 gold | for 2 kegs of mead |

  (Stone is what the stone furnace makes of rock: rock itself is not traded.) **The dwarfs do
  the carrying.** For what is sold, they fetch it from the stores, a pack at a time, and set
  it down by the merchant's table; each time the whole of one trade is there - forty stone,
  say - the merchant pays: **a bag of gold**, which the dwarf who takes it carries straight
  to the treasury chest. For what is
  bought, a dwarf fetches the coin from the chest, pays, and carries the wood or the kegs home
  to the stores, a keg on its shoulder. The merchant's list shows how much is ordered and how
  much is done; an order can be taken back, and what was handed over towards it and not paid
  for is set down before the table again - as it is when a merchant packs up.
  **A merchant buys for five gold and sells for five gold**, and its list says how much of
  each is left; with its gold spent and its goods sold it packs up and goes. Gold that is
  earned wants a **treasury chest** that the dwarfs can get to: without one the game says
  so, and the coin is not put away.
- **The market is built up twice** (`3` Build, Market ▸). It need not be pointed at: a click orders
  it, and the dwarfs bring what it costs while the market goes on. What is brought shows as it comes:
  a half-built hall is half there. Given up (a click on the market with that menu open), what was
  brought is laid down in it; and a market that is taken down leaves all its halls cost on the floor.

  | | | |
  |---|---|---|
  | **Timber hall** | 100 wood | Posts, trusses and rafters over the whole market, striped cloth for some of the roof and the walls, and a desk for a **manager**. |
  | **Stone hall** | 200 stone, 200 wood | A floor of flags, pillars and piers of stone, walls and shelves of boards, a roof of shingles. The stands are **fixed**: a merchant brings its goods and no more. |

  The two great posts of a hall hold the rock up over it: those of timber as far as a pillar
  does, those of stone as far as a great pillar.
- **The manager of the market** is a dwarf who keeps the desk and does nothing else. Click the manager, or the
  desk: the list has each of the five trades, and how many times it is to be done - ten fewer to a
  hundred more at a click, or **∞**, for always. The manager sees to it alone: goes to a
  merchant, agrees on as many as it has the gold or the goods for and the stores can cover, carries
  the goods over twenty at a time and brings back what is paid, and goes on to the next, until all
  of it is done. No other dwarf helps with that. What the king orders of a merchant himself is
  carried by everybody, as ever. **Let go**, the dwarf is free for other work, and the orders are kept until
  somebody is **put to work** there again.
- **In the stone hall the stands are never long empty.** When one merchant packs up, the next
  sets out from the end of the road at once, by day and by night, as long as the gate is open and no
  enemy is about - also on the day after a robbery. It takes the walk in, and no longer. Of a stand that is robbed
  only the goods and the barrow are lost.
- **Before there is a market** one travelling merchant comes along the road each day, by day,
  and stops before the way in for six minutes, a barrow of logs and kegs beside it. It does
  the same five trades, with the same five gold either way. Click it to trade. **No merchant
  takes the road while bandits or goblins are about** - by their fire, or out from it: one
  whose time is up stays where it is, on the road or at its table, until they are gone.
- **Night.** A day is twenty-five minutes: eighteen of light and seven of dark, shown by the
  clock in the lower left corner. Once there is a market, three **bandits** may come out of the
  woods by night: hooded and cloaked in the colours of the dark, a red cloth over the face and
  a cudgel in the fist - nobody takes them for traders. One night in two they come; the other,
  nobody does. On a night they come, **they pitch a camp at nightfall**: one fire among the
  trees on one bank of the valley, fifty cells or more from the gate, and the three of them sitting by it. **Word of the camp
  comes at once** - *a message*, in the middle of the view, which `Enter` puts away - and
  **they set out three minutes after it**, with four minutes of the night left to them. A
  hooded head in the upper right corner fills a bar until then; once they are on their way it
  shows **how many of them are left**, and counts down to nought as they are struck down or
  leave the land. **They do not give up.** If the gate stands open they go straight in,
  and each goes for a merchant at its table: strikes it down, and breaks up its stall and its
  barrow. A wooden gate in their way under the mountain they beat down. The merchants lie
  where they fell until the bandits are gone from under the mountain. Then they come round,
  say that they have been robbed and what they think of the keeping of the gate, and - once
  the bandits have left the land, not before - go home
  without their barrows; what was broken lies in the market until the next nightfall, and no
  merchant comes the day after. One that has robbed goes off with a full sack on its back -
  **back to the fire**, where they sit until the night is over; then they break camp and walk
  off the land. If the gate is shut the bandits stand before it - a step out from the leaves,
  not in the doorway - and beat on it and shout, the leaves shaking under the blows, **until
  the night is over**: a **plank door** gives at their **tenth blow**, and every gate from the **timber
  gate** up holds against them. (They come only where there is a market, and a market wants
  the timber gate.) At daybreak they leave off, wherever they are, and go. **They can be gone
  after by their fire**, before they set out or when they are back: they go for whoever comes
  within nine cells of it under arms. **A gate that has been beaten down** hangs open and will
  not shut. Once those who broke it are gone the dwarfs hang it again by themselves, for a
  quarter of the wood it was built of: 5 for the plank door, 10 for the timber gate, 15 for
  the great gate. **The life of a gate** hangs over it in a bar, and in numbers, from the first
  blow on it: 100 for the plank door, 700, 3750, 6000, and 10,000 for the gate of the king. A
  blow of a bandit takes 10 and one of a goblin 5, and each is shown as it falls - **as a 0 when
  it does nothing**, because the gate is too strong for whoever strikes it. Left alone for eight
  seconds it comes back to itself, a tenth of its life each second. If the gate is opened while they stand there, by the king or by a dwarf
  pushing through, they are in. The king shuts it himself (`G`, at the gate), or the dwarfs
  **keep** it (`K`): then the nearest of them runs to shut it at nightfall - it still has to
  get there - and one opens it at daybreak. With a **guard stand** built, keeping the gate is
  the guards' work: see *Guards*. Bandits who are inside when the gate is shut open it on
  their way out. A shut gate is still the surest defence; the others are the guards, and the
  block.
- **Guards.** There are two kinds of soldier on the watch, each with a stand of its own, and
  there may be as many of either as you like. A **guard stand** (one cell of floor under the
  mountain; 8 iron and 4 wood) is a stump and a post with a suit of plate and a **halberd**
  on it. A **crossbow stand** (one cell; 6 rock, 4 iron and 4 wood) is a **bench of stone**
  with a shirt of ring mail, a **crossbow** and a quiver by it. Both are built with their
  arms. **While the gate is kept (`K`)** the nearest dwarf - one with nothing to do before
  one at work - takes up the arms of each stand, at all hours. **A guard** stands by its
  stand in full armour, the same as the king's band wears, the halberd in both hands, and no
  shield or spear: **the gate is the guards' work**. With a guard on duty it stands open day
  and night; nobody shuts it at nightfall. **A crossbow dwarf** wears ring mail and a mail
  hat, and **sits on its bench** with the crossbow across its knees. When one of the watch
  sees one who has come to rob within forty-five cells of the gate, the alarm is given:
  **the guards shut the gate** and hold it from behind, and **the crossbow dwarfs go up to
  any wall with battlements** that they can walk to - within twenty-four cells of the gate
  and up to twenty-six over it - one to a battlement, and **shoot** at whoever comes on. A
  bolt takes fifty points of life, half of what a goblin or a bandit has, one for every four
  thrusts of a spear (a crossbow has to be spanned again). **A crossbow reaches twenty
  cells, and one more for every cell its dwarf stands above the ground before the gate, up
  to forty** at twenty cells up; higher than that gives no more. Behind a battlement it
  leans out over the sill, and so sees those at the foot of the wall and at the gate itself.
  With no battlement to be got to it takes a ledge with a view, and failing that shoots from
  beside its bench at whoever comes in sight - the game says that there is no battlement.
  **If the gate is beaten down** the guards go at whoever comes in **with the halberd**: a
  blow takes fifty, at the pace of a spear. When nobody of the band has been in sight for
  six seconds the guards open the gate again and all go back to their stands. **Guards and
  crossbow dwarfs go for their cup of mead like anybody**, one by day and one by night, and
  leave their posts for it, arms and all - but not while the alarm is up. With `K` off they
  stand down, and the arms are on the stands again. A game is saved with the arms on the
  stands, and they are taken up again when it is read.
- **Battlements.** A **battlement** (one rock; of stone, one stone) is a block for the top
  of a wall or the edge of a ledge: a low sill with a tooth on it. Nobody walks through it. A
  dwarf is short: over a plain block it sees nothing, and over the sill of a battlement it
  sees out - and a crossbow dwarf shoots over it at whoever is before the gate, and is behind it
  for those below. It stands only on something solid, and is dug away like any block.
- **Room.** There is one dwarf to a cell, and one trader. Where two meet in a narrow place one
  waits, or goes round, or they squeeze past each other; none stands in another, and none in
  the king, whom they walk round. The king walks through nobody either: a dwarf or a trader in
  his way is pushed a little aside and begs his pardon - one with nowhere to go flattens itself
  against the wall after a moment and lets him by - a stall and a barrow are as solid to him
  as rock, and a bandit pushes *him* aside. A dwarf in a trader's way gets out of it. With many dwarfs and one stair or ladder, those behind one
  another wait in a line while it moves, two who meet face to face pass once and not again
  straight away, idle dwarfs keep off the ladders, stairs and narrow ways that others are
  going through, and only a few take work by the same ladder at a time. A barrow takes up room as its trader does, and so does a
  stall: nobody walks through either, and two traders who meet go round each other's barrows.
  One who sets out for the market waits at the end of the road until whoever is going home by
  it has gone.
- **What is in the rock** is not seen until it has been dug to: coal, iron ore and gold in
  seams, crystal that gives a cold light, great caverns in the deep, and fire under the bottom.
  Of a hundred cells of rock some eight are coal at the level of the gate, thirteen iron and
  seven gold, and **the deeper, the more**: six hundred levels down it is twelve, nineteen and
  sixteen. **Coal** lies in clusters. **Iron** lies in clusters and in veins, over the gate as well as
  under it. **Gold** lies in veins and nothing else: long ones, a cell or a few thick, that wind
  through the rock for as far as one follows them. One lies sure a little way behind the first
  halls. A cell of coal or of iron ore gives two. And there is **never nothing, and never
  all of one thing**: of every piece of the mountain sixteen cells each way, at least four
  in a hundred are coal, four or five iron and two gold - some is put where the seams leave it
  short - and at most thirty coal, thirty-eight iron and twenty-four gold. A dig twenty-five
  cells each way holds some 600 cells of coal, 700 of iron and 300 of gold at the very least,
  wherever it is made.
- **Newcomers** come by the day. You begin with five dwarfs; none come on the second day, two on
  the third, and one on each of the fourth, fifth and sixth: **ten when the first week is out**.
  Two come on the eighth day, three on the ninth, one on the twelfth and four on the
  fourteenth: **twenty after two weeks**. From then on **five come in the course of each week**, on days
  that fall as they will - none on most, and it may be all five on one - until the hold is full
  at **fifty**. Those of one day come up the road together, by daylight, and ask at the gate once all
  of them are there. Welcome them or send them away; if nobody answers within a minute, they come
  in. **From ten dwarfs on, nobody new comes to a hold with no mead** (see *Mead*): those who were
  kept away come when there is some.
- **The king.** The dwarfs know him: they greet him as he comes by, each in its own way.
- **Mead.** A **mead barrel** (a trestle under a hanging sign; one cell of floor under the
  mountain; 2 wood) is a place for a keg. **Kegs are bought of the merchants**, two for a
  gold, and lie in the stockpiles like anything else; a dwarf carries one to the trestle on
  its shoulder and taps it, and when it has run dry the next is fetched. A keg is the same
  size wherever it is seen - on the merchant's barrow and stall, on a shoulder, in the stores
  and on the trestle. **A keg holds two
  hundred cups.** Every dwarf goes for **one cup by day and one by night**, at a time of its
  own, between two pieces of work, and stands a few seconds over it. (In a game just begun or
  read back, and for one who has just come up the road, that is a time in what is left of the
  day or the night.) **A hold of ten dwarfs
  or more with no mead gets no newcomers**, and its dwarfs say what they think of it, softly,
  now and then; with fewer than ten nobody minds. A dwarf that has had nothing to do for a few
  seconds also walks to the nearest barrel and stands about there with the others: they
  talk, light a pipe, and now and then one of them says something. Work takes them away at
  once. **The king takes a cup too**: standing by a barrel with mead in it, and not under
  arms, click the barrel with no menu open. He drinks for thirty seconds - you see
  the cup in your hand, come up to just under your eyes at each draught, and the mead sink in
  it - with a bar over the barrel showing how long he has - walking off puts the cup down - and every dwarf within
  nine cells who has not had its cup this day or night comes and has it with him. Several barrels may stand. It is taken down like any of the works: in *Build*, a
  click on it.
- **The valley.** The way in lies at the head of a green valley. A level floor of meadow runs
  south from it; to either hand the ground rises - against the cliff itself as a green
  shoulder on each side of the way in, and beyond the road as a wooded bank - and the road
  passes through in a hollow. No step of it is higher than a dwarf can climb. The game opens
  looking up the valley at the cliff.

## What is here, and what is to come

Here: the mountain (256 by 256 cells, a little over a thousand levels below the way in and one
peak 226 above it, with snow on it, a sheer face round the way in, water coming down to either
side of it, woods and hills and a valley before it, and a road going by), digging level and in
stairs by dwarfs who reach one cell, lift each other, set ladders of their own for the deep
and the high places and take them down again, and keep out of each other's way, a king who
can dig for himself, heaps on the ground and fenced stockpiles, felling trees, building with
blocks, pillars and great pillars and built stairs, of rock or of stone, the workbench,
furnaces for stone - small and large - for iron and for gold, a mint that strikes coin, a hoard that is heaped
on the floor and grows, gates of wood and of iron to shut on it, rock that is richer the deeper
it lies, a keeper for every furnace and an armourer for the bench, racks of stone for armour,
shields and spears, the king's own rack and the call to arms that is given there, dwarfs that
go armed and follow their king, a block of them out of doors that marches with shields down
or stands with shields up - a wall two ranks deep, or a single bowed line - and thrusts by
ranks at the space bar, a call to arms for as many as the king says, fighting, walking straight at any
angle out of doors, seams that the idle dig out, a lift with a cage in a shaft,
torches and lanterns, an entrance gate that is built five times over, the market hall and its
merchants, a merchant on the road before there is one, trade that the dwarfs carry to the
table and home, day and night, bandits out of the woods, goblins after the gold, the camps
both pitch three minutes before they come and go back to, guard stands and the guards who
keep the gate with the halberd, crossbow stands and the crossbow dwarfs who shoot from the
battlements, five hidden caves with a troll and ten goblins in each, mead to buy and to drink - the king's cup among it - digging and building a layer at a time, a red mark on
what cannot be got to, cave-ins, the king
and the camera outside, the cut, newcomers, saving, and sound.

To come later, none of it started:

- goblins that get in through holes of their own, orcs at the main gate, and what comes up
  from the deep;
- a king who looks the richer for his hoard, beyond the helm he wears under arms;
- needs for the dwarfs beyond their mead: for now they only work, drink - and stand about
  when there is nothing to do.

## How it keeps up

The mountain is eighty-four million cells, and the game is meant to run on a laptop without a
graphics card of its own. What makes that possible:

- **Chunks that do not exist.** The world is 2,560 chunks of 32 by 32 by 32. A chunk is made
  the first time something touches it; until then it is known only as rock or as sky, and
  costs nothing. A quarter of an hour into a game there are under a hundred.
- **Only surfaces are drawn.** Each chunk is one mesh of the faces between rock and air. Solid
  rock has no faces, so a hall is its walls and nothing more. A chunk is remade only when a
  cell in it changes, a few milliseconds' worth a frame, nearest first.
- **The ground has a shape only near to.** Within a stone's throw of the eye the faces of the
  cells are laid with tiles a few triangles each, modelled in Blender, and their edges are
  pulled in where a cell has an edge of its own: a cliff stands back bed by bed and cracks
  where bed lies on bed, cut rock shows the pick, a bank of turf is round at its shoulder with
  grass hanging over it, and the meadow, the road and the foot of a cliff have what lies on
  them. Where every point of an edge goes is worked out from the cells that meet there and
  nothing else, so no two faces ever part. Further off the same chunks are the flat faces
  they always were, and the tiles go flat just short of there, so nothing shows of where.
- **Nothing is built that is not drawn.** Every shape has a model from Blender and a stand-in
  built in code. The stand-ins are only made where a model is missing - or all of them, with
  `&models=0` - which took three seconds off the opening of the game.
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

The menu (`Esc`) has three levels of picture. The lowest draws at three quarters of the size,
without the fine detail of the stone, with a nearer dark, and with the ground flat
everywhere; the middle one shapes the ground less far out than the highest. A game that cannot hold
twenty-four frames a second steps down by itself, once, and says so.

## The page of numbers

`info/` beside the game (<https://games.novadra.eu/dragon-sickness/info>) lists the life, the blows
and the armour of everybody and of everything that is built. `src/info.ts` writes it out of
`src/sim/config.ts` each time the game is built, so it says what the game does; the dev server has it
at `/info` too.

## Working on it

```bash
npm run typecheck   # the types
npm run simtest     # the game played without a screen: digging, building, cave-ins, arrivals
npm run build       # the game, built into dist/
```

| Folder | |
|---|---|
| `src/sim` | The game itself, with nothing of the screen in it: the world and its light (`world.ts`), what is in the rock (`gen.ts`), the dwarfs and their work (`game.ts`), finding the way (`nav.ts`), what the roof bears (`support.ts`), which cells the halls of the market take (`hall.ts`), the shape of the great pile of gold (`heap.ts`), the numbers (`config.ts`) |
| `src/render` | The picture: chunk meshes (`mesher.ts`, `terrainView.ts`), the same faces in relief near the eye, and what lies on the ground there (`relief.ts`), the dwarfs and everything that moves (`actors.ts`), the hall of the market (`hallView.ts`), the light they carry (`lamps.ts`), the great pile of gold and the shine of it (`gold.ts`), shaders, the camera outside and the king's walk (`camera.ts`), sky, clouds and fog (`stage.ts`) |
| `art/blender` | Shapes made in Blender, as scripts: the dwarf (`dwarf.py`), the land - its trees, what grows low, what lies on the ground, and the tiles the faces of its cells are laid with (`land.py`) - and the kit they are made with (`dskit.py`). They write `src/art/models/*.bin`, which `src/art/models.ts` reads before anything is drawn; see the README there |
| `src/art` | Shapes made in code: the dwarf, the people of the valley, the goblins (`goblin.ts`), the cave troll and what stands before its door (`troll.ts`), the halls of the market and where each part of them goes (`market.ts`), what is built (`stone.ts` has the two colours of what is built: of rock and of stone), the gates (`gate.ts`), doors and inner gates (`door.ts`), the furnaces and the mint (`works.ts`), coin on the floor, the chest, and what lies in the hoard (`hoard.ts`), the mead barrel (`meet.ts`), and armour, shields, spears, the king's helm, the armourer's bench and the rack (`arms.ts`) |
| `src/ui` | The mouse and keys, the marking tools (`marker.ts`), and what is written on the screen (`hud.ts`) |
| `src/save.ts`, `src/audio.ts`, `src/demo.ts`, `src/info.ts` | Keeping the game in the browser; sound, all of it made in code; the ready-made states below; and the page of numbers |
| `scripts` | `simtest.ts`; `traffic.ts`, which measures how long thirty dwarfs take through one narrow place, and how often they change places to and fro; and `release.mjs`, which puts together what is published |

For looking at a state without playing up to it, the address takes `?demo=hall&run=120`
(a hall cut by hand with a furnace, a workbench and a stockpile in it, then two minutes of
work), `?demo=town&run=500` (that, and a market in a hall of its own, built and visited),
`?demo=heaps&run=150` (the first tunnel being cut, with nowhere to put the stone),
`?demo=fell` (trees marked by the gate), `?demo=mouth` (a second tunnel that comes out of the
mountain's side), `?demo=stone` (every piece, of rock and of stone, side by side),
`?demo=throng` (thirty dwarfs and one shaft), `?demo=works` (the four furnaces and the mint,
at work), `?demo=gold` (the same, with gold ore in the stores), `?demo=arms` (an armourer's
bench, three racks and the king's rack planned, and four sets ordered), `?demo=armoury` (those
standing and hung, and twelve dwarfs called to arms), `?demo=block` and `?demo=wall` (the king
and his twelve before the way in, shields down and shields up), `?demo=coins` (every look a place of coin has, in
rows), `?demo=hoard`, `?demo=pile` and `?demo=greathoard` (a hoard that has spread, a chest with the pile begun about it, and one of more than a
hundred thousand), `?demo=cover` (a grand hall with a million coins in it, seen as on the page that lists the games), `?demo=doors` and `?demo=vault` (a door and an inner gate planned, and
hung before a hoard), `?demo=watch` (a balcony with battlements over the gate, two guard
stands and two crossbow stands with the gate kept, a mead barrel, a wooden and a metal gate before a strongroom, and kegs in the
stores), `?demo=market`, `?demo=timberhall` and `?demo=stonehall` (a market with full stores beside it, as
it is first and built up, with orders left with its manager), `?demo=timberplan` and `?demo=stoneplan` (the same, half
built), `?demo=den` (the king and his band before the door of a troll cave), `?demo=meetplan` and `?demo=meet` (a mead barrel planned, and
standing, with a dozen idle dwarfs), `?demo=bowl` (a fire bowl burning in a hall with no other
light, and one that is out), `?demo=ladders` (a pit marked in a hall's floor and a
loft over it, with ladders in the stores), `?demo=lift` (a shaft twelve deep with a lift over
it, and rock marked in a room at its foot) and `?play=1` (no title screen, and no opening - `&opening=1` plays it all the same); `&models=0` draws every figure as it is built in code, without what was made in Blender, and the ground flat; `&quality=high` (or `medium`, `low`) sets the level of the picture; `&view=king` begins as the king, `&day=0.7` sets the hour
(the night begins at 0.72), `&gate=2` has a gate standing (1 the plank door, 2 the timber gate,
3 the great gate, 4 the iron gate, 5 the gate of the king) and `&gateplan=0.5` has the next being built, half brought. Games started
that way are not saved by themselves.

A game saved before the seams lay twice as big and there was a valley before the way in cannot
be read: it is another mountain. The title screen says so, and begins a new one. A game saved
since then is read as it was. What lies in the rock is made anew from the seed wherever the
mountain has not been touched, and kept as it was saved in every piece (32 cells each way)
that has been dug into: so a game begun before gold lay in veins, or before iron lay over the
gate, has the old rock about its halls and the new rock everywhere else. One saved before there were hoards has the coin that lay in its
stockpiles lying beside them. One saved before the valley came up to the way in itself keeps
the land it was begun in - a level court before the cliff, and banks only beyond the road
(`LAND` in `src/sim/gen.ts`); a new game gets the valley. One saved before there was a king's
rack, with the dwarfs under arms, has them under arms still: with no king's rack to stand
down at, **At ease** is given at any weapon rack - and the next call to arms wants the king's
rack built.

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
