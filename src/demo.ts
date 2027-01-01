// Ready-made states of the game, for looking at and for testing: ?demo=hall and the like.
import { IN_X, IN_Z } from './sim/dens';
import { AIR, BLOCK, CRENEL, DUG, FINE, LADDER, LANTERN, PILLAR, PILLAR_BIG, R_ARMOUR, R_SHIELD, R_SPEAR, R_COAL, R_GOLD, R_GOLD_ORE, R_IRON, R_LADDER, R_LANTERN, R_MEAD, R_NUGGET, R_ORE, R_ROCK, R_STONE, R_TORCH, R_WOOD, STAIRS } from './sim/blocks';
import { GATE_X, GATE_Z, GROUND, HALLS, HOARD, TICK, cellKey, keyX, keyY, keyZ } from './sim/config';
import { COIN_STEPS } from './art/hoard';
import type { Game } from './sim/game';

function run(g: Game, seconds: number): void {
  for (let i = 0; i < seconds / TICK; i++) {
    g.tick(TICK);
    g.events.length = 0;
  }
}

/** Rock taken out by hand, as if the dwarfs had dug it. */
function open(g: Game, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void {
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) g.world.set(x, y, z, AIR | DUG);
}

/** A stockpile at a place, standing: so that what is given out has somewhere to lie. */
function yard(g: Game, x: number, z: number, dir: number): void {
  const fit = g.fitStruct('yard', x, GROUND, z, dir, 4);
  const why = g.planStruct('yard', fit.x, GROUND, fit.z, dir);
  if (why) return;
  for (const s of g.structs.values()) if (s.kind === 'yard' && !s.built) g.raise(s);
}

/**
 * A hall for the market, off the east side of the great hall, on one great pillar; stone to wall it
 * with, and the market planned in it with its way in towards the great hall.
 */
function market(g: Game, hz: number): void {
  const w = g.world;
  const x0 = GATE_X + 11, z0 = hz - 21;
  // A way through from the great hall, wide and high enough for the tall folk and their barrows.
  open(g, GATE_X + 9, GROUND, hz - 13, x0 - 1, GROUND + 3, hz - 10);
  open(g, x0, GROUND, z0, x0 + 19, GROUND + 4, z0 + 19);
  for (let y = GROUND; y <= GROUND + 4; y++) for (let q = 0; q < 4; q++) w.set(x0 + 9 + (q & 1), y, z0 + 9 + (q >> 1), PILLAR_BIG + q);
  g.stock(R_ROCK, 120);
  g.planStruct('market', x0, GROUND, z0 + 9, 1);
}

/**
 * A market that stands, built up to a level - and, with `part`, so much of the next brought for it - with full
 * stores beside it, and orders left with its manager.
 */
function marketHall(g: Game, back: number, level: number, part: number): void {
  const hz = back - 10;
  open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
  open(g, GATE_X - 8, GROUND, hz - 16, GATE_X + 8, GROUND + 4, hz);
  for (const px of [-5, 4]) for (const pz of [-4, -12]) {
    for (let y = GROUND; y <= GROUND + 4; y++) for (let q = 0; q < 4; q++) g.world.set(GATE_X + px + (q & 1), y, hz + pz + (q >> 1), PILLAR_BIG + q);
  }
  for (const [x, z] of [[-8, -3], [-8, -13], [8, -3], [-3, -16], [3, -16]]) g.planBuild('lantern', { x0: GATE_X + x, y0: GROUND + 2, z0: hz + z, x1: GATE_X + x, y1: GROUND + 2, z1: hz + z });
  for (const [k, p] of [...g.builds]) {
    g.restorePlan(k, p.piece, p.id);
    g.world.set(keyX(k), keyY(k), keyZ(k), LANTERN | DUG);
    g.restoreLight(k, { kind: LANTERN, fuel: 4, burn: 900, lit: true });
    g.builds.delete(k);
    g.sites.set(keyX(k), keyY(k), keyZ(k), false);
  }
  yard(g, GATE_X - 6, hz - 2, 3);
  yard(g, GATE_X - 1, hz - 7, 3);
  yard(g, GATE_X - 1, hz - 13, 3);
  yard(g, GATE_X + 6, hz - 2, 3);
  for (const [k, n] of [[R_STONE, 240], [R_COAL, 90], [R_IRON, 60], [R_WOOD, 40]]) g.stock(k, n);
  g.unlocked = true;
  for (let i = g.dwarfs.length; i < 12; i++) {
    const at = g.nav.nearestStand(GATE_X - 3 + (i % 7), GROUND, hz - 9 + Math.floor(i / 7), 4);
    if (at) g.addDwarf(at[0], at[1], at[2]);
  }
  market(g, hz);
  for (const k of [...g.builds.keys()]) {
    g.world.set(keyX(k), keyY(k), keyZ(k), BLOCK);
    g.sites.set(keyX(k), keyY(k), keyZ(k), false);
    g.builds.delete(k);
  }
  run(g, 1.5);
  if (level > 1) g.raiseHall(level);
  if (part > 0) {
    g.planHall(level + 1);
    for (const [k, n] of HALLS[level + 1].cost) if (g.hallPlan) g.hallPlan.got[k] = Math.floor(n * part);
  }
  if (level > 1) {
    g.orderMore(0, 12);
    g.orderMore(1, 4);
    g.orderAlways(3, true);
  }
}

/** Where the camera stands in the `cover` scene, and what it looks at. */
export const COVER = { at: [GATE_X, GROUND + 1.9, GATE_Z - 16.2], to: [GATE_X, GROUND + 4.9, GATE_Z - 38] };

/**
 * The treasury as it might be one day, for the picture of the game: a hall forty cells by fifty and eighteen high, all of
 * burnt stone, with a colonnade down either side under galleries, arches from pillar to pillar, fire bowls on their
 * plinths - and in the midst of it the chest, on a million coins.
 */
function grandHall(g: Game, back: number): void {
  const w = g.world, S = FINE | BLOCK, B = BLOCK;
  open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
  const cx = GATE_X, z1 = back - 10, z0 = z1 - 50, top = GROUND + 17, half = 21;
  const put = (x: number, y: number, z: number, id: number): void => w.set(x, y, z, id);
  // Both sides of it alike: `x` is counted from the middle, which lies between two cells.
  const both = (x: number, y: number, z: number, id: number, other = id): void => {
    put(cx + x, y, z, id);
    put(cx - 1 - x, y, z, other);
  };
  open(g, cx - 1 - half, GROUND, z0, cx + half, top, z1);
  // The floor: dark flags with pale stone inlaid between them, and a broad pale way up the middle; the walls dark and rough from
  // floor to roof, with courses of pale stone in them and a pale pilaster behind every pillar.
  for (let z = z0; z <= z1; z++) for (let x = 0; x <= half; x++) {
    const inlaid = x === 7 || x === 12 || x === 15 || (x < 12 && (z1 - z) % 9 === 0) || (x < 7 && Math.abs(Math.abs(x + 0.5) - ((z1 - z) % 9)) < 0.8);
    both(x, GROUND - 1, z, inlaid ? S : B);
    both(x, top + 1, z, B);
  }
  for (let y = GROUND; y <= top; y++) {
    const band = y === GROUND || y === GROUND + 7 || y === top;
    for (let z = z0; z <= z1; z++) both(half + 1, y, z, band || (z1 - z) % 9 === 4 || (z1 - z) % 9 === 5 ? S : B);
    for (let x = 0; x <= half; x++) {
      both(x, y, z0 - 1, band || x === 7 || x === 12 ? S : B);
      if (!(x <= 1 && y <= GROUND + 2)) both(x, y, z1 + 1, band ? S : B);
    }
  }
  const rows = [z1 - 5, z1 - 14, z1 - 23, z1 - 32, z1 - 41];
  for (let z = z0; z <= z1; z++) {
    // The galleries over the aisles, with a battlement along the edge, and a ledge under the edge of each.
    for (let x = 16; x <= half; x++) both(x, GROUND + 8, z, B);
    both(15, GROUND + 8, z, S);
    both(15, GROUND + 9, z, FINE | CRENEL);
  }
  for (const z of rows) {
    for (let y = GROUND; y <= top; y++) for (let q = 0; q < 4; q++) {
      const px = 13 + (q & 1);
      put(cx + px, y, z + (q >> 1), FINE | (PILLAR_BIG + q));
      put(cx - 1 - 14 + (q & 1), y, z + (q >> 1), FINE | (PILLAR_BIG + q));
    }
    // An arch over the nave from each pillar to the one across from it, and a rib on the roof between.
    for (const dz of [0, 1]) {
      for (let x = 0; x <= 12; x++) {
        const down = x >= 12 ? 6 : x >= 11 ? 4 : x >= 10 ? 3 : x >= 8 ? 2 : 1;
        for (let y = top - down + 1; y <= top; y++) both(x, y, z + dz, y <= top - down + 2 ? S : B);
      }
    }
  }
  for (let i = 0; i + 1 < rows.length; i++) {
    // And from each to the next along the nave, over the gallery.
    const a = rows[i], b = rows[i + 1] + 1;
    for (let z = b + 1; z < a; z++) {
      const from = Math.min(z - b, a - z), down = from <= 1 ? 5 : from === 2 ? 3 : 2;
      for (let y = top - down + 1; y <= top; y++) for (const x of [13, 14]) both(x, y, z, y === top - down + 1 ? S : B);
    }
  }
  // At the far end a flight of steps the whole width of the nave, up to a great niche in the wall.
  for (let i = 0; i < 4; i++) for (let x = 0; x <= 11; x++) {
    for (let y = GROUND; y < GROUND + i; y++) both(x, y, z0 + 5 - i, S);
    both(x, GROUND + i, z0 + 5 - i, FINE | (STAIRS + 3));
  }
  for (let z = z0; z <= z0 + 1; z++) for (let x = 0; x <= 11; x++) for (let y = GROUND; y <= GROUND + 3; y++) both(x, y, z, S);
  for (let x = 0; x <= 5; x++) {
    const high = x <= 2 ? 11 : x <= 3 ? 10 : x <= 4 ? 9 : 7;
    for (let y = GROUND + 4; y <= GROUND + 4 + high; y++) for (let d = 1; d <= 3; d++) {
      both(x, y, z0 - d, AIR | DUG);
      both(x, y, z0 - 4, x <= 1 || y % 4 === 0 ? S : B);
    }
  }
  g.unlocked = true;
  g.reach = 70;
  // Fire bowls: on plinths between the pillars, before the steps, and one in the niche.
  const bowl = (x: number, y: number, z: number): void => {
    for (let dx = 0; dx <= 1; dx++) for (let dz = 0; dz <= 1; dz++) for (let yy = GROUND; yy < y; yy++) put(x + dx, yy, z + dz, yy === y - 1 ? S : B);
    if (g.planStruct('brazier', x, y, z + 1, 2)) return;
    for (const s of g.structs.values()) if (!s.built && s.kind === 'brazier') g.raise(s);
  };
  for (const z of [z1 - 9, z1 - 18, z1 - 27, z1 - 36]) for (const x of [13, -15]) bowl(cx + x, GROUND + 1, z);
  for (const x of [8, -10]) bowl(cx + x, GROUND + 4, z0);
  for (const x of [9, -11]) bowl(cx + x, GROUND + 1, z1 - 15);
  bowl(cx - 1, GROUND + 4, z0 - 2);
  const hang = (x: number, y: number, z: number): void => {
    w.set(x, y, z, LANTERN | DUG);
    g.lights.set(cellKey(x, y, z), { kind: LANTERN, fuel: 1e6, burn: 1e6, lit: true });
  };
  for (const z of [z1 - 14, z1 - 32]) for (const x of [half, -1 - half]) hang(cx + x, GROUND + 3, z);
  // The gold: a million coins, and the chest on them.
  const gz = z1 - 25;
  g.restoreHoard(cx - 1, GROUND, gz, [[cellKey(cx - 1, GROUND, gz), 500000], [cellKey(cx, GROUND, gz), 500000]]);
  // The king before it in his armour, and his guard about him with their backs to the gold.
  g.dwarfs.length = 0;
  for (const [x, z] of [[-5, -11], [4, -11], [-7, -12], [6, -12]]) {
    const d = g.addDwarf(cx + x, GROUND, z1 + z);
    d.armed = true;
    d.called = true;
  }
  g.kingArmed = true;
  g.king.x = cx;
  g.king.y = GROUND;
  g.king.z = z1 - 9.2;
  g.king.face = 0;
}

/**
 * `gate`: which gate stands, 0 to 3. Left out, the scenes of a mountain that has been lived in a while
 * have the great gate, and the others are as a new game is: a hole in the rock.
 */
export function demo(g: Game, name: string, seconds: number, gate = -1): void {
  if (name === 'block' || name === 'wall') {
    // The armoury, a little later: every dwarf has its arms, and the king has led them out before his
    // door, where they stand in their block - in `wall` with their shields up.
    demo(g, 'armoury', 0, gate);
    for (let i = 0; i < 30 * 600 && g.armedCount < g.dwarfs.length; i++) run(g, TICK);
    g.kingIn = false;
    g.kingGo(GATE_X, GROUND, GATE_Z + 8, 0);
    for (let i = 0; i < 300; i++) {
      run(g, 1);
      if (g.formed && !g.kingWalking && g.bandOf().every((d) => d.free && d.rank > 0)) break;
    }
    run(g, 2);
    if (name === 'wall') g.setWall(true);
    run(g, seconds);
    return;
  }
  if (name === 'den') {
    // The king and his band at arms before the nearest troll cave, which they have just come upon.
    demo(g, 'block', 0, gate);
    const s = g.dens[0]?.site;
    if (!s) return;
    const x = s.x - IN_X[s.dir] * (s.cut + 5), z = s.z - IN_Z[s.dir] * (s.cut + 5);
    g.kingGo(x, g.world.gen.heightAt(x, z), z, Math.atan2(IN_X[s.dir], IN_Z[s.dir]));
    for (let i = 0; i < 200 && g.kingWalking; i++) run(g, 1);
    run(g, 4 + seconds);
    return;
  }
  const w = g.world;
  const back = GATE_Z - 3;
  if (gate < 0 && (name === 'hall' || name === 'town' || name === 'watch' || name === 'lift')) gate = 3;
  if (gate > 0) g.raiseGate(gate);
  const halls: Record<string, readonly [number, number]> = { market: [1, 0], timberplan: [1, 0.55], timberhall: [2, 0], stoneplan: [2, 0.55], stonehall: [3, 0] };
  if (halls[name]) {
    if (gate < 0) g.raiseGate(3);
    marketHall(g, back, halls[name][0], halls[name][1]);
  } else if (name === 'tunnel') {
    g.markDig({ x0: GATE_X - 1, y0: GROUND, z0: back, x1: GATE_X + 1, y1: GROUND + 2, z1: back - 13 });
  } else if (name === 'heaps') {
    // A short way in, and what was dug out of it lying where it was set down: no stockpile yet.
    g.markDig({ x0: GATE_X - 1, y0: GROUND, z0: back, x1: GATE_X + 1, y1: GROUND + 2, z1: back - 13 });
  } else if (name === 'fell') {
    // The trees nearest the gate are marked to come down.
    g.markFell({ x0: GATE_X - 30, y0: GROUND, z0: GATE_Z + 2, x1: GATE_X + 30, y1: GROUND + 9, z1: GATE_Z + 40 });
  } else if (name === 'mouth') {
    // A second way out of the mountain, west of the gate: for walking out of somewhere that is not the gate.
    open(g, GATE_X - 1, GROUND, back - 6, GATE_X + 1, GROUND + 2, back);
    open(g, GATE_X - 44, GROUND, back - 6, GATE_X - 2, GROUND + 2, back - 5);
    // South from the end of it, until it breaks out of the mountain's foot.
    for (let z = back - 4; z < GATE_Z + 60; z++) {
      let out = true;
      for (let y = GROUND; y <= GROUND + 2; y++) {
        for (let x = GATE_X - 44; x <= GATE_X - 43; x++) {
          if (w.gen.outdoors(x, y, z)) continue;
          w.set(x, y, z, AIR | DUG);
          if (y < GROUND + 2) out = false;
        }
      }
      if (out) break;
    }
    g.unlocked = true;
    g.reach = 12;
  } else if (name === 'stores') {
    // A room with a stockpile in it and something of everything in that, for looking at.
    open(g, GATE_X - 1, GROUND, back - 6, GATE_X + 1, GROUND + 2, back);
    open(g, GATE_X - 4, GROUND, back - 14, GATE_X + 4, GROUND + 3, back - 7);
    yard(g, GATE_X, back - 12, 3);
    g.unlocked = true;
    g.reach = 14;
    g.stock(R_ROCK, 80);
    g.stock(R_STONE, 60);
    g.stock(R_COAL, 40);
    g.stock(R_ORE, 55);
    g.stock(R_IRON, 30);
    g.stock(R_GOLD, 45);
    g.stock(R_WOOD, 40);
    g.stock(R_LANTERN, 14);
    g.stock(R_TORCH, 20);
    g.stock(R_LADDER, 9);
  } else if (name === 'stone') {
    // Every piece side by side in daylight, of rock and - behind them - of stone: for seeing that each kind
    // is of one colour, and that the two are told apart.
    for (const [fine, z] of [[0, GATE_Z + 5], [FINE, GATE_Z + 2]]) {
      const x = GATE_X - 4;
      for (let y = GROUND; y <= GROUND + 2; y++) {
        w.set(x, y, z, BLOCK | fine);
        w.set(x + 1, y, z, BLOCK | fine);
        w.set(x + 4, y, z, PILLAR | fine);
        for (let q = 0; q < 4; q++) w.set(x + 6 + (q & 1), y, z - 1 + (q >> 1), (PILLAR_BIG + q) | fine);
      }
      w.set(x + 2, GROUND + 1, z, STAIRS | fine);
      w.set(x + 2, GROUND, z, BLOCK | fine);
      w.set(x + 3, GROUND, z, STAIRS | fine);
      w.set(x + 2, GROUND, z + 1, (STAIRS + 2) | fine);
      w.set(x + 1, GROUND, z + 1, BLOCK | fine);
    }
    g.layDown(GATE_X + 5, GROUND, GATE_Z + 5, R_ROCK, 30);
    g.layDown(GATE_X + 5, GROUND, GATE_Z + 2, R_STONE, 30);
  } else if (name === 'throng') {
    // Thirty dwarfs in a hall, and all the work down one ladder: a shaft to a gallery, and a floor to dig out there.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 5, GROUND, hz - 11, GATE_X + 5, GROUND + 3, hz);
    g.unlocked = true;
    g.reach = 24;
    yard(g, GATE_X - 4, hz - 2, 3);
    g.stock(R_LADDER, 24);
    while (g.dwarfs.length < 30) {
      const i = g.dwarfs.length;
      g.addDwarf(GATE_X - 4 + (i % 9), GROUND, hz - 5 - ((i / 9) | 0));
    }
    g.resetClaims();
    const sx = GATE_X, sz = hz - 12, deep = GROUND - 10;
    open(g, sx, deep, sz, sx, GROUND + 1, sz);
    for (let y = deep; y < GROUND; y++) w.set(sx, y, sz, LADDER | DUG);
    open(g, GATE_X - 4, deep, sz - 3, GATE_X + 4, deep + 2, sz - 1);
    g.markDig({ x0: GATE_X - 4, y0: deep, z0: sz - 12, x1: GATE_X + 4, y1: deep + 2, z1: sz - 4 });
  } else if (name === 'gold' || name === 'works') {
    // The works of fire and gold in one high hall: the three furnaces and the mint, and stores for all of
    // them. In `gold` they are planned, for the dwarfs to build; in `works` they stand from the start.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10, top = GROUND + 8;
    open(g, GATE_X - 8, GROUND, hz - 16, GATE_X + 8, top, hz);
    for (const px of [-4, 4]) for (let y = GROUND; y <= top; y++) w.set(GATE_X + px, y, hz - 4, PILLAR);
    for (const px of [-5, 4]) {
      for (let y = GROUND; y <= top; y++) for (let q = 0; q < 4; q++) w.set(GATE_X + px + (q & 1), y, hz - 12 + (q >> 1), PILLAR_BIG + q);
    }
    g.unlocked = true;
    g.reach = 26;
    yard(g, GATE_X - 6, hz - 3, 3);
    g.stock(R_COAL, 50);
    g.stock(R_ROCK, 110);
    g.stock(R_ORE, 14);
    g.stock(R_GOLD_ORE, 16);
    g.stock(R_NUGGET, 2);
    g.stock(R_IRON, 20);
    g.stock(R_WOOD, 8);
    g.stock(R_TORCH, 6);
    g.stock(R_LANTERN, 8);
    for (const [lx, lz] of [[-8, -3], [8, -3], [-8, -13], [8, -13], [-3, -16], [3, -16]]) {
      g.planBuild('lantern', { x0: GATE_X + lx, y0: GROUND + 2, z0: hz + lz, x1: GATE_X + lx, y1: GROUND + 2, z1: hz + lz });
    }
    // The gold furnace against the back wall; the mint along the west wall; the stone and iron furnaces against the east.
    // (Each is planned by a cell of its front row: the rest of it runs back from there.)
    g.planStruct('goldforge', GATE_X - 1, GROUND, hz - 13, 2);
    g.planStruct('mint', GATE_X - 7, GROUND, hz - 9, 0);
    g.planStruct('kiln', GATE_X + 7, GROUND, hz - 6, 1);
    g.planStruct('furnace', GATE_X + 7, GROUND, hz - 10, 1);
    // The large stone furnace, in `works`, stands against the front wall, beside the way in.
    if (name === 'works') g.planStruct('bigkiln', GATE_X + 5, GROUND, hz - 1, 3);
    if (name === 'works') for (const s of g.structs.values()) if (!s.built) g.raise(s);
  } else if (name === 'arms' || name === 'armoury') {
    // An armoury: a hall with the armourer's bench and the king's rack against its west wall, and three
    // weapon racks along the back. In `arms` they are planned, with iron and wood in the stores and a set
    // of arms asked for three times over; in `armoury` they stand, the racks are hung with arms, there are
    // twelve dwarfs, and they go armed.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 7, GROUND, hz - 12, GATE_X + 7, GROUND + 3, hz);
    for (const px of [-4, 4]) for (let y = GROUND; y <= GROUND + 3; y++) w.set(GATE_X + px, y, hz - 5, PILLAR);
    g.unlocked = true;
    g.reach = 22;
    yard(g, GATE_X + 4, hz - 2, 3);
    g.stock(R_ROCK, 60);
    g.stock(R_IRON, 60);
    g.stock(R_WOOD, 16);
    g.stock(R_COAL, 20);
    g.stock(R_LANTERN, 8);
    for (const [lx, lz] of [[-7, -3], [7, -6], [-3, -12], [3, -12], [-7, -10], [7, -10]]) {
      g.planBuild('lantern', { x0: GATE_X + lx, y0: GROUND + 2, z0: hz + lz, x1: GATE_X + lx, y1: GROUND + 2, z1: hz + lz });
    }
    for (const rx of [-5, 0, 5]) g.planStruct('rack', GATE_X + rx, GROUND, hz - 12, 2);
    g.planStruct('smithy', GATE_X - 7, GROUND, hz - 6, 0);
    g.planStruct('kingrack', GATE_X - 7, GROUND, hz - 2, 0);
    if (name === 'arms') {
      g.order(R_ARMOUR, 3);
      g.order(R_SHIELD, 3);
      g.order(R_SPEAR, 3);
    } else {
      for (const s of g.structs.values()) if (!s.built) g.raise(s);
      const racks = [...g.structs.values()].filter((s) => s.kind === 'rack');
      g.hang(g.kingRack!, [1, 1, 1]);
      g.hang(racks[0], [4, 4, 4]);
      g.hang(racks[1], [4, 4, 4]);
      g.hang(racks[2], [2, 3, 1]);
      g.stock(R_ARMOUR, 3);
      g.stock(R_SHIELD, 5);
      g.stock(R_SPEAR, 6);
      while (g.dwarfs.length < 12) {
        const i = g.dwarfs.length;
        g.addDwarf(GATE_X - 3 + (i % 6), GROUND, hz - 3 - ((i / 6) | 0));
      }
      // Work for them to be seen at, armed: a chamber to cut, off the east side.
      g.markDig({ x0: GATE_X + 8, y0: GROUND, z0: hz - 9, x1: GATE_X + 12, y1: GROUND + 2, z1: hz - 7 });
      g.setMuster(true);
    }
  } else if (name === 'coins' || name === 'hoard' || name === 'greathoard' || name === 'pile') {
    // A vault off the way in. In `coins`, every look a place of coins has lies on its floor in rows, from
    // one coin to five hundred; in `hoard` a hoard has spread over the middle of it; in `greathoard` it
    // is a great one, of more than a hundred thousand.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 11, GROUND, hz - 22, GATE_X + 11, GROUND + 5, hz);
    for (const [px, pz] of [[-6, -5], [6, -5], [-6, -17], [6, -17]]) for (let y = GROUND; y <= GROUND + 5; y++) for (let q = 0; q < 4; q++) w.set(GATE_X + px + (q & 1), y, hz + pz + (q >> 1), PILLAR_BIG + q);
    g.unlocked = true;
    g.reach = 34;
    g.layDown(GATE_X + 9, GROUND, hz - 1, R_LANTERN, 12);
    g.layDown(GATE_X + 9, GROUND, hz - 1, R_COAL, 30);
    for (const [lx, lz] of [[-11, -4], [11, -4], [-11, -11], [11, -11], [-11, -18], [11, -18], [-4, -22], [4, -22], [-5, -5], [6, -5], [-5, -17], [6, -17]]) {
      g.planBuild('lantern', { x0: GATE_X + lx, y0: GROUND + 2, z0: hz + lz, x1: GATE_X + lx, y1: GROUND + 2, z1: hz + lz });
    }
    if (name === 'coins') {
      // (The rows keep clear of the pillars, so that each count lies where its turn puts it.)
      COIN_STEPS.forEach((n, i) => g.layDown(GATE_X - 7 + (i % 8) * 2, GROUND, hz - 7 - Math.floor(i / 8) * 3, R_GOLD, n));
    } else {
      // Filled as the dwarfs fill it: the place it was begun on, and then the floor round that, nearest first.
      const cx = GATE_X, cz = hz - 11;
      const total = name === 'greathoard' ? 132000 : name === 'pile' ? 6200 : 26300;
      const floor: [number, number, number][] = [];
      for (let z = hz - 21; z <= hz - 1; z++) for (let x = GATE_X - 10; x <= GATE_X + 10; x++) if (g.nav.stands(x, GROUND, z)) floor.push([x, z, (x - cx) * (x - cx) + (z - cz) * (z - cz) * 1.3]);
      floor.sort((a, b) => a[2] - b[2]);
      const cells: number[][] = [];
      let left = total;
      for (const [x, z] of floor) {
        if (left <= 0) break;
        const n = Math.min(HOARD.cell, left);
        cells.push([cellKey(x, GROUND, z), n]);
        left -= n;
      }
      g.restoreHoard(cx, GROUND, cz, cells);
    }
  } else if (name === 'cover') {
    grandHall(g, back);
  } else if (name === 'doors' || name === 'vault') {
    // A hall, and behind it a vault with a hoard in it: an inner gate in the way between the two, and a
    // door to a strongroom off the hall's west side. In `doors` they are planned, with the wood and iron
    // for them lying by; in `vault` they hang - the inner gate shut, the door open.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 7, GROUND, hz - 10, GATE_X + 7, GROUND + 3, hz);
    open(g, GATE_X - 1, GROUND, hz - 13, GATE_X, GROUND + 2, hz - 11);
    open(g, GATE_X - 6, GROUND, hz - 24, GATE_X + 6, GROUND + 4, hz - 14);
    open(g, GATE_X - 10, GROUND, hz - 9, GATE_X - 8, GROUND + 1, hz - 9);
    open(g, GATE_X - 14, GROUND, hz - 11, GATE_X - 11, GROUND + 2, hz - 7);
    // Pillars under both roofs: two in the hall, and four about the hoard.
    for (const px of [-4, 4]) {
      for (let y = GROUND; y <= GROUND + 3; y++) w.set(GATE_X + px, y, hz - 5, PILLAR);
      for (const pz of [-22, -16]) for (let y = GROUND; y <= GROUND + 4; y++) w.set(GATE_X + px, y, hz + pz, PILLAR);
    }
    g.unlocked = true;
    g.reach = 36;
    yard(g, GATE_X + 4, hz - 3, 3);
    g.stock(R_WOOD, 30);
    g.stock(R_IRON, 12);
    g.stock(R_COAL, 30);
    g.stock(R_LANTERN, 12);
    for (const [lx, lz] of [[-7, -3], [7, -8], [-3, -10], [2, -10], [-6, -16], [6, -16], [-6, -22], [6, -22], [0, -24], [-13, -7], [-7, -7]]) {
      g.planBuild('lantern', { x0: GATE_X + lx, y0: GROUND + 2, z0: hz + lz, x1: GATE_X + lx, y1: GROUND + 2, z1: hz + lz });
    }
    // Gold in the vault: a hoard begun in the middle of it, and spread a little way; and loose coin in the strongroom.
    const cells: number[][] = [];
    for (let k = 0, left = 9200; left > 0 && k < 40; k++) {
      const ring = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [2, 1], [-2, 1], [2, -1], [-2, -1], [1, 2], [-1, 2], [1, -2]][k];
      if (!ring) break;
      const n = Math.min(HOARD.cell, left);
      cells.push([cellKey(GATE_X + ring[0], GROUND, hz - 19 + ring[1]), n]);
      left -= n;
    }
    g.restoreHoard(GATE_X, GROUND, hz - 19, cells);
    g.layDown(GATE_X - 13, GROUND, hz - 10, R_GOLD, 300);
    g.layDown(GATE_X - 13, GROUND, hz - 8, R_GOLD, 80);
    g.planStruct('ingate', GATE_X - 1, GROUND, hz - 12, 2);
    g.planStruct('door', GATE_X - 9, GROUND, hz - 9, 0);
    if (name === 'vault') {
      for (const s of g.structs.values()) if (!s.built) g.raise(s);
      for (const s of g.structs.values()) if (s.kind === 'door') g.toggleDoor(s, false);
    }
  } else if (name === 'watch' || name === 'lift') {
    // A hold that keeps watch. A hall behind the gate, with two guard stands by its way in, and two crossbow
    // stands along its east wall, near the steps; a balcony cut in
    // the face of the cliff over the gate, battlements along its edge - half of rock, half of dressed stone -
    // and a flight of steps up to it from within. At the back of the hall two ways to a strongroom with coin
    // in it: a wooden gate in the one, a metal gate in the other. And a mead barrel, with kegs in the stores.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 7, GROUND, hz - 10, GATE_X + 7, GROUND + 3, hz);
    for (const px of [-4, 4]) for (let y = GROUND; y <= GROUND + 3; y++) w.set(GATE_X + px, y, hz - 5, PILLAR);
    // The balcony: two cells deep, seven wide, over the lintel; and the steps to it, east of the way in.
    open(g, GATE_X - 3, GROUND + 5, GATE_Z - 2, GATE_X + 3, GROUND + 6, GATE_Z - 1);
    open(g, GATE_X + 2, GROUND, back - 1, GATE_X + 9, GROUND + 2, back - 1);
    open(g, GATE_X + 9, GROUND, back, GATE_X + 9, GROUND + 2, back);
    for (let i = 0; i < 5; i++) {
      open(g, GATE_X + 8 - i, GROUND + i, back, GATE_X + 8 - i, GROUND + i + 3, back);
      w.set(GATE_X + 8 - i, GROUND + i, back, STAIRS + 1);
    }
    open(g, GATE_X + 3, GROUND + 5, back, GATE_X + 3, GROUND + 7, back);
    for (let x = GATE_X - 3; x <= GATE_X + 3; x++) w.set(x, GROUND + 5, GATE_Z - 1, CRENEL | (x > GATE_X ? FINE : 0));
    // The strongroom, and the two ways to it.
    open(g, GATE_X - 4, GROUND, hz - 13, GATE_X - 3, GROUND + 2, hz - 11);
    open(g, GATE_X + 3, GROUND, hz - 13, GATE_X + 4, GROUND + 2, hz - 11);
    open(g, GATE_X - 6, GROUND, hz - 20, GATE_X + 6, GROUND + 3, hz - 14);
    for (const px of [-3, 3]) for (let y = GROUND; y <= GROUND + 3; y++) w.set(GATE_X + px, y, hz - 17, PILLAR);
    g.unlocked = true;
    g.reach = 36;
    yard(g, GATE_X + 4, hz - 3, 3);
    g.stock(R_WOOD, 30);
    g.stock(R_IRON, 30);
    g.stock(R_COAL, 40);
    g.stock(R_STONE, 80);
    g.stock(R_MEAD, 4);
    g.stock(R_LANTERN, 12);
    for (const [lx, lz] of [[-7, -3], [7, -8], [-3, -10], [2, -10], [-6, -16], [6, -16], [0, -20]]) {
      g.planBuild('lantern', { x0: GATE_X + lx, y0: GROUND + 2, z0: hz + lz, x1: GATE_X + lx, y1: GROUND + 2, z1: hz + lz });
    }
    g.layDown(GATE_X, GROUND, hz - 17, R_GOLD, 300);
    g.layDown(GATE_X - 1, GROUND, hz - 18, R_GOLD, 120);
    while (g.dwarfs.length < 8) {
      const i = g.dwarfs.length;
      g.addDwarf(GATE_X - 3 + (i % 4) * 2, GROUND, hz - 2 - ((i / 4) | 0) * 2);
    }
    g.resetClaims();
    g.planStruct('ingate', GATE_X - 4, GROUND, hz - 12, 2);
    g.planStruct('irongate', GATE_X + 3, GROUND, hz - 12, 2);
    g.planStruct('guard', GATE_X - 3, GROUND, hz - 1, 2);
    g.planStruct('guard', GATE_X + 2, GROUND, hz - 1, 2);
    g.planStruct('xbow', GATE_X + 7, GROUND, hz - 7, 1);
    g.planStruct('xbow', GATE_X + 7, GROUND, hz - 9, 1);
    g.planStruct('meet', GATE_X - 5, GROUND, hz - 7, 1);
    if (name === 'lift') {
      // A shaft in the floor of the hall, twelve deep, with a room at its foot and rock marked to be dug
      // along the far wall of that: and a lift over the shaft, which is the only way down.
      const sx = GATE_X - 7, sz = hz - 6, foot = GROUND - 12;
      open(g, sx, foot, sz, sx + 1, GROUND - 1, sz + 1);
      open(g, sx - 6, foot, sz - 2, sx - 1, foot + 2, sz + 3);
      g.planStruct('hoist', sx, GROUND, sz, 3);
      g.planBuild('lantern', { x0: sx - 3, y0: foot + 2, z0: sz - 2, x1: sx - 3, y1: foot + 2, z1: sz - 2 });
      g.markDig({ x0: sx - 12, y0: foot, z0: sz - 2, x1: sx - 7, y1: foot + 1, z1: sz + 3 });
    }
    for (const s of g.structs.values()) if (!s.built) g.raise(s);
    g.keepGate(name === 'watch');
  } else if (name === 'bowl') {
    // A hall on four pillars with no other light in it: a fire bowl burning in the middle of its floor, one
    // that is out beside the stores, and a torch and a lantern on the far wall to measure it by.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 7, GROUND, hz - 12, GATE_X + 7, GROUND + 3, hz);
    for (const px of [-4, 4]) for (const pz of [-3, -9]) for (let y = GROUND; y <= GROUND + 3; y++) w.set(GATE_X + px, y, hz + pz, PILLAR);
    g.unlocked = true;
    g.reach = 24;
    yard(g, GATE_X + 4, hz - 7, 3);
    g.stock(R_COAL, 30);
    g.stock(R_IRON, 12);
    g.stock(R_TORCH, 2);
    g.stock(R_LANTERN, 2);
    g.planBuild('torch', { x0: GATE_X - 7, y0: GROUND + 1, z0: hz - 11, x1: GATE_X - 7, y1: GROUND + 1, z1: hz - 11 });
    g.planBuild('lantern', { x0: GATE_X + 7, y0: GROUND + 2, z0: hz - 11, x1: GATE_X + 7, y1: GROUND + 2, z1: hz - 11 });
    g.planStruct('brazier', GATE_X - 1, GROUND, hz - 7, 2);
    for (const s of g.structs.values()) if (!s.built && s.kind === 'brazier') g.raise(s);
    // (The second is built, and has burnt out: there it stands, black.)
    g.planStruct('brazier', GATE_X - 6, GROUND, hz - 2, 2);
    for (const s of g.structs.values()) {
      if (s.built || s.kind !== 'brazier') continue;
      g.raise(s);
      g.douse(s);
    }
  } else if (name === 'meet' || name === 'meetplan') {
    // A hall on four pillars, lit, and a dozen dwarfs with nothing to do: a gathering place is planned in
    // it, with the wood for it lying by. In `meet` it stands already.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 7, GROUND, hz - 12, GATE_X + 7, GROUND + 3, hz);
    for (const px of [-4, 4]) for (const pz of [-3, -9]) for (let y = GROUND; y <= GROUND + 3; y++) w.set(GATE_X + px, y, hz + pz, PILLAR);
    g.unlocked = true;
    g.reach = 24;
    // (The stores stand against the east wall, out of the way of the cask.)
    yard(g, GATE_X + 4, hz - 7, 3);
    g.stock(R_WOOD, 10);
    g.stock(R_COAL, 30);
    g.stock(R_LANTERN, 8);
    for (const [lx, lz] of [[-7, -3], [7, -3], [-7, -9], [7, -9], [-2, -12], [2, -12], [0, 0]]) {
      g.planBuild('lantern', { x0: GATE_X + lx, y0: GROUND + 2, z0: hz + lz, x1: GATE_X + lx, y1: GROUND + 2, z1: hz + lz });
    }
    while (g.dwarfs.length < 12) {
      const i = g.dwarfs.length;
      g.addDwarf(GATE_X - 5 + (i % 6) * 2, GROUND, hz - 1 - ((i / 6) | 0) * 2);
    }
    g.resetClaims();
    g.planStruct('meet', GATE_X, GROUND, hz - 6, 2);
    if (name === 'meet') for (const s of g.structs.values()) if (!s.built && s.kind === 'meet') g.raise(s);
  } else if (name === 'ladders') {
    // A hall on four pillars, lit, with ladders in its stores and eight dwarfs: a pit is marked in its
    // floor, three by three and eight deep, and a loft over its far end, three by three and six up from the roof.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 7, GROUND, hz - 12, GATE_X + 7, GROUND + 3, hz);
    for (const px of [-4, 4]) for (const pz of [-3, -9]) for (let y = GROUND; y <= GROUND + 3; y++) w.set(GATE_X + px, y, hz + pz, PILLAR);
    g.unlocked = true;
    g.reach = 24;
    yard(g, GATE_X + 4, hz - 7, 3);
    g.stock(R_LADDER, 14);
    g.stock(R_COAL, 30);
    g.stock(R_LANTERN, 8);
    for (const [lx, lz] of [[-7, -3], [7, -3], [-7, -9], [7, -9], [-4, -12], [4, -12], [0, 0]]) {
      g.planBuild('lantern', { x0: GATE_X + lx, y0: GROUND + 2, z0: hz + lz, x1: GATE_X + lx, y1: GROUND + 2, z1: hz + lz });
    }
    while (g.dwarfs.length < 8) {
      const i = g.dwarfs.length;
      g.addDwarf(GATE_X - 3 + (i % 4) * 2, GROUND, hz - 1 - ((i / 4) | 0) * 2);
    }
    g.resetClaims();
    g.markDig({ x0: GATE_X - 7, y0: GROUND - 8, z0: hz - 7, x1: GATE_X - 5, y1: GROUND - 1, z1: hz - 5 });
    g.markDig({ x0: GATE_X - 1, y0: GROUND + 4, z0: hz - 11, x1: GATE_X + 1, y1: GROUND + 9, z1: hz - 9 });
  } else if (name === 'hall' || name === 'town') {
    // A way in, a hall on pillars, lights, stores, a bench and a furnace: cut by hand, then lived in a while.
    open(g, GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(g, GATE_X - 8, GROUND, hz - 16, GATE_X + 8, GROUND + 4, hz);
    // Two plain pillars near the way in, and two great ones further back.
    for (const px of [-4, 4]) for (let y = GROUND; y <= GROUND + 4; y++) w.set(GATE_X + px, y, hz - 4, PILLAR);
    for (const px of [-5, 4]) {
      for (let y = GROUND; y <= GROUND + 4; y++) for (let q = 0; q < 4; q++) w.set(GATE_X + px + (q & 1), y, hz - 12 + (q >> 1), PILLAR_BIG + q);
    }
    g.unlocked = true;
    g.reach = 26;
    // The stockpile stands from the start, so that there is somewhere for the stores to be.
    yard(g, GATE_X - 6, hz - 3, 3);
    g.stock(R_ORE, 14);
    g.stock(R_COAL, 20);
    g.stock(R_IRON, 8);
    g.stock(R_WOOD, 8);
    g.stock(R_ROCK, 30);
    g.stock(R_STONE, 24);
    g.planBuild('torch', { x0: GATE_X - 1, y0: GROUND + 1, z0: back - 4, x1: GATE_X - 1, y1: GROUND + 1, z1: back - 4 });
    g.planBuild('lantern', { x0: GATE_X - 3, y0: GROUND + 2, z0: hz - 4, x1: GATE_X - 3, y1: GROUND + 2, z1: hz - 4 });
    g.planBuild('lantern', { x0: GATE_X + 3, y0: GROUND + 2, z0: hz - 4, x1: GATE_X + 3, y1: GROUND + 2, z1: hz - 4 });
    g.planBuild('torch', { x0: GATE_X - 8, y0: GROUND + 1, z0: hz - 6, x1: GATE_X - 8, y1: GROUND + 1, z1: hz - 6 });
    g.planBuild('torch', { x0: GATE_X + 8, y0: GROUND + 1, z0: hz - 3, x1: GATE_X + 8, y1: GROUND + 1, z1: hz - 3 });
    g.planBuild('torch', { x0: GATE_X - 3, y0: GROUND + 1, z0: hz - 16, x1: GATE_X - 3, y1: GROUND + 1, z1: hz - 16 });
    // A furnace against the east wall, a bench against the west, and a stockpile by the way in.
    g.planStruct('furnace', GATE_X + 7, GROUND, hz - 8, 1);
    g.planStruct('bench', GATE_X - 8, GROUND, hz - 10, 0);
    g.order(R_LANTERN, 2);
    g.planSlope(GATE_X, hz - 17, 2, GROUND, 3, 3, -10);
    g.markDig({ x0: GATE_X + 9, y0: GROUND, z0: hz - 14, x1: GATE_X + 16, y1: GROUND + 2, z1: hz - 12 });
    if (name === 'town') {
      g.stock(R_GOLD, 2);
      market(g, hz);
    }
  }
  run(g, seconds);
}
