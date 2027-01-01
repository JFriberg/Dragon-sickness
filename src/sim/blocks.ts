// What a cell of the world can hold: one byte a cell.
//
// A cell is either a void (nothing solid in it: ids below 16) or a solid. A void may hold something a
// dwarf walks past or climbs - a ladder, a torch - and bit 7 on a void says that it was dug out, as
// against having always been open. That one bit is what the cave-in rule goes by: rock that has hung
// over a natural hollow for ten thousand years stays up; rock over a hollow somebody made has to be held.

export const AIR = 0;
/** A ladder, made fast to the wall beside it. A dwarf climbs it, and stands on the top of it. */
export const LADDER = 1;
/** Light in the air, with nothing of its own to be seen: from a lamp or a wheel of candles that hangs there, and is drawn by whoever draws the hall it hangs in. */
export const GLOW = 2;
export const TORCH = 3;
export const LANTERN = 4;
/** A natural hollow nobody has found yet. Dark, and treated as rock by everything that looks at it. */
export const CAVERN = 5;
/** An open fire. */
export const FIRE = 6;
export const TORCH_OUT = 7;
export const LANTERN_OUT = 8;
/** The gateway while the gate is shut: dwarfs push through, daylight does not. */
export const GATE_SHUT = 11;
/** The foot of a tree: nobody walks through it. What kind of tree is told by where it stands. */
export const TREE = 12;
/** A bush, or a stand of flowers: walked through. */
export const BUSH = 13;
/**
 * Room taken up by something the dwarfs have built that is bigger than a cell: a workbench, a furnace, a
 * stockpile inside its fence. Nobody walks through it; light does. What stands there is drawn from what
 * the game knows of it (see sim/game.ts, Struct), not from the cell.
 */
export const WORKS = 14;
/** The same, with a fire burning in it. */
export const WORKS_LIT = 15;
/** The same, where the fire is an open one in a wide bowl: it lights a hall. */
export const WORKS_FIRE = 9;
/**
 * The shaft of a lift: open, with nothing in it to stand on or to hold to - but the cage, where it is. A
 * dwarf steps into it only where the cage stands, and goes up and down it only with the cage (see
 * sim/game.ts, Cage). At the foot of the shaft it is a floor like any other.
 */
export const HOIST = 10;
/** Set on a void that was dug out. */
export const DUG = 0x80;

export const SOIL = 16;
export const GRASS = 17;
export const STONE = 18;
export const COAL = 19;
export const IRON = 20;
export const GOLD = 21;
export const CRYSTAL = 22;
export const RUBBLE = 23;
export const MAGMA = 24;
export const BLOCK = 26;
export const PILLAR = 27;
/** Four of them: STAIRS + d climbs towards +x, -x, +z, -z. */
export const STAIRS = 28;
/** The masonry of the main gate. Nobody digs it. */
export const GATEWORK = 33;
/** Trodden earth: the road. */
export const PATH = 34;
/** Snow on the heights. */
export const SNOW = 35;
/**
 * A battlement: a low parapet with a merlon standing on it. It is built on the top of a wall. Nobody walks
 * through it, but it is seen over, and shot over: a dwarf behind it looks out between the merlons.
 */
export const CRENEL = 37;
/** A stone of the gate that had a mark cut in it once: in a game kept from then it is a stone of the gate like the rest. */
export const RUNE = 36;
/**
 * A great pillar, two cells by two: four of them, PILLAR_BIG + q, where q says which quarter a cell is
 * (1 for the one further along x, 2 for the one further along z, 3 for both).
 */
export const PILLAR_BIG = 40;
export const isBigPillar = (id: number): boolean => (id & 0xbc) === PILLAR_BIG;

/**
 * Whatever is built - a block, a pillar, a flight of stairs, a quarter of a great pillar - is built of
 * rock as it was dug, or of stone: rock that has been through the furnace, and come out pale. The piece
 * of stone has the number of the piece of rock, and this bit besides.
 */
export const FINE = 64;
export const isFine = (id: number): boolean => id >= 64 && id < 128;
/** The piece a block is, whichever of the two it is built of. */
export const plain = (id: number): number => (id >= 64 && id < 128 ? id - 64 : id);
/** A flight of stairs, of rock or of stone; and the way it climbs (see STAIR_DX). */
export const isStairs = (id: number): boolean => id < 128 && (id & 0x3c) === STAIRS;
export const stairDir = (id: number): number => id & 3;

/** What a void holds, without the dug bit; a solid as it is. */
export const base = (id: number): number => id & 0x7f;
export const isVoid = (id: number): boolean => (id & 0x7f) < 16;
export const isDug = (id: number): boolean => id >= 0x80;

// ---- resources -------------------------------------------------------------------------------------

export const R_ROCK = 0;
export const R_COAL = 1;
export const R_ORE = 2;
export const R_IRON = 3;
export const R_GOLD = 4;
/** Felled out of doors, or bought of the traders: there are no trees under the mountain. */
export const R_WOOD = 5;
/** Things made at the workbench, kept in the stores until they are set up. */
export const R_TORCH = 6;
export const R_LANTERN = 7;
export const R_LADDER = 8;
/** Rock that has been burnt in the furnace: pale stone, for building what is to look well. */
export const R_STONE = 9;
/**
 * Gold as it is dug. It goes through the gold furnace and comes out in nuggets, and the mint strikes
 * coins of those: `R_GOLD` is the coin, which is what the traders take.
 */
export const R_GOLD_ORE = 10;
export const R_NUGGET = 11;
/** What is made at the armourer's bench, and kept on the weapon racks until a dwarf takes it up. */
export const R_ARMOUR = 12;
export const R_SHIELD = 13;
export const R_SPEAR = 14;
/** Mead, by the keg: bought of the merchants, kept in the stores, and set up on a mead barrel's trestle to be drunk. */
export const R_MEAD = 15;
export const R_COUNT = 16;
export const RES_NAME = [
  'Rock', 'Coal', 'Iron ore', 'Iron', 'Gold coins', 'Wood', 'Torches', 'Lanterns', 'Ladders', 'Stone', 'Gold ore', 'Gold nuggets', 'Suits of armour', 'Shields', 'Spears', 'Kegs of mead',
] as const;
export const RES_KEY = ['rock', 'coal', 'ore', 'iron', 'gold', 'wood', 'torch', 'lantern', 'ladder', 'stone', 'goldore', 'nugget', 'armour', 'shield', 'spear', 'mead'] as const;
/**
 * How many of a thing go where one of anything else goes: in a dwarf's arms, and on a place in a
 * stockpile. Coins are small, and are carried by the chestful.
 */
export const BULK = new Int32Array(R_COUNT).fill(1);
BULK[R_GOLD] = 50;

// ---- what each id is like ----------------------------------------------------------------------------
// Tables over the whole byte, so that a lookup needs no masking.

/** Fills its cell: something stands on it, nothing walks through it, and it can hold up what is over it. */
export const SOLID = new Uint8Array(256);
/** Hides the faces behind it, and lets no light through. (An unfound cavern does both.) */
export const OPAQUE = new Uint8Array(256);
/** Lets no light through: whatever is opaque, and the gate when it is shut. */
export const DARK = new Uint8Array(256);
/** Drawn as a cube by the mesher. Everything else that shows is a model. */
export const CUBE = new Uint8Array(256);
/** A dwarf, and the free camera, can be in it. */
export const PASS = new Uint8Array(256);
/** Can be climbed. */
export const CLIMB = new Uint8Array(256);
/** Can be dug, or taken down. */
export const DIGGABLE = new Uint8Array(256);
/** Rock as the mountain made it (what the cave-in rule lets hang over a natural hollow). */
export const NATURAL = new Uint8Array(256);
/** Light given off, a step weaker for each cell it travels: warm (fire, lamps, lava; up to 63) and cold (crystal; up to 31). */
export const EMIT_WARM = new Uint8Array(256);
export const EMIT_COLD = new Uint8Array(256);
/** Seconds of work to dig one, at the surface. */
export const HARD = new Float32Array(256);
/** What digging one gives: a resource, or -1. */
export const YIELD = new Int8Array(256).fill(-1);
/** A void that was never dug: open air or a cavern, with or without something standing in it. */
export const NATURAL_VOID = new Uint8Array(256);

for (let id = 0; id < 256; id++) {
  const b = id & 0x7f;
  if (b >= 16 && id < 128) {
    SOLID[id] = 1;
    const p = plain(b);
    const model = p === PILLAR || p === CRENEL || (p >= STAIRS && p < STAIRS + 4) || (p >= PILLAR_BIG && p < PILLAR_BIG + 4);
    if (!model) {
      OPAQUE[id] = 1;
      CUBE[id] = 1;
    }
  } else if (b < 16) {
    if (b === CAVERN) OPAQUE[id] = 1;
    else if (b !== FIRE && b !== TREE && b !== WORKS && b !== WORKS_LIT && b !== WORKS_FIRE) PASS[id] = 1;
    if (b === LADDER) CLIMB[id] = 1;
    // Whatever stands in it, a void that nobody dug is as the mountain left it.
    if (id < 128) NATURAL_VOID[id] = 1;
  }
}
for (let id = 0; id < 256; id++) DARK[id] = OPAQUE[id] || (id & 0x7f) === GATE_SHUT ? 1 : 0;
for (const id of [SOIL, GRASS, STONE, COAL, IRON, GOLD, CRYSTAL, RUBBLE, BLOCK, PILLAR, CRENEL, STAIRS, STAIRS + 1, STAIRS + 2, STAIRS + 3, PATH, SNOW]) DIGGABLE[id] = 1;
for (let q = 0; q < 4; q++) DIGGABLE[PILLAR_BIG + q] = 1;
/** Every piece that is built, as it is of rock. */
export const BUILT = [BLOCK, PILLAR, CRENEL, STAIRS, STAIRS + 1, STAIRS + 2, STAIRS + 3, PILLAR_BIG, PILLAR_BIG + 1, PILLAR_BIG + 2, PILLAR_BIG + 3] as const;
for (const id of BUILT) DIGGABLE[id | FINE] = 1;
for (const id of [SOIL, GRASS, STONE, COAL, IRON, GOLD, CRYSTAL, PATH, SNOW, MAGMA]) NATURAL[id] = 1;

// Light loses one step of strength for each cell, and half its brightness every six or so: a lantern
// is seen by thirty cells off, a torch twenty-four, a bowl of fire thirty-six.
for (const dug of [0, DUG]) {
  EMIT_WARM[TORCH | dug] = 24;
  EMIT_WARM[LANTERN | dug] = 30;
  EMIT_WARM[GLOW | dug] = 30;
  EMIT_WARM[FIRE | dug] = 26;
  EMIT_WARM[WORKS_LIT | dug] = 20;
  EMIT_WARM[WORKS_FIRE | dug] = 36;
}
EMIT_WARM[MAGMA] = 30;
EMIT_COLD[CRYSTAL] = 22;

HARD[SOIL] = 0.7;
HARD[GRASS] = 0.7;
HARD[PATH] = 0.7;
HARD[SNOW] = 0.5;
HARD[STONE] = 1.8;
HARD[COAL] = 2.0;
HARD[IRON] = 2.4;
HARD[GOLD] = 2.6;
HARD[CRYSTAL] = 2.2;
HARD[RUBBLE] = 0.8;
HARD[BLOCK] = 1.2;
HARD[PILLAR] = 1.2;
HARD[CRENEL] = 1.2;
for (let d = 0; d < 4; d++) HARD[STAIRS + d] = 1.0;
for (let q = 0; q < 4; q++) HARD[PILLAR_BIG + q] = 2.0;

YIELD[STONE] = R_ROCK;
YIELD[RUBBLE] = R_ROCK;
YIELD[COAL] = R_COAL;
YIELD[IRON] = R_ORE;
YIELD[GOLD] = R_GOLD_ORE;
YIELD[BLOCK] = R_ROCK;
YIELD[PILLAR] = R_ROCK;
YIELD[CRENEL] = R_ROCK;
for (let d = 0; d < 4; d++) YIELD[STAIRS + d] = R_ROCK;
for (let q = 0; q < 4; q++) YIELD[PILLAR_BIG + q] = R_ROCK;
// What is built of stone is as hard to take down, and gives its stone back.
for (const id of BUILT) {
  HARD[id | FINE] = HARD[id];
  YIELD[id | FINE] = R_STONE;
}

export const BLOCK_NAME: Record<number, string> = {
  [AIR]: 'Open air',
  [LADDER]: 'Ladder',
  [HOIST]: 'Lift shaft',
  [TORCH]: 'Torch',
  [LANTERN]: 'Lantern',
  [CAVERN]: 'Rock',
  [FIRE]: 'Fire',
  [TORCH_OUT]: 'Torch (burnt out)',
  [LANTERN_OUT]: 'Lantern (burnt out)',
  [SOIL]: 'Soil',
  [GRASS]: 'Turf',
  [STONE]: 'Rock',
  [COAL]: 'Coal seam',
  [IRON]: 'Iron ore',
  [GOLD]: 'Gold',
  [CRYSTAL]: 'Deep crystal',
  [RUBBLE]: 'Rubble',
  [MAGMA]: 'Lava',
  [BLOCK]: 'Rock block',
  [CRENEL]: 'Battlement',
  [CRENEL | FINE]: 'Battlement of stone',
  [BLOCK | FINE]: 'Stone block',
  [PILLAR | FINE]: 'Pillar of stone',
  [STAIRS | FINE]: 'Stairs of stone',
  [(STAIRS + 1) | FINE]: 'Stairs of stone',
  [(STAIRS + 2) | FINE]: 'Stairs of stone',
  [(STAIRS + 3) | FINE]: 'Stairs of stone',
  [PILLAR_BIG | FINE]: 'Great pillar of stone',
  [(PILLAR_BIG + 1) | FINE]: 'Great pillar of stone',
  [(PILLAR_BIG + 2) | FINE]: 'Great pillar of stone',
  [(PILLAR_BIG + 3) | FINE]: 'Great pillar of stone',
  [PILLAR]: 'Pillar',
  [STAIRS]: 'Stairs',
  [STAIRS + 1]: 'Stairs',
  [STAIRS + 2]: 'Stairs',
  [STAIRS + 3]: 'Stairs',
  [PILLAR_BIG]: 'Great pillar',
  [PILLAR_BIG + 1]: 'Great pillar',
  [PILLAR_BIG + 2]: 'Great pillar',
  [PILLAR_BIG + 3]: 'Great pillar',
  [GATEWORK]: 'The gate',
  [RUNE]: 'Gate stone',
  [GATE_SHUT]: 'The gate',
  [TREE]: 'Tree',
  [BUSH]: 'Bush',
  [PATH]: 'Trodden earth',
  [SNOW]: 'Snow',
};

/** The way a flight of stairs climbs: a step of one in x or z. */
export const STAIR_DX = [1, -1, 0, 0] as const;
export const STAIR_DZ = [0, 0, 1, -1] as const;
