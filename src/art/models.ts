// Shapes made in Blender (`art/blender`), read from the files its scripts write: `models/<name>.bin`.
//
// A part read here is what `kit.ts` makes of a part built in code - places, normals, colours and the three
// values of the skin, three corners to a triangle - so that whatever draws the one draws the other. The files
// are fetched once, before anything is drawn; a part that is not there (the file did not come, or has no part
// of that name) is built in code as it always was.
import * as THREE from 'three';
import type { Geo } from './kit';
// Every file of models there is: the address of each, as the build names it. (Outside the build - where the
// simulation is run by itself and nothing is drawn - there are none, and everything is as it is built in code.)
function found(): Record<string, string> {
  try {
    return import.meta.glob('./models/*.bin', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
  } catch {
    return {};
  }
}
const FILES: Record<string, string> = Object.fromEntries(Object.entries(found()).map(([path, url]) => [path.slice('./models/'.length, -'.bin'.length), url]));

interface PartHead {
  name: string;
  verts: number;
  tris: number;
  min: [number, number, number];
  size: [number, number, number];
  pos: number;
  nor: number;
  col: number;
  surf: number;
  idx: number;
  wide: boolean;
}

const read = new Map<string, Map<string, Geo>>();

/** sRGB, as the file keeps a colour, to the linear light the vertices carry. */
const LIN = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function parse(buf: ArrayBuffer): Map<string, Geo> {
  const out = new Map<string, Geo>();
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x314d5344) throw new Error('not a model file'); // 'DSM1'
  const headLen = dv.getUint32(4, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, headLen))) as { parts: PartHead[] };
  const base = 8 + headLen;
  for (const p of head.parts) {
    const qp = new Uint16Array(buf, base + p.pos, p.verts * 3);
    const qn = new Int8Array(buf, base + p.nor, p.verts * 3);
    const qc = new Uint8Array(buf, base + p.col, p.verts * 3);
    const qs = new Uint8Array(buf, base + p.surf, p.verts * 3);
    const idx = p.wide ? new Uint32Array(buf, base + p.idx, p.tris * 3) : new Uint16Array(buf, base + p.idx, p.tris * 3);
    const n = p.tris * 3;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), surf = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = idx[i] * 3, o = i * 3;
      for (let k = 0; k < 3; k++) {
        pos[o + k] = p.min[k] + (qp[v + k] / 65535) * p.size[k];
        nor[o + k] = qn[v + k] / 127;
        col[o + k] = LIN[qc[v + k]];
      }
      surf[o] = qs[v] / 255;
      surf[o + 1] = qs[v + 1] / 255;
      surf[o + 2] = qs[v + 2] / 63.75;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('surf', new THREE.BufferAttribute(surf, 3));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    g.userData.tris = p.tris;
    g.userData.smooth = true;
    out.set(p.name, g);
  }
  return out;
}

/** How big a file of models is taken to be, until the server has said: bytes. */
const FILE_GUESS = 800e3;
/** A file that comes packed is taken to unpack to so many times what was sent. */
const UNPACKS = 2;

/**
 * Fetch every file of models. Nothing that fails here stops the game: what is missing is built in code.
 * `heard` is told how much of it all has come, 0 to 1 - by the bytes, where the server says how many there are.
 */
export async function loadModels(heard?: (part: number) => void): Promise<void> {
  const files = Object.entries(FILES);
  const got = new Float64Array(files.length), all = new Float64Array(files.length).fill(FILE_GUESS);
  const tell = (): void => {
    let g = 0, a = 0;
    for (let i = 0; i < files.length; i++) {
      g += Math.min(got[i], all[i]);
      a += all[i];
    }
    heard?.(a > 0 ? g / a : 1);
  };
  await Promise.all(
    files.map(async ([name, url], i) => {
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error(String(r.status));
        const len = Number(r.headers.get('content-length') ?? 0);
        const packed = !!r.headers.get('content-encoding');
        if (len > 0) all[i] = len;
        let buf: ArrayBuffer;
        if (r.body) {
          // Piece by piece, so that it can be said how far along it is.
          const rd = r.body.getReader();
          const pieces: Uint8Array[] = [];
          let n = 0;
          for (;;) {
            const { done, value } = await rd.read();
            if (done) break;
            pieces.push(value);
            n += value.length;
            // (All but the last of it: that is for the reading of what came.)
            got[i] = Math.min(all[i] * 0.94, packed || len <= 0 ? n / UNPACKS : n);
            tell();
          }
          const bytes = new Uint8Array(n);
          let at = 0;
          for (const p of pieces) {
            bytes.set(p, at);
            at += p.length;
          }
          buf = bytes.buffer;
        } else buf = await r.arrayBuffer();
        read.set(name, parse(buf));
      } catch (e) {
        console.warn(`models: ${name} could not be read (${String(e)}); it is built in code instead`);
      }
      got[i] = all[i];
      tell();
    }),
  );
}

/**
 * A part made in Blender, or `otherwise` when there is none of that name. Each asking gets a copy of its own:
 * what is built in code is new each time it is built, and is turned, moved and painted in place by those who use it.
 */
export function made(file: string, part: string, otherwise: Geo | (() => Geo)): Geo {
  // (What is built in code is built only where it is wanted: given as a way of building it, it costs nothing otherwise.)
  return read.get(file)?.get(part)?.clone() ?? (typeof otherwise === 'function' ? otherwise() : otherwise);
}

/** The same, for a part that nothing is built in place of: a copy of it, or nothing. */
export function partOf(file: string, part: string): Geo | null {
  return read.get(file)?.get(part)?.clone() ?? null;
}
