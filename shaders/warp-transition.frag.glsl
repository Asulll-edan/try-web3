uniform sampler2D uSceneA;
uniform sampler2D uSceneB;
uniform sampler2D uDisplacementMap;
uniform float uProgress;
uniform float uChromaticStrength;
uniform float uFrostStrength;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  // Displacement warp
  vec4 disp = texture2D(uDisplacementMap, vUv);
  float warpX = (disp.r - 0.5) * uFrostStrength * uProgress;
  float warpY = (disp.g - 0.5) * uFrostStrength * uProgress;

  vec2 warpedUv = vUv + vec2(warpX, warpY);

  // Chromatic aberration on transition edge
  float edgeFactor = smoothstep(0.3, 0.7, uProgress);
  float chromStr = uChromaticStrength * edgeFactor;

  vec4 colorA_r = texture2D(uSceneA, warpedUv + vec2(chromStr, 0.0));
  vec4 colorA_g = texture2D(uSceneA, warpedUv);
  vec4 colorA_b = texture2D(uSceneA, warpedUv - vec2(chromStr, 0.0));
  vec4 sceneA = vec4(colorA_r.r, colorA_g.g, colorA_b.b, 1.0);

  vec4 colorB_r = texture2D(uSceneB, warpedUv + vec2(chromStr, 0.0));
  vec4 colorB_g = texture2D(uSceneB, warpedUv);
  vec4 colorB_b = texture2D(uSceneB, warpedUv - vec2(chromStr, 0.0));
  vec4 sceneB = vec4(colorB_r.r, colorB_g.g, colorB_b.b, 1.0);

  // Smooth dissolve with scanline wipe
  float scanline = smoothstep(
    uProgress - 0.15,
    uProgress + 0.15,
    vUv.y + (hash(vUv) - 0.5) * 0.08
  );

  vec4 blended = mix(sceneA, sceneB, scanline);

  // Frost vignette at edge
  float frost = edgeFactor * (1.0 - edgeFactor) * 4.0;
  vec2 center = vUv - 0.5;
  float radial = 1.0 - length(center) * 2.0;
  float frostVig = frost * (1.0 - radial) * uFrostStrength * 2.0;

  blended.rgb += frostVig * vec3(0.3, 0.6, 1.0);
  blended.rgb = mix(blended.rgb, vec3(1.0), frostVig * 0.15);

  gl_FragColor = blended;
}
