// The hall a market has been built up into: of timber under striped cloth, or of stone under a roof of shingles - and
// the one that is being built over it, as far as it has got (see art/market.ts for where each piece goes).
import * as THREE from 'three';
import { DYES, HALL_PARTS, hallPart, hallPlaces, type HallPart, type HallPlace } from '../art/market';
import { SOLID } from '../sim/blocks';
import { MARKET } from '../sim/config';
import type { Game } from '../sim/game';
import { LAMP_MAX, SKY_MAX, coldOf, skyOf, warmOf, type World } from '../sim/world';
import { Batch } from './batch';

const mO = new THREE.Matrix4(), vP = new THREE.Vector3(), vS = new THREE.Vector3(), qR = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const tone = new THREE.Color();
const ONE = [1], BOTH = [1, -1];

/** Where the light that falls on a piece is read: so far along it, so far up, and so far before it. What is not named: at its foot. */
const LOOK: [RegExp, readonly (readonly [number, number, number])[]][] = [
  [/^(truss|gable$)/, [[1.5, 2, 0.9], [4.9, 2, 0.9], [8, 2, 0.9]]],
  [/^gableL/, [[-1.5, 2, 0.9], [-4.9, 2, 0.9], [-8, 2, 0.9]]],
  [/^(frame|cloth|roof)In/, [[1, 3, 0], [3.8, 3, 0]]],
  [/^(frame|cloth|roof)Out/, [[6.2, 3, 0], [8.6, 2, 0]]],
  [/^(wall|drape)/, [[-1.6, 1.5, 0.9], [0, 2, 0.9], [1.6, 1.5, 0.9]]],
  [/^(post|pier|banner)/, [[0, 1, 0.9], [0, 2.4, 0.9]]],
  [/^(great|pillar)/, [[-1.6, 1, 0], [1.6, 1, 0], [0, 1, 1.6], [0, 1, -1.6]]],
  [/^(lamp|wheel)/, [[0, -0.4, 0]]],
  [/^medal/, [[1.2, 0, 1.2]]],
];

export class HallView {
  private readonly batches = new Map<HallPart, Batch>();
  private readonly lit = [0, 0, 0];
  private empty = true;

  constructor(private readonly world: World, private readonly mat: THREE.Material, private readonly parent: THREE.Object3D) {}

  /** The parts that are drawn, made the first time they are wanted: there is no market in most mountains for a long while. */
  private of(part: HallPart): Batch {
    let b = this.batches.get(part);
    if (!b) this.batches.set(part, (b = new Batch(hallPart(part), part.startsWith('flag') ? 96 : 8, this.mat, this.parent)));
    return b;
  }

  /** Every mesh of it, for whoever gets the pictures ready beforehand. */
  get parts(): readonly HallPart[] {
    return HALL_PARTS;
  }

  /** The light about a piece that stands at a place and is turned so far. */
  private light(part: HallPart, x: number, y: number, z: number, turn: number, sx: number): void {
    const s = Math.sin(turn), c = Math.cos(turn), at = LOOK.find(([like]) => like.test(part))?.[1];
    const lit = this.lit;
    lit[0] = lit[1] = lit[2] = 0;
    const n = at ? at.length : 1;
    for (let i = 0; i < n; i++) {
      const p = at ? at[i] : null;
      const a = p ? p[0] * sx : 0, b = p ? p[1] : 0, d = p ? p[2] : 0;
      let sky = 0, warm = 0, cold = 0;
      // (From both its sides, and by the brighter: a beam that lies against the rock has no light behind it.)
      for (const q of d === 0 ? ONE : BOTH) for (let up = 0; up < 2; up++) {
        const l = this.world.lightAt(Math.floor(x + a * c + d * q * s), Math.floor(y + b + up + 0.05), Math.floor(z - a * s + d * q * c));
        sky = Math.max(sky, skyOf(l));
        warm = Math.max(warm, warmOf(l));
        cold = Math.max(cold, coldOf(l));
      }
      lit[0] += sky / SKY_MAX / n;
      lit[1] += Math.min(1, warm / LAMP_MAX) / n;
      lit[2] += Math.min(1, cold / LAMP_MAX) / n;
    }
  }

  private put(part: HallPart, x: number, y: number, z: number, turn: number, sx = 1, dye = 0xffffff): void {
    this.light(part, x, y, z, turn, sx);
    mO.compose(vP.set(x, y, z), qR.setFromAxisAngle(UP, turn), vS.set(sx, 1, 1));
    this.of(part).add(mO, this.lit[0], this.lit[1], this.lit[2], tone.set(dye));
  }

  /** Set it up anew: something of the market has changed, or the light on it may have. */
  rebuild(game: Game, turn: number): void {
    const m = game.market, plan = game.hallPlan;
    const level = m ? m.level : 0;
    if (level < 2 && !plan) {
      if (this.empty) return;
      for (const b of this.batches.values()) {
        b.begin();
        b.end();
      }
      this.empty = true;
      return;
    }
    if (!m) return;
    this.empty = false;
    for (const b of this.batches.values()) b.begin();
    const w = this.world, done = plan ? game.hallDone : 0;
    const cx = m.x + m.sx / 2, cz = m.z + m.sz / 2, s = Math.sin(turn), c = Math.cos(turn);
    const rock = (x: number, z: number, r: number): boolean => {
      for (const dx of r > 0 ? [-r, r] : [0]) for (const dz of r > 0 ? [-r, r] : [0]) if (SOLID[w.get(Math.floor(x + dx), m.y, Math.floor(z + dz))]) return true;
      return false;
    };
    // (Where a pillar of the hold's own stands in the very middle, there is no star in the floor: plain flags go round it.)
    const star = !rock(cx, cz, 0.5);
    const piece = (p: HallPlace): void => {
      const x = cx + p.x * c + p.z * s, z = cz - p.x * s + p.z * c;
      if (p.part.startsWith('flag')) {
        if (star && Math.abs(p.x) < 3 && Math.abs(p.z) < 3) return;
        if (rock(x, z, 0)) return;
      } else if (p.part === 'medal') {
        if (!star) return;
      } else if ((p.part === 'great' || p.part === 'pillar') && rock(x, z, 0.5)) return;
      this.put(p.part, x, m.y + p.y, z, turn + p.turn, p.sx, p.dye);
    };
    if (level >= 2) for (const p of hallPlaces(level)) if (!plan || p.till > done) piece(p);
    // What is being built, as far as it has got. (What the one hall has of the other is there already.)
    if (plan) for (const p of hallPlaces(plan.level)) if (p.from > 0 && p.from <= done) piece(p);
    if (level >= 2) {
      const at = game.deskAt(m);
      this.put('desk', at.x, m.y, at.z, at.face);
    }
    if (level >= 3) {
      for (let i = 0; i < MARKET.spots; i++) {
        const st = game.stall(m, i);
        const fs = Math.sin(st.face), fc = Math.cos(st.face);
        const x = st.tx + 0.5 + fc * 0.5, z = st.tz + 0.5 - fs * 0.5;
        this.put('stand', x, m.y, z, st.face);
        this.put('awningCream', x, m.y, z, st.face);
        this.put('awningDye', x, m.y, z, st.face, 1, DYES[(i * 2 + Math.floor(i / 3)) % DYES.length]);
        this.put('board', x + fs * 0.42, m.y + 1.9, z + fc * 0.42, st.face);
        // What a merchant has with it is set out on its stand, for as long as it is there.
        const who = game.wrecks.has(i) ? undefined : game.traders.find((t) => !t.raid && !t.lone && t.spot === i && (t.state === 1 || t.state === 3 || t.state === 4));
        if (who) this.put((['wares0', 'wares1', 'wares2', 'wares3'] as const)[who.deal & 3], x, m.y, z, st.face);
      }
    }
    for (const b of this.batches.values()) b.end();
  }
}
