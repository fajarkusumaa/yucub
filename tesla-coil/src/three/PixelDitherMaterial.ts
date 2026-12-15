import * as THREE from 'three';

/**
 * Converts a CSS #RRGGBB hex string directly into an exact sRGB Vector3 (0..1)
 * without linear gamma conversion, so pixel-art palette colors render 1:1.
 */
export function hexToSrgbVec3(hex: string): THREE.Vector3 {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  return new THREE.Vector3(r, g, b);
}

function scaleClamp(v: THREE.Vector3, mul: number, add = 0): THREE.Vector3 {
  return new THREE.Vector3(
    Math.min(1, Math.max(0, v.x * mul + add)),
    Math.min(1, Math.max(0, v.y * mul + add)),
    Math.min(1, Math.max(0, v.z * mul + add)),
  );
}

export type PixelMaterialOptions = {
  readonly baseHex: string;
  readonly shadowHex?: string;
  readonly highlightHex?: string;
  readonly emissiveHex?: string;
  readonly emissiveStrength?: number;
  readonly ditherStrength?: number;
  readonly opacity?: number;
  readonly doubleSided?: boolean;
  readonly flatFacets?: boolean;
};

const PIXEL_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const PIXEL_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uShadowColor;
  uniform vec3 uDarkColor;
  uniform vec3 uBaseColor;
  uniform vec3 uHighColor;
  uniform vec3 uEmissiveColor;
  uniform float uEmissiveStrength;
  uniform float uDitherStrength;
  uniform float uOpacity;
  uniform vec3 uEnergyPos;
  uniform vec3 uEnergyColor;
  uniform float uEnergyGlow;
  uniform float uFlatFacets;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  float bayer4x4(vec2 coord) {
    int x = int(mod(coord.x, 4.0));
    int y = int(mod(coord.y, 4.0));
    int idx = y * 4 + x;
    float m[16] = float[16](
       0.0,  8.0,  2.0, 10.0,
      12.0,  4.0, 14.0,  6.0,
       3.0, 11.0,  1.0,  9.0,
      15.0,  7.0, 13.0,  5.0
    );
    return (m[idx] + 0.5) / 16.0 - 0.5;
  }

  void main() {
    // Optional true flat low-poly facet normals via screen-space derivatives (ref_2 toroid look!)
    vec3 N = uFlatFacets > 0.5
      ? normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)))
      : normalize(vWorldNormal);

    if (!gl_FrontFacing && uFlatFacets < 0.5) {
      N = -N;
    }

    // Crisp upper-left key light + cool right rim fill
    vec3 L1 = normalize(vec3(-0.48, 0.78, 0.42));
    vec3 L2 = normalize(vec3(0.65, 0.28, -0.45));

    float ndl1 = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0) * 0.30;

    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4) * 0.24;

    // Local energy glow (cyan toroid arc / orange spark / teal near-field)
    vec3 toEnergy = uEnergyPos - vWorldPos;
    float distE = length(toEnergy);
    float energyAtten = clamp(1.0 - distE / 5.2, 0.0, 1.0);
    float energyLit = max(dot(N, normalize(toEnergy + vec3(0.0001))), 0.0) * energyAtten * energyAtten * uEnergyGlow;

    float lum = 0.19 + ndl1 * 0.68 + ndl2 + rim + energyLit * 0.36;
    float dither = bayer4x4(gl_FragCoord.xy);
    float q = lum + dither * uDitherStrength;

    vec3 col;
    if (q < 0.35) {
      col = uShadowColor;
    } else if (q < 0.57) {
      col = uDarkColor;
    } else if (q < 0.81) {
      col = uBaseColor;
    } else {
      col = uHighColor;
    }

    // Bounce energy tint
    col = mix(col, uEnergyColor, clamp(energyLit * 0.42, 0.0, 0.48));

    // Emissive glow
    col = mix(col, uEmissiveColor, clamp(uEmissiveStrength, 0.0, 1.0));

    // Ordered Bayer alpha cutout for smooth pixel-art staging fades
    if (uOpacity < 0.99) {
      if (uOpacity + dither * 0.85 < 0.48) {
        discard;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createPixelDitherMaterial(
  opts: PixelMaterialOptions,
): THREE.ShaderMaterial {
  const base = hexToSrgbVec3(opts.baseHex);
  const shadow = opts.shadowHex
    ? hexToSrgbVec3(opts.shadowHex)
    : scaleClamp(base, 0.38, -0.02);
  const dark = scaleClamp(base, 0.68, 0.0);
  const high = opts.highlightHex
    ? hexToSrgbVec3(opts.highlightHex)
    : scaleClamp(base, 1.24, 0.09);
  const emissive = opts.emissiveHex
    ? hexToSrgbVec3(opts.emissiveHex)
    : new THREE.Vector3(0.22, 0.78, 0.98);

  return new THREE.ShaderMaterial({
    uniforms: {
      uShadowColor: { value: shadow },
      uDarkColor: { value: dark },
      uBaseColor: { value: base },
      uHighColor: { value: high },
      uEmissiveColor: { value: emissive },
      uEmissiveStrength: { value: opts.emissiveStrength ?? 0 },
      uDitherStrength: { value: opts.ditherStrength ?? 0.2 },
      uOpacity: { value: opts.opacity ?? 1 },
      uEnergyPos: { value: new THREE.Vector3(0, 3.0, 0) },
      uEnergyColor: { value: hexToSrgbVec3('#38BDF8') },
      uEnergyGlow: { value: 0.7 },
      uFlatFacets: { value: opts.flatFacets ? 1.0 : 0.0 },
    },
    vertexShader: PIXEL_VERTEX_SHADER,
    fragmentShader: PIXEL_FRAGMENT_SHADER,
    side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export function createPixelOutlineMaterial(
  thickness = 0.045,
  inkHex = '#09131F',
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness },
      uInkColor: { value: hexToSrgbVec3(inkHex) },
      uOpacity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec3 extruded = position + normalize(normal) * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uInkColor;
      uniform float uOpacity;
      void main() {
        if (uOpacity < 0.5) discard;
        gl_FragColor = vec4(uInkColor, 1.0);
      }
    `,
    side: THREE.BackSide,
  });
}

/**
 * Full-screen ordered-dithered sky backdrop:
 * - uCutawayBlend = 0: Warm golden-hour sunset Bayer-dithered sky (Scenes 1 & 9)
 * - uCutawayBlend = 1: Deep blueprint navy sky backdrop (Scenes 2..8);
 *   the isometric grid and orange Bayer-dithered floor band are rendered in true
 *   3D world-space by createBlueprintFloorMaterial & createBlueprintWallMaterial so
 *   their perspective matches the active 3D camera angle on every scene!
 */
export function createTeslaSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uCutawayBlend: { value: 0 },
      uTensionRed: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uCutawayBlend;
      uniform float uTensionRed;
      varying vec2 vUv;

      float bayer4x4(vec2 coord) {
        int x = int(mod(coord.x, 4.0));
        int y = int(mod(coord.y, 4.0));
        int idx = y * 4 + x;
        float m[16] = float[16](
           0.0,  8.0,  2.0, 10.0,
          12.0,  4.0, 14.0,  6.0,
           3.0, 11.0,  1.0,  9.0,
          15.0,  7.0, 13.0,  5.0
        );
        return (m[idx] + 0.5) / 16.0 - 0.5;
      }

      void main() {
        float d = bayer4x4(gl_FragCoord.xy);
        float y = clamp(vUv.y + d * 0.06, 0.0, 1.0);

        // Warm golden-hour sunset gradient (5 discrete pixel bands matching scene_01_hook)
        vec3 warmCol;
        if (y < 0.25) {
          warmCol = vec3(0.42, 0.24, 0.22);
        } else if (y < 0.45) {
          warmCol = vec3(0.95, 0.72, 0.40);
        } else if (y < 0.65) {
          warmCol = vec3(0.92, 0.59, 0.33);
        } else if (y < 0.82) {
          warmCol = vec3(0.84, 0.48, 0.34);
        } else {
          warmCol = vec3(0.75, 0.43, 0.37);
        }

        // Deep blueprint navy sky backdrop (matches horizon color of 3D floor plane)
        vec3 navyBase = mix(
          vec3(0.055, 0.133, 0.227), // #0e223a
          vec3(0.082, 0.188, 0.305), // #15304e
          clamp(1.0 - abs(vUv.y - 0.48) * 1.3 + d * 0.12, 0.0, 1.0)
        );

        // Subtle tension crimson vignette during Problem / New Problem beats
        if (uTensionRed > 0.01) {
          float edge = clamp(length((vUv - vec2(0.5, 0.5)) * vec2(1.1, 1.3)) - 0.35, 0.0, 1.0);
          navyBase = mix(navyBase, vec3(0.24, 0.06, 0.10), edge * uTensionRed * 0.55);
        }

        float useNavy = (uCutawayBlend + d * 0.45 > 0.5) ? 1.0 : 0.0;
        vec3 finalCol = mix(warmCol, navyBase, useNavy);
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}

/**
 * True 3D World-Space Blueprint Floor Plane:
 * Renders perspective-accurate blueprint grid lines + the signature ref_2
 * warm orange Bayer-dithered runway band directly in 3D world coordinates so
 * every camera angle (Isometric, Top-Down, Upward Hero, Macro) aligns 1:1 with the 3D objects.
 */
export function createBlueprintFloorMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBandCenterX: { value: 0.95 },
      uBandHalfWidth: { value: 1.05 },
      uGridScale: { value: 1.0 },
      uTensionRed: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uBandCenterX;
      uniform float uBandHalfWidth;
      uniform float uGridScale;
      uniform float uTensionRed;
      varying vec3 vWorldPos;

      float bayer4x4(vec2 coord) {
        int x = int(mod(coord.x, 4.0));
        int y = int(mod(coord.y, 4.0));
        int idx = y * 4 + x;
        float m[16] = float[16](
           0.0,  8.0,  2.0, 10.0,
          12.0,  4.0, 14.0,  6.0,
           3.0, 11.0,  1.0,  9.0,
          15.0,  7.0, 13.0,  5.0
        );
        return (m[idx] + 0.5) / 16.0 - 0.5;
      }

      void main() {
        float d = bayer4x4(gl_FragCoord.xy);
        float dist = length(vWorldPos.xz);
        float fog = clamp((dist - 10.0) / 18.0, 0.0, 1.0);

        // Deep blueprint navy floor base with subtle pixel halftone variation
        vec3 baseNavy = vec3(0.068, 0.165, 0.275);
        vec3 horizonNavy = vec3(0.055, 0.133, 0.227);
        vec3 col = mix(baseNavy, horizonNavy, clamp(fog + d * 0.15, 0.0, 1.0));

        // Perspective-accurate 3D world-space blueprint grid lines using screen-space derivatives
        vec2 coord = vWorldPos.xz / uGridScale;
        vec2 grid = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(0.0001));
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);
        float crispLine = step(0.35, line) * (1.0 - fog * 0.85);
        col += vec3(0.075, 0.155, 0.245) * crispLine;

        // Subtle tension red tint at outer edge during Problem / New Problem beats
        if (uTensionRed > 0.01) {
          col = mix(col, vec3(0.18, 0.06, 0.10), clamp((dist - 4.0) / 10.0, 0.0, 0.55) * uTensionRed);
        }

        // Signature ref_2 warm orange/amber Bayer-dithered band aligned to the 3D Z-axis
        // (runs cleanly lower-left to upper-right from our +X/+Z isometric camera!)
        float dx = abs(vWorldPos.x - uBandCenterX);
        if (dx < uBandHalfWidth && fog < 0.82) {
          float edgeDist = uBandHalfWidth - dx;
          float pxWidth = max(fwidth(vWorldPos.x), 0.01) * 1.45;
          float isBorder = step(edgeDist, pxWidth);
          float checker = d > 0.0 ? 1.0 : 0.0;
          vec3 orangeLight = vec3(0.95, 0.64, 0.27); // #f2a345
          vec3 orangeDark = vec3(0.83, 0.48, 0.18);  // #d47a2e
          vec3 bandCol = mix(orangeDark, orangeLight, checker);
          bandCol = mix(bandCol, vec3(0.04, 0.09, 0.15), isBorder);
          // Fade orange band cleanly into horizon navy far away
          float bandFade = clamp((dist - 12.0) / 10.0, 0.0, 1.0);
          col = mix(bandCol, horizonNavy, bandFade);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * True 3D World-Space Vertical Blueprint Grid Wall:
 * Gives upward/macro camera angles matching vertical perspective grid lines
 * that fade smoothly into the deep navy sky backdrop.
 */
export function createBlueprintWallMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uGridScale: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uGridScale;
      varying vec3 vWorldPos;

      void main() {
        // Use world (x + z) and world y so both X-wall and Z-wall share exact 1-unit spacing
        vec2 coord = vec2(vWorldPos.x + vWorldPos.z, vWorldPos.y) / uGridScale;
        vec2 grid = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(0.0001));
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);
        float crispLine = step(0.35, line);

        float heightFade = 1.0 - clamp((vWorldPos.y - 1.5) / 11.0, 0.0, 1.0);
        float lateralFade = 1.0 - clamp(length(vWorldPos.xz) / 22.0, 0.0, 1.0);
        float alpha = crispLine * heightFade * lateralFade * 0.42;

        if (alpha < 0.02) discard;
        gl_FragColor = vec4(0.16, 0.34, 0.52, alpha);
      }
    `,
  });
}
