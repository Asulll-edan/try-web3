uniform float uTime;
uniform vec3 uAtmosphereColor;
uniform vec3 uSurfaceColor;
uniform vec3 uDeepColor;
uniform sampler2D uTexture;
uniform sampler2D uCloudMap;
uniform float uCloudOpacity;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vElevation;

void main() {
  // Fresnel atmosphere glow
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float fresnel = dot(viewDir, vNormal);
  fresnel = clamp(1.0 - fresnel, 0.0, 1.0);
  fresnel = pow(fresnel, 2.5);

  // Surface color blend based on elevation
  float t = clamp((vElevation + 0.1) / 0.2, 0.0, 1.0);
  vec3 baseColor = mix(uDeepColor, uSurfaceColor, t);

  // Texture overlay
  vec4 texColor = texture2D(uTexture, vUv + vec2(uTime * 0.005, 0.0));
  baseColor = mix(baseColor, baseColor * texColor.rgb * 1.4, 0.7);

  // Cloud layer
  float cloudT = uTime * 0.008;
  vec4 clouds = texture2D(uCloudMap, vUv + vec2(cloudT, cloudT * 0.3));
  baseColor = mix(baseColor, vec3(1.0), clouds.r * uCloudOpacity);

  // Diffuse lighting (fake sun from top-right)
  vec3 lightDir = normalize(vec3(1.5, 1.0, 2.0));
  float diff = max(dot(vNormal, lightDir), 0.0);
  float ambient = 0.08;
  vec3 lit = baseColor * (ambient + diff * 0.92);

  // Atmosphere rim
  vec3 atmoColor = uAtmosphereColor * fresnel * 1.8;

  // Specular
  vec3 halfVec = normalize(lightDir + viewDir);
  float spec = pow(max(dot(vNormal, halfVec), 0.0), 64.0) * 0.3;

  vec3 finalColor = lit + atmoColor + spec;

  // Night-side city lights
  float nightFactor = clamp(1.0 - diff * 2.5, 0.0, 1.0);
  vec3 cityLights = vec3(0.9, 0.7, 0.3) * nightFactor * 0.15;
  finalColor += cityLights;

  gl_FragColor = vec4(finalColor, 1.0);
}
