export const planetVert = `
uniform float uTime;
uniform float uDisplacementStrength;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vElevation;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vPosition = position;
  float n1 = snoise(position * 1.2 + uTime * 0.05);
  float n2 = snoise(position * 2.4 - uTime * 0.03) * 0.5;
  float n3 = snoise(position * 4.8 + uTime * 0.07) * 0.25;
  float elevation = (n1 + n2 + n3) * uDisplacementStrength;
  vElevation = elevation;
  vec3 displaced = position + normal * elevation;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`

export const planetFrag = `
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
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float fresnel = dot(viewDir, vNormal);
  fresnel = clamp(1.0 - fresnel, 0.0, 1.0);
  fresnel = pow(fresnel, 2.5);
  float t = clamp((vElevation + 0.1) / 0.2, 0.0, 1.0);
  vec3 baseColor = mix(uDeepColor, uSurfaceColor, t);
  vec4 texColor = texture2D(uTexture, vUv + vec2(uTime * 0.005, 0.0));
  baseColor = mix(baseColor, baseColor * texColor.rgb * 1.4, 0.7);
  float cloudT = uTime * 0.008;
  vec4 clouds = texture2D(uCloudMap, vUv + vec2(cloudT, cloudT * 0.3));
  baseColor = mix(baseColor, vec3(1.0), clouds.r * uCloudOpacity);
  vec3 lightDir = normalize(vec3(1.5, 1.0, 2.0));
  float diff = max(dot(vNormal, lightDir), 0.0);
  vec3 lit = baseColor * (0.08 + diff * 0.92);
  vec3 atmoColor = uAtmosphereColor * fresnel * 1.8;
  vec3 halfVec = normalize(lightDir + viewDir);
  float spec = pow(max(dot(vNormal, halfVec), 0.0), 64.0) * 0.3;
  vec3 finalColor = lit + atmoColor + spec;
  float nightFactor = clamp(1.0 - diff * 2.5, 0.0, 1.0);
  finalColor += vec3(0.9, 0.7, 0.3) * nightFactor * 0.15;
  gl_FragColor = vec4(finalColor, 1.0);
}
`

export const galaxyVert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const galaxyFrag = `
uniform float uTime;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p) {
  float v=0.0; float a=0.5;
  mat2 rot=mat2(cos(0.5),sin(0.5),-sin(0.5),cos(0.5));
  for(int i=0;i<5;i++){v+=a*noise(p);p=rot*p*2.0+vec2(100.0);a*=0.5;}
  return v;
}
void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  float t = uTime * 0.04;
  vec2 q = vec2(fbm(uv+t), fbm(uv+vec2(1.0,t)));
  vec2 r = vec2(fbm(uv+q+vec2(1.7,9.2)+0.15*t), fbm(uv+q+vec2(8.3,2.8)+0.126*t));
  float f = fbm(uv+r);
  float c = clamp(f*f*4.0+0.6*f+0.5, 0.0, 1.0);
  vec3 col = mix(uColor1, uColor2, clamp(f*f*4.0,0.0,1.0));
  col = mix(col, uColor3, clamp(length(q),0.0,1.0));
  col *= f * 2.2;
  float star = pow(max(0.0,1.0-abs(noise(uv*40.0+t*0.5)-0.5)*8.0),3.0);
  col += star * 0.6;
  gl_FragColor = vec4(col*c, 1.0);
}
`