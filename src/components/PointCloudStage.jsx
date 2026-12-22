import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_DOTS = 66000;

// Continuous, seamless sculpted male bust (cranium -> face -> jaw -> neck -> shoulders -> collar)
// Zero intersecting primitive seams!
function buildSeamlessMaleBust() {
  const segsU = 84;
  const segsV = 76;
  const geo = new THREE.PlaneGeometry(1, 1, segsU, segsV);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5; // 0..1 around circumference
    const v = pos.getY(i) + 0.5; // 0..1 bottom to top

    const theta = u * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta); // +1 = front (+Z), -1 = back (-Z)

    // Height y from -0.78 (shoulders) to +0.82 (crown)
    const y = THREE.MathUtils.lerp(-0.78, 0.82, v);

    let rx = 0.16;
    let rz = 0.16;
    let zShift = 0;

    if (y > 0.16) {
      // Head region: y in [0.16, 0.82], center at y=0.49
      const h = (y - 0.49) / 0.33; // -1..1
      const dome = Math.sqrt(Math.max(0.001, 1 - h * h));
      rx = 0.255 * dome;
      rz = 0.29 * dome;

      // Sculpted jawline taper on lower front half
      if (h < -0.15) {
        const jawT = Math.min(1, (-h - 0.15) / 0.85);
        rx *= 1 - jawT * 0.22;
        if (cosT > 0) zShift += jawT * 0.03 * cosT;
      }

      // Subtle brow ridge & cheek planes
      if (h > 0.02 && h < 0.22 && cosT > 0.35) {
        zShift += 0.018 * Math.sin(((h - 0.02) / 0.2) * Math.PI);
      }

      // Short swept male hair volume on top & back
      if (h > 0.22 || (h > -0.15 && cosT < -0.15)) {
        const hairMask =
          Math.max(0, (h - 0.22) / 0.78) * 0.7 +
          Math.max(0, (-cosT - 0.15) / 0.85) * (h > -0.15 ? 0.5 : 0);
        const wave = Math.sin(theta * 9 + h * 10) * 0.007;
        rx += hairMask * 0.022 + wave * hairMask;
        rz += hairMask * 0.024 + wave * hairMask;
      }
    } else if (y > -0.06) {
      // Smooth neck blend: y in [-0.06, 0.16]
      const t = (y - -0.06) / 0.22; // 0 (base) -> 1 (chin/skull)
      const smooth = t * t * (3 - 2 * t);
      rx = THREE.MathUtils.lerp(0.175, 0.145, smooth);
      rz = THREE.MathUtils.lerp(0.175, 0.155, smooth);
      zShift = THREE.MathUtils.lerp(-0.02, 0.0, smooth);
    } else {
      // Broad shoulders & open collar chest: y in [-0.78, -0.06]
      const t = (y - -0.78) / 0.72; // 0 (bottom) -> 1 (neck base)
      const shoulderCurve = Math.pow(1 - t, 0.55);
      rx = 0.175 + shoulderCurve * 0.56;
      rz = 0.175 + shoulderCurve * 0.17;
      zShift = -0.02;

      // Sculpted open V-collar ridge on front chest
      if (cosT > 0.45 && y > -0.45 && y < -0.08) {
        const collarV = Math.abs(sinT) - (y + 0.42) * 0.9;
        if (Math.abs(collarV) < 0.12) {
          rz += 0.032 * (1 - Math.abs(collarV) / 0.12);
        }
      }
    }

    // Note: in Three.js, +Z is front, so x = rx * sin(theta), z = rz * cos(theta)
    pos.setXYZ(i, rx * sinT, y, rz * cosT + zShift);
  }

  geo.computeVertexNormals();
  return geo;
}

function buildPointCloudData(onProgress) {
  const bustGeo = buildSeamlessMaleBust();
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(bustGeo)).build();

  const tempPos = new THREE.Vector3();
  const tempNorm = new THREE.Vector3();

  // Wraparound visor fitted across the eyes (y ~ 0.49)
  const W = 0.245;
  const front = 0.305;
  const wrap = 2.2;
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

  const topEdge = (x) => 0.525 - 0.02 * (x / W) ** 2;
  const lowEdge = (x) =>
    0.432 + 0.03 * Math.exp(-((x / 0.034) ** 2)) + 0.024 * (x / W) ** 4;

  for (let i = 0; i < 950; i++) {
    const x = (Math.random() * 2 - 1) * W;
    const y = topEdge(x) - Math.pow(Math.random(), 2) * 0.015;
    addVisorDot(x, y, 0.004, 3);
  }
  for (let i = 0; i < 380; i++) {
    const x = (Math.random() * 2 - 1) * W;
    const y = lowEdge(x) + (Math.random() - 0.5) * 0.005;
    addVisorDot(x, y, 0.002, 3);
  }
  [-W, W].forEach((endX) => {
    for (let i = 0; i < 70; i++) {
      const y = THREE.MathUtils.lerp(lowEdge(endX), topEdge(endX), Math.random());
      addVisorDot(endX + (Math.random() - 0.5) * 0.004, y, 0.002, 3);
    }
  });
  for (let i = 0; i < 1500; i++) {
    const x = (Math.random() * 2 - 1) * W;
    const y = THREE.MathUtils.lerp(lowEdge(x), topEdge(x), Math.random());
    addVisorDot(x, y, 0, 4);
  }
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 70; i++) {
      const t = Math.random();
      const x = side * (W + t * 0.028);
      const y = topEdge(side * W) - 0.008 + (Math.random() - 0.5) * 0.005;
      const z = front - wrap * W * W - t * 0.16;
      visorPositions.push(x, y, z);
      visorNormals.push(side, 0, 0.2);
      visorParts.push(3);
    }
  });

  const visorCount = visorParts.length;
  const bustNeeded = TOTAL_DOTS - visorCount;

  const positions = new Float32Array(TOTAL_DOTS * 3);
  const aboutPositions = new Float32Array(TOTAL_DOTS * 3);
  const normals = new Float32Array(TOTAL_DOTS * 3);
  const aRand = new Float32Array(TOTAL_DOTS);
  const aPart = new Float32Array(TOTAL_DOTS);
  const aShade = new Float32Array(TOTAL_DOTS * 2);

  let minNonBustX = Infinity;
  let maxNonBustX = -Infinity;

  // Target shape for About Me section: 3D Orbital Torus-Knot Neural Lattice on the right side
  const setAboutTarget = (idx, uNorm) => {
    const t = uNorm * Math.PI * 2 * 3;
    const p = 2;
    const q = 3;
    const rTube = 0.24 * (Math.random() * 0.7 + 0.3);
    const phi = Math.random() * Math.PI * 2;
    const R = 0.72 + 0.26 * Math.cos(q * t);
    const cx = R * Math.cos(p * t) + rTube * Math.cos(phi) * Math.cos(p * t);
    const cy = 0.28 * Math.sin(q * t) + rTube * Math.sin(phi);
    const cz = R * Math.sin(p * t) + rTube * Math.cos(phi) * Math.sin(p * t);

    aboutPositions[idx * 3] = cx + 1.35; // Positioned cleanly on the right of About section
    aboutPositions[idx * 3 + 1] = cy - 0.1;
    aboutPositions[idx * 3 + 2] = cz;
  };

  for (let i = 0; i < visorCount; i++) {
    const wx = visorPositions[i * 3] * 2.65;
    const wy = visorPositions[i * 3 + 1] * 2.65 - 0.72;
    const wz = visorPositions[i * 3 + 2] * 2.65;
    positions[i * 3] = wx;
    positions[i * 3 + 1] = wy;
    positions[i * 3 + 2] = wz;
    normals[i * 3] = visorNormals[i * 3];
    normals[i * 3 + 1] = visorNormals[i * 3 + 1];
    normals[i * 3 + 2] = visorNormals[i * 3 + 2];
    aRand[i] = Math.random();
    aPart[i] = visorParts[i];
    aShade[i * 2] = 0.4;
    aShade[i * 2 + 1] = 0.1;
    setAboutTarget(i, i / TOTAL_DOTS);

    if (wx < minNonBustX) minNonBustX = wx;
    if (wx > maxNonBustX) maxNonBustX = wx;
  }

  for (let i = 0; i < bustNeeded; i++) {
    const idx = visorCount + i;
    sampler.sample(tempPos, tempNorm);

    positions[idx * 3] = tempPos.x * 2.65;
    positions[idx * 3 + 1] = tempPos.y * 2.65 - 0.72;
    positions[idx * 3 + 2] = tempPos.z * 2.65;
    normals[idx * 3] = tempNorm.x;
    normals[idx * 3 + 1] = tempNorm.y;
    normals[idx * 3 + 2] = tempNorm.z;
    aRand[idx] = Math.random();
    aPart[idx] = 1;

    const ridge = THREE.MathUtils.clamp(
      tempPos.y > 0.55 || (tempPos.y < -0.1 && tempPos.z > 0.18) ? 0.35 : -0.1,
      -1,
      1
    );
    const thin = tempPos.y > 0.58 ? 0.28 : 0.06;
    aShade[idx * 2] = ridge;
    aShade[idx * 2 + 1] = thin;

    setAboutTarget(idx, idx / TOTAL_DOTS);

    if (i % 15000 === 0 && onProgress) {
      onProgress(Math.min(0.95, 0.15 + (i / bustNeeded) * 0.8));
    }
  }

  bustGeo.dispose();
  if (onProgress) onProgress(1);

  return { positions, aboutPositions, normals, aRand, aPart, aShade, minNonBustX, maxNonBustX };
}

export default function PointCloudStage({ onProgress, onReady }) {
  const stageRef = useRef(null);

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
    renderer.setClearColor(0x000000, 0);
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 100);
    const target = new THREE.Vector3(0, -0.15, 0);

    const uniforms = {
      uTime: { value: 0 },
      uAssemble: { value: prefersReducedMotion ? 1 : 0 },
      uMorph: { value: 0 },
      uStageAlpha: { value: 1 },
      uSize: { value: 25 * dpr },
      uGlint: { value: -9 },
      uShine: { value: 99 },
      uHead: { value: new THREE.Vector2(0, 0) },
      uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
      uRingCenter: { value: new THREE.Vector3(0, -0.15, 0) },
      uRingRadius: { value: 0.4 },
      uInk: { value: new THREE.Color('#E6E8DC') },
      uAccentLime: { value: new THREE.Color('#B9F32B') },
      uAccentPink: { value: new THREE.Color('#F23D7E') },
      uAccentOrange: { value: new THREE.Color('#FF7833') },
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

    // Scroll-linked Hero -> About 3D Morph & Fade out below About
    const scrollTriggerCtx = gsap.context(() => {
      const heroEl = document.getElementById('hero');
      const aboutEl = document.getElementById('about');
      const expEl = document.getElementById('experience');

      if (heroEl && aboutEl) {
        gsap.to(uniforms.uMorph, {
          value: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      }

      if (expEl) {
        gsap.to(uniforms.uStageAlpha, {
          value: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: expEl,
            start: 'top 90%',
            end: 'top 35%',
            scrub: true,
          },
        });
      }
    });

    let disposed = false;
    let animId = null;
    let bustPoints = null;
    let lightPoints = null;
    let dustPoints = null;

    const timer = setTimeout(() => {
      if (disposed) return;
      const data = buildPointCloudData((p) => onProgress(p));
      onProgress(1);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
      geo.setAttribute('aAboutPos', new THREE.BufferAttribute(data.aboutPositions, 3));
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
          attribute vec3 aAboutPos;
          attribute vec3 aNormal;
          attribute float aRand;
          attribute float aPart;
          attribute vec2 aShade;

          uniform float uTime;
          uniform float uAssemble;
          uniform float uMorph;
          uniform float uStageAlpha;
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
          varying float vMorph;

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
            vec3 bustHome = pivot + rot * (position - pivot);
            vec3 n = normalize(rot * aNormal);

            // Rotate the About Me Neural Torus-Knot gently
            vec3 aboutCenter = vec3(1.35, -0.1, 0.0);
            vec3 aboutRel = aAboutPos - aboutCenter;
            vec3 aboutRotated = aboutCenter + rotY(uTime * 0.28 + uHead.x * 0.5) * rotX(uTime * 0.16) * aboutRel;

            // Smooth Hero -> About parallax morph with orbital swirl arc
            float m = smoothstep(0.0, 1.0, uMorph);
            vec3 swirl = vec3(sin(aRand * 30.0 + m * 3.14), cos(aRand * 22.0), sin(m * 3.14) * 1.1) * sin(m * 3.14159) * 0.55;
            vec3 home = mix(bustHome, aboutRotated, m) + swirl;

            home += n * (sin(uTime * 1.4 + aRand * 60.0) * 0.005);

            float r2 = fract(sin(aRand * 91.7) * 43758.5453);
            float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0.0, 1.0);
            float e = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;

            float angle = aRand * 6.2831853 - 1.5707963;
            float rad = uRingRadius * (1.0 + (r2 - 0.5) * 0.06);
            vec3 start = uRingCenter + vec3(cos(angle) * rad, sin(angle) * rad, 0.0);

            vec3 pos = mix(start, home, e) +
              vec3(sin(aRand * 40.0 + uTime * 0.3), cos(aRand * 31.0), 0.9 + r2 * 1.4) * sin(e * 3.14159265) * 0.42;

            vec3 toLight = uLight - pos;
            float dist2 = dot(toLight, toLight);
            float lit = max(dot(n, normalize(toLight)), 0.0) / (1.0 + dist2 * 0.32);
            float key = max(dot(n, normalize(vec3(-0.5, 0.6, 0.7))), 0.0);

            vec3 viewNorm = normalize(normalMatrix * n);
            float facing = viewNorm.z;
            float rim = pow(1.0 - abs(facing), 3.0);

            float b = 0.32 + key * 0.24 + lit * 1.5 + rim * 0.16;
            b *= mix(0.55, 1.0, smoothstep(-0.3, 0.25, facing));

            float ridge = aShade.x;
            float thin = aShade.y;
            b *= ridge > 0.0 ? (1.0 + ridge * 0.7) : (1.0 + ridge * 0.5);
            b += thin * (0.26 + key * 0.3);

            if (aPart > 2.5) b *= 0.85;
            if (aPart > 3.5) b *= 0.75;
            b *= (0.7 + r2 * 0.5);

            float glint = 0.0;
            if (aPart > 2.5 && m < 0.3) {
              glint = smoothstep(0.09, 0.0, abs(position.x - uGlint));
              b += glint * 1.3;
            }

            float band = bustHome.y - bustHome.x * 0.5 - uShine;
            float shine = exp(-band * band * 4.0);
            b += shine * 1.25;

            vBright = b;
            vAlpha = mix(0.75, 1.0, e) * uStageAlpha;
            vPart = aPart;
            vGlint = glint;
            vShine = shine;
            vMorph = m;

            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * (0.45 + r2 * r2 * 1.25) * (1.0 + shine * 0.55) / max(-mv.z, 0.1);
          }
        `,
        fragmentShader: `
          uniform vec3 uInk;
          uniform vec3 uAccentLime;
          uniform vec3 uAccentPink;
          uniform vec3 uAccentOrange;

          varying float vBright;
          varying float vAlpha;
          varying float vPart;
          varying float vGlint;
          varying float vShine;
          varying float vMorph;

          void main() {
            vec2 c = gl_PointCoord - 0.5;
            float r2 = dot(c, c);
            if (r2 > 0.25) discard;
            float a = exp(-16.0 * r2) * vAlpha;
            if (a < 0.01) discard;

            vec3 ink = mix(uInk, uAccentLime, 0.28 + vMorph * 0.45);
            ink = mix(ink, uAccentOrange, clamp(vShine * 0.7, 0.0, 1.0));
            if (vPart > 3.5) ink = mix(ink, uAccentPink, 0.65);
            ink = mix(ink, uAccentPink, clamp(vGlint * 0.8, 0.0, 1.0));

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
          uStageAlpha: uniforms.uStageAlpha,
          uSize: { value: 230 * dpr },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          uniform vec3 uLight;
          uniform float uOn;
          uniform float uStageAlpha;
          uniform float uSize;
          varying float vAlpha;
          void main() {
            vAlpha = uOn * uStageAlpha;
            vec4 mv = modelViewMatrix * vec4(uLight, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * vAlpha / max(-mv.z, 0.1);
          }
        `,
        fragmentShader: `
          varying float vAlpha;
          void main() {
            float r = length(gl_PointCoord - 0.5) * 2.0;
            if (r > 1.0) discard;
            float core = smoothstep(0.14, 0.08, r);
            float glow = exp(-4.0 * r) * 0.42 + exp(-12.0 * r) * 0.68;
            vec3 col = mix(vec3(0.95, 0.24, 0.49), vec3(0.73, 0.95, 0.17), core);
            gl_FragColor = vec4(col * (core + glow) * vAlpha, (core + glow) * vAlpha);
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
          uStageAlpha: uniforms.uStageAlpha,
          uSize: { value: 20 * dpr },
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
          uniform float uStageAlpha;
          varying float vRand;
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            float r2 = dot(c, c);
            if (r2 > 0.25) discard;
            float a = exp(-16.0 * r2) * (0.08 + vRand * 0.14) * uOn * uStageAlpha;
            gl_FragColor = vec4(uInk * a, a);
          }
        `,
      });
      dustPoints = new THREE.Points(dustGeo, dustMat);
      dustPoints.frustumCulled = false;
      scene.add(dustPoints);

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

      const holdMs = prefersReducedMotion ? 0 : 320;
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
            const assemble = Math.min(1, elapsed / 2.4);
            uniforms.uAssemble.value = assemble;

            if (assemble > 0.52 && !readySet) {
              readySet = true;
              onReady();
            }

            const lightTargetOn = Math.min(1, 1.6 * assemble);
            uniforms.uOn.value += (lightTargetOn - uniforms.uOn.value) * (1 - Math.exp(-dt * 4));
            dustMat.uniforms.uOn.value +=
              (1 - dustMat.uniforms.uOn.value) * (1 - Math.exp(-dt * 0.8));

            if (elapsed >= 2.2 && elapsed <= 4.4) {
              const s = (elapsed - 2.2) / 2.2;
              uniforms.uShine.value = 2.8 - (1 - (1 - s) ** 2) * 7.4;
            } else {
              uniforms.uShine.value = 99;
            }

            if (elapsed >= 4.5) {
              const cycle = (elapsed - 4.5) % 4.2;
              if (cycle <= 0.9) {
                const startX = data.minNonBustX - 0.15;
                const endX = data.maxNonBustX + 0.15;
                uniforms.uGlint.value = THREE.MathUtils.lerp(startX, endX, cycle / 0.9);
              } else {
                uniforms.uGlint.value = -9;
              }
            }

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
            onReady();
          }

          renderer.render(scene, camera);
          if (!prefersReducedMotion) {
            animId = requestAnimationFrame(loop);
          }
        };

        animId = requestAnimationFrame(loop);
      }, holdMs);
    }, 100);

    return () => {
      disposed = true;
      clearTimeout(timer);
      if (animId) cancelAnimationFrame(animId);
      scrollTriggerCtx.revert();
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
  }, [onProgress, onReady]);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
}
