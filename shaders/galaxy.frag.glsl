uniform float uTime;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

varying vec2 vUv;
varying vec3 vPosition;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1,0)), f.x),
    mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  vec2 shift = vec2(100.0);
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.0 + shift;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  float t = uTime * 0.04;

  vec2 q = vec2(fbm(uv + t), fbm(uv + vec2(1.0, t)));
  vec2 r = vec2(
    fbm(uv + 1.0 * q + vec2(1.7, 9.2) + 0.15 * t),
    fbm(uv + 1.0 * q + vec2(8.3, 2.8) + 0.126 * t)
  );

  float f = fbm(uv + r);
  float c = clamp((f * f * 4.0 + 0.6 * f + 0.5), 0.0, 1.0);

  vec3 col = mix(uColor1, uColor2, clamp(f * f * 4.0, 0.0, 1.0));
  col = mix(col, uColor3, clamp(length(q), 0.0, 1.0));
  col = mix(col, uColor1 * 1.5, clamp(length(r.x), 0.0, 1.0));
  col *= f * 2.2;

  // Star sparkle
  float star = pow(max(0.0, 1.0 - abs(noise(uv * 40.0 + t * 0.5) - 0.5) * 8.0), 3.0);
  col += star * 0.6;

  gl_FragColor = vec4(col * c, 1.0);
}
