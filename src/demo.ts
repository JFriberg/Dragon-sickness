// Ready-made states of the game, for looking at and for testing: ?demo=hall and the like.
import { AIR, DUG, PILLAR } from './sim/blocks';
import { GATE_X, GATE_Z, GROUND, TICK } from './sim/config';
import type { Game } from './sim/game';

function run(g: Game, seconds: number): void {
  for (let i = 0; i < seconds / TICK; i++) {
    g.tick(TICK);
    g.events.length = 0;
  }
}

export function demo(g: Game, name: string, seconds: number): void {
  const w = g.world;
  const back = GATE_Z - 3;
  if (name === 'tunnel') {
    g.markDig({ x0: GATE_X - 1, y0: GROUND, z0: back, x1: GATE_X + 1, y1: GROUND + 2, z1: back - 13 });
  } else if (name === 'hall') {
    // A way in, a hall on four pillars, lights, stores and a furnace: cut by hand, then lived in a while.
    const open = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void => {
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) w.set(x, y, z, AIR | DUG);
    };
    open(GATE_X - 1, GROUND, back - 9, GATE_X + 1, GROUND + 2, back);
    const hz = back - 10;
    open(GATE_X - 8, GROUND, hz - 16, GATE_X + 8, GROUND + 4, hz);
    for (const [px, pz] of [[-4, -4], [4, -4], [-4, -12], [4, -12]]) for (let y = GROUND; y <= GROUND + 4; y++) w.set(GATE_X + px, y, hz + pz, PILLAR);
    g.unlocked = true;
    g.reach = 26;
    g.planBuild('torch', { x0: GATE_X - 1, y0: GROUND + 1, z0: back - 4, x1: GATE_X - 1, y1: GROUND + 1, z1: back - 4 });
    g.planBuild('lantern', { x0: GATE_X, y0: GROUND + 4, z0: hz - 8, x1: GATE_X, y1: GROUND + 4, z1: hz - 8 });
    g.planBuild('torch', { x0: GATE_X - 8, y0: GROUND + 1, z0: hz - 8, x1: GATE_X - 8, y1: GROUND + 1, z1: hz - 8 });
    g.planBuild('torch', { x0: GATE_X + 8, y0: GROUND + 1, z0: hz - 13, x1: GATE_X + 8, y1: GROUND + 1, z1: hz - 13 });
    g.planBuild('furnace', { x0: GATE_X + 7, y0: GROUND, z0: hz - 2, x1: GATE_X + 7, y1: GROUND, z1: hz - 2 });
    g.addStockpile({ x0: GATE_X - 7, y0: GROUND, z0: hz - 3, x1: GATE_X - 5, y1: GROUND, z1: hz - 1 });
    g.planStairway(GATE_X, GROUND, hz - 16, 3, 10, false, 2);
    g.markDig({ x0: GATE_X + 9, y0: GROUND, z0: hz - 10, x1: GATE_X + 16, y1: GROUND + 2, z1: hz - 8 });
  }
  run(g, seconds);
}
