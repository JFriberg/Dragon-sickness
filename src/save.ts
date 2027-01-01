// Keeping a game between visits: in the browser's own store, on this machine only.
//
// Only what differs from the mountain as it is made from its seed is written down: the chunks that have
// been dug or built in (run-length packed, which shrinks rock to next to nothing), what is marked, and
// who is where with what.
import { R_COUNT, R_ROCK, R_STONE } from './sim/blocks';
import { CHUNKS, CS, CS_BITS, CX, CZ, TRADES, WAR, isRack, keyX, keyY, keyZ, type PieceId, type StructKind } from './sim/config';
import { Game } from './sim/game';

const DB = 'dragon-sickness';
const STORE = 'games';
const SLOT = 'main';
/**
 * Raised whenever a game written down before can no longer be read. Version 2 was another mountain; in
 * version 3 stockpiles, benches and furnaces are works of several cells, and the stores hold more kinds;
 * in version 4 the road passes the gate by, there is no camp, and things lie about on the floor; in
 * version 5 rock and stone are two things, what is built comes of either, and a furnace burns both; in
 * version 6 the seams lie twice as big and there is a valley before the gate - another mountain, so
 * what was dug in the old one does not fit it.
 */
const VERSION = 6;

export interface CameraState {
  mode: 'orbit' | 'king';
  cut: number | null;
  orbit: number[];
  /** Which way the king looks up or down. Where he stands is kept with the game. */
  pitch: number;
  seenInside: boolean;
  /** The ground outside the mouth of a tunnel that the king walked out of and waits in, if he does. */
  mouth?: number[] | null;
}

interface Saved {
  v: number;
  when: number;
  seed: number;
  /** Which making of the land the game was begun in (see `LAND`). A game written down before there were two has none: it is the first. */
  land?: number;
  time: number;
  /** When somebody was next to knock, in a game written down before they came by the day. */
  nextKnock?: number;
  /** How many are still to come to join, and the last day whose newcomers were counted in. */
  joins?: number;
  joinDay?: number;
  unlocked: boolean;
  deepest: number;
  dug: number;
  reach?: number;
  felled: number;
  /** The road has put out its branch to the gate. */
  branch: boolean;
  gateShut: boolean;
  /** The gate was beaten down, and has not been mended. */
  gateBroken?: boolean;
  /** Which gate stands - none, or the first to the third - and the one that is being built, with what has been brought for it. */
  gateLevel?: number;
  gatePlan?: { level: number; got: number[]; x?: number; y?: number } | null;
  /** The ways in, the one everybody comes by first: where each is, and how its gate stands. */
  gates?: { x: number; y: number; level: number; shut: boolean; broken: boolean; old: boolean; remove: boolean }[];
  /** The hour and the days gone; whether the dwarfs keep the gate; and whether the market was robbed last night. */
  hour: number;
  days: number;
  gateKept: boolean;
  robbed: boolean;
  king: { name: string; look: number; x: number; y: number; z: number; face: number };
  camera: CameraState;
  chunks: { i: number; d: Uint8Array }[];
  marks: { i: number; d: Uint8Array }[];
  /** (`armed`: 1 for one who goes armed.) */
  dwarfs: { name: string; look: number; x: number; y: number; z: number; pack: number[]; armed?: number; at?: number[] }[];
  piles: number[][];
  /** What lies about on the floor: a cell, then how many of each kind of thing. */
  heaps: number[][];
  /** Trees to be felled: the cell, and the seconds of work done on each. */
  fells: number[][];
  builds: [number, PieceId, number][];
  /** What the king bade dug and built, box by box (see `Bidding`): six corners and whether it is building. A game written down before they were kept has none. */
  biddings?: number[][];
  carve: number[][];
  /**
   * The works: stockpiles, benches, furnaces, the mint and the market, planned or standing. Of a furnace
   * or the mint, `ore` is what it holds of what goes in it and `iron` what lies made on its plate,
   * whatever those are; `heat` is how many more the coal last burnt pays for; and `got` is what has been
   * brought to build a thing that is not built yet. `mode`, `rock` and `stone` are in games saved when
   * one furnace did two things: it is an iron furnace now, and the rock and stone in it are set down by it.
   */
  structs: {
    kind: StructKind; x: number; y: number; z: number; dir: number; built: boolean; remove: boolean; ore: number; coal: number; iron: number; t: number; on: boolean; open: boolean;
    heat?: number; got?: number[]; mode?: number; rock?: number; stone?: number;
    /** A weapon rack: the suits of armour, shields and spears on it. */
    arms?: number[];
    /** A door or a gate within: beaten down, and hanging open until it is mended; and how far one that still holds has been beaten. */
    broken?: boolean;
    hurt?: number;
    /** The market, built up into a hall: how far, where its manager has his desk, what he has orders for, and how often he has done each. */
    level?: number;
    desk?: number;
    standing?: number[];
    dealt?: number[];
  }[];
  /** What the market is being built up into, and what has been brought for it. */
  hallPlan?: { level: number; got: number[] } | null;
  /** What has been asked for at the workbench, by kind. */
  orders: number[];
  lights: number[][];
  removals: number[];
  /** Ladders the dwarfs put up for their own work: they come down again when it is done. */
  rigged?: number[];
  unrig?: number;
  /** It comes down from its top, not from its foot. */
  unrigTop?: boolean;
  /**
   * The valley folk at their tables in the market: the place, how long each still stays, and its looks -
   * and a 1 after those for one who lies struck down by it. And the stalls that were broken up: the place,
   * and the looks of whoever kept it.
   */
  traders?: number[][];
  wrecks?: number[][];
  /** What a merchant on the road had been handed and had not paid for: where, what, and how much. It is set down there. */
  owed?: number[][];
  /** The troll caves: see `Game.densSaved`. (None in a game from before there were any: it gets them in rock that nobody has touched.) */
  dens?: number[][];
  /** The camps in the woods: see `Game.campsSaved`. */
  camps?: number[][];
  /** Who shut the gate last: 0 the king or nobody, 1 the keeper for the night, 2 a guard. */
  gateBy?: number;
  /** When those who rob by night are due, or -1. */
  raidAt?: number;
  /** The dwarfs go armed; or the king does, by himself (as games saved before he could say how many had it); and how many he takes with him. */
  muster?: boolean;
  alone?: boolean;
  band?: number;
  /** When word of those who rob came; and of the small folk of the woods, when they will be here and when word of them came. */
  raidFrom?: number;
  gobDue?: number;
  gobFrom?: number;
  /** The king goes armed; what he and each dwarf have left of their hundred; where the block stands and faces, out of doors. */
  kingArmed?: boolean;
  kingHp?: number;
  hp?: number[];
  unit?: number[];
  /** The hoards: where each was begun, then a cell and its coins for each place of it. */
  hoards?: number[][];
  /** When the small folk of the woods may next come. */
  gobAt?: number;
  /** Coal and ore the dwarfs marked of themselves, having nothing else to do; and what of it the king had them leave. */
  seams?: number[];
  seamsLeft?: number[];
}

/** Runs of the same byte, as (count, value) pairs; a count of 255 says the run goes on. */
function pack(src: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;
  while (i < src.length) {
    const v = src[i];
    let n = 1;
    while (i + n < src.length && src[i + n] === v && n < 255) n++;
    out.push(n, v);
    i += n;
  }
  return Uint8Array.from(out);
}

function unpack(src: Uint8Array, out: Uint8Array): void {
  let o = 0;
  for (let i = 0; i + 1 < src.length && o < out.length; i += 2) {
    const n = src[i], v = src[i + 1];
    out.fill(v, o, Math.min(out.length, o + n));
    o += n;
  }
}

/** Which of the four ways an angle is nearest: into the mountain, east, out from it, west. */
function quarter(a: number): number {
  const q = Math.round(a / (Math.PI / 2));
  return q === 0 ? 2 : q === 1 ? 1 : q === -1 ? 3 : 0;
}

function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}

export function snapshot(game: Game, camera: CameraState): Saved {
  const w = game.world;
  const chunks: Saved['chunks'] = [];
  for (const ch of w.chunks) if (ch && ch.modified) chunks.push({ i: ch.index, d: pack(ch.blocks) });
  const marks: Saved['marks'] = [];
  for (let ci = 0; ci < CHUNKS; ci++) if (w.dig.count[ci]) marks.push({ i: ci, d: pack(w.dig.bits[ci]!) });
  return {
    v: VERSION,
    when: Date.now(),
    seed: game.seed,
    land: game.world.gen.land,
    time: game.time,
    joins: game.joinsDue,
    joinDay: game.joinDay,
    unlocked: game.unlocked,
    deepest: game.deepest,
    dug: game.dug,
    reach: game.reach,
    felled: game.felled,
    branch: game.branch,
    gateShut: game.gateShut,
    gateBroken: game.gateBroken,
    gateLevel: game.gateLevel,
    gatePlan: game.gatePlan ? { ...game.gatePlan, got: [...game.gatePlan.got] } : null,
    gates: game.gates.map((g) => ({ x: g.x, y: g.y, level: g.level, shut: g.shut, broken: g.broken, old: game.isOld(g), remove: g.remove })),
    hour: game.hour,
    days: game.days,
    gateKept: game.gateKept,
    robbed: game.robbed,
    king: { name: game.king.name, look: game.king.look, x: game.king.x, y: game.king.y, z: game.king.z, face: game.king.face },
    camera,
    chunks,
    marks,
    // (`at`: where one of the block stands, out of doors - which is not the middle of a cell.)
    dwarfs: game.dwarfs.map((d) => ({ name: d.name, look: d.look, x: d.x, y: d.y, z: d.z, pack: [...d.pack], ...(d.armed ? { armed: 1 } : {}), ...(d.free ? { at: [round3(d.rx), round3(d.rz)] } : {}) })),
    piles: [...game.piles].filter(([, p]) => !p.gold).map(([k, p]) => [k, p.kind, p.n, p.closing ? 1 : 0]),
    heaps: [...game.heaps].map(([k, h]) => [k, ...h]),
    fells: [...game.fells],
    builds: [...game.builds].map(([k, b]) => [k, b.piece, b.id]),
    biddings: game.biddings.map((o) => [o.x0, o.y0, o.z0, o.x1, o.y1, o.z1, o.build ? 1 : 0]),
    carve: [...game.carve],
    structs: [...game.structs.values()].map((t) => ({
      kind: t.kind, x: t.x, y: t.y, z: t.z, dir: t.dir, built: t.built, remove: t.remove, ore: t.held, coal: t.coal, iron: t.made, t: t.t, on: t.on, open: t.open,
      heat: t.heat, ...(t.built ? {} : { got: [...t.got] }), ...(isRack(t.kind) ? { arms: [...t.arms] } : {}), ...(t.broken ? { broken: true } : {}), ...(t.hurt > 0 ? { hurt: Math.round(t.hurt * 10) / 10 } : {}),
      ...(t.level > 1 ? { level: t.level, desk: t.desk, standing: [...t.standing], dealt: [...t.dealt] } : {}),
    })),
    ...(game.hallPlan ? { hallPlan: { level: game.hallPlan.level, got: [...game.hallPlan.got] } } : {}),
    orders: [...game.orders],
    lights: [...game.lights].map(([k, l]) => [k, l.kind, l.fuel, l.burn, l.lit ? 1 : 0]),
    removals: [...game.removals],
    rigged: [...game.rigged],
    unrig: game.unrigging,
    unrigTop: game.unriggingTop,
    // (Those on the road are not kept: others come.)
    traders: game.traders
      .filter((t) => !t.raid && (t.state === 1 || t.state === 3 || t.state === 4))
      .map((t) => (t.state === 1 ? [t.spot, Math.round(t.t * 10) / 10, t.look, 0, t.deal, t.purse, t.wares, ...t.asked, ...t.got, ...t.own.asked, ...t.own.got, ...t.own.due] : [t.spot, 0, t.look, 1, t.deal])),
    wrecks: [...game.wrecks],
    ...(() => {
      const owed = game.traders.filter((t) => !t.raid && t.lone).flatMap((t) => t.got.map((n, i) => [t.x, t.y, t.z, TRADES[i].give, n]).filter((o) => o[4] > 0));
      return owed.length > 0 ? { owed } : {};
    })(),
    ...(game.camps.length > 0 ? { camps: game.campsSaved() } : {}),
    dens: game.densSaved(),
    ...(game.gateBy ? { gateBy: game.gateBy } : {}),
    raidAt: game.raidDue,
    ...(game.raidDue >= 0 ? { raidFrom: game.raidFrom } : {}),
    muster: game.muster,
    ...(game.alone ? { alone: true } : {}),
    band: game.bandSize,
    kingArmed: game.kingArmed,
    kingHp: game.kingHp,
    hp: game.dwarfs.map((d) => Math.round(d.hp * 10) / 10),
    // The block: the cell the king was sent to, which of four ways it faced (as games saved before it could
    // face any way had it), the place in that cell, the way it faces, and whether the shields are up.
    ...(game.formed || game.wall ? { unit: [game.formed ? game.unitAt : -1, quarter(game.unitAng), game.unitX, game.unitZ, game.unitAng, game.wall ? (game.line ? 2 : 1) : 0] } : {}),
    hoards: game.hoards.map((h) => [h.x, h.y, h.z, ...h.cells.flatMap((k) => [k, game.piles.get(k)?.n ?? 0])]),
    gobAt: game.gobAt,
    ...(game.gobDue >= 0 ? { gobDue: game.gobDue, gobFrom: game.gobFrom } : {}),
    ...(game.seamMarks.size > 0 ? { seams: [...game.seamMarks] } : {}),
    ...(game.seamLeft.size > 0 ? { seamsLeft: [...game.seamLeft] } : {}),
  };
}

export function restore(s: Saved): Game {
  // Where the troll caves lie: as it was written down - or else, anywhere but where something has been changed.
  const touched = new Set(s.chunks.map((c) => c.i % (CX * CZ)));
  const dens = s.dens ? s.dens.map(([x, y, z, dir, floor, seed, cut, size]) => ({ x, y, z, dir, floor, seed, cut, size })) : (x: number, z: number) => touched.has((z >> CS_BITS) * CX + (x >> CS_BITS));
  const game = new Game(s.seed, false, s.land ?? 1, false, dens);
  const w = game.world;
  for (const c of s.chunks) {
    const ch = w.materialize(c.i);
    unpack(c.d, ch.blocks);
    ch.modified = true;
  }
  w.relightAll();
  const bits = new Uint8Array((CS * CS * CS) >> 3);
  for (const m of s.marks) {
    unpack(m.d, bits);
    const x0 = (m.i % CX) * CS, z0 = (((m.i / CX) | 0) % CZ) * CS, y0 = ((m.i / (CX * CZ)) | 0) * CS;
    for (let b = 0; b < bits.length; b++) {
      if (!bits[b]) continue;
      for (let k = 0; k < 8; k++) {
        if (!((bits[b] >> k) & 1)) continue;
        const li = b * 8 + k;
        w.dig.set(x0 + (li & 31), y0 + (li >> 10), z0 + ((li >> 5) & 31), true);
      }
    }
  }
  game.time = s.time;

  game.unlocked = s.unlocked;
  game.deepest = s.deepest;
  game.dug = s.dug;
  game.reach = s.reach ?? (s.unlocked ? 10 : 0);
  game.felled = s.felled ?? 0;
  game.branch = s.branch === true;
  if (s.gates && s.gates.length > 0) game.restoreWays(s.gates);
  game.gateShut = s.gateShut;
  game.gateSwing = s.gateShut ? 0 : 1;
  game.hour = s.hour ?? game.hour;
  game.days = s.days ?? 0;
  // (A game written down before they came by the day: from the next day on, as if it had always been so.)
  game.joinDay = s.joinDay ?? game.days + 1;
  game.joinOwed = s.joins ?? 0;
  game.gateKept = s.gateKept === true;
  // (A save from before gates were built has the great gate: it stood from the first, then.)
  game.restoreGate(s.gateLevel ?? 3, s.gatePlan ?? null);
  game.gateBroken = s.gateBroken === true && game.gateLevel > 0 && !game.gateShut;
  game.robbed = s.robbed === true;
  Object.assign(game.king, s.king);
  // (One who was on the deck of a lift is on it still: its cage is hung, further on, at the level it was written down at.)
  const onDeck = (x: number, y: number, z: number): boolean =>
    s.structs.some((t) => t.kind === 'hoist' && t.built && !t.remove && x >= t.x && x < t.x + 2 && z >= t.z && z < t.z + 2 && y === t.y - Math.max(0, Math.round(t.t)));
  for (const d of s.dwarfs) {
    const at = game.nav.stands(d.x, d.y, d.z) || onDeck(d.x, d.y, d.z) ? [d.x, d.y, d.z] : (game.nav.nearestStand(d.x, d.y, d.z, 12) ?? [d.x, d.y, d.z]);
    const pack = new Array(R_COUNT).fill(0);
    for (let k = 0; k < R_COUNT; k++) pack[k] = d.pack[k] ?? 0;
    const back = game.restoreDwarf(d.name, d.look, at[0], at[1], at[2], pack);
    back.armed = d.armed === 1;
    // (Who is called to arms is worked out again within a second: until then, those who go armed are.)
    back.called = back.armed && s.muster === true;
    if (d.at && back.armed) game.restoreFree(back, d.at[0], d.at[1]);
  }
  // The works first: what lies in a stockpile is put back into it after.
  for (const t of s.structs) {
    const made = game.restoreStruct(t.kind, t.x, t.y, t.z, t.dir, t.built, t.remove, t.ore, t.coal, t.iron, t.t, t.on, t.heat ?? 0, t.got ?? null);
    made.open = t.open;
    made.broken = t.broken === true && !t.on;
    made.hurt = t.hurt ?? 0;
    if (t.arms) for (let i = 0; i < 3; i++) made.arms[i] = Math.max(0, t.arms[i] ?? 0);
    if (t.kind === 'market') game.restoreHall(t.level ?? 1, t.desk ?? -1, t.standing ?? [], t.dealt ?? [], s.hallPlan ?? null);
  }
  for (const [k, kind, n, closing] of s.piles) game.restorePile(k, kind, n, closing === 1);
  for (const [x, y, z, ...rest] of s.hoards ?? []) {
    const cells: number[][] = [];
    for (let i = 0; i + 1 < rest.length; i += 2) cells.push([rest[i], rest[i + 1]]);
    game.restoreHoard(x, y, z, cells);
  }
  for (const [k, ...n] of s.heaps ?? []) game.restoreHeap(k, n);
  // A furnace of the days when one furnace burnt rock as well: it smelts iron now, and nothing else. What
  // it held of rock, and the stone on its plate, is set down beside it - and it is said, once.
  let split = false;
  for (const t of s.structs) {
    if (t.kind !== 'furnace' || t.mode === undefined) continue;
    if (t.built && (t.mode === 1 || (t.rock ?? 0) > 0 || (t.stone ?? 0) > 0)) split = true;
    game.layDown(t.x, t.y, t.z, R_ROCK, t.rock ?? 0);
    game.layDown(t.x, t.y, t.z, R_STONE, t.stone ?? 0);
  }
  for (const [k, done] of s.fells ?? []) game.restoreFell(k, done);
  for (const [k, piece, id] of s.builds) game.restorePlan(k, piece, id);
  for (const o of s.biddings ?? []) game.bid({ x0: o[0], y0: o[1], z0: o[2], x1: o[3], y1: o[4], z1: o[5] }, o[6] === 1);
  for (const [k, id] of s.carve) game.carve.set(k, id);
  for (let k = 0; k < R_COUNT; k++) game.orders[k] = s.orders[k] ?? 0;
  for (const [k, kind, fuel, burn, lit] of s.lights) game.restoreLight(k, { kind, fuel, burn, lit: lit === 1 });
  for (const k of s.removals) if (w.dig.has(keyX(k), keyY(k), keyZ(k))) game.removals.add(k);
  game.restoreRigged(s.rigged ?? [], s.unrig ?? -1, s.unrigTop === true);
  for (const w of s.wrecks ?? []) game.wrecks.set(w[0], w[1]);
  for (const t of s.traders ?? []) game.restoreTrader(t[0], t[1], t[2], t[3] === 1, t[4], t.slice(5));
  for (const [x, y, z, kind, n] of s.owed ?? []) game.layDown(x, y, z, kind, n);
  game.gateBy = s.gateBy ?? 0;
  game.raidDue = s.raidAt ?? -1;
  if (s.raidFrom !== undefined) game.raidFrom = s.raidFrom;
  game.muster = s.muster === true;
  game.bandSize = s.band ?? (s.alone === true ? 0 : WAR.all);
  game.kingArmed = s.kingArmed === true;
  game.kingHp = s.kingHp ?? game.kingHp;
  game.dwarfs.forEach((d, i) => (d.hp = s.hp?.[i] ?? d.hp));
  game.gobAt = Math.max(s.gobAt ?? game.gobAt, s.time + 30);
  game.gobDue = s.gobDue ?? -1;
  game.gobFrom = s.gobFrom ?? 0;
  if (s.dens) game.restoreDens(s.dens);
  for (const c of s.camps ?? []) game.restoreCamp(c[0] === 1, c[1], c[2], c[3], c[4], c[5], c[6], c[7], c[8] ?? -1, c[9] ?? 0, c[10] === 1);
  if (s.unit) game.restoreUnit(s.unit[0], s.unit[1], s.unit[2] ?? NaN, s.unit[3] ?? NaN, s.unit[4] ?? NaN, (s.unit[5] ?? 0) >= 1, s.unit[5] === 2);
  // What shows of coal and ore is found again; and what the dwarfs had marked of it themselves is theirs still.
  game.findSeams();
  for (const k of s.seams ?? []) if (w.dig.has(keyX(k), keyY(k), keyZ(k))) game.seamMarks.add(k);
  for (const k of s.seamsLeft ?? []) game.seamLeft.add(k);
  game.resetClaims();
  game.events.length = 0;
  // Said last, so that it is heard: all that was said while the game was put together is dropped.
  if (split) game.events.push({ type: 'hint', what: 'furnaces' });
  if (game.coinsMoved > 0) game.events.push({ type: 'hint', what: 'coins' });
  return game;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('could not open the store'));
  });
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => {
          db.close();
          resolve(req.result);
        };
        tx.onabort = tx.onerror = () => {
          db.close();
          reject(tx.error ?? new Error('the store refused'));
        };
      }),
  );
}

/** Write the game down. Says whether that worked; a browser that keeps nothing is no reason to stop playing. */
export async function saveGame(game: Game, camera: CameraState): Promise<boolean> {
  try {
    await run('readwrite', (s) => s.put(snapshot(game, camera), SLOT));
    return true;
  } catch {
    return false;
  }
}

/** The game that was written down, if there is one and it can still be read. */
/** Read the game that was written down. `read` is waited for once it has been fetched, before the mountain is made of it again. */
export async function loadGame(read?: () => Promise<void>): Promise<{ game: Game; camera: CameraState; when: number } | null> {
  try {
    const s = (await run('readonly', (st) => st.get(SLOT))) as Saved | undefined;
    if (!s || s.v !== VERSION) return null;
    await read?.();
    return { game: restore(s), camera: s.camera, when: s.when };
  } catch {
    return null;
  }
}

/** Is there a game written down that can no longer be read, because it is of an older version? */
export async function staleSave(): Promise<boolean> {
  try {
    const s = (await run('readonly', (st) => st.get(SLOT))) as Saved | undefined;
    return !!s && s.v !== VERSION;
  } catch {
    return false;
  }
}

/** Is there a game written down? And when was it? */
export async function savedAt(): Promise<number | null> {
  try {
    const s = (await run('readonly', (st) => st.get(SLOT))) as Saved | undefined;
    return s && s.v === VERSION ? s.when : null;
  } catch {
    return null;
  }
}

export async function clearSave(): Promise<void> {
  try {
    await run('readwrite', (s) => s.delete(SLOT));
  } catch {
    // Nothing to clear, or nowhere to clear it from.
  }
}
