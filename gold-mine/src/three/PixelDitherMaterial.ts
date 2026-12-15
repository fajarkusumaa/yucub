import * as THREE from 'three';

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
  readonly depthShade?: boolean;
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
  uniform float uDepthShade;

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

    // Warm desert sunlit key light from upper-left-front + cool twilight fill
    vec3 L1 = normalize(vec3(-0.46, 0.78, 0.44));
    vec3 L2 = normalize(vec3(0.60, 0.25, -0.48));

    float ndl1 = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0) * 0.28;

    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.22;

    float lum = 0.20 + ndl1 * 0.66 + ndl2 + rim;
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

    // Subtle cool subterranean ambient occlusion deeper in the shaft
    if (uDepthShade > 0.5 && vWorldPos.y < -0.6) {
      float depthTint = clamp((-0.6 - vWorldPos.y) * 0.065, 0.0, 0.20);
      col = mix(col, vec3(0.05, 0.08, 0.16), depthTint);
    }

    col = mix(col, uEmissiveColor, clamp(uEmissiveStrength, 0.0, 1.0));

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
    : scaleClamp(base, 1.24, 0.07);
  const emissive = opts.emissiveHex
    ? hexToSrgbVec3(opts.emissiveHex)
    : new THREE.Vector3(1.0, 0.82, 0.2);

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
      uDepthShade: {value: opts.depthShade === false ? 0 : 1},
    },
    vertexShader: PIXEL_VERTEX_SHADER,
    fragmentShader: PIXEL_FRAGMENT_SHADER,
    side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export function createPixelOutlineMaterial(
  thickness = 0.042,
  inkHex = '#090d1a',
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
 * Full-screen ordered-dithered Desert Sunset Sky + Subterranean Blueprint Cutaway Backdrop.
 * Locks the horizon line to the 3D terrain surface so the diorama feels grounded in an arid goldfield.
 */
export function createDesertSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uHorizonUv: {value: 0.67},
      uTime: {value: 0},
      uAlertTint: {value: 0},
      uGridOpacity: {value: 0.55},
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uHorizonUv;
      uniform float uTime;
      uniform float uAlertTint;
      uniform float uGridOpacity;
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
        // Stepped distant desert mesa silhouette right above horizon
        float mesaX = floor(vUv.x * 26.0) / 26.0;
        float mesaH = 0.016
          + step(0.12, mesaX) * (1.0 - step(0.32, mesaX)) * 0.022
          + step(0.68, mesaX) * (1.0 - step(0.89, mesaX)) * 0.028
          + step(0.74, mesaX) * (1.0 - step(0.83, mesaX)) * 0.014;
        float horizon = uHorizonUv;

        vec3 col;
        if (vUv.y > horizon + mesaH) {
          // Warm arid outback sunset sky transitioning to crisp twilight indigo
          float skyH = clamp((vUv.y - horizon) / max(0.08, 1.0 - horizon) + d * 0.08, 0.0, 1.0);
          if (skyH < 0.22) {
            col = vec3(0.96, 0.69, 0.34); // golden desert horizon
          } else if (skyH < 0.44) {
            col = vec3(0.84, 0.44, 0.29); // warm terracotta dusk
          } else if (skyH < 0.68) {
            col = vec3(0.24, 0.34, 0.52); // twilight slate blue
          } else {
            col = vec3(0.08, 0.14, 0.27); // deep zenith navy
          }

          // Crisp subtle pixel sun disc resting cleanly above the left desert horizon
          vec2 sunPos = vec2(0.16, horizon + 0.075);
          vec2 p = vec2((vUv.x - sunPos.x) * 0.5625, vUv.y - sunPos.y);
          float dist = length(p);
          if (dist < 0.032) {
            col = vec3(1.0, 0.94, 0.68);
          } else if (dist < 0.050 + d * 0.010) {
            col = mix(col, vec3(0.99, 0.78, 0.42), 0.55);
          }
        } else if (vUv.y > horizon) {
          // Distant desert mesa silhouettes
          col = vec3(0.34, 0.19, 0.18);
        } else {
          // Subterranean engineering cutaway void
          float depth = clamp((horizon - vUv.y) / max(0.1, horizon) + d * 0.075, 0.0, 1.0);
          if (depth < 0.25) {
            col = vec3(0.11, 0.13, 0.21);
          } else if (depth < 0.60) {
            col = vec3(0.07, 0.09, 0.16);
          } else {
            col = vec3(0.04, 0.06, 0.11);
          }

          // Subtle engineering blueprint grid
          if (uGridOpacity > 0.05) {
            float gx = mod(gl_FragCoord.x, 18.0);
            float gy = mod(gl_FragCoord.y, 18.0);
            if (gx < 1.0 || gy < 1.0) {
              vec3 gridCol = mix(vec3(0.05, 0.09, 0.15), vec3(0.16, 0.05, 0.06), uAlertTint);
              col += gridCol * uGridOpacity;
            }
          }
        }

        // Subtle crimson warning atmosphere pulse during Scene 2 collapse
        if (uAlertTint > 0.01) {
          float edge = clamp(abs(vUv.x - 0.5) * 1.8, 0.0, 1.0);
          col = mix(col, vec3(0.32, 0.06, 0.08), uAlertTint * edge * 0.28);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
