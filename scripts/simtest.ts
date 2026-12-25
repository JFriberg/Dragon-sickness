// Plays the game without a screen and checks that it does what it should: `npm run simtest`.
import { AIR, BLOCK, BUSH, COAL, DUG, FURNACE, GATE_SHUT, GOLD, IRON, PILLAR, RUBBLE, R_COAL, R_IRON, R_ORE, R_STONE, SOLID, STAIRS, TORCH, TORCH_OUT, TREE, base, isVoid } from '../src/sim/blocks';
import { DWARF, GATE_X, GATE_Z, GROUND, LIGHT_CFG, TICK, WX, WZ, cellKey } from '../src/sim/config';
import { Game } from '../src/sim/game';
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
check('starting stores', g.total[R_STONE] === 24 && g.total[R_COAL] === 16 && g.total[R_IRON] === 6 && g.piles.size === 9);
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

// ---- lights, masonry, a furnace -------------------------------------------------------------------------
const tz = zBack - 6;
g.planBuild('torch', { x0: GATE_X - 1, y0: GROUND + 1, z0: tz, x1: GATE_X - 1, y1: GROUND + 1, z1: tz });
g.planBuild('block', { x0: GATE_X + 1, y0: GROUND, z0: tz, x1: GATE_X + 1, y1: GROUND + 1, z1: tz });
g.planBuild('furnace', { x0: GATE_X + 1, y0: GROUND, z0: tz - 3, x1: GATE_X + 1, y1: GROUND, z1: tz - 3 });
g.planBuild('lantern', { x0: GATE_X, y0: GROUND + 2, z0: tz - 5, x1: GATE_X, y1: GROUND + 2, z1: tz - 5 });
g.addStockpile({ x0: GATE_X - 1, y0: GROUND, z0: zBack - 12, x1: GATE_X + 1, y1: GROUND, z1: zBack - 9 });
worst = run(g, 240, () => g.builds.size === 0);
check('everything planned was built', g.builds.size === 0, `${g.builds.size} left, worst tick ${worst.toFixed(1)} ms`);
check('a torch on the wall', base(w.get(GATE_X - 1, GROUND + 1, tz)) === TORCH);
check('the torch gives light', warmOf(w.lightAt(GATE_X, GROUND, tz)) >= 20, `warm ${warmOf(w.lightAt(GATE_X, GROUND, tz))}`);
check('and it reaches twice as far as it did', warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz + 5)) >= 16, `warm ${warmOf(w.lightAt(GATE_X - 1, GROUND + 1, tz + 5))} five cells off`);
check('masonry', w.get(GATE_X + 1, GROUND, tz) === BLOCK && w.get(GATE_X + 1, GROUND + 1, tz) === BLOCK);
check('a furnace', w.get(GATE_X + 1, GROUND, tz - 3) === FURNACE && g.furnaces.size === 1);
check('iron was spent', g.total[R_IRON] === 6 - 3, `iron ${g.total[R_IRON]}`);

// Ore for the furnace: put some by, and see bars come out.
const spare = [...g.piles.entries()].find(([, p]) => p.n === 0);
if (spare) {
  spare[1].kind = R_ORE;
  spare[1].n = 6;
  g.total[R_ORE] += 6;
}
const ironBefore = g.total[R_IRON];
run(g, 150, () => g.total[R_IRON] >= ironBefore + 3);
check('the furnace makes iron', g.total[R_IRON] >= ironBefore + 3, `iron ${ironBefore} -> ${g.total[R_IRON]}`);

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
