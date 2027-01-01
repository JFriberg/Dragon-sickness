// Small pictures that stand where words stood: one for each thing in the stores, one for each group of
// tools, and a few for the buttons. All are drawn here, in a square of 24, so that nothing has to be fetched.

/** A picture in its own colours. */
const pic = (body: string): string => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
/** A picture drawn in line, in the colour of the words about it. */
const line = (body: string): string => `<svg class="ic ln" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;

const EDGE = 'stroke="rgba(255,255,255,0.4)" stroke-width="1" stroke-linejoin="round"';
const LUMP = 'M4 16l3-8 6-3 6 4 1 7-5 4H8z';
const DOTS = (c: string): string => `<circle cx="9" cy="11" r="1.6" fill="${c}"/><circle cx="14.5" cy="9.5" r="1.4" fill="${c}"/><circle cx="13" cy="15" r="1.7" fill="${c}"/>`;
const SHIELD = 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z';
const LOCK = '<rect x="5" y="11" width="14" height="9" rx="2"/>';

/**
 * A nugget: a knobbly lump of metal, cut in facets - in five tones, from the lit side to the dark. `gleam` is
 * the point of light on it.
 */
const nugget = (lit: string, light: string, mid: string, dark: string, deep: string, edge: string, gleam: string): string =>
  pic(
    `<path d="M2.500 14.500L4.300 9.300 8.200 7.400 10.400 4.300 15 4.700 17 7.800 20.700 9.200 21.800 14 18.900 18.600 13.800 18 10.900 20.300 5.500 18.900z" fill="${mid}"/>` +
      `<path d="M8.200 7.400L10.400 4.300 15 4.700 13.300 8.900z" fill="${lit}"/><path d="M4.300 9.300L8.200 7.400 13.300 8.900 9 12.800z" fill="${light}"/><path d="M15 4.700L17 7.800 20.700 9.200 16.400 12.400 13.300 8.900z" fill="${light}"/>` +
      `<path d="M2.500 14.500L4.300 9.300 9 12.800 5.500 18.900z" fill="${mid}"/><path d="M20.700 9.200L21.800 14 18.900 18.600 16.400 12.400z" fill="${dark}"/><path d="M9 12.800L13.300 8.900 16.400 12.400 13.800 18z" fill="${mid}"/>` +
      `<path d="M16.400 12.400L18.900 18.600 13.800 18z" fill="${deep}"/><path d="M5.500 18.900L9 12.800 13.800 18 10.900 20.300z" fill="${dark}"/>` +
      `<path d="M2.500 14.500L4.300 9.300 8.200 7.400 10.400 4.300 15 4.700 17 7.800 20.700 9.200 21.800 14 18.900 18.600 13.800 18 10.900 20.300 5.500 18.900z" fill="none" stroke="${edge}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M8 8.300l.600 1.500 1.500.600-1.500.600L8 12.500l-.600-1.500L5.900 10.400l1.500-.600z" fill="${gleam}"/>`,
  );

/** What is in the stores, by its number there (see `RES_NAME`). */
export const RES_ICON: readonly string[] = [
  // rock
  pic(`<path d="${LUMP}" fill="#8f8d89" ${EDGE}/><path d="M7 8l5 4 7-3M12 12l-1 8" fill="none" stroke="rgba(0,0,0,0.3)"/>`),
  // coal
  pic(`<path d="${LUMP}" fill="#1c1d22" stroke="#8a8c96" stroke-width="1" stroke-linejoin="round"/><path d="M8 9l4 3 6-2" fill="none" stroke="#6a6c78"/>`),
  // iron ore
  pic(`<path d="${LUMP}" fill="#6f6e6c" ${EDGE}/>${DOTS('#d06a3a')}`),
  // iron
  nugget('#dfe5ec', '#b4bdc8', '#87919e', '#626b78', '#454d58', '#d3dae2', '#ffffff'),
  // coins
  pic(`<ellipse cx="12" cy="16" rx="8" ry="4" fill="#b57f0a"/><ellipse cx="12" cy="13" rx="8" ry="4" fill="#d99a12"/><ellipse cx="12" cy="10" rx="8" ry="4" fill="#f6b21a" stroke="#ffe08a" stroke-width="1"/>`),
  // wood
  pic(`<rect x="3" y="8" width="16" height="8" rx="4" fill="#8a6642" ${EDGE}/><circle cx="17" cy="12" r="4" fill="#cfa877" stroke="#6d4f31" stroke-width="1"/><circle cx="17" cy="12" r="1.5" fill="none" stroke="#6d4f31"/>`),
  // torch
  pic(`<path d="M10.5 12h3l-.7 9h-1.6z" fill="#8a6642"/><path d="M12 2c3 3 4.5 5 4.5 7.5a4.5 4.5 0 0 1-9 0c0-2 1-3.2 2-4.2 0 1.2.8 2 1.3 2.2 0-2 .2-3.5 1.2-5.5z" fill="#e8842a" stroke="#ffd27a" stroke-width="0.8"/>`),
  // lantern
  pic(`<path d="M9 7a3 3 0 0 1 6 0" fill="none" stroke="#b9b3a4" stroke-width="1.4"/><rect x="7" y="7" width="10" height="13" rx="2" fill="#3b352c" stroke="#b9b3a4" stroke-width="1"/><rect x="9.5" y="9.5" width="5" height="8" rx="1" fill="#ffd27a"/>`),
  // ladder
  pic(`<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8" fill="none" stroke="#b8946a" stroke-width="2" stroke-linecap="round"/>`),
  // stone
  pic(`<rect x="3" y="6" width="18" height="12" rx="1" fill="#bdb7ab" ${EDGE}/><path d="M3 12h18M12 6v6M8 12v6M16 12v6" fill="none" stroke="#7d776c"/>`),
  // gold ore
  pic(`<path d="${LUMP}" fill="#6f6e6c" ${EDGE}/>${DOTS('#ffd95a')}`),
  // nugget
  nugget('#fff0a0', '#ffd449', '#eeb120', '#bd800f', '#8a5a08', '#ffe391', '#fffbe0'),
  // armour
  pic(`<path d="M5 14a7 7 0 0 1 14 0v4h-4v-4h-2v6h-2v-6H9v4H5z" fill="#8f9aa6" ${EDGE}/>`),
  // shield
  pic(`<path d="${SHIELD}" fill="#6f7c8c" ${EDGE}/><path d="M12 6v12M7.5 10h9" fill="none" stroke="#c3cad3" stroke-width="1.2"/>`),
  // spear
  pic(`<path d="M4 20L15 9" fill="none" stroke="#b59a6c" stroke-width="2" stroke-linecap="round"/><path d="M13.5 6.5L21 3l-3.5 7.5z" fill="#cfd6de" ${EDGE}/>`),
  // mead: a keg on its side
  pic(`<ellipse cx="12" cy="12" rx="8" ry="6.500" fill="#9a6a3c" ${EDGE}/><path d="M7 6.800v10.400M17 6.800v10.400" fill="none" stroke="#3a3530" stroke-width="1.600"/><circle cx="12" cy="12" r="1.300" fill="#f2c94c"/>`),
];

/** The groups of tools, in the order of the menu. */
export const GROUP_ICON: readonly string[] = [
  // dig: a pick
  line('<path d="M4 10c5-5 11-5 16 0M12 6.3L6 20"/>'),
  // blocks: laid blocks
  line('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 12h18M9 5v7M15 12v7"/>'),
  // build: a hammer
  line('<path d="M13.5 3.5l7 7-3 3-7-7zM12 9l-8 8 3 3 8-8"/>'),
  // arms: a shield
  line(`<path d="${SHIELD}"/><path d="M12 7v10M8 11h8"/>`),
  // hold: a door
  line('<path d="M6 21V4h12v17M4 21h16M15 12v2"/>'),
];

/** The buttons. */
export const ICON = {
  crown: line('<path d="M4 18h16l1-10-5 4-4-7-4 7-5-4z"/>'),
  eye: line('<path d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  cut: line('<path d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5"/>'),
  lock: line(`${LOCK}<path d="M8 11V8a4 4 0 0 1 8 0v3"/>`),
  unlock: line(`${LOCK}<path d="M8 11V7a4 4 0 0 1 7.600-1.700"/>`),
  moon: line('<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>'),
  sound: line('<path d="M4 9h4l5-4v14l-5-4H4zM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),
  mute: line('<path d="M4 9h4l5-4v14l-5-4H4zM16.500 9.500l5 5M21.500 9.500l-5 5"/>'),
  folk: line('<circle cx="12" cy="7.500" r="3.500"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8"/>'),
  depth: line('<path d="M12 4v15M6 13l6 6 6-6"/>'),
  hammer: GROUP_ICON[2],
  clock: line('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'),
  save: line('<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>'),
  plus: line('<path d="M12 5v14M5 12h14"/>'),
  axe: line('<path d="M5 20L14.5 8.5M13 4l7 7c-3 2-6 2-8 0s-1-5 1-7z"/>'),
  bin: line('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  mouse: line('<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v3"/>'),
  // those who rob: a hood, and eyes in the dark of it
  bandit: pic('<path d="M12 1.5C7.5 4.5 4.5 8.6 4.5 13.6c0 3 1.2 5.800 3 7.900h9c1.800-2.100 3-4.900 3-7.900 0-5-3-9.100-7.500-12.100z" fill="#8a6848" stroke="#ecd0a4" stroke-width="1.100" stroke-linejoin="round"/><path d="M12 7c-2.800 0-4.700 2.300-4.700 5.400 0 2.700 1.300 5.100 2.700 6.600h4c1.400-1.500 2.700-3.900 2.700-6.600C16.700 9.300 14.800 7 12 7z" fill="#15100c"/><path d="M7.400 13.400h9.200c-.200 2.100-1.300 4.100-2.600 5.600h-4c-1.300-1.500-2.400-3.500-2.600-5.600z" fill="#c2362c"/><circle cx="10" cy="11.200" r="1.100" fill="#ffe9c4"/><circle cx="14" cy="11.200" r="1.100" fill="#ffe9c4"/>'),
  // the small folk of the woods: a green head with long ears
  goblin: pic('<path d="M1.500 6.500l6.300 3-1 4.500zM22.500 6.500l-6.300 3 1 4.500z" fill="#4f7d32" stroke="#b9e08a" stroke-width="0.800" stroke-linejoin="round"/><path d="M12 4.500c3.600 0 5.800 2.600 5.800 6.200 0 4.300-2.600 8.300-5.800 8.300s-5.800-4-5.800-8.300c0-3.600 2.200-6.200 5.800-6.200z" fill="#6a9a40" stroke="#b9e08a" stroke-width="1"/><circle cx="9.800" cy="10.800" r="1.300" fill="#ffe36a"/><circle cx="14.200" cy="10.800" r="1.300" fill="#ffe36a"/><path d="M9.500 15l1.200 1 1.300-1 1.300 1 1.200-1" fill="none" stroke="#1d2a12" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"/>'),
} as const;

/** The tools, each by its name in the menu (see `ToolId`). */
export const TOOL_ICON: Readonly<Record<string, string>> = {
  // digging
  dig: line('<path d="M3 12h11M10 8l4 4-4 4M19 4v16"/>'),
  up: line('<path d="M3 20h5v-5h5v-5h5V5h3"/>'),
  down: line('<path d="M3 5h5v5h5v5h5v5h3"/>'),
  hand: GROUP_ICON[0],
  // building
  block: line('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>'),
  pillar: line('<path d="M6 4h12M6 20h12M9.5 4v16M14.5 4v16"/>'),
  bigpillar: line('<path d="M3 4h18M3 20h18M6.5 4v16M12 4v16M17.5 4v16"/>'),
  stairs: line('<path d="M3 20v-4h5v-4h5V8h5V4h3v16z"/>'),
  // the works
  bench: line('<path d="M3 9h18M5 9v11M19 9v11M5 15h14"/>'),
  furnace: line('<path d="M5 21V9l7-5 7 5v12zM9 21v-5a3 3 0 0 1 6 0v5"/>'),
  market: line('<path d="M3 10l2-5h14l2 5M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 13v7h14v-7"/>'),
  hall2: line('<path d="M2 11l10-7 10 7M5 9.200V20M19 9.200V20M5 12h14M12 4v8M5 16l4-4M19 16l-4-4"/>'),
  hall3: line('<path d="M2 10l10-7 10 7zM5 10v8M9.500 10v8M14.500 10v8M19 10v8M3 18h18v3H3z"/>'),
  yard: line('<rect x="3" y="12" width="8" height="8"/><rect x="13" y="12" width="8" height="8"/><rect x="8" y="4" width="8" height="8"/>'),
  gate: line('<path d="M4 21V11a8 8 0 0 1 16 0v10M12 3v18M3 21h18"/>'),
  kiln: line('<path d="M4 21v-7a8 8 0 0 1 16 0v7zM9 21v-4h6v4"/>'),
  // the stone furnace drawn out to three mouths, with the great chimney over the middle one
  bigkiln: line('<path d="M1.500 21v-6.500a5 5 0 0 1 5-5H9V4h6v5.500h2.500a5 5 0 0 1 5 5V21zM8 4h8M4.500 21v-3h3v3M10 21v-4.500h4V21M16.500 21v-3h3v3"/>'),
  goldforge: line('<path d="M6 9h12l-2 11H8zM4 9h16M10 3c0 1.5 1 1.5 1 3M14 3c0 1.5-1 1.5-1 3"/>'),
  mint: line('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'),
  // what is placed
  torch: RES_ICON[6],
  lantern: RES_ICON[7],
  ladder: RES_ICON[8],
  // a bowl of fire on its foot
  brazier: pic('<path d="M12 2.500c2.400 2.200 3.600 3.900 3.600 5.900a3.600 3.600 0 0 1-7.200 0c0-1.600.800-2.600 1.600-3.400 0 1 .600 1.600 1 1.800 0-1.600.200-2.800 1-4.300z" fill="#e8842a" stroke="#ffd27a" stroke-width="0.800" stroke-linejoin="round"/><path d="M3.500 11h17c0 3.600-3.600 6-8.500 6s-8.500-2.400-8.500-6z" fill="#2b2c31" stroke="#8a8c96" stroke-width="1" stroke-linejoin="round"/><path d="M10.500 17h3l.800 3h-4.600z" fill="#2b2c31" stroke="#8a8c96" stroke-width="1" stroke-linejoin="round"/><path d="M7.500 21h9" fill="none" stroke="#8a8c96" stroke-width="1.600" stroke-linecap="round"/>'),
  // a lift: a head frame, a rope, and the cage on it
  hoist: line('<path d="M5 21V4h14v17M3 4h18M12 4v6M8 10h8v7H8z"/>'),
  meet: line('<path d="M5 7h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM15 10h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/>'),
  // clearing
  remove: line('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  cancel: line('<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>'),
  // gathering
  fell: line('<path d="M5 20L14.5 8.5M13 4l7 7c-3 2-6 2-8 0s-1-5 1-7z"/>'),
  // arms
  smithy: line('<path d="M4 8h13a4 4 0 0 0 4-1v2c-1 3-4 4-7 4v3h3v3H7v-3h3v-3C7 13 5 11 4 8z"/>'),
  rack: line('<path d="M3 20h18M6 20V5M18 20V5M6 9h12M10 9v8M14 9v8"/>'),
  kingrack: ICON.crown,
  // the hold
  hoard: line('<path d="M4 10a8 5 0 0 1 16 0v9H4zM4 12h16M12 11v4"/>'),
  door: line('<path d="M6 21V4h12v17M4 21h16M15 12v2"/>'),
  ingate: line('<path d="M4 21V4h16v17M2 21h20M12 4v17M9.5 12v2M14.5 12v2"/>'),
  // a gate of iron plate: its rivets
  irongate: line('<path d="M4 21V4h16v17M2 21h20M12 4v17M7 8h.01M7 16h.01M17 8h.01M17 16h.01M9.5 12v2M14.5 12v2"/>'),
  // a battlement: teeth along the top of a wall
  crenel: line('<path d="M3 20V9h4v4h3V9h4v4h3V9h4v11z"/>'),
  // a guard stand: a halberd upright on its foot
  guard: line('<path d="M12 21V3M8 21h8M12 5c3 0 5 2 5 5-2-1-3.500-1.500-5-1.500M12 6L9 8.500"/>'),
  // a crossbow stand: a crossbow, its bow uppermost and its string drawn
  xbow: line('<path d="M12 3v18M4 9c5-5 11-5 16 0M4 9l8 6 8-6M9.500 21h5"/>'),
};

/** The smaller menus within a group, each by what it is called by (see `ToolSub`). */
export const SUB_ICON: Readonly<Record<string, string>> = {
  furnace: TOOL_ICON.furnace,
  light: line('<circle cx="12" cy="12" r="3.500"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>'),
  treasury: RES_ICON[4],
  gates: TOOL_ICON.gate,
  market: TOOL_ICON.market,
};
