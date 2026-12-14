import * as THREE from 'three';

/**
 * Converts a CSS #RRGGBB hex string directly into an exact sRGB Vector3 (0..1)
 * without linear gamma conversion, so pixel-art palette colors render 1:1 on screen.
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
  uniform vec3 uBeamPos;
  uniform float uBeamGlow;
  uniform float uSurgeX;
  uniform float uSurgeActive;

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
    vec3 N = normalize(vWorldNormal);
    if (!gl_FrontFacing) {
      N = -N;
    }

    // Key warm lab/studio light from upper-left-front
    vec3 L1 = normalize(vec3(-0.45, 0.74, 0.50));
    // Cool cyan rim fill from right-back
    vec3 L2 = normalize(vec3(0.65, 0.25, -0.45));

    float ndl1 = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0) * 0.28;

    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5) * 0.28;

    // Cyan-electric point light from the active Magnetron / Microwave beam
    vec3 toBeam = uBeamPos - vWorldPos;
    float distB = length(toBeam);
    float beamAtten = clamp(1.0 - distB / 7.2, 0.0, 1.0);
    float beamLit = max(dot(N, normalize(toBeam + vec3(0.0001))), 0.0) * beamAtten * beamAtten * uBeamGlow;

    float lum = 0.17 + ndl1 * 0.68 + ndl2 + rim + beamLit * 0.34;
    float dither = bayer4x4(gl_FragCoord.xy);
    float q = lum + dither * uDitherStrength;

    vec3 col;
    if (q < 0.34) {
      col = uShadowColor;
    } else if (q < 0.56) {
      col = uDarkColor;
    } else if (q < 0.80) {
      col = uBaseColor;
    } else {
      col = uHighColor;
    }

    // Subtle cyan microwave bounce light near waveguide/beam
    col = mix(col, vec3(0.22, 0.78, 0.98), clamp(beamLit * 0.38, 0.0, 0.42));

    // Emissive glow (hot cathode, friction heat molecules, glowing wave rings)
    col = mix(col, uEmissiveColor, clamp(uEmissiveStrength, 0.0, 1.0));

    // Speed ramp energy surge wave
    if (uSurgeActive > 0.01) {
      float waveCoord = vWorldPos.x * 0.65 + vWorldPos.y * 0.25;
      float band = exp(-pow((waveCoord - uSurgeX) * 1.5, 2.0));
      if (band + dither * 0.25 > 0.38) {
        col = mix(col, vec3(0.35, 0.92, 1.0), uSurgeActive * 0.55);
      }
    }

    // Bayer alpha dithering when cutaway shells peel open or scenes cross-stage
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
    : scaleClamp(base, 0.36, -0.02);
  const dark = scaleClamp(base, 0.66, 0.0);
  const high = opts.highlightHex
    ? hexToSrgbVec3(opts.highlightHex)
    : scaleClamp(base, 1.26, 0.08);
  const emissive = opts.emissiveHex
    ? hexToSrgbVec3(opts.emissiveHex)
    : new THREE.Vector3(0.22, 0.78, 0.98);

  return new THREE.ShaderMaterial({
    uniforms: {
      uShadowColor: {value: shadow},
      uDarkColor: {value: dark},
      uBaseColor: {value: base},
      uHighColor: {value: high},
      uEmissiveColor: {value: emissive},
      uEmissiveStrength: {value: opts.emissiveStrength ?? 0},
      uDitherStrength: {value: opts.ditherStrength ?? 0.22},
      uOpacity: {value: opts.opacity ?? 1},
      uBeamPos: {value: new THREE.Vector3(-0.6, -0.2, 0.8)},
      uBeamGlow: {value: 0.75},
      uSurgeX: {value: -10},
      uSurgeActive: {value: 0},
    },
    vertexShader: PIXEL_VERTEX_SHADER,
    fragmentShader: PIXEL_FRAGMENT_SHADER,
    side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export function createPixelOutlineMaterial(
  thickness = 0.052,
  inkHex = '#080b16',
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uThickness: {value: thickness},
      uInkColor: {value: hexToSrgbVec3(inkHex)},
      uOpacity: {value: 1.0},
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
 * Full-screen ordered-dithered background quad:
 * - Warm 1945 vintage amber/olive radar lab wall in Real Speed acts (0 = warm 1945 lab)
 * - Deep engineering blueprint navy grid in Cutaway Science acts (1 = cutaway navy)
 */
export function createDitherSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uCutawayBlend: {value: 0},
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
        float y = clamp(vUv.y + d * 0.07, 0.0, 1.0);

        // Warm 1945 vintage laboratory amber-dusk gradient (5 discrete pixel bands)
        vec3 warmCol;
        if (y < 0.24) {
          warmCol = vec3(0.95, 0.67, 0.29); // warm tungsten glow #f2ab4a
        } else if (y < 0.44) {
          warmCol = vec3(0.84, 0.45, 0.22); // vintage copper #d67338
        } else if (y < 0.64) {
          warmCol = vec3(0.56, 0.27, 0.26); // brick shadow #8f4542
        } else if (y < 0.82) {
          warmCol = vec3(0.30, 0.19, 0.28); // lab slate #4d3047
        } else {
          warmCol = vec3(0.16, 0.12, 0.22); // rafters #291f38
        }

        // Deep blueprint navy cutaway background with pixel engineering grid
        vec3 navyBase = y < 0.5
          ? vec3(0.055, 0.086, 0.172)
          : vec3(0.035, 0.055, 0.122);

        float gx = mod(gl_FragCoord.x, 18.0);
        float gy = mod(gl_FragCoord.y, 18.0);
        if (gx < 1.0 || gy < 1.0) {
          navyBase += vec3(0.024, 0.046, 0.092);
        }

        float useNavy = (uCutawayBlend + d * 0.45 > 0.5) ? 1.0 : 0.0;
        vec3 finalCol = mix(warmCol, navyBase, useNavy);

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}
