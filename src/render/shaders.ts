// Every material in the game. Nothing here asks the graphics card for a light or a shadow: how bright a
// place is was worked out by the simulation and is carried in the corners of what is drawn, so a hall
// with a hundred torches in it costs what an empty one does.
import * as THREE from 'three';

/** The block of cells round the camera in which the light the dwarfs carry is kept (see Lamps). */
export const LAMP_VOL = { x: 80, y: 48, z: 80 };

/** Values every material shares: the hour, the weather of the place the camera is in, the cut. */
export const U = {
  uTime: { value: 0 },
  /** Daylight: its colour where the sun strikes, and where only the sky does. */
  uSun: { value: new THREE.Color(1.0, 0.95, 0.84) },
  uSkyAmb: { value: new THREE.Color(0.3, 0.4, 0.55) },
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.45).normalize() },
  /** Fire and lamps; crystal. */
  uWarm: { value: new THREE.Color(1.6, 0.86, 0.36) },
  uCold: { value: new THREE.Color(0.3, 1.05, 1.1) },
  /** What there is where no light reaches. */
  uAmbient: { value: new THREE.Color(0.012, 0.014, 0.02) },
  uFogCol: { value: new THREE.Color(0.5, 0.6, 0.7) },
  uFogDen: { value: 0.002 },
  /** A light that goes with the camera: where it is, and how far it reaches. */
  uWisp: { value: new THREE.Vector4(0, 0, 0, 0) },
  uWispCol: { value: new THREE.Color(0.4, 0.5, 0.58) },
  /** Nothing above this height is drawn. */
  uCut: { value: 1e9 },
  /** The light the dwarfs carry: a picture of it in three dimensions, and where its corner lies. */
  uLampVol: { value: null as THREE.Data3DTexture | null },
  uLampOrg: { value: new THREE.Vector3() },
  /** How much of the day there is, 0..1: a lantern is little to see by in the sun. */
  uDay: { value: 1 },
  /**
   * What the camera out of doors looks at, and how wide a way to it is kept clear: what grows in that way,
   * or right against the camera, is drawn seen through. Nought: nothing is.
   */
  uSee: { value: new THREE.Vector4(0, 0, 0, 0) },
};

const COMMON = /* glsl */ `
precision highp float;
precision highp int;
uniform float uTime;
uniform vec3 uSun, uSkyAmb, uSunDir, uWarm, uCold, uAmbient, uFogCol, uWispCol;
uniform float uFogDen, uCut, uDay;
uniform vec4 uSee;
uniform vec4 uWisp;
uniform lowp sampler3D uLampVol;
uniform vec3 uLampOrg;
const vec3 LAMP_SIZE = vec3(${LAMP_VOL.x}.0, ${LAMP_VOL.y}.0, ${LAMP_VOL.z}.0);
`;

/** How bright each of the three lights is at a corner, from its strength of 0..1. */
const LIGHT_FN = /* glsl */ `
vec3 curve(vec3 l) {
  return (pow(vec3(0.8), 15.0 * (1.0 - l)) - 0.0352) / 0.9648;
}
// The light of the lanterns the dwarfs carry, at a place: 0..1, where 1 is a lantern's own cell.
float carried(vec3 p) {
  vec3 q = (p - uLampOrg) / LAMP_SIZE;
  vec3 e = min(q, 1.0 - q) * LAMP_SIZE / 6.0;
  float fade = clamp(min(e.x, min(e.y, e.z)), 0.0, 1.0);
  return textureLod(uLampVol, q, 0.0).r * (255.0 / 240.0) * fade;
}
vec3 lightAt(vec3 lit, vec3 n, vec3 world) {
  vec3 c = curve(lit);
  float sun = max(dot(n, uSunDir), 0.0);
  vec3 l = c.x * (uSun * (0.34 + 0.66 * sun) + uSkyAmb * (0.62 + 0.38 * n.y));
  // Lamplight: what is fixed to the rock, or what is carried past, whichever is the brighter.
  float lamp = curve(vec3(carried(world + n * 0.5))).x * (1.0 - 0.9 * c.x * uDay);
  l += max(c.y, lamp) * uWarm * (1.0 + 0.035 * sin(uTime * 11.0 + world.x * 0.7 + world.z * 0.9) + 0.025 * sin(uTime * 17.3 + world.y));
  l += c.z * uCold;
  // The lantern in the hand of the one who looks: it falls off with distance, and lights what faces it.
  vec3 tw = uWisp.xyz - world;
  float d = length(tw);
  float f = max(0.0, 1.0 - d / max(uWisp.w, 0.001));
  l += uWispCol * min(f * f, 0.62) * (0.42 + 0.58 * max(dot(n, tw / max(d, 0.001)), 0.0)) * step(0.001, uWisp.w);
  return l + uAmbient;
}
`;

/** From light to what goes on the screen. */
const FINISH_FN = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 finish(vec3 col) {
  col = max(col, 0.0);
  // A little more colour than the light alone gives: the place is meant to be warm, not grey.
  col = max(mix(vec3(dot(col, vec3(0.3, 0.55, 0.15))), col, 1.08), 0.0);
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.4545));
  return col + (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
}
vec3 fogged(vec3 col, float dist) {
  return mix(uFogCol, col, exp(-dist * uFogDen));
}
`;

// ---- the rock ----------------------------------------------------------------------------------------

// Near to, the faces are not flat (see `relief.ts`): every corner then carries its place on the flat face of
// its cell, how far it is moved from there, and how much it is shaded. What is painted on a face is still
// laid out by the flat place, so it lies as it does far off; the light is worked out where the face is
// drawn, from the way the piece of it there really faces. The moving in and the shade are let go with
// distance, so that where the flat faces of the far chunks begin there is nothing to see of the change.
const TERRAIN_VERT = /* glsl */ `
${COMMON}
in vec4 aPos;
in vec4 aCol;
in vec4 aLit;
#ifdef RELIEF
in vec4 aOff;
uniform vec2 uRelief;
out vec3 vAt;
out vec4 vLit;
out vec4 vShade;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vWorld;
out vec3 vCol;
out vec3 vLight;
out vec3 vView;
flat out vec3 vN;
flat out int vKind;
flat out float vMark;
${LIGHT_FN}
const vec3 SIDE[6] = vec3[6](vec3(1., 0., 0.), vec3(-1., 0., 0.), vec3(0., 1., 0.), vec3(0., -1., 0.), vec3(0., 0., 1.), vec3(0., 0., -1.));
void main() {
#ifdef RELIEF
  vec4 w = modelMatrix * vec4(aPos.xyz / RELIEF_REF, 1.0);
  vec3 n = SIDE[int(aOff.w + 0.5)];
  float keep = 1.0 - smoothstep(uRelief.x, uRelief.y, length((viewMatrix * w).xyz));
  vAt = w.xyz + aOff.xyz * (keep / RELIEF_OFF);
  vec4 mv = viewMatrix * vec4(vAt, 1.0);
  // The three lights as strong as they are here; what the lamps and the crystal give does not go by how a face lies.
  vec3 c = curve(aLit.xyz);
  float lamp = curve(vec3(carried(w.xyz + n * 0.5))).x * (1.0 - 0.9 * c.x * uDay);
  vLit = vec4(c.x, max(c.y, lamp) * (1.0 + 0.035 * sin(uTime * 11.0 + w.x * 0.7 + w.z * 0.9) + 0.025 * sin(uTime * 17.3 + w.y)), c.z, keep);
  // How open the corner is; the shade of the tile; and how dark the joints are drawn that run across the face, and up it.
  float hi = floor(aPos.w / 128.0), up = floor(hi / 16.0);
  vShade = vec4(mix(0.4, 1.0, aLit.w), mix(1.0, (aPos.w - hi * 128.0) / RELIEF_TONE, keep), vec2(hi - up * 16.0, up) * (keep / 15.0));
  vLight = vec3(0.0);
#else
  vec4 w = modelMatrix * vec4(aPos.xyz, 1.0);
  vec4 mv = viewMatrix * w;
  vec3 n = SIDE[int(aPos.w + 0.5)];
  vLight = lightAt(aLit.xyz, n, w.xyz) * mix(0.4, 1.0, aLit.w);
#endif
  gl_Position = projectionMatrix * mv;
  int k = int(aCol.a * 255.0 + 0.5);
  vMark = k >= 64 ? 1.0 : 0.0;
  vKind = k >= 64 ? k - 64 : k;
  vN = n;
  vWorld = w.xyz;
  vCol = aCol.rgb * aCol.rgb;
  vView = mv.xyz;
}
`;

const TERRAIN_FRAG = /* glsl */ `
${COMMON}
in vec3 vWorld;
in vec3 vCol;
#ifdef RELIEF
in vec3 vAt;
in vec4 vLit;
in vec4 vShade;
#else
in vec3 vLight;
#endif
in vec3 vView;
flat in vec3 vN;
flat in int vKind;
flat in float vMark;
out vec4 outColor;
${FINISH_FN}
// A mark like a rune: a stem, and strokes off it that differ from stone to stone.
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
float rune(vec2 uv, float seed) {
  vec2 p = (uv - 0.5) * 2.0;
  float d = seg(p, vec2(0.0, -0.6), vec2(0.0, 0.6));
  float a = floor(seed * 3.0), b = floor(fract(seed * 3.0) * 3.0), c = fract(seed * 9.0);
  float y1 = 0.45 - a * 0.25, y2 = -0.05 - b * 0.22;
  d = min(d, seg(p, vec2(0.0, y1), vec2(0.38, y1 - 0.3)));
  d = min(d, seg(p, vec2(0.0, y2), vec2(c > 0.5 ? -0.38 : 0.38, y2 + (c > 0.25 ? 0.3 : -0.3))));
  if (c > 0.6) d = min(d, seg(p, vec2(0.0, y1), vec2(-0.38, y1 - 0.3)));
  return 1.0 - smoothstep(0.07, 0.11, d);
}
void main() {
  if (vWorld.y > uCut + 0.002) discard;
  float vDist = length(vView);
#ifdef RELIEF
  // The way this piece of the face really lies; and the light on it, as lightAt gives it for a flat face.
  vec3 rn = cross(dFdx(vAt), dFdy(vAt));
  float rl = length(rn);
  rn = rl > 1e-12 ? rn / rl : vN;
  rn = normalize(mix(vN, rn, vLit.w));
  vec3 vLight = vLit.x * (uSun * (0.34 + 0.66 * max(dot(rn, uSunDir), 0.0)) + uSkyAmb * (0.62 + 0.38 * rn.y)) + vLit.y * uWarm + vLit.z * uCold;
  vec3 tw = uWisp.xyz - vAt;
  float wd = length(tw);
  float wf = max(0.0, 1.0 - wd / max(uWisp.w, 0.001));
  vLight += uWispCol * min(wf * wf, 0.62) * (0.42 + 0.58 * max(dot(rn, tw / max(wd, 0.001)), 0.0)) * step(0.001, uWisp.w);
  vLight = (vLight + uAmbient) * vShade.x * vShade.y;
#endif
  vec3 f = fract(vWorld);
  vec2 uv = abs(vN.x) > 0.5 ? f.zy : (abs(vN.y) > 0.5 ? f.xz : f.xy);
  vec3 inner = vWorld - vN * 0.03;
  vec3 cell = floor(inner);
  vec3 q8 = floor(inner * 8.0);
  vec3 q4 = floor(inner * 4.0);
  float h = hash13(q8);
  float m = hash13(q4 + 3.7);
  vec2 e = min(uv, 1.0 - uv);
  float seam = smoothstep(0.0, 0.06, min(e.x, e.y));
  vec3 alb = vCol;
  vec3 emis = vec3(0.0);
  float lum = dot(vLight, vec3(0.3, 0.5, 0.2));

  if (vKind == 13) {
    // Rock that has been cut through, for the view from above: it tells nothing of what is in it.
    // The hatching is drawn no finer than the screen can show, and fades out where it would shimmer.
    float hp = (vWorld.x + vWorld.z) * 0.5;
    float hw = fwidth(hp) * 1.5;
    float hatch = smoothstep(0.5 - hw, 0.5 + hw, abs(fract(hp) - 0.5) * 2.0);
    float fine = clamp(hw * 2.2, 0.0, 1.0);
    hatch = mix(hatch, 0.5, fine);
    outColor = vec4(finish(fogged(mix(vec3(0.016, 0.018, 0.024), vec3(0.03, 0.033, 0.042), hatch) * (0.75 + 0.5 * mix(seam, 0.6, fine)), vDist)), 1.0);
    return;
  }

  // Fine grain is only drawn near to: far off it would be nothing but shimmer.
  float near = clamp(1.0 - (vDist - 26.0) / 70.0, 0.0, 1.0);
#ifdef DETAIL
  float grit = mix(1.0, 0.86 + 0.28 * h, near);
#else
  float grit = 1.0;
#endif
  seam = mix(1.0, seam, near);
  h = mix(0.5, h, near);
#ifdef RELIEF
  // Rock has its joints in its shape here: none are painted on it as well, but that the very line of an open one is dark.
  if (vKind == 0 || vKind == 15 || (vKind >= 3 && vKind <= 6)) seam = mix(seam, 1.0, vLit.w);
  alb *= 1.0 - 0.6 * max(vShade.z * (1.0 - smoothstep(0.0, 0.055, e.y)), vShade.w * (1.0 - smoothstep(0.0, 0.055, e.x)));
#endif

  if (vKind == 0) {
    alb *= grit * (0.93 + 0.14 * m) * mix(0.8, 1.0, seam);
  } else if (vKind == 15) {
    // Rock in the weather: mottled in big patches and small, cracked, and grown with lichen where it is level.
    float big = hash13(floor(inner * 0.5) + 9.1);
    // A crack here and there, each running its own way; none where the rock is whole.
    vec3 blockP = floor(inner * 0.2);
    float br = hash13(blockP + 4.4);
    vec2 cu = abs(vN.y) > 0.5 ? inner.xz : vec2(inner.x + inner.z, inner.y);
    float line = abs(fract(cu.x * (0.5 * br - 0.25) + cu.y * 0.21 + br * 7.0) - 0.5);
    float crack = mix(1.0, smoothstep(0.0, 0.035, line), step(0.62, br) * near);
    alb *= mix(1.0, grit, 0.7) * (0.9 + 0.12 * m) * (0.9 + 0.2 * big) * mix(0.74, 1.0, crack);
    float lichen = step(0.72, hash13(floor(inner * 0.25) + 2.3)) * (0.35 + 0.65 * max(vN.y, 0.0));
    alb = mix(alb, vec3(0.19, 0.21, 0.1) * (0.8 + 0.4 * h), lichen * 0.34);
  } else if (vKind == 1 || vKind == 12) {
    alb *= (0.84 + 0.32 * h) * mix(0.9, 1.0, seam);
    if (m > 0.93) alb = mix(alb, vec3(0.3, 0.28, 0.25), 0.4);
  } else if (vKind == 2) {
    alb *= (0.8 + 0.4 * h) * (0.94 + 0.12 * m) * mix(0.93, 1.0, seam);
  } else if (vKind == 3) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.4) {
      alb = vec3(0.012, 0.012, 0.016) * (0.6 + 0.9 * h);
      emis += vec3(0.5, 0.55, 0.7) * step(0.955, h) * lum * 0.5;
    }
  } else if (vKind == 4) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.5) alb = mix(vec3(0.36, 0.115, 0.045), vec3(0.2, 0.19, 0.2), step(0.72, h)) * (0.75 + 0.5 * h);
  } else if (vKind == 5) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.52) {
      alb = vec3(1.0, 0.56, 0.06) * (0.7 + 0.6 * h);
      float tw = pow(max(0.0, sin(uTime * 1.6 + h * 60.0)), 24.0);
      emis += vec3(1.0, 0.7, 0.2) * (0.012 + tw * (0.05 + 0.9 * lum));
    }
  } else if (vKind == 6) {
    alb *= grit * mix(0.8, 1.0, seam);
    if (m > 0.45) {
      float pulse = 0.75 + 0.25 * sin(uTime * 1.3 + cell.x * 1.7 + cell.y * 2.3 + cell.z * 1.1);
      alb = vec3(0.05, 0.3, 0.32);
      emis += vec3(0.2, 1.0, 0.95) * (0.35 + 0.9 * h) * pulse;
    }
  } else if (vKind == 7) {
    vec3 p = vWorld * 1.6 + vec3(0.0, 0.0, uTime * 0.05);
    float a = hash13(floor(p * 2.0)), b = hash13(floor(p * 2.0 + 0.5 + vec3(uTime * 0.07)));
    float heat = 0.45 + 0.55 * a * b + 0.2 * sin(uTime * 0.8 + cell.x + cell.z * 1.3);
    alb = vec3(0.05, 0.01, 0.0);
    emis += mix(vec3(0.8, 0.07, 0.0), vec3(2.6, 1.3, 0.25), clamp(heat, 0.0, 1.0));
  } else if (vKind == 8) {
    vec2 b = abs(vN.y) > 0.5 ? uv * 2.0 : vec2(uv.x * 2.0 + floor(uv.y * 3.0) * 0.5, uv.y * 3.0);
    vec2 fb = fract(b);
    vec2 eb = min(fb, 1.0 - fb);
    float brick = hash13(vec3(floor(b), dot(cell, vec3(1.0, 17.0, 31.0))));
    alb *= (0.96 + 0.06 * brick) * mix(1.0, grit, 0.3) * mix(0.86, 1.0, smoothstep(0.0, 0.07, min(eb.x, eb.y)));
  } else if (vKind == 16) {
    // Rock as it was dug, built up dry: rough pieces fitted together, no two the same grey or the same
    // shape, dark in the joints between them. The pieces run on from one block into the next, so that a
    // wall of them is one wall. Each face is laid out in its own plane, so no two faces of a block match.
    vec2 p = abs(vN.x) > 0.5 ? inner.zy + vec2(3.3, 7.1) : (abs(vN.y) > 0.5 ? inner.xz + vec2(11.7, 5.3) : inner.xy);
    // In a wall the pieces lie flat, wider than they are high, in rows that are only roughly rows.
    p *= abs(vN.y) > 0.5 ? vec2(3.1, 3.1) : vec2(2.7, 3.9);
    vec2 ip = floor(p), fp = fract(p);
    float d1 = 8.0, d2 = 8.0;
    vec2 own = vec2(0.0), to = vec2(0.0);
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 c = ip + g;
        // Every other row is set half a piece along, as a mason breaks joint.
        vec2 at = vec2(0.5 * mod(c.y, 2.0) + 0.1 + 0.8 * hash12(c + 0.37), 0.22 + 0.56 * hash12(c.yx + 19.1));
        vec2 r = g + at - fp;
        float d = dot(r, r);
        if (d < d1) { d2 = d1; d1 = d; own = c; to = r; } else if (d < d2) { d2 = d; }
      }
    }
    // How far in from the joint; and how fine the joints are on the screen: too fine, and they are let go.
    float edge = sqrt(d2) - sqrt(d1);
    float fw = fwidth(p.x) + fwidth(p.y);
    float fine = clamp(fw * 2.2, 0.0, 1.0);
    float piece = hash12(own + 4.9);
    float joint = smoothstep(0.03, 0.055 + fw, edge);
    // Each piece its own grey, a little warm or a little cold; darker towards its joints; lit from above, where it stands in a wall.
    float tone = (0.76 + 0.4 * piece) * mix(0.4, 1.0, joint) * (0.88 + 0.12 * smoothstep(0.03, 0.26, edge));
    if (abs(vN.y) < 0.5) tone *= 1.0 - 0.09 * clamp(to.y * 2.6, -1.0, 1.0);
    vec3 hue = mix(vec3(1.035, 1.0, 0.94), vec3(0.95, 1.0, 1.06), hash12(own.yx + 8.3));
    float show = near * (1.0 - fine);
    alb *= mix(vec3(0.9), hue * tone * mix(1.0, grit, 0.75), show);
  } else if (vKind == 9) {
    float lump = hash13(floor(inner * 3.0) + 1.3);
    alb *= (0.62 + 0.55 * lump) * grit;
    alb *= mix(0.7, 1.0, smoothstep(0.0, 0.1, abs(fract(inner.x * 3.0 + lump) - 0.5)));
  } else if (vKind == 10 || vKind == 14) {
    alb *= grit * (0.94 + 0.1 * m) * mix(0.5, 1.0, smoothstep(0.0, 0.07, min(e.x, e.y)));
    if (vKind == 14 && abs(vN.y) < 0.5) {
      float r = rune(uv, hash13(cell + 5.5));
      float pulse = 0.7 + 0.3 * sin(uTime * 0.9 + cell.x * 2.1 + cell.y);
      alb = mix(alb, vec3(0.02, 0.06, 0.07), r);
      emis += vec3(0.25, 1.0, 0.9) * r * pulse * 1.1;
    }
  } else if (vKind == 11) {
    alb *= 0.93 + 0.1 * h;
    emis += vec3(0.6, 0.7, 0.9) * step(0.985, h) * lum * 0.25;
  }

  vec3 col = alb * vLight + emis;
  if (vMark > 0.5) {
    // Marked for digging: a faint wash of amber, a little stronger along the joints, that just shows in
    // the dark. It does not move.
    vec3 amber = vec3(1.0, 0.62, 0.2);
    float edge = 1.0 - smoothstep(0.0, 0.05, min(e.x, e.y));
    col = mix(col, amber * (0.42 * lum + 0.05), 0.15 + 0.13 * edge) + amber * (0.008 + 0.014 * edge);
  }
  outColor = vec4(finish(fogged(col, vDist)), 1.0);
}
`;

/**
 * What the cells are drawn with. `relief`, where the faces are laid with tiles: how many parts of a cell a
 * point's place, its moving and its shade are kept in (`REF_SCALE`, `OFF_SCALE`, `TONE_SCALE` in relief.ts), and
 * between which two distances from the eye the tiles are let go flat.
 */
export function terrainMaterial(detail: boolean, relief?: { ref: number; off: number; tone: number; from: number; to: number }): THREE.RawShaderMaterial {
  const defines: Record<string, number | string> = {};
  if (detail) defines.DETAIL = 1;
  if (relief) {
    defines.RELIEF = 1;
    defines.RELIEF_REF = relief.ref.toFixed(1);
    defines.RELIEF_OFF = relief.off.toFixed(1);
    defines.RELIEF_TONE = relief.tone.toFixed(1);
  }
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: relief ? { ...U, uRelief: { value: new THREE.Vector2(relief.from, relief.to) } } : U,
    vertexShader: TERRAIN_VERT,
    fragmentShader: TERRAIN_FRAG,
    defines,
  });
}

// ---- models ------------------------------------------------------------------------------------------

const MODEL_VERT = /* glsl */ `
${COMMON}
in vec3 position;
#ifdef BAKED
// Things that never move carry their light with them, and are packed small: the normal's fourth part is
// how metallic the place is, the colour's fourth how strongly it glows.
in vec4 normal;
in vec4 color;
in vec4 aLit;
#else
in vec3 normal;
in vec3 color;
in vec3 surf;
uniform vec3 uLit;
#endif
#ifdef INSTANCED
in mat4 instanceMatrix;
in vec3 instanceColor;
in vec3 iLit;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec3 cameraPosition;
uniform float uGhost;
out vec3 vCol;
out vec3 vLight;
out vec3 vEmis;
out float vDist;
out float vY;
out vec3 vW;
out float vSee;
${LIGHT_FN}
void main() {
  vec3 p = position;
  vSee = 0.0;
#ifdef BAKED
  // What grows says so in the fourth part of its light.
  vSee = aLit.w > 0.3 && aLit.w < 0.7 ? 1.0 : 0.0;
  vec3 nrm = normal.xyz;
  vec3 c = color.rgb * color.rgb;
  // What grows carries, where its metal would be, how far it sways in the wind.
  float metal = max(normal.w, 0.0), glow = color.a * 4.0, sway = max(-normal.w, 0.0);
#else
  vec3 nrm = normal;
  vec3 c = color;
  float metal = surf.y, glow = surf.z, sway = 0.0;
#endif
  mat4 mm = modelMatrix;
#ifdef INSTANCED
  mm = modelMatrix * instanceMatrix;
#endif
  vec4 w = mm * vec4(p, 1.0);
  // What burns, wavers.
  float flame = step(1.5, glow);
  float ph = floor(w.x) * 3.1 + floor(w.z) * 1.7;
  w.x += flame * sin(uTime * 9.0 + w.y * 9.0 + ph) * 0.035;
  w.z += flame * cos(uTime * 7.3 + w.y * 8.0 + ph) * 0.035;
  w.y += flame * sin(uTime * 12.0 + ph) * 0.02;
  float gust = sin(uTime * 0.9 + w.x * 0.11 + w.z * 0.07) * 0.6 + sin(uTime * 2.3 + w.x * 0.9 + w.z * 1.3) * 0.4;
  w.x += sway * gust * 0.16;
  w.z += sway * (0.5 * gust + 0.5 * sin(uTime * 1.7 + w.x * 0.6)) * 0.1;
  vec3 n = normalize(mat3(mm) * nrm);
  vec4 mv = viewMatrix * w;
  gl_Position = projectionMatrix * mv;
#ifdef BAKED
  vec3 lit = aLit.xyz;
#elif defined(INSTANCED)
  vec3 lit = iLit;
#else
  vec3 lit = uLit;
#endif
  vec3 l = lightAt(lit, n, w.xyz);
#ifdef INSTANCED
  c *= instanceColor;
#endif
  // Bright steel and iron stay cold under a warm lamp: a mirror shows the dark of the hall as much as the
  // flame, so what they give back is the light's strength more than its colour. Gold and brass, which
  // have a colour of their own, take the light as it comes.
  float grey = 1.0 - smoothstep(0.06, 0.28, max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)));
  l = mix(l, dot(l, vec3(0.3, 0.56, 0.14)) * vec3(0.9, 0.99, 1.12), metal * grey * 0.62);
  // Metal catches the light at a glancing angle.
  vec3 v = normalize(cameraPosition - w.xyz);
  float rim = pow(1.0 - abs(dot(n, v)), 3.0) * metal;
  vLight = l * (1.0 + rim * 1.6);
  vCol = c;
  vEmis = c * glow * (flame > 0.5 ? 0.85 + 0.15 * sin(uTime * 13.0 + ph) : 1.0);
  vDist = length(mv.xyz);
  vY = w.y;
  vW = w.xyz;
}
`;

const MODEL_FRAG = /* glsl */ `
${COMMON}
in vec3 vCol;
in vec3 vLight;
in vec3 vEmis;
in float vDist;
in float vY;
in vec3 vW;
in float vSee;
uniform float uGhost;
uniform vec3 cameraPosition;
out vec4 outColor;
${FINISH_FN}
void main() {
  if (vY > uCut + 0.002) discard;
  if (vSee > 0.5 && uSee.w > 0.0) {
    // A tree between the eye and what it looks at is seen through, more so the nearer the middle of the
    // way it stands; and so is whatever grows right against the eye. Nothing at the far end of the way.
    vec3 ab = uSee.xyz - cameraPosition;
    float far = max(length(ab), 0.1);
    float along = clamp(dot(vW - cameraPosition, ab) / (far * far), 0.0, 1.0);
    // The way kept clear is a narrow cone from the eye: a window in the middle of the picture, no more. It
    // closes just before what is looked at, so that a tree standing there is left alone.
    float wide = min(uSee.w, 0.17 * along * far) * smoothstep(0.0, 3.0, (1.0 - along) * far);
    float keep = smoothstep(wide * 0.72, wide + 0.001, length(vW - (cameraPosition + ab * along)));
    keep = min(keep, smoothstep(1.8, 4.2, vDist));
    if (keep < 0.999 && keep <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
  }
  vec3 col = vCol * vLight + vEmis;
  if (uGhost > 0.0) {
    // Something planned and not yet made: a pale shape that shows through the dark.
    vec3 g = mix(vec3(0.35, 0.8, 1.0), vCol, 0.25) * (0.3 + 0.12 * sin(uTime * 3.0));
    outColor = vec4(finish(g + col * 0.3), uGhost);
    return;
  }
  outColor = vec4(finish(fogged(col, vDist)), 1.0);
}
`;

export interface ModelMatOpts {
  /** Light is carried in the corners (things that never move). */
  baked?: boolean;
  instanced?: boolean;
  /** Drawn as a plan: translucent, 0..1. */
  ghost?: number;
}

export function modelMaterial(o: ModelMatOpts = {}): THREE.RawShaderMaterial {
  const defines: Record<string, number> = {};
  if (o.baked) defines.BAKED = 1;
  if (o.instanced) defines.INSTANCED = 1;
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { ...U, uLit: { value: new THREE.Vector3(1, 0, 0) }, uGhost: { value: o.ghost ?? 0 } },
    vertexShader: MODEL_VERT,
    fragmentShader: MODEL_FRAG,
    defines,
    transparent: !!o.ghost,
    depthWrite: !o.ghost,
  });
}

// ---- the sky -----------------------------------------------------------------------------------------

export const SKY = {
  uZenith: { value: new THREE.Color(0.16, 0.32, 0.62) },
  uHorizon: { value: new THREE.Color(0.62, 0.72, 0.82) },
  uSunCol: { value: new THREE.Color(1.0, 0.9, 0.7) },
  uNight: { value: 0 },
  uRidge: { value: new THREE.Color(0.3, 0.36, 0.46) },
  /** Where the sun stands in the sky (the light itself comes from the moon by night). */
  uSkySun: { value: new THREE.Vector3(0.4, 0.8, 0.45).normalize() },
};

const SKY_VERT = /* glsl */ `
precision highp float;
in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

const SKY_FRAG = /* glsl */ `
${COMMON}
uniform vec3 uZenith, uHorizon, uSunCol, uRidge, uSkySun;
uniform float uNight;
in vec3 vDir;
out vec4 outColor;
${FINISH_FN}
float vn(float x, float s) {
  float i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash12(vec2(i, s)), hash12(vec2(i + 1.0, s)), f);
}
float vn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec3 d = normalize(vDir);
  float up = max(d.y, 0.0);
  vec3 col = mix(uHorizon, uZenith, pow(up, 0.5));
  float s = max(dot(d, uSkySun), 0.0);
  col += uSunCol * (pow(s, 900.0) * 6.0 + pow(s, 10.0) * 0.26 + pow(s, 3.0) * 0.05) * (1.0 - uNight);
  // The moon, opposite the sun, and the stars.
  float mo = max(dot(d, -uSkySun), 0.0);
  col += vec3(0.75, 0.82, 1.0) * (smoothstep(0.9993, 0.9996, mo) * 1.4 + pow(mo, 40.0) * 0.06) * uNight;
  vec3 g = floor(d * 190.0);
  float st = hash13(g);
  col += vec3(0.8, 0.88, 1.0) * step(0.9972, st) * (0.5 + 0.5 * sin(uTime * 2.0 + st * 900.0)) * uNight * smoothstep(0.02, 0.3, d.y);
  // Thin cloud, high up, drawn out by the wind.
  vec2 cp = d.xz / (d.y + 0.22) * vec2(0.55, 1.5) + vec2(uTime * 0.0035, 0.0);
  float cl = vn2(cp) * 0.55 + vn2(cp * 2.3 + 7.1) * 0.3 + vn2(cp * 5.1 + 3.3) * 0.15;
  cl = smoothstep(0.52, 0.86, cl) * smoothstep(0.03, 0.3, d.y);
  col = mix(col, mix(uHorizon, vec3(1.0), 0.6) * (0.35 + 0.65 * (1.0 - uNight)) + uSunCol * 0.2 * pow(s, 4.0) * (1.0 - uNight), cl * 0.55);
  // Low hills along the sky's edge, all the way round, pale with distance: there is one mountain here.
  float az = atan(d.x, -d.z);
  float r1 = 0.016 + 0.05 * (0.5 * vn(az * 5.0 + 3.0, 1.0) + 0.5 * vn(az * 13.0, 2.0));
  float r2 = 0.008 + 0.034 * (0.6 * vn(az * 9.0 + 11.0, 3.0) + 0.4 * vn(az * 27.0, 4.0));
  col = mix(col, mix(uRidge, uHorizon, 0.72), smoothstep(r1 + 0.004, r1, d.y));
  col = mix(col, mix(uRidge, uHorizon, 0.45), smoothstep(r2 + 0.004, r2, d.y));
  col = mix(col, uFogCol, smoothstep(0.014, -0.03, d.y));
  outColor = vec4(finish(col), 1.0);
}
`;

export function skyMaterial(): THREE.RawShaderMaterial {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { ...U, ...SKY },
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
  });
}

// ---- cloud and mist -----------------------------------------------------------------------------------

const CLOUD_VERT = /* glsl */ `
${COMMON}
in vec3 position;
/** Where the puff is, and how wide. */
in vec4 iPuff;
/** Its own number, how tall it is for its width, how thick, and where it is in its drift. */
in vec4 iLook;
uniform mat4 viewMatrix, projectionMatrix;
out vec2 vUv;
out float vSeed;
out float vThick;
out float vDist;
out float vSize;
void main() {
  vSize = iPuff.w;
  vec3 c = iPuff.xyz;
  // Cloud drifts; a small puff of mist keeps nearly to its place.
  float drift = min(1.0, iPuff.w / 26.0);
  c.x += sin(uTime * (0.013 + 0.05 * (1.0 - drift)) + iLook.w) * 7.0 * drift;
  c.z += cos(uTime * (0.009 + 0.04 * (1.0 - drift)) + iLook.w * 1.7) * 5.0 * drift;
  vec4 mv = viewMatrix * vec4(c, 1.0);
  mv.xy += position.xy * iPuff.w * vec2(1.0, iLook.y);
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vSeed = iLook.x;
  vThick = iLook.z;
  vDist = length(mv.xyz);
}
`;

const CLOUD_FRAG = /* glsl */ `
${COMMON}
in vec2 vUv;
in float vSeed;
in float vThick;
in float vDist;
in float vSize;
out vec4 outColor;
${FINISH_FN}
float vn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec2 p = vUv * 1.7 + vSeed * 19.0 + vec2(uTime * 0.006, 0.0);
  float n = vn2(p) * 0.6 + vn2(p * 2.4 + 5.0) * 0.4;
  // Round, with a ragged edge, and flatter underneath than on top.
  float r = length(vUv * vec2(1.0, vUv.y < 0.0 ? 1.35 : 1.0));
  float a = smoothstep(1.0, 0.3, r + (n - 0.5) * 0.75) * vThick;
  // Nothing of it right against the eye.
  a *= smoothstep(vSize * 0.2, vSize * 1.1, vDist);
  if (a < 0.004) discard;
  // Lit from above, shadowed underneath; it takes the colour of the hour.
  float top = clamp(vUv.y * 0.6 + 0.5 + (n - 0.5) * 0.5, 0.0, 1.0);
  vec3 col = vec3(0.95, 0.96, 0.98) * (uSun * (0.34 + 0.72 * top) + uSkyAmb * (0.75 + 0.3 * top));
  col = mix(uFogCol, col, exp(-vDist * uFogDen * 0.55));
  outColor = vec4(finish(col), a);
}
`;

export function cloudMaterial(): THREE.RawShaderMaterial {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: U,
    vertexShader: CLOUD_VERT,
    fragmentShader: CLOUD_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
  });
}

// ---- water coming down the mountain ----------------------------------------------------------------------

const FALL_VERT = /* glsl */ `
${COMMON}
in vec3 position;
/** Across the water (-1..1), along it (in cells), what it is (0 falling, 1 a pool), and how far it has welled up. */
in vec4 aFlow;
uniform mat4 viewMatrix, projectionMatrix;
out vec4 vFlow;
out vec3 vWorld;
out float vDist;
void main() {
  vec4 mv = viewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vFlow = aFlow;
  vWorld = position;
  vDist = length(mv.xyz);
}
`;

const FALL_FRAG = /* glsl */ `
${COMMON}
in vec4 vFlow;
in vec3 vWorld;
in float vDist;
out vec4 outColor;
${FINISH_FN}
float wn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  if (vWorld.y > uCut + 0.002) discard;
  float t = uTime;
  vec3 col;
  float a;
  if (vFlow.z < 0.5) {
    float u = vFlow.x, v = vFlow.y;
    // Streaks that run with the water, far longer than they are wide; white where it breaks.
    float s1 = wn2(vec2(u * 2.6 + 7.0, v * 0.2 - t * 1.7));
    float s2 = wn2(vec2(u * 8.0, v * 0.6 - t * 3.0));
    float foam = smoothstep(0.4, 0.82, s1 * 0.62 + s2 * 0.5);
    float side = 1.0 - smoothstep(0.62, 1.0, abs(u) + (s2 - 0.5) * 0.3);
    col = mix(vec3(0.16, 0.34, 0.46), vec3(0.9, 0.95, 1.0), foam);
    a = side * (0.6 + 0.4 * foam) * vFlow.w;
  } else {
    vec2 p = vFlow.xy;
    float r = length(p);
    float n = wn2(p * 3.0 + vec2(0.0, t * 0.12));
    // Rings going out from where the water comes down, and white water under it.
    float d = length(p - vec2(0.0, -0.55));
    float ring = smoothstep(0.72, 1.0, sin(d * 13.0 - t * 2.6) * 0.5 + 0.5) * smoothstep(1.1, 0.1, d);
    float churn = smoothstep(0.42, 0.0, d + (n - 0.5) * 0.2);
    // Deep and green-blue in the middle, clear and shallow at the rim.
    vec3 water = mix(vec3(0.022, 0.1, 0.13), vec3(0.09, 0.24, 0.24), smoothstep(0.35, 0.95, r));
    water += vec3(0.05, 0.08, 0.09) * smoothstep(0.55, 0.9, n);
    col = mix(water, vec3(0.8, 0.9, 0.95), clamp(ring * 0.5 + churn, 0.0, 1.0));
    a = smoothstep(1.0, 0.8, r + (n - 0.5) * 0.3) * mix(0.95, 0.7, smoothstep(0.6, 1.0, r));
  }
  if (a < 0.01) discard;
  // It takes the light of the hour, and the haze of the distance.
  col *= uSun * 0.72 + uSkyAmb * 0.9;
  col = mix(uFogCol, col, exp(-vDist * uFogDen));
  outColor = vec4(finish(col), a);
}
`;

export function fallMaterial(): THREE.RawShaderMaterial {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: U,
    vertexShader: FALL_VERT,
    fragmentShader: FALL_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
  });
}

// ---- plain colour: marks, outlines, dust ---------------------------------------------------------------

const FLAT_VERT = /* glsl */ `
precision highp float;
in vec3 position;
#ifdef INSTANCED
in mat4 instanceMatrix;
in vec4 iTint;
out vec4 vTint;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vWorld;
out vec3 vLocal;
void main() {
  mat4 mm = modelMatrix;
#ifdef INSTANCED
  mm = modelMatrix * instanceMatrix;
  vTint = iTint;
#endif
  vec4 w = mm * vec4(position, 1.0);
  vWorld = w.xyz;
  vLocal = position;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const FLAT_FRAG = /* glsl */ `
${COMMON}
uniform vec3 cameraPosition;
uniform vec4 uTint;
uniform float uStripe, uGrid;
in vec3 vWorld;
in vec3 vLocal;
#ifdef INSTANCED
in vec4 vTint;
#endif
out vec4 outColor;
void main() {
  if (vWorld.y > uCut + 0.03) discard;
  vec4 t = uTint;
#ifdef INSTANCED
  t = vTint;
#endif
  // Bands that stand still: enough to tell a mark from a shadow, and no more.
  float band = step(0.5, fract((vWorld.x + vWorld.y + vWorld.z) * 1.5));
  float a = t.a * mix(1.0, 0.8 + 0.2 * band, uStripe);
  // The lines between cells, so that what is marked can be counted.
  vec3 f = abs(fract(vWorld + 0.5) - 0.5);
  float wd = 0.009 + 0.0024 * distance(vWorld, cameraPosition);
  float lines = step(1.5, step(f.x, wd) + step(f.y, wd) + step(f.z, wd));
  a = mix(a, min(1.0, a * 1.6 + 0.16), lines * uGrid);
  outColor = vec4(pow(t.rgb, vec3(0.4545)) * (1.0 + 0.25 * lines * uGrid), a);
}
`;

export function flatMaterial(
  tint: [number, number, number, number],
  o: { stripe?: boolean; grid?: boolean; instanced?: boolean; depthTest?: boolean; side?: THREE.Side } = {},
): THREE.RawShaderMaterial {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { ...U, uTint: { value: new THREE.Vector4(...tint) }, uStripe: { value: o.stripe ? 1 : 0 }, uGrid: { value: o.grid ? 1 : 0 } },
    vertexShader: FLAT_VERT,
    fragmentShader: FLAT_FRAG,
    defines: o.instanced ? { INSTANCED: 1 } : {},
    transparent: true,
    depthWrite: false,
    depthTest: o.depthTest ?? true,
    side: o.side ?? THREE.DoubleSide,
  });
}

// ---- dust and sparks ---------------------------------------------------------------------------------

const DUST_VERT = /* glsl */ `
precision highp float;
in vec3 position;
in vec4 aTint;
in float aSize;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uScale;
out vec4 vTint;
void main() {
  vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uScale / max(-mv.z, 0.1);
  vTint = aTint;
}
`;

const DUST_FRAG = /* glsl */ `
precision highp float;
in vec4 vTint;
out vec4 outColor;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float a = smoothstep(0.5, 0.15, length(p)) * vTint.a;
  if (a < 0.01) discard;
  outColor = vec4(pow(vTint.rgb, vec3(0.4545)), a);
}
`;

export function dustMaterial(): THREE.RawShaderMaterial {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { uScale: { value: 600 } },
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    transparent: true,
    depthWrite: false,
  });
}
