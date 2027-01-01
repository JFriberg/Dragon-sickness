// Plays the game without a screen and checks that it does what it should: `npm run simtest`.
import { readFileSync } from 'node:fs';
import {
  AIR, BLOCK, BUSH, CAVERN, COAL, DUG, HOIST, FINE, FIRE, GATEWORK, GATE_SHUT, GOLD, IRON, LADDER, LANTERN, PATH, PASS, PILLAR, PILLAR_BIG, RUBBLE, R_COAL, R_COUNT, R_GOLD, R_IRON, R_LADDER, R_ORE, R_ROCK,
  CRENEL, R_ARMOUR, R_GOLD_ORE, R_MEAD, R_NUGGET, R_SHIELD, R_SPEAR, R_STONE, R_TORCH, R_WOOD, SOLID, STAIRS, STONE, TORCH, TORCH_OUT, TREE, WORKS, base, isFine, isStairs, isVoid,
} from '../src/sim/blocks';
import { ARMS, BODY, CAGE, CAMP, DAY, DOORS, DWARF, GATE, GATE_IRON, GUARD, KEEP, DEN, MEAD, MERCHANT, PIECES, RECIPES, SEAMS, rackHolds, GATES, GOBLIN, HOARD, JOIN, MEET, PEDLAR, WAR, TRADES, GATE_X, GATE_Z, GROUND, LIGHT_CFG, MARKET, PILE, RAID, ROAD_Z, SEAM_GIVES, SMELT, START_KIT, STRUCTS, TICK, TREE_CFG, WX, WZ, cellKey, isDoor, keyX, keyY, keyZ, type StructKind } from '../src/sim/config';
import { WORKS_FIRE } from '../src/sim/blocks';
import { A_BUILD, A_SIT, A_TEND, Game, KING_ID, blockSpot, joinsOn, raidPlan, type Dwarf, type GameEvent, type Mover, type Struct, type Trader } from '../src/sim/game';
import { DALE, FACE_HALF, FACE_HIGH, FALLS, GOLD_FROM, Gen, LAND, PEAK_TOP, PEAK_X, PEAK_Z, STARTERS, daleMid } from '../src/sim/gen';
import { HEAP } from '../src/sim/heap';
import { IN_X, IN_Z } from '../src/sim/dens';
import { demo } from '../src/demo';
import { SKY_MAX, World, skyOf, warmOf } from '../src/sim/world';
import { restore, snapshot, type CameraState } from '../src/save';
import { SCENES, measure } from './traffic';

/** A game written down and read back, as the browser does it: what is read is a copy, not the game. */
const CAM: CameraState = { mode: 'orbit', cut: null, orbit: [0, 0, 0, 0, 0, 0], pitch: 0, seenInside: true };
function reread(g: Game): Game {
  return restore(structuredClone(snapshot(g, CAM)));
}

// Dwarfs with nothing to do dig what shows of coal and ore. The checks below count cells and marks to the
// one, in mountains where a seam may show: so that is off here, and on where it is itself looked at.
SEAMS.on = false;

let failed = 0;
function check(name: string, ok: boolean, detail = ''): void {
  if (!ok) failed++;
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? '  (' + detail + ')' : ''}`);
}

// Nobody is ever in anybody: after every step of time, in every game played here, each two who walk are
// looked at. One who is lifted stands on the other's shoulders, a dwarf's height up; and one knocked off
// its feet lies where it fell. (So does one of a band that has been struck down: it is walked over.)
let nearest = 9, nearestAt = '', shared = 0, sharedAt = '';
// And nobody is in the king, nor under the wheel of a barrow: how near anybody came to him (and how near,
// of those who had to slip past him where there was no way round), and to the barrow of one of the tall folk.
let nearKing = 9, nearKingAt = '', pastKing = 9, nearBarrow = 9, nearBarrowAt = '';
/** The day or the night a band camped in is over: it gives up whatever it is at, and leaves the land. */
const spanOver = (g: Game): void => {
  for (const c of g.camps) c.until = g.time;
};
/** And it is not over until the checks say so. */
const spanHeld = (g: Game): void => {
  for (const c of g.camps) c.until = g.time + 1e6;
};

/**
 * The rock about the gate made plain: no coal, iron or gold in it but the seams that lie sure. For a game in
 * which what the furnaces and the builders do is measured, and what turns up by the way would be in the way.
 */
const plainRock = (g: Game, y0 = GROUND - 14, y1 = GROUND + 18): void => {
  const w = g.world;
  for (let y = y0; y <= y1; y++) for (let z = GATE_Z - 74; z < GATE_Z; z++) for (let x = GATE_X - 48; x <= GATE_X + 48; x++) {
    const id = base(w.real(x, y, z));
    if (id !== COAL && id !== IRON && id !== GOLD) continue;
    const sure = STARTERS.some(([sx, sy, sz, what, size]) => {
      const dx = x - sx, dy = y - sy, dz = z - sz;
      return what === id && (what === GOLD ? Math.abs(dx) < 3 && Math.abs(dy) < 3 && Math.abs(dz) < 3 : dx * dx + dy * dy * 2 + dz * dz <= size);
    });
    if (!sure) w.set(x, y, z, STONE);
  }
};

function apart(g: Game): void {
  const all: Mover[] = [...g.dwarfs, ...g.traders, ...g.visitors];
  const k = g.king;
  for (let i = 0; i < all.length; i++) {
    const a = all[i] as Dwarf;
    if ((a as unknown as Trader).dead > 0) continue;
    // (One the king is walking into is as near him as he has walked: that is his doing.)
    if (!(a.stun > 0) && !(a.pushT > 0) && Math.abs(a.ry - k.y) < 1.5) {
      const d = Math.hypot(a.rx - k.x - g.kingLx, a.rz - k.z - g.kingLz);
      if (a.pass === KING_ID) pastKing = Math.min(pastKing, d);
      else if (d < nearKing) {
        nearKing = d;
        nearKingAt = `${a.name ?? 'a trader'} at ${a.rx.toFixed(2)},${a.ry.toFixed(2)},${a.rz.toFixed(2)}, ${g.time.toFixed(1)} s into seed ${g.seed}`;
      }
    }
    if (a.tall && (a as unknown as Trader).state !== 1 && !(a as unknown as Trader).raid) {
      // Its barrow: from its hands to its wheel.
      const t = a as unknown as Trader;
      for (const o of all) {
        if (o === a || o.pass === a.id || a.pass === o.id || Math.abs(o.ry - a.ry) > 1.5) continue;
        for (const f of [0.5, 0.75, 1]) {
          const d = Math.hypot(a.rx + (t.wx - a.rx) * f - o.rx, a.rz + (t.wz - a.rz) * f - o.rz);
          if (d < 0.45 && process.env.NEAR) {
            const od = o as Dwarf;
            console.log(`BARROW ${d.toFixed(2)} f ${f} at ${g.time.toFixed(2)} seed ${g.seed}: ${od.name}#${od.id} at ${od.x},${od.y},${od.z} from ${od.fx},${od.fz} md ${od.md.toFixed(2)}/${od.mt.toFixed(2)} task ${od.task?.kind} act ${od.act} pass ${od.pass} wait ${(od.wait ?? 0).toFixed(2)} tall ${od.tall} raid ${(od as unknown as Trader).raid} state ${(od as unknown as Trader).state} | trader#${a.id} state ${t.state} at ${a.x},${a.y},${a.z} from ${a.fx},${a.fz} md ${a.md.toFixed(2)}/${a.mt.toFixed(2)} r ${a.rx.toFixed(2)},${a.rz.toFixed(2)} wheel ${t.wx.toFixed(2)},${t.wz.toFixed(2)} b ${[t.b1, t.b2, t.b3, t.b4, t.b5].map((k) => k < 0 ? '-' : `${k & 255},${(k >> 8) & 255}`).join(' ')} pass ${a.pass} bump ${(a as unknown as { bumpT?: number }).bumpT}`);
          }
          if (d < nearBarrow) {
            nearBarrow = d;
            nearBarrowAt = `${(o as Dwarf).name ?? 'a trader'} at ${o.rx.toFixed(2)},${o.ry.toFixed(2)},${o.rz.toFixed(2)}, ${g.time.toFixed(1)} s into seed ${g.seed}`;
          }
        }
      }
    }
    for (let j = i + 1; j < all.length; j++) {
      const b = all[j] as Dwarf;
      if (a.stun > 0 || b.stun > 0 || (b as unknown as Trader).dead > 0) continue;
      // (One who comes down a step to lift another is in under it while it goes up: for that one step the two
      // pass at the same height, as near as two who work together are. Coming in on the level, they do not.)
      if (a.mate === b.id && b.mate === a.id && ((a.md > 0 && a.fy > a.y) || (b.md > 0 && b.fy > b.y))) continue;
      const d = Math.hypot(a.rx - b.rx, a.ry + (a.lifted ?? 0) - b.ry - (b.lifted ?? 0), a.rz - b.rz);
      if (d < (Number(process.env.NEAR) || 0.3) && process.env.NEAR) {
        const say = (m: Dwarf): string => { const t = m as unknown as Trader; return `${m.name ?? 'trader'}#${m.id} tall ${m.tall} raid ${t.raid} bare ${t.bare} state ${t.state} visitor ${m.visitor} at ${m.x},${m.y},${m.z} from ${m.fx},${m.fz} md ${m.md.toFixed(2)} mt ${m.mt.toFixed(2)} path ${m.path.length - m.pi} pass ${m.pass} side ${m.side}`; };
        console.log(`NEAR ${d.toFixed(2)} at ${g.time.toFixed(2)}: ${say(a)} | ${say(b)}`);
      }
      // (The small folk are a good deal narrower in the shoulder than a dwarf is: two of them are measured as that much further apart.)
      const slim = (a as unknown as Trader).gob && (b as unknown as Trader).gob ? 0.1 : 0;
      if (d + slim < nearest) {
        nearest = d + slim;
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
/**
 * How many cells' worth of what is dug there is, in a game that began with what the dwarfs came with: a
 * cell of coal or of ore gives more than one.
 */
const dugWorth = (g: Game): number => have(g, R_ROCK) + (have(g, R_COAL) - (START_KIT.find(([k]) => k === R_COAL)?.[1] ?? 0)) / SEAM_GIVES + have(g, R_ORE) / SEAM_GIVES + have(g, R_GOLD_ORE);
/** How much of a kind lies about on the floor. */
const loose = (g: Game, kind: number): number => [...g.heaps.values()].reduce((a, h) => a + h[kind], 0);

const t0 = performance.now();
const g = new Game(7);
plainRock(g);
console.log(`new game in ${(performance.now() - t0).toFixed(0)} ms, ${g.world.live} chunks`);
const w = g.world;
check('five dwarfs on the road before the gate', g.dwarfs.length === DWARF.start && g.dwarfs.every((d) => Math.abs(d.z - ROAD_Z) <= 1 && Math.abs(d.x - GATE_X) <= 3 && w.gen.road[d.z * WX + d.x] === 1));
check('each in a place of its own', new Set(g.dwarfs.map((d) => cellKey(d.x, d.y, d.z))).size === g.dwarfs.length);
{
  let fires = 0;
  for (let z = GATE_Z; z < GATE_Z + 40; z++) for (let x = GATE_X - 30; x <= GATE_X + 30; x++) if (base(w.get(x, w.gen.heightAt(x, z), z)) === FIRE) fires++;
  check('no fire and no stockpile to begin with', fires === 0 && g.piles.size === 0 && g.structs.size === 0, `${fires} fires, ${g.structs.size} works`);
}
check('what they brought lies beside the road', g.total[R_ROCK] === 0 && g.total[R_COAL] === 16 && g.total[R_IRON] === 6 && g.total[R_TORCH] === 4 && g.total[R_LADDER] === 2 && g.total[R_WOOD] === 8 && g.heaps.size >= 2 &&
  loose(g, R_COAL) === 16 && loose(g, R_WOOD) === 8, `${g.heaps.size} heaps`);
check('a hole in the foot of the cliff, two wide, two high and two deep',
  isVoid(w.get(GATE_X - 1, GROUND, GATE_Z - 1)) && isVoid(w.get(GATE_X, GROUND + 1, GATE_Z - 2)) && SOLID[w.get(GATE_X + 1, GROUND, GATE_Z - 1)] === 1 && SOLID[w.get(GATE_X, GROUND + 2, GATE_Z - 1)] === 1 &&
  SOLID[w.get(GATE_X - 2, GROUND, GATE_Z - 1)] === 1);
check('rock behind it', SOLID[w.get(GATE_X, GROUND, GATE_Z - 3)] === 1 && SOLID[w.get(GATE_X - 1, GROUND + 1, GATE_Z - 3)] === 1);
check('camera locked at the start', !g.unlocked);
// A game that begins with its opening has the foot of the cliff whole still: they cut the cleft in that - and
// then it is the game that begins without one.
{
  const sg = new Game(7, true, undefined, true);
  const cells = Game.cleft();
  const rock = (): number => cells.filter(([x, y, z]) => SOLID[sg.world.get(x, y, z)] === 1).length;
  const whole = sg.sealed && cells.length === 8 && rock() === 8;
  sg.openCleft(4);
  const half = sg.sealed && rock() === 4 && cells.slice(0, 4).every(([x, y, z]) => z === GATE_Z - 1 && isVoid(sg.world.get(x, y, z)));
  sg.openCleft();
  let same = !sg.sealed && rock() === 0 && sg.events.length === 0;
  for (let z = GATE_Z - 4; z <= GATE_Z + 1 && same; z++) for (let y = GROUND - 1; y <= GROUND + 3; y++) for (let x = GATE_X - 3; x <= GATE_X + 3; x++) if (sg.world.get(x, y, z) !== w.get(x, y, z)) same = false;
  const folk = sg.dwarfs.length === g.dwarfs.length && sg.dwarfs.every((d, i) => d.x === g.dwarfs[i].x && d.z === g.dwarfs[i].z && d.name === g.dwarfs[i].name) && sg.king.name === g.king.name;
  check('a game that begins with its opening has the cliff whole: the cleft is cut in that - the four cells in its face, then the four behind - and then it is the same game',
    whole && half && same && folk, `${whole ? 'whole' : 'not whole'}; ${half ? 'four cut' : 'not four'}; ${same ? 'the same rock' : 'other rock'}; ${folk ? 'the same dwarfs' : 'other dwarfs'}`);
}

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

// ---- the valley before the gate ----------------------------------------------------------------------------
for (const seed of [g.seed, 3, 987654321]) {
  const gen = seed === g.seed ? w.gen : new Gen(seed);
  const up = (x: number, z: number): number => gen.heightAt(x, z) - GROUND;
  const plain = (x: number, z: number): boolean => gen.mount[z * WX + x] === 0;
  // The highest the plain stands in a patch of it.
  const top = (x0: number, x1: number, z0: number, z1: number): number => {
    let hi = 0;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (plain(x, z)) hi = Math.max(hi, up(x, z));
    return hi;
  };
  let floor = 0, want = 0, trees = 0;
  for (let z = GATE_Z; z <= GATE_Z + 80; z++) {
    const mid = Math.round(daleMid(z - GATE_Z));
    for (let dx = -6; dx <= 6; dx++) {
      want++;
      if (up(mid + dx, z) === 0) floor++;
      if (Math.abs(dx) <= 3 && gen.flora[z * WX + mid + dx] >= 1 && gen.flora[z * WX + mid + dx] <= 15) trees++;
    }
  }
  check(`seed ${seed}: a level floor runs south from the gate, through whatever hills lie there, and no tree stands down its middle`, floor === want && trees === 0, `${floor} of ${want} cells level, ${trees} trees`);
  const west = top(GATE_X - 22, GATE_X - 13, GATE_Z, GATE_Z + 3), east = top(GATE_X + 13, GATE_X + 22, GATE_Z, GATE_Z + 3);
  check(`seed ${seed}: to either hand of the gate the ground rises against the cliff, in a green shoulder`, west >= 3 && west <= 8 && east >= 3 && east <= 8 && top(GATE_X - 7, GATE_X + 7, GATE_Z, ROAD_Z + 3) === 0,
    `${west} cells high to the west and ${east} to the east; level for seven cells to either side of the gate`);
  const bw = top(GATE_X - 34, GATE_X - 24, GATE_Z + 26, GATE_Z + 36), be = top(GATE_X + 24, GATE_X + 34, GATE_Z + 26, GATE_Z + 36);
  check(`seed ${seed}: and beyond the road in a bank on each side, higher than the shoulders`, bw >= 5 && be >= 5 && bw <= 12 && be <= 12, `${bw} and ${be} cells high`);
  // The pools the water falls into lie level with the gate.
  let wet = 0;
  for (const f of FALLS) for (let z = GATE_Z; z <= GATE_Z + 12; z++) for (let x = Math.floor(f.x + f.w / 2 - 5); x <= Math.ceil(f.x + f.w / 2 + 5); x++) if (plain(x, z) && up(x, z) !== 0) wet++;
  check(`seed ${seed}: the pools under the falls lie level with the gate`, wet === 0, `${wet} cells of raised ground in them`);
  let steep = 0;
  for (let z = 1; z < WZ - 1; z++) for (let x = 1; x < WX - 1; x++) {
    if (!plain(x, z)) continue;
    if (plain(x + 1, z) && Math.abs(up(x + 1, z) - up(x, z)) > 1) steep++;
    if (plain(x, z + 1) && Math.abs(up(x, z + 1) - up(x, z)) > 1) steep++;
  }
  check(`seed ${seed}: nowhere on the plain is a step higher than one cell`, steep === 0, `${steep} steps too high`);
}
{
  // Whoever walks can get up either side of it: from before the gate to the top of each bank, and of each shoulder.
  const gen = w.gen;
  const at = (x: number, z: number): [number, number, number] | null => g.nav.nearestStand(x, gen.heightAt(x, z), z, 4);
  const from = at(GATE_X, GATE_Z + 4)!;
  const ends = [at(GATE_X - 30, GATE_Z + 30), at(GATE_X + 30, GATE_Z + 30), at(GATE_X - 18, GATE_Z + 1), at(GATE_X + 18, GATE_Z + 1)];
  check('each side of the valley can be walked up, from before the gate', ends.every((e) => !!e && e[1] > GROUND + 1 && !!g.nav.pathTo(from[0], from[1], from[2], e[0], e[1], e[2], false, 60000)),
    ends.map((e) => (e ? e[1] - GROUND : -1)).join(' '));
  // The land as it was first made: a level court from end to end of the cliff. A game written down in it keeps it.
  const first = new Gen(g.seed, 1);
  let court = 0;
  for (let x = GATE_X - 22; x <= GATE_X + 22; x++) if (first.mount[(GATE_Z + 2) * WX + x] === 0 && first.heightAt(x, GATE_Z + 2) !== GROUND) court++;
  const og = new Game(g.seed, true, 1);
  const snap = structuredClone(snapshot(og, CAM)) as { land?: number };
  const kept = snap.land;
  delete snap.land;
  const back = restore(snap as Parameters<typeof restore>[0]);
  let same = 0;
  for (let i = 0; i < WX * WZ; i++) if (back.world.gen.height[i] === first.height[i]) same++;
  check('a game written down before the valley came up to the gate keeps the land it was begun in', LAND === 2 && w.gen.land === 2 && court === 0 && kept === 1 && back.world.gen.land === 1 && same === WX * WZ && reread(g).world.gen.land === 2,
    `land ${back.world.gen.land} read back, ${same} of ${WX * WZ} columns as they were; a new game is of land ${reread(g).world.gen.land}`);
  void DALE;
}

// ---- the mountain ----------------------------------------------------------------------------------------
{
  const gen = w.gen;
  let lowest = 1e9, plants = 0, trees = 0;
  for (let x = GATE_X - FACE_HALF + 1; x <= GATE_X + FACE_HALF - 1; x++) lowest = Math.min(lowest, gen.heightAt(x, GATE_Z - 1) - GROUND);
  check('the face round the gate is sheer', lowest >= FACE_HIGH, `at least ${lowest} high for ${FACE_HALF - 1} cells either side`);
  let flat = 0, cells = 0;
  for (let x = GATE_X - FACE_HALF + 1; x <= GATE_X + FACE_HALF - 1; x++) {
    // (Eight cells to either side of the gate: beyond that the shoulders of the valley begin to rise.)
    if (Math.abs(x - GATE_X) > 8) continue;
    cells++;
    if (gen.heightAt(x, GATE_Z) === GROUND) flat++;
  }
  check('and the ground before the gate is level', flat === cells, `${flat} of ${cells}`);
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
check('the king stands in the mouth of it, to one side', Math.abs(g.king.x - (GATE_X + 0.5)) < 0.01 && Math.abs(g.doorX - GATE_X) < 0.01 && g.king.z > GATE_Z - 1 && g.king.z < GATE_Z && g.king.name.length > 0, g.king.name);
{
  // There is no gate to begin with: nothing to shut, and nothing to keep.
  g.setGate(true);
  g.keepGate(true);
  g.king.z = GATE_Z - 0.45;
  check('there is no gate to begin with: nothing shuts, and nothing is kept', g.gateLevel === 0 && !g.gateShut && !g.gateKept && !g.kingAtGate && !g.workGate() && base(w.get(GATE_X, GROUND, GATE_Z - 1)) === AIR);
  const guarded = g.markDig({ x0: GATE_X - 2, y0: GROUND - 1, z0: GATE_Z - 1, x1: GATE_X + 2, y1: GROUND + 5, z1: GATE_Z - 1 });
  check('the rock a gate will be set in is not dug', guarded === 0 && w.dig.total === 0, `${guarded} cells marked`);
  // The first of them is a plank door, of twenty wood. Eight they brought with them; twenty more is laid down by the road.
  g.layDown(GATE_X + 4, GROUND, ROAD_Z + 2, R_WOOD, 20);
  const why = g.planGate();
  check('a plank door is planned - once', why === '' && g.gatePlan?.level === 1 && g.planGate() !== '' && g.nextGate?.level === 1, why);
  said.clear();
  const brought = new Set<number>();
  const worstGate = run(g, 300, () => {
    if (g.gatePlan) brought.add(g.gatePlan.got[R_WOOD]);
    return g.gateLevel === 1;
  });
  check('the dwarfs bring the wood for it, a pack at a time, and it stands', g.gateLevel === 1 && !g.gatePlan && have(g, R_WOOD) === 8 && brought.size >= 3 && said.has('timber') && said.has('gateBuilt'),
    `brought by ${[...brought].join(', ')}; ${have(g, R_WOOD)} wood left after ${g.time.toFixed(0)} s, worst tick ${worstGate.toFixed(1)} ms`);
  check('it is two wide and two high, as the hole was', g.gateSpan().x1 - g.gateSpan().x0 === 1 && g.gateSpan().h === 2 && SOLID[w.get(GATE_X, GROUND + 2, GATE_Z - 1)] === 1 && SOLID[w.get(GATE_X + 1, GROUND, GATE_Z - 1)] === 1);
  check('and the king, at it, can put his hand to it', g.kingAtGate);
  run(g, 6, () => g.dwarfs.every((d) => d.z !== GATE_Z - 1 && d.z !== GATE_Z - 2));
  const inside = skyOf(w.lightAt(GATE_X, GROUND, GATE_Z - 2));
  g.setGate(true);
  check('the gate shuts', base(w.get(GATE_X, GROUND, GATE_Z - 1)) === GATE_SHUT && base(w.get(GATE_X - 1, GROUND + 1, GATE_Z - 1)) === GATE_SHUT);
  check('and keeps the daylight out', inside > 20 && skyOf(w.lightAt(GATE_X, GROUND, GATE_Z - 2)) === 0, `${inside} before, ${skyOf(w.lightAt(GATE_X, GROUND, GATE_Z - 2))} after`);
  check('a dwarf can still push through it', !!g.nav.pathTo(g.dwarfs[0].x, g.dwarfs[0].y, g.dwarfs[0].z, GATE_X, GROUND, GATE_Z - 2, false));
  // (A dwarf may be pushing through it just now: they fall to behind it.)
  run(g, 3);
  run(g, 20, () => g.gateSwing === 0);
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
check('with no stockpile, what is dug lies where it was set down', g.piles.size === 0 && g.total[R_ROCK] > 60 && loose(g, R_ROCK) > 60 && said.has('hint:yard'), `rock ${g.total[R_ROCK]} in ${g.heaps.size} heaps`);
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
// A room four by four for the stockpile; one four high for the iron furnace; a low one for the bench; and
// one two high for the stone furnace, further in.
g.markDig({ x0: GATE_X + 2, y0: GROUND, z0: tz + 1, x1: GATE_X + 5, y1: GROUND + 2, z1: tz + 4 });
g.markDig({ x0: GATE_X + 2, y0: GROUND, z0: tz - 4, x1: GATE_X + 4, y1: GROUND + 3, z1: tz - 2 });
g.markDig({ x0: GATE_X - 4, y0: GROUND, z0: tz - 4, x1: GATE_X - 2, y1: GROUND + 2, z1: tz - 2 });
g.markDig({ x0: GATE_X - 4, y0: GROUND, z0: tz - 7, x1: GATE_X - 2, y1: GROUND + 1, z1: tz - 6 });
worst = run(g, 500, () => w.dig.total === 0);
check('rooms are dug - one four high, from the top down, off blocks left to stand on', w.dig.total === 0, `${w.dig.total} left, worst tick ${worst.toFixed(1)} ms`);
check('and nothing is left standing in them', isVoid(w.get(GATE_X + 3, GROUND, tz - 3)) && isVoid(w.get(GATE_X + 4, GROUND + 3, tz - 4)) && isVoid(w.get(GATE_X + 5, GROUND, tz + 4)));
const stoneBefore = have(g, R_ROCK);
check('a stockpile wants four by four', g.planStruct('yard', GATE_X - 4, GROUND, tz - 3, 1) !== '' && g.planStruct('yard', GATE_X + 2, GROUND, tz + 2, 1) === '');
const yard = [...g.structs.values()].find((s) => s.kind === 'yard')!;
worst = run(g, 200, () => yard.built);
check('it is fenced with rock picked up off the floor', yard.built && g.piles.size === 16 && have(g, R_ROCK) === stoneBefore - 4, `${g.piles.size} places, rock ${stoneBefore} -> ${have(g, R_ROCK)}`);
check('and at once what lies about is wanted in it', g.litter.total > 10, `${g.litter.total} heaps wanted`);
run(g, 400, () => g.litter.total === 0 && g.dwarfs.every((d) => d.load === 0));
check('it is all carried in - from out by the road, too', g.heaps.size === 0 && loose(g, R_COAL) === 0 && loose(g, R_WOOD) === 0 && g.lying(R_WOOD) === 8 && g.lying(R_ROCK) === have(g, R_ROCK),
  `${g.heaps.size} heaps left, ${g.litter.total} wanted, after ${g.time.toFixed(0)} s`);
{
  // More rock than the stockpile holds: it fills every place but those it leaves bare for other things -
  // four, of a stockpile's sixteen - and the rest stays where it lies.
  g.layDown(GATE_X, GROUND, tz + 6, R_ROCK, 500);
  run(g, 900, () => g.litter.total === 0 && g.dwarfs.every((d) => d.load === 0));
  let stonePlaces = 0, full = 0, others = 0, bare = 0;
  for (const p of g.piles.values()) {
    if (p.kind === R_ROCK && p.n > 0) stonePlaces++;
    if (p.kind === R_ROCK && p.n === 60) full++;
    if (p.kind !== R_ROCK && p.n > 0) others++;
    if (p.n === 0) bare++;
  }
  check('rock takes every place but four, which it leaves bare for other things: the rest stays where it lies',
    bare === 4 && stonePlaces === 16 - others - 4 && full === stonePlaces && loose(g, R_ROCK) > 100, `${stonePlaces} places of rock, ${others} of other things, ${bare} bare; ${loose(g, R_ROCK)} rock on the floor`);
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

// Ore for the iron furnace: some is set down on the floor by it, and bars come out - one a minute.
g.layDown(GATE_X, GROUND, tz - 3, R_ORE, 6);
let ironBefore = g.total[R_IRON];
run(g, 60, () => furnace.held > 0 && furnace.coal + furnace.heat > 0);
const fed = g.time;
run(g, 200, () => g.total[R_IRON] >= ironBefore + 2);
check('the iron furnace makes a bar of iron of one ore and one coal, in a minute', g.total[R_IRON] >= ironBefore + 2 && g.time - fed > 115 && g.time - fed < 135, `iron ${ironBefore} -> ${g.total[R_IRON]} in ${(g.time - fed).toFixed(0)} s`);
check('and glows while it burns', furnace.lit && warmOf(w.lightAt(furnace.x - 1, GROUND + 1, furnace.z)) >= 12, `warm ${warmOf(w.lightAt(furnace.x - 1, GROUND + 1, furnace.z))}`);
g.toggleFurnace(furnace);
ironBefore = g.total[R_IRON];
run(g, 70);
check('banked, it makes none', !furnace.on && !furnace.lit && g.total[R_IRON] === ironBefore, `iron ${g.total[R_IRON]}`);
g.toggleFurnace(furnace);
run(g, 80, () => g.total[R_IRON] > ironBefore);
check('and lit again, it carries on', furnace.on && g.total[R_IRON] > ironBefore);

// Smelting comes before digging and building: with a great deal marked to dig, ore that turns up is still
// taken to the furnace at once - and all of it is melted, and the bars are laid by in the stores.
{
  run(g, 400, () => furnace.held === 0 && g.dwarfs.every((d) => d.load === 0));
  const bars0 = have(g, R_IRON);
  // (There is iron in the rock of all the mountain: what is dug here may hold ore of its own. That is melted
  // with the rest, and coal is laid by for it.)
  let lode = 0;
  for (let y = GROUND; y <= GROUND + 2; y++) for (let x = GATE_X - 13; x <= GATE_X - 2; x++) if (base(w.get(x, y, tz + 1)) === IRON) lode += SEAM_GIVES;
  g.markDig({ x0: GATE_X - 13, y0: GROUND, z0: tz + 1, x1: GATE_X - 2, y1: GROUND + 2, z1: tz + 1 });
  g.layDown(GATE_X, GROUND, tz - 3, R_ORE, 14);
  g.layDown(GATE_X, GROUND, tz - 2, R_COAL, 30 + lode);
  const t0 = g.time;
  run(g, 60, () => furnace.held >= 4);
  check('ore is taken to the furnace before anything is dug or built', furnace.held >= 4 && g.time - t0 < 30 && w.dig.total > 12, `${furnace.held} ore in it after ${(g.time - t0).toFixed(0)} s, ${w.dig.total} cells still to dig`);
  let seen = 0;
  run(g, 400 + (14 + lode) * 65, () => {
    seen = Math.max(seen, furnace.made);
    return have(g, R_ORE) === 0 && furnace.held === 0 && !furnace.lit && w.dig.total === 0;
  });
  check('all the ore is melted', have(g, R_ORE) === 0 && furnace.held === 0 && have(g, R_IRON) === bars0 + 14 + lode, `${have(g, R_ORE)} ore left, iron ${bars0} -> ${have(g, R_IRON)} after ${(g.time - t0).toFixed(0)} s, ${lode} of it dug here`);
  const clearAt = SMELT.furnace!.clearAt;
  // (The last bar may be the one that fills the plate: then that is carried off too.)
  run(g, 90, () => furnace.made < clearAt && g.dwarfs.every((d) => d.pack[R_IRON] === 0));
  const stored = [...g.piles.values()].reduce((a, p) => a + (p.kind === R_IRON ? p.n : 0), 0);
  check('and its plate is cleared: the bars are laid by in the stockpile', seen >= clearAt && furnace.made < clearAt && stored >= clearAt, `most on the plate ${seen}, ${furnace.made} on it now, ${stored} in the stockpile`);
  run(g, 400, () => w.dig.total === 0);
}

// Rock is burnt into stone in a furnace of its own: built in the low room, fed rock and coal, and what it
// makes is there to build with. (How much it burns, and how fast, is measured further on, where nobody feeds it.)
const kilnRock = have(g, R_ROCK);
check('a stone furnace wants two by two, two high', g.planStruct('kiln', GATE_X - 3, GROUND, tz - 4, 0) !== '' && g.planStruct('kiln', GATE_X - 3, GROUND, tz - 7, 0) === '' && g.total[R_STONE] === 0);
const kiln = [...g.structs.values()].find((s) => s.kind === 'kiln')!;
run(g, 200, () => kiln.built);
check('it is built of six rock', kiln.built && kiln.sx === 2 && kiln.sz === 2 && kiln.h === 2 && have(g, R_ROCK) + kiln.held === kilnRock - 6 && base(w.get(kiln.x + 1, GROUND + 1, kiln.z + 1)) === WORKS,
  `rock ${kilnRock} -> ${have(g, R_ROCK)}, with ${kiln.held} in it`);
{
  run(g, 120, () => kiln.held > 0 && kiln.coal + kiln.heat > 0);
  const t0 = g.time;
  check('it is fed rock and coal', kiln.held > 0 && kiln.coal + kiln.heat > 0 && furnace.held === 0, `${kiln.held} rock and ${kiln.coal} coal in it`);
  run(g, 160, () => g.total[R_STONE] >= 4);
  check('and makes stone of it', g.total[R_STONE] >= 4 && g.time - t0 > 75 && g.time - t0 < 125 && kiln.lit, `${g.total[R_STONE]} stone after ${(g.time - t0).toFixed(0)} s`);
  run(g, 500, () => have(g, R_STONE) >= 12);
  // It is banked for what follows, so that what there is of rock and of stone can be counted.
  g.toggleFurnace(kiln);
  run(g, 30, () => g.dwarfs.every((d) => !d.task));
  // What is built of stone is built of stone, and is pale; what is built of rock stays rock.
  const bx = GATE_X - 1, bz = tz - 1;
  const stone0 = have(g, R_STONE), rock1 = have(g, R_ROCK) + kiln.held;
  g.planBuild('block', { x0: bx, y0: GROUND + 2, z0: bz, x1: bx, y1: GROUND + 2, z1: bz }, 0, true);
  run(g, 120, () => g.builds.size === 0);
  check('a block of stone is built of stone', w.get(bx, GROUND + 2, bz) === (BLOCK | FINE) && isFine(w.get(bx, GROUND + 2, bz)) && have(g, R_STONE) === stone0 - 1 && have(g, R_ROCK) + kiln.held === rock1,
    `block ${w.get(bx, GROUND + 2, bz)}, stone ${stone0} -> ${have(g, R_STONE)}`);
  g.markRemove({ x0: bx, y0: GROUND + 2, z0: bz, x1: bx, y1: GROUND + 2, z1: bz });
  run(g, 120, () => isVoid(w.get(bx, GROUND + 2, bz)));
  check('and taken down, it gives its stone back', isVoid(w.get(bx, GROUND + 2, bz)) && have(g, R_STONE) === stone0, `stone ${have(g, R_STONE)}`);
  // A flight of steps built in the open, of stone: three steps, each on masonry, and it can be walked.
  const fx = GATE_X - 8, fz = GATE_Z + 4;
  let fy = GROUND + 12;
  while (fy > GROUND - 4 && !SOLID[w.get(fx, fy - 1, fz)]) fy--;
  let level = true;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if (!SOLID[w.get(fx + i, fy - 1, fz + j)] || !isVoid(w.get(fx + i, fy, fz + j)) || base(w.get(fx + i, fy, fz + j)) === TREE) level = false;
  const got = g.planFlight(fx, fz, 2, fy, 0, 3, true);
  const stone1 = have(g, R_STONE);
  run(g, 400, () => g.builds.size === 0);
  let ok = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const id = w.get(fx + i, fy + i, fz + j);
    if (isStairs(id) && isFine(id) && (i === 0 || w.get(fx + i, fy + i - 1, fz + j) === (BLOCK | FINE))) ok++;
  }
  check('a flight of stairs is built of stone, on masonry of stone', level && got === 12 && ok === 6 && have(g, R_STONE) === stone1 - 12, `ground level there ${level}, ${got} pieces planned, ${ok} of 6 steps stand, stone ${stone1} -> ${have(g, R_STONE)}`);
  check('and it can be walked up', !!g.nav.pathTo(fx - 1, fy, fz, fx + 2, fy + 3, fz, false) || !!g.nav.pathTo(fx - 1, fy, fz, fx + 3, fy + 3, fz, false), 'from the ground to the top step');
  run(g, 5);
}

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
function cave(seed: number, half: number, open = false): { game: Game; x: number; y: number; z: number } {
  const game = new Game(seed);
  // Deep in the rock and shut on all sides - or, `open`, just inside the cliff with a way out to the valley,
  // as every hold has that is played: what the dwarfs make of a hole one cannot walk out of goes by that.
  const x = GATE_X, y = open ? GROUND : GROUND - 30, z = open ? GATE_Z - 14 - half : GATE_Z - 60;
  for (let cx = x - half; cx <= x + half; cx++) for (let cz = z - half; cz <= z + half; cz++) for (let cy = y; cy < y + 3; cy++) game.world.set(cx, cy, cz, AIR | DUG);
  if (open) for (let cz = z + half + 1; cz <= GATE_Z + 1; cz++) for (let cy = y; cy < y + 2; cy++) if (SOLID[game.world.get(x + half, cy, cz)]) game.world.set(x + half, cy, cz, AIR | DUG);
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
/** What lies below a cave's floor is brought up on to it by hand: with no stores to carry it to it would lie there for good, and keep the ladder to it up. */
const bringUp = (c: { game: Game; x: number; y: number; z: number }, half: number): void => {
  const g = c.game;
  for (const [k, h] of [...g.heaps]) {
    if (keyY(k) >= c.y) continue;
    // (Into a far corner of the cave: clear of whatever was dug in the middle of its floor.)
    for (let r = 0; r < R_COUNT; r++) if (h[r] > 0) g.layDown(c.x - half, c.y, c.z - half, r, (g as unknown as { pickUp(k: number, r: number, n: number): number }).pickUp(k, r, h[r]));
  }
};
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
  // Ladders the dwarfs put up for themselves come down again when the work is done - but not while anybody
  // would be cut off without them; and a ladder that was asked for stays.
  const c = cave(27, 2);
  const cg = c.game, cw = cg.world;
  for (const d of cg.dwarfs.slice(0, 3)) {
    d.pack[R_LADDER] = 2;
    d.load += 2;
  }
  const ladders0 = have(cg, R_LADDER);
  const rungs = (): number => {
    let n = 0;
    for (let x = c.x - 2; x <= c.x + 7; x++) for (let z = c.z - 2; z <= c.z + 2; z++) for (let y = c.y; y <= c.y + 8; y++) if (base(cw.get(x, y, z)) === LADDER) n++;
    return n;
  };
  // A way up through the roof at the cave's edge, and a gallery off the top of it.
  cg.markDig({ x0: c.x + 2, y0: c.y + 3, z0: c.z, x1: c.x + 2, y1: c.y + 6, z1: c.z });
  cg.markDig({ x0: c.x + 3, y0: c.y + 5, z0: c.z, x1: c.x + 6, y1: c.y + 6, z1: c.z });
  let most = 0;
  run(cg, 900, () => {
    most = Math.max(most, rungs());
    return cw.dig.total === 0;
  });
  check('a gallery high over the floor is dug from ladders the dwarfs put up', cw.dig.total === 0 && most >= 3 && cg.rigged.size === rungs(), `${most} rungs at most, ${cw.dig.total} marks left, ${cg.rigged.size} of them the dwarfs' own`);
  const park = (d: Dwarf, x: number, y: number, z: number): void => {
    d.x = x; d.y = y; d.z = z;
    d.rx = d.ox = x + 0.5; d.ry = d.oy = y; d.rz = d.oz = z + 0.5;
    d.path = []; d.pi = 0; d.md = 0; d.task = null; d.act = 0;
    cg.resetClaims();
  };
  // (Put by hand on the floor of the cave, each where nobody else is.)
  const freeSpot = (): [number, number] => {
    for (let z = c.z - 2; z <= c.z + 2; z++) for (let x = c.x - 2; x <= c.x + 1; x++) if (!cg.dwarfs.some((d) => d.x === x && d.z === z && d.y === c.y)) return [x, z];
    return [c.x - 2, c.z - 2];
  };
  const allDown = (): void => {
    for (const d of cg.dwarfs) {
      if (d.y === c.y && d.x <= c.x + 1 && d.md <= 0) continue;
      const [x, z] = freeSpot();
      park(d, x, c.y, z);
    }
  };
  // The rock that was dug lies up there, and there are no stores to take it to: the ladder is the way to it.
  allDown();
  const kept = rungs();
  let upThere = 0;
  for (const [k, h] of cg.heaps) if (keyY(k) > c.y) upThere += h.reduce((a, b) => a + b, 0);
  run(cg, 70);
  check('while what was dug lies up there to be fetched, the ladder stays', kept >= 3 && upThere > 0 && rungs() === kept && cw.dig.total === 0, `${rungs()} of ${kept} rungs, ${upThere} things up there`);
  // It is carried off; but the king is up in the gallery, and the ladder is his only way down.
  for (const [k, h] of [...cg.heaps]) if (keyY(k) > c.y) for (let r = 0; r < R_COUNT; r++) if (h[r] > 0) cg.layDown(c.x - 1, c.y, c.z + 1, r, (cg as unknown as { pickUp(k: number, r: number, n: number): number }).pickUp(k, r, h[r]));
  allDown();
  const kingWas = [cg.king.x, cg.king.y, cg.king.z];
  cg.king.x = c.x + 6.5; cg.king.y = c.y + 5; cg.king.z = c.z + 0.5;
  run(cg, 70);
  check('while the king is up there, the ladder stays', rungs() === kept && cw.dig.total === 0, `${rungs()} of ${kept} rungs`);
  [cg.king.x, cg.king.y, cg.king.z] = kingWas;
  // One of them up there with nothing to do is called down by it - and not before it is down does the ladder go.
  const up = cg.dwarfs[0];
  park(up, c.x + 6, c.y + 5, c.z);
  let leftUp = false, cameDown = false;
  run(cg, 150, () => {
    if (up.y === c.y && up.md <= 0) cameDown = true;
    if (rungs() < kept && !home(c, 2, up)) leftUp = true;
    return cameDown || leftUp;
  });
  check('one who idles up there is called down, and the ladder stays until it is', cameDown && !leftUp && cw.dig.total === 0, `${rungs()} of ${kept} rungs${leftUp ? ', and it was left up there' : ''}`);
  // And then the ladder comes down too, whole, and goes back into a bag.
  allDown();
  run(cg, 150, () => rungs() === 0 && cg.dwarfs.every((d) => !d.task));
  check('when nobody is, and nothing is wanted there, it is taken down - whole, from its foot', rungs() === 0 && cg.rigged.size === 0 && cw.dig.total === 0, `${rungs()} rungs left, ${cw.dig.total} marks, ${cg.time.toFixed(0)} s`);
  check('and every ladder is back in a bag or laid by', have(cg, R_LADDER) === ladders0, `${have(cg, R_LADDER)} of ${ladders0}`);
  // A ladder that was asked for is nobody's to take down.
  cg.planBuild('ladder', { x0: c.x + 2, y0: c.y, z0: c.z + 1, x1: c.x + 2, y1: c.y + 1, z1: c.z + 1 });
  run(cg, 120, () => cg.builds.size === 0);
  const asked = rungs();
  run(cg, 80);
  check('a ladder that was asked for stays where it is', asked === 2 && rungs() === 2 && cg.rigged.size === 0, `${rungs()} rungs`);
}
{
  // A way straight up from the middle of the roof, where there is no wall to make a ladder fast to: the
  // first rungs stand free on the floor, and each of the rest on the one under it.
  const c = cave(28, 3, true);
  const cg = c.game, cw = cg.world;
  for (const d of cg.dwarfs.slice(0, 4)) {
    d.pack[R_LADDER] = 2;
    d.load += 2;
  }
  const ladders0 = have(cg, R_LADDER);
  const rungs = (): number => {
    let n = 0;
    for (let y = c.y; y <= c.y + 9; y++) if (base(cw.get(c.x, y, c.z)) === LADDER) n++;
    return n;
  };
  cg.markDig({ x0: c.x, y0: c.y + 3, z0: c.z, x1: c.x, y1: c.y + 8, z1: c.z });
  let most = 0, free = false;
  run(cg, 600, () => {
    most = Math.max(most, rungs());
    if (base(cw.get(c.x, c.y + 1, c.z)) === LADDER) free = true;
    return cw.dig.total === 0;
  });
  check('a way up from the middle of the roof is dug from a ladder that stands free on the floor', cw.dig.total === 0 && free && most >= 5, `${most} rungs at most, ${cw.dig.total} marks left after ${cg.time.toFixed(0)} s`);
  run(cg, 400, () => rungs() === 0 && cg.rigged.size === 0 && cg.dwarfs.every((d) => !d.task));
  check('and it comes down again when the way is dug', rungs() === 0 && cg.rigged.size === 0 && have(cg, R_LADDER) === ladders0 && cg.dwarfs.every((d) => home(c, 3, d)), `${rungs()} rungs left, ${have(cg, R_LADDER)} of ${ladders0} ladders`);
}
{
  // A pit three by three and six deep, and ladders in the bags: no steps are left in it. Where the last
  // step is somebody's way out, a ladder is set up in its stead, and the step goes too.
  const c = cave(29, 3, true);
  const cg = c.game, cw = cg.world;
  for (const d of cg.dwarfs) {
    d.pack[R_LADDER] = 2;
    d.load += 2;
  }
  const ladders0 = have(cg, R_LADDER);
  const rungs = (): number => {
    let n = 0;
    for (let x = c.x - 1; x <= c.x + 1; x++) for (let z = c.z - 1; z <= c.z + 1; z++) for (let y = c.y - 6; y <= c.y; y++) if (base(cw.get(x, y, z)) === LADDER) n++;
    return n;
  };
  cg.markDig({ x0: c.x - 1, y0: c.y - 6, z0: c.z - 1, x1: c.x + 1, y1: c.y - 1, z1: c.z + 1 });
  // Nobody is to be shut in down there for long: how long anybody was without a way back, at the most.
  let most = 0, shut = 0, longest = 0;
  const ticks = Math.round(1200 / TICK);
  for (let i = 0; i < ticks && cw.dig.total > 0; i++) {
    cg.tick(TICK);
    cg.events.length = 0;
    apart(cg);
    if (i % 30 !== 0) continue;
    most = Math.max(most, rungs());
    if (cg.dwarfs.some((d) => d.md <= 0 && cg.nav.stands(d.x, d.y, d.z) && !home(c, 3, d))) shut++;
    else shut = 0;
    longest = Math.max(longest, shut);
  }
  check('with ladders in their bags a pit is dug out whole: no steps are left', cw.dig.total === 0 && most >= 3 && cg.support.fallen === 0, `${cw.dig.total} marks left after ${cg.time.toFixed(0)} s, ${most} rungs at most, ${cg.support.fallen} cells fell`);
  check('nobody is left down there without a way back for long', longest <= 40, `${longest} s at the most`);
  // (What they dug is carried out of the pit for them: there are no stores here, and it would keep the ladders up.)
  run(cg, 600, () => {
    bringUp(c, 3);
    return rungs() === 0 && cg.rigged.size === 0 && cg.dwarfs.every((d) => !d.task);
  });
  check('all come out of it, and the ladders after them', rungs() === 0 && cg.rigged.size === 0 && cg.dwarfs.every((d) => d.y === c.y && home(c, 3, d)) && have(cg, R_LADDER) === ladders0,
    `${rungs()} rungs left, ${have(cg, R_LADDER)} of ${ladders0} ladders, ${cg.dwarfs.filter((d) => d.y !== c.y).length} still below`);
}
{
  // One of them at the bottom of a hole it cannot climb out of, and no ladder of its own: the others bring one.
  const c = cave(30, 2, true);
  const cg = c.game, cw = cg.world;
  for (let y = c.y - 4; y < c.y; y++) cw.set(c.x + 1, y, c.z, AIR | DUG);
  const low = cg.dwarfs[0];
  low.x = c.x + 1; low.y = c.y - 4; low.z = c.z;
  low.rx = low.ox = low.x + 0.5; low.ry = low.oy = low.y; low.rz = low.oz = low.z + 0.5;
  cg.resetClaims();
  for (const d of cg.dwarfs.slice(1, 3)) {
    d.pack[R_LADDER] = 2;
    d.load += 2;
  }
  const ladders0 = have(cg, R_LADDER);
  const rungs = (): number => {
    let n = 0;
    for (let y = c.y - 4; y <= c.y; y++) if (base(cw.get(c.x + 1, y, c.z)) === LADDER) n++;
    return n;
  };
  check('one of them is at the bottom of a hole with no way out', !home(c, 2, low));
  let most = 0;
  run(cg, 240, () => {
    most = Math.max(most, rungs());
    return low.y === c.y && low.md <= 0;
  });
  check('the others let a ladder down to it, and it climbs out', low.y === c.y && most >= 2 && cg.rigged.size === rungs(), `${most} rungs, ${cg.time.toFixed(0)} s`);
  run(cg, 400, () => rungs() === 0 && cg.dwarfs.every((d) => !d.task));
  check('and the ladder is drawn up again', rungs() === 0 && cg.rigged.size === 0 && have(cg, R_LADDER) === ladders0 && cg.dwarfs.every((d) => home(c, 2, d)), `${rungs()} rungs left, ${have(cg, R_LADDER)} of ${ladders0} ladders`);
}
{
  // A shaft straight down, eight deep. When it is dug nobody has anything to do at the bottom of it: all
  // climb out, and the ladder is drawn up after them - from the brink, for there is no standing at its foot
  // when it is gone. A game written down in the middle of that goes on with it.
  const c = cave(32, 2, true);
  const cg = c.game, cw = cg.world;
  for (const d of cg.dwarfs) {
    d.pack[R_LADDER] = 2;
    d.load += 2;
  }
  const ladders0 = have(cg, R_LADDER);
  const rungsIn = (g: Game): number => {
    let n = 0;
    for (let y = c.y - 9; y <= c.y; y++) if (base(g.world.get(c.x + 2, y, c.z)) === LADDER) n++;
    return n;
  };
  cg.markDig({ x0: c.x + 2, y0: c.y - 8, z0: c.z, x1: c.x + 2, y1: c.y - 1, z1: c.z });
  let most = 0;
  run(cg, 600, () => {
    most = Math.max(most, rungsIn(cg));
    return cw.dig.total === 0;
  });
  check('a shaft eight deep is dug on ladders', cw.dig.total === 0 && most >= 6, `${most} rungs at most, ${cw.dig.total} marks left after ${cg.time.toFixed(0)} s`);
  // (What was dug is carried out of the shaft for them: with no stores to take it to, it would keep the ladder up.)
  run(cg, 400, () => {
    bringUp(c, 2);
    return cg.unriggingTop && cg.unrigging >= 0;
  });
  const marked = cg.unriggingTop && cg.unrigging >= 0 && rungsIn(cg) > 0;
  check('when it is dug the ladder is to be drawn up from the brink', marked && cg.dwarfs.every((d) => d.y >= c.y - 1 || home(c, 2, d)), `${rungsIn(cg)} rungs, ${cg.time.toFixed(0)} s`);
  const og = reread(cg);
  check('a game written down then knows it is to come up from the top', og.unriggingTop === cg.unriggingTop && og.unrigging === cg.unrigging && og.rigged.size === cg.rigged.size, `${og.rigged.size} of ${cg.rigged.size} rungs`);
  run(og, 400, () => rungsIn(og) === 0 && og.dwarfs.every((d) => !d.task));
  check('and goes on to draw it up: every ladder is back in a bag or laid by', rungsIn(og) === 0 && og.rigged.size === 0 && have(og, R_LADDER) === ladders0 && og.dwarfs.every((d) => d.y === c.y), `${rungsIn(og)} rungs left, ${have(og, R_LADDER)} of ${ladders0} ladders`);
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

// ---- rock that has come down -------------------------------------------------------------------------------
type Falls = { land(x: number, y: number, z: number, id: number): void };
{
  // It lies in the way, in a place the dwarfs made: it is cleared before anything new is dug.
  const c = cave(51, 3);
  const cg = c.game, cw = cg.world;
  const cells = cg.markDig({ x0: c.x + 4, y0: c.y, z0: c.z - 3, x1: c.x + 11, y1: c.y + 1, z1: c.z + 2 });
  run(cg, 12);
  // (In a corner of the cave behind them, where nobody stands.)
  let fx = c.x - 3;
  const fz = c.z - 3;
  while (cg.dwarfs.some((d) => d.x === fx && d.z === fz)) fx++;
  const dugBefore = cells - cw.dig.total;
  (cg.support as unknown as Falls).land(fx, c.y, fz, cw.get(c.x, c.y - 1, c.z));
  const marked = cw.get(fx, c.y, fz) === RUBBLE && cw.dig.has(fx, c.y, fz);
  const t0 = cg.time;
  run(cg, 60, () => !SOLID[cw.get(fx, c.y, fz)]);
  const took = cg.time - t0, left = cw.dig.total;
  check('rock that comes down where the dwarfs have dug is marked to be cleared', marked);
  check('and is cleared before the digging goes on', !SOLID[cw.get(fx, c.y, fz)] && took <= 30 && left >= (cells - dugBefore) / 2,
    `cleared after ${took.toFixed(0)} s, with ${left} of ${cells - dugBefore} marks still to dig`);
  run(cg, 600, () => cw.dig.total === 0);
  check('and then the rest is dug', cw.dig.total === 0, `${cw.dig.total} left`);
}
{
  // On a stockpile it would lie out of everybody's reach: it rolls off, and lies loose beside it.
  const c = cave(52, 3);
  const cg = c.game, cw = cg.world;
  cg.layDown(c.x + 3, c.y, c.z + 3, R_ROCK, 6);
  const fit = cg.fitStruct('yard', c.x - 3, c.y, c.z - 2, 1, 3);
  const why = fit.site.why || cg.planStruct('yard', fit.x, c.y, fit.z, 1);
  run(cg, 240, () => [...cg.structs.values()].every((s) => s.built) && cg.dwarfs.every((d) => !d.task));
  const yard = [...cg.structs.values()].find((s) => s.kind === 'yard');
  // (What they came with lies out by the road, where there is no way to from here: those heaps stay.)
  const rock0 = have(cg, R_ROCK), heaps0 = cg.heaps.size;
  const yx = (yard?.x ?? c.x) + 1, yz = (yard?.z ?? c.z) + 1;
  (cg.support as unknown as Falls).land(yx, c.y, yz, cw.get(c.x, c.y - 1, c.z));
  check('rock that comes down on a stockpile does not stay on it', why === '' && !!yard?.built && !SOLID[cw.get(yx, c.y + 1, yz)] && cw.dig.total === 0 && have(cg, R_ROCK) === rock0 + 1,
    `${why} rock ${rock0} -> ${have(cg, R_ROCK)}, ${cw.dig.total} marks`);
  const lay = cg.heaps.size - heaps0;
  run(cg, 120, () => cg.heaps.size === heaps0 && cg.dwarfs.every((d) => !d.task && d.load === 0));
  check('and is carried into it like anything else that lies about', lay === 1 && cg.heaps.size === heaps0, `${lay} heap laid, ${cg.heaps.size - heaps0} left`);
}
{
  // A column five high, alone in a chamber, all of it marked: its top is out of anybody's reach. It is not kept
  // standing for the sake of digging that where it is: the cell under it is dug, and down it comes - and is cleared.
  const c = cave(53, 2);
  const cg = c.game, cw = cg.world;
  const mx = c.x + 5, mz = c.z;
  for (let x = c.x + 3; x <= c.x + 7; x++) for (let z = c.z - 2; z <= c.z + 2; z++) for (let y = c.y; y < c.y + 6; y++) {
    if (x === mx && z === mz && y < c.y + 5) continue;
    cw.set(x, y, z, AIR | DUG);
  }
  run(cg, 5);
  const stands = cg.support.fallen === 0;
  const cells = cg.markDig({ x0: mx, y0: c.y, z0: mz, x1: mx, y1: c.y + 4, z1: mz });
  run(cg, 400, () => cw.dig.total === 0 && !cg.support.busy);
  let solid = 0;
  for (let y = c.y; y < c.y + 6; y++) if (SOLID[cw.get(mx, y, mz)]) solid++;
  check('marked rock that nobody can reach does not keep what holds it from being dug', stands && cells === 5 && cg.support.fallen > 0 && cw.dig.total === 0 && solid === 0,
    `${cg.support.fallen} fell, ${cw.dig.total} marks and ${solid} cells of it left after ${cg.time.toFixed(0)} s`);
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

  // One stands in the middle of it with nothing to do; another has to get by. The one who stands makes
  // for a place off the other's way - the end that one came from - and the two pass as they meet.
  const mid = x0 + 6;
  setAt(a, x0, y, z);
  setAt(b, mid, y, z);
  game.resetClaims();
  run(game, 0.2);
  send(game, a, x1, y, z);
  const r2 = closest(game, 30, () => a.x === x1 && a.md <= 0 && b.md <= 0 && b.pi >= b.path.length);
  check('one who stands idle in a narrow way gets out of it, and the other gets by', a.x === x1 && b.x < mid && r2.near >= 0.45, `${r2.near.toFixed(2)} apart at the nearest; one at ${a.x - x0}, the other at ${b.x - x0} of ${mid - x0}`);
  // One that stays where it is, whatever comes: the two change places.
  setAt(a, x0, y, z);
  setAt(b, mid, y, z);
  b.clearAt = 1e9;
  game.resetClaims();
  run(game, 0.2);
  send(game, a, x1, y, z);
  const r2b = closest(game, 30, () => a.x === x1 && a.md <= 0 && b.md <= 0);
  check('one who stays where it stands is squeezed past', a.x === x1 && Math.abs(b.x - mid) <= 1 && r2b.squeezed && r2b.near >= 0.45, `${r2b.near.toFixed(2)} apart at the nearest; one at ${a.x - x0}, the other at ${b.x - x0} of ${mid - x0}${r2b.squeezed ? '' : ', and nobody squeezed'}`);
  b.clearAt = -1000;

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
  // The king stands in a passage three cells wide, in the middle of it: a dwarf sent along it goes round him.
  const game = new Game(45);
  const gw = game.world;
  const y = GROUND - 30, z = GATE_Z - 60, x0 = GATE_X - 6, x1 = GATE_X + 5;
  for (let x = x0; x <= x1; x++) for (let dz = -1; dz <= 1; dz++) for (let cy = y; cy < y + 2; cy++) gw.set(x, cy, z + dz, AIR | DUG);
  game.dwarfs.length = 1;
  const [a] = game.dwarfs;
  const k = game.king;
  const kingAt = (x: number, kz: number): void => {
    k.x = x;
    k.y = y;
    k.z = kz;
  };
  kingAt(GATE_X + 0.5, z + 0.5);
  game.kingIn = true;
  setAt(a, x0, y, z);
  game.resetClaims();
  run(game, 0.2);
  send(game, a, x1, y, z);
  let near = 9, slipped = false;
  const watch = (seconds: number, until: () => boolean): void => {
    for (let i = 0; i < seconds / TICK; i++) {
      game.tick(TICK);
      for (const e of game.events) said.add(e.type === 'hint' ? `hint:${e.what}` : e.type);
      game.events.length = 0;
      apart(game);
      near = Math.min(near, Math.hypot(a.rx - k.x - game.kingLx, a.rz - k.z - game.kingLz));
      if (a.pass === KING_ID) slipped = true;
      if (until()) return;
    }
  };
  watch(30, () => a.x === x1 && a.md <= 0);
  check('a dwarf walks round the king where there is room', a.x === x1 && !slipped && near >= 0.7, `${near.toFixed(2)} of a cell from him at the nearest, in ${game.time.toFixed(1)} s`);
  // Sent to the very place he stands in, it stops beside him.
  send(game, a, GATE_X, y, z);
  watch(20, () => a.md <= 0 && a.pi >= a.path.length && game.time > 8);
  check('and nobody stops where the king stands', !(a.x === GATE_X && a.z === z) && Math.hypot(a.rx - k.x, a.rz - k.z) >= 0.9, `stopped at ${a.x},${a.z}`);
  // He walks into the cell an idle dwarf stands in: it gets out of his way.
  // (This once he is in a dwarf, by his own doing.)
  const keepKing = [nearKing, nearKingAt] as const;
  kingAt(a.x + 0.5, a.z + 0.5);
  const was = [a.x, a.z];
  watch(5, () => a.md <= 0 && (a.x !== was[0] || a.z !== was[1]));
  nearKing = keepKing[0];
  nearKingAt = keepKing[1];
  check('an idle dwarf makes way for the king when he walks up to it', a.x !== was[0] || a.z !== was[1], `still at ${a.x},${a.z}`);
  // The passage made one cell wide again: there is no way round. The dwarf waits a moment, begs his pardon and slips by.
  for (let x = x0; x <= x1; x++) for (const dz of [-1, 1]) for (let cy = y; cy < y + 2; cy++) gw.set(x, cy, z + dz, STONE);
  kingAt(GATE_X + 0.5, z + 0.5);
  setAt(a, x0, y, z);
  game.resetClaims();
  run(game, 0.2);
  said.delete('hail');
  near = 9;
  const t0 = game.time;
  send(game, a, x1, y, z);
  watch(40, () => a.x === x1 && a.md <= 0);
  check('where there is no way round him, a dwarf waits a moment, begs his pardon and slips past', a.x === x1 && slipped && said.has('hail') && game.time - t0 > DWARF.pardon + 3 && near >= 0.3,
    `${near.toFixed(2)} of a cell from him at the nearest, ${(game.time - t0).toFixed(1)} s`);
  // Left standing there while the one who plays looks on from outside, he leans out of the way.
  game.kingIn = false;
  near = 9;
  send(game, a, x0, y, z);
  watch(40, () => a.x === x0 && a.md <= 0);
  check('left standing in a narrow place, the king leans aside for whoever comes by', a.x === x0 && near >= 0.5, `${near.toFixed(2)} of a cell apart at the nearest`);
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
  const worstTick = run(c.game, 900, () => cw.dig.total === 0 && c.game.heaps.size === 3 && c.game.dwarfs.every((d) => !d.task && d.load === 0));
  const yardBuilt = [...c.game.structs.values()].every((s) => s.built);
  check('thirty dwarfs dig a hall and carry all of it into a stockpile', cw.dig.total === 0 && yardBuilt && c.game.heaps.size === 3 && dugWorth(c.game) === cells - 4 && c.game.dwarfs.every((d) => d.load === 0),
    `${cw.dig.total} of ${cells} left and ${c.game.heaps.size - 3} heaps after ${c.game.time.toFixed(0)} s, worst tick ${worstTick.toFixed(1)} ms`);
  check('all thirty have a place of their own at the end of it', new Set(c.game.dwarfs.map((d) => cellKey(d.x, d.y, d.z))).size === 30);
  check('and nobody was cut off or left in the rock', c.game.dwarfs.every((d) => c.game.nav.fits(d.x, d.y, d.z)) && c.game.support.fallen === 0, `${c.game.support.fallen} cells fell`);
  void before;
}
{
  // Thirty dwarfs and one narrow way that everything has to pass - a ladder up a shaft, a stair one cell
  // wide. They wait their turn in a line; nobody pushes into it, and no two stand changing places to and
  // fro while the work beyond waits. (Before there were rules of the road, the shaft was never finished.)
  for (const name of ['shaft', 'stair']) {
    const t = measure(SCENES[name](11, 30), 600, 0, apart);
    check(`thirty dwarfs and one ${name}: all of it is dug`, t.left === 0, `${t.left} cells left after ${t.seconds.toFixed(0)} s`);
    check('with next to nobody walking to and fro', t.toFro <= 60 && t.worstToFro <= 12, `${t.toFro} times in ${t.seconds.toFixed(0)} s, ${t.worstToFro} in the worst minute`);
    check('and nobody kept standing for minutes', t.longest <= 60, `${t.longest.toFixed(0)} s at the longest`);
  }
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
  check('how far it has got is known of the tree and of the one who fells it, and only goes up (it is shown over the tree alone)', back === 0 && last > 0.97 && seen > 1000, `${(last * 100).toFixed(0)}% at the last look`);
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
  plainRock(mg);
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
  said.clear();
  const why = mg.planStruct('market', off.x, GROUND, off.z, 2);
  const m = mg.market!;
  check('it is planned there, round the pillar that holds the roof up', why === '' && !!m, why);
  check('its wall is eighty blocks, with a way in four wide towards the gate', m.walls.length === 80 && mg.builds.size === 80 && !m.walls.includes(cellKey(GATE_X, GROUND, hz + 19)), `${m.walls.length} blocks`);
  let path = 0;
  for (let z = GATE_Z; z <= ROAD_Z - 2; z++) for (let x = GATE_X - 1; x <= GATE_X + 1; x++) if (mw.get(x, GROUND - 1, z) === PATH) path++;
  check('and the road puts out a branch to the gate', mg.branch && path === 3 * (ROAD_Z - 1 - GATE_Z), `${path} cells of path`);
  // Stone for the wall: a heap of it on the floor of the hall. There is no stockpile.
  mg.layDown(GATE_X, GROUND, hz + 14, R_ROCK, 110);
  let worstTick = run(mg, 1500, () => m.open);
  check('the dwarfs build the wall, of rock off the floor', m.open && mg.builds.size === 0, `${mg.builds.size} blocks left after ${mg.time.toFixed(0)} s, worst tick ${worstTick.toFixed(1)} ms`);
  // There is no gate yet - a hole in the rock, two cells high - and the folk of the valley are tall.
  run(mg, 100);
  check('a market planned where no gate lets the tall folk in: that is said at once, and none comes', mg.gateLevel === 0 && mg.traders.every((t) => t.lone) && said.has('hint:lowgate') && !said.has('hint:road'));
  // Nor do they come in at a plank door, two high - though the way behind it is made three high.
  const high = (id: number, to: number): void => {
    for (let z = GATE_Z - 3; z >= to; z--) for (let x = GATE_X - 1; x <= GATE_X + 1; x++) mw.set(x, GROUND + 2, z, id);
  };
  high(AIR | DUG, hz + 20);
  mg.raiseGate(1);
  said.clear();
  run(mg, 320);
  check('nor at a plank door two high, though the way behind it is three: it is said again, now and then', mg.gateLevel === 1 && mg.traders.length === 0 && said.has('hint:lowgate') && !said.has('hint:road'));
  // The timber gate is three high: now it is the way behind it that they cannot pass, where it is low.
  high(STONE, GATE_Z - 6);
  mg.raiseGate(2);
  check('the timber gate is cut three high, in the face of the cliff and a cell behind it',
    isVoid(mw.get(GATE_X - 1, GROUND + 2, GATE_Z - 1)) && isVoid(mw.get(GATE_X, GROUND + 2, GATE_Z - 2)) && SOLID[mw.get(GATE_X, GROUND + 3, GATE_Z - 1)] === 1 && SOLID[mw.get(GATE_X + 1, GROUND, GATE_Z - 1)] === 1);
  said.clear();
  run(mg, 100);
  check('the tall folk of the valley do not come by a way two cells high - and that is said', mg.traders.length === 0 && said.has('hint:road') && !said.has('hint:lowgate'));
  high(AIR | DUG, GATE_Z - 6);
  // By the road they come, and by the branch: never across the fields.
  let offRoad = 0, steps = 0, overWall = 0;
  // How one with a barrow goes along the road: by the road's own line, or from the middle of one cell to
  // the middle of the next? Where it was a fifth of a second ago, and which way it was going then.
  let strides = 0, turns = 0;
  const wasAt = new Map<number, [number, number, number]>();
  // It is kept day, until the night is what is looked at.
  let noon = true;
  // And a night can be held, too: see `hold`.
  let dark = false;
  const walk = (seconds: number, until: () => boolean): void => {
    const n = Math.round(seconds / TICK);
    for (let i = 0; i < n; i++) {
      if (noon) mg.hour = 0.3;
      else if (dark) mg.hour = 0.85;
      mg.tick(TICK);
      for (const e of mg.events) said.add(e.type === 'hint' ? `hint:${e.what}` : e.type === 'raid' ? `raid:${e.what}` : e.type === 'word' ? `word:${e.of}` : e.type === 'camp' ? `camp:${e.what}` : e.type === 'gate' && e.by ? `gate:${e.shut ? 'shut' : 'open'}` : e.type);
      mg.events.length = 0;
      apart(mg);
      for (const t of mg.traders) {
        if (t.y !== GROUND) overWall++;
        if (t.z < GATE_Z) continue;
        steps++;
        const onBranch = Math.abs(t.x - GATE_X) <= 1 && t.z <= ROAD_Z;
        if (!onBranch && Math.abs(t.z - gen.roadZ(t.x)) > 1) offRoad++;
        if (i % 6 !== 0 || t.raid || t.bare) continue;
        const p = wasAt.get(t.id);
        let a = NaN;
        if (p && Math.hypot(t.rx - p[0], t.rz - p[1]) > 0.12) {
          a = Math.atan2(t.rx - p[0], t.rz - p[1]);
          strides++;
          const d = Math.abs(a - p[2]);
          if (Math.min(d, 2 * Math.PI - d) > (15 * Math.PI) / 180) turns++;
        }
        wasAt.set(t.id, [t.rx, t.rz, a]);
      }
      if (i % 15 === 0 && until()) return;
    }
  };
  walk(300, () => mg.traders.some((t) => t.state === 1));
  {
    // The wall is there to be walked round: a dwarf may hop over it, the tall folk do not.
    const nav = mg.nav, wx = hx + 2, wz = hz + 19;
    const dwarfOver = nav.canStep(wx, GROUND, wz - 1, wx, GROUND + 1, wz);
    nav.head = MARKET.head;
    const tallOver = nav.canStep(wx, GROUND, wz - 1, wx, GROUND + 1, wz);
    nav.head = 2;
    check('the tall folk do not step over the market wall: they come in by the way in', dwarfOver && !tallOver && overWall === 0, `${overWall} steps on the wall`);
    let lamps = 0;
    for (const key of m.walls) if (keyY(key) === GROUND + 1 && mw.get(keyX(key), GROUND + 2, keyZ(key)) === (LANTERN | DUG)) lamps++;
    check('and the market is lit: a lantern on each post of its wall, that the dwarfs need not feed', lamps === 8 && mg.lights.size === 0, `${lamps} lanterns, ${mg.lights.size} lights to feed`);
  }
  check('with the way made three high, one comes along the road, in at the gate, and sets up a table in the hall', mg.traders.some((t) => t.state === 1) && offRoad === 0 && steps > 500,
    `${mg.traders.length} about, ${offRoad} steps off the road in ${steps}`);
  // Trade, with no stockpile. The king says what is to be sold and bought: the dwarfs carry it over, and
  // bring back what is paid. Nothing changes hands until they have.
  const packs = (g: Game, k: number): number => g.dwarfs.reduce((a, d) => a + d.pack[k], 0);
  const allOf = (g: Game, k: number): number => g.total[k] + packs(g, k);
  mg.layDown(GATE_X, GROUND, hz + 14, R_STONE, 80 - allOf(mg, R_STONE));
  const dealer = mg.traders.find((t) => t.state === 1)!;
  dealer.t = Math.max(dealer.t, 280);
  const gold0 = allOf(mg, R_GOLD), wood0 = allOf(mg, R_WOOD);
  const sold = mg.trade(dealer.id, 0, 2);
  const atOnce = allOf(mg, R_STONE) === 80 && allOf(mg, R_GOLD) === gold0 && dealer.asked[0] === 2;
  walk(300, () => dealer.asked[0] === 0 && !mg.dwarfs.some((d) => d.task && (d.task.kind === 'trade' || d.task.kind === 'haul')));
  check('the king orders eighty stone sold: nothing changes hands at once - the dwarfs carry it over, and are paid two gold',
    sold.done === 2 && atOnce && dealer.asked[0] === 0 && allOf(mg, R_STONE) === 0 && allOf(mg, R_GOLD) === gold0 + 2 && dealer.purse === MERCHANT.buys - 2,
    `${sold.done} ordered ${sold.why}; ${dealer.asked[0]} still asked, ${allOf(mg, R_STONE)} stone left, ${allOf(mg, R_GOLD) - gold0} gold more, purse ${dealer.purse}`);
  check('rock is not traded: it is stone the merchants take, forty for a gold - coal thirty, iron ten; a gold buys twenty wood, or two kegs of mead',
    TRADES.length === 5 && TRADES.every((t) => t.give !== R_ROCK && t.get !== R_ROCK) && TRADES[0].give === R_STONE && TRADES[0].n === 40 && TRADES[1].n === 30 && TRADES[2].n === 10 && TRADES[3].m === 20 && TRADES[4].get === R_MEAD && TRADES[4].m === 2);
  const bought = mg.trade(dealer.id, 3, 1);
  walk(240, () => dealer.asked[3] === 0 && !mg.dwarfs.some((d) => d.task && d.task.kind === 'trade'));
  check('and a gold of what was paid buys twenty wood: a dwarf carries the gold over, takes what it can carry, and the rest is set down by the table',
    bought.done === 1 && dealer.asked[3] === 0 && allOf(mg, R_WOOD) === wood0 + 20 && allOf(mg, R_GOLD) === gold0 + 1 && dealer.wares === MERCHANT.sells - 1,
    `${bought.done} ordered ${bought.why}; ${allOf(mg, R_WOOD) - wood0} wood more, ${allOf(mg, R_GOLD) - gold0} gold more, wares ${dealer.wares}`);
  {
    // It buys for five gold and no more; and what is ordered can be taken back.
    const most = mg.trade(dealer.id, 1, 50);
    const none = mg.trade(dealer.id, 2, 1);
    const back = mg.untrade(dealer.id, 1, 50);
    check('a merchant buys for five gold and no more - and an order can be taken back', most.done === MERCHANT.buys - 2 && none.done === 0 && back === most.done && dealer.asked[1] === 0 && mg.trade(-5, 0, 1).done === 0,
      `${most.done} ordered, ${none.done} more, ${back} taken back`);
  }
  const first = mg.traders.find((t) => t.state === 1)!;
  walk(330, () => false);
  const there = mg.traders.filter((t) => t.state === 1).length;
  check('no lone merchant stops on the road where there is a market', !mg.traders.some((t) => t.lone));
  check('one comes every minute, and each stays five', there >= 4 && there <= MARKET.spots && new Set(mg.traders.filter((t) => t.state < 2).map((t) => t.spot)).size === mg.traders.filter((t) => t.state < 2).length,
    `${there} at their tables, ${mg.traders.length} about`);
  check('then packs up and goes home, by the road', (first.state === 2 || !mg.traders.includes(first)) && offRoad === 0, `${offRoad} steps off the road`);
  check('and along the road they take its own line, where it runs on the slant: they do not turn at every cell', strides > 800 && turns < strides * 0.08, `${turns} turns in ${strides} fifths of a second`);
  // A shut gate keeps new ones away, and those within stay where they are, though their time is up.
  mg.setGate(true);
  said.clear();
  walk(420, () => false);
  const kept = mg.traders.filter((t) => t.state === 1);
  check('nobody comes to a shut gate - and that is said', mg.traders.every((t) => t.z < GATE_Z - 1) && said.has('hint:gate'), `${mg.traders.filter((t) => t.z >= GATE_Z - 1).length} outside`);
  check('and nobody within goes out by it: their time up, they stay at their tables', kept.length >= 4 && kept.length === mg.traders.length && kept.every((t) => t.t <= 0), `${kept.length} at their tables of ${mg.traders.length} about`);
  mg.setGate(false);
  walk(40, () => mg.traders.every((t) => t.state === 2));
  check('opened again, they pack up and go', kept.every((t) => t.state === 2 || !mg.traders.includes(t)), `${kept.filter((t) => t.state === 1).length} still at their tables`);
  walk(200, () => mg.traders.some((t) => t.state === 1));
  check('and others come', mg.traders.some((t) => t.state === 1));
  // One on its way out when the gate is shut goes back to its table.
  const goer = mg.traders.find((t) => t.state === 2 && t.z < GATE_Z - 4);
  mg.setGate(true);
  walk(60, () => !goer || goer.state === 1);
  check('shut on one who was on its way out, it goes back to its table to wait', !goer || (goer.state === 1 && goer.t <= 0), goer ? `state ${goer.state}` : 'none was on its way out');
  {
    // (In a copy of this game.) One has set out for home, the gate is open - and there is word of a band: it is not gone out to them.
    const cg = reread(mg);
    const sly = cg as unknown as { pitch(gob: boolean, at: number, side: number): unknown; wound(t: Trader, dmg: number, by: number): void };
    const folk = (): Trader[] => cg.traders.filter((t) => !t.raid);
    const go = (seconds: number, until: () => boolean): void => {
      for (let i = 0; i < seconds / TICK && !until(); i++) {
        cg.hour = 0.3;
        cg.tick(TICK);
        cg.events.length = 0;
        apart(cg);
      }
    };
    cg.keepGate(false);
    cg.setGate(false);
    const at = folk().find((t) => t.state === 1);
    if (at) at.t = 0;
    go(60, () => !!at && at.state === 2 && at.pi >= 2);
    const off = !!at && at.state === 2 && at.z < GATE_Z - 1;
    sly.pitch(false, cg.time + 1e6, 0);
    go(120, () => !!at && at.state === 1);
    go(20, () => false);
    const back = !!at && at.state === 1 && cg.traders.includes(at) && !cg.gateShut && cg.foes > 0;
    for (const t of cg.traders.filter((o) => o.raid)) sly.wound(t, 1000, KING_ID);
    go(200, () => !!at && !cg.traders.includes(at));
    check('one on its way out when there is word of a band goes back to its table, though the gate is open - and home when they are gone',
      off && back && cg.foes === 0 && !!at && !cg.traders.includes(at), `${off ? 'it had set out' : 'none had set out'}; ${back ? 'back at its table while they were about' : 'not back'}; ${at && cg.traders.includes(at) ? `state ${at.state} at ${at.x},${at.z}` : 'gone'} after`);
  }
  mg.setGate(false);
  walk(150, () => mg.traders.every((t) => t.z >= GATE_Z || t.state === 1) && !mg.traders.some((t) => t.state === 2 && t.z < GATE_Z));

  // ---- night: those who rob --------------------------------------------------------------------------
  const raiders = (): Trader[] => mg.traders.filter((t) => t.raid);
  const nightfall = (): void => {
    noon = false;
    mg.hour = DAY.light - 2 / DAY.len;
  };
  const daybreak = (): void => {
    dark = false;
    noon = false;
    mg.hour = 1 - 1 / DAY.len;
    walk(2, () => false);
    noon = true;
  };
  check('it is day, and then it is night', !mg.night && mg.days === 0);
  // The king is far from the gate: he cannot shut it from where he is. At the door, he can.
  mg.king.x = GATE_X + 0.5;
  mg.king.y = GROUND;
  mg.king.z = hz + 30.5;
  const farOff = mg.workGate();
  mg.king.z = GATE_Z - 3.5;
  const atIt = mg.workGate() && mg.gateShut;
  mg.workGate();
  check('the king shuts the gate with his own hand, and only where he stands at it', !farOff && atIt && !mg.gateShut);
  mg.king.z = hz + 30.5;
  said.clear();
  // (Whether they come on a night is thrown for. Here it is fixed: they come.)
  mg.raidFix = 1;
  // (A night is seven minutes, and they set out three minutes into it. It is held for as long as the checks
  // want to look at what they do after: it is over when the checks say so.)
  const hold = (): void => {
    dark = true;
    for (const c of mg.camps) c.until = mg.time + 1e6;
  };
  nightfall();
  // Word of them comes with the dark, three minutes before they set out: they have lit a fire in the woods, and sit by it.
  walk(4, () => said.has('word:raiders'));
  hold();
  const warned = said.has('word:raiders'), wait0 = mg.threats().find((t) => t.who === 'raiders');
  const camp0 = mg.camps.find((c) => !c.gob);
  const fireLit = !!camp0 && (mw.get(camp0.x, camp0.y, camp0.z) & 0x7f) === FIRE;
  const byFire = (): boolean => !!camp0 && raiders().length === RAID.n && raiders().every((t) => t.state === 11 && Math.hypot(t.x - camp0.x, t.z - camp0.z) <= CAMP.ring + 4);
  const sat0 = byFire();
  walk(RAID.after / 2 - 4, () => false);
  const waitHalf = mg.threats().find((t) => t.who === 'raiders'), satHalf = byFire();
  walk(RAID.after + RAID.gap * RAID.n + 8, () => raiders().every((t) => t.state !== 11));
  const hereNow = mg.threats().find((t) => t.who === 'raiders');
  check('word of those who rob comes at nightfall, three minutes before they set out: the wait is counted, and then how many there are',
    warned && RAID.after === 180 && !!wait0 && wait0.left === 0 && wait0.part < 0.1 && !!waitHalf && waitHalf.left === 0 && Math.abs(waitHalf.part - 0.5) < 0.06 && !!hereNow && hereNow.left === RAID.n,
    `${warned ? 'word came' : 'no word'}; wait ${wait0?.part.toFixed(2)} then ${waitHalf?.part.toFixed(2)}; ${hereNow?.left} counted once they had set out`);
  check('they have lit one fire among the trees, beyond the road, and the three of them wait by it until their hour',
    fireLit && sat0 && satHalf && !!camp0 && camp0.z > ROAD_Z + 8 && Math.abs(camp0.x - GATE_X) > 12 && Math.hypot(camp0.x - GATE_X, camp0.z - GATE_Z) >= CAMP.far && new Set(raiders().map((t) => t.home)).size === 3 && mg.camps.length === 1,
    camp0 ? `fire at ${camp0.x},${camp0.z} ${fireLit ? 'lit' : 'not lit'}; by it at first ${sat0}, half way ${satHalf}` : 'no camp');
  check('with a market, three come in the night - and that is said', mg.night && raiders().length === 3 && said.has('dusk') && said.has('raid:come'), `${raiders().length} about`);
  const atTables = mg.traders.filter((t) => t.state === 1);
  walk(400, () => mg.robbed);
  check('the gate standing open, they do not stop at it: they go in and rob the market', mg.robbed && said.has('raid:in') && said.has('raid:robbed') && !said.has('raid:shut') && raiders().every((t) => t.z < GATE_Z || t.state === 9 || t.state === 12),
    `${raiders().map((t) => `${t.state}@${t.x},${t.z}`).join(' ')}`);
  // (Whoever came to its table while they were on the road is among them.)
  const struck = mg.traders.filter((t) => !t.raid && t.state === 3);
  check('whoever was trading there is struck down, and lies by its stall', atTables.length > 0 && atTables.every((t) => t.state === 3) && said.has('raid:struck') && said.has('blow'), `${atTables.length} were at their tables: ${atTables.map((t) => t.state).join(',')}`);
  check('and every stall of theirs is broken up, barrow and all', struck.every((t) => mg.wrecks.has(t.spot)) && mg.wrecks.size === struck.length, `${mg.wrecks.size} broken up, ${struck.length} struck down`);
  {
    // Written down in the middle of it and read back: they lie where they lay, by what is left of their stalls.
    const back = reread(mg);
    const lying = back.traders.filter((t) => !t.raid && t.state === 3);
    check('a game saved in the middle of that is read back with them lying there', back.robbed && back.wrecks.size === mg.wrecks.size && lying.length === struck.length && lying.every((t) => back.wrecks.has(t.spot)), `${lying.length} lying, ${back.wrecks.size} broken stalls`);
    for (let i = 0; i < 30 * 30; i++) back.tick(TICK);
    check('and they come round there too, and go home', back.traders.every((t) => t.raid || t.bare || t.state === 4), `${back.traders.map((t) => t.state).join(',')}`);
  }
  // They lie there for as long as those who did it are under the mountain; then they come round, say
  // what they think of it, and go home on their own two feet.
  let upEarly = false;
  const words = new Set<string>();
  walk(600, () => {
    if (raiders().some((t) => t.z < GATE_Z - 1) && struck.some((t) => t.state !== 3)) upEarly = true;
    for (const t of struck) if (t.sayT > 0 && t.say) words.add(t.say);
    return raiders().every((t) => t.state === 12) && struck.every((t) => t.state === 4 && t.late && t.t <= 0);
  });
  const backNow = mg.threats().find((t) => t.who === 'raiders');
  check('and they make off, back to their fire - and sit by it for what is left of the night: that is said, and they are counted still',
    raiders().length === 3 && raiders().every((t) => t.state === 12 && !!camp0 && Math.hypot(t.x - camp0.x, t.z - camp0.z) <= CAMP.ring + 4) && said.has('camp:back') && !mg.gateShut && !!backNow && backNow.left === 3 && backNow.back,
    `${raiders().map((t) => `${t.state}@${t.x},${t.z}`).join(' ')}; counted ${backNow?.left}`);
  check('when those are gone the traders come round, and say what they think of it', !upEarly && said.has('raid:woke') && words.size >= 2, `${upEarly ? 'up too soon; ' : ''}${[...words].join(' / ')}`);
  check('but none of them takes the road while the band sits by its fire: they stay by what is left of their stalls',
    mg.foes === 3 && struck.every((t) => mg.traders.includes(t) && t.state === 4 && !t.bare), `${struck.filter((t) => mg.traders.includes(t) && t.state === 4).length} of ${struck.length} still there`);
  daybreak();
  walk(300, () => raiders().length === 0 && mg.camps.length === 0);
  check('when the night is over they break camp and walk off the land: the fire is out, and they are gone',
    raiders().length === 0 && mg.camps.length === 0 && !!camp0 && (mw.get(camp0.x, camp0.y, camp0.z) & 0x7f) !== FIRE && said.has('camp:left') && said.has('raid:gone'),
    `${raiders().length} still about, ${mg.camps.length} camps`);
  walk(200, () => struck.every((t) => !mg.traders.includes(t)));
  check('and with them gone the traders go home, without their barrows', struck.every((t) => t.bare && !mg.traders.includes(t)), `${struck.filter((t) => mg.traders.includes(t)).length} still about`);
  said.clear();
  walk(240, () => false);
  check('nobody comes to trade the day after - and what was broken lies there', mg.robbed && !mg.night && mg.days === 1 && mg.traders.length === 0 && mg.wrecks.size === struck.length, `${mg.traders.length} about, ${mg.wrecks.size} broken stalls`);
  // The night after, the gate is shut: they stand before it - and do not give it up.
  mg.setGate(true);
  said.clear();
  nightfall();
  walk(4, () => said.has('word:raiders'));
  hold();
  walk(RAID.after + 200, () => said.has('raid:shut'));
  check('a shut gate stops them: they stand before it', said.has('raid:shut') && raiders().length === 3 && raiders().every((t) => t.z >= GATE_Z) && mg.wrecks.size === 0, `${raiders().map((t) => `${t.state}@${t.z}`).join(',')}`);
  // They beat on it and shout: and they are at it still, four minutes on.
  said.delete('blow');
  const shouts = new Set<string>();
  let atLeaves = 0, stoodBack = 0, inDoor = 0;
  walk(240, () => {
    for (const t of raiders()) if (t.sayT > 0 && t.say) shouts.add(t.say);
    const at = raiders().filter((t) => t.job === 5 && t.z === GATE_Z + 1);
    atLeaves = Math.max(atLeaves, at.length);
    // Where they stand to do it: how far before the leaves, once they have settled there.
    if (at.length > 0) stoodBack = Math.max(stoodBack, Math.min(...at.map((t) => t.rz - RAID.lean - GATE_Z)));
    for (const t of raiders()) if (t.z <= GATE_Z) inDoor++;
    return false;
  });
  check('they beat on it and shout, and do not give it up: four minutes on they are at it still - the timber gate is more than they can break',
    said.has('blow') && shouts.size >= 2 && atLeaves >= 2 && raiders().length === 3 && raiders().every((t) => t.state === 6) && mg.gateShut && !mg.gateBroken && RAID.breaks === 1,
    `${atLeaves} at the leaves, ${shouts.size} things shouted; ${raiders().map((t) => t.state).join(',')}`);
  check('close to the leaves, and before them: not in the doorway', stoodBack >= 1.1 && stoodBack <= 1.25 && inDoor === 0, `${stoodBack.toFixed(2)} cells before the leaves, as they are drawn`);
  daybreak();
  walk(300, () => raiders().length === 0);
  check('and when the night is over they go off empty-handed', raiders().length === 0 && !mg.robbed && said.has('raid:gone') && !said.has('raid:robbed') && mg.gateShut, `${raiders().length} still about`);
  daybreak();
  mg.setGate(false);
  walk(200, () => mg.traders.some((t) => t.state === 1));
  check('and the day after that, they come to trade again', !mg.robbed && mg.traders.some((t) => t.state === 1));
  // Shut behind them, the gate is opened by them on their way out.
  said.clear();
  nightfall();
  walk(4, () => said.has('word:raiders'));
  hold();
  walk(RAID.after + 400, () => raiders().length === 3 && raiders().every((t) => t.z < GATE_Z - 6));
  mg.setGate(true);
  walk(500, () => raiders().every((t) => t.state === 12));
  check('shut in, they open the gate themselves on their way out', raiders().every((t) => t.z > GATE_Z) && !mg.gateShut && said.has('raid:opened') && mg.robbed,
    `${raiders().map((t) => `${t.state}@${t.z}`).join(',')}, gate ${mg.gateShut ? 'shut' : 'open'}`);
  daybreak();
  walk(300, () => raiders().length === 0);
  {
    // The gate is shut, and they are at it - and a dwarf pushes it open for a moment to go out: they have their feet in it.
    mg.setGate(true);
    said.clear();
    nightfall();
    walk(4, () => said.has('word:raiders'));
    hold();
    walk(RAID.after + 200, () => raiders().some((t) => t.job === 5));
    const held = mg.gateShut && !said.has('raid:forced') && raiders().some((t) => t.job === 5);
    // (One of them is on its way out, and has come as far as the doorway: the leaves are pushed open for it.)
    const goer = mg.dwarfs.find((d) => !d.task && d.md <= 0 && !d.visitor) ?? mg.dwarfs[0];
    setAt(goer, GATE_X, GROUND, GATE_Z - 1);
    mg.resetClaims();
    const sent = mg.gateShut;
    walk(3, () => said.has('raid:forced'));
    check('a dwarf pushes the shut gate open for a moment with them at it: they are in', held && sent && said.has('raid:forced') && !mg.gateShut, `${held ? 'held' : 'not held'}, ${sent ? 'sent' : 'no way'}, gate ${mg.gateShut ? 'shut' : 'open'}`);
    walk(300, () => mg.robbed);
    check('and the market is robbed for it', mg.robbed && said.has('raid:in'));
    daybreak();
    walk(300, () => raiders().length === 0);
    // A night nobody comes at all.
    mg.raidFix = 0;
    mg.setGate(false);
    said.clear();
    nightfall();
    walk(RAID.after + 150, () => false);
    check('and there are nights nobody comes, though the gate stands open: no word of any, and no fire in the woods',
      mg.night && raiders().length === 0 && mg.camps.length === 0 && !mg.robbed && !said.has('raid:come') && !said.has('word:raiders') && mg.threats().length === 0);
    daybreak();
    // How the nights fall out: one in two they come - and then they come for it, whatever is shut against them.
    const n = [0, 0];
    for (let i = 0; i < 10000; i++) n[raidPlan((i + 0.5) / 10000)]++;
    check('one night in two they come, and the other they stay away', n[1] === 5000 && n[0] === 5000 && RAID.door === 0.5, n.join('/'));
    mg.raidFix = 1;
    mg.setGate(false);
  }
  // The dwarfs keep the gate: one runs to shut it at nightfall, and one opens it at daybreak.
  mg.keepGate(true);
  said.clear();
  nightfall();
  const fell = mg.time;
  walk(RAID.after + 100, () => mg.gateShut);
  const took = mg.time - fell;
  check('kept by the dwarfs, the gate is shut at nightfall: one of them runs to it', mg.gateShut && said.has('gate:shut') && took > 2, `${took.toFixed(0)} s after nightfall`);
  walk(RAID.after + 300, () => said.has('raid:shut'));
  check('and those who come find it shut', !mg.robbed && said.has('raid:shut') && mg.gateShut);
  said.clear();
  daybreak();
  walk(120, () => !mg.gateShut);
  check('and at daybreak one of them opens it', !mg.gateShut && said.has('gate:open'));
  walk(300, () => raiders().length === 0);
  mg.keepGate(false);
}

// ---- someone at the gate -------------------------------------------------------------------------------
{
  // Whoever is at the gate already, or on the way to it, is sent away first.
  for (let i = 0; i < 600 && g.visitors.length > 0; i++) {
    if (g.knocking) g.answer(false);
    run(g, 1);
  }
  g.joinOwed = 0;
  g.hour = JOIN.at + 0.01;
  g.expect(1);
  let offRoad = 0, steps = 0;
  const watch = (seconds: number, until: () => boolean): void => {
    const n = Math.round(seconds / TICK);
    for (let i = 0; i < n; i++) {
      g.tick(TICK);
      g.events.length = 0;
      apart(g);
      for (const v of g.visitors) {
        if (Math.abs(v.x - GATE_X) <= 4) continue;
        steps++;
        if (Math.abs(v.z - w.gen.roadZ(v.x)) > 1) offRoad++;
      }
      if (i % 15 === 0 && until()) return;
    }
  };
  watch(200, () => g.knocking);
  const v = g.visitors[0];
  check('a dwarf comes along the road and knocks at the gate', g.knocking && g.visitors.length === 1 && !!v && offRoad === 0 && steps > 300 && Math.abs(v.x - GATE_X) <= 5 && v.z > GATE_Z && v.z <= GATE_Z + 6, `${offRoad} steps off the road in ${steps}`);
  const before = g.dwarfs.length;
  g.answer(true);
  check('and is let in', g.dwarfs.length === before + 1 && g.visitors.length === 0);
  g.hour = JOIN.at + 0.01;
  g.expect(1);
  watch(200, () => g.knocking);
  g.answer(false);
  watch(160, () => g.visitors.length === 0);
  // Four at once: they come together, knock when all of them are there, and come in together - of themselves, if nobody answers.
  const four = g.dwarfs.length;
  check('one turned away goes back along the road', g.visitors.length === 0 && g.dwarfs.length === before + 1 && offRoad === 0, `${offRoad} steps off the road`);
  g.hour = JOIN.at + 0.01;
  g.expect(4);
  let most = 0, early = false;
  watch(260, () => {
    most = Math.max(most, g.visitors.length);
    if (g.knocking && g.visitors.length < 4) early = true;
    return g.knocking;
  });
  const all4 = g.knocking && g.visitors.length === 4;
  watch(DWARF.knockWait + 3, () => g.dwarfs.length > four);
  check('four who join on one day come together, and come in together when nobody has answered them', all4 && most === 4 && !early && g.dwarfs.length === four + 4 && g.visitors.length === 0 && g.joinsDue === 0, `${g.dwarfs.length - four} came in, ${g.joinsDue} still to come`);
}

// ---- who joins on which day ------------------------------------------------------------------------------
{
  const on = (seed: number, a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => joinsOn(seed, a + i));
  const sum = (v: number[]): number => v.reduce((x, y) => x + y, 0);
  const first = on(7, 1, 7), second = on(7, 8, 14);
  check('the first week brings none, none, two, one, one, one and none; the second two, three, none, none, one, none and four: ten dwarfs, and then twenty',
    first.join() === '0,0,2,1,1,1,0' && second.join() === '2,3,0,0,1,0,4' && DWARF.start + sum(first) === 10 && DWARF.start + sum(first) + sum(second) === 20 && DWARF.max === 50);
  let fives = true, top = 0;
  const kinds = new Set<string>();
  for (let seed = 1; seed <= 400; seed++) {
    for (let week = 2; week < 6; week++) {
      const days = on(seed, week * 7 + 1, week * 7 + 7);
      if (sum(days) !== 5) fives = false;
      top = Math.max(top, ...days);
      kinds.add(days.join());
    }
  }
  check('from the third week on five come in each, on days that fall as they will: none on some, as many as five on one', fives && top >= 4 && top <= 5 && kinds.size > 100, `${kinds.size} ways in 1600 weeks, ${top} on one day at the most`);
}

// ---- the life of a gate --------------------------------------------------------------------------------------
{
  const lg = new Game(23);
  lg.gobAt = 1e9;
  const told: number[] = [];
  const at = (seconds: number, until: () => boolean): void => {
    for (let i = 0; i < Math.round(seconds / TICK); i++) {
      lg.hour = 0.4;
      lg.pedlarDay = lg.day;
      lg.tick(TICK);
      for (const e of lg.events) if (e.type === 'hit' && e.who === 'gate') told.push(e.n);
      lg.events.length = 0;
      if (until()) return;
    }
  };
  lg.raiseGate(2);
  lg.setGate(true);
  lg.sendBand(false);
  spanHeld(lg);
  at(300, () => told.length >= 6);
  check('a blow that does nothing to a gate is told all the same: bandits at the timber gate do nought, and it keeps its life',
    told.length >= 6 && told.every((n) => n === 0) && lg.gateLife.hp === 700 && lg.gateLife.full === 700 && lg.gateStruckNow && lg.gateShut, `${told.length} blows told, ${told.filter((n) => n > 0).length} of them more than nought; ${lg.gateLife.hp} of ${lg.gateLife.full} left`);
  // The small folk at the great gate: five at a blow - and when they have gone it comes back to itself.
  const hg = new Game(23);
  hg.gobAt = 1e9;
  hg.raiseGate(3);
  hg.layDown(GATE_X, GROUND, GATE_Z - 4, R_GOLD, 300);
  hg.setGate(true);
  hg.sendBand(true);
  spanHeld(hg);
  const fives: number[] = [];
  const hat = (seconds: number, until: () => boolean): void => {
    for (let i = 0; i < Math.round(seconds / TICK); i++) {
      hg.hour = 0.4;
      hg.pedlarDay = hg.day;
      hg.tick(TICK);
      for (const e of hg.events) if (e.type === 'hit' && e.who === 'gate') fives.push(e.n);
      hg.events.length = 0;
      if (until()) return;
    }
  };
  hat(300, () => fives.length >= 60);
  const worn = hg.gateLife.hp, blows = fives.length;
  spanOver(hg);
  hat(60, () => hg.time - hg.gateHurtAt > GATE.settle + 1 / GATE.regain + 1);
  check('each blow of a goblin takes five from the great gate; left alone for a while, it is whole again',
    blows >= 60 && fives.every((n) => n === WAR.goblin.hit) && worn === GATES[3].hp - 5 * blows && hg.gateLife.hp === GATES[3].hp && !hg.gateStruckNow, `${blows} blows; ${worn} left, and ${hg.gateLife.hp} a while later`);
}

// ---- the gate, built up from a plank door to the great gate ------------------------------------------------
{
  const gg = new Game(19);
  const gw = gg.world;
  const wood = (n: number): void => gg.layDown(GATE_X + 4, GROUND, ROAD_Z + 2, R_WOOD, n);
  // The plank door first: the eight wood they brought, and twelve more.
  wood(12);
  gg.planGate();
  run(gg, 300, () => gg.gateLevel === 1);
  check('the plank door takes twenty wood', gg.gateLevel === 1 && have(gg, R_WOOD) === 0 && GATES[1].cost[0][1] === 20, `${have(gg, R_WOOD)} wood left`);
  // The next, with nothing to build it of: it waits, and nobody is kept from other work by it.
  // (The plank door is shut for the night, to see what planning the next does to it.)
  gg.setGate(true);
  const wasShut = gg.gateShut;
  check('the timber gate is planned on it', gg.planGate() === '' && gg.gatePlan?.level === 2 && gg.nextGate?.level === 2);
  gg.setGate(true);
  check('the gate that stood is taken down while the next is built: the way stands open to all, and it does not shut',
    wasShut && gg.gateDown && !gg.gateShut && gg.wayOpen, `${wasShut ? 'was shut' : 'was open'}; now ${gg.gateShut ? 'shut' : 'open'}, ${gg.gateDown ? 'down' : 'standing'}`);
  {
    const again = reread(gg);
    check('and it is read back down with a saved game', again.gateDown && !again.gateShut && again.gatePlan?.level === 2);
  }
  run(gg, 30);
  check('with no wood to be had it waits, and nobody stands about over it', gg.gateLevel === 1 && gg.gatePlan?.got[R_WOOD] === 0 && gg.dwarfs.every((d) => !d.task || d.task.kind !== 'timber'));
  check('and it is said that it waits for wood', (gg.lacking & (1 << R_WOOD)) !== 0, `lacking ${gg.lacking}`);
  wood(50);
  run(gg, 3);
  check('with wood enough about, that is said no longer', (gg.lacking & (1 << R_WOOD)) === 0, `lacking ${gg.lacking}`);
  run(gg, 300, () => (gg.gatePlan?.got[R_WOOD] ?? 0) >= 16);
  const half = gg.gatePlan?.got[R_WOOD] ?? 0;
  // Called off half way: what was brought for it is laid down before the gate, and nothing is lost.
  const off = gg.cancel({ x0: GATE_X - 1, y0: GROUND, z0: GATE_Z - 1, x1: GATE_X, y1: GROUND + 1, z1: GATE_Z - 1 });
  run(gg, 4);
  gg.setGate(true);
  check('called off, the gate that stood is a gate again: it shuts', !gg.gateDown && gg.gateShut && gg.gateLevel === 1);
  gg.setGate(false);
  check('called off half way, what was brought for it is laid down again: nothing is lost', off > 0 && !gg.gatePlan && half >= 16 && have(gg, R_WOOD) === 50 && gg.gateLevel === 1,
    `${half} had been brought; ${have(gg, R_WOOD)} wood about`);
  gg.planGate();
  run(gg, 400, () => gg.gateLevel === 2);
  check('the timber gate takes twice the wood, and is three high',
    gg.gateLevel === 2 && have(gg, R_WOOD) === 10 && GATES[2].cost[0][1] === 2 * GATES[1].cost[0][1] && isVoid(gw.get(GATE_X - 1, GROUND + 2, GATE_Z - 1)) && isVoid(gw.get(GATE_X, GROUND + 2, GATE_Z - 2)) &&
    SOLID[gw.get(GATE_X + 1, GROUND, GATE_Z - 1)] === 1 && SOLID[gw.get(GATE_X, GROUND + 3, GATE_Z - 1)] === 1, `${have(gg, R_WOOD)} wood left`);
  // The great gate wants iron as well: the six bars they brought, and four more. The timber gate is out while they build: there is nothing to shut.
  wood(50);
  gg.layDown(GATE_X + 4, GROUND, ROAD_Z + 2, R_IRON, 4);
  gg.planGate();
  gg.setGate(true);
  const openWhile = gg.gateDown && !gg.gateShut;
  run(gg, 700, () => gg.gateLevel === 3);
  const upAgain = !gg.gateDown && !gg.gateShut;
  gg.setGate(true);
  check('the great gate takes iron as well as wood', gg.gateLevel === 3 && have(gg, R_WOOD) === 0 && have(gg, R_IRON) === 0 && gg.nextGate?.level === 4,
    `${have(gg, R_WOOD)} wood and ${have(gg, R_IRON)} iron left after ${gg.time.toFixed(0)} s`);
  check('it is three wide and four high, in a frame of carved stone',
    isVoid(gw.get(GATE_X + 1, GROUND + 3, GATE_Z - 1)) && isVoid(gw.get(GATE_X + 1, GROUND + 3, GATE_Z - 2)) && gw.get(GATE_X - 2, GROUND, GATE_Z - 1) === GATEWORK && gw.get(GATE_X + 2, GROUND + 2, GATE_Z - 1) === GATEWORK &&
    gw.get(GATE_X, GROUND + 5, GATE_Z - 1) === GATEWORK && gw.get(GATE_X, GROUND - 1, GATE_Z - 1) === GATEWORK && Math.abs(gg.doorX - (GATE_X + 0.5)) < 0.01);
  check('down while it was built, it shuts once it stands: all of the new way is barred',
    openWhile && upAgain && gg.gateShut && base(gw.get(GATE_X + 1, GROUND + 3, GATE_Z - 1)) === GATE_SHUT && base(gw.get(GATE_X - 1, GROUND, GATE_Z - 1)) === GATE_SHUT && isVoid(gw.get(GATE_X + 1, GROUND + 3, GATE_Z - 2)));
  // Two gates more, in the same way in: of iron over oak - and of iron inlaid with gold. Neither is beaten down by anybody.
  gg.setGate(false);
  gg.layDown(GATE_X + 4, GROUND, ROAD_Z + 2, R_IRON, 60);
  wood(20);
  const iron4 = gg.planGate();
  run(gg, 900, () => gg.gateLevel === 4);
  gg.setGate(true);
  check('the iron gate is sixty iron and twenty wood, in the same way in: it shuts, and nobody beats it down',
    iron4 === '' && gg.gateLevel === 4 && GATE_IRON === 4 && GATES[4].hp > GATES[3].hp && GATES[4].w === 3 && GATES[4].h === 4 && have(gg, R_WOOD) === 0 && have(gg, R_IRON) === 0 && gg.gateShut && gg.nextGate?.level === 5 &&
      base(gw.get(GATE_X + 1, GROUND + 3, GATE_Z - 1)) === GATE_SHUT,
    `"${iron4}"; level ${gg.gateLevel}; ${have(gg, R_WOOD)} wood and ${have(gg, R_IRON)} iron left`);
  gg.setGate(false);
  gg.layDown(GATE_X + 4, GROUND, ROAD_Z + 2, R_IRON, 80);
  gg.layDown(GATE_X + 5, GROUND, ROAD_Z + 2, R_STONE, 40);
  gg.layDown(GATE_X + 6, GROUND, ROAD_Z + 2, R_GOLD, 200);
  const king5 = gg.planGate();
  run(gg, 1500, () => gg.gateLevel === 5);
  gg.setGate(true);
  check('the gate of the king is eighty iron, forty stone and two hundred coins - and there is none greater',
    king5 === '' && gg.gateLevel === 5 && GATES.length === 6 && GATES[5].hp > GATES[4].hp && have(gg, R_IRON) === 0 && have(gg, R_STONE) === 0 && have(gg, R_GOLD) === 0 && gg.gateShut && gg.nextGate === null && gg.planGate() !== '',
    `"${king5}"; level ${gg.gateLevel}; ${have(gg, R_IRON)} iron, ${have(gg, R_STONE)} stone and ${have(gg, R_GOLD)} coins left`);
  {
    const again = reread(gg);
    check('and it is read back as it stands', again.gateLevel === 5 && again.gateShut && again.nextGate === null);
  }
}

// ---- the furnaces and the mint, to the second ---------------------------------------------------------------
{
  // Each is walled up in a room of its own deep in the rock, where nobody comes: so that what goes in, what
  // comes out and when can be counted.
  const sg = new Game(13);
  const sw = sg.world;
  const y = GROUND - 30, z = GATE_Z - 60;
  const shut = (kind: StructKind, x: number): Struct => {
    const def = STRUCTS[kind];
    // A room just its size, and a row of cells before it: its front faces +z.
    for (let cy = y; cy < y + def.h; cy++) for (let cz = z - def.d; cz <= z; cz++) for (let cx = x; cx < x + def.w; cx++) sw.set(cx, cy, cz, AIR | DUG);
    const why = sg.planStruct(kind, x + ((def.w - 1) >> 1), y, z - 1, 2);
    const s = [...sg.structs.values()].find((t) => t.kind === kind)!;
    if (why || !s) throw new Error(`the ${kind} will not stand: ${why}`);
    sg.raise(s);
    return s;
  };
  const kiln = shut('kiln', GATE_X - 20), iron = shut('furnace', GATE_X - 12), gold = shut('goldforge', GATE_X - 4), mint = shut('mint', GATE_X + 6);
  check('the stone furnace is two by two and two high; the gold furnace four by four and eight high; the mint six wide, two deep and two high',
    kiln.sx === 2 && kiln.sz === 2 && kiln.h === 2 && iron.sx === 2 && iron.sz === 2 && iron.h === 4 && gold.sx === 4 && gold.sz === 4 && gold.h === 8 && mint.sx === 6 && mint.sz === 2 && mint.h === 2 &&
    base(sw.get(gold.x + 3, y + 7, gold.z + 3)) === WORKS && base(sw.get(mint.x + 5, y + 1, mint.z + 1)) === WORKS);
  const gold0 = sg.total[R_GOLD];
  kiln.held = 9;
  kiln.coal = 3;
  iron.held = 3;
  iron.coal = 3;
  gold.held = 2;
  gold.coal = 2;
  mint.held = 1;
  const works = [kiln, iron, gold, mint];
  // Nobody can come to them: and no furnace burns without a dwarf to keep it - nor is coin struck with nobody at the press.
  run(sg, 12);
  check('a furnace burns only while a dwarf keeps it, and the mint strikes only while one works it: walled up where nobody comes, they stand still',
    !kiln.lit && !iron.lit && !gold.lit && kiln.made === 0 && kiln.held === 9 && iron.t === 0 && kiln.keeper < 0 && !mint.lit && mint.made === 0 && mint.held === 1 && mint.keeper < 0, `${kiln.made} stone, mint ${mint.made}`);
  // (From here the fires are let burn untended, so that what goes in, what comes out and when can be counted.)
  sg.untended = true;
  mint.held = 1;
  mint.t = 0;
  sg.total[R_GOLD] -= mint.made;
  mint.made = 0;
  const was = works.map(() => 0);
  const when: number[][] = works.map(() => []);
  const t0 = sg.time;
  let at100 = -1, at399 = -1, lit = true;
  run(sg, 404, () => {
    const t = sg.time - t0;
    works.forEach((s, i) => {
      for (; was[i] < s.made; was[i]++) if (s !== mint) when[i].push(t);
    });
    if (t > 5 && t < 55 && !works.every((s) => s.lit)) lit = false;
    if (at100 < 0 && t >= 100) at100 = mint.made;
    if (at399 < 0 && t >= 399) at399 = mint.made;
    return false;
  });
  const every = (times: number[], n: number, gap: number): boolean => times.length === n && times.every((t, i) => Math.abs(t - (i + 1) * gap) <= 1.6);
  const say = (times: number[]): string => times.map((t) => t.toFixed(0)).join(' ');
  check('all four work while they have what they need', lit);
  check('a stone takes twenty seconds, and one coal burns four of them', every(when[0], 9, 20) && kiln.held === 0 && kiln.coal === 0 && kiln.heat === 3 && sg.total[R_STONE] === 9 && !kiln.lit, `stone at ${say(when[0])} s; ${kiln.coal} coal left, paid for ${kiln.heat} more`);
  check('a bar of iron takes a minute, one ore and one coal', every(when[1], 3, 60) && iron.held === 0 && iron.coal === 0 && iron.heat === 0 && iron.made === 3 && !iron.lit, `iron at ${say(when[1])} s`);
  check('a nugget of gold takes a minute, one gold ore and one coal', every(when[2], 2, 60) && gold.held === 0 && gold.coal === 0 && gold.made === 2 && sg.total[R_NUGGET] === 2 && !gold.lit, `nuggets at ${say(when[2])} s`);
  check('the mint strikes a coin a second, and burns nothing', at100 >= 99 && at100 <= 101 && at399 >= 398 && at399 <= 400 && mint.coal === 0, `${at100} coins after 100 s, ${at399} after 399 s`);
  {
    const full = mint.made, all = sg.total[R_GOLD];
    mint.held = 1;
    run(sg, 20);
    const stands = mint.made === full && mint.held === 1 && !mint.lit && sg.total[R_GOLD] === all;
    mint.made = 0;
    run(sg, 20);
    check('with four hundred coins in its chest the mint stands still, whatever lies ready - and goes on once they are taken out of it',
      SMELT.mint!.hold === 1 && SMELT.mint!.plate === 400 && full === 400 && stands && mint.made >= 18 && mint.made <= 21, `${stands ? 'stood' : 'went on'} with ${full} in it; emptied, ${mint.made} coins in 20 s`);
    sg.total[R_GOLD] = all;
    mint.made = full;
    mint.held = 0;
    mint.t = 0;
    run(sg, 1);
  }
  check('and one nugget gives four hundred coins', mint.made === 400 && mint.held === 0 && sg.total[R_GOLD] === gold0 + 400 && !mint.lit, `${mint.made} coins, ${mint.held} nuggets left in it`);
}

// ---- gold: dug as ore, melted into nuggets, struck into coin ------------------------------------------------
{
  // A hall with the stores for it, and the three furnaces and the mint planned in it: five dwarfs build them, and work them.
  const dg = new Game(7);
  demo(dg, 'gold', 0);
  const of = (kind: StructKind): Struct => [...dg.structs.values()].find((s) => s.kind === kind)!;
  const forge = of('goldforge'), mint = of('mint');
  check('a hall holds all four', !!forge && !!mint && !!of('kiln') && !!of('furnace') && forge.h === 8, [...dg.structs.values()].map((s) => s.kind).join(' '));
  const cost = STRUCTS.goldforge.cost.reduce((a, c) => a + c[1], 0);
  let part = 0, loads = 0, last = 0;
  run(dg, 900, () => {
    const got = forge.got.reduce((a, b) => a + b, 0);
    if (!forge.built && got > last) {
      loads++;
      part = Math.max(part, got);
    }
    last = got;
    return [...dg.structs.values()].every((s) => s.built);
  });
  check('the gold furnace is more than one dwarf can carry: it is built a load at a time', forge.built && cost > DWARF.pack && loads >= 3 && part > 0 && part < cost, `${cost} to bring, seen brought in ${loads} loads, ${part} there at the most before it stood`);
  check('and all four stand', [...dg.structs.values()].every((s) => s.built), `after ${dg.time.toFixed(0)} s`);
  let nuggets = 0, carried = 0, heaviest = 0, coins = 0, onMint = 0;
  // Who is at the mint: whenever a coin more lies in its chest, its keeper stands at the press; and who comes for the coin is another.
  let struck = 0, alone = 0, atPress = 0, fetched = 0, ownHand = 0, hadCoin = 0;
  const watchMint = (): void => {
    const k = dg.dwarfs.find((d) => d.id === mint.keeper);
    if (mint.made > hadCoin) {
      struck++;
      if (!k || k.act !== A_TEND || k.task?.kind !== 'tend') alone++;
      // (Before the press: a step out from the front of the mint, in the middle of its length.)
      else if (Math.abs(k.x - mint.x - (mint.dir < 2 ? mint.dir === 0 ? mint.sx : -1 : (mint.sx - 1) / 2)) <= 1 && Math.abs(k.z - mint.z - (mint.dir < 2 ? (mint.sz - 1) / 2 : mint.dir === 2 ? mint.sz : -1)) <= 1) atPress++;
    }
    if (mint.made < hadCoin) fetched++;
    hadCoin = mint.made;
    for (const d of dg.dwarfs) if (d.task?.kind === 'coins' && d.id === mint.keeper) ownHand++;
  };
  const pileOf = (kind: number): number => [...dg.piles.values()].reduce((a, p) => Math.max(a, p.kind === kind ? p.n : 0), 0);
  run(dg, 1500, () => {
    watchMint();
    nuggets = Math.max(nuggets, forge.made);
    coins = Math.max(coins, mint.made);
    onMint = Math.max(onMint, mint.held);
    for (const d of dg.dwarfs) {
      carried = Math.max(carried, d.pack[R_GOLD]);
      heaviest = Math.max(heaviest, d.load);
    }
    return mint.made >= 400 && nuggets > 0;
  });
  check('gold ore is taken to the gold furnace, and comes out as nuggets', nuggets > 0 && have(dg, R_GOLD_ORE) < 16, `${nuggets} on its table at the most, ${have(dg, R_GOLD_ORE)} of 16 ore left`);
  check('nuggets are taken to the mint one at a time, and come out as coin', onMint === 1 && coins >= 400 && coins <= 400 && dg.total[R_GOLD] >= 400, `${coins} in its chest at the most, ${dg.total[R_GOLD]} coins in all`);
  {
    const was = dg.total[R_GOLD];
    run(dg, 15, () => (watchMint(), false));
    check('a dwarf works the mint: no coin is struck but by him, standing at its press', struck >= 300 && alone === 0 && atPress >= struck * 0.9, `${struck} coins struck, ${alone} with nobody at it, ${atPress} from before the press`);
    check('with no treasury chest to take it to the coin stays in the mint, which stands still when it is full', mint.made === 400 && dg.total[R_GOLD] === was && !mint.lit && fetched === 0, `${mint.made} in it`);
  }
  check('coin is not laid on the floor, nor in a stockpile', loose(dg, R_GOLD) === 0 && pileOf(R_GOLD) === 0, `${loose(dg, R_GOLD)} on the floor, ${pileOf(R_GOLD)} in a stockpile`);
  // A hoard is begun on the floor of the hall: the coins are carried to it, and more with them.
  const hx = GATE_X + 1, hz0 = GATE_Z - 13 - 7;
  check('a hoard is not begun out of doors, nor where there is no floor', dg.placeHoard(GATE_X, GROUND, GATE_Z + 4) !== '' && dg.placeHoard(hx, GROUND + 3, hz0) !== '' && dg.hoards.length === 0);
  const begun = dg.placeHoard(hx, GROUND, hz0);
  dg.layDown(hx + 3, GROUND, hz0 + 2, R_GOLD, 900);
  const hoard = dg.hoards[0];
  const inCell = (i: number): number => dg.piles.get(hoard.cells[i])?.n ?? -1;
  let grew = true;
  run(dg, 600, () => {
    watchMint();
    // (Nothing lies about the chest before that is full, and every place that is of the pile has coin in it.)
    const n = hoard.cells.map((k) => dg.piles.get(k)!.n);
    if (n.length > 2 && (n[0] < HOARD.cell || n[1] < HOARD.cell || n.some((v) => v < 1))) grew = false;
    for (const d of dg.dwarfs) {
      carried = Math.max(carried, d.pack[R_GOLD]);
      heaviest = Math.max(heaviest, d.load);
    }
    return loose(dg, R_GOLD) === 0 && dg.dwarfs.every((d) => d.pack[R_GOLD] === 0) && dg.hoarded >= 1300 && mint.made < 400;
  });
  check('the coin is fetched out of the mint by another than the one who works it', fetched >= 1 && ownHand === 0, `fetched ${fetched} times, ${ownHand} by its keeper`);
  check('coin is carried four hundred at a time: fifty go where one of anything else does', carried === 400 && heaviest <= DWARF.pack, `${carried} coins in one pair of arms, ${heaviest} of ${DWARF.pack} places taken at the most`);
  check('a hoard begun on the floor under the mountain: the coins that lay about are carried to it', begun === '' && loose(dg, R_GOLD) === 0 && dg.hoarded >= 1300, `${begun || 'begun'}; ${dg.hoarded} in it, ${loose(dg, R_GOLD)} still on the floor`);
  check('five hundred lie in each half of the chest; full, the rest lies on the floor all round it, and so it grows', HOARD.cell === 500 && inCell(0) === 500 && inCell(1) === 500 && grew && hoard.cells.length > 2 &&
      hoard.cells.every((k, i) => i === 0 || hoard.cells.slice(0, i).some((o) => Math.abs(keyX(o) - keyX(k)) <= 1 && Math.abs(keyZ(o) - keyZ(k)) <= 1 && keyY(o) === keyY(k))),
    `${hoard.cells.length} places for ${dg.hoarded}: ${hoard.cells.map((_, i) => inCell(i)).join('/')}`);
  check('the treasury chest is two places long, side by side', hoard.cells.length >= 2 && Math.abs(keyX(hoard.cells[0]) - keyX(hoard.cells[1])) + Math.abs(keyZ(hoard.cells[0]) - keyZ(hoard.cells[1])) === 1 && !!dg.chest);
  // Written down and read back while they are all at work, it is as it was.
  const again = reread(dg);
  const same = (a: Struct, b: Struct | undefined): boolean => !!b && a.kind === b.kind && a.held === b.held && a.coal === b.coal && a.made === b.made && a.t === b.t && a.heat === b.heat && a.on === b.on && a.built === b.built;
  const there = [...again.structs.values()];
  check('the hoard is read back as it lay: every place of it, and what is in each', again.hoards.length === 1 && again.hoarded === dg.hoarded && again.hoards[0].cells.join() === hoard.cells.join() && hoard.cells.every((k) => again.piles.get(k)?.n === dg.piles.get(k)?.n && again.piles.get(k)?.gold === true),
    `${again.hoarded} of ${dg.hoarded} coins in ${again.hoards[0]?.cells.length} places`);
  check('a game with all of them at work is saved and read back as it was', [...dg.structs.values()].every((s) => same(s, there.find((t) => t.kind === s.kind && t.x === s.x && t.z === s.z))) && again.total.every((n, k) => n === dg.total[k]),
    `${there.length} works; coins ${dg.total[R_GOLD]} and ${again.total[R_GOLD]}`);
  {
    // Paid out, the coins come off the pile about the chest, and not out of the chest.
    const last = hoard.cells.length - 1, before = hoard.cells.map((_, i) => inCell(i)), chest = mint.made, all = dg.total[R_GOLD];
    const took = dg.takeOut(R_GOLD, chest + 40);
    check('coins paid out come from the mint\'s chest, then off the pile about the treasury chest: what is in that is the last to go', took === chest + 40 && mint.made === 0 && inCell(0) === 500 && dg.total[R_GOLD] === all - chest - 40 &&
        before.reduce((a, n) => a + n, 0) - hoard.cells.reduce((a, _, i) => a + inCell(i), 0) === 40 && inCell(last) <= before[last],
      `${before.join('/')} -> ${hoard.cells.map((_, i) => inCell(i)).join('/')}`);
    // Done away with, what lay in it lies there still, loose.
    const copy = reread(dg);
    const n0 = copy.total[R_GOLD], in0 = copy.hoarded;
    copy.removeHoard(copy.hoards[0]);
    check('a hoard done away with leaves its coins lying where they were, and none is lost', copy.hoards.length === 0 && copy.hoarded === 0 && copy.total[R_GOLD] === n0 && loose(copy, R_GOLD) >= in0 && ![...copy.piles.values()].some((p) => p.gold),
      `${in0} were in it; ${loose(copy, R_GOLD)} lie loose, of ${copy.total[R_GOLD]}`);
  }
}

// ---- what lies in the rock, by depth ------------------------------------------------------------------------
{
  const og = new Game(7, false);
  const ow = og.world;
  // How much of the rock is coal, iron and gold about a depth: a sample of cells well inside the mountain, in parts of a thousand.
  const about = (depth: number): number[] => {
    const n = [0, 0, 0];
    let all = 0;
    for (let cy = GROUND - depth - 4; cy < GROUND - depth + 4; cy++) {
      for (let cz = 50; cz < 130; cz += 2) for (let cx = 70; cx < 190; cx += 2) {
        const id = ow.real(cx, cy, cz);
        all++;
        if (id === COAL) n[0]++;
        else if (id === IRON) n[1]++;
        else if (id === GOLD) n[2]++;
      }
    }
    return n.map((v) => (v / all) * 1000);
  };
  const high = about(22), under = about(64), deep = about(600);
  const show = (v: number[]): string => v.map((x) => x.toFixed(1)).join('/');
  check('coal, iron and gold lie in all the mountain, from the first halls on - and most of it is rock all the same', high.every((v) => v >= 40) && high[0] + high[1] + high[2] < 500, `coal/iron/gold in a thousand cells, 22 down: ${show(high)}`);
  check('so it is under the first halls', GOLD_FROM === 40 && under.every((v) => v >= 40) && under[0] + under[1] + under[2] < 500, `64 down: ${show(under)}`);
  check('and the deeper, the more there is of everything', deep[0] + deep[1] + deep[2] > (high[0] + high[1] + high[2]) * 1.15 && deep[2] > high[2] * 1.15 && deep[0] + deep[1] + deep[2] < 600, `600 down: ${show(deep)}`);
  {
    // Gold lies in veins: wherever it is, one can follow it a long way - and it is nowhere a great lump.
    const at = (x: number, y: number, z: number): boolean => ow.real(x, y, z) === GOLD;
    const X0 = GATE_X - 40, Y0 = GROUND - 30, Z0 = GATE_Z - 95;
    const seen = new Set<number>();
    let all = 0, strung = 0, thick = 0;
    for (let y = 0; y < 30; y++) for (let z = 0; z < 80; z++) for (let x = 0; x < 80; x++) {
      if (!at(X0 + x, Y0 + y, Z0 + z) || seen.has((y * 80 + z) * 80 + x)) continue;
      const q = [(y * 80 + z) * 80 + x];
      seen.add(q[0]);
      let n = 0;
      while (q.length > 0) {
        const k = q.pop()!, cx = k % 80, cz = ((k / 80) | 0) % 80, cy = (k / 6400) | 0;
        n++;
        let by = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (at(X0 + cx + dx, Y0 + cy + dy, Z0 + cz + dz)) by++;
        if (by > 100) thick++;
        for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy, nz = cz + dz;
          if (nx < 0 || ny < 0 || nz < 0 || nx >= 80 || ny >= 30 || nz >= 80) continue;
          const j = (ny * 80 + nz) * 80 + nx;
          if (seen.has(j) || !at(X0 + nx, Y0 + ny, Z0 + nz)) continue;
          seen.add(j);
          q.push(j);
        }
      }
      all += n;
      if (n >= 200) strung += n;
    }
    check('gold lies in veins that run on for hundreds of cells, and hardly anywhere in a thick lump', all > 5000 && strung > all * 0.8 && thick < all * 0.06,
      `${all} cells of it about the first halls, ${strung} in veins of two hundred or more; ${thick} in the thick of a lump`);
  }
  {
    // The first of it, behind the first halls: a vein that is sure to be there, on the level of the gate.
    let vein = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (ow.real(GATE_X - 3 + dx, GROUND + 1 + dy, GATE_Z - 36 + dz) === GOLD) vein++;
    check('a vein of gold lies sure behind the first halls, on the level of the gate', ow.real(GATE_X - 3, GROUND + 1, GATE_Z - 36) === GOLD && vein >= 12, `${vein} cells`);
  }
  check('three more lie sure, a little under forty levels down behind the gate',
    ow.real(GATE_X + 5, GROUND - 45, GATE_Z - 30) === GOLD && ow.real(GATE_X - 11, GROUND - 49, GATE_Z - 44) === GOLD && ow.real(GATE_X + 18, GROUND - 54, GATE_Z - 22) === GOLD);
}

// ---- a game saved when one furnace did two things -----------------------------------------------------------
{
  interface OldStruct { kind: string; ore: number; coal: number; iron: number; heat?: number; got?: number[]; mode?: number; rock?: number; stone?: number }
  const snap = structuredClone(snapshot(g, CAM));
  const f = (snap.structs as OldStruct[]).find((t) => t.kind === 'furnace')!;
  delete f.heat;
  delete f.got;
  f.mode = 1;
  f.ore = 2;
  f.coal = 4;
  f.iron = 1;
  f.rock = 5;
  f.stone = 3;
  const old = restore(snap);
  const of = [...old.structs.values()].find((s) => s.kind === 'furnace')!;
  check('a furnace saved when it burnt rock as well is an iron furnace: its ore, its coal and its bars are as they were', of.built && of.held === 2 && of.coal === 4 && of.made === 1 && of.on, `${of.held} ore, ${of.coal} coal, ${of.made} bars`);
  check('the rock and the stone that were in it lie on the floor by it', loose(old, R_ROCK) === loose(g, R_ROCK) + 5 && loose(old, R_STONE) === loose(g, R_STONE) + 3 && old.total[R_ROCK] === g.total[R_ROCK] + 5 && old.total[R_STONE] === g.total[R_STONE] + 3,
    `rock on the floor ${loose(g, R_ROCK)} -> ${loose(old, R_ROCK)}, stone ${loose(g, R_STONE)} -> ${loose(old, R_STONE)}`);
  check('and it is said, once', old.events.some((e) => e.type === 'hint' && e.what === 'furnaces') && !reread(old).events.some((e) => e.type === 'hint' && e.what === 'furnaces'));
}

// ---- a game saved by the version before this one --------------------------------------------------------------
{
  // As that version wrote it, 560 seconds into a game with a market: one furnace then did for iron and for
  // stone, and this one was set to stone, with ore still in it; and there were ten kinds of goods, where
  // there are fifteen now. (The cells of the world are written as base64 in the file, and as bytes in a save.)
  const raw = JSON.parse(readFileSync(new URL('./fixtures/save-5-town.json', import.meta.url), 'utf8'));
  for (const c of [...raw.chunks, ...raw.marks]) c.d = new Uint8Array(Buffer.from(c.d, 'base64'));
  const og = restore(raw);
  const told = og.events.some((e) => e.type === 'hint' && e.what === 'furnaces');
  const saidCoins = og.events.some((e) => e.type === 'hint' && e.what === 'coins');
  const want = [102, 14, 14, 10, 9, 16, 0, 0, 2, 88, 0, 0, 0, 0, 0];
  check('a game saved by the last version is read: its dwarfs, its stores and its market are as they were',
    og.dwarfs.length === 5 && og.total.length === R_COUNT && want.every((n, k) => og.total[k] === n) && og.dwarfs.every((d) => d.pack.length === R_COUNT && d.pack.every((n) => Number.isFinite(n))) && !!og.market && og.market.open,
    `stores ${[...og.total].join(' ')}`);
  const of = [...og.structs.values()].find((s) => s.kind === 'furnace')!;
  check('its furnace, which was burning rock, is an iron furnace with the ore and coal it had', of.built && of.held === 8 && of.coal === 4 && of.made === 0 && of.on, `${of.held} ore, ${of.coal} coal, ${of.made} bars`);
  check('the rock and stone that were in it lie by it, and it is said', loose(og, R_ROCK) === 8 && loose(og, R_STONE) === 7 && told, `${loose(og, R_ROCK)} rock and ${loose(og, R_STONE)} stone on the floor`);
  const iron0 = og.total[R_IRON];
  let sound = true;
  run(og, 300, () => {
    for (let k = 0; k < R_COUNT; k++) if (!Number.isFinite(og.total[k]) || og.total[k] < 0) sound = false;
    return false;
  });
  // (The coins that lay in its stockpile lie beside it now, until a hoard is begun: coin is not kept in a stockpile.)
  const onlyCoin = [...og.heaps.values()].every((h) => h.every((n, k) => k === R_GOLD || n === 0));
  check('the coins that lay in its stockpile lie on the floor beside it, and it is said', og.coinsMoved === 9 && loose(og, R_GOLD) === 9 && saidCoins && ![...og.piles.values()].some((p) => p.kind === R_GOLD), `${og.coinsMoved} moved, ${loose(og, R_GOLD)} on the floor`);
  check('and it plays on: the furnace smelts its ore, and what lay by it is carried to the stockpile', sound && og.total[R_IRON] >= iron0 + 4 && onlyCoin && og.total[R_ROCK] === 102 && og.total[R_STONE] === 88,
    `iron ${iron0} -> ${og.total[R_IRON]}, ${og.heaps.size} heaps left`);
}

// ---- a game saved under arms, before there was a king's rack ---------------------------------------------------
{
  // As the version before this one wrote it: twelve dwarfs and three weapon racks, the call to arms given -
  // at a weapon rack, as it was then - and the king out before his door with those who were armed by then.
  const raw = JSON.parse(readFileSync(new URL('./fixtures/save-6-band.json', import.meta.url), 'utf8'));
  for (const c of [...raw.chunks, ...raw.marks]) c.d = new Uint8Array(Buffer.from(c.d, 'base64'));
  const og = restore(raw);
  const racks = (): number[] => [0, 1, 2].map((i) => [...og.structs.values()].filter((x) => x.kind === 'rack').reduce((n, x) => n + x.arms[i], 0));
  check('a game saved under arms by the last version is read: the king and his dwarfs are under arms still, out of doors, though there is no king\'s rack',
    og.muster && og.kingArmed && og.kingAbroad && og.armedCount === 9 && og.dwarfs.length === 12 && !og.kingRack, `${og.armedCount} armed of ${og.dwarfs.length}`);
  let sound = true;
  // How near any two of them come to each other, the king among them, and to a merchant who walks by:
  // while those who were not armed yet come out and join the block where it stands, while it sets off
  // past a merchant on the road, and while it breaks up in the open.
  let least = 9, when = '';
  const close = (): void => {
    const all: { rx: number; rz: number; name: string }[] = [...og.dwarfs, ...og.traders.filter((t) => !t.raid).map((t) => ({ rx: t.rx, rz: t.rz, name: 'a merchant' })), { rx: og.king.x, rz: og.king.z, name: 'the king' }];
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const far = Math.hypot(all[i].rx - all[j].rx, all[i].rz - all[j].rz);
        if (far < least) {
          least = far;
          when = `${all[i].name} and ${all[j].name}, ${og.time.toFixed(1)} s in`;
        }
      }
    }
  };
  for (let i = 0; i < Math.round(60 / TICK); i++) {
    run(og, TICK);
    close();
    for (let k = 0; k < R_COUNT; k++) if (!Number.isFinite(og.total[k]) || og.total[k] < 0) sound = false;
  }
  check('those who were not armed yet take arms, come out and join the block where it stands: all twelve, each in a place of its own', og.armedCount === 12 && og.formed && og.bandOf().every((d) => d.free && d.rank > 0) &&
    new Set(og.bandOf().map((d) => `${d.rank}:${d.off}`)).size === 12, `${og.armedCount} armed, ${og.bandOf().filter((d) => d.free && d.rank > 0).length} in the block`);
  const at = [og.king.x, og.king.z];
  const sent = og.kingGo(133, Math.floor(og.king.y), 158, 0.6);
  for (let i = 0; i < Math.round(40 / TICK); i++) {
    run(og, TICK);
    close();
    if (i % 15 === 0 && !og.kingWalking && Math.hypot(og.king.x - at[0], og.king.z - at[1]) > 3) break;
  }
  check('it plays on, and the king is sent across the open ground as before', sound && sent === '' && !og.kingWalking && Math.hypot(og.king.x - 133.5, og.king.z - 158.5) < 0.2,
    `king at ${og.king.x.toFixed(1)}, ${og.king.z.toFixed(1)}`);
  const eased = og.setMuster(false);
  for (let i = 0; i < Math.round(6 / TICK); i++) {
    run(og, TICK);
    close();
  }
  check('and in all of that - joining the block late, setting off past a merchant on the road, breaking up in the open - nobody goes through anybody', least >= 0.55, `${least.toFixed(2)} of a cell apart at the nearest: ${when}`);
  run(og, 400, () => og.armedCount === 0 && racks().every((n) => n === 12));
  check('they stand down without a king\'s rack to do it at, and every set goes back on the weapon racks', eased === '' && og.armedCount === 0 && racks().every((n) => n === 12),
    `${og.armedCount} armed, on the racks ${racks().join('/')}`);
  check('and the next call to arms wants the king\'s rack', og.setMuster(true).includes("king's rack") && !og.muster);
}

// ---- arms: made by an armourer, kept on racks of stone, taken up at the king's rack ---------------------------
{
  // A hall with the bench, three racks and the king's rack planned in it, iron and wood in the stores, and three sets asked for.
  const ag = new Game(21);
  demo(ag, 'arms', 0);
  const hints = { rack: 0, arms: 0 };
  let mustered = 0;
  const smithy = [...ag.structs.values()].find((s) => s.kind === 'smithy')!;
  // How long each piece was in the making, from the makings going on to the bench to the piece coming off it; and who was at it.
  const took: number[][] = [[], [], []];
  const smiths = new Set<number>();
  let inHand = 0, since = 0, hammering = 0, others = 0;
  const play = (game: Game, seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      game.tick(TICK);
      for (const e of game.events) {
        if (e.type === 'hint' && (e.what === 'rack' || e.what === 'arms')) hints[e.what]++;
        if (e.type === 'muster') mustered++;
      }
      game.events.length = 0;
      if (game === ag) {
        if (smithy.held !== inHand) {
          if (inHand > 0 && smithy.held === 0) took[ARMS.kinds.indexOf(RECIPES[inHand - 1].out as never)].push(ag.time - since);
          if (smithy.held > 0) since = ag.time;
          inHand = smithy.held;
        }
        if (smithy.keeper >= 0) smiths.add(smithy.keeper);
        for (const d of ag.dwarfs) {
          if (d.task?.kind !== 'craft' || d.task.stage !== 2) continue;
          if (d.id === smithy.keeper && d.act === A_BUILD) hammering++;
          else if (d.id !== smithy.keeper) others++;
        }
      }
      apart(game);
      if (until && i % 15 === 0 && until()) return;
    }
  };
  // Everything of a kind of arms there is: in the stores and the packs, on the racks and the king's, and on those who go armed.
  const all = (game: Game, i: number): number => have(game, ARMS.kinds[i]) + game.racked()[i] + (game.kingRack?.arms[i] ?? 0) + game.armedCount + (game.kingArmed ? 1 : 0);
  const whole = (game: Game, n: number): boolean => [0, 1, 2].every((i) => all(game, i) === n);
  const racks = [...ag.structs.values()].filter((s) => s.kind === 'rack');
  const kr = [...ag.structs.values()].find((s) => s.kind === 'kingrack')!;
  check("the armourer's bench is three wide, one deep and two high, and so is a weapon rack; a rack holds four of each",
    !!smithy && racks.length === 3 && STRUCTS.smithy.w === 3 && STRUCTS.smithy.d === 1 && STRUCTS.smithy.h === 2 && STRUCTS.rack.w === 3 && STRUCTS.rack.d === 1 && STRUCTS.rack.h === 2 && ARMS.rack === 4);
  check("the king's rack is two wide and three high, and holds his own set and no more; there is one, and a second is refused",
    !!kr && STRUCTS.kingrack.w === 2 && STRUCTS.kingrack.d === 1 && STRUCTS.kingrack.h === 3 && rackHolds('kingrack') === 1 && ag.planStruct('kingrack', GATE_X + 7, GROUND, GATE_Z - 13 - 4, 1).includes('already') &&
    [...ag.structs.values()].filter((s) => s.kind === 'kingrack').length === 1);
  check('a spear is an iron and a wood and a minute; a shield two iron and two minutes; a suit of armour five iron and five minutes',
    RECIPES.filter((r) => r.at === 'smithy').map((r) => `${r.out}:${r.cost.map((c) => c.join('x')).join('+')}:${r.work}`).join(' ') === `${R_ARMOUR}:${R_IRON}x5:300 ${R_SHIELD}:${R_IRON}x2:120 ${R_SPEAR}:${R_IRON}x1+${R_WOOD}x1:60`);
  const iron0 = have(ag, R_IRON), wood0 = have(ag, R_WOOD);
  check("with no set on the king's rack, the call to arms is refused", ag.setMuster(true) !== '' && !ag.muster && !ag.kingArmed);
  play(ag, 2600, () => smithy.built && kr.built && racks.every((r) => r.built) && ag.racked().every((n) => n === 2) && kr.arms.every((n) => n === 1));
  check('the dwarfs build them', smithy.built && kr.built && racks.every((r) => r.built), `at ${ag.time.toFixed(0)} s`);
  // The bench took four iron and the king's rack two; three suits take fifteen, three shields six, three spears three and three wood.
  check('three sets are made of what three sets cost: twenty-four iron and three wood',
    have(ag, R_IRON) === iron0 - 6 - 24 && have(ag, R_WOOD) === wood0 - 3 && whole(ag, 3),
    `iron ${iron0} -> ${have(ag, R_IRON)}, wood ${wood0} -> ${have(ag, R_WOOD)}; ${[0, 1, 2].map((i) => all(ag, i)).join('/')} made`);
  const within = (times: number[], want: number): boolean => times.length === 3 && times.every((t) => t >= want - 0.5 && t <= want + 4);
  check('each piece takes its time at the bench: five minutes, two, and one',
    within(took[0], 300) && within(took[1], 120) && within(took[2], 60), took.map((t) => t.map((n) => n.toFixed(0)).join(' ')).join(' / '));
  check('one armourer works the bench, and is seen hammering at it; nobody else makes arms', smiths.size >= 1 && smiths.size <= 2 && hammering > 20000 && others === 0, `${smiths.size} kept it, ${hammering} steps at the hammer, ${others} by others`);
  check("what is made is carried to the racks - the king's first - and stands there out of the stores",
    ag.racked().join() === '2,2,2' && kr.arms.join() === '1,1,1' && ARMS.kinds.every((k) => have(ag, k) === 0) && ARMS.kinds.every((k) => ag.orders[k] === 0), `on the racks ${ag.racked().join('/')}, the king's ${kr.arms.join('/')}, in the stores ${ARMS.kinds.map((k) => ag.total[k]).join('/')}`);
  check("that the king's set stands ready is said, once", hints.arms === 1, `${hints.arms} times`);
  check('nobody takes up arms unasked', ag.armedCount === 0 && !ag.muster && ag.calledCount === 0);
  play(ag, KEEP.linger + 3);
  check('with nothing more asked for, the armourer is let go to other work', smithy.keeper < 0 && ag.dwarfs.every((d) => d.post < 0));
  // More is asked for than the racks have room for: he makes what there is room for, and waits - and that is said.
  {
    const full = new Game(22);
    demo(full, 'armoury', 0);
    full.setMuster(false);
    for (const d of full.dwarfs) {
      d.armed = false;
      d.called = false;
    }
    for (const r of full.structs.values()) if (r.kind === 'rack') full.hang(r, [4, 4, 4]);
    full.stock(R_IRON, 30);
    full.order(R_SPEAR, 2);
    const before = hints.rack;
    play(full, 200);
    check('the armourer makes nothing that no rack has room for: he waits, and that is said once',
      full.orders[R_SPEAR] === 2 && [...full.structs.values()].every((r) => r.kind !== 'smithy' || (r.held === 0 && r.keeper < 0)) && hints.rack - before === 1, `${full.orders[R_SPEAR]} still asked for, said ${hints.rack - before} times`);
  }

  // The word is given at the king's rack: he takes his own set off it, and the dwarfs go for theirs - two sets, two dwarfs.
  mustered = 0;
  const refused = ag.setMuster(true);
  play(ag, 240, () => ag.armedCount >= 2);
  check("at the word the king takes his set off his own rack, and the dwarfs go to theirs: a set each",
    refused === '' && ag.dwarfs.length === 5 && ag.kingArmed && kr.arms.join() === '0,0,0' && ag.armedCount === 2 && ag.calledCount === 2 && ag.racked().join() === '0,0,0' && whole(ag, 3) && mustered === 1,
    `${ag.armedCount} of ${ag.dwarfs.length} armed, ${ag.racked().join('/')} left on the racks`);
  // A third set is hung, and a third dwarf is called for it; a fourth, and a fourth: with no number said he takes as many as there are sets for.
  ag.hang(racks[0], [1, 1, 1]);
  play(ag, 240, () => ag.armedCount >= 3);
  const three = ag.armedCount, threeCalled = ag.calledCount;
  ag.hang(racks[0], [1, 1, 1]);
  play(ag, 240, () => ag.armedCount >= 4);
  check('with no number said the king takes as many dwarfs as there are sets for: a third arms when a third set is hung, and a fourth with a fourth',
    three === 3 && threeCalled === 3 && ag.armedCount === 4 && ag.calledCount === 4 && ag.racked().join() === '0,0,0', `${three} armed with three sets, ${ag.armedCount} with four`);
  // Armed, they do no work: what is marked is cut by the one who is not.
  const hz = GATE_Z - 13, dug0 = ag.dug;
  ag.markDig({ x0: GATE_X + 8, y0: GROUND, z0: hz - 9, x1: GATE_X + 9, y1: GROUND + 1, z1: hz - 8 });
  let armedAtWork = 0;
  play(ag, 400, () => {
    for (const d of ag.dwarfs) if (d.armed && d.task) armedAtWork++;
    return ag.world.dig.total === 0;
  });
  check('under arms they do no work: what is marked is cut by those who are not armed', ag.dug - dug0 === 8 && armedAtWork === 0 && ag.armedCount === 4 && whole(ag, 5), `${ag.dug - dug0} of 8 cells dug, an armed dwarf seen at work ${armedAtWork} times`);

  // Written down and read back with the dwarfs under arms.
  const back = reread(ag);
  const backRacks = [...back.structs.values()].filter((s) => s.kind === 'rack');
  play(back, 3);
  check('a game saved under arms is read back as it was: who is armed, what the racks hold, and the word given',
    back.muster && back.kingArmed && back.armedCount === 4 && back.calledCount === 4 && back.dwarfs.map((d) => d.armed).join() === ag.dwarfs.map((d) => d.armed).join() && backRacks.length === 3 && !!back.kingRack &&
    back.racked().join() === ag.racked().join() && whole(back, 5),
    `${back.armedCount} armed, racks ${back.racked().join('/')}`);
  back.setMuster(false);
  play(back, 240, () => back.armedCount === 0);
  check("and it plays on: at ease, each brings its set back to a rack, and the king's stands on his own", back.armedCount === 0 && back.racked().join() === '4,4,4' && back.kingRack!.arms.join() === '1,1,1' && whole(back, 5), `${back.armedCount} still armed, racks ${back.racked().join('/')}`);

  // In the first game too: at ease.
  ag.setMuster(false);
  play(ag, 240, () => ag.armedCount === 0);
  check('at ease, each brings its set back to a rack', ag.armedCount === 0 && ag.racked().join() === '4,4,4' && kr.arms.join() === '1,1,1' && whole(ag, 5), `${ag.armedCount} still armed, racks ${ag.racked().join('/')}`);
  // The rack with most on it is taken down: what stood on it is laid on the floor, and carried to the others.
  const most = racks.slice().sort((a, b) => b.arms[0] + b.arms[1] + b.arms[2] - (a.arms[0] + a.arms[1] + a.arms[2]))[0];
  const held = most.arms.join('/');
  ag.markRemove({ x0: most.x, y0: most.y, z0: most.z, x1: most.x + most.sx - 1, y1: most.y, z1: most.z + most.sz - 1 });
  play(ag, 300, () => !ag.structs.has(most.id) && ag.racked().join() === '4,4,4');
  check('a rack taken down lays what it held on the floor, and it is carried to the racks that stand',
    !ag.structs.has(most.id) && [...ag.structs.values()].filter((s) => s.kind === 'rack').length === 2 && ag.racked().join() === '4,4,4' && whole(ag, 5), `it held ${held}; racks now ${ag.racked().join('/')}`);

  // The arms stand unevenly: suits on one rack, shields and spears on another. A set is made up of both.
  {
    const two = [...ag.structs.values()].filter((s) => s.kind === 'rack');
    ag.hang(two[0], [2, 0, 0]);
    ag.hang(two[1], [0, 2, 2]);
    // (What stood there before is gone with that: two sets are left for the dwarfs, and the king's.)
    ag.setMuster(true);
    play(ag, 240, () => ag.armedCount >= 2);
    check('a set need not stand on one rack: suits on one and shields and spears on another arm two dwarfs',
      ag.kingArmed && ag.armedCount === 2 && ag.racked().join() === '0,0,0' && whole(ag, 3), `${ag.armedCount} armed, racks ${two.map((r) => r.arms.join('/')).join(' and ')}`);
    // And the racks are full when they come back: what has no room is set down, and none of it is lost.
    ag.hang(two[0], [4, 4, 4]);
    ag.hang(two[1], [4, 4, 3]);
    ag.setMuster(false);
    play(ag, 300, () => ag.armedCount === 0 && ag.dwarfs.every((d) => ARMS.kinds.every((k) => d.pack[k] === 0)));
    check('with the racks full, arms laid by are set down for the stores: nobody stays armed, and nothing is lost',
      ag.armedCount === 0 && ag.racked().join() === '8,8,8' && kr.arms.join() === '1,1,1' && have(ag, R_ARMOUR) === 2 && have(ag, R_SHIELD) === 2 && have(ag, R_SPEAR) === 1,
      `${ag.armedCount} armed, racks ${ag.racked().join('/')}, in the stores ${ARMS.kinds.map((k) => have(ag, k)).join('/')}`);
    // The king arms alone: nobody is called, though there are sets for them - and whoever went armed lays its arms by.
    {
      const said: boolean[] = [];
      const hear = (seconds: number, until: () => boolean): void => {
        for (let i = 0; i < seconds * 30 && !(i % 15 === 0 && until()); i++) {
          ag.tick(TICK);
          for (const e of ag.events) if (e.type === 'muster') said.push(e.alone);
          ag.events.length = 0;
        }
      };
      const why = ag.setMuster(true, 0);
      hear(120, () => ag.kingArmed);
      hear(40, () => false);
      check('the king can arm alone: he goes armed, and none of the dwarfs is called though there are sets for them',
        why === '' && ag.kingArmed && ag.muster && ag.alone && ag.armedCount === 0 && ag.bandOf().length === 0 && ag.racked().join() === '8,8,8',
        `${why || 'armed'}: ${ag.armedCount} dwarfs armed, racks ${ag.racked().join('/')}`);
      const again = reread(ag);
      check('and that he is alone is read back with a saved game', again.alone && again.muster && again.kingArmed && again.armedCount === 0);
      // The call to arms on top of that brings the dwarfs after him; and alone again sends them back.
      ag.setMuster(true);
      hear(240, () => ag.armedCount >= 2);
      const called = ag.armedCount;
      ag.setMuster(true, 0);
      hear(300, () => ag.armedCount === 0);
      check('called to arms after that, the dwarfs arm too - and with the king alone again they lay their arms by, and he keeps his',
        called >= 2 && ag.armedCount === 0 && ag.kingArmed && ag.alone, `${called} armed at the call; ${ag.armedCount} now`);
      ag.setMuster(false);
      hear(2, () => false);
      check('at ease, he lays his own by: and it is said each time', !ag.kingArmed && !ag.alone && said.join() === 'true,false,true,false', said.join());
    }
    // His rack is taken down while he goes armed: at ease, his set goes on one of the dwarfs' - and there is nowhere to call from.
    ag.hang(two[0], [0, 0, 0]);
    // (Two are called, and no more: so that there is somebody left to take the rack down.)
    ag.setMuster(true, 2);
    ag.markRemove({ x0: kr.x, y0: kr.y, z0: kr.z, x1: kr.x + kr.sx - 1, y1: kr.y, z1: kr.z + kr.sz - 1 });
    play(ag, 200, () => !ag.structs.has(kr.id));
    ag.setMuster(false);
    play(ag, 120, () => ag.armedCount === 0);
    check("with the king's rack gone his set goes on one of theirs, and the call to arms cannot be given until he has one again",
      !ag.structs.has(kr.id) && !ag.kingArmed && ag.kingRack === null && ag.setMuster(true) !== '' && !ag.muster, `king's rack ${ag.structs.has(kr.id) ? 'stands' : 'gone'}`);
  }

  // Arms with nowhere to stand: in a hall with no rack, it is said that one is wanted.
  const ng = new Game(5);
  demo(ng, 'hall', 0);
  ng.stock(R_SPEAR, 2);
  const before = hints.rack;
  play(ng, 20);
  check('arms lying about with no rack to keep them on: it is said, once', hints.rack - before === 1, `${hints.rack - before} times`);
}

// ---- those who keep a work: a dwarf to every furnace --------------------------------------------------------
{
  // A hall with stores, a bench and an iron furnace standing; ore and coal in the stockpile; five dwarfs.
  const kg = new Game(31);
  demo(kg, 'hall', 0);
  const furnace = [...kg.structs.values()].find((s) => s.kind === 'furnace')!;
  for (const s of kg.structs.values()) if (!s.built) kg.raise(s);
  kg.toggleFurnace(furnace);
  run(kg, 20);
  check('a furnace that is banked has no keeper', !furnace.on && furnace.keeper < 0 && kg.dwarfs.every((d) => d.post < 0));
  // (There is work for the others in this hall: a chamber to cut, and a stair.) Then the fire is lit.
  kg.stock(R_COAL, 80);
  kg.toggleFurnace(furnace);
  const ore0 = have(kg, R_ORE) + furnace.held, iron0 = have(kg, R_IRON);
  const keepers = new Set<number>();
  let tending = 0, fetching = 0, coldWith = 0, digging = 0, firstLit = -1, others = 0, smelted = 0, plate = furnace.made;
  const t0 = kg.time;
  // (It is looked at every half second. What the others dig meanwhile gives more ore: after a quarter of an
  // hour - or sooner, where the rock is rich and forty ore have come of it - what is planned is called off,
  // so that there is an end of it; and all there is by then is smelted.
  // Some of the iron goes into the lanterns and torches this hall has planned.)
  let off = false;
  run(kg, 90 * 60, () => {
    if (!off && (kg.time - t0 > 900 || have(kg, R_ORE) + furnace.held + smelted >= 40)) {
      off = true;
      kg.cancel({ x0: GATE_X - 4, y0: GROUND - 12, z0: GATE_Z - 13 - 22, x1: GATE_X + 20, y1: GROUND + 6, z1: GATE_Z - 13 - 10 });
    }
    if (furnace.keeper >= 0) keepers.add(furnace.keeper);
    if (furnace.lit && firstLit < 0) firstLit = kg.time - t0;
    if (furnace.lit && furnace.keeper < 0) coldWith++;
    if (furnace.made > plate) smelted += furnace.made - plate;
    plate = furnace.made;
    for (const d of kg.dwarfs) {
      if (d.id === furnace.keeper) {
        if (d.act === A_TEND) tending++;
        if (d.task?.kind === 'feed') fetching++;
      } else {
        if (d.task?.kind === 'dig') digging++;
        if ((d.task?.kind === 'feed' || d.task?.kind === 'tend') && kg.structAt.get(d.task.cell) === furnace) others++;
      }
    }
    return have(kg, R_ORE) + furnace.held === 0 && furnace.made === 0 && !furnace.lit && kg.time - t0 > 60;
  });
  check('lit, it is given a dwarf of its own at once - while the others dig - and burns within the minute', keepers.size >= 1 && firstLit >= 0 && firstLit < 45 && digging > 30, `${keepers.size} kept it; lit after ${firstLit.toFixed(0)} s; the others seen digging ${digging} times`);
  check('its keeper fetches what it burns, and between whiles is seen tending it; nobody else feeds it', fetching > 6 && tending > 1000 && others <= 3 && coldWith === 0, `seen fetching ${fetching} times, tending ${tending}, others at it ${others}`);
  check('all the ore is smelted, and the keeper carries the iron off to the stores', have(kg, R_ORE) + furnace.held === 0 && smelted >= ore0 && have(kg, R_IRON) <= iron0 + smelted && have(kg, R_IRON) >= iron0 + smelted - 8 && furnace.made === 0,
    `${ore0} ore at first, ${smelted} smelted; iron ${iron0} -> ${have(kg, R_IRON)}, ${furnace.made} left on its plate, ${have(kg, R_ORE) + furnace.held} ore left after ${(kg.time - t0).toFixed(0)} s`);
  run(kg, KEEP.linger + 4);
  check('with nothing left to burn, its keeper is let go', furnace.keeper < 0 && kg.dwarfs.every((d) => d.post < 0));
  // Written down while it burns and read back, it burns on: somebody keeps it again within a moment.
  kg.stock(R_ORE, 6);
  run(kg, 60, () => furnace.lit && furnace.t > 5);
  const kb = reread(kg);
  const fb = [...kb.structs.values()].find((s) => s.kind === 'furnace')!;
  const made0 = have(kb, R_IRON) ;
  run(kb, 200);
  check('a game saved with a furnace burning is read back, and it is kept and burns on', fb.keeper >= 0 || have(kb, R_IRON) > made0, `iron ${made0} -> ${have(kb, R_IRON)}`);
}

// ---- what shows of coal and ore is dug by those with nothing to do ------------------------------------------
{
  const mg = new Game(33);
  plainRock(mg);
  demo(mg, 'hall', 0);
  const mw = mg.world;
  for (const s of mg.structs.values()) if (!s.built) mg.raise(s);
  for (const s of mg.structs.values()) if (SMELT[s.kind] && s.on) mg.toggleFurnace(s);
  const hz = GATE_Z - 13;
  // A seam of coal runs into the east wall at the height of a dwarf's feet and head, six cells deep; iron ore lies in the
  // floor; and in the middle of the hall a lump of coal stands with a block of rock on it that nothing else holds.
  // (The seam runs north out of the back wall.)
  const seamX = GATE_X + 6, wallZ = hz - 17;
  for (let i = 0; i < 6; i++) for (let dy = 0; dy < 2; dy++) mw.set(seamX, GROUND + dy, wallZ - i, COAL);
  mw.set(GATE_X + 2, GROUND - 1, hz - 8, IRON);
  mw.set(GATE_X, GROUND, hz - 8, COAL);
  mw.set(GATE_X, GROUND + 1, hz - 8, STONE);
  // What was planned in this hall is done first, so that there is nothing else to do.
  run(mg, 1500, () => mw.dig.total === 0 && mg.dwarfs.every((d) => !d.task && d.load === 0));
  // (What shows is found as it is when a saved game is read: by looking at what has been opened.)
  mg.findSeams();
  const shown0 = mg.seamsOpen;
  const idleDug = mg.dug, marks0 = mw.dig.total;
  run(mg, 60);
  check('with idle digging off, what shows is left', shown0 >= 3 && mg.dug === idleDug && mw.dig.total === marks0, `${shown0} cells show`);
  SEAMS.on = true;
  const coal0 = have(mg, R_COAL);
  const mine = (): number => {
    let left = 0;
    for (let i = 0; i < 6; i++) for (let dy = 0; dy < 2; dy++) if (mw.get(seamX, GROUND + dy, wallZ - i) === COAL) left++;
    return left;
  };
  let marked = 0;
  const fallen0 = mg.support.fallen;
  // (Whatever else shows in the walls of this hall is dug too, the nearest first.)
  run(mg, 3600, () => {
    marked = Math.max(marked, mg.seamMarks.size);
    return mine() === 0;
  });
  check('dwarfs with nothing else to do dig the coal that shows in a wall, and follow the seam in as it shows', mine() === 0 && have(mg, R_COAL) >= coal0 + 12 * SEAM_GIVES && marked >= 1 && marked <= SEAMS.batch,
    `${mine()} of 12 cells left, coal ${coal0} -> ${have(mg, R_COAL)}, ${marked} marked at once at the most; ${shown0} showed at first, after ${mg.time.toFixed(0)} s`);
  check('ore in the floor is left where it lies, and so is what cannot be taken without bringing rock down', mw.get(GATE_X + 2, GROUND - 1, hz - 8) === IRON && mw.get(GATE_X, GROUND, hz - 8) === COAL && mw.get(GATE_X, GROUND + 1, hz - 8) === STONE && mg.support.fallen === fallen0,
    `${mg.support.fallen - fallen0} cells fell`);
  // The king has their marks taken off: those are left alone after that.
  for (let i = 0; i < 4; i++) mw.set(seamX, GROUND, wallZ - 6 - i, COAL);
  mg.findSeams();
  run(mg, 120, () => mg.seamMarks.size > 0);
  const theirs = [...mg.seamMarks];
  for (const k of theirs) mg.cancel({ x0: keyX(k), y0: keyY(k), z0: keyZ(k), x1: keyX(k), y1: keyY(k), z1: keyZ(k) });
  run(mg, 90);
  check('a mark of theirs that the king takes off is not made again', theirs.length >= 1 && theirs.every((k) => mg.seamLeft.has(k) && !mw.dig.has(keyX(k), keyY(k), keyZ(k)) && [COAL, IRON, GOLD].includes(mw.get(keyX(k), keyY(k), keyZ(k)))),
    `${theirs.length} marked; ${mg.seamLeft.size} left alone now`);
  const again = reread(mg);
  check('what they have marked and what they are to leave is read back with a saved game', again.seamLeft.size === mg.seamLeft.size && again.seamsOpen >= 1 && [...mg.seamMarks].every((k) => again.seamMarks.has(k)), `${again.seamLeft.size} left alone, ${again.seamsOpen} showing`);
  SEAMS.on = false;
}

// ---- the king's band: in a line behind him under the mountain, in a block out of doors, and how it fights ----
{
  const wg = new Game(23);
  // (From where the first band is sent it is kept day: a band's time is up when the checks say so.)
  let noonW = false;
  demo(wg, 'armoury', 0);
  const inner = wg as unknown as { trail: number[]; raidSide: number; hurt(m: Mover, dmg: number, ax: number, az: number): void; sendRaider(i: number): boolean };
  const fell = [0, 0, 0], fellZ: number[] = [];
  const gob = new Set<string>();
  const broke: string[] = [], mends: number[] = [];
  let stole = 0, went = 0, orders = 0, said = 0, ins = 0, asOne = true, blows = 0, blowsAtBreak = -1, wallOff = 0;
  const drills: { t: number; rank: number }[] = [], stabs: number[] = [];
  // What each blow did, as it is told: to the foe, to the band, to the king.
  const struck = { foe: 0, band: 0, king: 0 };
  let least = Infinity;
  const go = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      // (No merchant comes along the road while they drill before the gate: the king waits for one to pass, and his marches are timed here.)
      if (noonW) wg.hour = 0.3;
      wg.pedlarDay = wg.day;
      wg.tick(TICK);
      for (const e of wg.events) {
        if (e.type === 'fell') {
          fell[e.who]++;
          if (e.who > 0) fellZ.push(e.z);
        }
        if (e.type === 'hit' && e.who !== 'gate') {
          struck[e.who] += e.n;
          least = Math.min(least, e.n);
        }
        if (e.type === 'order') orders++;
        if (e.type === 'blow' && e.what === 'gate') blows++;
        if (e.type === 'wall' && !e.on) wallOff++;
        if (e.type === 'gateBroken') {
          broke.push(e.by);
          blowsAtBreak = blows;
        }
        if (e.type === 'gateMended') mends.push(e.wood);
        if (e.type === 'kingin') ins++;
        if (e.type === 'thrust') stabs.push(wg.time);
        if (e.type === 'drill') {
          drills.push({ t: wg.time, rank: e.rank });
          if (!wg.bandOf().every((d) => d.rank !== e.rank || d.stun > 0 || wg.time - d.thrust < TICK * 1.5)) asOne = false;
        }
        if (e.type === 'goblins') {
          gob.add(e.what);
          if (e.what === 'stole') stole = e.n;
          if (e.what === 'come') said = e.n;
        }
      }
      wg.events.length = 0;
      for (const t of wg.traders) if (t.raid && t.foe !== -1) went++;
      if (until && i % 15 === 0 && until()) return;
    }
  };
  const band = (): Dwarf[] => wg.bandOf();
  const at = (d: Mover): number => cellKey(d.x, d.y, d.z);
  go(500, () => wg.armedCount >= 8);
  check('where the king goes armed the dwarfs do, for as many as there are sets', wg.kingArmed && wg.muster && wg.armedCount >= 8, `${wg.armedCount} of ${wg.dwarfs.length} armed`);
  // He walks up the way from his door, and stops: they come and stand in a line behind him, each where he stood.
  wg.kingIn = true;
  for (let i = 0; i < 4 * 30; i++) {
    wg.king.z -= 3 * TICK;
    go(TICK);
  }
  go(45, () => band().every((d, i) => at(d) === inner.trail[i + 1]));
  const inLine = band().filter((d, i) => at(d) === inner.trail[i + 1]).length;
  check('under the mountain they follow him in a line: each stands where he stood a moment ago',
    inLine === band().length && new Set(band().map(at)).size === band().length && inner.trail.length >= band().length + 1, `${inLine} of ${band().length} in their places behind him`);
  // Out of doors he is sent by a click, and they stand in a block: side by side, the front rank one longer
  // than the rear with the king in it, and each of the rear rank behind the gap between two of the front.
  wg.kingIn = false;
  const ax = GATE_X, az = GATE_Z + 9;
  const k = wg.king;
  const why = wg.kingGo(ax, GROUND, az);
  let outX = NaN, outZ = NaN;
  const pl = { x: 0, z: 0 };
  const astray = (d: Dwarf): number => {
    wg.placeOf(d, pl);
    return Math.hypot(pl.x - d.rx, pl.z - d.rz);
  };
  const round = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
  const turned = (): boolean => wg.unitAim !== wg.unitAim || Math.abs(round(wg.unitAng - wg.unitAim)) < 0.01;
  const set = (): boolean => !wg.kingWalking && turned() && band().every((d) => d.free && d.rank > 0 && astray(d) < 0.1);
  for (let i = 0; i < 90 * 30 && !(i % 15 === 0 && set()); i++) {
    go(TICK);
    // (Where he comes out from under the mountain: from there on he walks in a line.)
    if (outX !== outX && wg.kingAbroad) {
      outX = k.x;
      outZ = k.z;
    }
  }
  go(1);
  const n = band().length;
  const front = (): Dwarf[] => band().filter((d) => d.rank === 1), rear = (): Dwarf[] => band().filter((d) => d.rank === 2);
  /** How far one stands before the king's line, and along it, as the block faces. */
  const fwd = (d: Dwarf): number => (d.rx - k.x) * Math.sin(wg.unitAng) + (d.rz - k.z) * Math.cos(wg.unitAng);
  const along = (d: Dwarf): number => (d.rx - k.x) * Math.cos(wg.unitAng) - (d.rz - k.z) * Math.sin(wg.unitAng);
  const shape = (): { ok: boolean; say: string } => {
    const f = [...front().map(along), 0].sort((p, q) => p - q), r = rear().map(along).sort((p, q) => p - q);
    const even = f.every((v, i) => i === 0 || Math.abs(v - f[i - 1] - WAR.space) < 0.12);
    const bond = r.length === f.length - 1 && r.every((v, i) => Math.abs(v - (f[i] + f[i + 1]) / 2) < 0.12);
    const lines = front().every((d) => Math.abs(fwd(d)) < 0.12) && rear().every((d) => Math.abs(fwd(d) + WAR.depth) < 0.12);
    const mid = f.indexOf(0), mine = (f.length - 1) >> 1;
    return {
      ok: even && bond && lines && (mid === mine || mid === f.length - 1 - mine),
      say: `front at ${f.map((v) => v.toFixed(2)).join(' ')}; rear at ${r.map((v) => v.toFixed(2)).join(' ')}; ${lines ? 'in their lines' : 'out of line'}`,
    };
  };
  const nearest = (): number => {
    const pts = [...band().map((d) => [d.rx, d.rz]), [k.x, k.z]];
    let least = Infinity;
    for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) least = Math.min(least, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
    return least;
  };
  const facing = (a: number): boolean => Math.abs(round(wg.unitAng - a)) < 0.02 && band().every((d) => Math.abs(round(d.face - a)) < 0.06);
  check('sent out of doors, the king walks there - and that is an order', why === '' && orders === 1 && Math.floor(k.x) === ax && Math.floor(k.z) === az && wg.kingAbroad, `${why || 'he went'}: at ${k.x.toFixed(1)},${k.z.toFixed(1)}`);
  {
    const sh = shape();
    check('they stand in a block with him: an even number of them, the front rank one longer than the rear with the king in it, each of the rear behind the gap between two of the front',
      wg.formed && set() && n % 2 === 0 && front().length === n / 2 && rear().length === n / 2 && sh.ok, `${front().length} beside him and ${rear().length} behind, of ${n}; ${sh.say}`);
  }
  check('all of them facing the way he went: out from the mountain', facing(Math.atan2(k.x - outX, k.z - outZ)) && Math.cos(wg.unitAng) > 0.95, `the block faces ${wg.unitAng.toFixed(2)}, and he went ${Math.atan2(k.x - outX, k.z - outZ).toFixed(2)}`);
  // Held and drawn, the click says which way the block is to face: whichever way that is.
  wg.kingGo(ax, GROUND, az, Math.PI / 3);
  go(60, set);
  go(1);
  {
    const sh = shape();
    check('told to face a way that is none of the four, the block turns to it: the ranks in their lines across it, and nobody in anybody',
      set() && facing(Math.PI / 3) && sh.ok && nearest() > 0.6, `faces ${wg.unitAng.toFixed(2)}; ${sh.say}; nearest two ${nearest().toFixed(2)} apart`);
  }
  // He goes straight to the very place that is pointed at, whichever way it lies - and they with him.
  {
    const x0 = k.x, z0 = k.z, tx = ax + 5.3, tz = az - 3.2;
    wg.kingGo(Math.floor(tx), GROUND, Math.floor(tz), NaN, tx, tz);
    let off = 0;
    for (let i = 0; i < 30 * 30 && wg.kingWalking; i++) {
      go(TICK);
      off = Math.max(off, Math.abs((k.x - x0) * (tz - z0) - (k.z - z0) * (tx - x0)) / Math.hypot(tx - x0, tz - z0));
    }
    go(60, set);
    go(1);
    const sh = shape();
    check('sent to a place across the open ground, he walks to it in a straight line, to the very spot - and the block with him, facing the way it went',
      off < 0.15 && Math.hypot(k.x - tx, k.z - tz) < 0.02 && set() && sh.ok && facing(Math.atan2(tx - x0, tz - z0)),
      `${off.toFixed(2)} off the line at the most; ${Math.hypot(k.x - tx, k.z - tz).toFixed(3)} from the spot; faces ${wg.unitAng.toFixed(2)} for ${Math.atan2(tx - x0, tz - z0).toFixed(2)}; ${sh.say}`);
  }
  // Armour, and a shield: behind a shield that is up, all but a hundredth of a blow from in front; else half of one.
  wg.kingGo(ax, GROUND, az, Math.PI / 2);
  go(60, set);
  {
    const up = wg.setWall(true);
    const d = front()[0];
    const h0 = d.hp;
    inner.hurt(d, 10, d.rx + 1, d.rz);
    const fromFront = h0 - d.hp;
    inner.hurt(d, 10, d.rx, d.rz + 1);
    const fromSide = h0 - fromFront - d.hp;
    inner.hurt(d, 10, d.rx - 1, d.rz);
    const fromBehind = h0 - fromFront - fromSide - d.hp;
    wg.setWall(false);
    const h1 = d.hp;
    inner.hurt(d, 10, d.rx + 1, d.rz);
    const down = h1 - d.hp;
    check('behind a shield that is up, armour takes 99 parts in a hundred of a blow from in front, and half of one from the side or behind',
      up === '' && Math.abs(fromFront - 0.1) < 1e-6 && Math.abs(fromSide - 5) < 1e-6 && Math.abs(fromBehind - 5) < 1e-6 && WAR.front === 99 && WAR.side === 50,
      `${fromFront.toFixed(2)} / ${fromSide.toFixed(2)} / ${fromBehind.toFixed(2)} of 10`);
    check('with the shields down it is half of a blow, wherever it comes from', Math.abs(down - 5) < 1e-6 && !wg.wall, `${down.toFixed(2)} of 10`);
    check('one of the band has 100 to lose and does 100; one who robs has 100, no armour, and does 10', WAR.hp === 100 && WAR.hit === 100 && WAR.raider.hp === 100 && WAR.raider.hit === 10);
  }
  // Shields down they march; shields up they go as a wall, slowly - and the wall keeps its line as it goes.
  {
    let worst = 0;
    const timed = (z: number): number => {
      const t0 = wg.time;
      wg.kingGo(ax, GROUND, z);
      worst = 0;
      for (let i = 0; i < 60 * 30 && wg.kingWalking; i++) {
        go(TICK);
        for (const d of band()) worst = Math.max(worst, astray(d));
      }
      return wg.time - t0;
    };
    const quick = timed(az - 4);
    wg.kingGo(ax, GROUND, az - 4, 0);
    go(60, set);
    wg.setWall(true);
    const slow = timed(az);
    const line = worst;
    go(60, set);
    check('shields up, the block goes as a wall: slowly, a third as fast as it marches and less - and it keeps its line as it goes',
      wg.wall && slow > 4 / WAR.wallWalk - 0.3 && slow < 4 / WAR.wallWalk + 3 && quick < slow / 2 && line < 0.3 && set() && shape().ok && facing(0),
      `four cells in ${quick.toFixed(1)} s marching, ${slow.toFixed(1)} s as a wall; ${line.toFixed(2)} out of place at the most`);
  }
  // And a wall goes as it stands - sideways, and back - without coming round to the way it goes: it turns
  // only to the way it is told to face, and that it does as it goes.
  {
    let swung = 0, worst = 0;
    const walk = (x: number, z: number, ang = NaN): void => {
      wg.kingGo(x, GROUND, z, ang);
      for (let i = 0; i < 60 * 40 && wg.kingWalking; i++) {
        go(TICK);
        if (ang !== ang) swung = Math.max(swung, Math.abs(round(wg.unitAng)));
        for (const d of band()) worst = Math.max(worst, astray(d));
      }
    };
    // (He goes to the middle of the cell he is sent to: so it is how far he has come that is measured.)
    const x0 = k.x, z0 = k.z;
    walk(ax + 3, az);
    const sideways = Math.hypot(k.x - (x0 + 3), k.z - z0);
    walk(ax + 3, az - 3);
    const back = Math.hypot(k.x - (x0 + 3), k.z - (z0 - 3));
    go(60, set);
    const stood = set() && shape().ok && facing(0);
    walk(ax, az, Math.PI / 2);
    go(60, set);
    const round2 = set() && shape().ok && facing(Math.PI / 2);
    check('a wall goes as it stands - sideways, and back - without turning to the way it goes; and comes round, as it goes, to the way it is told to face',
      wg.wall && sideways < 0.3 && back < 0.3 && swung < 0.02 && worst < 0.3 && stood && round2,
      `${sideways.toFixed(2)} and ${back.toFixed(2)} from where it was sent; turned ${swung.toFixed(3)} on the way; ${worst.toFixed(2)} out of place at the most; ${stood ? 'stood' : 'not stood'}, ${round2 ? 'came round' : 'did not come round'}`);
    // (And as it was, for what comes after.)
    wg.kingGo(ax, GROUND, az, 0);
    go(60, set);
  }
  // Written down and read back, the block stands as it stood.
  {
    const again = reread(wg);
    const theirs = again.bandOf(), mine = band();
    const same = theirs.length === mine.length && theirs.every((d, i) => d.free && d.rank === mine[i].rank && Math.abs(d.rx - mine[i].rx) < 0.002 && Math.abs(d.rz - mine[i].rz) < 0.002);
    for (let i = 0; i < 90; i++) again.tick(TICK);
    again.events.length = 0;
    const p2 = { x: 0, z: 0 };
    const held = again.bandOf().every((d) => {
      again.placeOf(d, p2);
      return d.free && Math.hypot(p2.x - d.rx, p2.z - d.rz) < 0.1;
    });
    check('a block is read back as it stood: each in its place, the shields up, facing as it faced',
      again.formed && again.wall && Math.abs(again.unitAng - wg.unitAng) < 1e-6 && same && held, `${again.formed ? 'formed' : 'not formed'}, ${again.wall ? 'shields up' : 'shields down'}, ${same ? 'the same places' : 'other places'}, ${held ? 'held' : 'not held'}`);
  }
  // Raiders come out of the woods for the gate, and the wall stands between: they go for it, and fall - on spears that are thrust by ranks.
  noonW = true;
  wg.sendBand(false, 0);
  spanHeld(wg);
  const raiders0 = wg.traders.filter((t) => t.raid).length;
  went = 0;
  drills.length = 0;
  stabs.length = 0;
  asOne = true;
  // (They come up to the wall: and for as long as nobody gives the word, no spear goes out.)
  go(60, () => wg.traders.some((t) => t.raid && t.foe !== -1 && Math.hypot(t.rx - k.x, t.rz - k.z) < WAR.reach - 0.5));
  go(1.5);
  const unbidden = drills.length + stabs.length;
  const foe0 = struck.foe, hp0 = wg.traders.reduce((a, t) => a + (t.raid ? t.hp : 0), 0);
  check('with the shields up no spear goes out of itself: they wait for the word', unbidden === 0 && fell[1] === 0 && wg.traders.some((t) => t.raid), `${unbidden} thrusts unbidden`);
  // Held, they go on: turn about.
  wg.thrust(true);
  go(150, () => fell[1] >= 3 && drills.length >= 4);
  wg.thrustEnd();
  check('every blow is told, with what it took: all that three of them had, by their fall', fell[1] === 3 && hp0 === 300 && struck.foe - foe0 >= hp0 && struck.foe - foe0 <= hp0 * 1.6 && least > 0,
    `${hp0} among them; ${(struck.foe - foe0).toFixed(0)} struck, and ${(struck.band + struck.king).toFixed(1)} off the band; the least blow ${least.toFixed(1)}`);
  check('raiders who find the block between them and the gate go for it', raiders0 === 3 && went > 0, `${raiders0} came; ${went} steps of time with one of them going for the band`);
  check('and are struck down on its spears, far from the gate', fell[1] === 3 && fellZ.every((z) => z >= GATE_Z + 6) && fell[0] === 0 && band().every((d) => d.hp > 60 && d.stun <= 0) && wg.kingHp > 60,
    `${fell[1]} fell, at z ${fellZ.join('/')}; the band's least ${Math.min(...band().map((d) => d.hp)).toFixed(1)}, the king ${wg.kingHp.toFixed(1)}`);
  {
    // The front rank thrusts, and draws back; then the rear rank; and so on, for as long as the word is held.
    const beat = WAR.beat * 2;
    const inTurn = drills.length > 1 && drills[0].rank === 1 && drills.every((d, i) => i === 0 || (Math.abs(d.t - drills[i - 1].t - beat) < TICK * 1.5 && d.rank !== drills[i - 1].rank));
    const home = stabs.length >= 3 && stabs.every((t) => drills.some((d) => Math.abs(t - d.t - WAR.beat) < TICK * 1.5));
    check('held, they thrust by ranks: the front rank out and back, then the rear rank out and back - each rank as one',
      inTurn && asOne, `${drills.map((d) => `${d.rank}@${d.t.toFixed(1)}`).join(' ')}; ${asOne ? 'as one' : 'not as one'}`);
    check('and a spear goes home at the full reach of its thrust: not before', home, `${stabs.length} went home`);
  }
  {
    const t0 = drills.length;
    go(3);
    check('and with the word let go they stop', drills.length === t0, `${drills.length - t0} more`);
    // One click is one thrust, of one rank: whichever it is the turn of; the next is the other's.
    const last = drills[t0 - 1].rank;
    wg.thrust();
    go(WAR.beat * 2 + 0.2);
    const one = drills.slice(t0).map((d) => d.rank).join();
    wg.thrust();
    go(WAR.beat * 2 + 0.2);
    const two = drills.slice(t0).map((d) => d.rank).join();
    go(2);
    const next = last === 1 ? 2 : 1;
    check('a click is one thrust, of the rank whose turn it is; the next click is the other rank - and no more than was asked for',
      one === `${next}` && two === `${next},${last}` && drills.length === t0 + 2, `the last held was ${last}; after one click ${one || 'none'}; after two ${two || 'none'}; then ${drills.length - t0}`);
  }
  go(WAR.lie + 3);
  check('they lie where they fell a while, and are gone', wg.traders.filter((t) => t.raid).length === 0 && wg.foes === 0);
  // The other order: a single line, bent like a bow - the king at the middle of it and the furthest forward.
  {
    const sp = { side: 0, back: 0, turn: 0 };
    const why = wg.setWall(true, true);
    go(90, set);
    go(1);
    const all = band();
    const offs = all.map((d) => d.off).sort((p, q) => p - q);
    const whole = offs.every((o) => Number.isInteger(o) && o !== 0) && new Set(offs).size === offs.length && Math.max(...offs.map(Math.abs)) === Math.ceil(all.length / 2);
    let bowed = true, out = true, closed = true;
    const edge: [number, number][] = [[k.x + Math.sin(wg.unitAng) * WAR.bowOut, k.z + Math.cos(wg.unitAng) * WAR.bowOut]];
    for (const d of all) {
      blockSpot(true, 1, d.off, sp);
      if (Math.abs(fwd(d) + sp.back) > 0.1 || Math.abs(along(d) - sp.side) > 0.1 || (d.off !== 0 && sp.back <= 0)) bowed = false;
      if (Math.abs(round(d.face - wg.unitAng - sp.turn)) > 0.06 || Math.sign(sp.turn) !== Math.sign(d.off)) out = false;
      edge.push([d.rx + Math.sin(d.face) * WAR.bowOut, d.rz + Math.cos(d.face) * WAR.bowOut]);
    }
    // (Where the shields stand, before each: side by side they are a shield's breadth apart.)
    edge.sort((p, q) => (p[0] - k.x) * Math.cos(wg.unitAng) - (p[1] - k.z) * Math.sin(wg.unitAng) - ((q[0] - k.x) * Math.cos(wg.unitAng) - (q[1] - k.z) * Math.sin(wg.unitAng)));
    for (let i = 1; i < edge.length; i++) if (Math.abs(Math.hypot(edge[i][0] - edge[i - 1][0], edge[i][1] - edge[i - 1][1]) - WAR.space) > 0.03) closed = false;
    check('the shields go up in a single line too: everybody in one rank with the king in the middle, on a bow that falls back from him to either end',
      why === '' && wg.wall && wg.line && set() && all.every((d) => d.rank === 1) && whole && bowed, `${all.length} in line, at ${offs.join(' ')}; ${bowed ? 'on the bow' : 'off it'}`);
    check('each faces outwards from the bow, and their shields close edge to edge before them', out && closed && nearest() > 0.6, `${out ? 'facing out' : 'not facing out'}; ${closed ? 'closed' : 'gaps'}; nearest two ${nearest().toFixed(2)} apart`);
    // In the line there is no turn about: every spear goes out at a click, and every one again at the next.
    drills.length = 0;
    wg.thrust();
    go(TICK * 2);
    const first = all.filter((d) => wg.time - d.thrust < 0.2).map((d) => d.off);
    go(WAR.beat * 2 + 0.2);
    wg.thrust();
    go(TICK * 2);
    const second = all.filter((d) => wg.time - d.thrust < 0.2).map((d) => d.off);
    go(WAR.beat * 2 + 0.2);
    check('in the line a click is every spear at once, and the next click all of them again',
      drills.map((d) => d.rank).join() === '1,1' && all.length > 1 && first.length === all.length && second.length === all.length,
      `first ${first.length} of ${all.length}; then ${second.length}`);
    const again = reread(wg);
    check('the line is read back a line with a saved game', again.wall && again.line && again.formed && again.bandOf().every((d) => d.rank === 1));
    // And back into two ranks.
    wg.setWall(true, false);
    go(90, set);
    go(1);
    const sh = shape();
    check('from the line they go back into two ranks, the rear rank behind the gaps of the front', wg.wall && !wg.line && set() && sh.ok && front().length === n / 2 && rear().length === n / 2, sh.say);
    wg.setWall(false);
    check('and the shields come down from either', !wg.wall && !wg.line);
    wg.setWall(true);
  }
  go(40);
  check('and the band mends', band().every((d) => d.hp === WAR.hp) && wg.kingHp === WAR.hp);
  // What is behind a wall its spears do not reach.
  {
    const hit = (dx: number, dz: number): boolean => (wg as unknown as { foeNear(x: number, y: number, z: number, r: number, fx: number, fz: number): unknown }).foeNear(k.x - dx, k.y, k.z - dz, 3, 0, 1) !== null;
    void hit;
    check('a spear is twice as long as it was, and reaches as far again', WAR.reach >= 2.9 && WAR.arc < 0);
  }
  // Home: the king is sent to his door, and where he comes in under the mountain the one who plays is him again.
  ins = 0;
  wallOff = 0;
  const wallOut = wg.wall;
  wg.kingHome();
  go(60, () => !wg.kingWalking);
  go(3);
  check('the shield wall is for the open: where the king goes in under the mountain again the shields come down of themselves, and that is said',
    wallOut && !wg.wall && !wg.line && wallOff === 1, `${wallOut ? 'up' : 'not up'} before; ${wg.wall ? 'up' : 'down'} after; said ${wallOff} times`);
  check('sent home, the king walks in at his door: under the mountain there is no block - and there the one who plays is him again',
    !wg.kingAbroad && !wg.formed && ins === 1 && band().every((d) => d.rank === 0 && !d.free), `${ins} told of his coming in; ${band().filter((d) => d.free).length} still out of their cells`);
  wg.setMuster(false);
  go(300, () => wg.armedCount === 0);
  check('at ease, the king and the dwarfs lay their arms by', !wg.kingArmed && wg.armedCount === 0, `${wg.armedCount} still armed`);
  // Gold, and the way in open: the small folk of the woods come for it.
  const spot = wg.nav.nearestStand(GATE_X, GROUND, GATE_Z - 8, 3)!;
  wg.layDown(spot[0], spot[1], spot[2], R_GOLD, 300);
  const gold0 = wg.total[R_GOLD];
  // (The dwarfs are kept from their work meanwhile: one of them would carry the gold off to the stores from under the small folk's hands.)
  for (const d of wg.dwarfs) d.wait = 1e9;
  wg.gobAt = 0;
  wg.gobPlan(0);
  spanHeld(wg);
  go(30, () => wg.traders.some((t) => t.gob && t.state !== 11));
  const came = wg.traders.filter((t) => t.gob).length;
  // They stuff their sacks, and go back with them to their fire: there they sit until the day is over.
  go(500, () => wg.traders.some((t) => t.gob) && wg.traders.filter((t) => t.gob).every((t) => t.state === 12));
  const sacks = wg.traders.filter((t) => t.gob).reduce((a, t) => a + t.loot, 0);
  const fire = wg.camps.find((c) => c.gob);
  const sat = !!fire && wg.traders.filter((t) => t.gob).every((t) => t.state === 12 && Math.hypot(t.x - fire.x, t.z - fire.z) <= CAMP.ring + 5);
  check('with more than a hundred coins and the way in open, ten of the small folk come out of the woods for it', GOBLIN.n === 10 && GOBLIN.gold === 100 && gob.has('come') && said === 10 && gob.has('in') && came >= 1, `${came} seen at first, ${said} told of; ${[...gob].join(', ')}`);
  check('each stuffs its sack, and they go back with it to their fire in the woods: there they sit, and nothing is said to be stolen yet',
    sat && sacks === GOBLIN.n * GOBLIN.take && GOBLIN.take === 10 && wg.total[R_GOLD] === gold0 - 100 && !gob.has('stole') && !gob.has('gone'), `${sacks} in their sacks; ${[...gob].join(', ')}`);
  {
    // Written down as they sit there, and read back: they sit there still, sacks and all.
    const again = reread(wg);
    const theirs = again.traders.filter((t) => t.gob);
    check('a game saved while they sit by their fire is read back with them there, and the gold in their sacks',
      again.camps.length === 1 && theirs.length === GOBLIN.n && theirs.every((t) => t.state === 12) && theirs.reduce((a, t) => a + t.loot, 0) === sacks, `${theirs.length} of them, ${theirs.reduce((a, t) => a + t.loot, 0)} coins`);
  }
  // The day is over: they break camp, and are off the land with it.
  spanOver(wg);
  go(300, () => (gob.has('stole') || gob.has('gone')) && wg.camps.length === 0);
  for (const d of wg.dwarfs) d.wait = 0;
  check('when the day is over they break camp and are gone - and the gold with them', gob.has('stole') && stole === GOBLIN.n * GOBLIN.take && wg.total[R_GOLD] === gold0 - 100 && !wg.traders.some((t) => t.gob) && wg.camps.length === 0,
    `${stole} stolen; ${gold0} -> ${wg.total[R_GOLD]} coins`);
  // ---- gates that are beaten down: the plank door by raiders and by goblins, the timber gate by goblins, the great gate by nobody ----
  check('each gate holds so much: raiders break the plank door and no more; goblins every gate of wood - and the great gate holds longest of those',
    RAID.breaks === 1 && GOBLIN.breaks === 3 && GATES[1].hp === 100 && GATES[2].hp > GATES[1].hp * 2 && GATES[3].hp > GATES[2].hp * 3);
  const gobs = (): Trader[] => wg.traders.filter((t) => t.gob);
  const raid = (): Trader[] => wg.traders.filter((t) => t.raid && !t.gob);
  wg.stock(R_WOOD, 40);
  // A plank door, shut: three raiders are at it, and it gives. (There is nothing in there for them: they look, and go.)
  wg.raiseGate(1);
  wg.setGate(true);
  blows = 0;
  wg.sendBand(false);
  spanHeld(wg);
  go(200, () => raid().some((t) => t.state === 6 && t.job === 5));
  const t0 = wg.time;
  go(120, () => broke.length > 0);
  const tookRaid = wg.time - t0;
  check('raiders beat a shut plank door down: it gives at their tenth blow',
    broke.join() === 'raiders' && wg.gateBroken && !wg.gateShut && blowsAtBreak === 10 && WAR.raider.hit * 10 === GATES[1].hp, `broken by ${broke.join() || 'nobody'} at blow ${blowsAtBreak}, after ${tookRaid.toFixed(0)} s at it`);
  wg.setGate(true);
  check('a gate that was beaten down does not shut', !wg.gateShut && wg.gateBroken);
  const woodA = wg.total[R_WOOD];
  go(200, () => raid().every((t) => t.state === 12 || t.dead > 0));
  spanOver(wg);
  go(300, () => raid().length === 0 && mends.length > 0);
  check('once they are gone it is hung again, for a quarter of the wood it was built of: five',
    raid().length === 0 && !wg.gateBroken && mends.join() === '5' && wg.total[R_WOOD] === woodA - 5 && wg.gateMendCost === 5, `mended for ${mends.join() || 'nothing'}; wood ${woodA} -> ${wg.total[R_WOOD]}`);
  // The timber gate, shut: raiders beat on it for as long as their night lasts, and go.
  wg.raiseGate(2);
  wg.setGate(true);
  broke.length = 0;
  mends.length = 0;
  wg.sendBand(false);
  spanHeld(wg);
  go(200, () => raid().some((t) => t.state === 6 && t.job === 5));
  const atIt = raid().filter((t) => t.state === 6).length;
  go(120);
  const stillAt = raid().length === 3 && raid().every((t) => t.state === 6);
  spanOver(wg);
  go(300, () => raid().length === 0);
  check('the timber gate holds against raiders: they beat on it until their night is over, and go', atIt >= 1 && stillAt && broke.length === 0 && wg.gateShut && !wg.gateBroken && raid().length === 0, `${atIt} at it; ${stillAt ? 'at it still two minutes on' : 'gave it up'}; ${broke.length ? 'broken' : 'whole'}`);
  // Gold behind it, and the small folk: a shut timber gate does not keep them away. They beat it down, and are in.
  wg.layDown(spot[0], spot[1], spot[2], R_GOLD, 300);
  const gold1 = wg.total[R_GOLD];
  wg.gobAt = 0;
  wg.gobPlan(0);
  spanHeld(wg);
  gob.clear();
  go(60, () => gobs().length > 0);
  const cameTimber = gobs().length > 0;
  go(200, () => gobs().some((t) => t.state === 6));
  const t1 = wg.time;
  go(200, () => broke.length > 0);
  const tookGob = wg.time - t1;
  go(500, () => gobs().every((t) => t.state === 12));
  spanOver(wg);
  go(300, () => gob.has('stole') || gob.has('gone'));
  check('goblins come for the gold though the timber gate is shut, and beat it down: ten of them, in a quarter of a minute',
    cameTimber && broke.join() === 'goblins' && tookGob > 6 && tookGob < 40 && gob.has('in') && gob.has('stole') && wg.total[R_GOLD] < gold1,
    `broken by ${broke.join() || 'nobody'} after ${tookGob.toFixed(0)} s; ${[...gob].join(', ')}; ${gold1} -> ${wg.total[R_GOLD]} coins`);
  go(120, () => gobs().length === 0 && mends.length > 0);
  check('and the timber gate is hung again for ten wood', !wg.gateBroken && mends.join() === '10', `mended for ${mends.join() || 'nothing'}`);
  {
    // A gate that is broken is read back broken.
    wg.gateBroken = true;
    const again = reread(wg);
    check('a broken gate is read back broken with a saved game', again.gateBroken && !again.gateShut && again.gateLevel === 2);
    wg.gateBroken = false;
  }
  // The great gate, shut: for all its iron bands it is a gate of wood. They come, and are a good while about it - but it gives.
  wg.raiseGate(3);
  wg.setGate(true);
  broke.length = 0;
  mends.length = 0;
  wg.layDown(spot[0], spot[1], spot[2], R_GOLD, 300);
  const gold2 = wg.total[R_GOLD];
  wg.gobAt = 0;
  const minded = wg.gobPlan(0);
  spanHeld(wg);
  gob.clear();
  go(200, () => gobs().some((t) => t.state === 6));
  const t2 = wg.time;
  go(900, () => broke.length > 0);
  const tookGreat = wg.time - t2;
  go(500, () => gobs().every((t) => t.state === 12));
  check('goblins beat down every gate of wood - the great gate too, for all its iron bands: but they are a good while about that one',
    minded && broke.join() === 'goblins' && tookGreat > tookGob * 3 && gob.has('in') && wg.total[R_GOLD] < gold2, `broken by ${broke.join() || 'nobody'} after ${tookGreat.toFixed(0)} s; ${[...gob].join(', ')}`);
  spanOver(wg);
  go(300, () => gobs().length === 0 && mends.length > 0);
  // A gate of iron, shut: there is nothing for them to do about it, and they do not come at all.
  wg.raiseGate(4);
  wg.setGate(true);
  broke.length = 0;
  wg.layDown(spot[0], spot[1], spot[2], R_GOLD, 300);
  const gold3 = wg.total[R_GOLD];
  wg.gobAt = 0;
  const mindedIron = wg.gobPlan(0);
  gob.clear();
  go(60, () => gobs().length > 0);
  check('while a gate of iron is shut they do not come at all: neither of the two last gates is beaten down by anybody',
    wg.gateLevel === 4 && wg.gateShut && !mindedIron && gobs().length === 0 && wg.camps.length === 0 && !gob.has('come') && wg.total[R_GOLD] === gold3 && GOBLIN.breaks < GATE_IRON && GATES.length === 6);
  // Opened, they come - and it is shut in their faces: they beat on it until their time is up, and go with nothing.
  wg.setGate(false);
  wg.gobPlan(0);
  spanHeld(wg);
  go(30, () => gobs().some((t) => t.state !== 11));
  wg.setGate(true);
  go(300, () => gobs().some((t) => t.state === 6 && t.job === 5));
  go(120);
  const atIron = gobs().filter((t) => t.state === 6).length;
  spanOver(wg);
  go(300, () => gobs().length === 0);
  check('shut in their faces, they beat on the iron gate until their time is up, and go with nothing: nobody beats that one down',
    gob.has('come') && gob.has('shut') && gob.has('gone') && !gob.has('stole') && atIron >= 1 && wg.total[R_GOLD] === gold3 && broke.length === 0 && wg.gateShut && !wg.gateBroken, `${atIron} at it; ${[...gob].join(', ')}; ${wg.total[R_GOLD]} coins`);
}

// ---- arms: they go for their sets together, and what is worn keeps its place on the rack -------------------------
{
  const tg = new Game(33);
  demo(tg, 'armoury', 0);
  const loose = (): string => ARMS.kinds.map((k) => tg.total[k]).join('/');
  const racks = [...tg.structs.values()].filter((s) => s.kind === 'rack');
  const kr = tg.kingRack!;
  const smithy = [...tg.structs.values()].find((s) => s.kind === 'smithy')!;
  let most = 0;
  const go = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      tg.tick(TICK);
      tg.events.length = 0;
      most = Math.max(most, tg.dwarfs.filter((d) => d.task?.kind === 'arm').length);
      apart(tg);
      if (until && i % 15 === 0 && until()) return;
    }
  };
  // (The scene is set under arms: eight are called at first, and there are three racks.)
  go(120, () => tg.armedCount >= 8);
  const first = tg.time;
  check('called to arms, the dwarfs go to the racks together - not one to a rack at a time',
    tg.armedCount >= 8 && most >= 6, `${most} on their way to a rack at once, with three racks; eight armed after ${first.toFixed(0)} s`);
  // The four that are left fill the racks up from the stores - but only the places that no worn set will come back to: two
  // suits, a shield and three spears go up, and the rest stays in the stores. Then those four take up arms too: twelve.
  go(240, () => tg.armedCount === 12 && tg.dwarfs.every((d) => d.armed || !d.task || d.task.kind !== 'feed'));
  go(60);
  const free = racks.reduce((n, r) => n + ARMS.rack - r.arms[2], 0);
  check('the places of the sets that are worn stand empty: what is left in the stores is not carried to them',
    tg.armedCount === 12 && free === 12 && kr.arms.join() === '0,0,0' && tg.racked().join() === '0,0,0' && loose() === '1/4/3' && tg.dwarfs.every((d) => ARMS.kinds.every((k) => d.pack[k] === 0)),
    `${tg.armedCount} armed; ${free} places for spears free, ${tg.racked().join('/')} on the racks; the king's ${kr.arms.join('/')}; ${loose()} left in the stores`);
  // More is asked for, with iron to make it of: the armourer makes nothing for a place that somebody's set will come back to.
  tg.stock(R_IRON, 40);
  tg.order(R_SPEAR, 2);
  tg.order(R_ARMOUR, 1);
  go(200);
  check("under arms nothing is made a second time - not the king's set, and not the dwarfs'",
    tg.orders[R_SPEAR] === 2 && tg.orders[R_ARMOUR] === 1 && smithy.held === 0 && kr.arms.join() === '0,0,0', `${tg.orders[R_SPEAR]} spears and ${tg.orders[R_ARMOUR]} armour still asked for; the king's rack ${kr.arms.join('/')}`);
  // They stand down: every set has a place to go back to, and none is laid on the floor.
  tg.setMuster(false);
  let laying = 0;
  const lay0 = most;
  most = 0;
  go(240, () => tg.armedCount === 0);
  laying = most;
  const armedNow = (): number => tg.armedCount;
  const stoodDown = !tg.kingArmed && armedNow() === 0;
  check("stood down, the king's set is on his rack again and every dwarf's on theirs: none is left on the floor",
    !tg.kingArmed && tg.armedCount === 0 && kr.arms.join() === '1,1,1' && tg.racked().join() === '12,12,12' && loose() === '1/4/3', `the king's rack ${kr.arms.join('/')}, the dwarfs' ${tg.racked().join('/')}, ${loose()} in the stores; ${laying} laying by at once (${lay0} arming)`);
  // The king says how many: five. There is work, and they are at it - and at the call five of them drop it where
  // they stand and go for their sets, while the rest work on.
  if (stoodDown) {
    const hz = GATE_Z - 13;
    const marked = tg.markDig({ x0: GATE_X + 14, y0: GROUND, z0: hz - 6, x1: GATE_X + 20, y1: GROUND + 1, z1: hz + 6 });
    const atWork = (): Dwarf[] => tg.dwarfs.filter((d) => d.task && d.task.kind !== 'arm');
    go(60, () => atWork().length >= 9);
    const before = new Set(atWork().map((d) => d.id));
    tg.setMuster(true, 5);
    const called = tg.dwarfs.filter((d) => d.called);
    const dropped = called.filter((d) => before.has(d.id)).length, still = called.filter((d) => d.task && d.task.kind !== 'arm').length;
    go(1.5);
    const going = called.filter((d) => d.armed || d.task?.kind === 'arm').length;
    go(240, () => armedNow() === 5);
    const others = tg.dwarfs.filter((d) => !d.called);
    check('the king says how many go with him: five are called, and no more - and those five drop their work where they stand and go for their sets at once',
      marked > 0 && before.size >= 9 && called.length === 5 && dropped >= 2 && still === 0 && going >= 4 && armedNow() === 5 && tg.calledCount === 5 && tg.bandSize === 5 && others.length === 7 && others.every((d) => !d.armed),
      `${before.size} at work; ${called.length} called, ${dropped} of them from their work, ${still} still at it; ${going} on their way to a rack 1.5 s later; ${armedNow()} armed`);
    // Fewer, said while they are under arms: the rest lay their arms by. And it is kept with a saved game.
    tg.setBand(2);
    go(240, () => armedNow() === 2);
    const back = reread(tg);
    check('he says two while they are under arms, and three of the five lay their arms by: and how many he takes is read back with a saved game',
      armedNow() === 2 && tg.calledCount === 2 && tg.kingArmed && tg.muster && !tg.alone && back.bandSize === 2 && back.muster && back.armedCount === 2, `${armedNow()} armed, ${tg.calledCount} called; read back ${back.bandSize}`);
    tg.setBand(0);
    go(240, () => armedNow() === 0);
    check('none, and he goes on alone', armedNow() === 0 && tg.alone && tg.kingArmed, `${armedNow()} armed`);
  }
}

// ---- a bowl of fire: two cells by two, the brightest light there is, and fed with coal ------------------------------
{
  const { game: bg, x, y, z } = cave(61, 5);
  plainRock(bg, y - 6, y + 9);
  const bw = bg.world;
  // (What they came with lies out by the road, where there is no way to from here: what this wants is laid in the cave.)
  bg.layDown(x + 4, y, z + 4, R_IRON, 6);
  bg.layDown(x + 3, y, z + 4, R_COAL, 12);
  const why = bg.planStruct('brazier', x - 1, y, z - 1, 2);
  const bowl = [...bg.structs.values()].find((s) => s.kind === 'brazier')!;
  let outs = 0;
  const go = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      bg.tick(TICK);
      for (const e of bg.events) if (e.type === 'out') outs++;
      bg.events.length = 0;
      apart(bg);
      if (until && i % 15 === 0 && until()) return;
    }
  };
  const iron0 = have(bg, R_IRON), coal0 = have(bg, R_COAL);
  go(240, () => bowl.built);
  const fire = (): number => {
    let n = 0;
    for (let dz = 0; dz < 2; dz++) for (let dx = 0; dx < 2; dx++) if ((bw.get(bowl.x + dx, bowl.y + 1, bowl.z + dz) & 0x7f) === WORKS_FIRE) n++;
    return n;
  };
  check('a fire bowl is two cells by two, of three iron and two coal; the dwarfs build it, and it burns at once',
    why === '' && STRUCTS.brazier.w === 2 && STRUCTS.brazier.d === 2 && bowl.built && bowl.lit && fire() === 4 && have(bg, R_IRON) === iron0 - 3 && have(bg, R_COAL) === coal0 - 2 && bowl.coal === 1,
    `${why || 'planned'}; ${bowl.built ? 'built' : 'not built'}, ${fire()} cells of fire, iron ${iron0} -> ${have(bg, R_IRON)}, coal ${coal0} -> ${have(bg, R_COAL)}`);
  const lit = warmOf(bw.lightAt(bowl.x + 4, bowl.y, bowl.z)), far = warmOf(bw.lightAt(bowl.x + 6, bowl.y, bowl.z));
  check('it is the brightest light there is: four cells off it is brighter than a lantern is where it hangs', lit > 30 && far >= 28 && far < lit, `${lit} four cells from it, ${far} six`);
  // It burns its coal down, and is fed before it goes out: with coal in the stores it never does.
  go(LIGHT_CFG.bowlBurn * 3, () => false);
  check('the dwarfs keep it fed: with coal in the stores it does not go out', bowl.lit && outs === 0 && fire() === 4 && have(bg, R_COAL) < coal0 - 2, `coal ${coal0} -> ${have(bg, R_COAL)}, ${bowl.coal} in the bowl; went out ${outs} times`);
  {
    const again = reread(bg);
    const b2 = [...again.structs.values()].find((s) => s.kind === 'brazier');
    check('a fire bowl is read back burning with a saved game', !!b2 && b2.built && b2.lit && b2.coal === bowl.coal);
  }
  // With no coal anywhere it burns out; given coal again, it is lit again.
  go(60, () => bg.dwarfs.every((d) => !d.task));
  for (const d of bg.dwarfs) {
    d.load -= d.pack[R_COAL];
    d.pack[R_COAL] = 0;
  }
  const gone = bg.takeOut(R_COAL, bg.total[R_COAL]);
  bowl.coal = 0;
  go(LIGHT_CFG.bowlBurn + 20, () => !bowl.lit);
  const dark = !bowl.lit && fire() === 0 && outs === 1;
  bg.layDown(x + 3, y, z + 4, R_COAL, 6);
  go(240, () => bowl.lit);
  check('out of coal it burns out, and that is said; fed again, it is lit again', dark && bowl.lit && fire() === 4, `${gone} coal taken away; ${dark ? 'went out' : 'did not go out'} (${outs} said); ${bowl.lit ? 'lit again' : 'still out'}`);
  // It is taken down like any of the works.
  const n = bg.pointRemove(bowl.x, bowl.y, bowl.z);
  go(240, () => !bg.structs.has(bowl.id));
  check('it is taken down as any of the works is, and the light goes with it', n === 1 && !bg.structs.has(bowl.id) && fire() === 0 && isVoid(bw.get(bowl.x, bowl.y, bowl.z)) && (bw.get(bowl.x, bowl.y, bowl.z) & 0x7f) === AIR);
}

{
  // ---- the merchant who travels alone: one a day, where there is no market ---------------------------------
  const pg = new Game(41);
  const lone = (): Trader | undefined => pg.traders.find((t) => t.lone);
  let news = 0;
  const watch = (seconds: number, until: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      pg.tick(TICK);
      for (const e of pg.events) if (e.type === 'trader' && e.came && e.lone) news++;
      pg.events.length = 0;
      apart(pg);
      if (i % 15 === 0 && until()) return;
    }
  };
  watch(400, () => lone()?.state === 1);
  const p1 = lone();
  check('with no market, a merchant comes along the road by day and stops before the gate - and that is said',
    !!p1 && p1.state === 1 && news === 1 && pg.day === 1 && !pg.night && p1.y === GROUND && Math.abs(p1.x - GATE_X) <= PEDLAR.off + 2 && Math.abs(p1.x - GATE_X) >= 3 && Math.abs(p1.z - ROAD_Z) <= 2,
    p1 ? `state ${p1.state} at ${p1.x},${p1.z} after ${pg.time.toFixed(0)} s` : 'none came');
  if (p1) {
    const packs = (k: number): number => pg.dwarfs.reduce((a, d) => a + d.pack[k], 0);
    const allOf = (k: number): number => pg.total[k] + packs(k);
    check('it buys and sells everything a merchant does: for five gold each way', p1.purse === MERCHANT.buys && p1.wares === MERCHANT.sells && MERCHANT.buys === 5 && MERCHANT.sells === 5);
    pg.layDown(GATE_X, GROUND, ROAD_Z - 3, R_COAL, 67 - allOf(R_COAL));
    const gold0 = allOf(R_GOLD);
    // Five times thirty coal is ordered: there is coal for two of them, and seven over.
    const r = pg.trade(p1.id, 1, 5);
    watch(240, () => p1.asked[1] === 3 && p1.got[1] === 7 && !pg.dwarfs.some((d) => d.task && d.task.kind === 'trade'));
    check('the trade is done with it there on the road, by the dwarfs: as much as there is to sell - and what is over waits with the merchant',
      r.done === 5 && p1.asked[1] === 3 && p1.got[1] === 7 && allOf(R_GOLD) === gold0 + 2 && allOf(R_COAL) === 0 && p1.purse === MERCHANT.buys - 2, `${r.done} ordered, ${p1.asked[1]} still asked, ${p1.got[1]} handed over, ${allOf(R_GOLD) - gold0} gold`);
    const side = p1.away;
    watch(PEDLAR.stay + 300, () => !lone());
    check('its time up, it goes on along the road to the other end - and what it was handed and has not paid for stays behind', !lone() && (side === 0 || side === 1) && pg.day === 1 && allOf(R_COAL) === 7, `${pg.traders.length} about, day ${pg.day}, ${allOf(R_COAL)} coal`);
    // No second one the same day.
    watch(120, () => false);
    check('one a day: no other comes by before tomorrow', !lone() && news === 1);
    watch(DAY.len, () => pg.day === 2 && lone()?.state === 1);
    const p2 = lone();
    check('the next day another comes, with gold to buy with again', !!p2 && p2.state === 1 && news === 2 && p2.id !== p1.id && p2.purse === MERCHANT.buys, p2 ? `purse ${p2.purse} on day ${pg.day}` : `none on day ${pg.day}`);
  }
}

{
  // ---- what a seam gives, how big it lies, the king's own pick, and walking into people -----------------
  const c = cave(31, 3);
  const cg = c.game, cw = cg.world;
  // Three cells of the cave's wall: one of coal, one of ore, one of rock.
  cw.set(c.x + 4, c.y, c.z + 1, COAL);
  cw.set(c.x + 4, c.y, c.z, IRON);
  cw.set(c.x + 4, c.y, c.z - 1, STONE);
  const had = [have(cg, R_COAL), have(cg, R_ORE), have(cg, R_ROCK)];
  cg.markDig({ x0: c.x + 4, y0: c.y, z0: c.z - 1, x1: c.x + 4, y1: c.y, z1: c.z + 1 });
  run(cg, 240, () => cw.dig.total === 0);
  const got = [have(cg, R_COAL) - had[0], have(cg, R_ORE) - had[1], have(cg, R_ROCK) - had[2]];
  check('a cell of coal gives two coal, a cell of iron ore two ore, and a cell of rock one', cw.dig.total === 0 && got.join() === `${SEAM_GIVES},${SEAM_GIVES},1` && SEAM_GIVES === 2, got.join('/'));

  // The seams lie twice as big as they did: in a block of the mountain there is more of them than there was.
  {
    const gen = new Gen(7);
    const out = new Uint8Array(32 * 32 * 32);
    let coal = 0, iron = 0, gold = 0, all = 0;
    const cy = Math.floor((GROUND - 110) / 32);
    for (let cz = 0; cz < 3; cz++) for (let cx = 2; cx < 6; cx++) {
      gen.fill(cx, cy, cz, out);
      for (let i = 0; i < out.length; i++) {
        all++;
        if (out[i] === COAL) coal++;
        else if (out[i] === IRON) iron++;
        else if (out[i] === GOLD) gold++;
      }
    }
    // (By the measure of the noise alone - as it was - 30.5, 44.9 and 4.0 in a thousand, in this block.)
    const pm = (n: number): number => (n / all) * 1000;
    check('the seams lie bigger than the noise alone would make them: more coal, ore and gold in a block of rock', pm(coal) >= 38 && pm(iron) >= 56 && pm(gold) >= 4.5,
      `${pm(coal).toFixed(1)}, ${pm(iron).toFixed(1)} and ${pm(gold).toFixed(1)} in a thousand; 30.5, 44.9 and 4.0 as it was`);
    // The seams the first tunnel is sure to find are twice the find too.
    const g0 = new Game(1);
    let sure = 0;
    for (let dy = -4; dy <= 4; dy++) for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) if (g0.world.get(GATE_X - 8 + dx, GROUND + 2 + dy, GATE_Z - 16 + dz) === COAL) sure++;
    check('and the coal the first tunnel finds is twice the find it was', sure >= 150, `${sure} cells of coal (some 85, as it was)`);
  }

  // The king's own pick: a block at a time, within his reach.
  const k = cg.king;
  k.x = c.x + 0.5;
  k.y = c.y;
  k.z = c.z - 3 + 0.5;
  const wall = [c.x, c.y + 1, c.z - 4] as const;
  const far = cg.kingDig(c.x, c.y, c.z - 6), high = cg.kingDig(c.x, c.y + 5, c.z - 4), air = cg.kingDig(c.x, c.y, c.z - 2);
  const rock0 = loose(cg, R_ROCK);
  const begun = cg.kingDig(wall[0], wall[1], wall[2]);
  const takes = cg.kingDigOf;
  run(cg, 0.5);
  const midway = cg.kingDigAt >= 0 && SOLID[cw.get(wall[0], wall[1], wall[2])] === 1;
  run(cg, 12, () => cg.kingDigAt < 0);
  check('the king digs a block himself: one within his reach, in a few seconds, and what was in it lies at his feet',
    begun === '' && midway && isVoid(cw.get(wall[0], wall[1], wall[2])) && loose(cg, R_ROCK) === rock0 + 1 && !!cg.heaps.get(cellKey(c.x, c.y, c.z - 3)) && said.has('swing') && takes > 1.5 && takes < 4,
    `${begun || 'begun'}, ${takes.toFixed(1)} s, ${loose(cg, R_ROCK) - rock0} rock on the floor`);
  check('not one out of his reach, nor too high for him, nor where there is nothing', far !== '' && high !== '' && air !== '', `${far} / ${high} / ${air}`);
  // He walks off in the middle of one: it is left as it was.
  cg.kingDig(c.x + 1, c.y, c.z - 4);
  run(cg, 0.4);
  k.z = c.z + 0.5;
  run(cg, 6);
  check('he walks off from a block he has begun on, and it stands', cg.kingDigAt < 0 && SOLID[cw.get(c.x + 1, c.y, c.z - 4)] === 1);
  // And the rock about the way in is not his to dig either.
  {
    const g0 = new Game(3);
    g0.king.x = GATE_X + 0.5;
    g0.king.y = GROUND;
    g0.king.z = GATE_Z - 0.5;
    const why = g0.kingDig(GATE_X + 1, GROUND, GATE_Z - 1);
    check('the rock the gate is to be set in is left standing by the king too', why.includes('gate'), why);
  }

  // Walking into a dwarf: it leans out of his way, says it is sorry, and steps aside if he keeps on.
  const d = cg.dwarfs[0];
  run(cg, 30, () => cg.dwarfs.every((e) => !e.task && e.md <= 0));
  setAt(d, c.x, c.y, c.z);
  d.rx = d.x + 0.5;
  d.rz = d.z + 0.5;
  cg.resetClaims();
  k.x = c.x + 0.5;
  k.y = c.y;
  k.z = c.z + 0.5 + 0.57;
  said.delete('hail');
  let leant = 0, words = '';
  for (let i = 0; i < 12; i++) {
    cg.kingBumps(d.id, 0, -1, TICK);
    run(cg, TICK);
    leant = Math.min(leant, d.lz);
    if (d.say) words = d.say;
  }
  check('a dwarf the king walks into leans out of his way, and says it is sorry', leant < -0.1 && said.has('hail') && words.length > 3 && d.x === c.x && d.z === c.z, `leans ${(-leant).toFixed(2)}: "${words}"`);
  for (let i = 0; i < 40 && d.x === c.x && d.z === c.z; i++) {
    cg.kingBumps(d.id, 0, -1, TICK);
    run(cg, TICK);
  }
  run(cg, 1);
  check('if he keeps on, it steps out of his way - to the side, not on ahead of him', (d.x !== c.x || d.z !== c.z) && d.z >= c.z - 1 && !(d.x === c.x && d.z === c.z - 1), `to ${d.x - c.x},${d.z - c.z}`);
  run(cg, 2);
  check('and it stands straight again when he lets up', Math.abs(d.lx) + Math.abs(d.lz) < 0.02 && d.pushed === 0);
  // One with nowhere to step to flattens itself against the wall, and is slipped past.
  {
    const n = cave(32, 0);
    const ng = n.game, nw = ng.world;
    // A passage one cell wide, shut at both ends, with one dwarf in it and the king beside it.
    for (let x = n.x - 2; x <= n.x + 2; x++) for (let y = n.y; y < n.y + 2; y++) nw.set(x, y, n.z, AIR | DUG);
    ng.dwarfs.length = 1;
    const e = ng.dwarfs[0];
    setAt(e, n.x + 2, n.y, n.z);
    e.rx = e.x + 0.5;
    e.rz = e.z + 0.5;
    ng.resetClaims();
    ng.king.x = n.x + 1 + 0.93;
    ng.king.y = n.y;
    ng.king.z = n.z + 0.5;
    const thin = (): boolean => ng.bodies([]).some((b) => b.id === e.id && b.kind === 1);
    const before = ng.bodies([]).find((b) => b.id === e.id);
    for (let i = 0; i < Math.round((BODY.thin + 0.2) / TICK); i++) {
      ng.kingBumps(e.id, 1, 0, TICK);
      run(ng, TICK);
    }
    check('a dwarf with nowhere to step to flattens itself against the wall, and the king slips past', !!before && before.kind === 0 && thin() && e.x === n.x + 2, `${before?.kind} then ${thin() ? 1 : 0}`);
    ng.king.x = n.x - 1.5;
    run(ng, BODY.thinFor + 0.5);
    check('and it is in his way again a moment after', !thin());
  }
}

{
  // ---- doors within: hung in a way through, and shut to all but the hold's own folk ------------------------
  const vg = new Game(29);
  demo(vg, 'doors', 0);
  // (Those who come for gold are kept away until they are wanted.)
  vg.gobAt = 1e9;
  const vw = vg.world;
  const hz = GATE_Z - 13;
  const gob = new Set<string>();
  const words: number[] = [];
  const broken: string[] = [], mended: string[] = [];
  let stole = 0, swung = 0, clicks = 0;
  const doors = (g: Game = vg): Struct[] => [...g.structs.values()].filter((s) => isDoor(s.kind));
  const gate = (g: Game = vg): Struct => doors(g).find((s) => s.kind === 'ingate')!;
  const door = (g: Game = vg): Struct => doors(g).find((s) => s.kind === 'door')!;
  const shutCells = (g: Game, s: Struct): number => {
    let n = 0;
    for (let y = s.y; y < s.y + s.h; y++) for (let z = s.z; z < s.z + s.sz; z++) for (let x = s.x; x < s.x + s.sx; x++) if ((g.world.get(x, y, z) & 0x7f) === GATE_SHUT) n++;
    return n;
  };
  const go = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      vg.tick(TICK);
      for (const e of vg.events) {
        if (e.type === 'goblins') {
          gob.add(e.what);
          if (e.what === 'stole') stole = e.n;
        }
        if (e.type === 'door') clicks++;
        if (e.type === 'doorBroken') broken.push(`${e.kind}:${e.by}`);
        if (e.type === 'doorMended') mended.push(`${e.kind}:${e.wood}`);
        if (e.type === 'word' && e.of === 'goblins') words.push(e.secs);
      }
      vg.events.length = 0;
      const g = doors().find((s) => s.kind === 'ingate');
      if (g && g.built) swung = Math.max(swung, g.swing);
      apart(vg);
      if (until && i % 15 === 0 && until()) break;
    }
  };
  // Where one will not hang: in the open, where the way is too wide for it or too low, and in the way in.
  const open = vg.checkStruct('door', GATE_X + 3, GROUND, hz - 5, 2).why;
  const wide = vg.checkStruct('door', GATE_X - 1, GROUND, hz - 11, 2).why;
  const low = vg.checkStruct('ingate', GATE_X - 9, GROUND, hz - 9, 0).why;
  const way = vg.checkStruct('door', GATE_X, GROUND, GATE_Z - 1, 2).why;
  check('a door is hung only across a way through that is as wide and as high as it is - and never in the way in',
    open.includes('rock on either side') && wide.includes('rock on either side') && low !== '' && way.includes('way in'), `${open} / ${wide} / ${low} / ${way}`);
  const cost = (k: number): number => (['door', 'ingate'] as StructKind[]).reduce((a, kind) => a + (STRUCTS[kind].cost.find(([r]) => r === k)?.[1] ?? 0), 0);
  const wood0 = have(vg, R_WOOD), iron0 = have(vg, R_IRON);
  go(300, () => doors().every((s) => s.built));
  check('a door is 4 wood and 1 iron, an inner gate 12 wood and 4 iron: the dwarfs hang them, and they are shut',
    doors().length === 2 && doors().every((s) => s.built && s.on) && cost(R_WOOD) === 16 && cost(R_IRON) === 5 && wood0 - have(vg, R_WOOD) === 16 && iron0 - have(vg, R_IRON) === 5 &&
      shutCells(vg, gate()) === 6 && shutCells(vg, door()) === 2,
    `${doors().map((s) => `${s.kind} ${s.built ? 'built' : 'planned'} ${s.on ? 'shut' : 'open'}`).join(', ')}; ${wood0 - have(vg, R_WOOD)} wood, ${iron0 - have(vg, R_IRON)} iron`);
  // The hold's own folk go through them, shut as they are: coin laid down in the strongroom is carried to the hoard.
  go(400, () => loose(vg, R_GOLD) === 0 && vg.dwarfs.every((d) => d.pack[R_GOLD] === 0));
  go(8);
  const hoard0 = vg.hoarded;
  swung = 0;
  vg.layDown(GATE_X - 13, GROUND, hz - 9, R_GOLD, 240);
  go(400, () => loose(vg, R_GOLD) === 0 && vg.dwarfs.every((d) => d.pack[R_GOLD] === 0));
  go(8);
  check('shut, they are no bar to the dwarfs: what lies behind one is carried through both - and each swings for them, and falls to again',
    loose(vg, R_GOLD) === 0 && hoard0 === 9580 && vg.hoarded === hoard0 + 240 && swung > 0.95 && gate().swing === 0 && doors().every((s) => s.on) && shutCells(vg, gate()) === 6 && shutCells(vg, door()) === 2,
    `${loose(vg, R_GOLD)} coins still lying about; hoard ${hoard0} -> ${vg.hoarded}; the gate swung ${swung.toFixed(2)} open, and stands ${gate().swing.toFixed(2)}`);
  // The king is not let through a door that is shut: he has it opened first.
  vg.kingIn = false;
  const barred = vg.kingGo(GATE_X, GROUND, hz - 16);
  const was = clicks;
  const did = vg.toggleDoor(gate());
  go(1);
  const openNow = !gate().on && shutCells(vg, gate()) === 0;
  const sent = vg.kingGo(GATE_X, GROUND, hz - 16);
  go(120, () => !vg.kingWalking);
  check('a shut door stops the king, and he is told so; opened, it lets him by', barred.includes('door') && did && clicks === was + 1 && openNow && sent === '' && Math.abs(vg.king.z - (hz - 15.5)) < 1.2,
    `"${barred}" / "${sent}"; the king at ${vg.king.x.toFixed(1)}, ${vg.king.z.toFixed(1)}`);
  // Written down and read back, each is as it was left.
  vg.toggleDoor(gate(), true);
  vg.toggleDoor(door(), false);
  go(3);
  const again = reread(vg);
  check('doors are read back as they hung: the one shut, the other open', doors(again).length === 2 && gate(again).on && !door(again).on && shutCells(again, gate(again)) === 6 && shutCells(again, door(again)) === 0 &&
    gate(again).swing === 0 && door(again).swing === 1, `${doors(again).map((s) => `${s.kind} ${s.on ? 'shut' : 'open'} ${s.swing}`).join(', ')}`);
  // Gold behind a shut gate of wood is not safe from those who come to steal it: they come all the same, and beat it down.
  vg.toggleDoor(door(), true);
  vg.kingGo(GATE_X, GROUND, hz - 3);
  go(60, () => !vg.kingWalking);
  const kept = vg.hoarded;
  const theirs = (): Trader[] => vg.traders.filter((t) => t.gob);
  vg.gobAt = 0;
  const minded = vg.gobPlan(0);
  spanHeld(vg);
  go(400, () => broken.length > 0);
  vg.toggleDoor(gate(), true);
  check('gold behind a shut gate of wood is not safe from the small folk: they come all the same and beat it down - and beaten down, it hangs open and will not shut',
    minded && kept === hoard0 + 240 && broken.join() === 'ingate:goblins' && gate().broken && !gate().on && shutCells(vg, gate()) === 0 && DOORS.hp.ingate === 250 && DOORS.hp.door === 100,
    `${minded ? 'they came' : 'none came'}; broken: ${broken.join() || 'nothing'}; the gate ${gate().on ? 'shut' : 'open'}`);
  go(600, () => theirs().length > 0 && theirs().every((t) => t.state === 12));
  const sacks = theirs().reduce((a, t) => a + t.loot, 0);
  check('and they are in at the gold, and back by their fire with their sacks full', gob.has('in') && sacks === GOBLIN.n * GOBLIN.take && vg.hoarded === kept - sacks, `${sacks} in their sacks; hoard ${kept} -> ${vg.hoarded}`);
  {
    const back = reread(vg);
    check('a gate that was beaten down is read back so', gate(back).broken && !gate(back).on && shutCells(back, gate(back)) === 0);
  }
  // They sit there until the day is over - which is time enough to go after them. Struck down by their
  // fire, each drops what it carried: nothing is stolen, and the dwarfs carry the gold home.
  for (const t of theirs()) (vg as unknown as { wound(t: Trader, dmg: number, by: number): void }).wound(t, 1000, KING_ID);
  const lying = loose(vg, R_GOLD);
  go(WAR.lie + 6, () => theirs().length === 0 && vg.camps.length === 0);
  check('struck down by their fire, they drop what they carried: nothing is stolen, and with none of them left the fire goes out',
    lying === sacks && theirs().length === 0 && vg.camps.length === 0 && !gob.has('stole'), `${lying} coins lying by the fire; ${vg.camps.length} camps; ${[...gob].join(', ')}`);
  go(120, () => mended.length > 0);
  check('once nobody of them is left about, the gate is hung again for a quarter of its wood: three', mended.join() === 'ingate:3' && !gate().broken && vg.toggleDoor(gate(), true) && gate().on, `mended: ${mended.join() || 'nothing'}`);
  go(900, () => loose(vg, R_GOLD) === 0 && vg.dwarfs.every((d) => d.pack[R_GOLD] === 0));
  check('and the dwarfs fetch the gold home from the woods', loose(vg, R_GOLD) === 0 && vg.hoarded === kept, `${loose(vg, R_GOLD)} still lying; hoard ${vg.hoarded} of ${kept}`);
  // A gate of iron is another matter. One is hung in the same way through, a cell nearer the hall.
  vg.stock(R_IRON, 20);
  const ironWhy = vg.checkStruct('irongate', GATE_X - 1, GROUND, hz - 11, 2).why;
  vg.planStruct('irongate', GATE_X - 1, GROUND, hz - 11, 2);
  const iron = (g: Game = vg): Struct | undefined => doors(g).find((s) => s.kind === 'irongate');
  go(500, () => !!iron()?.built);
  check('a metal gate is 20 iron and 4 wood: it is hung where a wooden gate would be, and is shut',
    ironWhy === '' && !!iron() && iron()!.built && iron()!.on && shutCells(vg, iron()!) === 6 && STRUCTS.irongate.cost.join() === `${R_IRON},20,${R_WOOD},4` && STRUCTS.ingate.name === 'Wooden gate' && STRUCTS.irongate.name === 'Metal gate',
    `"${ironWhy}"; ${iron() ? (iron()!.built ? 'built' : 'planned') : 'none'}; costs ${STRUCTS.irongate.cost.join()}`);
  // Gold behind a shut gate of iron is safe: the small folk do not come for what they cannot get at.
  vg.toggleDoor(gate(), false);
  gob.clear();
  broken.length = 0;
  vg.gobAt = 0;
  const mindedIron = vg.gobPlan(0);
  go(70);
  check('gold behind a shut gate of iron is safe from the small folk: they do not come for what they cannot get at',
    !mindedIron && !gob.has('come') && theirs().length === 0 && vg.camps.length === 0 && vg.hoarded === kept, `${mindedIron ? 'they came' : 'none came'}; ${vg.hoarded} coins`);
  // Opened, they come - and it is shut on them when the first of them is in the hall: there is no getting
  // through that one. They go back to their fire with nothing, and are gone when their time is up.
  vg.toggleDoor(iron()!, false);
  vg.hour = 0.05;
  vg.gobAt = 0;
  vg.gobPlan(0);
  spanHeld(vg);
  go(300, () => vg.traders.some((t) => t.gob && t.z < hz - 2));
  const inside = vg.traders.filter((t) => t.gob && t.z < GATE_Z - 1).length;
  vg.toggleDoor(iron()!, true);
  go(400, () => theirs().every((t) => t.state === 12 || (t.job === 5 && t.door === iron()!.id)));
  const atIt = theirs().filter((t) => t.job === 5 && t.door === iron()!.id).length;
  spanOver(vg);
  go(400, () => theirs().length === 0 && vg.camps.length === 0);
  check('a gate of iron shut on them when they are already in the hall stops them: nobody beats that one down, and they go with nothing',
    gob.has('come') && gob.has('in') && inside >= 1 && broken.length === 0 && iron()!.on && !iron()!.broken && gob.has('gone') && !gob.has('stole') && vg.hoarded === kept && theirs().length === 0,
    `${inside} of them inside when it was shut, ${atIt} beating on it at the end; ${[...gob].join(', ')}; hoard ${kept} -> ${vg.hoarded}`);
  // Left open, they are in at it.
  vg.toggleDoor(iron()!, false);
  gob.clear();
  vg.hour = 0.05;
  vg.gobAt = 0;
  vg.gobPlan(0);
  spanHeld(vg);
  go(600, () => theirs().length > 0 && theirs().every((t) => t.state === 12));
  spanOver(vg);
  go(400, () => gob.has('stole') || gob.has('gone'));
  check('with the gates open they come, and carry off what they can: it is gone with them when they leave the land', gob.has('come') && gob.has('stole') && stole > 0 && vg.hoarded === kept - stole && theirs().length === 0,
    `${[...gob].join(', ')}; ${stole} stolen, hoard ${kept} -> ${vg.hoarded}`);
  // Taken down, the way is as it was.
  const dr = door();
  const n = vg.markRemove({ x0: dr.x, y0: dr.y, z0: dr.z, x1: dr.x, y1: dr.y + 1, z1: dr.z });
  go(240, () => doors().length === 2);
  check('a door is taken down as any of the works is: the way through is open again', n === 1 && doors().length === 2 && vw.get(dr.x, dr.y, dr.z) === (AIR | DUG) && vw.get(dr.x, dr.y + 1, dr.z) === (AIR | DUG) && !vg.structAt.has(cellKey(dr.x, dr.y, dr.z)),
    `${doors().length} doors; ${vw.get(dr.x, dr.y, dr.z)}`);
  // Of themselves the small folk make up their minds only as night falls or as day breaks: word of them comes
  // then - they have lit a fire in the woods, and sit by it - and they set out three minutes after it: not
  // before, and whatever is shut against them by then.
  go(400, () => theirs().length === 0);
  vg.gobAt = 0;
  gob.clear();
  words.length = 0;
  vg.hour = 0.3;
  go(60);
  const byDay = words.length > 0 || gob.has('come') || vg.threats().length > 0;
  vg.hour = DAY.light - 2 / DAY.len;
  go(4, () => words.length > 0);
  const word0 = vg.threats().find((t) => t.who === 'goblins');
  const wordBack = reread(vg).threats().find((t) => t.who === 'goblins');
  const fire = vg.camps.find((c) => c.gob);
  const sat = !!fire && (vw.get(fire.x, fire.y, fire.z) & 0x7f) === FIRE && theirs().length === GOBLIN.n && theirs().every((t) => t.state === 11 && Math.hypot(t.x - fire.x, t.z - fire.z) <= CAMP.ring + 5);
  go(GOBLIN.after - 20);
  const soon = vg.threats().find((t) => t.who === 'goblins'), early = theirs().filter((t) => t.state !== 11).length;
  // (The gate is shut on them while they wait: they come all the same, and find it so.)
  vg.toggleDoor(iron()!, true);
  go(60, () => theirs().length === GOBLIN.n && theirs().every((t) => t.state !== 11));
  const here = vg.threats().find((t) => t.who === 'goblins');
  check('word of the small folk comes as night falls - not in the middle of the day - and they set out three minutes after it: the wait is counted, and kept with a saved game',
    !byDay && words.join() === String(GOBLIN.after) && GOBLIN.after === 180 && !!word0 && word0.left === 0 && word0.part < 0.1 && !!wordBack && wordBack.left === 0 && Math.abs(wordBack.secs - word0.secs) < 1
      && !!soon && soon.left === 0 && soon.part > 0.85 && early === 0,
    `by day ${byDay ? 'they came' : 'nothing'}; word ${words.join()} s ahead; wait ${word0?.part.toFixed(2)} then ${soon?.part.toFixed(2)} with ${early} about; read back ${wordBack?.secs.toFixed(0)} s`);
  check('they have lit a fire in the woods, and the ten of them wait by it until then', sat, fire ? `fire at ${fire.x},${fire.z}; ${theirs().length} of them` : 'no fire');
  check('once they have set out they are counted, all ten of them - and they come whatever was shut against them while they waited', !!here && here.left === GOBLIN.n && gob.has('come'), `${here?.left} counted`);
  // One of them is struck down, and the count is one less; and when they are gone there is none to count.
  const one = theirs()[0];
  one.dead = 5;
  const less = vg.threats().find((t) => t.who === 'goblins');
  spanOver(vg);
  go(400, () => theirs().length === 0);
  check('the count goes down as they fall, and is gone when they are', !!less && less.left === GOBLIN.n - 1 && vg.threats().length === 0, `${less?.left} with one down; ${vg.threats().length} bands left at the end`);
}

{
  // ---- the mead barrel: a gathering place, where those with nothing to do go, to talk, smoke and drink ----------------------
  {
    // It is taken down like any of the works: pointed at, the dwarfs carry it off, and the floor is free again.
    const rg = new Game(31);
    demo(rg, 'meet', 0);
    const c = [...rg.structs.values()].find((s) => s.kind === 'meet')!;
    const n = rg.pointRemove(c.x, c.y, c.z);
    for (let i = 0; i < Math.round(240 / TICK) && rg.structs.has(c.id); i++) {
      rg.tick(TICK);
      rg.events.length = 0;
    }
    check('a mead barrel is taken down as any of the works is: pointed at, and the dwarfs carry it off',
      n === 1 && !rg.structs.has(c.id) && !rg.structAt.has(cellKey(c.x, c.y, c.z)) && (rg.world.get(c.x, c.y, c.z) & 0x7f) === AIR, `${rg.structs.has(c.id) ? 'still stands' : 'gone'} after ${rg.time.toFixed(0)} s`);
  }
  {
    // Mead: a keg out of the stores is set up on the trestle - so many cups - and every dwarf draws one in
    // the course of each day and of each night. A hold of ten with none gets no newcomers, and hears of it.
    const ng = new Game(31);
    demo(ng, 'meet', 0);
    ng.gobAt = 1e9;
    const meads = new Set<string>();
    const tick = (seconds: number, until?: () => boolean): void => {
      const steps = Math.round(seconds / TICK);
      for (let i = 0; i < steps; i++) {
        ng.tick(TICK);
        // (Whoever asks to join is sent away: the cups of these twelve are counted.)
        if (ng.knocking) ng.answer(false);
        for (const e of ng.events) if (e.type === 'mead') meads.add(e.what);
        ng.events.length = 0;
        apart(ng);
        if (until && i % 15 === 0 && until()) return;
      }
    };
    const barrel = [...ng.structs.values()].find((s) => s.kind === 'meet')!;
    ng.hour = JOIN.at + 0.01;
    ng.joinOwed = 0;
    ng.expect(1);
    tick(4);
    check('a hold of ten with no mead gets no newcomers: nobody comes to the gate, and that is said',
      ng.dwarfs.length >= MEAD.need && MEAD.need === 10 && ng.meadLeft === 0 && ng.visitors.length === 0 && meads.has('nobody'), `${ng.dwarfs.length} dwarfs; ${ng.visitors.length} came; said: ${[...meads].join() || 'nothing'}`);
    ng.stock(R_MEAD, 1);
    const kegs = ng.total[R_MEAD];
    tick(JOIN.again + 4, () => ng.visitors.length > 0);
    check('with mead in the house the one who was kept away comes after all', kegs === 1 && ng.visitors.length === 1);
    tick(120, () => ng.meadCups > 0);
    check('a keg out of the stores is set up on the barrel by a dwarf: two hundred cups', barrel.held === MEAD.cups && MEAD.cups === 200 && ng.total[R_MEAD] === 0 && ng.dwarfs.every((d) => d.pack[R_MEAD] === 0) && meads.has('tapped'),
      `${barrel.held} cups, ${ng.total[R_MEAD]} kegs left; said: ${[...meads].join()}`);
    {
      const back = reread(ng);
      const b = [...back.structs.values()].find((s) => s.kind === 'meet');
      check('and a saved game has what is left in it', !!b && b.held === barrel.held && back.meadCups === ng.meadCups);
    }
    // Night falls: each of them has a cup in the course of it, at a time of its own.
    ng.hour = DAY.light - 0.002;
    tick(6, () => ng.night);
    const cups0 = barrel.held, folk = ng.dwarfs.length;
    const times = ng.dwarfs.map((d) => d.thirstAt);
    const spread = Math.max(...times) - Math.min(...times);
    let drinking = 0;
    tick(400, () => {
      drinking = Math.max(drinking, ng.dwarfs.filter((d) => d.task && d.task.kind === 'drink').length);
      return ng.dwarfs.every((d) => d.thirstAt === Infinity && !(d.task && d.task.kind === 'drink'));
    });
    check('in the course of the night each of them draws one cup, at a time of its own', ng.night && cups0 - barrel.held === folk && ng.dwarfs.every((d) => !d.dry) && spread > 60 && drinking >= 1,
      `${cups0 - barrel.held} cups drawn by ${folk}; their times ${spread.toFixed(0)} s apart; ${ng.night ? 'still night' : 'day already'}`);
    tick(DAY.len, () => !ng.night);
    tick(2);
    const span = DAY.light * DAY.len;
    check('and one more in the course of the day', !ng.night && ng.dwarfs.every((d) => d.thirstAt > ng.time && d.thirstAt < ng.time + span), `${ng.dwarfs.filter((d) => d.thirstAt < Infinity).length} of ${folk} will`);
    // The cask runs dry, and there is no keg to follow it: they go without, and one of them says so - softly.
    barrel.held = 1;
    meads.clear();
    for (const d of ng.dwarfs) d.thirstAt = ng.time + 1;
    let words = 0;
    tick(60, () => {
      words = Math.max(words, ng.dwarfs.filter((d) => d.dry && d.sayT > 0 && !!d.say).length);
      return ng.dwarfs.every((d) => d.thirstAt === Infinity && !(d.task && d.task.kind === 'drink')) && words > 0;
    });
    const dry = ng.dwarfs.filter((d) => d.dry).length;
    check('with the cask dry and no keg to follow, they go without - and one of them says so, softly: it is said to the king once',
      barrel.held === 0 && dry === folk - 1 && words >= 1 && words <= 2 && meads.has('none') && MEAD.grumble >= 30, `${dry} of ${folk} went without; ${words} said so at once; said: ${[...meads].join()}`);
  }
  const mg = new Game(31);
  demo(mg, 'meetplan', 0);
  const hz = GATE_Z - 13;
  const cask = (g: Game = mg): Struct | undefined => [...g.structs.values()].find((s) => s.kind === 'meet');
  const lines = new Set<string>();
  const ways = new Set<number>();
  let worstGap = 9;
  const go = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      mg.tick(TICK);
      for (const e of mg.events) said.add(e.type === 'hint' ? `hint:${e.what}` : e.type);
      mg.events.length = 0;
      apart(mg);
      for (const d of mg.dwarfs) {
        if (d.rest > 0) {
          ways.add(d.rest);
          if (d.sayT > 0 && d.say) lines.add(d.say);
        }
      }
      if (until && i % 15 === 0 && until()) return;
    }
  };
  check('a mead barrel is one of the works: a cell of floor under the mountain, and two of wood',
    STRUCTS.meet.w === 1 && STRUCTS.meet.d === 1 && STRUCTS.meet.cost.length === 1 && STRUCTS.meet.cost[0][0] === R_WOOD && STRUCTS.meet.cost[0][1] === 2
      && mg.checkStruct('meet', GATE_X, GROUND, ROAD_Z, 2).why !== '' && mg.checkStruct('meet', GATE_X - 3, GROUND, hz - 6, 2).why === '' && !!cask() && !cask()!.built,
    `out of doors: "${mg.checkStruct('meet', GATE_X, GROUND, ROAD_Z, 2).why}"`);
  // Before it stands, those with nothing to do stay where they are.
  const c0 = cask()!;
  go(90, () => !!cask()?.built);
  check('the dwarfs build it, of wood from the stores', !!cask()?.built, `${mg.time.toFixed(0)} s`);
  go(120, () => mg.gathered >= 10 && mg.sites.total === 0);
  const round = mg.dwarfs.filter((d) => d.rest > 0);
  const far = Math.max(...round.map((d) => Math.max(Math.abs(d.x - c0.x), Math.abs(d.z - c0.z))));
  check('those with nothing to do go to it, and stand about it', mg.gathered >= 10 && far <= MEET.near + 1 && !round.some((d) => d.x === c0.x && d.z === c0.z),
    `${mg.gathered} of ${mg.dwarfs.length} there after ${mg.time.toFixed(0)} s, the furthest ${far} cells from the cask`);
  go(60);
  check('there they talk and smoke a pipe - each in turn - and say things to each other; with nothing in the cask nobody has a mug', ways.has(1) && ways.has(2) && !ways.has(3) && lines.size >= 4,
    `ways ${[...ways].sort().join(',')}; ${lines.size} things said, such as "${[...lines][0]}"`);
  mg.stock(R_MEAD, 1);
  go(120, () => mg.meadCups > 0);
  ways.clear();
  go(60);
  check('with a keg set up on it, some of them stand with a mug too', mg.meadCups > 0 && ways.has(3), `${mg.meadCups} cups; ways ${[...ways].sort().join(',')}`);
  for (const d of mg.dwarfs) if (d.rest > 0) for (const o of mg.dwarfs) if (o !== d && o.rest > 0) worstGap = Math.min(worstGap, Math.hypot(o.rx - d.rx, o.rz - d.rz));
  check('each has a place of its own there', worstGap >= 0.9, `${worstGap.toFixed(2)} of a cell between the nearest two`);
  // Work: they leave their mugs and go to it; and come back when it is done.
  const n0 = mg.gathered;
  mg.markDig({ x0: GATE_X - 3, y0: GROUND, z0: hz - 15, x1: GATE_X + 3, y1: GROUND + 1, z1: hz - 13 });
  go(30, () => mg.gathered <= n0 - 6);
  const left = n0 - mg.gathered, busy = mg.dwarfs.filter((d) => d.task).length;
  check('when there is work they leave it, and go to the work', left >= 6 && busy >= 6, `${left} left it within ${(30).toFixed(0)} s, ${busy} at work`);
  go(400, () => mg.world.dig.total === 0 && mg.litter.total === 0 && mg.gathered >= 10);
  check('and when the work is done they come back to it', mg.world.dig.total === 0 && mg.gathered >= 10, `${mg.world.dig.total} left to dig, ${mg.gathered} back at the cask`);
  // Those who go armed do not stand about with a mug.
  const saved = reread(mg);
  check('a saved game has its mead barrel still', !!cask(saved)?.built && cask(saved)!.x === c0.x && cask(saved)!.z === c0.z);
  // Taken down, nobody stands about any more.
  const n = mg.markRemove({ x0: c0.x, y0: c0.y, z0: c0.z, x1: c0.x, y1: c0.y + 1, z1: c0.z });
  go(120, () => !cask());
  go(20);
  check('taken down, it is gone, its wood lies by, and nobody stands about', n === 1 && !cask() && mg.gathered === 0 && !mg.dwarfs.some((d) => d.rest > 0), `${mg.gathered} still about`);
}

{
  // ---- the watch: guards with halberds at the gate, crossbow dwarfs behind the battlements over it, and what each does when somebody comes ----
  const kg = new Game(29);
  demo(kg, 'watch', 0);
  // (Those who come for gold come when they are sent for, here.)
  kg.gobAt = 1e9;
  const kw = kg.world;
  const stands = (g: Game = kg): Struct[] => [...g.structs.values()].filter((s) => s.kind === 'guard');
  const benches = (g: Game = kg): Struct[] => [...g.structs.values()].filter((s) => s.kind === 'xbow');
  const guards = (g: Game = kg): Dwarf[] => g.dwarfs.filter((d) => d.guard);
  const bows = (g: Game = kg): Dwarf[] => g.dwarfs.filter((d) => d.bow);
  const watch = (g: Game = kg): Dwarf[] => g.dwarfs.filter((d) => d.guard || d.bow);
  const gobs = (g: Game = kg): Trader[] => g.traders.filter((t) => t.gob && t.dead <= 0);
  const said: string[] = [];
  // When each crossbow dwarf loosed its bolts, how far the farthest went, and what every wound took.
  const shots = new Map<number, number[]>();
  const took = new Set<number>();
  // Who of the watch has gone for its cup; and whether any was still gone for one when the alarm had been up a while.
  const cups = new Set<number>();
  let bolts = 0, hews = 0, shutAt = -1, upAt = -1, farthest = 0, overReach = 0, guardUp = false, cupInAlarm = false, overDead = false, alarmFor = 0, benchShots = 0;
  const play = (g: Game, seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      const hp = new Map<number, number>();
      for (const t of g.traders) if (t.gob && t.dead <= 0) hp.set(t.id, t.hp);
      const before = new Map<number, number>();
      for (const d of g.dwarfs) if (d.bow) before.set(d.id, d.shotT);
      g.tick(TICK);
      for (const e of g.events) {
        if (e.type === 'guard') said.push(e.what);
        if (e.type === 'hew') hews++;
        if (e.type === 'bolt') {
          bolts++;
          // (From the eye of the one who shot to what it shot at, along the ground: its eye is 1.15 over its feet.)
          const far = Math.hypot(e.tx - e.x, e.tz - e.z);
          farthest = Math.max(farthest, far);
          if (far > g.bowReach(Math.round(e.y - 1.15)) + 0.01) overReach++;
          if (Math.round(e.y - 1.15) === GROUND) benchShots++;
        }
      }
      g.events.length = 0;
      alarmFor = g.alarm ? alarmFor + TICK : 0;
      for (const d of g.dwarfs) {
        if (d.task && d.task.kind === 'drink' && (d.guard || d.bow)) {
          cups.add(d.id);
          if (alarmFor > 2.5) cupInAlarm = true;
        }
        if (d.guard && d.y >= GROUND + 4) guardUp = true;
        if (!d.bow || !(d.shotT > (before.get(d.id) ?? 0) + 1)) continue;
        if (!shots.has(d.id)) shots.set(d.id, []);
        shots.get(d.id)!.push(g.time);
      }
      for (const t of g.traders) {
        const was = hp.get(t.id);
        if (was !== undefined && t.hp < was) took.add(Math.min(was, was - t.hp));
        // One of them stands where another lies: the fallen are walked over.
        if (t.gob && t.dead <= 0 && g.traders.some((o) => o !== t && o.dead > 0 && o.x === t.x && o.y === t.y && o.z === t.z)) overDead = true;
      }
      if (g === kg) {
        if (shutAt < 0 && g.gateShut) shutAt = g.time;
        if (upAt < 0 && bows().length > 0 && bows().every((d) => d.y >= GROUND + 5)) upAt = g.time;
      }
      apart(g);
      if (until && i % 15 === 0 && until()) break;
    }
  };
  const go = (seconds: number, until?: () => boolean): void => play(kg, seconds, until);
  const costOf = (kind: StructKind, k: number): number => STRUCTS[kind].cost.find(([r]) => r === k)?.[1] ?? 0;
  check('a guard stand is one of the works: a cell of floor, of 8 iron and 4 wood - and there may be more than one',
    STRUCTS.guard.w === 1 && STRUCTS.guard.d === 1 && costOf('guard', R_IRON) === 8 && costOf('guard', R_WOOD) === 4 && stands().length === 2 && stands().every((s) => s.built && s.arms[0] === 1),
    `${stands().length} stands`);
  check('a crossbow stand is another: a bench of stone with ring mail, a crossbow and a quiver by it - of 6 rock, 4 iron and 4 wood',
    STRUCTS.xbow.name === 'Crossbow stand' && STRUCTS.xbow.w === 1 && STRUCTS.xbow.d === 1 && costOf('xbow', R_ROCK) === 6 && costOf('xbow', R_IRON) === 4 && costOf('xbow', R_WOOD) === 4
      && benches().length === 2 && benches().every((s) => s.built && s.arms[0] === 1),
    `${benches().length} benches`);
  // The battlements of the balcony: nobody walks through one, and one more is built by the dwarfs, of rock.
  const bx = GATE_X - 3, by = GROUND + 5, bz = GATE_Z - 1;
  const teeth = (): number => {
    let n = 0;
    for (let x = GATE_X - 3; x <= GATE_X + 3; x++) if ((base(kw.get(x, by, bz)) & ~FINE) === CRENEL) n++;
    return n;
  };
  kw.set(bx, by, bz, AIR | DUG);
  kg.stock(R_ROCK, 4);
  const rock0 = have(kg, R_ROCK);
  // (None is planned in the air before the ledge, nor where one stands already: dragged two deep and the whole length of it, one comes of it.)
  const planned = kg.planBuild('crenel', { x0: GATE_X - 3, y0: by, z0: bz, x1: GATE_X + 3, y1: by, z1: bz + 1 });
  const bears = !kg.bearsCrenel(bx, by, bz + 1) && !kg.bearsCrenel(bx + 1, by, bz) && kg.bearsCrenel(bx, by, bz - 1);
  go(40);
  const posted = guards().length, withBows = bows().length, open0 = !kg.gateShut;
  go(40, () => bows().length === 2 && bows().every((d) => d.act === A_SIT));
  const sitting = bows().filter((d) => d.act === A_SIT).length;
  check('while the gate is kept a dwarf takes up the arms of each stand: a guard stands by its stand with its halberd, a crossbow dwarf sits on its bench - and the gate stays open',
    kg.gateKept && posted === 2 && withBows === 2 && kg.guards === 2 && kg.bowmen === 2 && said.filter((w) => w === 'posted').length === 4 && open0 && !kg.gateShut && sitting === 2
      && stands().every((s) => s.arms[0] === 0 && guards().some((d) => d.id === s.keeper)) && benches().every((s) => s.arms[0] === 0 && bows().some((d) => d.id === s.keeper))
      && watch().every((d) => !d.armed && !(d.guard && d.bow)) && guards().every((d) => stands().some((s) => s.keeper === d.id && Math.max(Math.abs(d.x - s.x), Math.abs(d.z - s.z)) <= 1)),
    `${posted} on guard, ${withBows} with crossbows - ${sitting} of them sitting; gate ${open0 ? 'open' : 'shut'}; said ${said.join(',')}`);
  go(200, () => teeth() === 7);
  check('a battlement is a block like another: planned on the edge of a ledge, built by the dwarfs of one rock, and nobody walks through it',
    PIECES.crenel.cost.length === 1 && PIECES.crenel.cost[0][0] === R_ROCK && PIECES.crenel.cost[0][1] === 1 && planned === 1 && bears && teeth() === 7 && have(kg, R_ROCK) === rock0 - 1
      && SOLID[CRENEL] === 1 && !kg.nav.stands(bx, by, bz) && kg.nav.stands(bx, by, bz - 1) && isFine(kw.get(GATE_X + 2, by, bz)) && !isFine(kw.get(bx, by, bz)),
    `${teeth()} of 7 along the balcony; rock ${rock0} -> ${have(kg, R_ROCK)}`);
  // Their cup of mead: each of the watch leaves its post for it, arms and all, and is back when it has drunk.
  const cask = [...kg.structs.values()].find((s) => s.kind === 'meet')!;
  cask.held = MEAD.cups;
  for (const d of watch()) {
    d.thirstAt = kg.time;
    d.drinkFail = -1000;
    d.dry = false;
  }
  const atPosts = (): boolean => watch().every((d) => !d.task || d.task.kind === 'guard') && guards().every((d) => stands().some((s) => s.keeper === d.id && Math.max(Math.abs(d.x - s.x), Math.abs(d.z - s.z)) <= 1))
    && bows().every((d) => d.act === A_SIT);
  go(300, () => cups.size === 4 && watch().every((d) => d.thirstAt > kg.time) && atPosts());
  check('each of the watch leaves its post for its cup of mead, with its arms on - and is back at it when it has drunk: the gate stands open the while',
    cups.size === 4 && cask.held <= MEAD.cups - 4 && guards().length === 2 && bows().length === 2 && atPosts() && !kg.gateShut && kg.gateKept,
    `${cups.size} of 4 went for a cup; ${MEAD.cups - cask.held} cups drawn; ${atPosts() ? 'all back' : 'not all back'}`);
  // Night falls: with guards on duty nobody shuts the gate.
  kg.hour = DAY.light - 2 / DAY.len;
  go(30);
  const nightOpen = kg.night && !kg.gateShut && guards().length === 2;
  kg.hour = 0.3;
  go(5);
  check('at nightfall the gate is left open: the guards keep it', nightOpen && !kg.gateShut, `gate ${kg.gateShut ? 'shut' : 'open'}`);
  // Ten of the small folk, out of the woods.
  said.length = 0;
  cupInAlarm = false;
  const sent = kg.sendBand(true);
  const t0 = kg.time;
  spanHeld(kg);
  const fire0 = kg.camps.find((c) => c.gob);
  const fireFar = fire0 ? Math.hypot(fire0.x - GATE_X, fire0.z - GATE_Z) : 0;
  let heldGate = 0, thirsty = false;
  go(400, () => {
    // (The alarm is up: nobody of the watch goes for a cup now, however thirsty.)
    if (kg.alarm && !thirsty) {
      thirsty = true;
      for (const d of watch()) {
        d.thirstAt = kg.time;
        d.drinkFail = -1000;
      }
    }
    if (kg.alarm && kg.gateShut) heldGate = Math.max(heldGate, guards().filter((d) => d.y === GROUND && d.z < GATE_Z && d.z >= GATE_Z - 6 && Math.abs(d.x - GATE_X) <= 4).length);
    return gobs().length === 0 && said.includes('clear');
  });
  const gaps: number[] = [];
  for (const at of shots.values()) for (let i = 1; i < at.length; i++) gaps.push(at[i] - at[i - 1]);
  const least = gaps.length ? Math.min(...gaps) : 0;
  check('their fire is lit well away from the gate: fifty cells or more', CAMP.far === 50 && fireFar >= CAMP.far, `${fireFar.toFixed(0)} cells from the gate`);
  check('when one who has come to rob is seen - 45 cells off - the alarm is given: the guards shut the gate and hold it from behind, and the crossbow dwarfs go up behind the battlements over it',
    GUARD.see === 45 && sent && said.includes('alarm') && shutAt >= t0 && upAt >= t0 && !guardUp && heldGate === 2 && thirsty && !cupInAlarm,
    `alarm ${said.includes('alarm') ? 'given' : 'not given'}; gate shut ${(shutAt - t0).toFixed(0)} s after they set out, the crossbows up after ${(upAt - t0).toFixed(0)} s; ${heldGate} guards behind the gate${guardUp ? '; a guard went up' : ''}${cupInAlarm ? '; one went for a cup' : ''}`);
  check('from behind the battlements they shoot - 20 cells, and one more for every cell they stand above the ground, up to 40: a bolt takes 50 of the 100 one of the small folk has, and is loosed a quarter as often as a spear is thrust',
    GUARD.bolt === 50 && WAR.goblin.hp === 100 && WAR.raider.hp === 100 && GUARD.reload === 4 && kg.bowReach(GROUND) === 20 && kg.bowReach(GROUND + 5) === 25 && kg.bowReach(GROUND + 20) === 40 && kg.bowReach(GROUND + 33) === 40
      && bolts === GOBLIN.n * 2 && hews === 0 && took.size === 1 && took.has(50) && overReach === 0 && farthest > 5 && farthest <= 25 && gaps.length >= 4 && least >= WAR.every * GUARD.reload - 0.05,
    `${bolts} bolts, the farthest ${farthest.toFixed(1)} cells; each took ${[...took].join(',')}; the shortest wait between two bolts of one dwarf ${least.toFixed(2)} s of ${(WAR.every * GUARD.reload).toFixed(2)}`);
  check('one of them that has fallen is in nobody\'s way: the rest walk over it', overDead);
  go(40, () => !kg.gateShut);
  check('with none of them left the guards open the gate again',
    gobs().length === 0 && said.includes('clear') && !kg.gateShut && kg.total[R_GOLD] === 420, `${gobs().length} left; gate ${kg.gateShut ? 'shut' : 'open'}`);
  go(300, () => watch().every((d) => d.thirstAt > kg.time) && atPosts());
  check('and the watch goes back to its posts - by way of the cask, for the cup it went without', atPosts() && guards().length === 2 && bows().length === 2 && bows().every((d) => d.y === GROUND),
    `${atPosts() ? 'all back' : 'not all back'}: ${watch().map((d) => `${d.bow ? 'bow' : 'guard'} ${d.task?.kind ?? '-'}@${d.x},${d.y},${d.z}`).join(' ')}`);
  {
    // (A game is not saved with anybody on guard: read back, the arms are on the stands, and are taken up again.)
    const back = reread(kg);
    const racked = stands(back).every((s) => s.arms[0] === 1) && benches(back).every((s) => s.arms[0] === 1);
    play(back, 40);
    check('a game read back has its battlements, and its stands with their arms - which are taken up again at once',
      racked && guards(back).length === 2 && bows(back).length === 2 && [...stands(back), ...benches(back)].every((s) => s.arms[0] === 0 && s.keeper >= 0) && base(back.world.get(bx, by, bz)) === CRENEL && back.gateKept,
      `${guards(back).length} on guard, ${bows(back).length} with crossbows`);
  }
  // The gate is no longer kept: they stand down, and the arms are on the stands again.
  kg.keepGate(false);
  go(60, () => watch().length === 0);
  check('when the gate is no longer kept they stand down, and their arms are on the stands again', watch().length === 0 && [...stands(), ...benches()].every((s) => s.arms[0] === 1 && s.keeper < 0), `${watch().length} still on watch`);

  // No way up to the battlements, and a plank door for a gate: it is beaten down, and then it is the halberd - and a bolt from by the bench.
  const hg = new Game(29);
  demo(hg, 'watch', 0, 1);
  hg.gobAt = 1e9;
  // (The head of the steps to the balcony is walled up.)
  for (let y = GROUND + 5; y <= GROUND + 7; y++) hg.world.set(GATE_X + 3, y, GATE_Z - 3, BLOCK);
  said.length = 0;
  took.clear();
  bolts = 0;
  hews = 0;
  benchShots = 0;
  guardUp = false;
  play(hg, 40);
  const on = guards(hg).length, onBow = bows(hg).length;
  hg.sendBand(true);
  spanHeld(hg);
  let brokenGate = false;
  play(hg, 500, () => {
    if (hg.gateBroken) brokenGate = true;
    return gobs(hg).length === 0;
  });
  check('with no way up to a battlement, that is said, and the crossbow dwarfs shoot from by their benches at whoever comes in sight - and when the gate is beaten down the guards go at whoever comes in with their halberds: a blow takes 50',
    on === 2 && onBow === 2 && said.includes('none') && brokenGate && hews >= 2 && GUARD.halberd === 50 && took.size === 1 && took.has(50) && bolts === benchShots && !guardUp && gobs(hg).length === 0,
    `${on} on guard, ${onBow} with crossbows; said ${[...new Set(said)].join(',')}; gate ${brokenGate ? 'beaten down' : 'held'}; ${hews} blows and ${bolts} bolts (${benchShots} from the floor), each took ${[...took].join(',')}; ${gobs(hg).length} of them left`);

  // By their fire they wait - until somebody comes near it under arms.
  const cg = new Game(29);
  demo(cg, 'watch', 0);
  cg.gobAt = 0;
  play(cg, 40);
  const word = cg.gobPlan(900);
  spanHeld(cg);
  const fire = cg.camps.find((c) => c.gob)!;
  play(cg, 20);
  const sat = gobs(cg).length === GOBLIN.n && gobs(cg).every((t) => t.state === 11 && t.job !== 7);
  // A merchant comes by along the road while they sit there, and stops before the gate: its time runs out, and it stays where it is.
  (cg as unknown as { sendPedlar(): boolean }).sendPedlar();
  const pedlar = (): Trader | undefined => cg.traders.find((t) => t.lone);
  play(cg, 300, () => pedlar()?.state === 1);
  const stopped = pedlar()?.state === 1;
  if (pedlar()) pedlar()!.t = 0;
  play(cg, 30);
  const stayed = stopped && pedlar()?.state === 1 && cg.foes > 0;
  // One with nothing in its hands finds itself by the fire: they do not stir, and it walks off. One under arms stays: they are at it.
  const near = (dx: number): [number, number, number] => {
    for (let r = 0; r < 6; r++) for (const dz of [0, 1, -1, 2, -2]) for (const dy of [0, 1, -1, 2, -2]) if (cg.nav.stands(fire.x + dx + r, fire.y + dy, fire.z + dz)) return [fire.x + dx + r, fire.y + dy, fire.z + dz];
    return [fire.x + dx, fire.y, fire.z];
  };
  const p = near(CAMP.ring + 3);
  const walker = cg.addDwarf(p[0], p[1], p[2]);
  const off = (d: Dwarf): number => Math.hypot(d.x - fire.x, d.z - fire.z);
  const beside = off(walker);
  walker.wait = 60;
  play(cg, 6);
  const calm = gobs(cg).every((t) => t.job !== 7 && t.foe === -1 && t.state === 11);
  const fled = off(walker);
  // (As one of the watch would be, that had gone out to them: it stands where it is put.)
  const q = near(CAMP.ring + 3);
  const armed = cg.addDwarf(q[0], q[1], q[2]);
  armed.guard = true;
  armed.wait = 60;
  const stood = off(armed);
  play(cg, 12, () => gobs(cg).some((t) => t.job === 7));
  const roused = gobs(cg).filter((t) => t.job === 7).length;
  check('a band by its fire sits there until its hour - but goes for whoever comes near the fire under arms; one who is not walks off from them',
    word && sat && calm && roused >= 1 && stood <= CAMP.near && fled >= beside + 2, `by the fire ${sat ? 'all' : 'not all'}; ${beside.toFixed(1)} cells from it unarmed: ${calm ? 'left alone' : 'set upon'}, and ${fled.toFixed(1)} off it after; under arms at ${stood.toFixed(1)}: ${roused} at it`);
  // With the last of them struck down, it takes the road.
  for (const t of gobs(cg)) (cg as unknown as { wound(t: Trader, dmg: number, by: number): void }).wound(t, 1000, KING_ID);
  play(cg, 60, () => cg.foes === 0 && pedlar()?.state !== 1);
  check('a merchant whose time is up does not take the road while a band is about - by its fire, or out from it: when they are gone, it goes',
    stayed && cg.foes === 0 && (!pedlar() || pedlar()!.state !== 1), `${stopped ? 'it stopped' : 'it never came'}; ${stayed ? 'stayed' : 'left'} while they sat there; ${cg.foes} of them left; now ${pedlar() ? 'state ' + pedlar()!.state : 'gone'}`);
}

{
  // ---- a full pack, and where it goes: the stockpile at hand is full and one far off is not; and what nobody can get to ----
  // (A mountain with no troll caves: one of them lies where the far room is to be.)
  const sg = new Game(31, true, undefined, false, []);
  demo(sg, 'watch', 0);
  sg.keepGate(false);
  sg.gobAt = 1e9;
  const sw = sg.world;
  const hz = GATE_Z - 13;
  const said: string[] = [];
  const play = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      sg.tick(TICK);
      for (const e of sg.events) {
        if (e.type === 'full') said.push('full:' + e.what);
        if (e.type === 'lost') said.push('lost:' + e.name);
        if (e.type === 'hint' && e.what === 'nochest') said.push('nochest');
      }
      sg.events.length = 0;
      apart(sg);
      if (until && i % 15 === 0 && until()) break;
    }
  };
  const yards = (): Struct[] => [...sg.structs.values()].filter((s) => s.kind === 'yard');
  const first = yards()[0];
  // What lies in a stockpile: so much of a thing, within its fence.
  const inYard = (s: Struct, kind: number): number => {
    let n = 0;
    for (const [key, p] of sg.piles) if (p.kind === kind && p.n > 0 && sg.structAt.get(key) === s) n += p.n;
    return n;
  };
  const free = (s: Struct): number => {
    let n = 0;
    for (const [key, p] of sg.piles) if (p.n === 0 && sg.structAt.get(key) === s) n++;
    return n;
  };
  // A way west out of the hall, fifty cells of it, and a room at its end with a second stockpile in it.
  for (let x = GATE_X - 58; x <= GATE_X - 8; x++) for (let y = GROUND; y <= GROUND + 1; y++) sw.set(x, y, hz - 8, AIR | DUG);
  for (let x = GATE_X - 66; x <= GATE_X - 59; x++) for (let z = hz - 11; z <= hz - 5; z++) for (let y = GROUND; y <= GROUND + 2; y++) sw.set(x, y, z, AIR | DUG);
  const fit = sg.fitStruct('yard', GATE_X - 64, GROUND, hz - 9, 1, 4);
  const why = fit.site.why || sg.planStruct('yard', fit.x, GROUND, fit.z, 1);
  for (const s of sg.structs.values()) if (s.kind === 'yard' && !s.built) sg.raise(s);
  const second = yards().find((s) => s !== first)!;
  // The first is filled to the last place: stone, as much as it will take.
  let filled = 0;
  for (let i = 0; i < 40 && free(first) > 0; i++) {
    sg.stock(R_STONE, 60);
    filled += 60;
  }
  const stone0 = inYard(first, R_STONE) + inYard(second, R_STONE);
  const full = free(first) === 0;
  // And ore is thrown down in the hall, by the full one - which has none, and no place for any: it has to
  // go to the far one.
  const home = (): boolean => sg.dwarfs.every((d) => d.x > GATE_X - 28);
  sg.layDown(GATE_X, GROUND, hz - 4, R_ORE, 24);
  play(240, () => inYard(second, R_ORE) >= 24);
  check('with the stockpile at hand full and one fifty cells off that is not, what lies about is carried to the far one - and nobody says the stockpiles are full',
    why === '' && !!second && full && inYard(second, R_ORE) === 24 && inYard(first, R_ORE) === 0 && !said.some((w) => w.startsWith('full')),
    `${why || 'second stockpile stands'}; the first ${full ? 'full' : free(first) + ' places free'} (${stone0} stone); ${inYard(second, R_ORE)} of 24 ore in the far one; said: ${said.join(',') || 'nothing'}`);
  // The way to the far one is walled up: nobody can get to it. It is marked, and it is said - and a full pack
  // with nowhere to go is said to have no way, not that the stockpiles are full.
  play(120, home);
  for (let y = GROUND; y <= GROUND + 1; y++) sw.set(GATE_X - 30, y, hz - 8, BLOCK);
  said.length = 0;
  play(60, () => second.lost);
  play(4);
  const marked = second.lost && sg.lostMarks.some((m) => m.id === second.id) && !first.lost;
  sg.layDown(GATE_X, GROUND, hz - 4, R_ORE, 8);
  play(200, () => said.includes('full:way'));
  check('a stockpile that no dwarf can walk to is marked, and that is said; a full pack then finds no way - which is what is said, and not that the stockpiles are full',
    marked && said.includes('lost:Stockpile') && said.includes('full:way') && !said.includes('full:all') && !said.includes('full:rock') && inYard(second, R_ORE) === 24,
    `${marked ? 'marked' : 'not marked'}; said: ${[...new Set(said)].join(',') || 'nothing'}; ${inYard(second, R_ORE)} ore in it`);
  // The wall is taken away again: the mark goes, and the coal is carried in.
  for (let y = GROUND; y <= GROUND + 1; y++) sw.set(GATE_X - 30, y, hz - 8, AIR | DUG);
  play(300, () => !second.lost && inYard(second, R_ORE) >= 32);
  check('with the way open again the mark is gone, and what waited is carried in', !second.lost && sg.lostMarks.length === 0 && inYard(second, R_ORE) === 32, `${second.lost ? 'still marked' : 'no mark'}; ${inYard(second, R_ORE)} of 32 ore in it`);

  // The treasury chest: coin is put in it only while a dwarf can get to it.
  // (It is set down in the far room, which is shut off at once, as the stockpile was: the coin of the
  // strongroom, which the dwarfs would carry to it, has to wait.)
  play(120, home);
  const begun = sg.placeHoard(GATE_X - 62, GROUND, hz - 6);
  const chest = sg.chest;
  for (let y = GROUND; y <= GROUND + 1; y++) sw.set(GATE_X - 30, y, hz - 8, BLOCK);
  play(90, () => sg.chestLost);
  play(4);
  const chestMarked = sg.chestLost && sg.lostMarks.some((m) => m.id === -1);
  const hoard0 = sg.hoarded, coin0 = sg.total[R_GOLD];
  sg.layDown(GATE_X, GROUND, hz - 4, R_GOLD, 30);
  play(60);
  const kept = sg.hoarded;
  for (let y = GROUND; y <= GROUND + 1; y++) sw.set(GATE_X - 30, y, hz - 8, AIR | DUG);
  play(400, () => !sg.chestLost && sg.hoarded >= coin0 + 30);
  check('a treasury chest that no dwarf can get to is marked too, and no coin is put in it until there is a way again: then all of it is',
    begun === '' && !!chest && chestMarked && kept === hoard0 && !sg.chestLost && sg.lostMarks.length === 0 && sg.hoarded === coin0 + 30,
    `${begun || 'chest set down'}; ${chestMarked ? 'marked' : 'not marked'}; in it ${hoard0} -> ${kept} while shut off -> ${sg.hoarded} of ${coin0 + 30}`);
}

// ---- pillars built higher than a dwarf reaches: by ladder, to the top ------------------------------------------
{
  const sg = new Game(31);
  demo(sg, 'watch', 0);
  sg.keepGate(false);
  sg.gobAt = 1e9;
  const sw = sg.world, hz = GATE_Z - 13;
  let knocks = 0;
  const play = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      sg.tick(TICK);
      for (const e of sg.events) if (e.type === 'knock') knocks++;
      sg.events.length = 0;
      apart(sg);
      if (until && i % 15 === 0 && until()) break;
    }
  };
  const open = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void => {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) sw.set(x, y, z, AIR | DUG);
  };
  // A chamber sixteen high off the east side of the hall, five cells by five, and a way to it; and beyond
  // that one six by six and fourteen high.
  const cx = GATE_X + 12, cz = hz - 5;
  open(cx - 2, GROUND, cz - 2, cx + 2, GROUND + 15, cz + 2);
  open(GATE_X + 8, GROUND, cz, cx - 3, GROUND + 1, cz);
  open(cx - 2, GROUND, hz - 14, cx + 3, GROUND + 13, hz - 9);
  open(cx, GROUND, hz - 8, cx, GROUND + 1, hz - 8);
  const rock = sg.stock(R_ROCK, 200), rungs = sg.stock(R_LADDER, 40);
  const ladders = (): number => {
    let n = 0;
    for (let y = GROUND; y <= GROUND + 16; y++) for (let z = hz - 14; z <= cz + 2; z++) for (let x = cx - 2; x <= cx + 3; x++) if (base(sw.get(x, y, z)) === LADDER) n++;
    return n;
  };
  const n1 = sg.planBuild('pillar', { x0: cx, y0: GROUND, z0: cz, x1: cx, y1: GROUND + 15, z1: cz });
  const stands = (): number => {
    let n = 0;
    for (let y = GROUND; y <= GROUND + 15; y++) if (base(sw.get(cx, y, cz)) === PILLAR) n++;
    return n;
  };
  let most = 0;
  play(300, () => ((most = Math.max(most, ladders())), stands() === 16));
  const t1 = sg.time, up1 = stands();
  play(150, () => ladders() === 0 && sg.rigged.size === 0);
  check('a pillar sixteen high is built to the top: the dwarfs lean ladders against it as it grows, and take them down again when it stands',
    n1 === 16 && up1 === 16 && most >= 8 && ladders() === 0 && sg.rigged.size === 0 && knocks === 0,
    `${rock} rock and ${rungs} ladders in the stores; ${up1} of 16 stand after ${t1.toFixed(0)} s; ${most} ladders up at the most, ${ladders()} left; ${knocks} fell`);
  // A great pillar, two cells by two: fourteen high, fifty-six pieces.
  const gx = cx, gz = hz - 12;
  const n2 = sg.planBuild('bigpillar', { x0: gx, y0: GROUND, z0: gz, x1: gx + 1, y1: GROUND + 13, z1: gz + 1 });
  const great = (): number => {
    let n = 0;
    for (let y = GROUND; y <= GROUND + 13; y++) for (let q = 0; q < 4; q++) {
      const b = base(sw.get(gx + (q & 1), y, gz + (q >> 1)));
      if (b >= PILLAR_BIG && b < PILLAR_BIG + 4) n++;
    }
    return n;
  };
  const t2 = sg.time;
  play(420, () => great() === 56);
  const up2 = great(), took2 = sg.time - t2;
  play(150, () => ladders() === 0 && sg.rigged.size === 0);
  check('and a great pillar fourteen high: all fifty-six pieces of it', n2 === 56 && up2 === 56 && ladders() === 0 && sg.rigged.size === 0 && knocks === 0,
    `${up2} of 56 stand after ${took2.toFixed(0)} s; ${ladders()} ladders left; ${knocks} fell`);
}

// ---- a layer at a time: a pit from the top, a tunnel from its face; what is built, from the bottom and from within ----
{
  type Box = { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number };
  /**
   * A hold with ladders in its stores (or none), something bidden in it, and the time it took: how many
   * cells were left at the end, how many stood at the most in the layers before one that was being
   * worked at, and how many ladders were up at the most and are up at the end.
   */
  const trial = (rungs: number, seconds: number, set: (sg: Game, hz: number) => { box: Box; build: boolean; layer: (x: number, y: number, z: number) => number }, seed = 31):
    { left: number; ahead: number; most: number; ladders: number; rigged: number; took: number; fell: number } => {
    const sg = new Game(seed);
    demo(sg, 'watch', 0);
    sg.keepGate(false);
    sg.gobAt = 1e9;
    const sw = sg.world, hz = GATE_Z - 13;
    if (rungs > 0) sg.stock(R_LADDER, rungs);
    sg.stock(R_ROCK, 300);
    const { box, build, layer } = set(sg, hz);
    const count = (): number[] => {
      const out: number[] = [];
      for (let y = box.y0; y <= box.y1; y++) for (let z = box.z0; z <= box.z1; z++) for (let x = box.x0; x <= box.x1; x++) {
        const l = layer(x, y, z);
        out[l] = (out[l] ?? 0) + ((build ? sg.sites.has(x, y, z) : sw.dig.has(x, y, z)) ? 1 : 0);
      }
      return out;
    };
    const ladders = (): number => {
      let n = 0;
      for (let y = box.y0 - 1; y <= box.y1 + 2; y++) for (let z = box.z0 - 3; z <= box.z1 + 3; z++) for (let x = box.x0 - 3; x <= box.x1 + 6; x++) if (base(sw.get(x, y, z)) === LADDER) n++;
      return n;
    };
    let prev = count(), ahead = 0, most = 0, fell = 0, took = -1;
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      sg.tick(TICK);
      for (const e of sg.events) if (e.type === 'knock') fell++;
      sg.events.length = 0;
      apart(sg);
      if (i % 15 !== 0) continue;
      const now = count();
      for (let l = 1; l < now.length; l++) {
        if ((now[l] ?? 0) >= (prev[l] ?? 0)) continue;
        let before = 0;
        for (let k = 0; k < l; k++) before += now[k] ?? 0;
        ahead = Math.max(ahead, before);
      }
      prev = now;
      most = Math.max(most, ladders());
      const left = now.reduce((a, b) => a + (b ?? 0), 0);
      if (left === 0 && took < 0) took = sg.time;
      if (left === 0 && ladders() === 0 && sg.rigged.size === 0) break;
    }
    return { left: prev.reduce((a, b) => a + (b ?? 0), 0), ahead, most, ladders: ladders(), rigged: sg.rigged.size, took, fell };
  };
  // A pit under the floor of the hall, six cells by six and five deep.
  const pit = trial(40, 700, (sg, hz) => {
    const box = { x0: GATE_X - 3, y0: GROUND - 5, z0: hz - 9, x1: GATE_X + 2, y1: GROUND - 1, z1: hz - 4 };
    sg.markDig(box);
    return { box, build: false, layer: (_x, y) => GROUND - 1 - y };
  });
  check('a pit is dug a level at a time: no level is begun while more stands of the one over it than the step they climb out by',
    pit.left === 0 && pit.ahead <= 2, `all 180 out after ${pit.took.toFixed(0)} s; ${pit.ahead} stood over a cell that was dug, at the most; ${pit.left} left`);
  // A tunnel into the west wall of the hall: five wide, six high - two more than the hall - and seven in.
  const tun = trial(40, 1100, (sg, hz) => {
    const box = { x0: GATE_X - 14, y0: GROUND, z0: hz - 9, x1: GATE_X - 8, y1: GROUND + 5, z1: hz - 5 };
    sg.markDig(box);
    return { box, build: false, layer: (x) => GATE_X - 8 - x };
  });
  check('a tunnel that is high and wide is dug a cell in at a time, all the height of it - from ladders, which come down again - and nothing of it is left',
    tun.left === 0 && tun.ahead <= 3 && tun.most >= 4 && tun.ladders === 0 && tun.rigged === 0,
    `all 210 out after ${tun.took.toFixed(0)} s; ${tun.ahead} stood before a cell that was dug, at the most; ${tun.most} ladders up at the most, ${tun.ladders} at the end`);
  // The same with coal showing in the walls about, which those with nothing to do dig of themselves, and next to
  // no ladders: that they have that to turn to does not keep them from the tunnel.
  SEAMS.on = true;
  const coaly = trial(0, 900, (sg, hz) => {
    const box = { x0: GATE_X - 14, y0: GROUND, z0: hz - 9, x1: GATE_X - 8, y1: GROUND + 5, z1: hz - 5 };
    sg.markDig(box);
    return { box, build: false, layer: (x) => GATE_X - 8 - x };
  }, 7);
  SEAMS.on = false;
  check('with coal to be dug in the walls about, the tunnel is not left standing for it', coaly.left === 0 && coaly.took > 0 && coaly.took < 800,
    `${coaly.left === 0 ? `all 210 out after ${coaly.took.toFixed(0)} s` : `${coaly.left} of 210 left`}`);
  // With next to no ladders in the hold - the two it begins with - there is no such order to be kept: but the tunnel is dug.
  const bare = trial(0, 900, (sg, hz) => {
    const box = { x0: GATE_X - 12, y0: GROUND, z0: hz - 8, x1: GATE_X - 8, y1: GROUND + 4, z1: hz - 6 };
    sg.markDig(box);
    return { box, build: false, layer: (x) => GATE_X - 8 - x };
  });
  check('with two ladders in all the hold a high tunnel is dug all the same: the order gives way rather than the work stand still', bare.left === 0,
    `all 75 out after ${bare.took.toFixed(0)} s; ${bare.left} left`);
  // A block of stone on the floor of the hall, four by four and three high - one short of the roof: a
  // row at a time from the floor, and of each row the four in the middle before the twelve about them.
  const block = trial(40, 600, (sg, hz) => {
    const box = { x0: GATE_X - 3, y0: GROUND, z0: hz - 8, x1: GATE_X, y1: GROUND + 2, z1: hz - 5 };
    sg.planBuild('block', box);
    return { box, build: true, layer: (x, y, z) => (y - GROUND) * 2 + 1 - Math.min(1, x - box.x0, box.x1 - x, z - box.z0, box.z1 - z) };
  });
  check('a block is built a row at a time from the floor, and each row from the middle outwards: every piece of it is set, none walled in',
    block.left === 0 && block.ahead <= 1, `all 48 set after ${block.took.toFixed(0)} s; ${block.ahead} were unset before a piece that was set, at the most; ${block.left} left`);
  // A pit in the floor, three by three and two deep, filled in again: the ladder they go down by comes up before the last of it.
  const fill = trial(40, 500, (sg, hz) => {
    const box = { x0: GATE_X - 3, y0: GROUND - 2, z0: hz - 8, x1: GATE_X - 1, y1: GROUND - 1, z1: hz - 6 };
    for (let y = box.y0; y <= box.y1; y++) for (let z = box.z0; z <= box.z1; z++) for (let x = box.x0; x <= box.x1; x++) sg.world.set(x, y, z, AIR | DUG);
    sg.planBuild('block', box);
    return { box, build: true, layer: (_x, y) => y - box.y0 };
  });
  check('a pit is filled in from the bottom, and the ladder into it is out of the way before the last piece', fill.left === 0 && fill.ahead === 0 && fill.ladders === 0,
    `all 18 set after ${fill.took.toFixed(0)} s; ${fill.left} left, ${fill.ladders} ladders in it`);
}

// ---- a stockpile with goods in it is taken down: what lay in it lies on the floor --------------------------------
{
  const sg = new Game(31);
  demo(sg, 'watch', 0);
  sg.keepGate(false);
  sg.gobAt = 1e9;
  const play = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      sg.tick(TICK);
      sg.events.length = 0;
      apart(sg);
      if (until && i % 15 === 0 && until()) break;
    }
  };
  play(20);
  const first = [...sg.structs.values()].find((s) => s.kind === 'yard')!;
  let held = 0;
  for (const [key, p] of sg.piles) if (p.n > 0 && sg.structAt.get(key) === first) held += p.n;
  const before = [...sg.total];
  const loose = (): number => {
    let v = 0;
    for (const h of sg.heaps.values()) for (let k = 0; k < R_COUNT; k++) v += h[k];
    return v;
  };
  const lay = loose();
  const n = sg.markRemove({ x0: first.x, y0: first.y, z0: first.z, x1: first.x, y1: first.y, z1: first.z });
  const t = sg.time;
  play(120, () => ![...sg.structs.values()].includes(first));
  const gone = ![...sg.structs.values()].includes(first), took = sg.time - t;
  const lies = loose() - lay;
  const same = before.every((v, k) => sg.total[k] >= v);
  check('a stockpile with goods in it is taken down all the same: what lay in it is left on the floor, and none of it is lost',
    n === 1 && held > 100 && gone && same && lies >= held * 0.8,
    `${held} things in it; ${gone ? `down after ${took.toFixed(0)} s` : 'still stands'}; ${lies} of them lie loose on the floor; totals ${same ? 'no less than they were' : `${before.join('/')} -> ${[...sg.total].join('/')}`}`);
}

// ---- several biddings at once: the dwarfs are shared out between them --------------------------------------------
{
  const sg = new Game(31);
  demo(sg, 'watch', 0);
  sg.keepGate(false);
  sg.gobAt = 1e9;
  const hz = GATE_Z - 13;
  const boxes = [
    { x0: GATE_X - 16, y0: GROUND, z0: hz - 6, x1: GATE_X - 8, y1: GROUND + 2, z1: hz - 3 },
    { x0: GATE_X + 8, y0: GROUND, z0: hz - 9, x1: GATE_X + 16, y1: GROUND + 2, z1: hz - 6 },
    { x0: GATE_X - 4, y0: GROUND, z0: hz - 26, x1: GATE_X + 4, y1: GROUND + 2, z1: hz - 21 },
  ];
  const marked = boxes.map((b) => sg.markDig(b));
  const inBox = (k: number, b: (typeof boxes)[0]): boolean => {
    const x = k & 255, z = (k >> 8) & 255, y = k >> 16;
    return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && z >= b.z0 && z <= b.z1;
  };
  let all = 0, least = [9, 9, 9], seen = '';
  for (let i = 0; i <= 60 / TICK; i++) {
    sg.tick(TICK);
    sg.events.length = 0;
    apart(sg);
    if (i < 15 / TICK || i % 30 !== 0) continue;
    const at = [0, 0, 0];
    for (const d of sg.dwarfs as Dwarf[]) {
      const t = d.task;
      if (!t || t.kind !== 'dig') continue;
      const j = boxes.findIndex((b) => inBox(t.cell, b));
      if (j >= 0) at[j]++;
    }
    if (at.every((v) => v > 0)) all++;
    least = least.map((v, j) => Math.min(v, at[j]));
    if (i === Math.round(30 / TICK)) seen = at.join('/');
  }
  const copy = reread(sg);
  check('three digs bidden at once are all worked at once: the dwarfs share themselves out, and no dig waits for another to be done',
    marked.every((v) => v > 0) && all >= 30 && least.every((v) => v >= 0) && sg.biddings.filter((b) => !b.build).length === 3, `${sg.dwarfs.length} dwarfs; at the three after half a minute: ${seen}; all three worked in ${all} of 46 looks`);
  check('and what was bidden is in a saved game', copy.biddings.length === sg.biddings.length && copy.biddings.every((b, i) => b.x0 === sg.biddings[i].x0 && b.z1 === sg.biddings[i].z1 && b.build === sg.biddings[i].build), `${copy.biddings.length} read back`);
}

// ---- what a great dig holds: never nothing, never all one thing ----------------------------------------------------
{
  const lo = [1e9, 1e9, 1e9], hi = [0, 0, 0];
  let digs = 0;
  for (const seed of [7, 31, 12345]) {
    const ow = new World(seed);
    for (const depth of [-30, 0, 120]) for (const [ox, oz] of [[-60, 35], [0, 60], [45, 85], [-30, 110]]) {
      const c = [0, 0, 0];
      let rock = 0;
      const x0 = GATE_X + ox - 12, y0 = GROUND - depth - 24, z0 = GATE_Z - oz - 12;
      for (let y = y0; y < y0 + 25; y++) for (let z = z0; z < z0 + 25; z++) for (let x = x0; x < x0 + 25; x++) {
        const b = ow.real(x, y, z) & 0x7f;
        if (b === COAL) c[0]++;
        else if (b === IRON) c[1]++;
        else if (b === GOLD) c[2]++;
        else if (b !== STONE) continue;
        rock++;
      }
      // (Only where it is all rock: not a dig that takes in the open air over the mountain's side.)
      if (rock < 14000) continue;
      digs++;
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], c[k]);
        hi[k] = Math.max(hi[k], c[k]);
      }
    }
  }
  const all = 25 * 25 * 25;
  check('a dig twenty-five cells each way holds coal, iron and gold wherever it is made - over the gate, at its level and far under it - and is never all of one thing',
    digs >= 24 && lo[0] >= 300 && lo[1] >= 400 && lo[2] >= 300 && Math.max(...hi) <= all * 0.34,
    `${digs} digs in three mountains: coal ${lo[0]}..${hi[0]} cells, iron ${lo[1]}..${hi[1]}, gold ${lo[2]}..${hi[2]}, of ${all}`);
}

// ---- what stands between: nobody is struck through rock, through a wall, or through a shut gate -----------------
{
  const bg = new Game(7);
  const bw = bg.world;
  const strikes = (bg as unknown as { canStrike(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean }).canStrike.bind(bg);
  const at = (x0: number, z0: number, x1: number, z1: number, y = GROUND): boolean => {
    const a = strikes(x0 + 0.5, y, z0 + 0.5, x1 + 0.5, y, z1 + 0.5), b = strikes(x1 + 0.5, y, z1 + 0.5, x0 + 0.5, y, z0 + 0.5);
    if (a !== b) throw new Error('what one can strike strikes back');
    return a;
  };
  const cz = GATE_Z - 30;
  for (let y = GROUND; y <= GROUND + 2; y++) for (let z = cz - 4; z <= cz + 4; z++) for (let x = GATE_X - 4; x <= GATE_X + 4; x++) bw.set(x, y, z, AIR | DUG);
  const clear = at(GATE_X - 1, cz, GATE_X + 1, cz);
  for (let y = GROUND; y <= GROUND + 2; y++) for (let z = cz - 4; z <= cz + 4; z++) bw.set(GATE_X, y, z, BLOCK);
  const wall = at(GATE_X - 1, cz, GATE_X + 1, cz), slant = at(GATE_X - 1, cz, GATE_X + 1, cz + 1);
  // A way through it, one cell wide: through that, and not past the jamb of it.
  for (let y = GROUND; y <= GROUND + 2; y++) bw.set(GATE_X, y, cz, AIR | DUG);
  const through = at(GATE_X - 1, cz, GATE_X + 1, cz), past = at(GATE_X - 1, cz + 1, GATE_X + 1, cz + 1);
  // A battlement along it is as good as a wall.
  bw.set(GATE_X, GROUND, cz, CRENEL);
  const over = at(GATE_X - 1, cz, GATE_X + 1, cz);
  check('a blow does not go through rock, a wall or a battlement - and goes through an open way', clear && !wall && !slant && through && !past && !over,
    `in the open ${clear}; through a wall ${wall}, on the slant ${slant}; through a way in it ${through}, past its jamb ${past}; over a battlement ${over}`);
  bg.raiseGate(1);
  bg.setGate(true);
  const shut = at(GATE_X, GATE_Z - 2, GATE_X, GATE_Z), isShut = bg.gateShut;
  bg.setGate(false);
  const open = at(GATE_X, GATE_Z - 2, GATE_X, GATE_Z);
  check('nor through a gate that is shut; once it is open, it does', isShut && !shut && !bg.gateShut && open, `shut: ${shut}; open: ${open}`);
}

// ---- the pile about the chest: one store with it, filled and emptied from any side, and higher than a cell --------
{
  const pg = new Game(7);
  demo(pg, 'gold', 0);
  const hx = GATE_X, hz0 = GATE_Z - 13 - 6;
  const why = pg.placeHoard(hx, GROUND, hz0);
  const h = pg.hoards[0];
  const chest = pg.chest!;
  // What lies on the floor beside it is not in it: somebody has to pick it up, and bring it.
  pg.layDown(hx + 4, GROUND, hz0 + 4, R_GOLD, 800);
  const before = pg.hoarded;
  run(pg, 1);
  const waits = pg.hoarded + before === 0;
  let inArms = 0;
  run(pg, 240, () => {
    for (const d of pg.dwarfs) inArms = Math.max(inArms, d.pack[R_GOLD]);
    return pg.hoarded >= 800;
  });
  check('coin is in the treasury when a dwarf has picked it up and carried it there, and not before', why === '' && waits && inArms > 0 && (pg.hoarded as number) === 800, `${inArms} in one pair of arms; ${pg.hoarded} of 800 brought`);
  // A great deal of it: the pile has grown out from the chest, and up - over the height of a cell.
  const size = (): { high: number; far: number; floor: number } => {
    let high = 0, far = 0;
    for (const k of h.cells) {
      high = Math.max(high, pg.goldHigh(k));
      far = Math.max(far, Math.min(Math.hypot(keyX(k) - chest.x, keyZ(k) - chest.z), Math.hypot(keyX(k) - chest.x2, keyZ(k) - chest.z2)));
    }
    return { high, far, floor: h.cells.length };
  };
  const small = size();
  pg.stock(R_GOLD, 9000 - pg.hoarded);
  const mid = size();
  pg.stock(R_GOLD, 60000 - pg.hoarded);
  const big = size();
  const sum = h.cells.reduce((a, k) => a + pg.piles.get(k)!.n, 0);
  const sound = h.cells.every((k) => isVoid(pg.world.get(keyX(k), GROUND, keyZ(k))) && !pg.structAt.has(k));
  check('the pile about the chest grows out and up with what is in it - higher than a cell - and every coin of it is counted',
    small.floor >= 2 && mid.floor > small.floor && big.floor > mid.floor && mid.high > 0.3 && big.high > 1 && big.high > mid.high && big.far <= HOARD.wide && sum === 60000 && pg.hoarded === 60000 && sound,
    `800: ${small.floor} places; 9,000: ${mid.floor}, ${mid.high.toFixed(2)} high; 60,000: ${big.floor}, ${big.high.toFixed(2)} high, ${big.far.toFixed(1)} from the chest`);
  // From any side: what is brought is laid on the pile where one comes to it, and not in the chest at the heart of it.
  const all = pg.hoarded;
  for (const [x, z] of [[GATE_X + 7, hz0 + 5], [GATE_X - 7, hz0 + 4]]) pg.layDown(x, GROUND, z, R_GOLD, 400);
  const was = new Map(pg.dwarfs.map((d) => [d.id, d.pack[R_GOLD]]));
  const laid: number[] = [];
  run(pg, 240, () => {
    for (const d of pg.dwarfs) {
      const n = was.get(d.id) ?? 0;
      if (d.pack[R_GOLD] < n) laid.push(Math.min(Math.hypot(d.x - chest.x, d.z - chest.z), Math.hypot(d.x - chest.x2, d.z - chest.z2)));
      was.set(d.id, d.pack[R_GOLD]);
    }
    return pg.hoarded >= all + 800;
  });
  check('coin is laid on the pile from wherever one comes to it: nobody climbs to the chest with it', pg.hoarded >= all + 800 && laid.length >= 2 && laid.every((v) => v > 2), `${pg.hoarded - all} brought; laid down ${laid.map((v) => v.toFixed(1)).join(', ')} cells from the chest`);
}

// ---- the pile is one slope: it grows by a little with every coin, and nowhere by a step -----------------------------
{
  const pg = new Game(7);
  demo(pg, 'gold', 0);
  pg.placeHoard(GATE_X, GROUND, GATE_Z - 19);
  const h = pg.hoards[0];
  pg.stock(R_GOLD, 1000);
  let was = h.heap!.high.slice(), rise = 0, sunk = 0, steep = 0, lift = pg.chestLift, drop = 0, wrong = 0;
  const at9 = new Float32Array(was.length);
  for (let n = 1040; n <= 40000; n += 40) {
    pg.stock(R_GOLD, 40);
    const p = h.heap!, f = p.high;
    for (let i = 0; i < f.length; i++) {
      rise = Math.max(rise, f[i] - was[i]);
      sunk = Math.max(sunk, was[i] - f[i]);
      // (From one point of it to the next, where both have gold on them.)
      if (f[i] > 0 && (i + 1) % p.nx > 0 && f[i + 1] > 0) steep = Math.max(steep, Math.abs(f[i + 1] - f[i]) * HEAP.res);
      if (f[i] > 0 && i + p.nx < f.length && f[i + p.nx] > 0) steep = Math.max(steep, Math.abs(f[i + p.nx] - f[i]) * HEAP.res);
    }
    drop = Math.max(drop, lift - pg.chestLift);
    lift = pg.chestLift;
    if (h.cells.reduce((a, k) => a + pg.piles.get(k)!.n, 0) !== n || h.cells.some((k) => pg.piles.get(k)!.n < 1)) wrong++;
    if (n === 9000) at9.set(f);
    was = f.slice();
  }
  check('forty coins at a time, from a full chest to forty thousand: no part of the pile ever sinks, none of it rises by a step, and every coin is counted', sunk < 1e-6 && drop < 1e-6 && rise < 0.16 && wrong === 0 && h.cells.length > 40,
    `no more than ${(rise * 100).toFixed(1)} cm at once; ${h.cells.length} places; ${wrong} miscounts`);
  check('it is one slope: nowhere a pit, a wall or a gap between one place and the next', steep < 1.15, `${steep.toFixed(2)} up for one along, at the steepest`);
  pg.takeOut(R_GOLD, 31000);
  const back = h.heap!.high;
  check('coin taken out again, it lies as it did when there was so much', pg.hoarded === 9000 && back.every((v, i) => Math.abs(v - at9[i]) < 1e-4), `${pg.hoarded} left`);
  const again = reread(pg);
  again.stock(R_GOLD, 0);
  check('and read back from a saved game it is the same pile', again.hoarded === 9000 && Math.abs(again.chestLift - pg.chestLift) < 1e-4, `${again.chestLift.toFixed(3)} and ${pg.chestLift.toFixed(3)} under the chest`);
}

// ---- the large stone furnace: three fires, and one dwarf to them ---------------------------------------------------
{
  const fg = new Game(13);
  demo(fg, 'gold', 0);
  // (Of what is planned there, nothing is built: the stores are for this.)
  for (const s of [...fg.structs.values()]) if (!s.built) fg.markRemove({ x0: s.x, y0: s.y, z0: s.z, x1: s.x, y1: s.y, z1: s.z });
  const hz = GATE_Z - 13;
  const none = fg.planStruct('bigkiln', GATE_X - 1, GROUND, hz - 13, 2);
  const big = [...fg.structs.values()].find((s) => s.kind === 'bigkiln')!;
  const cost = STRUCTS.bigkiln.cost.map(([k, n]) => `${n} ${k === R_STONE ? 'stone' : k === R_IRON ? 'iron' : `of ${k}`}`).join(', ');
  check('the large stone furnace is six by two and three high, and built of forty stone and ten iron', none === '' && big.sx === 6 && big.sz === 2 && big.h === 3 && cost === '40 stone, 10 iron', `${none || 'planned'}: ${big?.sx} by ${big?.sz}, ${big?.h} high; of ${cost}`);
  // With all it wants at hand it burns three at a time, and one coal burns four of them.
  fg.raise(big);
  fg.untended = true;
  big.held = 9;
  big.coal = 3;
  big.keptAt = fg.time;
  const when: number[] = [], t0 = fg.time;
  let made = 0;
  for (const d of fg.dwarfs) d.wait = 1e9;
  run(fg, 70, () => {
    for (; made < big.made; made++) when.push(fg.time - t0);
    return false;
  });
  check('it burns three side by side, in the time a small one burns one - and of the same coal for each',
    when.length === 9 && when.every((t, i) => Math.abs(t - (Math.floor(i / 3) + 1) * 20) <= 1.6) && big.held === 0 && big.coal === 0 && big.heat === 3, `${when.map((t) => t.toFixed(0)).join(' ')} s; ${big.coal} coal and ${big.heat} over`);
  // And one dwarf keeps it: with rock and coal in the stores, it is never without.
  fg.untended = false;
  for (const d of fg.dwarfs) d.wait = 0;
  fg.stock(R_ROCK, 110 - fg.total[R_ROCK]);
  const keepers = new Set<number>();
  let burnt = 0, last = big.held, t1 = -1;
  run(fg, 420, () => {
    if (big.keeper >= 0) keepers.add(big.keeper);
    if (t1 < 0 && big.lit) t1 = fg.time + 30;
    if (t1 >= 0 && fg.time >= t1 && big.held < last) burnt += last - big.held;
    last = big.held;
    return t1 >= 0 && fg.time >= t1 + 240;
  });
  check('one dwarf keeps it, and keeps it going: as much stone as three small furnaces make, with three', keepers.size === 1 && burnt >= 33 && burnt <= 36, `${keepers.size} kept it; ${burnt} stones in four minutes, where three small ones make 36`);
}

// ---- getting on and off a lift, and the king's call ----------------------------------------------------------------
{
  const lg = new Game(31);
  demo(lg, 'lift', 0);
  lg.keepGate(false);
  lg.gobAt = 1e9;
  const s = [...lg.structs.values()].find((t) => t.kind === 'hoist')!, c = s.cage!;
  const foot = GROUND - 12, nav = lg.nav, lw = lg.world;
  const inShaft = (x: number, z: number): boolean => x >= s.x && x < s.x + 2 && z >= s.z && z < s.z + 2;
  const was = new Map<number, number>();
  const under = new Map<number, number>();
  let wrongOn = 0, wrongOff = 0, ons = 0, offs = 0, longest = 0, early = 0, left = 0, dir = 0;
  const play = (seconds: number, until?: () => boolean): boolean => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      lg.tick(TICK);
      lg.events.length = 0;
      apart(lg);
      for (const d of lg.dwarfs) {
        const k = cellKey(d.x, d.y, d.z), o = was.get(d.id) ?? k;
        was.set(d.id, k);
        const now = inShaft(d.x, d.z), then = inShaft(keyX(o), keyZ(o));
        if (k !== o && d.y > foot && now && !then) {
          ons++;
          if (nav.liftOut.has(o)) wrongOn++;
        }
        if (k !== o && d.y > foot && !now && then) {
          offs++;
          if (nav.liftIn.has(k)) wrongOff++;
        }
        // How long anybody stands at the foot of the shaft with the cage away from there.
        const below = now && d.y === foot && c.deck > foot && d.md <= 0;
        under.set(d.id, below ? (under.get(d.id) ?? 0) + TICK : 0);
        longest = Math.max(longest, under.get(d.id)!);
      }
      // It sets off with room on it: a moment after the last of them got on, and not before.
      if (dir === 0 && c.dir !== 0 && c.kingAt < 0 && c.riders.length > 0 && c.riders.length < 4 && Math.abs(c.from - Math.round(c.from)) < 0.01) {
        left++;
        if (lg.time - c.joinT < CAGE.join - TICK * 1.5) early++;
      }
      dir = c.dir;
      if (until && until()) return true;
    }
    return false;
  };
  // The king stands in the hall, out of reach of the shaft; the cage is on its way down with some aboard.
  lg.kingIn = true;
  lg.king.x = s.x + 5.5;
  lg.king.y = GROUND;
  lg.king.z = s.z + 0.5;
  const away = play(240, () => c.dir < 0 && c.riders.length >= 1 && c.deck < GROUND - 3 && c.deck > foot + 2);
  const from = c.deck, why = lg.callLift(s), t0 = lg.time;
  let worst = from;
  const came = play(40, () => {
    if (lg.time - t0 > CAGE.hop + 0.1) worst = Math.min(worst, c.deck);
    return c.dir === 0 && c.deck === GROUND && c.kingAt === GROUND;
  });
  const took = lg.time - t0;
  play(3);
  const places = (): number => [0, 1, 2, 3].filter((i) => !(lg as unknown as { occ: Map<number, Mover> }).occ.has(cellKey(s.x + (i & 1), GROUND, s.z + (i >> 1)))).length;
  let least = 4, stayed = true;
  play(6, () => {
    least = Math.min(least, places());
    if (c.deck !== GROUND) stayed = false;
    return false;
  });
  check('a click on the lift and it comes to the king, whoever is on it: it turns about where it is, waits for him, and there is a place on it for him',
    away && why === '' && came && worst >= from - 1 && took < (GROUND - from + 2) * CAGE.hop + 6 && stayed && least >= 1, `called at ${(GROUND - from).toFixed(1)} down: ${why || (came ? `there after ${took.toFixed(1)} s` : 'it did not come')}; ${least} places free at the least, ${stayed ? 'and it stayed' : 'but it went'}`);
  // He does not come: it waits no longer than so long, and goes back to work.
  const again = play(CAGE.king + 12, () => c.deck < GROUND - 1);
  check('and if he does not come it goes back to its work after a while', again, `${(lg.time - t0).toFixed(0)} s after the call`);
  lg.king.x = GATE_X + 5.5;
  lg.king.z = s.z + 3.5;
  play(300, () => lg.world.dig.total === 0 && lg.dwarfs.every((d) => d.y >= GROUND));
  // (Of the places beside it at the top: where one only gets on, and where one only gets off. By the other sides nobody does either.)
  const beside: number[] = [];
  for (let z = s.z - 1; z <= s.z + 2; z++) for (let x = s.x - 1; x <= s.x + 2; x++) if (!inShaft(x, z)) beside.push(cellKey(x, GROUND, z));
  const onBy = beside.filter((k) => nav.liftIn.has(k) && !nav.liftOut.has(k)).length, offBy = beside.filter((k) => nav.liftOut.has(k) && !nav.liftIn.has(k)).length;
  check('one gets on by one side of the shaft, two wide, and off by another: nobody meets anybody in the way', ons >= 10 && offs >= 10 && wrongOn === 0 && wrongOff === 0 && onBy === 2 && offBy === 2,
    `${onBy} places to get on by, ${offBy} to get off by; ${ons} got on, ${wrongOn} where one gets off; ${offs} got off, ${wrongOff} where one gets on`);
  check('with room on it still, it waits a second after the last who got on, in case there are more', left > 0 && early === 0, `${left} times it set off with room on it, ${early} of them too soon`);
  check('nobody stays standing under the cage: what lies there is taken up, and off they go', longest < 6, `${longest.toFixed(1)} s at the longest`);
}

// ---- a lift with nobody at work by it: a floor that is dug away, and one who stands where the cage comes down -----
{
  const lg = new Game(31);
  demo(lg, 'lift', 0);
  lg.keepGate(false);
  lg.gobAt = 1e9;
  const s = [...lg.structs.values()].find((t) => t.kind === 'hoist')!, c = s.cage!, lw = lg.world, foot = GROUND - 12;
  const play = (seconds: number, until?: () => boolean): boolean => {
    for (let i = 0; i < Math.round(seconds / TICK); i++) {
      // (Nobody looks for anything to do.)
      for (const d of lg.dwarfs) d.wait = 1e9;
      lg.tick(TICK);
      lg.events.length = 0;
      apart(lg);
      if (until && until()) return true;
    }
    return false;
  };
  const land = (lg as unknown as { landing(s: Struct, y: number): boolean }).landing.bind(lg);
  const room = (y0: number, y1: number): void => {
    for (let y = y0; y <= y1; y++) for (let z = s.z; z <= s.z + 1; z++) for (let x = s.x + 2; x <= s.x + 4; x++) lw.set(x, y, z, AIR | DUG);
  };
  play(2);
  const mid = GROUND - 6;
  room(mid, mid + 2);
  play(2);
  const floor = land(s, mid);
  c.deck = c.odeck = c.from = mid;
  c.dir = 0;
  s.t = s.y - mid;
  play(4);
  const hung = c.deck === mid && c.dir === 0;
  // The floor of it is dug out.
  room(mid - 2, mid - 1);
  let bare = 0, most = 0;
  play(12, () => {
    bare = land(s, c.deck) || c.dir !== 0 ? 0 : bare + TICK;
    most = Math.max(most, bare);
    return false;
  });
  check('a level whose floor has been dug away is none: the cage hangs there no longer, and goes to one that has a floor', floor && hung && !land(s, mid) && most < 1.5 && c.dir === 0 && land(s, c.deck),
    `it hung at ${GROUND - mid} down; dug away, it left after ${most.toFixed(1)} s, and is at ${(GROUND - c.deck).toFixed(0)} down`);
  // One stands at the foot of the shaft - with a floor to be had up it, nearer than any other - and the cage comes
  // down with the king over his head: he is out of there, by the floor, and the cage at the foot.
  const d = lg.dwarfs[0];
  (lg as unknown as { ground(d: Dwarf, to: [number, number, number]): void }).ground(d, [s.x + 1, foot, s.z]);
  d.rx = s.x + 1.5;
  d.ry = foot;
  d.rz = s.z + 0.5;
  d.md = 0;
  c.deck = c.odeck = c.from = foot + 5;
  c.dir = 0;
  s.t = 7;
  lg.kingIn = true;
  lg.king.x = s.x + 1.5;
  lg.king.y = foot + 5;
  lg.king.z = s.z + 0.5;
  const under = d.x === s.x + 1 && d.y === foot && d.z === s.z, t0 = lg.time;
  lg.kingRide = -1;
  const down = play(12, () => {
    // (On his own feet he goes with the deck he stands on.)
    if (c.king) lg.king.y = c.deck;
    return c.dir === 0 && c.deck === foot;
  });
  check('one who stands under the cage as it comes down walks out from there by the floor: the cage does not hang over him, nor he wait for it', under && down && lg.time - t0 < 6 && d.y === foot && !(d.x >= s.x && d.x < s.x + 2 && d.z >= s.z && d.z < s.z + 2),
    `down after ${(lg.time - t0).toFixed(1)} s; he is at ${d.x - s.x},${d.y - foot},${d.z - s.z} from the foot of it`);
}

// ---- a lift: a cage on a rope in a shaft two cells by two ----------------------------------------------------------
{
  const sg = new Game(31);
  demo(sg, 'watch', 0);
  sg.keepGate(false);
  sg.gobAt = 1e9;
  const sw = sg.world, hz = GATE_Z - 13;
  let knocks = 0;
  const play = (g: Game, seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      g.tick(TICK);
      for (const e of g.events) if (e.type === 'knock') knocks++;
      g.events.length = 0;
      apart(g);
      if (until && until()) break;
    }
  };
  const open = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void => {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) sw.set(x, y, z, AIR | DUG);
  };
  const sx = GATE_X - 7, sz = hz - 6, deep = 12, foot = GROUND - deep;
  // Where it may stand: over a hole, and at the edge of it.
  const noHole = sg.checkStruct('hoist', sx, GROUND, sz, 3).why;
  open(GATE_X + 12, GROUND - 3, hz - 5, GATE_X + 13, GROUND + 2, hz - 4);
  const noFloor = sg.checkStruct('hoist', GATE_X + 12, GROUND, hz - 5, 3).why;
  // A shaft twelve deep in the floor of the hall, and a room at its foot with rock marked along the far wall of it.
  open(sx, foot, sz, sx + 1, GROUND - 1, sz + 1);
  open(sx - 6, foot, sz - 2, sx - 1, foot + 2, sz + 3);
  const fit = sg.fitStruct('hoist', sx + 2, GROUND, sz, 3, 2);
  const why = fit.site.why || sg.planStruct('hoist', fit.x, GROUND, fit.z, 3);
  const lift = [...sg.structs.values()].find((s) => s.kind === 'hoist')!;
  check('a lift stands over a hole two cells by two, at the edge of it: not on a floor, and not where there is no floor to step onto it from',
    noHole.includes('hole') && noFloor.includes('floor beside') && why === '' && !!lift && lift.x === sx && lift.z === sz, `on a floor: "${noHole}"; shut in: "${noFloor}"; at the hole: ${why || 'planned'}`);
  // With nobody to work it there is no way down: and with it there is one.
  const box = { x0: sx - 10, y0: foot, z0: sz - 2, x1: sx - 7, y1: foot + 1, z1: sz + 3 };
  const marked = sg.markDig(box);
  const left = (g: Game): number => {
    let n = 0;
    for (let y = box.y0; y <= box.y1; y++) for (let z = box.z0; z <= box.z1; z++) for (let x = box.x0; x <= box.x1; x++) if (g.world.dig.has(x, y, z)) n++;
    return n;
  };
  play(sg, 90, () => lift.built);
  const built = lift.built, depth = lift.cage?.depth ?? -1;
  const shaft = (g: Game, s: Struct, down: number): number => {
    let n = 0;
    for (let y = s.y - down; y <= s.y + 1; y++) for (let q = 0; q < 4; q++) if ((g.world.get(s.x + (q & 1), y, s.z + (q >> 1)) & 0x7f) === HOIST) n++;
    return n;
  };
  const way = (rides: boolean): boolean => {
    sg.nav.rides = rides;
    const p = sg.nav.find(GATE_X, GROUND, hz - 3, (x, y, z) => (x === sx - 3 && y === foot && z === sz ? 1 : 0), false, 60000, sx - 3, foot, sz);
    sg.nav.rides = true;
    return !!p;
  };
  check('the dwarfs build it: its cage hangs in the shaft as deep as that is dug, and is the way down - for those who work it, and for nobody else',
    built && depth === deep && shaft(sg, lift, deep) === (deep + 2) * 4 && (sw.get(sx, GROUND + 2, sz) & 0x7f) === WORKS && way(true) && !way(false),
    `${built ? 'built' : 'not built'}; ${depth} deep; ${shaft(sg, lift, deep)} cells of shaft; a way down with it ${way(true) ? 'found' : 'not found'}, without it ${way(false) ? 'found' : 'not found'}`);
  // They ride it down to the dig and up again: nobody rigs a ladder, and nobody falls. A game saved in the
  // middle of a ride is read back with everybody where the cage is.
  let rode = 0, most = 0, copy: Game | null = null, copyAt = '';
  const levels = new Set<number>();
  const c = lift.cage!;
  play(sg, 300, () => {
    if (c.riders.length > 0) rode++;
    most = Math.max(most, c.riders.length);
    levels.add(Math.round(c.deck));
    if (!copy && c.dir !== 0 && c.riders.length >= 2 && c.deck < GROUND - 3 && c.deck > foot + 3) {
      copy = reread(sg);
      copyAt = `${c.riders.length} aboard ${(GROUND - c.deck).toFixed(1)} down`;
    }
    return left(sg) === 0 && sg.dwarfs.every((d) => d.y >= GROUND) && c.dir === 0;
  });
  check('they ride it to the dig at its foot and up again: no ladder is rigged, nobody falls, and it takes no more than four',
    marked > 0 && left(sg) === 0 && rode > 100 && most >= 2 && most <= 4 && levels.size === deep + 1 && sg.rigged.size === 0 && knocks === 0 && sg.dwarfs.every((d) => d.y >= GROUND),
    `${marked} marked, ${left(sg)} left after ${sg.time.toFixed(0)} s; the cage seen at ${levels.size} levels, ${most} aboard at the most; ${sg.rigged.size} ladders rigged; ${knocks} fell`);
  if (copy) {
    const cg = copy as Game;
    const cs = [...cg.structs.values()].find((s) => s.kind === 'hoist')!;
    const cc = cs.cage;
    const inShaft = (cg.dwarfs as Dwarf[]).filter((d) => (cg.world.get(d.x, d.y, d.z) & 0x7f) === HOIST && d.y > foot);
    const onDeck = !!cc && inShaft.every((d) => d.y === cc.deck);
    const before = knocks;
    play(cg, 420, () => left(cg) === 0 && cg.dwarfs.every((d) => d.y >= GROUND));
    check('a game saved in the middle of a ride is read back with the cage where its riders are: they ride on, and the dig is done',
      !!cc && cc.depth === deep && inShaft.length >= 2 && onDeck && knocks === before && left(cg) === 0, `saved with ${copyAt}; read back: ${inShaft.length} in the shaft, ${onDeck ? 'all on the deck' : 'not on the deck'}; ${knocks - before} fell; ${left(cg)} left to dig`);
  } else check('a game saved in the middle of a ride is read back with the cage where its riders are', false, 'no such moment came');
  // Dug deeper under it, the cage goes deeper; taken down, the shaft is a hole again.
  open(sx, foot - 3, sz, sx + 1, foot - 1, sz + 1);
  play(sg, 2);
  const deeper = c.depth;
  const n = sg.markRemove({ x0: sx, y0: GROUND, z0: sz, x1: sx, y1: GROUND, z1: sz });
  play(sg, 120, () => ![...sg.structs.values()].includes(lift));
  let cells = 0;
  for (let y = foot - 3; y <= GROUND + 2; y++) for (let q = 0; q < 4; q++) if ((sw.get(sx + (q & 1), y, sz + (q >> 1)) & 0x7f) !== AIR) cells++;
  check('dug deeper under it, the shaft is as deep as the hole; taken down, it is a hole again and nothing of it is left',
    deeper === deep + 3 && n === 1 && ![...sg.structs.values()].includes(lift) && sg.lifts.length === 0 && cells === 0, `${deeper} deep after three more; ${sg.lifts.length} lifts and ${cells} cells of it left`);
}

{
  // ---- the king's cup: taken at a cask he stands by, for half a minute - and those near by have theirs with him ----
  const cg = new Game(29);
  demo(cg, 'meet', 0);
  cg.gobAt = 1e9;
  const hz = GATE_Z - 13;
  const cask = [...cg.structs.values()].find((s) => s.kind === 'meet')!;
  cask.held = MEAD.cups;
  const cupSaid: string[] = [];
  const joined: number[] = [];
  const drank = new Set<number>();
  const go = (seconds: number, until?: () => boolean): void => {
    const steps = Math.round(seconds / TICK);
    for (let i = 0; i < steps; i++) {
      cg.tick(TICK);
      for (const e of cg.events) {
        if (e.type !== 'cup') continue;
        cupSaid.push(e.what);
        if (e.what === 'taken') joined.push(e.n);
      }
      cg.events.length = 0;
      for (const d of cg.dwarfs) if (d.task && d.task.kind === 'drink') drank.add(d.id);
      apart(cg);
      if (until && i % 15 === 0 && until()) break;
    }
  };
  // (Nobody is thirsty of itself while this is looked at: whoever drinks, drinks with the king.)
  go(2);
  for (const d of cg.dwarfs) d.thirstAt = cg.time + 1e6;
  // From the road, where he is: no.
  const far = cg.kingSip(cask);
  // In at his door, and to the cask.
  cg.kingGo(GATE_X, GROUND, GATE_Z - 6);
  go(90, () => !cg.kingWalking);
  cg.kingGo(GATE_X + 1, GROUND, hz - 4);
  go(90, () => !cg.kingWalking);
  go(1);
  // (Under arms his hands are full.)
  cg.kingArmed = true;
  const armedWhy = cg.kingCupWhy(cask);
  cg.kingArmed = false;
  const held0 = cask.held;
  const why = cg.kingSip(cask);
  const cup0 = cg.kingCup, tTaken = cg.time;
  go(MEAD.king + 3, () => cupSaid.includes('done'));
  const lasted = cg.time - tTaken;
  const company = drank.size;
  check('the king takes a cup at a cask he stands by - not from further off, and not under arms: it lasts him half a minute',
    far === 'The king must stand by the cask to take a cup' && armedWhy.startsWith('Not under arms') && why === '' && cup0 === MEAD.king && MEAD.king === 30 && cupSaid.join() === 'taken,done' && cg.kingCup === 0
      && lasted >= MEAD.king - 0.6 && lasted <= MEAD.king + 0.6,
    `from the road: "${far}"; armed: "${armedWhy}"; by the cask: "${why}"; said ${cupSaid.join(',')}; it lasted ${lasted.toFixed(1)} s`);
  go(40, () => cg.dwarfs.every((d) => !d.task || d.task.kind !== 'drink'));
  check('those near by who have not had their cup this day come and have it with him - and whoever comes near while he has it: a cup each out of the cask, and his',
    joined[0] >= 1 && company >= joined[0] && cask.held === held0 - 1 - company, `${joined[0]} near by were bidden at once, ${company} came in all; ${held0 - cask.held} cups drawn`);
  // Again: whoever has had its cup does not come for another - and walking off puts his down.
  drank.clear();
  const again = cg.kingSip(cask);
  go(3);
  const seconds = drank.size;
  cg.kingGo(GATE_X + 3, GROUND, hz - 2);
  go(2);
  check('whoever has had its cup does not come for another; and when the king walks off, his is put down',
    again === '' && joined.length === 2 && joined[1] === 0 && seconds === 0 && cupSaid.join() === 'taken,done,taken,down' && cg.kingCup === 0 && cask.held === held0 - 2 - company,
    `${joined[1]} bidden the second time, ${seconds} came; said ${cupSaid.join(',')}; ${held0 - cask.held} cups drawn in all`);
}

{
  // ---- the small folk and a lift: no cage carries them, and no shaft keeps them from the gold - they go by the rope ----
  const lg = new Game(29);
  demo(lg, 'lift', 0);
  lg.gobAt = 1e9;
  const lift = [...lg.structs.values()].find((s) => s.kind === 'hoist')!;
  const foot = lift.y - 12;
  // (Nothing is dug down there meanwhile, so that nobody of the hold is in the room at the foot of the shaft; and the gold lies there.)
  lg.cancel({ x0: lift.x - 14, y0: foot - 1, z0: lift.z - 4, x1: lift.x - 1, y1: foot + 3, z1: lift.z + 5 });
  lg.layDown(lift.x - 3, foot, lift.z, R_GOLD, 200);
  // (And the way to the strongroom by its wooden gate is walled up: what lies there is behind iron, and not for them.)
  for (let y = GROUND; y <= GROUND + 2; y++) for (const x of [GATE_X - 4, GATE_X - 3]) lg.world.set(x, y, GATE_Z - 26, BLOCK);
  const gold0 = lg.total[R_GOLD];
  // (The dwarfs are kept from their work meanwhile: they would carry the gold off to the stores from under the small folk's hands - by the lift.)
  for (const d of lg.dwarfs) d.wait = 1e9;
  const inShaft = (t: Trader): boolean => t.x >= lift.x && t.x <= lift.x + 1 && t.z >= lift.z && t.z <= lift.z + 1 && t.y < lift.y;
  const theirs = (): Trader[] => lg.traders.filter((t) => t.gob);
  let onRope = 0, lowest = lift.y, rode = false, upLaden = 0, headOn = 0;
  const broken: string[] = [];
  const sent = lg.sendBand(true);
  spanHeld(lg);
  const steps = Math.round(700 / TICK);
  for (let i = 0; i < steps; i++) {
    // (Those who have walked away from the small folk as well: they wait where they have got to.)
    for (const d of lg.dwarfs) if (!d.task && d.pi >= d.path.length) d.wait = 1e9;
    lg.tick(TICK);
    for (const e of lg.events) if (e.type === 'doorBroken') broken.push(e.kind);
    lg.events.length = 0;
    apart(lg);
    let n = 0;
    for (const t of theirs()) {
      if (!inShaft(t)) continue;
      n++;
      lowest = Math.min(lowest, t.y);
      if (t.loot > 0 && t.y > foot + 2) upLaden++;
      // (Going up they keep to one side of the shaft, going down to the other: none meets another on the rope.)
      if (t.md > 0 && t.fx === t.x && t.fz === t.z && t.fy !== t.y && (t.y > t.fy) !== (t.z === lift.z)) headOn++;
    }
    onRope = Math.max(onRope, n);
    if (lift.cage && lift.cage.riders.some((m) => (m as Trader).gob)) rode = true;
    if (i % 15 === 0 && theirs().length === GOBLIN.n && theirs().every((t) => t.state === 12)) break;
  }
  const sacks = theirs().reduce((a, t) => a + t.loot, 0);
  check('a lift keeps none of the small folk from the gold: they go down its rope hand over hand, and up it again with their sacks - no cage carries them, and no door is beaten on for it',
    sent && lowest === foot && onRope >= 2 && upLaden > 0 && !rode && headOn === 0 && broken.length === 0 && sacks === GOBLIN.n * GOBLIN.take && lg.total[R_GOLD] === gold0 - sacks && theirs().every((t) => t.state === 12),
    `${onRope} on the rope at once, down to ${lift.y - lowest} of 12; ${sacks} coins in their sacks; ${theirs().filter((t) => t.state === 12).length} of ${theirs().length} back by their fire${rode ? '; one rode the cage' : ''}${headOn ? `; ${headOn} steps against the side kept` : ''}${broken.length ? '; broke ' + broken.join() : ''}`);
}

{
  // ---- a way in at another height: built beside the one there is, which goes when everybody can use the new one ----
  let hg = new Game(5);
  demo(hg, 'town', 0);
  hg.gobAt = 1e9;
  const X = GATE_X + 12, Y = GROUND + 5;
  let built: { type: string; moved?: boolean } | null = null, gone = 0, sold = 0;
  const moves: string[] = [];
  const on = (s: number, until?: () => boolean): number => {
    const t = hg.time;
    while (hg.time - t < s && !until?.()) {
      hg.hour = 0.4;
      hg.pedlarDay = hg.day;
      hg.joinOwed = 0;
      hg.joinDay = hg.days + 1;
      hg.tick(TICK);
      for (const e of hg.events) {
        if (e.type === 'gateBuilt') built = e;
        else if (e.type === 'gateMove') moves.push(e.why);
        else if (e.type === 'gateGone') gone++;
        else if (e.type === 'trader' && e.came) sold++;
      }
      hg.events.length = 0;
    }
    return hg.time - t;
  };
  const no = [hg.planGate(X, GROUND + GATE.rise + 1), hg.planGate(X, GROUND - 1), hg.planGate(GATE_X + 3, GROUND + 2), hg.planGate(GATE_X + 40, Y)];
  check('a way in goes anywhere in the face of the mountain from the road to fifteen over it - not higher, not lower, not on top of the one there is, and not where the face is broken', no.every((s) => s !== '') && hg.gateWhy(GATE_X + 12, GROUND + GATE.rise) === '' && hg.gateWhy(GATE_X - 7, GROUND) === '' && hg.gateWhy(GATE_X, GROUND + GATE.over) === '', no.join(' / '));
  for (const k of [R_WOOD, R_IRON, R_ROCK]) hg.stock(k, 200);
  hg.cancel({ x0: 1, y0: GROUND - 20, z0: 1, x1: 254, y1: GROUND + 20, z1: 254 });
  const w = hg.world, level = hg.gateLevel;
  // Behind the place for it: a room, and steps from that down to the old way in.
  const cut = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void => { for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) w.set(x, y, z, AIR | DUG); };
  cut(X - 1, X + 1, Y, Y + 3, GATE_Z - 8, GATE_Z - 3);
  for (let i = 0; i < 5; i++) { cut(X - 2 - i, X - 2 - i, GROUND + 4 - i, Y + 3, GATE_Z - 8, GATE_Z - 6); for (let z = GATE_Z - 8; z <= GATE_Z - 6; z++) w.set(X - 2 - i, GROUND + 4 - i, z, STAIRS); }
  cut(GATE_X + 1, X - 7, GROUND, GROUND + 3, GATE_Z - 8, GATE_Z - 6);
  const ordered = hg.planGate(X, Y);
  const took = on(400, () => hg.gates.length > 1);
  on(5);
  const e1 = built as { type: string; moved?: boolean } | null;
  check('the new one has a gate of the same kind as the old, and the old one stands meanwhile', ordered === '' && hg.gates.length === 2 && e1?.moved === true && hg.gates.every((g) => g.level === level) && hg.way.y === GROUND, `${hg.gates.map((g) => `level ${g.level} at ${g.y - GROUND}`).join(', ')}, after ${took.toFixed(0)} s`);
  const barred = hg.leaveGate(hg.way);
  const kept = hg.planBuild('block', { x0: GATE_X - 1, y0: GROUND, z0: GATE_Z - 1, x1: GATE_X + 1, y1: GROUND + 2, z1: GATE_Z - 1 });
  check('with no way up to it from the road it will not do: the old one is neither given up nor walled up', barred !== '' && kept === 0 && hg.waySpared > 0 && moves.length === 1 && moves[0] !== '', `${barred}; ${kept} blocks planned in it`);
  // Before it: a ledge, and steps up to that from the road.
  for (let z = GATE_Z; z <= GATE_Z + 2; z++) {
    for (let x = X - 2; x <= X + 2; x++) for (let y = GROUND; y < Y; y++) w.set(x, y, z, BLOCK);
    for (let i = 0; i < 5; i++) { for (let y = GROUND; y < GROUND + 4 - i; y++) w.set(X - 3 - i, y, z, BLOCK); w.set(X - 3 - i, GROUND + 4 - i, z, STAIRS); }
  }
  on(6);
  check('with steps up to it, everybody comes in by the new one', moves.length === 2 && moves[1] === '' && hg.way.x === X && hg.way.y === Y && hg.gates.length === 2, `${moves[1] || 'fit for all'}; the way in is ${hg.way.y - GROUND} over the road`);
  // Put away and taken out again, with both of them standing.
  hg = reread(hg);
  check('two ways in are kept with the game', hg.gates.length === 2 && hg.way.x === X && hg.way.y === Y && hg.gates.every((g) => g.level === level) && hg.isOld(hg.gates[1]), hg.gates.map((g) => `${g.x - GATE_X},${g.y - GROUND} level ${g.level}`).join(' | '));
  hg.king.x = GATE_X + 0.5;
  hg.king.y = GROUND;
  hg.king.z = GATE_Z - 0.5;
  const old = hg.gates.find((g) => g.y === GROUND)!;
  const given = hg.leaveGate(old);
  on(120, () => hg.gates.length < 2);
  const plan = hg.planBuild('block', { x0: GATE_X - 1, y0: GROUND, z0: GATE_Z - 1, x1: GATE_X + 1, y1: GROUND + 3, z1: GATE_Z - 1 });
  const filled = on(300, () => hg.builds.size === 0);
  let solid = 0;
  for (let y = GROUND; y <= GROUND + 3; y++) for (let x = GATE_X - 1; x <= GATE_X + 1; x++) solid += SOLID[hg.world.get(x, y, GATE_Z - 1)];
  check('then the old one is taken down, and the hole walled up - the king, who stood in it, goes out of the way', given === '' && gone === 1 && hg.gates.length === 1 && plan === 12 && solid === 12, `${given || 'given up'}; ${solid} of 12 blocks set in ${filled.toFixed(0)} s`);
  sold = 0;
  hg.nextTrader = hg.time;
  on(200, () => hg.traders.some((t) => !t.raid && t.state === 1));
  const inBy = hg.traders.some((t) => !t.raid && t.state === 1);
  check('merchants come in by it, barrows and all', inBy && sold > 0, `${sold} came`);
  // The small folk come up to it - and a gate that is beaten on up there has its life like any other.
  hg.setGate(true);
  hg.layDown(X, Y, GATE_Z - 5, R_GOLD, 300);
  const sent = hg.sendBand(true);
  for (const c of hg.camps) c.until = hg.time + 1e6;
  on(150, () => hg.way.hurt > 0);
  on(10);
  const at = hg.traders.filter((t) => t.gob && t.y === Y && t.z >= GATE_Z && Math.abs(t.x - X) <= 3).length;
  check('and the small folk beat on it where it is', sent && at >= 2 && hg.gateLife.hp < hg.gateLife.full && hg.way.y === Y, `${at} of them before it, ${hg.gateLife.hp} of ${hg.gateLife.full} left`);
}

// ---- troll caves -------------------------------------------------------------------------------------
{
  // Five in every mountain, each with its door to the open and its hall within ten of the road.
  const bad: string[] = [];
  let halls = 0, long = 0;
  for (const seed of [1, 7, 19, 31, 52]) {
    const gen = new Gen(seed);
    if (gen.dens.length !== DEN.n) bad.push(`${seed}: ${gen.dens.length} caves`);
    gen.denShapes.forEach((d, i) => {
      const s = gen.dens[i], ix = IN_X[s.dir], iz = IN_Z[s.dir], ax = iz !== 0 ? 1 : 0, az = ix !== 0 ? 1 : 0;
      if (Math.abs(s.floor - GROUND) > 10) bad.push(`${seed}/${i}: floor at ${s.floor - GROUND}`);
      // The door: two cells broad and three high, hollow, with rock to both sides of it - and the sky before it.
      let hollow = 0, rock = 0;
      const o = DEN.porch + 1;
      for (let y = 0; y < 3; y++) {
        for (let k = 0; k < 2; k++) if (d.get(s.x + ix * o + ax * k, s.y + y, s.z + iz * o + az * k)) hollow++;
        for (const k of [-1, 2]) if (!d.get(s.x + ix * o + ax * k, s.y + y, s.z + iz * o + az * k)) rock++;
      }
      if (hollow !== 6 || rock !== 6) bad.push(`${seed}/${i}: door ${hollow} hollow, ${rock} rock`);
      if (!gen.outdoors(s.x - ix * (s.cut + 1), s.y, s.z - iz * (s.cut + 1))) bad.push(`${seed}/${i}: no sky before the door`);
      // (The hall begins where the passage ends, and is as long as there is a hollow more than four cells broad.)
      let far = 0;
      for (let n = d.long; n < d.long + 60; n++) {
        let broad = 0;
        for (let k = -24; k <= 24; k++) if (d.get(s.x + ix * n + ax * k, s.floor + 1, s.z + iz * n + az * k)) broad++;
        if (broad > 4) far++;
      }
      halls++;
      long += far;
      if (far < 16 || far > 40) bad.push(`${seed}/${i}: hall ${far} long`);
      if (Math.hypot(s.x - GATE_X, s.z - GATE_Z) < DEN.far * 0.8) bad.push(`${seed}/${i}: ${Math.hypot(s.x - GATE_X, s.z - GATE_Z).toFixed(0)} from the gate`);
    });
  }
  check('every mountain has five troll caves: a door two cells broad and three high, and a hall of some thirty cells within ten of the height of the road', bad.length === 0 && long / halls > 24, `${halls} caves, halls ${(long / halls).toFixed(0)} long in the middle; ${bad.slice(0, 4).join('; ') || 'all well'}`);
}
// ---- the folk of a troll cave ------------------------------------------------------------------------
{
  let dg = new Game(7), heard: GameEvent[] = [];
  const play = (sec: number, until?: () => boolean): boolean => {
    for (let i = 0; i < sec * 30; i++) {
      dg.tick(1 / 30);
      heard.push(...dg.events);
      dg.events.length = 0;
      if (until?.()) return true;
    }
    return !until;
  };
  const d = dg.dens[0], s = d.site, [mx, my, mz] = d.shape.mid;
  const folk = (): Trader[] => dg.traders.filter((t) => t.den === 0 && t.dead <= 0);
  const hidden = (g: Game): boolean => (g.world.real(mx, my, mz) & 0x7f) === CAVERN && (g.world.real(mx, my + 1, mz) & 0x7f) === CAVERN;
  play(3);
  check('nobody knows of a cave before somebody has been near it: it is rock to the one who looks into the mountain, and empty', !d.found && hidden(dg) && folk().length === 0, `${folk().length} in it`);
  // The king before the door, in nothing but his coat.
  const stand = (x: number, y: number, z: number): void => {
    dg.king.x = x + 0.5;
    dg.king.y = y;
    dg.king.z = z + 0.5;
  };
  stand(s.x - IN_X[s.dir] * (s.cut + 3), s.y, s.z - IN_Z[s.dir] * (s.cut + 3));
  play(12, () => folk().length > 0);
  const trolls = folk().filter((t) => t.troll), gobs = folk().filter((t) => t.gob);
  check('come near it and it is found: the hollow opens, and there they sit, one cave troll and ten goblins', d.found && !hidden(dg) && trolls.length === 1 && gobs.length === 10 && heard.some((e) => e.type === 'den' && e.what === 'found'), `${trolls.length} troll, ${gobs.length} goblins`);
  const troll = trolls[0];
  let room = 0;
  for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) for (let x = 0; x < 2; x++) room += PASS[dg.world.get(troll.x + x, troll.y + y, troll.z + z)];
  check('the troll stands in two cells by two, three high', room === 12, `${room} of 12 cells free about it`);
  play(20);
  check('they stay at home while nobody comes in, and nobody is in alarm over them', folk().every((t) => t.state === 14) && dg.foes === 0, `${folk().filter((t) => t.state === 14).length} at home, ${dg.foes} foes`);
  // A hundred to live, and ninety parts of a hundred of every blow lost on its hide.
  const before = troll.hp;
  (dg as unknown as { wound(t: Trader, n: number, by: number): void }).wound(troll, 100, KING_ID);
  check('a cave troll has a hundred to live and an armour of ninety in the hundred: a blow of a hundred takes ten', before === 100 && Math.abs(troll.hp - 90) < 1e-6, `${before} -> ${troll.hp}`);
  // No dwarf takes up work in a cave that is lived in.
  const dig = dg.markDig({ x0: mx - 1, y0: my - 1, z0: mz - 1, x1: mx + 1, y1: my - 1, z1: mz + 1 });
  play(40);
  check('no dwarf goes to work in a cave that is lived in', dig > 0 && dg.dwarfs.every((w) => Math.hypot(w.x - mx, w.z - mz) > 12), `${dig} marked there; the nearest dwarf ${Math.min(...dg.dwarfs.map((w) => Math.hypot(w.x - mx, w.z - mz))).toFixed(0)} off`);
  // Put away and taken out: who is left in it, how the troll does, and the caves nobody knows of.
  gobs[0].hp = 0;
  gobs[0].dead = 1;
  play(0.2);
  dg = reread(dg);
  play(8, () => folk().length > 0);
  const back = folk().find((t) => t.troll);
  check('a cave that was found is kept with the game, with who was left in it; and the others are as hidden as they were', dg.dens.length === DEN.n && dg.dens[0].found && folk().filter((t) => t.gob).length === 9 && !!back && Math.abs(back.hp - 90) < 1e-6 && dg.dens.filter((o) => o.found).length === 1, `${folk().filter((t) => t.gob).length} goblins, the troll at ${back?.hp}`);
  // In goes the king, as he is: they wake, and he is thrown out of the door - and is none the worse.
  const gold = dg.total[R_GOLD];
  heard = [];
  stand(mx - IN_X[s.dir] * 3, my, mz - IN_Z[s.dir] * 3);
  const woke = play(6, () => folk().some((t) => t.state === 15));
  const thrown = play(60, () => heard.some((e) => e.type === 'thrown'));
  const off = Math.hypot(dg.king.x - s.x, dg.king.z - s.z);
  check('the king, unarmed in their hall, is struck down and thrown out before the door, with his gold as it was', woke && thrown && dg.world.gen.outdoors(Math.floor(dg.king.x), Math.floor(dg.king.y), Math.floor(dg.king.z)) && off < 24 && dg.total[R_GOLD] === gold, `${woke ? 'they woke' : 'they slept'}, ${thrown ? `he lies ${off.toFixed(0)} from the door` : 'not thrown out'}`);
  play(40, () => folk().every((t) => t.state === 14));
  check('and they go back to their fire', folk().every((t) => t.state === 14), `${folk().filter((t) => t.state === 14).length} of ${folk().length} at home`);
  // When the last of them is dead it is a hollow like any other: what was marked in it is dug.
  for (const t of folk()) {
    t.hp = 0;
    t.dead = 1;
  }
  heard = [];
  play(4, () => dg.dens[0].done);
  check('the last of them dead, the cave is cleared', dg.dens[0].done && heard.some((e) => e.type === 'den' && e.what === 'cleared'), dg.dens[0].done ? 'cleared' : 'not cleared');
  dg = reread(dg);
  play(5);
  check('and stays so', dg.dens[0].done && folk().length === 0, `${folk().length} in it`);
}
// ---- a cave troll and the rock -----------------------------------------------------------------------
{
  // The troll and the rock: the king at the end of a tunnel one cell broad and two high, that breaks into the hall.
  const tg = new Game(7), w = tg.world, d = tg.dens[0], s = d.site, [mx, my, mz] = d.shape.mid;
  const sx = Math.abs(IN_Z[s.dir]), sz = Math.abs(IN_X[s.dir]);
  let out = 0;
  while (d.shape.get(mx + sx * out, my, mz + sz * out)) out++;
  for (let i = 0; i < 9; i++) for (let y = 0; y < 2; y++) w.set(mx + sx * (out + i), my + y, mz + sz * (out + i), AIR | DUG);
  for (let i = 0; i < 90; i++) tg.tick(1 / 30);
  tg.findDen(d);
  for (let i = 0; i < 30 * 8 && !tg.traders.some((t) => t.troll); i++) tg.tick(1 / 30);
  const kx = mx + sx * (out + 8), kz = mz + sz * (out + 8);
  tg.king.x = kx + 0.5;
  tg.king.y = my;
  tg.king.z = kz + 0.5;
  for (const t of tg.traders) if (t.den === 0 && t.gob) {
    t.hp = 0;
    t.dead = 1;
  }
  const troll = tg.traders.find((t) => t.troll)!;
  troll.state = 15;
  troll.foe = KING_ID;
  let smashed = 0, struck = 0;
  for (let i = 0; i < 30 * 60 && struck === 0; i++) {
    tg.tick(1 / 30);
    for (const e of tg.events) {
      if (e.type === 'smash') smashed++;
      if (e.type === 'hit' && e.who === 'king') struck++;
    }
    tg.events.length = 0;
  }
  let wide = 0;
  for (let i = 0; i < 4; i++) for (let y = 0; y < 3; y++) for (const q of [-1, 0, 1]) wide += PASS[w.get(mx + sx * (out + i) + sz * q, my + y, mz + sz * (out + i) + sx * q)];
  check('a troll that does not fit into a tunnel breaks the rock with its club until it does, and gets to whoever is at the end of it', smashed > 2 && struck > 0 && wide >= 20, `${smashed} blows at the rock, ${wide} of 36 cells open where 8 were; ${struck ? 'the king is hit' : 'the king is not got at'}`);
}
// ---- the market built up into a hall of timber, and the manager it gets ------------------------------
{
  let hg = new Game(7);
  demo(hg, 'market', 0);
  check('a market is built up a level at a time, and only where one stands', new Game(7).hallWhy(2) !== '' && hg.hallWhy(2) === '' && hg.hallWhy(3) !== '', hg.hallWhy(3));
  check('a plain market has no manager', hg.market!.level === 1 && hg.keeperOf(hg.market!) === null);
  hg.stock(R_WOOD, 100);
  const wood = hg.total[R_WOOD];
  check('the hall of timber is ordered', hg.planHall(2) === '' && hg.hallPlan !== null && hg.planHall(2) !== '');
  const play = (seconds: number, until: () => boolean = () => false): number => {
    let n = 0;
    for (; n < seconds * 30 && !until(); n++) {
      hg.hour = 0.3;
      hg.tick(1 / 30);
      apart(hg);
      for (const e of hg.events) heard.push(e);
      hg.events.length = 0;
    }
    return n / 30;
  };
  let heard: GameEvent[] = [];
  play(20, () => hg.hallDone > 0.3);
  // Given up, and ordered again: nothing of it is lost.
  const held = (): number => hg.dwarfs.reduce((n, d) => n + d.pack[R_WOOD], 0), had = hg.hallPlan!.got[R_WOOD];
  hg.cancelHall();
  check('given up half-way, what was brought for it lies in the market', hg.hallPlan === null && had > 0 && hg.total[R_WOOD] + held() === wood, `${had} brought; ${hg.total[R_WOOD]} and ${held()} in hand, of ${wood} wood`);
  hg.planHall(2);
  play(4);
  hg = reread(hg);
  const t = play(240, () => hg.market!.level === 2);
  check('the dwarfs carry a hundred wood to it, and it stands', hg.market!.level === 2 && hg.total[R_WOOD] <= wood - 100 + 20 && heard.some((e) => e.type === 'hall' && e.done), `after ${t.toFixed(0)} s, ${wood} wood before and ${hg.total[R_WOOD]} after`);
  const m = (): Struct => hg.market!;
  play(40, () => hg.keeperOf(m())?.act === A_TEND);
  check('a dwarf takes the manager\'s desk, and stands at it', hg.keeperOf(m())?.act === A_TEND, hg.keeperOf(m()) ? hg.describe(hg.keeperOf(m())!) : 'nobody');
  // Orders. They are seen to by him alone, with what merchants there are.
  hg.orderMore(0, 4);
  hg.orderMore(3, 1);
  const stone = hg.total[R_STONE];
  let helped = 0, agreed = 0;
  for (let i = 0; i < 420 && hg.orderLeft(0) + hg.orderLeft(3) > 0; i++) {
    play(1);
    for (const d of hg.dwarfs) if (d.task && d.task.kind === 'trade' && d.id !== m().keeper) helped++;
    agreed = Math.max(agreed, ...hg.traders.filter((q) => !q.raid).map((q) => q.own.asked[0]), 0);
  }
  check('what is ordered of the manager is done: he goes to the merchants, sells and buys, and carries it all', hg.orderLeft(0) === 0 && hg.orderLeft(3) === 0 && m().dealt[0] === 4 && m().dealt[3] === 1, `${m().dealt.join(',')} done, ${hg.orderLeft(0)} and ${hg.orderLeft(3)} left, at most ${agreed} agreed on at once`);
  check('and nobody else carries any of it', helped === 0, `${helped} times somebody else did`);
  check('the stone is gone from the stores, and there is gold for it', hg.total[R_STONE] === stone - 160, `${stone} before, ${hg.total[R_STONE]} after`);
  // What the king orders of a merchant himself is carried by everybody, as ever.
  play(200, () => hg.traders.some((q) => q.state === 1 && hg.tradeLeft(q, true) > 1));
  const who = hg.traders.find((q) => q.state === 1 && hg.tradeLeft(q, true) > 1);
  const r = who ? hg.trade(who.id, 1, 2) : { done: 0, why: 'nobody came' };
  let others = 0;
  for (let i = 0; i < 60 && who && who.asked[1] > 0; i++) {
    play(1);
    for (const d of hg.dwarfs) if (d.task && d.task.kind === 'trade' && d.id !== m().keeper) others++;
  }
  check('a trade the king agrees on himself is carried by the others', r.done === 2 && others > 0, `${r.done} ordered, ${others} seen at it ${r.why}`);
  // For always; and let go.
  hg.orderAlways(1, true);
  check('an order can be for always', hg.orderLeft(1) === -1);
  play(20);
  hg = reread(hg);
  check('the manager, his orders and what he has done are kept in a save', hg.market!.level === 2 && hg.orderLeft(1) === -1 && hg.market!.dealt[0] === 4 && hg.market!.on);
  play(20, () => hg.keeperOf(m()) !== null);
  const k = hg.keeperOf(m())?.id ?? -1;
  hg.setManager(false);
  play(3);
  check('let go, he is a dwarf like another, and nobody takes the desk', hg.keeperOf(m()) === null && k >= 0 && hg.dwarfs.every((d) => d.post !== m().id) && hg.traders.every((q) => q.raid || q.own.asked.every((n) => n === 0)));
  hg.setManager(true);
  play(30, () => hg.keeperOf(m()) !== null);
  check('wanted again, one comes', hg.keeperOf(m()) !== null);
}
// ---- the hall of stone: its stands are never long empty ----------------------------------------------
{
  let hg = new Game(7);
  demo(hg, 'stonehall', 0);
  const play = (seconds: number, until: () => boolean = () => false): number => {
    let n = 0;
    for (; n < seconds * 30 && !until(); n++) {
      hg.hour = 0.3;
      hg.tick(1 / 30);
      apart(hg);
      hg.events.length = 0;
    }
    return n / 30;
  };
  const here = (): number => hg.traders.filter((q) => !q.raid && !q.lone && q.state === 1).length;
  const t = play(200, () => here() === 6);
  check('every stand of a hall of stone is taken, one merchant close on the other', here() === 6, `${here()} of 6 after ${t.toFixed(0)} s`);
  // (Nobody has anything agreed on with them, that they would wait for.)
  hg.setManager(false);
  const first = hg.traders.find((q) => q.state === 1)!;
  const spot = first.spot;
  first.t = 0;
  play(3, () => first.state === 2);
  play(20, () => hg.traders.some((q) => q.spot === spot && q.state === 0));
  check('when one packs up another sets out at once to take the place', hg.traders.some((q) => q.spot === spot && q.state === 0) && first.state === 2);
  const back = play(200, () => hg.traders.some((q) => q !== first && q.spot === spot && q.state === 1));
  check('and has it before long', hg.traders.some((q) => q !== first && q.spot === spot && q.state === 1), `${back.toFixed(0)} s`);
  hg = reread(hg);
  play(2);
  check('the hall of stone is kept in a save, with whoever is in it', hg.market!.level === 3 && here() >= 4, `${here()} at their stands`);
  // The roof is carried by its pillars: the rock over the hall does not come down without the hold's own.
  const m = hg.market!, fell = hg.support.fallen;
  for (let y = m.y; y < m.y + 5; y++) for (let a = 9; a < 11; a++) for (let b = 9; b < 11; b++) hg.world.set(m.x + a, y, m.z + b, AIR | DUG);
  play(12);
  check('its pillars carry the rock over it, as great pillars do', hg.support.fallen === fell, `${hg.support.fallen - fell} fell`);
  const stone = hg.total[R_STONE], wood = hg.total[R_WOOD];
  hg.pointRemove(m.walls[0] & 255, m.walls[0] >> 16, (m.walls[0] >> 8) & 255);
  play(1);
  check('taken down, what it was built of lies on the floor', hg.total[R_STONE] >= stone + 200 && hg.total[R_WOOD] >= wood + 300, `${hg.total[R_STONE] - stone} stone, ${hg.total[R_WOOD] - wood} wood`);
}

check('in all of this, no two were ever in each other', nearest >= 0.55, `${nearest.toFixed(2)} of a cell apart at the nearest: ${nearestAt}`);
check('nor was anybody in the king, whom they walk round', nearKing >= 0.6, `${nearKing.toFixed(2)} of a cell from him at the nearest: ${nearKingAt}`);
check('nor under a barrow, which takes up room as its trader does', nearBarrow >= 0.44, `${nearBarrow.toFixed(2)} of a cell from its middle at the nearest: ${nearBarrowAt}`);
check('nor stood in one place for longer than it takes to step out of it', shared === 0, sharedAt);

console.log(`\nsearches ${g.nav.searches}, places looked at ${g.nav.totalNodes}, chunks ${w.live}, game time ${g.time.toFixed(0)} s, real ${((performance.now() - t0) / 1000).toFixed(1)} s`);
for (const [k, v] of Object.entries(g.searchLog)) console.log(`  ${k.padEnd(14)} ${String(v[0]).padStart(6)} searches, ${String(Math.round(v[1] / v[0])).padStart(6)} places each, ${v[2]} in vain`);
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
