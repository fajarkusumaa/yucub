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

    vec3 L1 = normalize(vec3(-0.42, 0.78, 0.46));
    vec3 L2 = normalize(vec3(0.62, 0.22, -0.45));

    float ndl1 = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0) * 0.26;

    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5) * 0.25;

    float lum = 0.18 + ndl1 * 0.68 + ndl2 + rim;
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

    // Subtle deep-sea blue tint on underwater objects (y < 0.8)
    if (vWorldPos.y < 0.85) {
      float depthTint = clamp((0.85 - vWorldPos.y) * 0.08, 0.0, 0.24);
      col = mix(col, vec3(0.05, 0.34, 0.62), depthTint);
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
    : scaleClamp(base, 0.36, -0.02);
  const dark = scaleClamp(base, 0.66, 0.0);
  const high = opts.highlightHex
    ? hexToSrgbVec3(opts.highlightHex)
    : scaleClamp(base, 1.26, 0.08);
  const emissive = opts.emissiveHex
    ? hexToSrgbVec3(opts.emissiveHex)
    : new THREE.Vector3(0.2, 0.8, 1.0);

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
    },
    vertexShader: PIXEL_VERTEX_SHADER,
    fragmentShader: PIXEL_FRAGMENT_SHADER,
    side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export function createPixelOutlineMaterial(
  thickness = 0.048,
  inkHex = '#070c18',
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
 * Full-screen ordered-dithered Ocean Cross-Section Sky + Deep Sea Water Backdrop!
 * Smoothly shifts water-line height (uWaterlineUv) as the camera dives to the seabed or rises to the surface!
 */
export function createOceanSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uWaterlineUv: {value: 0.62}, // screen UV y where ocean surface sits
      uTime: {value: 0},
      uBlueprintGrid: {value: 0},
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uWaterlineUv;
      uniform float uTime;
      uniform float uBlueprintGrid;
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
        float wave = sin(vUv.x * 16.0 + uTime * 3.8) * 0.008 + cos(vUv.x * 9.0 - uTime * 2.3) * 0.005;
        float surfY = uWaterlineUv + wave;

        vec3 col;
        if (vUv.y > surfY) {
          // Above Ocean: Warm Golden-Cyan Coastal Sky
          float skyH = clamp((vUv.y - surfY) / max(0.05, 1.0 - surfY) + d * 0.08, 0.0, 1.0);
          if (skyH < 0.25) {
            col = vec3(0.97, 0.78, 0.42); // warm horizon gold
          } else if (skyH < 0.52) {
            col = vec3(0.45, 0.78, 0.92); // coastal sky cyan
          } else if (skyH < 0.78) {
            col = vec3(0.18, 0.48, 0.76); // upper sky blue
          } else {
            col = vec3(0.09, 0.22, 0.44); // zenith navy
          }
        } else if (vUv.y > surfY - 0.014) {
          // Crisp White-Cyan Ocean Surface Foam Crest!
          col = vec3(0.84, 0.97, 1.0);
        } else {
          // Below Ocean Surface: Layered Deep-Sea Cross-Section Gradient
          float depth = clamp((surfY - vUv.y) / max(0.1, surfY) + d * 0.075, 0.0, 1.0);
          if (depth < 0.22) {
            col = vec3(0.08, 0.56, 0.78); // sunlit turquoise
          } else if (depth < 0.48) {
            col = vec3(0.05, 0.36, 0.62); // mid ocean blue
          } else if (depth < 0.74) {
            col = vec3(0.04, 0.21, 0.42); // deep ocean indigo
          } else {
            col = vec3(0.03, 0.11, 0.25); // abyssal trench navy
          }

          // Subtle underwater engineering grid in blueprint steps
          if (uBlueprintGrid > 0.05) {
            float gx = mod(gl_FragCoord.x, 18.0);
            float gy = mod(gl_FragCoord.y, 18.0);
            if (gx < 1.0 || gy < 1.0) {
              col += vec3(0.03, 0.07, 0.12) * uBlueprintGrid;
            }
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
