// Ready-made states of the game, for looking at and for testing: ?demo=hall and the like.
import { AIR, BLOCK, DUG, PILLAR, PILLAR_BIG, R_COAL, R_GOLD, R_IRON, R_LADDER, R_LANTERN, R_ORE, R_STONE, R_TORCH, R_WOOD, STAIRS } from './sim/blocks';
import { GATE_X, GATE_Z, GROUND, TICK } from './sim/config';
import type { Game } from './sim/game';

function run(g: Game, seconds: number): void {
  for (let i = 0; i < seconds / TICK; i++) {
    g.tick(TICK);
    g.events.length = 0;
  }
}

/** A market before the gate, west of the road, with its way in towards the road; and stone to build it of. */
function market(g: Game): void {
  g.stock(R_STONE, 200);
  g.planStruct('market', GATE_X - 12, GROUND, GATE_Z + 21, 0);
}

export function demo(g: Game, name: string, seconds: number): void {
  const w = g.world;
  const back = GATE_Z - 3;
  if (name === 'tunnel') {
    g.markDig({ x0: GATE_X - 1, y0: GROUND, z0: back, x1: GATE_X + 1, y1: GROUND + 2, z1: back - 13 });
  } else if (name === 'market') {
    market(g);
  } else if (name === 'stores') {
    // The stockpile by the fire with something of everything in it, for looking at.
    g.stock(R_STONE, 80);
    g.stock(R_COAL, 40);
    g.stock(R_ORE, 55);
    g.stock(R_IRON, 30);
    g.stock(R_GOLD, 45);
    g.stock(R_WOOD, 40);
    g.stock(R_LANTERN, 14);
    g.stock(R_TORCH, 20);
    g.stock(R_LADDER, 9);
  } else if (name === 'stone') {
    // Every kind of dressed stone side by side, in daylight: for seeing that they are of one colour.
    const x = GATE_X - 4, z = GATE_Z + 5;
    for (let y = GROUND; y <= GROUND + 2; y++) {
      w.set(x, y, z, BLOCK);
      w.set(x + 1, y, z, BLOCK);
      w.set(x + 4, y, z, PILLAR);
      for (let q = 0; q < 4; q++) w.set(x + 6 + (q & 1), y, z - 1 + (q >> 1), PILLAR_BIG + q);
    }
    w.set(x + 2, GROUND + 1, z, STAIRS);
    w.set(x + 2, GROUND, z, BLOCK);
    w.set(x + 3, GROUND, z, STAIRS);
    w.set(x + 2, GROUND, z + 1, STAIRS + 2);
    w.set(x + 1, GROUND, z + 1, BLOCK);
  } else if (name === 'hall' || name === 'town') {
    // A way in, a hall on pillars, lights, stores, a bench and a furnace: cut by hand, then lived in a while.
    const open = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void => {
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) w.set(x, y, z, AIR | DUG);
    };
    open(GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(GATE_X - 8, GROUND, hz - 16, GATE_X + 8, GROUND + 4, hz);
    // Two plain pillars near the way in, and two great ones further back.
    for (const px of [-4, 4]) for (let y = GROUND; y <= GROUND + 4; y++) w.set(GATE_X + px, y, hz - 4, PILLAR);
    for (const px of [-5, 4]) {
      for (let y = GROUND; y <= GROUND + 4; y++) for (let q = 0; q < 4; q++) w.set(GATE_X + px + (q & 1), y, hz - 12 + (q >> 1), PILLAR_BIG + q);
    }
    g.unlocked = true;
    g.reach = 26;
    g.stock(R_ORE, 14);
    g.stock(R_COAL, 20);
    g.stock(R_IRON, 8);
    g.stock(R_WOOD, 8);
    g.stock(R_STONE, 30);
    g.planBuild('torch', { x0: GATE_X - 1, y0: GROUND + 1, z0: back - 4, x1: GATE_X - 1, y1: GROUND + 1, z1: back - 4 });
    g.planBuild('lantern', { x0: GATE_X - 3, y0: GROUND + 2, z0: hz - 4, x1: GATE_X - 3, y1: GROUND + 2, z1: hz - 4 });
    g.planBuild('lantern', { x0: GATE_X + 3, y0: GROUND + 2, z0: hz - 4, x1: GATE_X + 3, y1: GROUND + 2, z1: hz - 4 });
    g.planBuild('torch', { x0: GATE_X - 8, y0: GROUND + 1, z0: hz - 6, x1: GATE_X - 8, y1: GROUND + 1, z1: hz - 6 });
    g.planBuild('torch', { x0: GATE_X + 8, y0: GROUND + 1, z0: hz - 3, x1: GATE_X + 8, y1: GROUND + 1, z1: hz - 3 });
    g.planBuild('torch', { x0: GATE_X - 3, y0: GROUND + 1, z0: hz - 16, x1: GATE_X - 3, y1: GROUND + 1, z1: hz - 16 });
    // A furnace against the east wall, a bench against the west, and a stockpile by the way in.
    g.planStruct('furnace', GATE_X + 7, GROUND, hz - 8, 1);
    g.planStruct('bench', GATE_X - 8, GROUND, hz - 10, 0);
    g.planStruct('yard', GATE_X - 6, GROUND, hz - 3, 3);
    g.order(R_LANTERN, 2);
    g.planSlope(GATE_X, hz - 17, 2, GROUND, 3, 3, -10);
    g.markDig({ x0: GATE_X + 9, y0: GROUND, z0: hz - 14, x1: GATE_X + 16, y1: GROUND + 2, z1: hz - 12 });
    if (name === 'town') {
      g.stock(R_GOLD, 2);
      market(g);
    }
  }
  run(g, seconds);
}
