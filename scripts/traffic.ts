// Thirty dwarfs and one way in: how well they keep out of each other's way. `npx tsx scripts/traffic.ts`
//
// Each scene is cut by hand deep in the rock and has one narrow place that everything has to pass: a
// ladder, a stair one cell wide, a passage one cell wide. What is counted is what a player sees go wrong:
// two changing places over and over, a dwarf walking to and fro between two cells, and a crowd standing
// before the narrow place while the work beyond it waits.
//
//   npx tsx scripts/traffic.ts [scene] [seconds] [dwarfs] [seed] [trace]
import { AIR, DUG, LADDER, R_LADDER, R_ROCK, SOLID } from '../src/sim/blocks';
import { GATE_X, GATE_Z, GROUND, TICK, cellKey, keyX, keyY, keyZ } from '../src/sim/config';
import { A_BUILD, A_CLIMB, A_DIG, A_WALK, Game, type Dwarf } from '../src/sim/game';

type Inner = { makeDwarf(x: number, y: number, z: number): Dwarf };

export interface Scene {
  game: Game;
  /** What the scene is, in a word. */
  name: string;
}

function open(g: Game, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void {
  for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
    for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) g.world.set(x, y, z, AIR | DUG);
}

/** A hall eight wide, `long` long and three high, with `n` dwarfs standing about in it and a stockpile at its near end. */
function hall(seed: number, n: number, long = 12, yard = true): { game: Game; x: number; y: number; z: number } {
  const game = new Game(seed);
  const x = GATE_X - 4, y = GROUND - 40, z = GATE_Z - 70;
  open(game, x, y, z, x + 7, y + 2, z + long - 1);
  game.dwarfs.length = 0;
  game.resetClaims();
  for (let i = 0; i < n; i++) {
    const d = (game as unknown as Inner).makeDwarf(x + (i % 8), y, z + long - 6 - ((i / 8) | 0));
    game.dwarfs.push(d);
  }
  // What they came with is left out of it: no heaps by the road to be carried in from half a mountain away.
  game.heaps.clear();
  game.litter.clear();
  game.total.fill(0);
  if (yard) {
    game.layDown(x, y, z + long - 1, R_ROCK, 8);
    const fit = game.fitStruct('yard', x + 3, y, z + long - 3, 0, 4);
    const why = game.planStruct('yard', fit.x, y, fit.z, 0);
    if (why) throw new Error('no stockpile: ' + why);
    for (const s of game.structs.values()) if (s.kind === 'yard' && !s.built) game.raise(s);
  }
  return { game, x, y, z };
}

export const SCENES: Record<string, (seed: number, n: number) => Scene> = {
  /** A block of rock eight by eight and six high, off the end of the hall: top layer first, off ladders and each other's shoulders. */
  tall(seed, n) {
    const h = hall(seed, n);
    h.game.stock(R_LADDER, 24);
    h.game.markDig({ x0: h.x, y0: h.y, z0: h.z - 8, x1: h.x + 7, y1: h.y + 5, z1: h.z - 1 });
    return { game: h.game, name: 'tall' };
  },
  /** The same with no ladders to be had: blocks left to stand on, and shoulders. */
  steps(seed, n) {
    const h = hall(seed, n);
    h.game.markDig({ x0: h.x, y0: h.y, z0: h.z - 8, x1: h.x + 7, y1: h.y + 5, z1: h.z - 1 });
    return { game: h.game, name: 'steps' };
  },
  /** A stair one cell wide, twelve steps down from the hall to a gallery, and a floor to dig out beyond that: down with a pick, up with a full pack. */
  stair(seed, n) {
    const h = hall(seed, n);
    const g = h.game;
    const sx = h.x + 3;
    for (let i = 1; i <= 12; i++) open(g, sx, h.y - i, h.z - i, sx, h.y - i + 2, h.z - i);
    const gy = h.y - 12, gz = h.z - 13;
    open(g, h.x, gy, gz - 2, h.x + 7, gy + 2, gz);
    g.markDig({ x0: h.x, y0: gy, z0: gz - 12, x1: h.x + 7, y1: gy + 2, z1: gz - 3 });
    return { game: g, name: 'stair' };
  },
  /** Two halls and a passage one cell wide and twelve long between them: the work in one, the stockpile in the other. */
  passage(seed, n) {
    const h = hall(seed, n);
    const g = h.game;
    open(g, h.x + 3, h.y, h.z - 12, h.x + 3, h.y + 1, h.z - 1);
    open(g, h.x, h.y, h.z - 16, h.x + 7, h.y + 2, h.z - 13);
    g.markDig({ x0: h.x, y0: h.y, z0: h.z - 26, x1: h.x + 7, y1: h.y + 2, z1: h.z - 17 });
    return { game: g, name: 'passage' };
  },
  /** A shaft: one ladder twelve rungs down to a gallery, and a floor to dig out there. */
  shaft(seed, n) {
    const h = hall(seed, n);
    const g = h.game;
    g.stock(R_LADDER, 24);
    const sx = h.x + 3, sz = h.z - 1;
    open(g, sx, h.y - 12, sz, sx, h.y + 1, sz);
    for (let y = h.y - 12; y < h.y; y++) g.world.set(sx, y, sz, LADDER | DUG);
    const gy = h.y - 12;
    open(g, h.x, gy, sz - 3, h.x + 7, gy + 2, sz - 1);
    g.markDig({ x0: h.x, y0: gy, z0: sz - 12, x1: h.x + 7, y1: gy + 2, z1: sz - 4 });
    return { game: g, name: 'shaft' };
  },
};

export interface Tally {
  scene: string;
  seconds: number;
  dug: number;
  left: number;
  /** Steps taken squeezing past another, and the most by any one dwarf in any one minute. */
  swaps: number;
  worstSwaps: number;
  /** Steps that only undid the step before, and the most of those by one dwarf in one minute. */
  toFro: number;
  worstToFro: number;
  /** Shares of all the dwarfs' time: at work, on the move, kept waiting by somebody, with nothing to do though there is work. */
  work: number;
  move: number;
  barred: number;
  idle: number;
  /** The most that stood barred at one time, and the longest any one stood barred. */
  crowd: number;
  longest: number;
  /** Nobody got anything done for this long, at the worst, while there was still work. */
  stall: number;
  worstTick: number;
}

interface Track {
  /** The cells it has stood in, last first. */
  a: number;
  b: number;
  c: number;
  moving: boolean;
  side: number;
  barredFor: number;
  swapsNow: number;
  toFroNow: number;
}

export function measure(s: Scene, seconds: number, trace = 0, each?: (g: Game) => void): Tally {
  const g = s.game;
  const start = g.world.dig.total;
  const tr = new Map<number, Track>();
  const t: Tally = { scene: s.name, seconds: 0, dug: 0, left: 0, swaps: 0, worstSwaps: 0, toFro: 0, worstToFro: 0, work: 0, move: 0, barred: 0, idle: 0, crowd: 0, longest: 0, stall: 0, worstTick: 0 };
  let all = 0, lastDug = 0, lastLeft = start;
  const steps = Math.round(seconds / TICK);
  for (let i = 0; i < steps && g.world.dig.total > 0; i++) {
    const t0 = performance.now();
    g.tick(TICK);
    t.worstTick = Math.max(t.worstTick, performance.now() - t0);
    g.events.length = 0;
    if (each) each(g);
    let crowd = 0;
    for (const d of g.dwarfs) {
      let k = tr.get(d.id);
      if (!k) tr.set(d.id, (k = { a: cellKey(d.x, d.y, d.z), b: -1, c: -1, moving: false, side: 0, barredFor: 0, swapsNow: 0, toFroNow: 0 }));
      all++;
      const moving = d.md > 0;
      if (d.stepT === g.time) {
        // A step begun: into which cell, and was it the one it has only just left?
        const now = cellKey(d.x, d.y, d.z);
        if (now !== k.a) {
          if (now === k.b && k.a === k.c) {
            t.toFro++;
            k.toFroNow++;
            if (process.env.TF && t.toFro <= Number(process.env.TF)) {
              const tk = d.task;
              console.log(`   to-and-fro ${g.time.toFixed(1)} s ${d.name} ${d.x - GATE_X},${d.y - GROUND},${d.z - GATE_Z} ${tk ? tk.kind + ':' + tk.stage : '-'} side ${d.side} pass ${d.pass} path ${d.path.length - d.pi} load ${d.load} shoved ${d.shoved}`);
            }
          }
          k.c = k.b;
          k.b = k.a;
          k.a = now;
        }
        if (d.side === 1) {
          t.swaps++;
          k.swapsNow++;
        }
      }
      k.moving = moving;
      const barred = d.bumpAt >= 0 && !moving;
      if (barred) {
        crowd++;
        k.barredFor += TICK;
        t.longest = Math.max(t.longest, k.barredFor);
        t.barred++;
      } else {
        k.barredFor = 0;
        if (d.work > 0 && (d.act === A_DIG || d.act === A_BUILD)) t.work++;
        else if (moving || d.act === A_WALK || d.act === A_CLIMB) t.move++;
        else if (!d.task) t.idle++;
      }
    }
    t.crowd = Math.max(t.crowd, crowd);
    if (g.world.dig.total < lastLeft) {
      lastLeft = g.world.dig.total;
      lastDug = i;
    }
    t.stall = Math.max(t.stall, (i - lastDug) * TICK);
    if ((i + 1) % Math.round(60 / TICK) === 0) {
      for (const k of tr.values()) {
        t.worstSwaps = Math.max(t.worstSwaps, k.swapsNow);
        t.worstToFro = Math.max(t.worstToFro, k.toFroNow);
        k.swapsNow = k.toFroNow = 0;
      }
    }
    if (trace > 0 && (i + 1) % Math.round(trace / TICK) === 0) {
      console.log(`-- ${g.time.toFixed(0)} s: ${g.world.dig.total} left, ${crowd} barred`);
      for (const d of g.dwarfs) {
        const tk = d.task;
        console.log(
          `   ${d.name.padEnd(8)} ${d.x - GATE_X},${d.y - GROUND},${d.z - GATE_Z} ${(tk ? tk.kind + ':' + tk.stage + (tk.lift ? 'L' : '') : '-').padEnd(10)} act ${d.act} work ${d.work.toFixed(1)} ` +
            `path ${d.path.length - d.pi} ${d.bumpAt >= 0 ? `barred at ${keyX(d.bumpAt) - GATE_X},${keyY(d.bumpAt) - GROUND},${keyZ(d.bumpAt) - GATE_Z}` : ''} load ${d.load} fails ${d.fails} wait ${d.wait.toFixed(1)}`,
        );
      }
    }
    t.seconds = (i + 1) * TICK;
  }
  for (const k of tr.values()) {
    t.worstSwaps = Math.max(t.worstSwaps, k.swapsNow);
    t.worstToFro = Math.max(t.worstToFro, k.toFroNow);
  }
  t.left = g.world.dig.total;
  t.dug = start - t.left;
  t.work /= all;
  t.move /= all;
  t.barred /= all;
  t.idle /= all;
  return t;
}

export function line(t: Tally): string {
  const pc = (v: number): string => (v * 100).toFixed(0).padStart(3) + '%';
  return (
    `${t.scene.padEnd(8)} ${t.seconds.toFixed(0).padStart(5)} s  dug ${String(t.dug).padStart(4)} left ${String(t.left).padStart(4)}  ` +
    `swaps ${String(t.swaps).padStart(5)} (worst ${String(t.worstSwaps).padStart(3)}/min)  to-and-fro ${String(t.toFro).padStart(5)} (worst ${String(t.worstToFro).padStart(3)}/min)  ` +
    `work ${pc(t.work)} move ${pc(t.move)} barred ${pc(t.barred)} idle ${pc(t.idle)}  crowd ${String(t.crowd).padStart(2)}  longest barred ${t.longest.toFixed(0).padStart(3)} s  stall ${t.stall.toFixed(0).padStart(3)} s  ` +
    `tick ${t.worstTick.toFixed(0)} ms`
  );
}

if (process.argv[1] && process.argv[1].endsWith('traffic.ts')) {
  const which = process.argv[2] && process.argv[2] !== 'all' ? [process.argv[2]] : Object.keys(SCENES);
  const seconds = Number(process.argv[3] ?? 600);
  const n = Number(process.argv[4] ?? 30);
  const seeds = process.argv[5] ? process.argv[5].split(',').map(Number) : [3];
  const trace = Number(process.argv[6] ?? 0);
  for (const name of which) for (const seed of seeds) {
    const sc = SCENES[name](seed, n);
    console.log(line(measure(sc, seconds, trace)));
    if (process.env.DBG) console.log('   ', JSON.stringify(sc.game.traffic));
  }
}
// (Kept for the checks: nothing of the scene is solid where a dwarf was set down.)
export function sound(s: Scene): boolean {
  return s.game.dwarfs.every((d) => !SOLID[s.game.world.get(d.x, d.y, d.z)]);
}
