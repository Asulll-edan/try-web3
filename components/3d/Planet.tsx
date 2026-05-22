'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'
import { useControls } from 'leva'

const planetVert = `
uniform float uTime;
uniform float uDisplacementStrength;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vElevation;

vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

void main(){
  vUv=uv;
  vNormal=normalize(normalMatrix*normal);
  vPosition=position;
  float n1=snoise(position*1.8+uTime*0.04);
  float n2=snoise(position*3.6-uTime*0.02)*0.5;
  float n3=snoise(position*7.2+uTime*0.06)*0.25;
  float elevation=(n1+n2+n3)*uDisplacementStrength;
  vElevation=elevation;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*elevation,1.0);
}
`

const planetFrag = `
uniform float uTime;
uniform vec3 uAtmosphereColor;
uniform sampler2D uTexture;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vElevation;

void main(){
  vec3 viewDir=normalize(cameraPosition-vPosition);
  float fresnel=pow(clamp(1.0-dot(viewDir,vNormal),0.0,1.0),2.2);
  vec4 texColor=texture2D(uTexture,vUv+vec2(uTime*0.003,0.0));
  vec3 surface=texColor.rgb;
  float craterDepth=clamp(-vElevation*8.0,0.0,1.0);
  surface=mix(surface,surface*0.6,craterDepth*0.4);
  vec3 lightDir=normalize(vec3(2.0,1.0,2.5));
  float diff=max(dot(vNormal,lightDir),0.0);
  vec3 halfVec=normalize(lightDir+viewDir);
  float spec=pow(max(dot(vNormal,halfVec),0.0),32.0)*0.15;
  vec3 lit=surface*(0.12+diff*0.88)+spec;
  vec3 atmo=uAtmosphereColor*fresnel*1.4;
  gl_FragColor=vec4(lit+atmo,1.0);
}
`

export default function Planet() {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.ShaderMaterial>(null)

  const { displacementStrength, rotationSpeed, atmosphereR, atmosphereG, atmosphereB } =
    useControls('Planet', {
      displacementStrength: { value: 0.06, min: 0, max: 0.3, step: 0.005 },
      rotationSpeed: { value: 0.025, min: 0, max: 0.15, step: 0.005 },
      atmosphereR: { value: 0.55, min: 0, max: 1, step: 0.01 },
      atmosphereG: { value: 0.45, min: 0, max: 1, step: 0.01 },
      atmosphereB: { value: 0.35, min: 0, max: 1, step: 0.01 },
    })

  const texture = useLoader(TextureLoader, '/textures/2k_mercury.jpg')

  const uniforms = useRef({
    uTime: { value: 0 },
    uDisplacementStrength: { value: 0.06 },
    uAtmosphereColor: { value: new THREE.Color(0.55, 0.45, 0.35) },
    uTexture: { value: texture },
  })

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += delta
      matRef.current.uniforms.uDisplacementStrength.value = displacementStrength
      matRef.current.uniforms.uAtmosphereColor.value.setRGB(atmosphereR, atmosphereG, atmosphereB)
    }
    if (meshRef.current) meshRef.current.rotation.y += delta * rotationSpeed
  })

  return (
    <group>
      {/* Planet core */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <sphereGeometry args={[3, 256, 256]} />
        <shaderMaterial ref={matRef} vertexShader={planetVert} fragmentShader={planetFrag} uniforms={uniforms.current} />
      </mesh>

      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[3.12, 64, 64]} />
        <meshStandardMaterial color={new THREE.Color(0.33, 0.27, 0.18)} transparent opacity={0.05} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[3.5, 32, 32]} />
        <meshStandardMaterial color={new THREE.Color(0.2, 0.15, 0.08)} transparent opacity={0.015} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* Rings */}
      <PlanetRings />

      {/* Water reflection plane */}
      <WaterReflection />
    </group>
  )
}

function PlanetRings() {
  const ringTexture = useLoader(TextureLoader, '/textures/cincin.png')

  const ringMat = useMemo(() => {
    const mat = new THREE.MeshBasicMaterial({
      map: ringTexture,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending,
    })
    ringTexture.wrapS = THREE.RepeatWrapping
    ringTexture.wrapT = THREE.ClampToEdgeWrapping
    return mat
  }, [ringTexture])

  const shimmerMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `
      varying float vRadius;
      void main() {
        vRadius = length(position.xz);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying float vRadius;
      uniform float uTime;
      void main() {
        float r = (vRadius - 4.2) / (7.2 - 4.2);
        if(r < 0.0 || r > 1.0) discard;
        float shimmer = 0.04 + sin(r * 300.0 + uTime * 0.8) * 0.02;
        float edge = smoothstep(0.0,0.05,r) * smoothstep(1.0,0.93,r);
        gl_FragColor = vec4(0.9, 0.78, 0.55, shimmer * edge);
      }
    `,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [])

  useFrame((_, delta) => {
    shimmerMat.uniforms.uTime.value += delta
  })

  return (
    <group rotation={[0.42, 0.15, 0.08]}>
      {/* Main textured ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.1, 7.4, 256, 1]} />
        <primitive object={ringMat} attach="material" />
      </mesh>
      {/* Shimmer overlay */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.1, 7.4, 256, 1]} />
        <primitive object={shimmerMat} attach="material" />
      </mesh>
      {/* Inner faint ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.55, 4.05, 128, 1]} />
        <meshBasicMaterial color={new THREE.Color(0.5,0.4,0.28)} transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

function WaterReflection() {
  const meshRef = useRef<THREE.Mesh>(null)

  const waterMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform sampler2D uPlanetTex;

      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p); vec2 f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }

      void main() {
        vec2 uv = vUv;

        // Ripple distortion
        float ripple1 = noise(uv * 8.0 + vec2(uTime * 0.3, uTime * 0.2));
        float ripple2 = noise(uv * 16.0 - vec2(uTime * 0.15, uTime * 0.25));
        float ripple = (ripple1 + ripple2 * 0.5) / 1.5;

        // Distorted UV for reflection
        vec2 distort = vec2(
          sin(uv.x * 12.0 + uTime * 0.4 + ripple * 2.0) * 0.012,
          cos(uv.y * 10.0 + uTime * 0.3 + ripple * 2.0) * 0.012
        );

        // Reflect UV — flip Y to mirror planet above
        vec2 reflectUv = vec2(uv.x + distort.x, 1.0 - uv.y * 0.5 + distort.y);
        vec4 planetCol = texture2D(uPlanetTex, reflectUv);

        // Water color — very dark, subtle
        vec3 waterBase = vec3(0.01, 0.008, 0.015);

        // Reflection strength — stronger in center, fades at edges
        float centerDist = length(uv - 0.5) * 2.0;
        float reflectStrength = smoothstep(1.0, 0.0, centerDist) * 0.35;

        // Specular highlights on ripples
        float spec = pow(ripple, 4.0) * 0.08;
        vec3 specColor = vec3(0.7, 0.6, 0.45) * spec;

        vec3 finalColor = mix(waterBase, planetCol.rgb * 0.6, reflectStrength);
        finalColor += specColor;

        // Fade at edges
        float alpha = smoothstep(1.0, 0.3, centerDist) * 0.75;

        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
      uPlanetTex: { value: new THREE.TextureLoader().load('/textures/2k_mercury.jpg') },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  }), [])

  useFrame((_, delta) => {
    waterMat.uniforms.uTime.value += delta
  })

  return (
    <mesh
      ref={meshRef}
      position={[0, -5.5, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <circleGeometry args={[14, 128]} />
      <primitive object={waterMat} attach="material" />
    </mesh>
  )
}