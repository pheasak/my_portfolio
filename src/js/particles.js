import * as THREE from 'three';

const THEME_PALETTES = {
  home: ['#38bdf8', '#818cf8', '#c084fc', '#e2e8f0'],
  about: ['#38bdf8', '#34d399', '#818cf8', '#cbd5e1'],
  projects: ['#60a5fa', '#a78bfa', '#f472b6', '#e2e8f0'],
  services: ['#22d3ee', '#38bdf8', '#818cf8', '#f8fafc'],
  blog: ['#818cf8', '#c084fc', '#38bdf8', '#e2e8f0'],
  resume: ['#34d399', '#38bdf8', '#94a3b8', '#f1f5f9'],
  contact: ['#38bdf8', '#fbbf24', '#818cf8', '#f8fafc'],
};

/**
 * Generates a soft radial glow sprite texture on an offscreen canvas
 * so Three.js Points render as luminous bokeh particles instead of squares.
 */
function createParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.85)');
  gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.25)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function initParticles() {
  const canvas = document.getElementById('canvas');
  if (!canvas) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const themeKey = document.body.dataset.particleTheme || 'home';
  const paletteHex = THEME_PALETTES[themeKey] || THEME_PALETTES.home;
  const paletteColors = paletteHex.map((hex) => new THREE.Color(hex));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x020617, 0.085);

  const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.4, 5.2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const sprite = createParticleTexture();

  // Primary interactive 3D wave/galaxy field
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 1600 : 3200;
  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.pow(Math.random(), 0.7) * 7.5;
    const angle = Math.random() * Math.PI * 2;
    const spreadY = (Math.random() - 0.5) * 3.4;

    const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 1.4;
    const y = spreadY + Math.sin(radius * 0.8) * 0.45;
    const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 1.4;

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    basePositions[i3] = x;
    basePositions[i3 + 1] = y;
    basePositions[i3 + 2] = z;

    const color = paletteColors[i % paletteColors.length];
    const brightness = 0.65 + Math.random() * 0.35;
    colors[i3] = color.r * brightness;
    colors[i3 + 1] = color.g * brightness;
    colors[i3 + 2] = color.b * brightness;
  }

  const primaryGeometry = new THREE.BufferGeometry();
  primaryGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  primaryGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const primaryMaterial = new THREE.PointsMaterial({
    size: isMobile ? 0.08 : 0.065,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const primaryParticles = new THREE.Points(primaryGeometry, primaryMaterial);
  scene.add(primaryParticles);

  // Secondary distant starfield for parallax depth
  const starCount = isMobile ? 500 : 1100;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPositions[i] = (Math.random() - 0.5) * 24;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

  const starMaterial = new THREE.PointsMaterial({
    size: 0.04,
    map: sprite,
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const starField = new THREE.Points(starGeometry, starMaterial);
  scene.add(starField);

  // Pointer & scroll state
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollProgress = 0;
  let isPaused = prefersReducedMotion;
  let animationFrameId = null;
  const clock = new THREE.Clock();

  const onPointerMove = (e) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    pointer.targetX = (clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = -(clientY / window.innerHeight) * 2 + 1;
  };

  const onScroll = () => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    scrollProgress = window.scrollY / maxScroll;
  };

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);

  const renderFrame = () => {
    const elapsed = clock.getElapsedTime();

    // Smooth pointer interpolation
    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;

    if (!isPaused) {
      // Subtle 3D wave undulation on primary particle positions
      const posAttr = primaryGeometry.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const bx = basePositions[i3];
        const bz = basePositions[i3 + 2];
        arr[i3 + 1] =
          basePositions[i3 + 1] +
          Math.sin(elapsed * 0.65 + bx * 0.55 + bz * 0.45) * 0.14;
      }
      posAttr.needsUpdate = true;

      primaryParticles.rotation.y = elapsed * 0.045 + pointer.x * 0.28 + scrollProgress * 0.6;
      primaryParticles.rotation.x = pointer.y * 0.18 + scrollProgress * 0.25;

      starField.rotation.y = -elapsed * 0.015 + pointer.x * 0.08;
      starField.rotation.x = pointer.y * 0.05;
    }

    camera.position.x += (pointer.x * 0.45 - camera.position.x) * 0.04;
    camera.position.y += (0.4 + pointer.y * 0.35 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    animationFrameId = requestAnimationFrame(renderFrame);
  };

  renderFrame();

  return {
    togglePause() {
      isPaused = !isPaused;
      return isPaused;
    },
    isPaused: () => isPaused,
    destroy() {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      primaryGeometry.dispose();
      primaryMaterial.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
      sprite.dispose();
      renderer.dispose();
    },
  };
}
