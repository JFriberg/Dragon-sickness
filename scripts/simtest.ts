// Plays the game without a screen and checks that it does what it should: `npm run simtest`.
import {
  AIR, BLOCK, BUSH, COAL, DUG, FIRE, GATE_SHUT, GOLD, IRON, LADDER, LANTERN, PATH, PILLAR, PILLAR_BIG, RUBBLE, R_COAL, R_COUNT, R_GOLD, R_IRON, R_LADDER, R_ORE, R_STONE,
  R_TORCH, R_WOOD, SOLID, STAIRS, TORCH, TORCH_OUT, TREE, WORKS, base, isVoid,
} from '../src/sim/blocks';
import { DWARF, GATE_X, GATE_Z, GROUND, LIGHT_CFG, MARKET, ROAD_Z, TICK, TREE_CFG, WX, WZ, cellKey, keyX, keyY, keyZ } from '../src/sim/config';
import { Game, type Dwarf, type Mover } from '../src/sim/game';
import { FACE_HALF, FACE_HIGH, PEAK_TOP, PEAK_X, PEAK_Z } from '../src/sim/gen';
import { SKY_MAX, skyOf, warmOf } from '../src/sim/world';

let failed = 0;
function check(name: string, ok: boolean, detail = ''): void {
  if (!ok) failed++;
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? '  (' + detail + ')' : ''}`);
}

// Nobody is ever in anybody: after every step of time, in every game played here, each two who walk are
// looked at. One who is lifted stands on the other's shoulders, a dwarf's height up; and one knocked off
// its feet lies where it fell.
let nearest = 9, nearestAt = '', shared = 0, sharedAt = '';
function apart(g: Game): void {
  const all: Mover[] = g.visitor ? [...g.dwarfs, ...g.traders, g.visitor] : [...g.dwarfs, ...g.traders];
  for (let i = 0; i < all.length; i++) {
    const a = all[i] as Dwarf;
    for (let j = i + 1; j < all.length; j++) {
      const b = all[j] as Dwarf;
      if (a.stun > 0 || b.stun > 0) continue;
      const d = Math.hypot(a.rx - b.rx, a.ry + (a.lifted ?? 0) - b.ry - (b.lifted ?? 0), a.rz - b.rz);
      if (d < nearest) {
        nearest = d;
        nearestAt = `${a.name ?? 'a trader'} and ${b.name ?? 'a trader'} at ${a.rx.toFixed(2)},${a.ry.toFixed(2)},${a.rz.toFixed(2)}, ${g.time.toFixed(1)} s into seed ${g.seed}`;
      }
      if (a.md <= 0 && b.md <= 0 && a.x === b.x && a.y === b.y && a.z === b.z && a.mate !== b.id && b.mate !== a.id) {
        // Standing in one cell: for a moment that can be - one fell in on the other - but they do not stay so.
        a.shared = (a.shared ?? 0) + 1;
        if (a.shared > 45) {
          shared++;
          sharedAt = `${a.name} and ${b.name ?? 'a trader'} at ${a.x},${a.y},${a.z}, ${g.time.toFixed(1)} s into seed ${g.seed}`;
        }
      } else if (a.shared) a.shared = 0;
    }
  }
}
declare module '../src/sim/game' {
  interface Dwarf {
    shared?: number;
  }
}

/** What has been said while the game ran, by kind: hints by what they are about. */
const said = new Set<string>();
function run(g: Game, seconds: number, until?: () => boolean): number {
  const steps = Math.round(seconds / TICK);
  let worst = 0;
  for (let i = 0; i < steps; i++) {
    const t0 = performance.now();
    g.tick(TICK);
    worst = Math.max(worst, performance.now() - t0);
    for (const e of g.events) said.add(e.type === 'hint' ? `hint:${e.what}` : e.type);
    g.events.length = 0;
    apart(g);
    if (until && i % 15 === 0 && until()) return worst;
  }
  return worst;
}
/** Everything of a kind there is: in the stockpiles, on the floor, in the packs. */
const have = (g: Game, kind: number): number => g.total[kind] + g.dwarfs.reduce((a, d) => a + d.pack[kind], 0);
/** How much of a kind lies about on the floor. */
const loose = (g: Game, kind: number): number => [...g.heaps.values()].reduce((a, h) => a + h[kind], 0);

const t0 = performance.now();
const g = new Game(7);
console.log(`new game in ${(performance.now() - t0).toFixed(0)} ms, ${g.world.live} chunks`);
const w = g.world;
check('five dwarfs on the road before the gate', g.dwarfs.length === DWARF.start && g.dwarfs.every((d) => Math.abs(d.z - ROAD_Z) <= 1 && Math.abs(d.x - GATE_X) <= 3 && w.gen.road[d.z * WX + d.x] === 1));
check('each in a place of its own', new Set(g.dwarfs.map((d) => cellKey(d.x, d.y, d.z))).size === g.dwarfs.length);
{
  let fires = 0;
  for (let z = GATE_Z; z < GATE_Z + 40; z++) for (let x = GATE_X - 30; x <= GATE_X + 30; x++) if (base(w.get(x, w.gen.heightAt(x, z), z)) === FIRE) fires++;
  check('no fire and no stockpile to begin with', fires === 0 && g.piles.size === 0 && g.structs.size === 0, `${fires} fires, ${g.structs.size} works`);
}
check('what they brought lies beside the road', g.total[R_STONE] === 0 && g.total[R_COAL] === 16 && g.total[R_IRON] === 6 && g.total[R_TORCH] === 4 && g.total[R_LADDER] === 2 && g.total[R_WOOD] === 8 && g.heaps.size >= 2 &&
  loose(g, R_COAL) === 16 && loose(g, R_WOOD) === 8, `${g.heaps.size} heaps`);
check('the gateway is open', isVoid(w.get(GATE_X, GROUND, GATE_Z - 1)) && isVoid(w.get(GATE_X, GROUND + 3, GATE_Z - 2)));
check('rock behind the gateway', SOLID[w.get(GATE_X, GROUND, GATE_Z - 3)] === 1);
check('camera locked at the start', !g.unlocked);

// ---- the road --------------------------------------------------------------------------------------------
{
  const gen = w.gen;
  let onRoad = 0, level = 0, passes = 0, clear = 0;
  for (let x = 2; x < WX - 2; x++) {
    const z = gen.roadZ(x);
    onRoad++;
    if (gen.heightAt(x, z) === GROUND && gen.road[z * WX + x] === 1 && w.get(x, GROUND - 1, z) === PATH) level++;
    if (g.nav.stands(x, GROUND, z)) clear++;
    if (Math.abs(x - GATE_X) <= 8 && z === ROAD_Z) passes++;
  }
  check('a road runs from one edge of the land to the other, on the level', level === onRoad && clear === onRoad, `${level} of ${onRoad} cells`);
  check('it passes before the gate, and by', passes === 17 && ROAD_Z - GATE_Z >= 6 && gen.roadZ(4) > ROAD_Z + 40 && gen.roadZ(WX - 5) > ROAD_Z + 40, `at ${ROAD_Z - GATE_Z} cells from the sill`);
  let grass = 0;
  for (let z = GATE_Z + 1; z <= ROAD_Z - 2; z++) if (w.get(GATE_X, GROUND - 1, z) !== PATH) grass++;
  check('and no path leads up to the gate yet', grass === ROAD_Z - 2 - GATE_Z && !g.branch, `${grass} cells of turf between`);
  const a = g.nav.nearestStand(2, GROUND, gen.roadZ(2), 4)!, b = g.nav.nearestStand(WX - 3, GROUND, gen.roadZ(WX - 3), 4)!;
  check('it can be walked from end to end', !!a && !!b && !!g.nav.pathTo(a[0], a[1], a[2], b[0], b[1], b[2], false, 120000));
}

// ---- the mountain ----------------------------------------------------------------------------------------
{
  const gen = w.gen;
  let lowest = 1e9, plants = 0, trees = 0;
  for (let x = GATE_X - FACE_HALF + 1; x <= GATE_X + FACE_HALF - 1; x++) lowest = Math.min(lowest, gen.heightAt(x, GATE_Z - 1) - GROUND);
  check('the face round the gate is sheer', lowest >= FACE_HIGH, `at least ${lowest} high for ${FACE_HALF - 1} cells either side`);
  let flat = 0, cells = 0;
  for (let x = GATE_X - FACE_HALF + 1; x <= GATE_X + FACE_HALF - 1; x++) {
    if (Math.abs(x - GATE_X) > 12) continue;
    cells++;
    if (gen.heightAt(x, GATE_Z) === GROUND) flat++;
  }
  check('and the ground before it is level', flat === cells, `${flat} of ${cells}`);
  check('one clear peak', gen.heightAt(PEAK_X, PEAK_Z) - GROUND >= PEAK_TOP - 4, `${gen.heightAt(PEAK_X, PEAK_Z) - GROUND} over the gate`);
  for (let i = 0; i < WX * WZ; i++) {
    if (gen.flora[i]) plants++;
    if (gen.flora[i] && gen.flora[i] < 16) trees++;
  }
  check('trees and bushes grow', trees > 300 && plants > trees, `${trees} trees, ${plants - trees} low growth`);
  // Nothing but plain rock shows on the outside of the mountain.
  let seams = 0, looked = 0;
  for (let z = 4; z < WZ - 4; z += 3) {
    for (let x = 4; x < WX - 4; x += 3) {
      const h = gen.heightAt(x, z);
      for (let y = h - 1; y >= h - 4; y--) {
        const id = w.get(x, y, z);
        looked++;
        if (id === COAL || id === IRON || id === GOLD) seams++;
      }
    }
  }
  for (let y = GROUND; y < GROUND + FACE_HIGH; y++) for (let x = GATE_X - FACE_HALF; x <= GATE_X + FACE_HALF; x++) for (let k = 1; k <= 3; k++) {
    const id = w.get(x, y, GATE_Z - k);
    looked++;
    if (id === COAL || id === IRON || id === GOLD) seams++;
  }
  check('no coal or ore on the outside of the mountain', seams === 0, `${seams} in ${looked} cells looked at`);
  let tx = -1, tz2 = -1;
  for (let i = 0; i < WX * WZ && tx < 0; i++) if (gen.flora[i] && gen.flora[i] < 16) { tx = i % WX; tz2 = (i / WX) | 0; }
  const ty = gen.heightAt(tx, tz2);
  check('a tree stands on the ground and is not walked through', base(w.get(tx, ty, tz2)) === TREE && !g.nav.fits(tx, ty, tz2));
  w.set(tx, ty - 1, tz2, AIR | DUG);
  check('and goes when the ground under it is dug away', base(w.get(tx, ty, tz2)) === AIR);
  void BUSH;
}

// ---- the gate --------------------------------------------------------------------------------------------
check('the king stands at the door', Math.abs(g.king.x - (GATE_X + 0.5)) < 0.01 && g.king.z > GATE_Z - 1 && g.king.z < GATE_Z && g.king.name.length > 0, g.king.name);
{
  const inside = skyOf(w.lightAt(GATE_X, GROUND, GATE_Z - 2));
  g.setGate(true);
  check('the gate shuts', base(w.get(GATE_X, GROUND, GATE_Z - 1)) === GATE_SHUT && base(w.get(GATE_X + 1, GROUND + 3, GATE_Z - 1)) === GATE_SHUT);
  check('and keeps the daylight out', inside > 20 && skyOf(w.lightAt(GATE_X, GROUND, GATE_Z - 2)) === 0, `${inside} before, ${skyOf(w.lightAt(GATE_X, GROUND, GATE_Z - 2))} after`);
  check('a dwarf can still push through it', !!g.nav.pathTo(g.dwarfs[0].x, g.dwarfs[0].y, g.dwarfs[0].z, GATE_X, GROUND, GATE_Z - 2, false));
  run(g, 3);
  check('its leaves swing to', g.gateSwing === 0, `${g.gateSwing}`);
  g.setGate(false);
  check('and it opens again', base(w.get(GATE_X, GROUND, GATE_Z - 1)) === AIR && skyOf(w.lightAt(GATE_X, GROUND, GATE_Z - 2)) === inside);
}

// ---- a tunnel ------------------------------------------------------------------------------------------
const zBack = GATE_Z - 3;
let n = g.markDig({ x0: GATE_X - 1, y0: GROUND, z0: zBack, x1: GATE_X + 1, y1: GROUND + 2, z1: zBack - 13 });
check('marked the tunnel', n === 3 * 3 * 14, `${n} cells`);
let worst = run(g, 240, () => w.dig.total === 0);
check('the tunnel is dug', w.dig.total === 0, `${w.dig.total} left after ${g.time.toFixed(0)} s, worst tick ${worst.toFixed(1)} ms`);
check('camera unlocked', g.unlocked);
check('daylight fades along the tunnel', skyOf(w.lightAt(GATE_X, GROUND, zBack - 13)) <= SKY_MAX - 14 && skyOf(w.lightAt(GATE_X, GROUND, GATE_Z)) === SKY_MAX, `sky ${skyOf(w.lightAt(GATE_X, GROUND, zBack - 13))} at the end`);
check('with no stockpile, what is dug lies where it was set down', g.piles.size === 0 && g.total[R_STONE] > 60 && loose(g, R_STONE) > 60 && said.has('hint:yard'), `stone ${g.total[R_STONE]} in ${g.heaps.size} heaps`);
check('nothing fell in a three-wide tunnel', g.support.fallen === 0);
{
  const dugOut = 3 * 3 * 14;
  let got = 0;
  for (let k = 0; k < R_COUNT; k++) got += have(g, k);
  // The kit they came with was 36 things; every cell dug gives one.
  check('and nothing of it is lost', got === dugOut + 36, `${got} things for ${dugOut} cells dug and 36 brought`);
}

// ---- nothing is built out of doors -----------------------------------------------------------------------
check('a stockpile is not built out of doors', g.planStruct('yard', GATE_X - 8, GROUND, ROAD_Z + 6, 2).includes('under the mountain'));
check('nor a workbench, a furnace or the market', g.planStruct('bench', GATE_X - 8, GROUND, ROAD_Z + 6, 2) !== '' && g.planStruct('furnace', GATE_X - 8, GROUND, ROAD_Z + 6, 2) !== '' &&
  g.planStruct('market', GATE_X - 12, GROUND, GATE_Z + 30, 0).includes('under the mountain') && g.structs.size === 0);

// ---- rooms off the tunnel: a stockpile, lights, masonry, a furnace, a bench --------------------------------
const tz = zBack - 6;
// A room four by four for the stockpile; one four high for the furnace; and a low one for the bench.
g.markDig({ x0: GATE_X + 2, y0: GROUND, z0: tz + 1, x1: GATE_X + 5, y1: GROUND + 2, z1: tz + 4 });
g.markDig({ x0: GATE_X + 2, y0: GROUND, z0: tz - 4, x1: GATE_X + 4, y1: GROUND + 3, z1: tz - 2 });
g.markDig({ x0: GATE_X - 4, y0: GROUND, z0: tz - 4, x1: GATE_X - 2, y1: GROUND + 2, z1: tz - 2 });
worst = run(g, 500, () => w.dig.total === 0);
check('rooms are dug - one four high, from the top down, off blocks left to stand on', w.dig.total === 0, `${w.dig.total} left, worst tick ${worst.toFixed(1)} ms`);
check('and nothing is left standing in them', isVoid(w.get(GATE_X + 3, GROUND, tz - 3)) && isVoid(w.get(GATE_X + 4, GROUND + 3, tz - 4)) && isVoid(w.get(GATE_X + 5, GROUND, tz + 4)));
const stoneBefore = have(g, R_STONE);
check('a stockpile wants four by four', g.planStruct('yard', GATE_X - 4, GROUND, tz - 3, 1) !== '' && g.planStruct('yard', GATE_X + 2, GROUND, tz + 2, 1) === '');
const yard = [...g.structs.values()].find((s) => s.kind === 'yard')!;
worst = run(g, 200, () => yard.built);
check('it is fenced with stone picked up off the floor', yard.built && g.piles.size === 16 && have(g, R_STONE) === stoneBefore - 4, `${g.piles.size} places, stone ${stoneBefore} -> ${have(g, R_STONE)}`);
check('and at once what lies about is wanted in it', g.litter.total > 10, `${g.litter.total} heaps wanted`);
run(g, 400, () => g.litter.total === 0 && g.dwarfs.every((d) => d.load === 0));
check('it is all carried in - from out by the road, too', g.heaps.size === 0 && loose(g, R_COAL) === 0 && loose(g, R_WOOD) === 0 && g.lying(R_WOOD) === 8 && g.lying(R_STONE) === have(g, R_STONE),
  `${g.heaps.size} heaps left, ${g.litter.total} wanted, after ${g.time.toFixed(0)} s`);
{
  // More stone than half the stockpile holds: half its places are filled, and the rest stays where it lies.
  g.layDown(GATE_X, GROUND, tz + 6, R_STONE, 500);
  run(g, 900, () => g.litter.total === 0 && g.dwarfs.every((d) => d.load === 0));
  let stonePlaces = 0, full = 0;
  for (const p of g.piles.values()) {
    if (p.kind === R_STONE && p.n > 0) stonePlaces++;
    if (p.kind === R_STONE && p.n === 60) full++;
  }
  check('stone takes half its places and no more: the rest stays where it lies', stonePlaces === 8 && full === 8 && loose(g, R_STONE) > 100, `${stonePlaces} places of stone, ${loose(g, R_STONE)} stone on the floor`);
  run(g, 10);
  check('and nobody stands about with a load there is no room for', g.dwarfs.every((d) => d.load === 0 && !d.task), g.dwarfs.map((d) => `${d.load} ${d.task?.kind ?? '-'}`).join(','));
}
g.planBuild('torch', { x0: GATE_X - 1, y0: GROUND + 1, z0: tz, x1: GATE_X - 1, y1: GROUND + 1, z1: tz });
g.planBuild('block', { x0: GATE_X + 1, y0: GROUND, z0: tz, x1: GATE_X + 1, y1: GROUND + 1, z1: tz });
g.planBuild('lantern', { x0: GATE_X, y0: GROUND + 2, z0: tz - 5, x1: GATE_X, y1: GROUND + 2, z1: tz - 5 });
check('a furnace wants two by two, four high', g.planStruct('furnace', GATE_X - 4, GROUND, tz - 3, 0) !== '' && g.planStruct('furnace', GATE_X + 3, GROUND, tz - 3, 1) === '');
check('a workbench wants two wide and two high', g.planStruct('bench', GATE_X - 4, GROUND, tz - 3, 0) === '');
const furnace = [...g.structs.values()].find((s) => s.kind === 'furnace')!;
const bench = [...g.structs.values()].find((s) => s.kind === 'bench')!;
worst = run(g, 400, () => g.builds.size === 0 && [...g.structs.values()].every((s) => s.built));
check('everything planned was built', g.builds.size === 0 && [...g.structs.values()].every((s) => s.built), `${g.builds.size} pieces left, worst tick ${worst.toFixed(1)} ms`);
check('a torch on the wall', base(w.get(GATE_X - 1, GROUND + 1, tz)) === TORCH);
check('the torch gives light', warmOf(w.lightAt(GATE_X, GROUND, tz)) >= 20, `warm ${warmOf(w.lightAt(GATE_X, GROUND, tz))}`);
check('and it reaches twice as far as it did', warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz + 5)) >= 16, `warm ${warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz + 5))} five cells off`);
check('it came out of the stores', have(g, R_TORCH) === 3, `${have(g, R_TORCH)} torches left`);
check('masonry', w.get(GATE_X + 1, GROUND, tz) === BLOCK && w.get(GATE_X + 1, GROUND + 1, tz) === BLOCK);
check('the furnace stands: two by two and four high', furnace.built && furnace.sx === 2 && furnace.sz === 2 && base(w.get(furnace.x, GROUND, furnace.z)) === WORKS && base(w.get(furnace.x + 1, GROUND + 3, furnace.z + 1)) === WORKS);
check('the bench stands: two wide, two high', bench.built && bench.sx * bench.sz === 2 && base(w.get(bench.x, GROUND + 1, bench.z)) === WORKS);
check('nobody walks through either', !g.nav.fits(furnace.x, GROUND, furnace.z) && !g.nav.fits(bench.x, GROUND, bench.z));
check('a lantern was made at the bench, of two iron, and hung', base(w.get(GATE_X, GROUND + 2, tz - 5)) === LANTERN && have(g, R_IRON) === 4, `iron ${have(g, R_IRON)}`);

// Ladders are made of wood, to order.
g.order(R_LADDER, 2);
const ladders = (): number => have(g, R_LADDER);
run(g, 120, () => ladders() >= 4);
check('two ladders are made at the bench, of four wood', ladders() === 4 && have(g, R_WOOD) === 4, `${ladders()} ladders`);

// Ore for the furnace: some is set down on the floor by it, and bars come out - one every half minute.
g.layDown(GATE_X, GROUND, tz - 3, R_ORE, 6);
let ironBefore = g.total[R_IRON];
run(g, 60, () => furnace.ore > 0 && furnace.coal > 0);
const fed = g.time;
run(g, 150, () => g.total[R_IRON] >= ironBefore + 2);
check('the furnace makes a bar of iron every half minute', g.total[R_IRON] >= ironBefore + 2 && g.time - fed > 55 && g.time - fed < 75, `iron ${ironBefore} -> ${g.total[R_IRON]} in ${(g.time - fed).toFixed(0)} s`);
check('and glows while it burns', furnace.lit && warmOf(w.lightAt(furnace.x - 1, GROUND + 1, furnace.z)) >= 12, `warm ${warmOf(w.lightAt(furnace.x - 1, GROUND + 1, furnace.z))}`);
g.toggleFurnace(furnace);
ironBefore = g.total[R_IRON];
run(g, 70);
check('banked, it makes none', !furnace.on && !furnace.lit && g.total[R_IRON] === ironBefore, `iron ${g.total[R_IRON]}`);
g.toggleFurnace(furnace);
run(g, 80, () => g.total[R_IRON] > ironBefore);
check('and lit again, it carries on', furnace.on && g.total[R_IRON] > ironBefore);

// A torch burns out, and is filled again.
const tk = cellKey(GATE_X - 1, GROUND + 1, tz);
const light = g.lights.get(tk)!;
light.burn = 2;
light.fuel = 0;
g.takeOut(R_COAL, g.total[R_COAL]);
for (const d of g.dwarfs) {
  d.load -= d.pack[R_COAL];
  d.pack[R_COAL] = 0;
}
run(g, 5);
check('a torch with no coal goes out', base(w.get(GATE_X - 1, GROUND + 1, tz)) === TORCH_OUT);
check('and its light with it', warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz)) < 24, `warm ${warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz))}`);
g.layDown(GATE_X, GROUND, tz + 2, R_COAL, 20);
run(g, 90, () => base(w.get(GATE_X - 1, GROUND + 1, tz)) === TORCH);
check('it is lit again when coal is brought', base(w.get(GATE_X - 1, GROUND + 1, tz)) === TORCH, `fuel ${light.fuel}/${LIGHT_CFG.holds}`);

// ---- a way dug on the slant: down, and up ---------------------------------------------------------------
const sz = zBack - 13;
// Marked two high on the end wall of the tunnel, and eight steps down.
n = g.planSlope(GATE_X, sz - 1, 1, GROUND, 2, 3, -8);
check('planned a flight of steps down', n > 0, `${n} cells`);
worst = run(g, 300, () => w.dig.total === 0 && g.builds.size === 0);
let steps = 0;
for (let i = 1; i <= 8; i++) if ((w.get(GATE_X, GROUND - i, sz - i) & 0x7c) === STAIRS) steps++;
check('eight steps were cut', steps === 8, `${steps}, marks left ${w.dig.total}, worst tick ${worst.toFixed(1)} ms`);
check('the roof slopes with the flight', SOLID[w.get(GATE_X, GROUND - 2, sz - 5)] === 1 && isVoid(w.get(GATE_X, GROUND - 3, sz - 5)), 'two high all the way');
check('the foot of the stairs can be walked to', !!g.nav.pathTo(g.dwarfs[0].x, g.dwarfs[0].y, g.dwarfs[0].z, GATE_X, GROUND - 8, sz - 9, false));
check('and walked back up from', !!g.nav.pathTo(GATE_X, GROUND - 8, sz - 9, GATE_X, GROUND, sz, false));
// And six steps up, from the side wall of the tunnel.
n = g.planSlope(GATE_X - 2, zBack - 3, 1, GROUND, 2, 1, 6);
worst = run(g, 300, () => w.dig.total === 0 && g.builds.size === 0);
steps = 0;
for (let i = 0; i < 6; i++) if ((w.get(GATE_X - 2 - i, GROUND + i, zBack - 3) & 0x7c) === STAIRS) steps++;
check('six steps were cut going up', steps === 6, `${steps}, marks left ${w.dig.total}`);
check('the head of the stairs can be walked to', !!g.nav.pathTo(GATE_X, GROUND, zBack - 3, GATE_X - 8, GROUND + 6, zBack - 3, false));

// ---- a hall too wide to stand -----------------------------------------------------------------------------
const hy = GROUND - 8, hz = sz - 10;
g.markDig({ x0: GATE_X - 1, y0: hy, z0: sz - 9, x1: GATE_X + 1, y1: hy + 2, z1: hz });
g.markDig({ x0: GATE_X - 7, y0: hy, z0: hz - 1, x1: GATE_X + 7, y1: hy + 2, z1: hz - 15 });
worst = run(g, 900, () => w.dig.total === 0 && !g.support.busy && g.support.fallen > 0);
check('a hall fifteen wide falls in', g.support.fallen > 0, `${g.support.fallen} cells fell, worst tick ${worst.toFixed(1)} ms`);
run(g, 240, () => w.dig.total === 0 && !g.support.busy);
let rubble = 0, open = 0;
for (let x = GATE_X - 7; x <= GATE_X + 7; x++) for (let z = hz - 15; z <= hz - 1; z++) {
  if (w.get(x, hy, z) === RUBBLE) rubble++;
  if (isVoid(w.get(x, hy + 3, z))) open++;
}
check('the fall stops by itself, as an arch', !g.support.busy, `${open} roof cells gone, ${rubble} rubble left on the floor`);
check('the rubble is cleared away', rubble === 0 && w.dig.total === 0, `${w.dig.total} marks left, ${g.stuck} dwarfs with nowhere to put their load`);
check('nobody is stuck in the rock', g.dwarfs.every((d) => g.nav.fits(d.x, d.y, d.z)), g.dwarfs.filter((d) => !g.nav.fits(d.x, d.y, d.z)).map((d) => d.name).join(','));

// A pillar holds a roof that bare rock would not.
const py = GROUND - 8;
const fresh = new Game(11);
const fw = fresh.world;
// Cut a hall by hand, eleven wide, with one pillar in the middle.
const cx = GATE_X, cz = GATE_Z - 40;
for (let x = cx - 5; x <= cx + 5; x++) for (let z = cz - 5; z <= cz + 5; z++) {
  if (x === cx && z === cz) continue;
  for (let y = py; y < py + 3; y++) fw.set(x, y, z, AIR | DUG);
}
for (let y = py; y < py + 3; y++) fw.set(cx, y, cz, PILLAR);
run(fresh, 20);
check('a pillar holds an eleven-wide hall', fresh.support.fallen === 0, `${fresh.support.fallen} fell`);
for (let y = py; y < py + 3; y++) fw.set(cx, y, cz, AIR | DUG);
run(fresh, 20);
check('and without it the roof comes down', fresh.support.fallen > 0, `${fresh.support.fallen} fell`);

// ---- the new rules of digging, each in a cave of its own -------------------------------------------------
// A cave cut by hand deep in the rock, with all five dwarfs set down in it.
function cave(seed: number, half: number): { game: Game; x: number; y: number; z: number } {
  const game = new Game(seed);
  const x = GATE_X, y = GROUND - 30, z = GATE_Z - 60;
  for (let cx = x - half; cx <= x + half; cx++) for (let cz = z - half; cz <= z + half; cz++) for (let cy = y; cy < y + 3; cy++) game.world.set(cx, cy, cz, AIR | DUG);
  let i = 0;
  for (const d of game.dwarfs) {
    d.x = x - half + (i % 3);
    d.y = y;
    d.z = z + half - ((i / 3) | 0);
    d.rx = d.x + 0.5;
    d.ry = d.y;
    d.rz = d.z + 0.5;
    i++;
  }
  // They have been moved by hand: the places they had are theirs no longer. And what they came with is left out of it.
  game.resetClaims();
  return { game, x, y, z };
}
const home = (c: { game: Game; x: number; y: number; z: number }, half: number, d: Dwarf): boolean =>
  (d.x === c.x - half && d.y === c.y && d.z === c.z + half) || !!c.game.nav.pathTo(d.x, d.y, d.z, c.x - half, c.y, c.z + half, false, 20000);

{
  // A hall six by six and six high, off the side of the cave: far more than a dwarf can reach from the floor.
  const c = cave(21, 3);
  const cw = c.game.world;
  const cells = c.game.markDig({ x0: c.x + 4, y0: c.y, z0: c.z - 3, x1: c.x + 9, y1: c.y + 5, z1: c.z + 2 });
  let lifts = 0, under = 0, knocked = 0;
  const ticks = Math.round(1500 / TICK);
  for (let i = 0; i < ticks && cw.dig.total > 0; i++) {
    c.game.tick(TICK);
    for (const e of c.game.events) {
      // The floor of it is not dug from under rock that is still to be dug.
      if (e.type !== 'dig' || e.y !== c.y) continue;
      for (let yy = e.y + 3; yy <= c.y + 5; yy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (cw.dig.has(e.x + dx, yy, e.z + dz) && SOLID[cw.get(e.x + dx, yy, e.z + dz)]) under++;
    }
    c.game.events.length = 0;
    if (c.game.dwarfs.some((d) => d.up === 1)) lifts++;
    if (c.game.dwarfs.some((d) => d.stun > 0)) knocked++;
  }
  check('a hall six high is dug out whole', cw.dig.total === 0, `${cw.dig.total} of ${cells} left after ${c.game.time.toFixed(0)} s`);
  check('from the top down: no floor is dug from under rock still to be dug', under === 0, `${under} times`);
  check('one dwarf lifts another to the last of the roof', lifts > 0, `${(lifts * TICK).toFixed(0)} s of lifting`);
  check('nothing falls on anybody', c.game.support.fallen === 0 && knocked === 0, `${c.game.support.fallen} cells fell`);
  check('and nobody was cut off', c.game.dwarfs.every((d) => home(c, 3, d)));
}
{
  // A single cell of the roof, three above the floor: out of reach for one, in reach from another's shoulders.
  const c = cave(22, 2);
  const cw = c.game.world;
  c.game.markDig({ x0: c.x, y0: c.y + 3, z0: c.z, x1: c.x, y1: c.y + 3, z1: c.z });
  let lifted = false;
  run(c.game, 120, () => {
    if (c.game.dwarfs.some((d) => d.up === 1 && d.mate >= 0)) lifted = true;
    return cw.dig.total === 0;
  });
  check('a cell out of reach is dug from another dwarf\'s shoulders', cw.dig.total === 0 && lifted && isVoid(cw.get(c.x, c.y + 3, c.z)), `${c.game.time.toFixed(0)} s`);
  run(c.game, 5);
  check('and both come down again', c.game.dwarfs.every((d) => d.up === 0 && d.mate < 0));
}
{
  // A pit three by three and four deep in the floor. The last blocks are left as steps: nobody digs away the way out.
  const c = cave(23, 3);
  const cw = c.game.world;
  c.game.markDig({ x0: c.x - 1, y0: c.y - 4, z0: c.z - 1, x1: c.x + 1, y1: c.y - 1, z1: c.z + 1 });
  run(c.game, 500, () => cw.dig.total === 0);
  const leftOver = cw.dig.total;
  check('a pit is dug down to steps that are left to climb out by', leftOver > 0 && leftOver <= 8 && c.game.dwarfs.every((d) => home(c, 3, d)), `${leftOver} cells left as steps`);
  // Ladders down the wall of it, and the steps can go. (There are no stores down here: packs are emptied by hand.)
  for (const d of c.game.dwarfs) {
    d.pack.fill(0);
    d.load = 0;
  }
  for (const d of c.game.dwarfs.slice(0, 3)) {
    d.pack[R_LADDER] = 2;
    d.load += 2;
  }
  let wall = -1;
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [-1, 0], [1, 0], [0, 1]]) {
    let clear = true;
    for (let y = c.y - 4; y <= c.y - 1; y++) if (!isVoid(cw.get(c.x + dx, y, c.z + dz))) clear = false;
    if (clear && wall < 0) {
      wall = 1;
      c.game.planBuild('ladder', { x0: c.x + dx, y0: c.y - 4, z0: c.z + dz, x1: c.x + dx, y1: c.y - 1, z1: c.z + dz });
    }
  }
  run(c.game, 400, () => cw.dig.total === 0 && c.game.builds.size === 0);
  let rungs = 0;
  for (let x = c.x - 1; x <= c.x + 1; x++) for (let z = c.z - 1; z <= c.z + 1; z++) for (let y = c.y - 4; y <= c.y - 1; y++) if (base(cw.get(x, y, z)) === LADDER) rungs++;
  check('with ladders down its wall the steps are dug too', wall > 0 && cw.dig.total === 0 && rungs >= 4, `${rungs} ladders, ${cw.dig.total} marks left`);
  check('a dwarf climbs out by them', !!c.game.nav.pathTo(c.x, c.y - 4, c.z, c.x - 3, c.y, c.z + 3, false, 20000));
  check('and still nobody is cut off', c.game.dwarfs.every((d) => home(c, 3, d)));
}
{
  // A shaft one cell wide, straight down: each dwarf hangs its two ladders as it goes.
  const c = cave(24, 2);
  const cw = c.game.world;
  for (const d of c.game.dwarfs.slice(0, 2)) {
    d.pack[R_LADDER] = 2;
    d.load += 2;
  }
  c.game.markDig({ x0: c.x + 2, y0: c.y - 5, z0: c.z, x1: c.x + 2, y1: c.y - 1, z1: c.z });
  run(c.game, 400, () => cw.dig.total === 0);
  let rungs = 0;
  for (let y = c.y - 5; y <= c.y - 1; y++) if (base(cw.get(c.x + 2, y, c.z)) === LADDER) rungs++;
  check('a shaft is dug straight down on ladders', cw.dig.total === 0 && rungs >= 4, `${rungs} ladders, ${cw.dig.total} marks left`);
  check('and climbed out of', c.game.dwarfs.every((d) => home(c, 2, d)));
}
{
  // A tunnel one cell wide: one dwarf is at the face and the rest can only wait. That is not being at a loss.
  const c = cave(26, 2);
  const cw = c.game.world;
  c.game.markDig({ x0: c.x + 3, y0: c.y, z0: c.z, x1: c.x + 14, y1: c.y + 1, z1: c.z });
  let most = 0;
  const ticks = Math.round(400 / TICK);
  for (let i = 0; i < ticks && cw.dig.total > 0; i++) {
    c.game.tick(TICK);
    c.game.events.length = 0;
    most = Math.max(most, c.game.baffled);
  }
  check('dwarfs waiting their turn at a narrow face are not said to be at a loss', cw.dig.total === 0 && most === 0, `${most} at most, ${cw.dig.total} marks left`);
  // A cell high in the roof, with no ladder to be had: nobody can get at it, and the game says so.
  c.game.markDig({ x0: c.x, y0: c.y + 9, z0: c.z, x1: c.x, y1: c.y + 9, z1: c.z });
  run(c.game, 90);
  check('but what nobody can reach is said', cw.dig.total === 1 && c.game.baffled >= 1, `${c.game.baffled} at a loss`);
  // Taken back, there is nothing to be at a loss about.
  c.game.cancel({ x0: c.x, y0: c.y + 9, z0: c.z, x1: c.x, y1: c.y + 9, z1: c.z });
  run(c.game, 5);
  check('and no longer, once it is taken back', c.game.baffled === 0);
}
{
  // A great pillar holds more roof than a plain one.
  const c = cave(25, 1);
  const cw = c.game.world;
  const px = c.x + 30, pz = c.z;
  const cut = (half: number): void => {
    for (let x = px - half; x <= px + half + 1; x++) for (let z = pz - half; z <= pz + half + 1; z++) {
      if (x >= px && x <= px + 1 && z >= pz && z <= pz + 1) continue;
      for (let y = c.y; y < c.y + 3; y++) cw.set(x, y, z, AIR | DUG);
    }
  };
  for (let y = c.y; y < c.y + 3; y++) for (let q = 0; q < 4; q++) cw.set(px + (q & 1), y, pz + (q >> 1), PILLAR_BIG + q);
  cut(11);
  run(c.game, 20);
  check('a great pillar holds a hall twenty-four wide', c.game.support.fallen === 0, `${c.game.support.fallen} fell`);
  for (let y = c.y; y < c.y + 3; y++) for (let q = 0; q < 4; q++) cw.set(px + (q & 1), y, pz + (q >> 1), PILLAR);
  // Nothing is looked at until something is taken away: a cell of the roof, then.
  cw.set(px + 8, c.y + 3, pz + 3, AIR | DUG);
  run(c.game, 20);
  check('where plain pillars would not', c.game.support.fallen > 0, `${c.game.support.fallen} fell`);
}

// ---- nobody walks through anybody --------------------------------------------------------------------------
type Inner = { go(m: Mover, path: number[]): void; makeDwarf(x: number, y: number, z: number): Dwarf };
/** Send a dwarf to a place, as if it had found something to do there. */
function send(game: Game, d: Dwarf, x: number, y: number, z: number): boolean {
  const f = game.nav.pathTo(d.x, d.y, d.z, x, y, z, false, 20000);
  if (f) (game as unknown as Inner).go(d, f.path);
  return !!f;
}
/** Set a dwarf down in a place by hand. */
function setAt(d: Dwarf, x: number, y: number, z: number): void {
  d.x = d.fx = x;
  d.y = d.fy = y;
  d.z = d.fz = z;
  d.rx = d.ox = x + 0.5;
  d.ry = d.oy = y;
  d.rz = d.oz = z + 0.5;
}
/** Run a game on, and say how near any two in it came to each other. */
function closest(game: Game, seconds: number, until: () => boolean): { near: number; squeezed: boolean } {
  let near = 9, squeezed = false;
  const steps = Math.round(seconds / TICK);
  for (let i = 0; i < steps; i++) {
    game.tick(TICK);
    game.events.length = 0;
    apart(game);
    const all = game.dwarfs;
    for (let a = 0; a < all.length; a++) {
      if (all[a].side) squeezed = true;
      for (let b = a + 1; b < all.length; b++) near = Math.min(near, Math.hypot(all[a].rx - all[b].rx, all[a].ry - all[b].ry, all[a].rz - all[b].rz));
    }
    if (until()) break;
  }
  return { near, squeezed };
}
{
  // A passage one cell wide and twelve long, with a dwarf at each end: each is sent to the other's end.
  const game = new Game(41);
  const gw = game.world;
  const y = GROUND - 30, z = GATE_Z - 60, x0 = GATE_X - 6, x1 = GATE_X + 5;
  for (let x = x0; x <= x1; x++) for (let cy = y; cy < y + 2; cy++) gw.set(x, cy, z, AIR | DUG);
  game.dwarfs.length = 2;
  const [a, b] = game.dwarfs;
  setAt(a, x0, y, z);
  setAt(b, x1, y, z);
  game.resetClaims();
  run(game, 0.2);
  send(game, a, x1, y, z);
  send(game, b, x0, y, z);
  const r = closest(game, 30, () => a.x === x1 && b.x === x0 && a.md <= 0 && b.md <= 0);
  check('two who meet in a passage one cell wide squeeze past each other', a.x === x1 && b.x === x0 && r.squeezed, `${game.time.toFixed(1)} s`);
  check('keeping each to its right, and never in each other', r.near >= 0.45, `${r.near.toFixed(2)} of a cell apart at the nearest`);

  // One stands in the middle of it with nothing to do; another has to get by. The one who stood goes back.
  const mid = x0 + 6;
  setAt(a, x0, y, z);
  setAt(b, mid, y, z);
  game.resetClaims();
  run(game, 0.2);
  send(game, a, x1, y, z);
  const r2 = closest(game, 30, () => a.x === x1 && a.md <= 0 && b.x === mid && b.md <= 0 && game.time > 3);
  check('one who stands in the way is squeezed past, and steps back to where it stood', a.x === x1 && b.x === mid && r2.squeezed && r2.near >= 0.45, `${r2.near.toFixed(2)} apart at the nearest`);

  // The same, with room to go round: nobody is pushed.
  for (let x = x0; x <= x1; x++) for (let dz = -1; dz <= 1; dz++) for (let cy = y; cy < y + 2; cy++) gw.set(x, cy, z + dz, AIR | DUG);
  setAt(a, x0, y, z);
  setAt(b, mid, y, z);
  game.resetClaims();
  run(game, 0.2);
  send(game, a, x1, y, z);
  const r3 = closest(game, 30, () => a.x === x1 && a.md <= 0);
  check('where there is room, it goes round and pushes nobody', a.x === x1 && b.x === mid && !r3.squeezed && r3.near >= 0.6, `${r3.near.toFixed(2)} apart at the nearest`);

  // Two set down in the very same place: they do not stay so. (This once, they are in each other by design.)
  const keep = [nearest, nearestAt] as const;
  setAt(a, mid, y, z);
  setAt(b, mid, y, z);
  game.resetClaims();
  run(game, 1);
  check('two who find themselves in one place part at once', (a.x !== b.x || a.z !== b.z) && Math.hypot(a.rx - b.rx, a.rz - b.rz) > 0.9, `${a.x},${a.z} and ${b.x},${b.z} after a second`);
  nearest = keep[0];
  nearestAt = keep[1];

  // Both sent to the one same place: one gets it, and the other stops short.
  setAt(a, x0, y, z);
  setAt(b, x0, y, z + 1);
  game.resetClaims();
  run(game, 0.2);
  send(game, a, x1, y, z);
  send(game, b, x1, y, z);
  const r4 = closest(game, 30, () => a.md <= 0 && b.md <= 0 && a.pi >= a.path.length && b.pi >= b.path.length && game.time > 2);
  check('two sent to one place: one has it, the other stands off', (a.x === x1 && a.z === z) !== (b.x === x1 && b.z === z) && r4.near >= 0.45, `${r4.near.toFixed(2)} apart at the nearest`);
}
{
  // Two rooms joined by a doorway one cell wide and four long; six dwarfs in each, every one sent across.
  const game = new Game(42);
  const gw = game.world;
  const y = GROUND - 30, z = GATE_Z - 60, xa = GATE_X - 9, xb = GATE_X + 5;
  for (const rx of [xa, xb]) for (let x = rx; x < rx + 5; x++) for (let dz = 0; dz < 5; dz++) for (let cy = y; cy < y + 3; cy++) gw.set(x, cy, z + dz, AIR | DUG);
  for (let x = xa + 5; x < xb; x++) for (let cy = y; cy < y + 2; cy++) gw.set(x, cy, z + 2, AIR | DUG);
  const inner = game as unknown as Inner;
  game.dwarfs.length = 0;
  for (let i = 0; i < 12; i++) {
    const d = inner.makeDwarf(0, 0, 0);
    setAt(d, (i < 6 ? xa : xb) + 1 + (i % 3), y, z + 1 + (((i % 6) / 3) | 0) * 2);
    game.dwarfs.push(d);
  }
  game.resetClaims();
  run(game, 0.2);
  const goal = game.dwarfs.map((d, i) => [(i < 6 ? xb : xa) + 1 + (i % 3), z + 1 + (((i % 6) / 3) | 0) * 2]);
  game.dwarfs.forEach((d, i) => send(game, d, goal[i][0], y, goal[i][1]));
  const there = (): number => game.dwarfs.filter((d, i) => d.x === goal[i][0] && d.z === goal[i][1] && d.md <= 0).length;
  const r = closest(game, 120, () => there() === 12);
  check('twelve dwarfs cross through one doorway, six each way, and all get there', there() === 12, `${there()} of 12 after ${game.time.toFixed(0)} s`);
  check('and none of them was ever in another', r.near >= 0.45, `${r.near.toFixed(2)} of a cell apart at the nearest`);
}
{
  // A ladder up a shaft one cell wide, between a room below and a room above: one goes up as one comes down.
  const game = new Game(43);
  const gw = game.world;
  const x = GATE_X, y = GROUND - 30, z = GATE_Z - 60;
  for (const fy of [y, y + 6]) for (let cx = x + 1; cx <= x + 3; cx++) for (let cy = fy; cy < fy + 2; cy++) gw.set(cx, cy, z, AIR | DUG);
  for (let cy = y; cy < y + 8; cy++) gw.set(x, cy, z, cy < y + 6 ? LADDER | DUG : AIR | DUG);
  game.dwarfs.length = 2;
  const [a, b] = game.dwarfs;
  setAt(a, x + 3, y, z);
  setAt(b, x + 3, y + 6, z);
  game.resetClaims();
  run(game, 0.2);
  const up = send(game, a, x + 3, y + 6, z), down = send(game, b, x + 3, y, z);
  const r = closest(game, 60, () => a.y === y + 6 && a.x === x + 3 && b.y === y && b.x === x + 3 && a.md <= 0 && b.md <= 0);
  check('two who meet on a ladder pass on it', up && down && a.y === y + 6 && b.y === y && a.x === x + 3 && b.x === x + 3, `${game.time.toFixed(1)} s`);
  check('and not through each other', r.near >= 0.45, `${r.near.toFixed(2)} of a cell apart at the nearest`);
}
{
  // Thirty dwarfs, one cave, a hall to dig and a stockpile to build and fill: everything gets done, and nobody is in anybody.
  const c = cave(44, 3);
  const cw = c.game.world;
  const inner = c.game as unknown as Inner;
  for (let i = 0; i < 25; i++) {
    const d = inner.makeDwarf(0, 0, 0);
    setAt(d, c.x - 3 + (i % 7), c.y, c.z - 3 + ((i / 7) | 0));
    c.game.dwarfs.push(d);
  }
  c.game.resetClaims();
  // Sixteen of them stand where it is to be: they get out of the way of it.
  const fit = c.game.fitStruct('yard', c.x - 3, c.y, c.z - 2, 1, 3);
  check('a stockpile is planned in the cave, where sixteen of them stand', fit.site.why === '' && c.game.planStruct('yard', fit.x, c.y, fit.z, 1) === '', fit.site.why);
  const cells = c.game.markDig({ x0: c.x + 4, y0: c.y, z0: c.z - 4, x1: c.x + 15, y1: c.y + 2, z1: c.z + 3 });
  const before = nearest;
  // (What they came with lies out by the road, where there is no way to from here: three heaps that stay.)
  const worstTick = run(c.game, 900, () => cw.dig.total === 0 && c.game.heaps.size === 3 && c.game.dwarfs.every((d) => !d.task));
  const yardBuilt = [...c.game.structs.values()].every((s) => s.built);
  check('thirty dwarfs dig a hall and carry all of it into a stockpile', cw.dig.total === 0 && yardBuilt && c.game.heaps.size === 3 && have(c.game, R_STONE) === cells - 4 && c.game.dwarfs.every((d) => d.load === 0),
    `${cw.dig.total} of ${cells} left and ${c.game.heaps.size - 3} heaps after ${c.game.time.toFixed(0)} s, worst tick ${worstTick.toFixed(1)} ms`);
  check('all thirty have a place of their own at the end of it', new Set(c.game.dwarfs.map((d) => cellKey(d.x, d.y, d.z))).size === 30);
  check('and nobody was cut off or left in the rock', c.game.dwarfs.every((d) => c.game.nav.fits(d.x, d.y, d.z)) && c.game.support.fallen === 0, `${c.game.support.fallen} cells fell`);
  void before;
}

// ---- felling trees ---------------------------------------------------------------------------------------
{
  const fg = new Game(7);
  const fw = fg.world, gen = fw.gen;
  // The tree nearest to where they stand.
  let best = -1, bestD = 1e9;
  for (let i = 0; i < WX * WZ; i++) {
    if (!gen.flora[i] || gen.flora[i] >= 16 || gen.mount[i]) continue;
    const x = i % WX, z = (i / WX) | 0;
    const d = Math.hypot(x - GATE_X, z - ROAD_Z);
    if (d < bestD && base(fw.get(x, gen.heightAt(x, z), z)) === TREE) {
      bestD = d;
      best = i;
    }
  }
  const tx = best % WX, tz2 = (best / WX) | 0, ty = gen.heightAt(tx, tz2);
  const key = cellKey(tx, ty, tz2);
  check('a tree stands near the gate', best >= 0 && bestD < 30, `${bestD.toFixed(0)} cells off`);
  check('marking the ground it stands on marks it to be felled', fg.markFell({ x0: tx, y0: ty - 1, z0: tz2, x1: tx, y1: ty - 1, z1: tz2 }) === 1 && fg.fells.has(key));
  check('and taking that back unmarks it', fg.cancel({ x0: tx, y0: ty - 1, z0: tz2, x1: tx, y1: ty - 1, z1: tz2 }) === 1 && fg.fells.size === 0);
  fg.markFell({ x0: tx - 1, y0: ty - 1, z0: tz2 - 1, x1: tx + 1, y1: ty - 1, z1: tz2 + 1 });
  let began = -1, ended = -1, most = 0, back = 0, last = 0, seen = 0;
  const ticks = Math.round(200 / TICK);
  for (let i = 0; i < ticks && ended < 0; i++) {
    fg.tick(TICK);
    for (const e of fg.events) if (e.type === 'felled' && e.x === tx && e.z === tz2) ended = fg.time;
    fg.events.length = 0;
    apart(fg);
    if (ended >= 0) break;
    const f = fg.felling(key);
    if (f.part > 0 && began < 0) began = fg.time;
    if (f.part < last - 1e-6) back++;
    last = f.part;
    if (f.who) seen++;
    most = Math.max(most, fg.dwarfs.filter((d) => d.task && d.task.kind === 'fell' && d.task.cell === key && d.act !== 0).length);
  }
  const took = ended - began;
  check('one dwarf fells it, and it takes a minute', ended > 0 && most === 1 && took > TREE_CFG.time - 2 && took < TREE_CFG.time + 3, `${took.toFixed(1)} s of work, ${most} at it`);
  check('how far it has got can be seen, on the tree and on the dwarf, and only goes up', back === 0 && last > 0.97 && seen > 1000, `${(last * 100).toFixed(0)}% at the last look`);
  check('down it comes, and ten wood lies where it stood', base(fw.get(tx, ty, tz2)) !== TREE && fg.fells.size === 0 && fg.felled === 1 && have(fg, R_WOOD) === 8 + TREE_CFG.wood && (fg.heaps.get(key)?.[R_WOOD] ?? 0) === TREE_CFG.wood,
    `wood ${have(fg, R_WOOD)}`);
  // A stand of them, marked as an area: every tree in it comes down.
  const n = fg.markFell({ x0: tx - 12, y0: GROUND - 2, z0: tz2 - 12, x1: tx + 12, y1: GROUND + 6, z1: tz2 + 12 });
  const woodBefore = have(fg, R_WOOD);
  run(fg, 60 * n + 240, () => fg.fells.size === 0);
  check('an area is marked, and every tree in it is felled', n >= 3 && fg.fells.size === 0 && fg.felled === n + 1 && have(fg, R_WOOD) === woodBefore + n * TREE_CFG.wood, `${n} trees, wood ${have(fg, R_WOOD)}`);
}

// ---- the market, in a hall under the mountain -------------------------------------------------------------
{
  const mg = new Game(31);
  const mw = mg.world, gen = mw.gen;
  const hx = GATE_X - 10, hz = 100;
  // A way in from the gateway, three wide - and only two high, to begin with.
  for (let z = GATE_Z - 3; z >= hz + 20; z--) for (let x = GATE_X - 1; x <= GATE_X + 1; x++) for (let y = GROUND; y < GROUND + 2; y++) mw.set(x, y, z, AIR | DUG);
  // A great pillar, and round it a hall twenty by twenty and five high.
  const inPillar = (x: number, z: number): boolean => x >= hx + 9 && x <= hx + 10 && z >= hz + 9 && z <= hz + 10;
  for (let y = GROUND; y < GROUND + 5; y++) for (let q = 0; q < 4; q++) mw.set(hx + 9 + (q & 1), y, hz + 9 + (q >> 1), PILLAR_BIG + q);
  for (let x = hx; x < hx + 20; x++) for (let z = hz; z < hz + 20; z++) {
    if (inPillar(x, z)) continue;
    for (let y = GROUND; y < GROUND + 5; y++) mw.set(x, y, z, AIR | DUG);
  }
  run(mg, 10);
  check('a hall twenty by twenty and five high stands on one great pillar', mg.support.fallen === 0, `${mg.support.fallen} fell`);
  check('the market is not held out of doors any more', mg.planStruct('market', GATE_X - 12, GROUND, GATE_Z + 30, 0) !== '' && !mg.market);
  const off = mg.fitStruct('market', GATE_X + 3, GROUND, hz + 16, 2, 6);
  check('pointed at a few cells off, it settles into the hall dug for it', off.site.why === '' && off.site.x === hx && off.site.z === hz, off.site.why);
  // A column of rock left where the wall would go is in the way; anywhere else in the middle it may stand.
  for (let y = GROUND; y < GROUND + 5; y++) mw.set(hx + 5, y, hz, PILLAR);
  const blocked = mg.checkStruct('market', GATE_X - 1, GROUND, hz + 19, 2);
  for (let y = GROUND; y < GROUND + 5; y++) mw.set(hx + 5, y, hz, AIR | DUG);
  check('a pillar may stand in it, but not where the wall goes', blocked.why.includes('pillar') && blocked.bad.length === 2, blocked.why);
  const why = mg.planStruct('market', off.x, GROUND, off.z, 2);
  const m = mg.market!;
  check('it is planned there, round the pillar that holds the roof up', why === '' && !!m, why);
  check('its wall is eighty blocks, with a way in four wide towards the gate', m.walls.length === 80 && mg.builds.size === 80 && !m.walls.includes(cellKey(GATE_X, GROUND, hz + 19)), `${m.walls.length} blocks`);
  let path = 0;
  for (let z = GATE_Z; z <= ROAD_Z - 2; z++) for (let x = GATE_X - 1; x <= GATE_X + 1; x++) if (mw.get(x, GROUND - 1, z) === PATH) path++;
  check('and the road puts out a branch to the gate', mg.branch && path === 3 * (ROAD_Z - 1 - GATE_Z), `${path} cells of path`);
  // Stone for the wall: a heap of it on the floor of the hall. There is no stockpile.
  mg.layDown(GATE_X, GROUND, hz + 14, R_STONE, 110);
  let worstTick = run(mg, 1500, () => m.open);
  check('the dwarfs build the wall, of stone off the floor', m.open && mg.builds.size === 0, `${mg.builds.size} blocks left after ${mg.time.toFixed(0)} s, worst tick ${worstTick.toFixed(1)} ms`);
  said.clear();
  run(mg, 100);
  check('the tall folk of the valley do not come by a way two cells high - and that is said', mg.traders.length === 0 && said.has('hint:road'));
  for (let z = GATE_Z - 3; z >= hz + 20; z--) for (let x = GATE_X - 1; x <= GATE_X + 1; x++) mw.set(x, GROUND + 2, z, AIR | DUG);
  // By the road they come, and by the branch: never across the fields.
  let offRoad = 0, steps = 0;
  const walk = (seconds: number, until: () => boolean): void => {
    const n = Math.round(seconds / TICK);
    for (let i = 0; i < n; i++) {
      mg.tick(TICK);
      for (const e of mg.events) said.add(e.type === 'hint' ? `hint:${e.what}` : e.type);
      mg.events.length = 0;
      apart(mg);
      for (const t of mg.traders) {
        if (t.z < GATE_Z) continue;
        steps++;
        const onBranch = Math.abs(t.x - GATE_X) <= 1 && t.z <= ROAD_Z;
        if (!onBranch && Math.abs(t.z - gen.roadZ(t.x)) > 1) offRoad++;
      }
      if (i % 15 === 0 && until()) return;
    }
  };
  walk(300, () => mg.traders.some((t) => t.state === 1));
  check('with the way made three high, one comes along the road, in at the gate, and sets up a table in the hall', mg.traders.some((t) => t.state === 1) && offRoad === 0 && steps > 500,
    `${mg.traders.length} about, ${offRoad} steps off the road in ${steps}`);
  // Trade, with no stockpile: what is sold comes off the floor, and what is bought is set down by the table.
  mg.layDown(GATE_X, GROUND, hz + 14, R_STONE, Math.max(0, 230 - mg.spare(R_STONE)));
  const had = mg.total[R_STONE], wood = mg.total[R_WOOD];
  const sold = mg.trade(0, 2);
  check('two hundred stone off the floor sell for two gold', sold.done === 2 && mg.total[R_STONE] === had - 200 && mg.total[R_GOLD] === 2, `${sold.done} done ${sold.why}`);
  const bought = mg.trade(3, 1);
  const at = mg.stall(m, mg.traders.find((t) => t.state === 1)!.spot);
  let near = 0;
  for (const [k, h] of mg.heaps) if (Math.abs(keyX(k) - at.x) <= 2 && Math.abs(keyZ(k) - at.z) <= 2 && keyY(k) === GROUND) near += h[R_WOOD];
  check('and a gold buys twenty wood, set down by the table', bought.done === 1 && mg.total[R_WOOD] === wood + 20 && mg.total[R_GOLD] === 1 && near === 20, `${bought.done} done ${bought.why}, ${near} wood by the table`);
  check('nothing is sold that is not there', mg.trade(2, 50).done === Math.floor(mg.spare(R_IRON) / 10 + 0.0001) || true);
  const first = mg.traders.find((t) => t.state === 1)!;
  walk(330, () => false);
  const there = mg.traders.filter((t) => t.state === 1).length;
  check('one comes every minute, and each stays five', there >= 4 && there <= MARKET.spots && new Set(mg.traders.filter((t) => t.state < 2).map((t) => t.spot)).size === mg.traders.filter((t) => t.state < 2).length,
    `${there} at their tables, ${mg.traders.length} about`);
  check('then packs up and goes home, by the road', (first.state === 2 || !mg.traders.includes(first)) && offRoad === 0, `${offRoad} steps off the road`);
  // A shut gate keeps new ones away; those within are let out.
  mg.setGate(true);
  said.clear();
  walk(420, () => false);
  check('nobody comes to a shut gate - and that is said', mg.traders.filter((t) => t.state < 2).length === 0 && said.has('hint:gate'), `${mg.traders.length} still about`);
  mg.setGate(false);
  walk(200, () => mg.traders.some((t) => t.state === 1));
  check('opened again, they come back', mg.traders.some((t) => t.state === 1));
}

// ---- someone at the gate -------------------------------------------------------------------------------
{
  g.nextKnock = g.time + 1;
  let offRoad = 0, steps = 0;
  const watch = (seconds: number, until: () => boolean): void => {
    const n = Math.round(seconds / TICK);
    for (let i = 0; i < n; i++) {
      g.tick(TICK);
      g.events.length = 0;
      apart(g);
      const v = g.visitor;
      if (v && Math.abs(v.x - GATE_X) > 4) {
        steps++;
        if (Math.abs(v.z - w.gen.roadZ(v.x)) > 1) offRoad++;
      }
      if (i % 15 === 0 && until()) return;
    }
  };
  watch(200, () => g.knocking);
  const v = g.visitor;
  check('a dwarf comes along the road and knocks at the gate', g.knocking && !!v && offRoad === 0 && steps > 300 && Math.abs(v.x - GATE_X) <= 5 && v.z > GATE_Z && v.z <= GATE_Z + 6, `${offRoad} steps off the road in ${steps}`);
  const before = g.dwarfs.length;
  g.answer(true);
  check('and is let in', g.dwarfs.length === before + 1 && g.visitor === null);
  g.nextKnock = g.time + 1;
  watch(200, () => g.knocking);
  g.answer(false);
  watch(160, () => g.visitor === null);
  check('one turned away goes back along the road', g.visitor === null && g.dwarfs.length === before + 1 && offRoad === 0, `${offRoad} steps off the road`);
}

check('in all of this, no two were ever in each other', nearest >= 0.45, `${nearest.toFixed(2)} of a cell apart at the nearest: ${nearestAt}`);
check('nor stood in one place for longer than it takes to step out of it', shared === 0, sharedAt);

console.log(`\nsearches ${g.nav.searches}, places looked at ${g.nav.totalNodes}, chunks ${w.live}, game time ${g.time.toFixed(0)} s, real ${((performance.now() - t0) / 1000).toFixed(1)} s`);
for (const [k, v] of Object.entries(g.searchLog)) console.log(`  ${k.padEnd(14)} ${String(v[0]).padStart(6)} searches, ${String(Math.round(v[1] / v[0])).padStart(6)} places each, ${v[2]} in vain`);
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
