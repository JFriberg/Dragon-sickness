# Shapes made in Blender

The figures of the game are modelled here, as scripts that Blender runs, and are looked at in Blender while
they are made. The game reads what the scripts write: `src/art/models/<name>.bin`, read by `src/art/models.ts`.
Nothing is kept in a `.blend` file: the script is the model.

| File | |
|---|---|
| `dskit.py` | The kit: shapes (`loft`, `tube`, `box`, `ball`, `cyl`, `torus`, `rock`), skins, paint, `part()` which puts pieces together and works shade into their colours, and `export()` |
| `dwarf.py` | The dwarf: trunk, gear, head, three hats, three beards, arm, hand, the leg in three pieces (`thigh`, `shin`, `boot`: it bends at the knee and the ankle, so that a dwarf can sit on its heels with its feet flat), pack, tools, ladder, lantern, and the hood of one who has come up the road |
| `arms.py` | Arms, all of dark iron: helm and the king's helm, cuirass, arm plates, and the leg's plates in three pieces to go with the leg's (`cuisse`, `greave`, `sabaton`); the spear, bound with leather for all the length a hand has it by (`SPEAR_BOUND`: in the wall the front rank grips the fore end of it and the rear rank the after end, which brings both ranks' points to one line); and the shield - a metre high, pointed at the foot, with a cut in its top for a spear. Its measures are `SHIELD`, the same numbers as `SHIELD` in `src/art/arms.ts`: the game stands two courses of them into a wall by those numbers (`foot`, `lap`, `notch`), so a change to one is a change to the other. `wall_pieces()` stands such a wall up in Blender, to see that it closes. Also the racks, the armourer's bench, and arms as they lie in heaps |
| `stores.py` | What is kept and what lies about - among it the treasury chest (`treasury`: closed on every side, lid and all, since the king can look into it from close by) and the coin in it, a stack for every number from one to ten (`pile1` to `pile10`): the game sets them side by side, so that every coin in the chest is drawn and none besides. Loose coin on a floor (from one coin to a place of five hundred) is here too, of the same coin as the great pile's |
| `gold.py` | The gold of the hoard. The great pile about the chest is **not a model**: it is one slope, worked out from how many coins there are (`src/sim/heap.ts`), and the game lays single coins on it by the thousand (`src/render/gold.ts`). So the coin is made here three times over - struck, for an arm's length (`coinA`, `coinB`, `coinC`), with its rim, for across a room (`coinMid`), and plain, for across a hall (`coinFar`) - with what comes to light in the pile as it grows: `chalice`, `ewer`, `kingscrown`, `helm`, `platter`, `bars`, `pearls`, `oldsword`. Coins are the cost of the pile: a corner more on `coinMid` is some thousands of triangles in the hall, so measure before adding one |
| `works.py` | The works - among them the four furnaces, each in three states: cold with black coals (`forge0`, `kiln0`, `bigkiln0`, `gold0`), at work with flames (`forge1`, ...), and lit but waiting, with red coals and no flame (`forge2`, ...) - with what lies in the bins and on the sills of the large stone furnace (`bigCoal1..3`, `bigRock1..3`, `bigBlocks0..4`) and the fire bowl, out and burning (`bowl0`, `bowl1`) |
| `keg.py` | A keg of mead, one design and one size (`KEG`: 0.64 long, 0.265 at the belly - the cask on the trestle) for every place it is seen: short and full in the belly, four black hoops, and yellow wax over the bung and in a seal on each head. It makes pieces only - `valley.py` (stall and barrow), `stores.py` (the piles of kegs), and `carry.py` (on a shoulder, on the trestle) each put them where they want them and write their own file |
| `hoist.py` | The lift, in the parts the game moves apart: the head `frame` over the mouth of a shaft two cells by two (four posts shod in iron, plates and knees, the drum's bearings, a brass bell); the `drum`, modelled about its axle - timber wound with hemp between two spoked iron wheels - which the game turns as the rope is paid out; the `cage` (a plank deck, four posts in iron shoes, an iron top ring and four bail rods to an eye, a small lantern), with its deck at the origin; a metre of `rope` hanging from the origin, drawn once for every metre paid out; and a cell's height of the four corner `guide`s, drawn once for every level of the shaft. The measures the game leans on are at the top of the script (`DRUM`, `BAIL`, `POST`) and repeated in `src/art/hoist.ts`; `lineup()` stands it twice, cage up and cage down |
| `land.py` | The land itself: pines, broad trees and birches turned gold (three sizes of each, and two of every one), what grows low, what lies on the ground near to (the fringe of a bank, sward, pebbles, scree, the rim of a snowfield), and the tiles that the faces of the cells are laid with |

Parts that came with the camps, the trade and the guards, and where they are made: in `arms.py` the guard's
`halberd`, the `crossbow` and `crossbowSpanned`, a `bolt`, the `guardStand` (stump and post) and the `guardGear`
that hangs on it (plate and a halberd), and what the crossbow dwarf has: a shirt of ring mail with its sleeve and a
mail hat (`mail`, `mailSleeve`, `mailHat`), the `bowStand` (a bench of stone and a post) and the `bowGear` on it
(the mail, a crossbow and a quiver); in `fittings.py` the battlement, of rock and of stone (`crenel_raw_pieces`, `crenel_pieces`: a
sill and one tooth, the same from both sides); in `gates.py` the leaves of the metal gate (`ironLeaf_0`,
`ironLeaf_1`: plate below, a grille above, for the wooden gate's frame); in `valley.py` the leaves of the two
iron entrance gates (`gateIron0/1`: black plate and spikes; `gateKing0/1`: the same with a gold border, a
lozenge and runes), and logs and kegs on every stall and barrow (`wood_for_sale`, `mead_for_sale`); in
`carry.py` a bag of coin for the hand and a keg for the shoulder, and the mead barrel as two parts (`stand`: the
trestle, pail and sign; `keg`: what is set on it while there is mead), and the king's own cup as he sees it
himself - `cup` (staves and open hoops, hollow, so that one looks into it), `cupSleeve` (his hand and cuff) and
`cupMead` (the face of the mead, which the game lets sink); in `stores.py` the piles of kegs
(`mead_pile`).

## Making and changing a model

In Blender (5.x), in the Python console or through the Blender MCP:

```python
import sys, importlib
sys.path.insert(0, r'<this folder>')
import dskit, dwarf
importlib.reload(dskit); importlib.reload(dwarf)
dskit.studio()          # lights and a grey room, once
dwarf.build()           # every part, in the collection `parts`
dwarf.lineup()          # whole dwarfs side by side, dyed as the game dyes them, in `preview`
dskit.show('parts', True); dwarf.export()   # writes src/art/models/dwarf.bin
```

Then `npm run dev`: the game draws what was written. `&models=0` in the address draws everything as it is
built in code, to set the two side by side.

## What a model must keep to

- **The game's own measures.** x to the figure's left hand as it faces us, y up, z towards the one who looks;
  a metre is a metre. The kit turns this into Blender's axes and back.
- **The same parts about the same joints** as the file in `src/art` that names them (`DwarfParts` and `JOINT`
  in `dwarf.ts`): the game turns each part on its joint, and lays armour over arms, legs and head.
- **What is dyed is modelled pale.** Tunic, mantle, sleeves and the cloth hood take the dwarf's colour, beards
  the colour of its hair: they are white and greys here, and the game multiplies.
- **Colour on the points, not in pictures.** A part has no texture: every point has a colour and its skin's
  three values (rough, metal, glow), so the whole crowd draws with one material.
- **A part that is missing is built in code**, as before: a model can be brought over a part at a time.

## The tiles of the land

Near the eye the game does not draw the face of a cell flat: it lays a tile on it (`src/render/relief.ts`).
A tile (`tile()` in `land.py`) is a panel a metre square that looks towards +z, and it keeps to three things:

- **Its edge is the same eight points on z = 0**: the four corners and the middle of each side. The game moves
  those eight points by what the cells round them are, and the rest of the tile follows; any tile then lies
  beside any other without a gap.
- **Everything else lies behind z = 0.** Nothing of a tile stands out of its cell, so nothing set against a
  wall or on a floor is ever in the rock.
- **It is painted with shade alone**, on `TILE_GREY`: its colour is that of the cell it is laid on.

`land.ground()` lays the tiles out as a cliff, a cut wall, a bank, a road and a snowfield, to look at them as
they lie together.

## Working on one family while others work on theirs

The goblins (`goblin.py`) are modelled at the size they are drawn, two metres and a hand: three bodies
(`body0..2`), three heads (`head0..2`) and three weapons (`weapon0..2`: a cleaver, a club full of nails, a
hooked blade) about one set of joints (`J`, the same numbers as `JOINT_G` in `src/art/goblin.ts`), and one
`arm`, `leg` and `sack`; the game puts one of each together for every goblin.

The cave troll (`troll.py`) is of the same brood, at the size it is drawn, two metres broad and not quite three
high: `body`, `head`, `jaw`, `arm`, a fore-arm for either side (`foreR` has the club in its fist, `foreL` a broken
chain), `thigh`, `shin` and `club`, about the joints in `J` - the same numbers as `JOINT_T` in `src/art/troll.ts`.
`figure()` puts them together as `drawTroll` in `src/render/actors.ts` does; what is changed in the one is changed
in the other. The plates of rock are laid on by rays against the hide (`Hull`, `lay`), so they follow it when
that is made fatter. What stands before the door of a troll cave is `den.py`: two stakes and a midden.

The halls a market is built up into are `market.py`, in parts: posts, trusses, rafters and cloth for the one of
timber; piers, pillars, walls, shingles and flags for the one of stone; the stands, what lies on them, the desk, and
the manager's hat (`cap`) and `mantle`. Each is modelled once, and `hall(level)` says where they go - the same
places as `hallPlaces` in `src/art/market.ts`: what is changed in the one is changed in the other. Cloth is of two
parts, a cream one and a white one (`…Dye`) that the game dyes. The oak and the stone are greyer than they look right
in Blender: the light of lanterns is warm, and brings the yellow back by itself. `lineup(level)` sets a whole hall up
to be looked at.

Nothing built carries a glowing rune mark any more: the turquoise signs are out of `fittings.py`, `works.py`
and `valley.py`. (The gold runes on the gate of the king are gold, and stay.)

Every family has its own script, its own group of parts in Blender and its own file of models: `goblin.py`,
`villager.py`, `carry.py` (what is carried, and the gathering place), `arms.py`, and so on. A script clears and
shows only its own group. To look at what it made without anything else in the picture:

```python
dskit.shot('arms', r'<repo>\shots\arms.png', view=(0.45, 0.35, 1.0))     # a whole group
dskit.shot(['arms.shield', 'arms.helm'], r'<repo>\shots\shield.png')      # or some objects
```

In the game, a part is taken from a file with `made('<file>', '<part>', <the part as built in code>)`
(`src/art/models.ts`): every `models/*.bin` is found by itself.
