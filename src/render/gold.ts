// How gold is drawn: the shine of it, and the great pile about the treasury chest.
//
// The pile has one surface, which the rules work out (`src/sim/heap.ts`). Here that surface is handed to the
// graphics card as a small picture of heights, and all that is drawn of the pile stands on it: the body, which
// shows closely packed coin; on that the coins one sees as coins, some hundred to a cell, each in a place of its
// own for good, lying to the slope as the slope is there; what has rolled off on to the floor; the cups and crowns
// that come to light as it grows; and points of light. Nothing of that is made again when the pile grows. It is
// lifted with the picture, by as little as the pile has grown - so that a pile of any size at all is a pile of its
// own, and there is no step from the one to the next.
//
// Gold has hardly a colour of its own but for what it mirrors. So for each place on it there is worked out what it
// would mirror: the lamps near by, where they are; the king's light; the sun; a hall that is bright above and dark
// below; and other gold.
import * as THREE from 'three';
import { HEAP, type GoldHeap } from '../sim/heap';
import type { World } from '../sim/world';
import { SOLID, LANTERN, TORCH, FIRE, isVoid } from '../sim/blocks';
import { LAMP_MAX, SKY_MAX, coldOf, skyOf, warmOf } from '../sim/world';
import { COMMON, FINISH_FN, LIGHT_FN, U } from './shaders';
import type { Quality } from './stage';
import type { Geo } from '../art/kit';
import { TREASURY } from '../art/hoard';

/** So many lamps near the gold are mirrored in it, the nearest and brightest. */
const LAMPS = 6;
/** The picture of packed coin covers so much floor, in cells, and goes over and over. */
const TILE = 2.4;
/** How high the coin in that picture lies, from the lowest to the highest. */
const TILE_UP = 0.11;
/** Coins to a cell of the pile, at the most. */
const DENSE = 118;
/** As `COIN_R` in `src/art/hoard.ts`. */
const COIN_R = 0.058;
/** So many coins about the chest lie there one by one, each to be seen, before they are a heap. */
const FIRST = 220;

/** What is drawn of it at each quality: coins to a cell, as a part of the most; within how far they are drawn struck, and with a rim; how fine the picture of packed coin is; and how many lamps are mirrored in it. */
const LOOK: Record<Quality, { dense: number; near: number; mid: number; tile: number; lamps: number }> = {
  low: { dense: 0.5, near: 0, mid: 2.2, tile: 512, lamps: 2 },
  medium: { dense: 0.85, near: 1.5, mid: 4, tile: 1024, lamps: 4 },
  high: { dense: 1, near: 2.4, mid: 6, tile: 2048, lamps: LAMPS },
};
/** How many lamps are mirrored in it. */
let lampsMost = LAMPS;

const G = {
  /** Where each lamp is, and how bright. */
  uLamps: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, 0, 0, 0)) },
  /** The pile: how high, how steep each way, and how far inside its foot; and the light on it. */
  uField: { value: null as THREE.DataTexture | null },
  uLitMap: { value: null as THREE.DataTexture | null },
  /** The corner of it, its floor, and points of it to a cell. */
  uHeap: { value: new THREE.Vector4(0, 0, 0, 1) },
  uTile: { value: null as THREE.Texture | null },
};

// ---- the shine ---------------------------------------------------------------------------------------------

const GOLD_FN = /* glsl */ `
uniform vec4 uLamps[${LAMPS}];
// The three lights at a place, as strong as they are there: the sky, fire - fixed or carried past - and crystal.
vec3 lights(vec3 lit, vec3 n, vec3 world) {
  vec3 c = curve(lit);
  float lamp = curve(vec3(carried(world + n * 0.5))).x * (1.0 - 0.9 * c.x * uDay);
  c.y = max(c.y, lamp) * (1.0 + 0.035 * sin(uTime * 11.0 + world.x * 0.7 + world.z * 0.9) + 0.025 * sin(uTime * 17.3 + world.y));
  return c;
}
// The gold itself: what it makes of white light.
const vec3 GOLD = vec3(1.0, 0.665, 0.185);
// What there is to be mirrored in a hall besides its lamps: lit stone, arches, and the dark between them, each in its
// own direction. It is why of two coins side by side, lying a little differently, the one is bright and the other dark.
float hall(vec3 r) {
  float a = sin(r.x * 5.3 + 1.3) * sin(r.z * 4.9 + 0.6) + 0.55 * sin(r.x * 9.7 - r.z * 8.3 + 2.1) + 0.35 * sin(r.y * 13.0 + r.x * 4.0);
  return smoothstep(-0.9, 1.35, a);
}
// What a piece of metal gives back to the eye. n: how it lies; v: where the eye is from it; c: the lights there; alb:
// its colour; shade: how deep among other gold it lies, 0..1 for not at all; rough: how dull.
vec3 shine(vec3 n, vec3 v, vec3 w, vec3 c, vec3 alb, float shade, float rough) {
  vec3 r = reflect(-v, n);
  float nv = max(dot(n, v), 0.0);
  // Firelight, with less of its red than it gives stone: gold in it is to be gold, and not copper.
  vec3 warm = mix(uWarm, vec3(1.0, 0.93, 0.78) * dot(uWarm, vec3(0.36, 0.52, 0.12)), 0.62);
  float up = r.y * 0.5 + 0.5;
  // The hall: lit above, darker towards the floor.
  float there = hall(r);
  there = mix(there, 0.42, smoothstep(0.4, 0.8, rough));
  float dome = mix(0.16, 0.62, smoothstep(0.3, 1.0, up)) * mix(0.34, 2.5, there * there);
  vec3 e = c.y * warm * dome;
  e += c.x * (uSkyAmb * mix(0.35, 1.5, up) + uSun * (0.16 + 0.3 * max(dot(n, uSunDir), 0.0))) * mix(0.7, 1.5, there);
  e += c.z * uCold * mix(0.14, 0.62, up) * mix(0.5, 1.9, there);
  e += uAmbient * 2.0;
  float tight = mix(150.0, 26.0, rough), peak = mix(6.5, 1.5, rough);
  // The sun.
  e += c.x * uSun * pow(max(dot(r, uSunDir), 0.0), tight) * peak * 0.9;
  // Each lamp: a broad glow, and the flame itself.
  for (int i = 0; i < ${LAMPS}; i++) {
    if (uLamps[i].w <= 0.0) break;
    vec3 l = uLamps[i].xyz - w;
    float d2 = dot(l, l);
    l *= inversesqrt(max(d2, 0.01));
    float a = uLamps[i].w / (1.0 + d2 * 0.035);
    float m = max(dot(r, l), 0.0);
    float face = smoothstep(-0.15, 0.45, dot(n, l));
    e += c.y * warm * a * face * (pow(m, 4.0) * 0.55 + pow(m, 18.0) * 0.9 + pow(m, tight) * peak);
  }
  // And where there is none to be seen, still something bright, somewhere up in the hall.
  e += c.y * warm * pow(max(dot(r, normalize(vec3(0.42, 0.78, 0.46))), 0.0), tight * 0.5) * peak * 0.22;
  // The light in the king's hand, or that goes with the eye.
  vec3 tw = uWisp.xyz - w;
  float wd = length(tw);
  float wf = max(0.0, 1.0 - wd / max(uWisp.w, 0.001));
  tw /= max(wd, 0.001);
  float wm = max(dot(r, tw), 0.0);
  // (It comes from where the eye is, and would fill in every shade there is: so it is caught by what lies square to it, and little by the rest.)
  vec3 held = mix(uWispCol, vec3(1.0, 0.86, 0.6) * dot(uWispCol, vec3(0.4, 0.5, 0.1)), 0.75) * 2.1;
  e += held * min(wf * wf, 0.62) * step(0.001, uWisp.w) * ((0.05 + 0.13 * max(dot(n, tw), 0.0)) * mix(0.3, 2.2, there * there) + pow(wm, 9.0) * 0.34 + pow(wm, tight) * peak * 0.5);
  // At a glancing angle a mirror is a mirror, whatever it is made of.
  float gl = 1.0 - nv;
  float g2 = gl * gl;
  vec3 f = alb + (vec3(1.0, 0.94, 0.8) - alb) * g2 * g2 * gl * 0.55;
  // What looks down looks at more gold: that is lit as this is, and twice gold is deeper gold.
  vec3 own = alb * alb * (c.y * warm * 0.42 + c.x * (uSun * 0.3 + uSkyAmb * 0.5) + c.z * uCold * 0.3);
  vec3 col = f * e + own * smoothstep(0.62, 0.1, up);
  // Down between the coins it is dark, and what light gets there has been from gold to gold.
  col *= mix(vec3(0.16, 0.085, 0.03), vec3(1.0), clamp(shade, 0.0, 1.0));
  // And gold that is not in the light is amber, never grey or green - so long as it is gold, and not steel.
  float yellow = smoothstep(0.25, 0.6, 1.0 - alb.b / max(alb.r, 0.01));
  float bright = dot(col, vec3(0.4, 0.5, 0.1));
  return col * mix(vec3(1.0), mix(vec3(1.2, 0.92, 0.5), vec3(1.1, 1.06, 0.98), smoothstep(0.02, 0.42, bright)), yellow);
}
`;

const FIELD_FN = /* glsl */ `
uniform highp sampler2D uField;
uniform sampler2D uLitMap;
uniform vec4 uHeap;
// The pile at a place: how high it lies, how steep along x and along z, and how far inside its foot that is (less than nothing: outside).
vec4 field(vec2 xz) {
  vec2 p = (xz - uHeap.xy) * uHeap.w;
  ivec2 most = textureSize(uField, 0) - 2;
  p = clamp(p, vec2(0.0), vec2(most) + 0.999);
  ivec2 i = ivec2(floor(p));
  vec2 f = p - vec2(i);
  vec4 a = mix(texelFetch(uField, i, 0), texelFetch(uField, i + ivec2(1, 0), 0), f.x);
  vec4 b = mix(texelFetch(uField, i + ivec2(0, 1), 0), texelFetch(uField, i + ivec2(1, 1), 0), f.x);
  return mix(a, b, f.y);
}
vec3 litThere(vec2 xz) {
  return textureLod(uLitMap, ((xz - uHeap.xy) * uHeap.w + 0.5) / vec2(textureSize(uLitMap, 0)), 0.0).rgb;
}
`;

// ---- the body of the pile ------------------------------------------------------------------------------------

const BODY_VERT = /* glsl */ `
${COMMON}
in vec3 position;
// The place on the pile a point goes by: its own, but for the edges that reach a little way into the rock.
in vec2 aAt;
uniform mat4 viewMatrix, projectionMatrix;
${LIGHT_FN}
${FIELD_FN}
out vec3 vW;
out vec3 vC;
out vec3 vN;
out float vHigh;
out float vDist;
${GOLD_FN}
void main() {
  vec4 f = field(aAt);
  vec3 w = vec3(position.x, uHeap.z + f.x - 0.014, position.z);
  vN = normalize(vec3(-f.y, 1.0, -f.z));
  vC = lights(litThere(aAt), vN, w);
  vHigh = f.x;
  vW = w;
  vec4 mv = viewMatrix * vec4(w, 1.0);
  vDist = length(mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const BODY_FRAG = /* glsl */ `
${COMMON}
in vec3 vW;
in vec3 vC;
in vec3 vN;
in float vHigh;
in float vDist;
uniform sampler2D uTile;
uniform vec3 cameraPosition;
out vec4 outColor;
${LIGHT_FN}
${FINISH_FN}
${GOLD_FN}
void main() {
  if (vW.y > uCut + 0.002 || vHigh < 0.002) discard;
  vec3 n = normalize(vN);
  vec3 v = normalize(cameraPosition - vW);
  // The coin in the picture stands up out of it: what is seen of a place is moved by how high that place is.
  vec2 uv = vW.xz / ${TILE.toFixed(1)};
  float near = clamp(1.0 - vDist / 14.0, 0.0, 1.0);
  float h0 = texture(uTile, uv).b;
  vec2 to = v.xz / max(dot(v, n), 0.35);
  uv += to * (h0 - 0.72) * ${(TILE_UP / TILE).toFixed(4)} * 0.6 * near;
  vec4 t = texture(uTile, uv);
  // At its foot it runs out in single coins, which are drawn one by one: there is none of this.
  if (vHigh < 0.026 + (1.0 - t.b) * 0.045) discard;
  vec2 q = t.rg * 2.0 - 1.0;
  vec3 tn = vec3(q.x, sqrt(max(0.05, 1.0 - dot(q, q))), q.y);
  // Laid to the slope.
  vec3 tx = normalize(vec3(n.y, -n.x, 0.0)), tz = cross(tx, n);
  vec3 m = normalize(tx * tn.x + n * tn.y + tz * tn.z);
  // Far off, what the picture can no longer show of how each coin lies makes the whole of it duller.
  float rough = mix(0.34, 0.8, smoothstep(6.0, 40.0, vDist));
  // (It lies under the coins that are drawn one by one, and in their shade.)
  vec3 col = shine(m, v, vW, vC, GOLD, t.a * 0.86, rough);
  outColor = vec4(finish(fogged(col, vDist)), 1.0);
}
`;

// ---- the coins on it --------------------------------------------------------------------------------------------

const COIN_VERT = /* glsl */ `
${COMMON}
in vec3 position, normal, color, surf;
// Where it lies; what it is by chance; and how soon it is left out where there is less gold.
in vec4 iAt;
uniform mat4 viewMatrix, projectionMatrix;
${LIGHT_FN}
${FIELD_FN}
out vec3 vW;
out vec3 vC;
out vec3 vN;
out vec3 vAlb;
out vec2 vShade;
out float vDist;
${GOLD_FN}
float chance(float a, float b) { return fract(sin(a * 127.1 + b * 311.7) * 43758.5453); }
void main() {
  vec4 f = field(iAt.xy);
  float s = iAt.z;
  // On the pile: as close as it is thick. Off it: one here and there that has rolled, the fewer the further.
  float on = smoothstep(0.002, 0.034, f.x);
  float off = f.w > -1.4 ? 0.085 * exp(min(f.w, 0.0) * 4.2) : 0.0;
  if (iAt.w > max(on, off)) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec3 n = normalize(vec3(-f.y, 1.0, -f.z));
  float thick = smoothstep(0.01, 0.09, f.x);
  // How it lies: turned any way, most of them nearly flat to the slope, some cocked up, a few on their edge.
  float yaw = chance(s, 1.0) * 6.2832, lean = chance(s, 2.0) * 6.2832, k = chance(s, 3.0);
  float tilt = (k * k * 0.62 + step(0.93, k) * (0.35 + 0.5 * chance(s, 4.0))) * thick;
  vec3 ax = vec3(cos(lean), 0.0, sin(lean));
  // First turned about the upright, then leant, then laid to the slope.
  float cy = cos(yaw), sy = sin(yaw);
  mat3 spin = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
  float ct = cos(tilt), st = sin(tilt);
  mat3 leaned = mat3(
    ct + ax.x * ax.x * (1.0 - ct), ax.z * st, ax.x * ax.z * (1.0 - ct),
    -ax.z * st, ct, ax.x * st,
    ax.x * ax.z * (1.0 - ct), -ax.x * st, ct + ax.z * ax.z * (1.0 - ct));
  vec3 tx = normalize(vec3(n.y, -n.x, 0.0)), tz = cross(tx, n);
  mat3 m = mat3(tx, n, tz) * leaned * spin;
  // Sunk in the rest of it, by as much as it leans.
  float lift = st * ${(COIN_R * 0.5).toFixed(4)} - 0.007 * thick + chance(s, 5.0) * 0.011 * thick;
  vec3 local = m * position;
  vec3 w = vec3(iAt.x, uHeap.z + max(f.x - 0.018 * (1.0 - thick), 0.0) + chance(s, 9.0) * 0.011 * (1.0 - thick), iAt.y) + n * lift + local;
  w.y = max(w.y, uHeap.z + 0.001 + position.y * 0.5);
  vN = m * normal;
  // No two are quite the same gold: some are pale, some red, some worn dull.
  float c = chance(s, 6.0);
  vAlb = GOLD * mix(vec3(1.0), c < 0.5 ? vec3(1.0, 1.07, 1.3) : vec3(1.0, 0.88, 0.72), abs(c - 0.5) * 1.5) * mix(0.86, 1.06, chance(s, 7.0));
  // (What is painted on it is shade: down by the rim, and about what is struck on it.)
  float deep = clamp(color.r * 1.12, 0.0, 1.0);
  // Dark where it goes down among the others.
  float stand = dot(local, n) + lift;
  vShade = vec2(deep * mix(1.0, mix(0.3, 1.0, smoothstep(-0.02, 0.02, stand)), thick), surf.x * 0.8 + 0.2 * chance(s, 8.0));
  vC = lights(litThere(iAt.xy), n, w);
  vW = w;
  vec4 mv = viewMatrix * vec4(w, 1.0);
  vDist = length(mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const COIN_FRAG = /* glsl */ `
${COMMON}
in vec3 vW;
in vec3 vC;
in vec3 vN;
in vec3 vAlb;
in vec2 vShade;
in float vDist;
uniform vec3 cameraPosition;
out vec4 outColor;
${LIGHT_FN}
${FINISH_FN}
${GOLD_FN}
void main() {
  if (vW.y > uCut + 0.002) discard;
  vec3 v = normalize(cameraPosition - vW);
  float rough = mix(vShade.y, 0.75, smoothstep(8.0, 45.0, vDist));
  outColor = vec4(finish(fogged(shine(normalize(vN), v, vW, vC, vAlb, vShade.x, rough), vDist)), 1.0);
}
`;

// ---- gold that is not of the pile: a model, each copy of it with its place and its light ---------------------------

const THING_VERT = /* glsl */ `
${COMMON}
in vec3 position, normal, color, surf;
in mat4 instanceMatrix;
in vec3 instanceColor;
in vec3 iLit;
uniform mat4 viewMatrix, projectionMatrix;
${LIGHT_FN}
out vec3 vW;
out vec3 vC;
out vec3 vN;
out vec3 vAlb;
out vec3 vPlain;
out vec3 vSurf;
out float vDist;
${GOLD_FN}
void main() {
  vec4 w = instanceMatrix * vec4(position, 1.0);
  vN = normalize(mat3(instanceMatrix) * normal);
  vAlb = color * instanceColor;
  vSurf = surf;
  vC = lights(iLit, vN, w.xyz);
  // What is not metal - the wood of a chest - is lit as any other thing is.
  vPlain = lightAt(iLit, vN, w.xyz);
  vW = w.xyz;
  vec4 mv = viewMatrix * w;
  vDist = length(mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const THING_FRAG = /* glsl */ `
${COMMON}
in vec3 vW;
in vec3 vC;
in vec3 vN;
in vec3 vAlb;
in vec3 vPlain;
in vec3 vSurf;
in float vDist;
uniform vec3 cameraPosition;
out vec4 outColor;
${LIGHT_FN}
${FINISH_FN}
${GOLD_FN}
void main() {
  if (vW.y > uCut + 0.002) discard;
  vec3 v = normalize(cameraPosition - vW);
  float metal = smoothstep(0.3, 0.8, vSurf.y);
  vec3 col = vAlb * vPlain;
  if (metal > 0.0) {
    // (The shade that was worked into the colour of a model is shade, and not the colour of the metal.)
    float top = max(vAlb.r, max(vAlb.g, vAlb.b));
    float shade = clamp(top * 1.25, 0.0, 1.0);
    vec3 alb = vAlb / max(top, 0.02);
    float grey = 1.0 - smoothstep(0.1, 0.45, 1.0 - min(alb.r, min(alb.g, alb.b)) / max(alb.r, 0.01));
    // (Whatever is yellow is the same gold.)
    alb = mix(mix(alb, GOLD, 0.72), alb, grey);
    alb *= mix(1.0, clamp(top * 1.4, 0.12, 0.8), grey);
    col = mix(col, shine(normalize(vN), v, vW, vC, alb, mix(shade, 1.0, grey), vSurf.x), metal);
  }
  // A cut stone is lit from within by whatever falls on it.
  float glow = vSurf.z * (1.0 - metal);
  if (glow > 0.01) {
    vec3 r = reflect(-v, normalize(vN));
    float l = dot(vC, vec3(0.9, 0.7, 0.6));
    float in2 = pow(max(dot(refract(-v, normalize(vN), 0.62), normalize(vec3(-0.3, -0.5, -0.4))), 0.0), 3.0);
    col = vAlb * (0.12 + l * (0.35 + 1.5 * in2)) * glow + vec3(1.0, 0.95, 0.85) * l * pow(max(r.y, 0.0), 14.0) * 0.9;
  }
  outColor = vec4(finish(fogged(col, vDist)), 1.0);
}
`;

// ---- points of light ---------------------------------------------------------------------------------------------------

const GLINT_VERT = /* glsl */ `
${COMMON}
in vec3 position;
in vec4 iAt;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 cameraPosition;
${LIGHT_FN}
${FIELD_FN}
out vec2 vP;
out vec3 vCol;
${GOLD_FN}
void main() {
  vec4 f = field(iAt.xy);
  vec3 w = vec3(iAt.x, uHeap.z + f.x + 0.02, iAt.y);
  vec3 to = cameraPosition - w;
  float d = length(to);
  // Each has a way it looks: it flares when the eye comes into that, and goes out when it leaves - and a little of itself, as a flame flickers.
  float a = iAt.z * 57.0 + uTime * (0.25 + 0.3 * iAt.w) + dot(normalize(to), vec3(9.0, 7.0, 11.0)) * 3.0;
  float flare = pow(max(sin(a), 0.0), 26.0);
  vec3 c = lights(litThere(iAt.xy), vec3(0.0, 1.0, 0.0), w);
  float l = clamp(c.y * 1.3 + c.x + c.z * 0.5, 0.0, 1.0);
  if (f.x < 0.05 || flare * l < 0.03 || w.y > uCut || d < 0.6) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vP = position.xy;
  vCol = vec3(1.0, 0.86, 0.5) * flare * l * exp(-d * uFogDen);
  vec4 mv = viewMatrix * vec4(w, 1.0);
  mv.xy += position.xy * (0.035 + 0.0085 * min(d, 30.0)) * (0.5 + 0.7 * flare);
  // (Before the coins it is among, and not cut in half by them.)
  mv.xyz *= 1.0 - 0.07 / max(d, 0.2);
  gl_Position = projectionMatrix * mv;
}
`;

const GLINT_FRAG = /* glsl */ `
precision highp float;
in vec2 vP;
in vec3 vCol;
out vec4 outColor;
void main() {
  vec2 p = abs(vP);
  float r = length(p);
  // Four thin rays and a small round heart.
  float ray = max(0.0, 1.0 - p.x * 1.02 - p.y * 16.0) + max(0.0, 1.0 - p.y * 1.02 - p.x * 16.0);
  float a = ray * 0.75 + pow(max(0.0, 1.0 - r * 1.7), 4.0) * 1.1;
  if (a < 0.004) discard;
  outColor = vec4(pow(vCol, vec3(0.6)) * a, 1.0);
}
`;

const raw = (vert: string, frag: string, more: Partial<THREE.ShaderMaterialParameters> = {}): THREE.RawShaderMaterial =>
  new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...G }, vertexShader: vert, fragmentShader: frag, ...more });

/** What any model of gold is drawn with, many copies at a time: loose coin, what is in the chest, the chest itself. */
export const goldMaterial = (): THREE.RawShaderMaterial => raw(THING_VERT, THING_FRAG);

// ---- the picture of packed coin ------------------------------------------------------------------------------------------

const TILE_VERT = /* glsl */ `
precision highp float;
in vec3 position, normal, color;
in mat4 instanceMatrix;
uniform mat4 projectionMatrix, viewMatrix;
out vec3 vN;
out float vUp;
out float vTone;
void main() {
  vec4 w = instanceMatrix * vec4(position, 1.0);
  vN = mat3(instanceMatrix) * normal;
  vUp = w.y / ${TILE_UP.toFixed(3)};
  vTone = clamp(max(color.r, max(color.g, color.b)) * 1.08, 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;
const TILE_FRAG = /* glsl */ `
precision highp float;
in vec3 vN;
in float vUp;
in float vTone;
out vec4 outColor;
void main() {
  vec3 n = normalize(vN);
  outColor = vec4(n.xz * 0.5 + 0.5, clamp(vUp, 0.0, 1.0), vTone);
}
`;
const FULL_VERT = /* glsl */ `
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;
/** What lies deeper than what is round it is in its shade. */
const SHADE_FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
uniform sampler2D uSrc;
out vec4 outColor;
void main() {
  vec4 t = texture(uSrc, vUv);
  float shut = 0.0, all = 0.0;
  for (int i = 0; i < 40; i++) {
    float k = (float(i) + 0.5) / 40.0, a = float(i) * 2.399963;
    float r = sqrt(k) * 0.062;
    float h = texture(uSrc, vUv + vec2(cos(a), sin(a)) * r / ${TILE.toFixed(1)}).b;
    float rise = (h - t.b) * ${TILE_UP.toFixed(3)};
    float wt = 1.0 - k * 0.6;
    shut += wt * clamp(rise / (r * 0.9 + 0.006), 0.0, 1.0);
    all += wt;
  }
  float open = 1.0 - shut / all;
  outColor = vec4(t.rgb, t.a * clamp(open * open * 1.25 - 0.08, 0.06, 1.0));
}
`;

let tileOf: THREE.WebGLRenderer | null = null;
let tileTex: THREE.Texture | null = null;

/** Takes the picture of packed coin: coin on coin, lying anyhow, looked down on from straight above. It goes on from edge to edge. Once. */
function takeTile(renderer: THREE.WebGLRenderer, coins: readonly Geo[], size: number): void {
  if (tileOf === renderer && tileTex) {
    G.uTile.value = tileTex;
    return;
  }
  let seed = 7;
  const rnd = (): number => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return ((seed >>> 8) & 0xffff) / 65536;
  };
  const scene = new THREE.Scene();
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: TILE_VERT, fragmentShader: TILE_FRAG, side: THREE.DoubleSide });
  const n = Math.round(TILE * TILE * 430);
  const places: THREE.Matrix4[][] = coins.map(() => []);
  const e = new THREE.Euler(), m = new THREE.Matrix4(), t = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    // From the lowest up, evenly over the whole of it.
    const k = i / n, x = ((i * 0.7548776662) % 1) * TILE, z = ((i * 0.5698402910) % 1) * TILE;
    const a = rnd() * 6.283, edge = rnd() < 0.09;
    const tilt = edge ? 0.7 + rnd() * 0.45 : rnd() * rnd() * 0.72;
    e.set(Math.cos(a) * tilt, 0, Math.sin(a) * tilt, 'XZY');
    m.makeRotationFromEuler(e).multiply(t.makeRotationY(rnd() * 6.283));
    const y = 0.004 + k * 0.062 + (edge ? 0.006 : 0);
    const which = Math.floor(rnd() * coins.length);
    // Over the edge on one side it comes in again on the other.
    for (const dx of x < 0.07 ? [0, TILE] : x > TILE - 0.07 ? [0, -TILE] : [0]) for (const dz of z < 0.07 ? [0, TILE] : z > TILE - 0.07 ? [0, -TILE] : [0]) {
      places[which].push(m.clone().setPosition(x + dx, y, z + dz));
    }
  }
  const made: THREE.InstancedMesh[] = [];
  coins.forEach((geo, i) => {
    const im = new THREE.InstancedMesh(geo, mat, places[i].length);
    places[i].forEach((p, j) => im.setMatrixAt(j, p));
    im.frustumCulled = false;
    made.push(im);
    scene.add(im);
  });
  // Looked down on: x to the right, and z up the picture, as they are read again.
  const cam = new THREE.OrthographicCamera(0, TILE, TILE, 0, 0, 4);
  cam.matrixAutoUpdate = false;
  // (Its own right, up and back: x, z and - a picture of a mirror world, as z goes up in it - y; hence the two-sided coins.)
  cam.matrix.set(1, 0, 0, 0, 0, 0, 1, 2, 0, 1, 0, 0, 0, 0, 0, 1);
  cam.matrixWorld.copy(cam.matrix);
  cam.matrixWorldInverse.copy(cam.matrix).invert();
  cam.matrixWorldAutoUpdate = false;
  const first = new THREE.WebGLRenderTarget(size, size, { samples: 4, depthBuffer: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: false });
  const last = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  last.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const was = renderer.getRenderTarget(), colour = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
  renderer.setClearColor(new THREE.Color().setRGB(0.5, 0.5, 0, THREE.LinearSRGBColorSpace), 0.3);
  renderer.setRenderTarget(first);
  renderer.clear();
  renderer.render(scene, cam);
  const quad = new THREE.BufferGeometry();
  quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const shade = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;\n' + FULL_VERT, fragmentShader: SHADE_FRAG, uniforms: { uSrc: { value: first.texture } }, depthTest: false, depthWrite: false });
  const flat = new THREE.Scene(), all = new THREE.Mesh(quad, shade);
  all.frustumCulled = false;
  flat.add(all);
  renderer.setRenderTarget(last);
  renderer.render(flat, cam);
  renderer.setRenderTarget(was);
  renderer.setClearColor(colour, alpha);
  for (const im of made) im.dispose();
  mat.dispose();
  shade.dispose();
  quad.dispose();
  first.dispose();
  tileOf = renderer;
  tileTex = last.texture;
  G.uTile.value = tileTex;
}

// ---- the pile ------------------------------------------------------------------------------------------------------------------

/** One weight of coin, drawn wherever the pile has one: its places are written anew when the eye has moved. */
class Strew {
  readonly mesh: THREE.Mesh;
  private at: THREE.InstancedBufferAttribute;
  n = 0;

  constructor(src: Geo, private cap: number, mat: THREE.Material, parent: THREE.Object3D) {
    const g = new THREE.InstancedBufferGeometry();
    for (const name of ['position', 'normal', 'color', 'surf']) if (src.getAttribute(name)) g.setAttribute(name, src.getAttribute(name));
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    g.setAttribute('iAt', this.at);
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    parent.add(this.mesh);
  }

  /** Room for `n` of them, and none of them written yet. */
  begin(n: number): void {
    this.n = 0;
    if (n <= this.cap) return;
    this.cap = Math.ceil(n * 1.3);
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry;
    // (What the card had of the old one is let go with the shape; the shape itself goes up again.)
    g.dispose();
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    g.setAttribute('iAt', this.at);
  }

  put(src: Float32Array, o: number): void {
    (this.at.array as Float32Array).set(src.subarray(o, o + 4), this.n++ * 4);
  }

  end(): void {
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry;
    g.instanceCount = this.n;
    this.at.clearUpdateRanges();
    this.at.addUpdateRange(0, this.n * 4);
    this.at.needsUpdate = true;
    this.mesh.visible = this.n > 0;
  }
}

export class GoldPile {
  readonly group = new THREE.Group();
  /** How high the chest stands on it, as it is drawn. */
  lift = 0;
  /** How high the pile is drawn at each point of it: that runs after how high it is, so that it is seen to rise. */
  private shown = new Float32Array(0);
  private aim = new Float32Array(0);
  private inside = new Float32Array(0);
  private field: THREE.DataTexture | null = null;
  private litMap: THREE.DataTexture | null = null;
  private of: GoldHeap | null = null;
  private floor = 0;
  private body: THREE.Mesh | null = null;
  private readonly bodyMat = raw(BODY_VERT, BODY_FRAG);
  private readonly near: Strew[] = [];
  private readonly mid: Strew;
  private readonly far: Strew;
  private readonly glints: Strew;
  /** Every place a coin may lie at, nearest the chest first: x, z, chance, and how soon it is left out. */
  private at = new Float32Array(0);
  /** And how far from the chest each of those is. */
  private way = new Float32Array(0);
  private sparks = new Float32Array(0);
  private moving = false;
  private coins = 0;
  private reach = 0;
  private readonly seenFrom = new THREE.Vector3(1e9, 0, 0);
  private look = LOOK.high;
  private count = 0;

  constructor(private readonly world: World, private readonly struck: readonly Geo[], rimmed: Geo, plain: Geo) {
    const mat = raw(COIN_VERT, COIN_FRAG);
    for (const g of struck) this.near.push(new Strew(g, 256, mat, this.group));
    this.mid = new Strew(rimmed, 1024, mat, this.group);
    this.far = new Strew(plain, 2048, mat, this.group);
    const quad = new THREE.BufferGeometry();
    quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    this.glints = new Strew(quad, 256, raw(GLINT_VERT, GLINT_FRAG, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), this.group);
    this.glints.mesh.renderOrder = 3;
  }

  /** Before anything is drawn: what is taken of coin in the making, and how much is drawn. */
  prepare(renderer: THREE.WebGLRenderer, quality: Quality): void {
    if (this.look !== LOOK[quality]) this.group.visible = false; // (Laid anew, as thick as it is to be now, when it is next set.)
    this.look = LOOK[quality];
    lampsMost = this.look.lamps;
    takeTile(renderer, this.struck, this.look.tile);
  }

  /** How high the gold is drawn at a place, above the floor it lies on: for whoever walks over it. */
  over(x: number, y: number, z: number): number {
    const h = this.of;
    if (!h || Math.abs(y - this.floor) > 0.6) return 0;
    const R = HEAP.res, px = (x - h.x0) * R, pz = (z - h.z0) * R, i = Math.floor(px), j = Math.floor(pz);
    if (i < 0 || j < 0 || i >= h.nx - 1 || j >= h.nz - 1) return 0;
    const u = px - i, v = pz - j, o = j * h.nx + i, f = this.shown;
    return (f[o] * (1 - u) + f[o + 1] * u) * (1 - v) + (f[o + h.nx] * (1 - u) + f[o + h.nx + 1] * u) * v;
  }

  /** The pile as it is now - or none of it: how it lies, on what floor, which way the chest in it faces, and of how many coins that are not in the chest. */
  set(heap: GoldHeap | null, floor: number, face: number, coins: number): void {
    if (!heap || coins <= 0) {
      this.of = null;
      this.coins = 0;
      this.lift = 0;
      this.group.visible = false;
      return;
    }
    const fresh = this.of !== heap || !this.group.visible;
    this.group.visible = true;
    this.floor = floor;
    if (fresh) this.lay(heap, Math.sin(face), Math.cos(face));
    this.coins = coins;
    // A few coins are a few coins: they lie on the floor, and it is as more come that there is a heap.
    const bulk = Math.min(1, Math.max(0, (coins - 50) / 300)), k = bulk * bulk * (3 - 2 * bulk);
    for (let i = 0; i < this.aim.length; i++) this.aim[i] = heap.high[i] * k;
    this.reach = heap.foot;
    for (let i = 0; i < this.inside.length; i++) this.inside[i] = heap.within(i);
    if (fresh) {
      this.shown.set(this.aim);
      this.lift = heap.lift;
      this.upload();
    }
    this.moving = true;
    this.light();
    this.seenFrom.x = 1e9;
  }

  /** The floor of the pile is not what it was: the shape its body is stretched on, and the places of its coins, made anew. */
  private lay(heap: GoldHeap, fx: number, fz: number): void {
    this.of = heap;
    const n = heap.nx * heap.nz, R = HEAP.res;
    this.shown = new Float32Array(n);
    this.aim = new Float32Array(n);
    this.inside = new Float32Array(n);
    this.field?.dispose();
    this.litMap?.dispose();
    this.field = new THREE.DataTexture(new Float32Array(n * 4), heap.nx, heap.nz, THREE.RGBAFormat, THREE.FloatType);
    this.field.minFilter = this.field.magFilter = THREE.NearestFilter;
    this.litMap = new THREE.DataTexture(new Uint8Array(n * 4), heap.nx, heap.nz, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.litMap.minFilter = this.litMap.magFilter = THREE.LinearFilter;
    G.uField.value = this.field;
    G.uLitMap.value = this.litMap;
    G.uHeap.value.set(heap.x0, heap.z0, this.floor, R);
    // The body: a net over every cell it may lie on - and where that ends at rock, a little way into the rock.
    const has = new Set<number>();
    const key = (x: number, z: number): number => (z - heap.z0) * heap.w + (x - heap.x0);
    for (const c of heap.cells) has.add(key(c.x, c.z));
    const pos: number[] = [], at: number[] = [], idx: number[] = [];
    const corner = new Map<number, number>();
    const put = (i: number, j: number): number => {
      const k = j * heap.nx + i;
      let v = corner.get(k);
      if (v === undefined) {
        corner.set(k, (v = pos.length / 3));
        const x = heap.x0 + i / R, z = heap.z0 + j / R;
        pos.push(x, 0, z);
        at.push(x, z);
      }
      return v;
    };
    const SKIRT = 0.14;
    for (const c of heap.cells) {
      const i0 = (c.x - heap.x0) * R, j0 = (c.z - heap.z0) * R;
      for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
        const a = put(i0 + i, j0 + j), b = put(i0 + i + 1, j0 + j), d = put(i0 + i, j0 + j + 1), e = put(i0 + i + 1, j0 + j + 1);
        idx.push(a, d, b, b, d, e);
      }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (has.has(key(c.x + dx, c.z + dz)) || !SOLID[this.world.get(c.x + dx, this.floor, c.z + dz)]) continue;
        for (let s = 0; s < R; s++) {
          const q = (t: number): [number, number] => (dx ? [i0 + (dx > 0 ? R : 0), j0 + t] : [i0 + t, j0 + (dz > 0 ? R : 0)]);
          const [ai, aj] = q(s), [bi, bj] = q(s + 1);
          const a = put(ai, aj), b = put(bi, bj), o = pos.length / 3;
          for (const [pi, pj] of [[ai, aj], [bi, bj]]) {
            const x = heap.x0 + pi / R, z = heap.z0 + pj / R;
            pos.push(x + dx * SKIRT, 0, z + dz * SKIRT);
            at.push(x, z);
          }
          if (dx + -dz > 0) idx.push(a, b, o, o, b, o + 1);
          else idx.push(a, o, b, b, o, o + 1);
        }
      }
    }
    if (this.body) {
      this.group.remove(this.body);
      this.body.geometry.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aAt', new THREE.Float32BufferAttribute(at, 2));
    g.setIndex(idx);
    this.body = new THREE.Mesh(g, this.bodyMat);
    this.body.frustumCulled = false;
    // (After the coins that lie on it: what they cover of it need not be worked out.)
    this.body.renderOrder = 1;
    this.group.add(this.body);
    // The coins: in every cell the same places, turned about and begun elsewhere, so that they lie evenly and none
    // is over another - and when there are to be fewer of them, those that are left lie evenly still.
    const want = Math.round(DENSE * this.look.dense), box = heap.chest;
    const all: { x: number; z: number; s: number; p: number; d: number }[] = [], sparks: { x: number; z: number; s: number; d: number }[] = [];
    const chance = (x: number, z: number, k: number): number => {
      let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(k, 1274126177);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    for (const c of heap.cells) {
      const ox = chance(c.x, c.z, 11), oz = chance(c.x, c.z, 12), turn = chance(c.x, c.z, 13) < 0.5;
      for (let i = 0; i < want; i++) {
        let u = (ox + i * 0.7548776662) % 1, v = (oz + i * 0.569840291) % 1;
        if (turn) [u, v] = [v, 1 - u];
        const x = c.x + u, z = c.z + v;
        // (None where the chest stands: there is something else there. It stands a little forward of the middle of its two cells.)
        const ax = x - (box.x0 + box.x1) / 2, az = z - (box.z0 + box.z1) / 2, deep = ax * fx + az * fz - TREASURY.z, side = ax * fz - az * fx;
        if (Math.abs(side) < 0.9 && Math.abs(deep) < 0.4) continue;
        const s = chance(c.x * 131 + i, c.z, 14), d = heap.wayAt(x, z);
        if (!(d < 1e5)) continue;
        all.push({ x, z, s, p: (i + 0.5) / want, d: d + s * 0.3 });
      }
      for (let i = 0; i < 9; i++) {
        const x = c.x + chance(c.x, c.z, 20 + i), z = c.z + chance(c.x, c.z, 40 + i);
        sparks.push({ x, z, s: chance(c.x, c.z, 60 + i), d: heap.wayAt(x, z) });
      }
    }
    all.sort((a, b) => a.d - b.d);
    sparks.sort((a, b) => a.d - b.d);
    this.count = all.length;
    this.at = new Float32Array(all.length * 4);
    this.way = new Float32Array(all.length);
    all.forEach((c, i) => {
      // (The first of them lie there however few they are: every one that there is.)
      this.at.set([c.x, c.z, c.s * 97 + 1, i < FIRST ? 0 : c.p], i * 4);
      this.way[i] = c.d;
    });
    this.sparks = new Float32Array(sparks.length * 5);
    sparks.forEach((c, i) => this.sparks.set([c.x, c.z, c.s, (c.s * 7) % 1, c.d], i * 5));
  }

  /** What light falls on it, smooth from cell to cell; and where the lamps are that it mirrors. */
  private light(): void {
    const h = this.of!, w = this.world, R = HEAP.res;
    const own = new Float32Array(h.w * h.h * 3).fill(-1);
    for (const c of h.cells) {
      const up = Math.floor(h.mean(c.x, c.z));
      const a = w.lightAt(c.x, this.floor + up, c.z), b = w.lightAt(c.x, this.floor + up + 1, c.z), o = ((c.z - h.z0) * h.w + c.x - h.x0) * 3;
      own[o] = Math.max(skyOf(a), skyOf(b)) / SKY_MAX;
      own[o + 1] = Math.min(1, Math.max(warmOf(a), warmOf(b)) / LAMP_MAX);
      own[o + 2] = Math.min(1, Math.max(coldOf(a), coldOf(b)) / LAMP_MAX);
    }
    const out = this.litMap!.image.data as Uint8Array;
    for (let j = 0; j < h.nz; j++) for (let i = 0; i < h.nx; i++) {
      const px = i / R - 0.5, pz = j / R - 0.5, bx = Math.floor(px), bz = Math.floor(pz);
      let s = 0, r = 0, g = 0, b = 0;
      for (let q = 0; q < 2; q++) for (let p = 0; p < 2; p++) {
        const x = bx + p, z = bz + q;
        if (x < 0 || z < 0 || x >= h.w || z >= h.h) continue;
        const o = (z * h.w + x) * 3;
        if (own[o] < 0) continue;
        const k = (1 - Math.abs(px - x)) * (1 - Math.abs(pz - z)) + 1e-4;
        s += k;
        r += own[o] * k;
        g += own[o + 1] * k;
        b += own[o + 2] * k;
      }
      const o = (j * h.nx + i) * 4, k = s > 0 ? 255 / s : 0;
      out[o] = r * k;
      out[o + 1] = g * k;
      out[o + 2] = b * k;
      out[o + 3] = 255;
    }
    this.litMap!.needsUpdate = true;
    const mx = (h.chest.x0 + h.chest.x1) / 2, mz = (h.chest.z0 + h.chest.z1) / 2;
    lampsNear(w, mx, this.floor, mz);
  }

  /** The heights as they are drawn now, and how steep that is, to the card. */
  private upload(): void {
    const h = this.of!, { nx, nz } = h, f = this.shown, out = this.field!.image.data as unknown as Float32Array, R = HEAP.res;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const o = j * nx + i, y = f[o];
      const l = i > 0 ? f[o - 1] : y, r = i < nx - 1 ? f[o + 1] : y, u = j > 0 ? f[o - nx] : y, d = j < nz - 1 ? f[o + nx] : y;
      out[o * 4] = y;
      out[o * 4 + 1] = (r - l) * R * 0.5;
      out[o * 4 + 2] = (d - u) * R * 0.5;
      out[o * 4 + 3] = this.inside[o];
    }
    this.field!.needsUpdate = true;
  }

  /** Once a frame: what has been laid on it settles; and what is near the eye is drawn with more to it. */
  frame(eye: THREE.Vector3, dt: number): void {
    const h = this.of;
    if (!h) return;
    if (this.moving) {
      const k = 1 - Math.exp(-dt * 3.2), f = this.shown, a = this.aim;
      let most = Math.abs(h.lift - this.lift);
      for (let i = 0; i < f.length; i++) {
        const d = a[i] - f[i];
        if (d > most || -d > most) most = Math.abs(d);
        f[i] += d * k;
      }
      this.lift += (h.lift - this.lift) * k;
      if (most < 4e-4) {
        f.set(a);
        this.lift = h.lift;
        this.moving = false;
        this.seenFrom.x = 1e9;
      }
      this.upload();
    }
    if (this.seenFrom.distanceToSquared(eye) > 0.2) this.strew(eye);
  }

  private strew(eye: THREE.Vector3): void {
    this.seenFrom.copy(eye);
    const h = this.of!, at = this.at, L = this.look, out = this.reach + 1.1;
    // No more of them than there are coins; and none beyond where the pile, and what has rolled from it, ends.
    let n = Math.min(this.count, this.coins);
    for (let lo = 0, hi = n; ; ) {
      if (hi - lo <= 1) {
        n = hi;
        break;
      }
      const mid = (lo + hi) >> 1;
      if (this.way[mid] <= out) lo = mid;
      else hi = mid;
    }
    for (const s of this.near) s.begin(600);
    this.mid.begin(n);
    this.far.begin(n);
    const near2 = L.near * L.near, mid2 = L.mid * L.mid, field = this.field!.image.data as unknown as Float32Array, R = HEAP.res;
    for (let i = 0; i < n; i++) {
      const o = i * 4, x = at[o], z = at[o + 1];
      const q = (Math.round((z - h.z0) * R) * h.nx + Math.round((x - h.x0) * R)) * 4;
      const dx = x - eye.x, dz = z - eye.z, dy = this.floor + field[q] - eye.y, d2 = dx * dx + dz * dz + dy * dy;
      // (None on a side of the pile that is turned away: it is behind the rest.)
      if (field[q + 1] * dx + field[q + 2] * dz - dy < -0.16 * Math.sqrt(d2)) continue;
      // (Across a great hall there need not be as many.)
      if (d2 > 900 && at[o + 3] > 900 / d2 + 0.25) continue;
      if (d2 < near2) {
        const s = this.near[i % this.near.length];
        if (s.n < 600) {
          s.put(at, o);
          continue;
        }
      }
      (d2 < mid2 ? this.mid : this.far).put(at, o);
    }
    for (const s of this.near) s.end();
    this.mid.end();
    this.far.end();
    const sp = this.sparks;
    const m = sp.length / 5;
    this.glints.begin(m);
    for (let i = 0; i < m && sp[i * 5 + 4] < this.reach; i++) this.glints.put(sp, i * 5);
    this.glints.end();
  }
}

/** The lamps about a place that are bright enough, and near enough, to be seen in what shines there. */
export function lampsNear(w: World, x: number, y: number, z: number): void {
  const found: { x: number; y: number; z: number; k: number }[] = [];
  const cx = Math.floor(x), cz = Math.floor(z), W = 9;
  for (let j = cz - W; j <= cz + W; j++) for (let i = cx - W; i <= cx + W; i++) for (let u = y; u < y + 9; u++) {
    const id = w.get(i, u, j);
    if (!isVoid(id)) continue;
    const b = id & 0x7f;
    if (b !== TORCH && b !== LANTERN && b !== FIRE) continue;
    const d2 = (i + 0.5 - x) ** 2 + (u + 0.5 - y) ** 2 + (j + 0.5 - z) ** 2;
    found.push({ x: i + 0.5, y: u + 0.55, z: j + 0.5, k: (b === TORCH ? 1 : 0.85) / (1 + d2 * 0.012) });
  }
  found.sort((a, b) => b.k - a.k);
  // (Two side by side are one, as far as gold can tell.)
  const take: typeof found = [];
  for (const f of found) if (take.length < lampsMost && take.every((t) => (t.x - f.x) ** 2 + (t.y - f.y) ** 2 + (t.z - f.z) ** 2 > 4)) take.push(f);
  for (let i = 0; i < LAMPS; i++) {
    const f = take[i], u = G.uLamps.value[i];
    if (f) u.set(f.x, f.y, f.z, f.k);
    else u.set(0, 0, 0, 0);
  }
}
