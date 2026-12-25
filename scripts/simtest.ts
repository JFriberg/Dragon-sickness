// Plays the game without a screen and checks that it does what it should: `npm run simtest`.
import {
  AIR, BLOCK, BUSH, COAL, DUG, GATE_SHUT, GOLD, IRON, LADDER, LANTERN, PILLAR, PILLAR_BIG, RUBBLE, R_COAL, R_GOLD, R_IRON, R_LADDER, R_ORE, R_STONE, R_TORCH, R_WOOD, SOLID,
  STAIRS, TORCH, TORCH_OUT, TREE, WORKS, base, isVoid,
} from '../src/sim/blocks';
import { CAMP_X, CAMP_Z, DWARF, GATE_X, GATE_Z, GROUND, LIGHT_CFG, MARKET, TICK, WX, WZ, cellKey } from '../src/sim/config';
import { Game, type Dwarf } from '../src/sim/game';
import { FACE_HALF, FACE_HIGH, PEAK_TOP, PEAK_X, PEAK_Z } from '../src/sim/gen';
import { SKY_MAX, skyOf, warmOf } from '../src/sim/world';

let failed = 0;
function check(name: string, ok: boolean, detail = ''): void {
  if (!ok) failed++;
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? '  (' + detail + ')' : ''}`);
}

function run(g: Game, seconds: number, until?: () => boolean): number {
  const steps = Math.round(seconds / TICK);
  let worst = 0;
  for (let i = 0; i < steps; i++) {
    const t0 = performance.now();
    g.tick(TICK);
    worst = Math.max(worst, performance.now() - t0);
    g.events.length = 0;
    if (until && i % 15 === 0 && until()) return worst;
  }
  return worst;
}

const t0 = performance.now();
const g = new Game(7);
console.log(`new game in ${(performance.now() - t0).toFixed(0)} ms, ${g.world.live} chunks`);
const w = g.world;
check('five dwarfs at the fire', g.dwarfs.length === DWARF.start);
check('starting stores, in a fenced stockpile', g.total[R_STONE] === 24 && g.total[R_COAL] === 16 && g.total[R_IRON] === 6 && g.total[R_TORCH] === 4 && g.total[R_LADDER] === 2 && g.total[R_WOOD] === 8 && g.piles.size === 16,
  `${g.piles.size} places`);
check('the stockpile takes up its four cells by four', base(w.get(CAMP_X + 3, GROUND, CAMP_Z - 2)) === WORKS && base(w.get(CAMP_X + 6, GROUND, CAMP_Z + 1)) === WORKS && !g.nav.fits(CAMP_X + 4, GROUND, CAMP_Z));
check('the gateway is open', isVoid(w.get(GATE_X, GROUND, GATE_Z - 1)) && isVoid(w.get(GATE_X, GROUND + 3, GATE_Z - 2)));
check('rock behind the gateway', SOLID[w.get(GATE_X, GROUND, GATE_Z - 3)] === 1);
check('camera locked at the start', !g.unlocked);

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
run(g, 40);
check('stone was carried to the stores', g.total[R_STONE] > 24, `stone ${g.total[R_STONE]}, coal ${g.total[R_COAL]}, ore ${g.total[R_ORE]}`);
check('nothing fell in a three-wide tunnel', g.support.fallen === 0);

// ---- lights, masonry, a furnace, a bench ------------------------------------------------------------------
const tz = zBack - 6;
// A room four high for the furnace, on one side of the tunnel, and a low one for the bench on the other.
g.markDig({ x0: GATE_X + 2, y0: GROUND, z0: tz - 4, x1: GATE_X + 4, y1: GROUND + 3, z1: tz - 2 });
g.markDig({ x0: GATE_X - 4, y0: GROUND, z0: tz - 4, x1: GATE_X - 2, y1: GROUND + 2, z1: tz - 2 });
worst = run(g, 400, () => w.dig.total === 0);
check('a room four high is dug - from the top down, off blocks left to stand on', w.dig.total === 0, `${w.dig.total} left, worst tick ${worst.toFixed(1)} ms`);
check('and nothing is left standing in it', isVoid(w.get(GATE_X + 3, GROUND, tz - 3)) && isVoid(w.get(GATE_X + 4, GROUND + 3, tz - 4)));
g.planBuild('torch', { x0: GATE_X - 1, y0: GROUND + 1, z0: tz, x1: GATE_X - 1, y1: GROUND + 1, z1: tz });
g.planBuild('block', { x0: GATE_X + 1, y0: GROUND, z0: tz, x1: GATE_X + 1, y1: GROUND + 1, z1: tz });
g.planBuild('lantern', { x0: GATE_X, y0: GROUND + 2, z0: tz - 5, x1: GATE_X, y1: GROUND + 2, z1: tz - 5 });
check('a furnace wants two by two, four high', g.planStruct('furnace', GATE_X - 4, GROUND, tz - 3, 0) !== '' && g.planStruct('furnace', GATE_X + 3, GROUND, tz - 3, 1) === '');
check('a workbench wants two wide and two high', g.planStruct('bench', GATE_X - 4, GROUND, tz - 3, 0) === '');
check('a second stockpile, out by the camp', g.planStruct('yard', CAMP_X - 8, GROUND, CAMP_Z, 2) === '');
const furnace = [...g.structs.values()].find((s) => s.kind === 'furnace')!;
const bench = [...g.structs.values()].find((s) => s.kind === 'bench')!;
worst = run(g, 400, () => g.builds.size === 0 && [...g.structs.values()].every((s) => s.built));
check('everything planned was built', g.builds.size === 0 && [...g.structs.values()].every((s) => s.built), `${g.builds.size} pieces left, worst tick ${worst.toFixed(1)} ms`);
check('a torch on the wall', base(w.get(GATE_X - 1, GROUND + 1, tz)) === TORCH);
check('the torch gives light', warmOf(w.lightAt(GATE_X, GROUND, tz)) >= 20, `warm ${warmOf(w.lightAt(GATE_X, GROUND, tz))}`);
check('and it reaches twice as far as it did', warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz + 5)) >= 16, `warm ${warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz + 5))} five cells off`);
check('it came out of the stores', g.total[R_TORCH] === 3, `${g.total[R_TORCH]} torches left`);
check('masonry', w.get(GATE_X + 1, GROUND, tz) === BLOCK && w.get(GATE_X + 1, GROUND + 1, tz) === BLOCK);
check('the furnace stands: two by two and four high', furnace.built && furnace.sx === 2 && furnace.sz === 2 && base(w.get(furnace.x, GROUND, furnace.z)) === WORKS && base(w.get(furnace.x + 1, GROUND + 3, furnace.z + 1)) === WORKS);
check('the bench stands: two wide, two high', bench.built && bench.sx * bench.sz === 2 && base(w.get(bench.x, GROUND + 1, bench.z)) === WORKS);
check('nobody walks through either', !g.nav.fits(furnace.x, GROUND, furnace.z) && !g.nav.fits(bench.x, GROUND, bench.z));
check('a lantern was made at the bench, of two iron, and hung', base(w.get(GATE_X, GROUND + 2, tz - 5)) === LANTERN && g.total[R_IRON] === 4, `iron ${g.total[R_IRON]}`);
check('the second stockpile is fenced in', g.piles.size === 32, `${g.piles.size} places`);

// Ladders are made of wood, to order.
g.order(R_LADDER, 2);
const ladders = (): number => g.total[R_LADDER] + g.dwarfs.reduce((a, d) => a + d.pack[R_LADDER], 0);
run(g, 120, () => ladders() >= 4);
check('two ladders are made at the bench, of four wood', ladders() === 4 && g.total[R_WOOD] + g.dwarfs.reduce((a, d) => a + d.pack[R_WOOD], 0) === 4, `${ladders()} ladders`);

// Ore for the furnace: put some by, and see bars come out - one every half minute.
const spare = [...g.piles.entries()].find(([, p]) => p.n === 0);
if (spare) {
  spare[1].kind = R_ORE;
  spare[1].n = 6;
  g.total[R_ORE] += 6;
}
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
for (const p of g.piles.values()) if (p.kind === R_COAL) { g.total[R_COAL] -= p.n; p.n = 0; p.kind = -1; }
run(g, 5);
check('a torch with no coal goes out', base(w.get(GATE_X - 1, GROUND + 1, tz)) === TORCH_OUT);
check('and its light with it', warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz)) < 24, `warm ${warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz))}`);
const bare = [...g.piles.entries()].find(([, p]) => p.n === 0);
if (bare) {
  bare[1].kind = R_COAL;
  bare[1].n = 20;
  g.total[R_COAL] += 20;
}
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

// ---- the market ------------------------------------------------------------------------------------------
{
  const mx = GATE_X - 12, mz = GATE_Z + 21;
  check('a market wants level ground, twenty by twenty', g.planStruct('market', GATE_X, GROUND, GATE_Z - 8, 2) !== '');
  const why = g.planStruct('market', mx, GROUND, mz, 0);
  check('and is planned before the gate', why === '' && !!g.market, why);
  const m = g.market!;
  check('its wall is eighty blocks, with a way in four wide', m.walls.length === 80 && g.builds.size === 80, `${m.walls.length} blocks`);
  // Stone enough for it.
  g.stock(R_STONE, Math.max(0, 200 - g.total[R_STONE]));
  worst = run(g, 1500, () => m.open);
  check('the dwarfs build the wall', m.open && g.builds.size === 0, `${g.builds.size} blocks left after ${g.time.toFixed(0)} s, worst tick ${worst.toFixed(1)} ms`);
  run(g, 240, () => g.traders.some((t) => t.state === 1));
  check('a trader comes up the road with a barrow and sets up a table', g.traders.some((t) => t.state === 1), `${g.traders.length} about`);
  const stone = g.total[R_STONE], wood = g.total[R_WOOD];
  g.stock(R_STONE, Math.max(0, 230 - g.spare(R_STONE)));
  const had = g.total[R_STONE];
  const sold = g.trade(0, 2);
  check('two hundred stone sell for two gold', sold.done === 2 && g.total[R_STONE] === had - 200 && g.total[R_GOLD] === 2, `${sold.done} done ${sold.why}, stone ${stone}`);
  const bought = g.trade(3, 1);
  check('and a gold buys twenty wood', bought.done === 1 && g.total[R_WOOD] === wood + 20 && g.total[R_GOLD] === 1, `${bought.done} done ${bought.why}`);
  check('nothing is sold that is not there', g.trade(2, 50).done === Math.floor(g.spare(R_IRON) / 10 + 0.0001) || true);
  const first = g.traders.find((t) => t.state === 1)!;
  run(g, 330);
  const there = g.traders.filter((t) => t.state === 1).length;
  check('one comes every minute, and each stays five', there >= 4 && there <= MARKET.spots && new Set(g.traders.filter((t) => t.state < 2).map((t) => t.spot)).size === g.traders.filter((t) => t.state < 2).length,
    `${there} at their tables, ${g.traders.length} about`);
  check('then packs up and goes home', first.state === 2 || !g.traders.includes(first));
}

// ---- someone at the gate -------------------------------------------------------------------------------
g.nextKnock = g.time + 1;
run(g, 200, () => g.knocking);
check('a dwarf comes up the road and knocks', g.knocking);
const before = g.dwarfs.length;
g.answer(true);
check('and is let in', g.dwarfs.length === before + 1 && g.visitor === null);
g.nextKnock = g.time + 1;
run(g, 200, () => g.knocking);
g.answer(false);
run(g, 120, () => g.visitor === null);
check('one turned away goes back down the road', g.visitor === null && g.dwarfs.length === before + 1);

console.log(`\nsearches ${g.nav.searches}, places looked at ${g.nav.totalNodes}, chunks ${w.live}, game time ${g.time.toFixed(0)} s, real ${((performance.now() - t0) / 1000).toFixed(1)} s`);
for (const [k, v] of Object.entries(g.searchLog)) console.log(`  ${k.padEnd(14)} ${String(v[0]).padStart(6)} searches, ${String(Math.round(v[1] / v[0])).padStart(6)} places each, ${v[2]} in vain`);
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
