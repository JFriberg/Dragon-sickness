// The one colour of dressed stone: blocks, stairs, pillars, benches and fences are all cut from it.
// Blocks are drawn with the rock, everything else as a model, and both take their colour from here.
// It is the dark grey of the rock the gate is cut in - a shade lighter and a shade cooler, so that what
// has been built can still be told from what has only been dug.
export const DRESSED = 0x5f5e5d;
/** The same stone as it lies in a stockpile or on the floor: three tones of it, for blocks laid in courses. */
export const DRESSED_TONES = [0x5a5958, 0x686766, 0x4f4e4d];
/**
 * Stone that has been through the furnace: the pale stone that everything was built of before there was
 * rock to build of as well. What is built of it is the same piece, this much lighter.
 */
export const FINE_STONE = 0xbdb7ab;
