// The halls a market is built up into: which of its cells they take up, by how far across the market each
// lies and how far in from its front (u and v), and how high over its floor.
//
// A timber hall has two great posts, a desk for the manager, and four lamps that hang from its beams. A hall
// of stone has pillars where the posts were, walls over the low wall up to the roof, and six stands that
// stand ready for whoever comes. What they look like is another matter: see art/market.ts.
import { MARKET, STRUCTS } from './config';

const W = STRUCTS.market.w, D = STRUCTS.market.d, H = STRUCTS.market.h;

/** The places for a trader's table within the market wall: across, in from the front, and the way the table lies from the trader. */
export const STALLS: readonly (readonly [number, number, number, number])[] = [
  [3, 6, 1, 0], [3, 13, 1, 0], [7, 16, 0, -1], [12, 16, 0, -1], [16, 13, -1, 0], [16, 6, -1, 0],
];

/** The great posts, or pillars: the lowest corner of each, which is two cells by two. They carry the roof. */
export const POSTS: readonly (readonly [number, number])[] = [[5, 9], [13, 9]];

/**
 * Where the manager's desk may stand, the best place first: the lower of the two cells it takes up, and the
 * way those who come to it stand from it. He himself stands on the other side of it.
 */
export const DESKS: readonly (readonly [number, number, number])[] = [[9, 17, -1], [14, 2, 1], [4, 2, 1], [9, 13, -1]];

/** The cells under the lamps that hang from the beams, and under the wheels of candles of the hall of stone: the light comes from there. */
const LAMPS: readonly (readonly [number, number])[] = [[6, 5], [13, 5], [6, 14], [13, 14]];
const WHEELS: readonly (readonly [number, number])[] = [[10, 7], [9, 12]];
const LAMP_UP = 3;

export interface HallCell {
  u: number;
  v: number;
  up: number;
  /** A light, and not something that nobody walks through. */
  lamp: boolean;
  /** Part of this stand, or -1. */
  stand: number;
}

/**
 * The cells that a hall of a level takes up, with its desk in one of the places for it (or in none). `hand`: 1 or -1,
 * for a market that faces along z or along x - across and in are laid out the other way about there.
 */
export function hallCells(level: number, desk: number, hand: number): HallCell[] {
  const out: HallCell[] = [];
  if (level < 2) return out;
  const put = (u: number, v: number, up: number, lamp = false, stand = -1): void => void out.push({ u, v, up, lamp, stand });
  for (const [u, v] of POSTS) for (let up = 0; up < H; up++) for (let q = 0; q < 4; q++) put(u + (q & 1), v + (q >> 1), up);
  for (const [u, v] of LAMPS) put(u, v, LAMP_UP, true);
  if (desk >= 0) for (let i = 0; i < 2; i++) put(DESKS[desk][0] + i, DESKS[desk][1], 0);
  if (level < 3) return out;
  for (const [u, v] of WHEELS) put(u, v, LAMP_UP, true);
  const g0 = (W - MARKET.gap) >> 1, g1 = g0 + MARKET.gap - 1;
  for (let up = 1; up < H; up++) {
    for (let u = 0; u < W; u++) {
      if (u < g0 || u > g1) put(u, 0, up);
      put(u, D - 1, up);
    }
    for (let v = 1; v < D - 1; v++) {
      put(0, v, up);
      put(W - 1, v, up);
    }
  }
  STALLS.forEach(([u, v, du, dv], i) => {
    // The table, and the other half of it: to the side the barrow of a stall would stand on.
    put(u + du, v + dv, 0, false, i);
    put(u + du - dv * hand, v + dv + du * hand, 0, false, i);
  });
  return out;
}
