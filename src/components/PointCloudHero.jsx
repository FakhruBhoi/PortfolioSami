import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Download, Mail, MapPin } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { MagneticVenomButton, MagneticFillLink } from './MagneticButton';

const TOTAL_DOTS = 66000;
const RING_DOT_COUNT = 96;

function GithubIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.98 3.5A2.48 2.48 0 0 0 2.5 5.98 2.48 2.48 0 0 0 4.98 8.46 2.48 2.48 0 0 0 7.46 5.98 2.48 2.48 0 0 0 4.98 3.5ZM2.8 10.1h4.36v11.4H2.8V10.1Zm7.1 0h4.18v1.56h.06c.58-1.1 2-2.26 4.12-2.26 4.4 0 5.22 2.9 5.22 6.67v5.43h-4.36v-4.82c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.9H9.9V10.1Z" />
    </svg>
  );
}

// Build a clean, featureless sculpted male bust (head, short hair, neck, shoulders, pointed collar)
function buildMaleBustGeometry() {
  const parts = [];

  // Cranium + Jawline (sculpted ellipsoid)
  const head = new THREE.SphereGeometry(0.32, 48, 40);
  head.scale(0.84, 1.08, 0.96);
  const hPos = head.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const x = hPos.getX(i);
    const y = hPos.getY(i);
    const z = hPos.getZ(i);
    // Taper chin & sharpen masculine jaw
    if (y < -0.05) {
      const jawFactor = Math.min(1, (-y - 0.05) / 0.3);
      hPos.setX(i, x * (1 - jawFactor * 0.24));
      hPos.setZ(i, z * (1 - jawFactor * 0.14) + jawFactor * 0.04);
    }
    // Subtle brow ridge
    if (y > 0.04 && y < 0.14 && z > 0.18) {
      hPos.setZ(i, z + 0.025);
    }
  }
  head.translate(0, 0.38, 0);
  head.computeVertexNormals();
  parts.push(head);

  // Short swept male hair cap
  const hair = new THREE.SphereGeometry(0.338, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.54);
  hair.scale(0.86, 0.92, 1.0);
  const hairPos = hair.attributes.position;
  for (let i = 0; i < hairPos.count; i++) {
    const x = hairPos.getX(i);
    const y = hairPos.getY(i);
    const z = hairPos.getZ(i);
    // Textured wave ridges on top
    const wave = Math.sin(x * 24 + z * 12) * 0.014;
    hairPos.setY(i, y + wave + (z > 0.1 ? 0.025 : 0));
  }
  hair.rotateX(-0.18);
  hair.translate(0, 0.45, -0.02);
  hair.computeVertexNormals();
  parts.push(hair);

  // Neck
  const neck = new THREE.CylinderGeometry(0.135, 0.165, 0.34, 28);
  neck.translate(0, 0.04, -0.01);
  parts.push(neck);

  // Broad Shoulders / Upper Torso
  const torso = new THREE.SphereGeometry(0.58, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.55);
  torso.scale(1.22, 0.85, 0.52);
  torso.translate(0, -0.52, -0.02);
  parts.push(torso);

  // Open pointed shirt collar (left & right lapels)
  const collarL = new THREE.BoxGeometry(0.16, 0.22, 0.04);
  collarL.rotateZ(0.45);
  collarL.rotateY(0.35);
  collarL.translate(-0.14, -0.14, 0.16);
  parts.push(collarL);

  const collarR = new THREE.BoxGeometry(0.16, 0.22, 0.04);
  collarR.rotateZ(-0.45);
  collarR.rotateY(-0.35);
  collarR.translate(0.14, -0.14, 0.16);
  parts.push(collarR);

  const nonIndexed = parts.map((g) => g.toNonIndexed());
  const merged = mergeGeometries(nonIndexed, false);
  merged.computeVertexNormals();
  return merged;
}

function buildPointCloudData(onProgress) {
  const bustGeo = buildMaleBustGeometry();
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(bustGeo)).build();

  const tempPos = new THREE.Vector3();
  const tempNorm = new THREE.Vector3();

  // Visor dots (parts 3 & 4): wraparound curved visor across the eyes
  const W = 0.235;
  const front = 0.31;
  const wrap = 2.35;
  const visorPositions = [];
  const visorNormals = [];
  const visorParts = [];

  const addVisorDot = (x, y, zOffset, part) => {
    const z = front - wrap * x * x + zOffset;
    const n = new THREE.Vector3(2 * wrap * x, 0, 1).normalize();
    visorPositions.push(x, y, z);
    visorNormals.push(n.x, n.y, n.z);
    visorParts.push(part);
  };

  const topEdge = (x) => 0.435 - 0.02 * (x / W) ** 2;
  const lowEdge = (x) =>
    0.342 + 0.03 * Math.exp(-((x / 0.034) ** 2)) + 0.024 * (x / W) ** 4;

  // Top bar (950)
  for (let i = 0; i < 950; i++) {
    const x = (Math.random() * 2 - 1) * W;
    const y = topEdge(x) - Math.pow(Math.random(), 2) * 0.016;
    addVisorDot(x, y, 0.004, 3);
  }
  // Lower edge (380)
  for (let i = 0; i < 380; i++) {
    const x = (Math.random() * 2 - 1) * W;
    const y = lowEdge(x) + (Math.random() - 0.5) * 0.006;
    addVisorDot(x, y, 0.002, 3);
  }
  // End caps (70 each)
  [-W, W].forEach((endX) => {
    for (let i = 0; i < 70; i++) {
      const y = THREE.MathUtils.lerp(lowEdge(endX), topEdge(endX), Math.random());
      addVisorDot(endX + (Math.random() - 0.5) * 0.004, y, 0.002, 3);
    }
  });
  // Lens dots (1,500, part 4)
  for (let i = 0; i < 1500; i++) {
    const x = (Math.random() * 2 - 1) * W;
    const y = THREE.MathUtils.lerp(lowEdge(x), topEdge(x), Math.random());
    addVisorDot(x, y, 0, 4);
  }
  // Visor arms (70 per side)
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 70; i++) {
      const t = Math.random();
      const x = side * (W + t * 0.03);
      const y = topEdge(side * W) - 0.008 + (Math.random() - 0.5) * 0.005;
      const z = front - wrap * W * W - t * 0.16;
      visorPositions.push(x, y, z);
      visorNormals.push(side, 0, 0.2);
      visorParts.push(3);
    }
  });

  const visorCount = visorParts.length;
  const bustNeeded = TOTAL_DOTS - visorCount;

  // Sample 180,000 candidates for even density
  const candidateCount = 180000;
  const candPos = new Float32Array(candidateCount * 3);
  const candNorm = new Float32Array(candidateCount * 3);

  for (let i = 0; i < candidateCount; i++) {
    sampler.sample(tempPos, tempNorm);
    candPos[i * 3] = tempPos.x;
    candPos[i * 3 + 1] = tempPos.y;
    candPos[i * 3 + 2] = tempPos.z;
    candNorm[i * 3] = tempNorm.x;
    candNorm[i * 3 + 1] = tempNorm.y;
    candNorm[i * 3 + 2] = tempNorm.z;
    if (i % 36000 === 0 && onProgress) {
      onProgress(Math.min(0.85, (i / candidateCount) * 0.85));
    }
  }

  // Final arrays for exactly 66,000 dots
  const positions = new Float32Array(TOTAL_DOTS * 3);
  const normals = new Float32Array(TOTAL_DOTS * 3);
  const aRand = new Float32Array(TOTAL_DOTS);
  const aPart = new Float32Array(TOTAL_DOTS);
  const aShade = new Float32Array(TOTAL_DOTS * 2);

  let minNonBustX = Infinity;
  let maxNonBustX = -Infinity;

  // Place visor dots first
  for (let i = 0; i < visorCount; i++) {
    const wx = visorPositions[i * 3] * 2.8;
    const wy = visorPositions[i * 3 + 1] * 2.8 - 0.68;
    const wz = visorPositions[i * 3 + 2] * 2.8;
    positions[i * 3] = wx;
    positions[i * 3 + 1] = wy;
    positions[i * 3 + 2] = wz;
    normals[i * 3] = visorNormals[i * 3];
    normals[i * 3 + 1] = visorNormals[i * 3 + 1];
    normals[i * 3 + 2] = visorNormals[i * 3 + 2];
    aRand[i] = Math.random();
    aPart[i] = visorParts[i];
    aShade[i * 2] = 0.35;
    aShade[i * 2 + 1] = 0.1;

    if (wx < minNonBustX) minNonBustX = wx;
    if (wx > maxNonBustX) maxNonBustX = wx;
  }

  // Place bust dots
  for (let i = 0; i < bustNeeded; i++) {
    const idx = visorCount + i;
    const ci = Math.floor((i / bustNeeded) * candidateCount);
    const mx = candPos[ci * 3];
    const my = candPos[ci * 3 + 1];
    const mz = candPos[ci * 3 + 2];

    positions[idx * 3] = mx * 2.8;
    positions[idx * 3 + 1] = my * 2.8 - 0.68;
    positions[idx * 3 + 2] = mz * 2.8;
    normals[idx * 3] = candNorm[ci * 3];
    normals[idx * 3 + 1] = candNorm[ci * 3 + 1];
    normals[idx * 3 + 2] = candNorm[ci * 3 + 2];
    aRand[idx] = Math.random();
    aPart[idx] = 1;

    // Subtle ridge/crease shading based on curvature
    const ridge = THREE.MathUtils.clamp((my > 0.48 || Math.abs(mx) > 0.32 ? 0.35 : -0.15), -1, 1);
    const thin = my > 0.5 ? 0.3 : 0.05;
    aShade[idx * 2] = ridge;
    aShade[idx * 2 + 1] = thin;
  }

  bustGeo.dispose();
  if (onProgress) onProgress(1);

  return { positions, normals, aRand, aPart, aShade, minNonBustX, maxNonBustX };
}

export default function PointCloudHero({ onNavigate }) {
  const stageRef = useRef(null);
  const [phase, setPhase] = useState('loading'); // loading | ready
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x09090d, 1);
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 100);
    const target = new THREE.Vector3(0, -0.15, 0);

    const uniforms = {
      uTime: { value: 0 },
      uAssemble: { value: prefersReducedMotion ? 1 : 0 },
      uSize: { value: 26 * dpr },
      uGlint: { value: -9 },
      uShine: { value: 99 },
      uHead: { value: new THREE.Vector2(0, 0) },
      uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
      uRingCenter: { value: new THREE.Vector3(0, -0.15, 0) },
      uRingRadius: { value: 0.4 },
      // Lime, Pink, Orange + Warm White on Obsidian Black
      uInk: { value: new THREE.Color('#B8F227') },
      uBlue: { value: new THREE.Color('#F43F8E') },
      uCream: { value: new THREE.Color('#FF7A2F') },
      uOn: { value: prefersReducedMotion ? 1 : 0 },
    };

    const updateSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const aspect = w / Math.max(h, 1);
      const tan15 = Math.tan((15 * Math.PI) / 180);
      const dist = Math.max(2.35 / tan15, 1.7 / (tan15 * aspect));
      camera.aspect = aspect;
      camera.position.set(0, -0.15, dist);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const cssPixelWorld = (2 * dist * tan15) / Math.max(h, 1);
      uniforms.uRingRadius.value = 92 * cssPixelWorld;
      uniforms.uRingCenter.value.set(0, -0.15, 0);
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    // Build 66,000-dot point cloud asynchronously with ring progress
    let disposed = false;
    let animId = null;
    let bustPoints = null;
    let lightPoints = null;
    let dustPoints = null;

    const timer = setTimeout(() => {
      if (disposed) return;

      const data = buildPointCloudData((p) => setProgress(p));
      setProgress(1);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
      geo.setAttribute('aNormal', new THREE.BufferAttribute(data.normals, 3));
      geo.setAttribute('aRand', new THREE.BufferAttribute(data.aRand, 1));
      geo.setAttribute('aPart', new THREE.BufferAttribute(data.aPart, 1));
      geo.setAttribute('aShade', new THREE.BufferAttribute(data.aShade, 2));

      const bustMat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute vec3 aNormal;
          attribute float aRand;
          attribute float aPart;
          attribute vec2 aShade;

          uniform float uTime;
          uniform float uAssemble;
          uniform float uSize;
          uniform float uGlint;
          uniform float uShine;
          uniform vec2 uHead;
          uniform vec3 uLight;
          uniform vec3 uRingCenter;
          uniform float uRingRadius;

          varying float vBright;
          varying float vAlpha;
          varying float vPart;
          varying float vGlint;
          varying float vShine;

          mat3 rotY(float a) {
            float c = cos(a), s = sin(a);
            return mat3(c,0.0,s, 0.0,1.0,0.0, -s,0.0,c);
          }
          mat3 rotX(float a) {
            float c = cos(a), s = sin(a);
            return mat3(1.0,0.0,0.0, 0.0,c,-s, 0.0,s,c);
          }

          void main() {
            float head = smoothstep(-1.3, -0.6, position.y);
            mat3 rot = rotY(uHead.x * (0.25 + 0.75 * head)) * rotX(uHead.y * head);
            vec3 pivot = vec3(0.0, -1.0, 0.0);
            vec3 home = pivot + rot * (position - pivot);
            vec3 n = normalize(rot * aNormal);

            home += n * (sin(uTime * 1.4 + aRand * 60.0) * 0.006);

            float r2 = fract(sin(aRand * 91.7) * 43758.5453);
            float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0.0, 1.0);
            float e = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;

            float angle = aRand * 6.2831853 - 1.5707963;
            float rad = uRingRadius * (1.0 + (r2 - 0.5) * 0.06);
            vec3 start = uRingCenter + vec3(cos(angle) * rad, sin(angle) * rad, 0.0);

            vec3 pos = mix(start, home, e) +
              vec3(sin(aRand * 40.0 + uTime * 0.3), cos(aRand * 31.0), 0.9 + r2 * 1.4) * sin(e * 3.14159265) * 0.45;

            vec3 toLight = uLight - pos;
            float dist2 = dot(toLight, toLight);
            float lit = max(dot(n, normalize(toLight)), 0.0) / (1.0 + dist2 * 0.32);
            float key = max(dot(n, normalize(vec3(-0.5, 0.6, 0.7))), 0.0);

            vec3 viewNorm = normalize(normalMatrix * n);
            float facing = viewNorm.z;
            float rim = pow(1.0 - abs(facing), 3.0);

            float b = 0.32 + key * 0.24 + lit * 1.55 + rim * 0.16;
            b *= mix(0.55, 1.0, smoothstep(-0.3, 0.25, facing));

            float ridge = aShade.x;
            float thin = aShade.y;
            b *= ridge > 0.0 ? (1.0 + ridge * 0.7) : (1.0 + ridge * 0.5);
            b += thin * (0.26 + key * 0.3);

            if (aPart > 2.5) b *= 0.85;
            if (aPart > 3.5) b *= 0.75;
            b *= (0.7 + r2 * 0.5);

            float glint = 0.0;
            if (aPart > 2.5) {
              glint = smoothstep(0.09, 0.0, abs(position.x - uGlint));
              b += glint * 1.3;
            }

            float band = home.y - home.x * 0.5 - uShine;
            float shine = exp(-band * band * 4.0);
            b += shine * 1.25;

            vBright = b;
            vAlpha = mix(0.75, 1.0, e);
            vPart = aPart;
            vGlint = glint;
            vShine = shine;

            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * (0.45 + r2 * r2 * 1.3) * (1.0 + shine * 0.6) / max(-mv.z, 0.1);
          }
        `,
        fragmentShader: `
          uniform vec3 uInk;
          uniform vec3 uBlue;
          uniform vec3 uCream;

          varying float vBright;
          varying float vAlpha;
          varying float vPart;
          varying float vGlint;
          varying float vShine;

          void main() {
            vec2 c = gl_PointCoord - 0.5;
            float r2 = dot(c, c);
            if (r2 > 0.25) discard;
            float a = exp(-16.0 * r2) * vAlpha;

            vec3 ink = uInk;
            ink = mix(ink, uCream, clamp(vShine * 0.65, 0.0, 1.0));
            if (vPart > 3.5) ink = mix(ink, uBlue, 0.65);
            ink = mix(ink, uBlue, clamp(vGlint * 0.75, 0.0, 1.0));

            gl_FragColor = vec4(ink * vBright * a, a);
          }
        `,
      });

      bustPoints = new THREE.Points(geo, bustMat);
      bustPoints.frustumCulled = false;
      scene.add(bustPoints);

      // Cursor light sprite
      const lightGeo = new THREE.BufferGeometry();
      lightGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
      const lightMat = new THREE.ShaderMaterial({
        uniforms: {
          uLight: uniforms.uLight,
          uOn: uniforms.uOn,
          uSize: { value: 240 * dpr },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          uniform vec3 uLight;
          uniform float uOn;
          uniform float uSize;
          void main() {
            vec4 mv = modelViewMatrix * vec4(uLight, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * uOn / max(-mv.z, 0.1);
          }
        `,
        fragmentShader: `
          void main() {
            float r = length(gl_PointCoord - 0.5) * 2.0;
            if (r > 1.0) discard;
            float core = smoothstep(0.14, 0.08, r);
            float glow = exp(-4.0 * r) * 0.45 + exp(-12.0 * r) * 0.7;
            vec3 col = mix(vec3(0.96, 0.25, 0.56), vec3(0.72, 0.95, 0.15), core);
            gl_FragColor = vec4(col * (core + glow), core + glow);
          }
        `,
      });
      lightPoints = new THREE.Points(lightGeo, lightMat);
      lightPoints.frustumCulled = false;
      scene.add(lightPoints);

      // 900 drifting dust particles
      const dustCount = 900;
      const dustPos = new Float32Array(dustCount * 3);
      const dustRand = new Float32Array(dustCount);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() * 2 - 1) * 9;
        dustPos[i * 3 + 1] = (Math.random() * 2 - 1) * 6;
        dustPos[i * 3 + 2] = -6 + Math.random() * 8;
        dustRand[i] = Math.random();
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      dustGeo.setAttribute('aRand', new THREE.BufferAttribute(dustRand, 1));

      const dustMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: uniforms.uTime,
          uOn: { value: prefersReducedMotion ? 1 : 0 },
          uSize: { value: 22 * dpr },
          uInk: uniforms.uInk,
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute float aRand;
          uniform float uTime;
          uniform float uSize;
          varying float vRand;
          void main() {
            vRand = aRand;
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.03 + aRand * 0.05) + 6.0, 12.0) - 6.0;
            p.x += sin(uTime * 0.2 + aRand * 40.0) * 0.15;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * (0.5 + aRand) / max(-mv.z, 0.1);
          }
        `,
        fragmentShader: `
          uniform vec3 uInk;
          uniform float uOn;
          varying float vRand;
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            float r2 = dot(c, c);
            if (r2 > 0.25) discard;
            float a = exp(-16.0 * r2) * (0.1 + vRand * 0.18) * uOn;
            gl_FragColor = vec4(uInk * a, a);
          }
        `,
      });
      dustPoints = new THREE.Points(dustGeo, dustMat);
      dustPoints.frustumCulled = false;
      scene.add(dustPoints);

      // Pointer tracking for cursor light & head turn
      const pointerTarget = new THREE.Vector3(-1.4, 1.2, 2.6);
      const headTarget = new THREE.Vector2(0, 0);
      let pointerActive = false;
      let lastPointerTime = 0;
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6);
      const hitPoint = new THREE.Vector3();

      const onPointerMove = (e) => {
        ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
        ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          pointerTarget.copy(hitPoint);
        }
        headTarget.set(0.5 * ndc.x, 0.18 * ndc.y);
        pointerActive = true;
        lastPointerTime = performance.now();
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const holdMs = prefersReducedMotion ? 0 : 380;
      setTimeout(() => {
        if (disposed) return;

        let lastTime = performance.now();
        let elapsed = 0;
        let readySet = false;

        const loop = (now) => {
          if (disposed) return;
          const dt = Math.min(0.05, (now - lastTime) / 1000);
          lastTime = now;
          elapsed += dt;

          if (!prefersReducedMotion) {
            uniforms.uTime.value = elapsed;
            const assemble = Math.min(1, elapsed / 2.6);
            uniforms.uAssemble.value = assemble;

            if (assemble > 0.55 && !readySet) {
              readySet = true;
              setPhase('ready');
            }

            // Light & dust fade-in
            const lightTargetOn = Math.min(1, 1.6 * assemble);
            uniforms.uOn.value += (lightTargetOn - uniforms.uOn.value) * (1 - Math.exp(-dt * 4));
            dustMat.uniforms.uOn.value +=
              (1 - dustMat.uniforms.uOn.value) * (1 - Math.exp(-dt * 0.8));

            // One-time diagonal shine sweep (2.34s -> 4.54s)
            if (elapsed >= 2.34 && elapsed <= 4.54) {
              const s = (elapsed - 2.34) / 2.2;
              uniforms.uShine.value = 2.8 - (1 - (1 - s) ** 2) * 7.4;
            } else {
              uniforms.uShine.value = 99;
            }

            // Visor glint every 4.2s starting at 4.6s
            if (elapsed >= 4.6) {
              const cycle = (elapsed - 4.6) % 4.2;
              if (cycle <= 0.9) {
                const startX = data.minNonBustX - 0.15;
                const endX = data.maxNonBustX + 0.15;
                uniforms.uGlint.value = THREE.MathUtils.lerp(startX, endX, cycle / 0.9);
              } else {
                uniforms.uGlint.value = -9;
              }
            }

            // Pointer vs idle orbit
            if (pointerActive && now - lastPointerTime < 2200) {
              uniforms.uLight.value.lerp(pointerTarget, 1 - Math.exp(-dt * 5));
              uniforms.uHead.value.x +=
                (headTarget.x - uniforms.uHead.value.x) * (1 - Math.exp(-dt * 3));
              uniforms.uHead.value.y +=
                (-headTarget.y - uniforms.uHead.value.y) * (1 - Math.exp(-dt * 3));
            } else {
              const orbit = new THREE.Vector3(
                1.9 * Math.sin(0.45 * elapsed),
                0.5 + 0.8 * Math.cos(0.33 * elapsed),
                2.6
              );
              uniforms.uLight.value.lerp(orbit, 1 - Math.exp(-dt * 1.5));
              uniforms.uHead.value.x +=
                (0.35 * Math.sin(0.45 * elapsed) - uniforms.uHead.value.x) *
                (1 - Math.exp(-dt * 1.5));
              uniforms.uHead.value.y +=
                (0.12 * Math.cos(0.33 * elapsed) - uniforms.uHead.value.y) *
                (1 - Math.exp(-dt * 1.5));
            }
          } else {
            setPhase('ready');
          }

          renderer.render(scene, camera);
          if (!prefersReducedMotion) {
            animId = requestAnimationFrame(loop);
          }
        };

        animId = requestAnimationFrame(loop);
      }, holdMs);
    }, 120);

    return () => {
      disposed = true;
      clearTimeout(timer);
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
      if (bustPoints) {
        bustPoints.geometry.dispose();
        bustPoints.material.dispose();
      }
      if (lightPoints) {
        lightPoints.geometry.dispose();
        lightPoints.material.dispose();
      }
      if (dustPoints) {
        dustPoints.geometry.dispose();
        dustPoints.material.dispose();
      }
      renderer.dispose();
      if (stage.contains(renderer.domElement)) {
        stage.removeChild(renderer.domElement);
      }
    };
  }, []);

  const { identity } = PORTFOLIO_DATA;
  const pctText = String(Math.round(progress * 100)).padStart(3, '0');

  return (
    <section
      id="hero"
      data-phase={phase}
      className="relative min-h-screen w-full overflow-hidden bg-[#09090D] text-[#F4F4F6] flex flex-col justify-between"
    >
      {/* WebGL 66,000-dot Bust Stage */}
      <div ref={stageRef} aria-hidden="true" className="absolute inset-0 z-0" />

      {/* Subtle film grain */}
      <div
        aria-hidden="true"
        className="film-grain absolute inset-0 z-[1] pointer-events-none opacity-[0.05] invert"
      />

      {/* 96-Dot SVG Ring Preloader */}
      <div
        role="progressbar"
        aria-label="Loading 66,000 dots"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className={`fixed inset-0 z-40 grid place-items-center pointer-events-none transition-opacity duration-500 delay-150 ${
          phase === 'ready' ? 'opacity-0' : 'opacity-100 bg-[#09090D]/80'
        }`}
      >
        <div className="relative w-[220px] h-[220px]">
          <svg viewBox="-110 -110 220 220" className="w-full h-full overflow-visible">
            {Array.from({ length: RING_DOT_COUNT }, (_, i) => {
              const angle = (i / RING_DOT_COUNT) * Math.PI * 2 - Math.PI / 2;
              const cx = (92 * Math.cos(angle)).toFixed(2);
              const cy = (92 * Math.sin(angle)).toFixed(2);
              const isOn = i / RING_DOT_COUNT < progress;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={isOn ? 2.2 : 1.6}
                  fill={isOn ? '#B8F227' : 'rgba(244,244,246,0.18)'}
                  className="transition-all duration-200"
                />
              );
            })}
          </svg>
          <span className="font-mono-tech text-[34px] tracking-[0.02em] tabular-nums text-[#F4F4F6] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%]">
            {pctText}
          </span>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F4F4F6]/50 absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[26px] whitespace-nowrap">
            66,000 dots
          </span>
        </div>
      </div>

      {/* Foreground Content Layer (Reveals cleanly when phase === ready) */}
      <div
        className={`relative z-10 mx-auto max-w-7xl w-full flex-1 flex flex-col justify-between pt-28 pb-12 px-4 sm:px-6 lg:px-10 transition-all duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          phase === 'ready' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        {/* Top Row: Editorial Name Left & Role/Tagline Right (inspired by reference) */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mt-4">
          <div className="max-w-xl">
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[0.95] text-[#F4F4F6]">
              {identity.name}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-xs sm:text-sm text-[#B8F227]">
              {identity.roles.map((role, idx) => (
                <span key={role} className="inline-flex items-center gap-3">
                  <span>{role}</span>
                  {idx < identity.roles.length - 1 && (
                    <span className="text-[#717486]" aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <p className="max-w-sm text-sm sm:text-base leading-relaxed text-[#B4B6C4] md:text-right">
            {identity.pitch}
          </p>
        </div>

        {/* Bottom Row: CTAs, Hint, and Quick Links */}
        <div className="mt-auto pt-12 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <MagneticVenomButton onClick={() => onNavigate('#projects')}>
                <span>View Projects</span>
              </MagneticVenomButton>

              <MagneticFillLink
                href={identity.resumeUrl}
                download="Mohammed_Abdul_Sami_Resume.pdf"
                className="text-[#F4F4F6]"
              >
                <Download className="w-4 h-4" />
                <span>Download Resume</span>
              </MagneticFillLink>
            </div>

            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F4F4F6]/50">
              Move cursor to shift light
            </span>
          </div>

          <div className="pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#B4B6C4]">
            <a
              href={identity.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-[#B8F227] transition-colors"
            >
              <GithubIcon className="w-4 h-4 text-[#F43F8E]" />
              <span>GitHub</span>
            </a>

            <a
              href={identity.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-[#B8F227] transition-colors"
            >
              <LinkedinIcon className="w-4 h-4 text-[#F43F8E]" />
              <span>LinkedIn</span>
            </a>

            <a
              href={`mailto:${identity.email}`}
              className="inline-flex items-center gap-2 hover:text-[#B8F227] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#FF7A2F]" />
              <span className="font-mono-tech text-xs sm:text-sm">{identity.email}</span>
            </a>

            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#B8F227]" />
              <span>{identity.location}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
