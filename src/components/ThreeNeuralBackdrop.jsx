import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeNeuralBackdrop({ theme }) {
  const containerRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      150
    );
    camera.position.set(0, 0, 14);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Space Lighting for 3D Liquid-Glass Sculpture & Orbital Bodies
    const ambientLight = new THREE.AmbientLight(0x8aa4ff, 0.7);
    scene.add(ambientLight);

    const cobaltLight = new THREE.PointLight(0x3b5bff, 42, 45);
    cobaltLight.position.set(6, 5, 8);
    scene.add(cobaltLight);

    const violetLight = new THREE.PointLight(0x9333ea, 36, 40);
    violetLight.position.set(-7, -3, 7);
    scene.add(violetLight);

    const plasmaLight = new THREE.PointLight(0xff8a2b, 26, 35);
    plasmaLight.position.set(2, -6, 5);
    scene.add(plasmaLight);

    // Z-PLANE 1: Deep Space Starfield (distant Z = -32 to -6)
    const starCount = isMobile ? 380 : 850;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xf5f7ff),
      new THREE.Color(0x6b8aff),
      new THREE.Color(0xb794f4),
      new THREE.Color(0xffa96b),
    ];

    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 65;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 65;
      starPos[i * 3 + 2] = -Math.random() * 34 - 2;
      const col = palette[i % palette.length];
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: isMobile ? 0.11 : 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Z-PLANE 2: Orbital Ringed Planet + Neural Constellation Wireframes
    const orbitalGroup = new THREE.Group();
    orbitalGroup.position.set(5.4, 1.4, -7);

    const planetGeo = new THREE.SphereGeometry(1.7, 32, 32);
    const planetMat = new THREE.MeshStandardMaterial({
      color: 0x101836,
      roughness: 0.35,
      metalness: 0.7,
      emissive: 0x1b2d80,
      emissiveIntensity: 0.35,
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    orbitalGroup.add(planet);

    const ringGeo = new THREE.TorusGeometry(2.9, 0.04, 16, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6b8aff,
      transparent: true,
      opacity: 0.45,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2.4;
    ring1.rotation.y = 0.25;
    orbitalGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.4, 0.02, 12, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x9333ea,
      transparent: true,
      opacity: 0.32,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 2.2;
    ring2.rotation.y = -0.2;
    orbitalGroup.add(ring2);

    scene.add(orbitalGroup);

    // Floating 3D Crystal Shards at varied Z-depths for parallax separation
    const shards = [];
    const shardGeo = new THREE.OctahedronGeometry(0.42, 0);
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0x8aa8ff,
      metalness: 0.15,
      roughness: 0.1,
      transmission: 0.65,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1,
    });

    const shardCoords = [
      [-6.5, 3.2, -4],
      [-5.2, -3.5, -2],
      [6.8, -3.6, -5],
      [3.4, 4.4, -6],
      [-2.8, -4.8, -7],
    ];

    shardCoords.forEach(([x, y, z], idx) => {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(0.75 + (idx % 3) * 0.32);
      scene.add(mesh);
      shards.push({ mesh, baseY: y, speed: 0.5 + idx * 0.18 });
    });

    // Z-PLANE 3: Hero 3D Liquid-Glass Sculpture (card-free centerpiece)
    const heroSculptureGeo = new THREE.TorusKnotGeometry(2.1, 0.5, 160, 28);
    const heroSculptureMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c7cfa,
      metalness: 0.35,
      roughness: 0.1,
      transmission: 0.65,
      ior: 1.48,
      thickness: 1.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const heroSculpture = new THREE.Mesh(heroSculptureGeo, heroSculptureMat);
    heroSculpture.position.set(isMobile ? 0 : 4.2, isMobile ? -1.4 : -0.1, -0.5);
    scene.add(heroSculpture);

    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };
    let scrollProgress = 0;

    const onMouseMove = (e) => {
      targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(document.body.scrollHeight - window.innerHeight, 1);
      scrollProgress = window.scrollY / maxScroll;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    let animId = null;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const isDark = themeRef.current === 'dark';

      starMat.opacity = isDark ? 0.9 : 0.45;
      ringMat.opacity = isDark ? 0.45 : 0.22;
      ring2Mat.opacity = isDark ? 0.32 : 0.16;

      if (!prefersReducedMotion) {
        currentMouse.x += (targetMouse.x - currentMouse.x) * 0.045;
        currentMouse.y += (targetMouse.y - currentMouse.y) * 0.045;

        // Multi-plane Z-axis parallax driven by scroll & mouse
        camera.position.z = 14 - scrollProgress * 8.5;
        camera.position.x = currentMouse.x * 1.15;
        camera.position.y = currentMouse.y * 0.75 - scrollProgress * 3.8;
        camera.lookAt(0, -scrollProgress * 2.4, -2);

        starField.rotation.y = t * 0.015 + currentMouse.x * 0.08;
        starField.rotation.x = currentMouse.y * 0.05;

        // Hero sculpture flies & spirals out as user scrolls past hero
        heroSculpture.rotation.x = t * 0.22 + currentMouse.y * 0.35 + scrollProgress * 3.2;
        heroSculpture.rotation.y = t * 0.3 + currentMouse.x * 0.45 + scrollProgress * 4.5;
        heroSculpture.position.y = (isMobile ? -1.4 : -0.1) + scrollProgress * 12.5;
        heroSculpture.position.z = 0.5 - scrollProgress * 10;

        // Orbital planet parallax
        orbitalGroup.rotation.y = t * 0.08;
        orbitalGroup.position.y = 1.4 + scrollProgress * 7.5;
        ring1.rotation.z = t * 0.18;
        ring2.rotation.z = -t * 0.14;

        // Crystal shards parallax
        shards.forEach((s, idx) => {
          s.mesh.rotation.x = t * 0.4 * s.speed;
          s.mesh.rotation.y = t * 0.5 * s.speed;
          s.mesh.position.y =
            s.baseY + Math.sin(t * s.speed + idx) * 0.35 + scrollProgress * (6 + idx * 1.5);
        });
      }

      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      starGeo.dispose();
      starMat.dispose();
      planetGeo.dispose();
      planetMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      heroSculptureGeo.dispose();
      heroSculptureMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
