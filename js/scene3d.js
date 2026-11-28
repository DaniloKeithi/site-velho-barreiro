import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { VIBE_PRODUCTS } from './data.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Generates a crisp 2048x1024 cylindrical wrap texture matching each VB Vibe can design.
 */
function createCanLabelTexture(product) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const { baseTop, baseMid, baseBottom, highlight, ink } = product.canPalette;

  // Base metallic gradient
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, baseTop);
  bg.addColorStop(0.42, baseMid);
  bg.addColorStop(1, baseBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle brushed-aluminum vertical sheen bands across circumference
  for (let i = 0; i < 6; i++) {
    const gx = (i / 6) * canvas.width;
    const sheen = ctx.createLinearGradient(gx, 0, gx + 220, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(gx, 0, 220, canvas.height);
  }

  // Subtle highlight glow behind front face (center x = 1024)
  const frontGlow = ctx.createRadialGradient(1024, 480, 40, 1024, 480, 420);
  frontGlow.addColorStop(0, highlight + '55');
  frontGlow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = frontGlow;
  ctx.fillRect(580, 60, 888, 900);

  // --- FRONT FACE (x = 1024) ---
  const cx = 1024;
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;

  // VB VIBE Wordmark
  ctx.font = '800 132px "Bricolage Grotesque", "Arial Black", sans-serif';
  ctx.fillText('VB', cx, 232);

  ctx.font = '800 72px "Bricolage Grotesque", "Arial Black", sans-serif';
  ctx.fillText('VIBE', cx, 314);

  // Sun rising over wave emblem
  ctx.save();
  ctx.translate(cx, 505);
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(0, -14, 108, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  // Wave stroke
  ctx.strokeStyle = ink;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-168, 22);
  ctx.bezierCurveTo(-125, 56, -80, -14, -40, 22);
  ctx.bezierCurveTo(0, 56, 40, -14, 84, 22);
  ctx.bezierCurveTo(125, 56, 150, 12, 168, 22);
  ctx.stroke();
  ctx.restore();

  // Flavor title & subtitle
  ctx.fillStyle = ink;
  const flavorTitle = product.shortName.toUpperCase();
  ctx.font = flavorTitle.length > 12
    ? '800 50px "Bricolage Grotesque", sans-serif'
    : '800 62px "Bricolage Grotesque", sans-serif';
  ctx.fillText(flavorTitle, cx, 675);

  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(product.subtitle, cx, 728);

  // Volume & ABV
  ctx.font = '800 42px "Bricolage Grotesque", sans-serif';
  ctx.fillText(`${product.volume}  •  ${product.abv}`, cx, 818);

  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FEITA PELA VELHO BARREIRO • BEBA GELADA', cx, 864);

  // --- BACK FACE (x = 0 / 2048 seam-safe side around x = 260 and x = 1788) ---
  const drawBackPanel = (bx) => {
    ctx.save();
    ctx.translate(bx, 0);
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;

    ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
    ctx.fillText('A NOVA VIBE DA TRADIÇÃO', 0, 230);

    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    const lines = [
      'Cachaça bidestilada Velho Barreiro',
      'com suco natural e frescor tropical.',
      'Pronta para abrir onde o rolê acontecer.',
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, 0, 290 + idx * 34);
    });

    // Chilled icon badge
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-130, 425, 260, 82, 18);
    ctx.stroke();
    ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
    ctx.fillText('SERVIR A 2°C – 4°C', 0, 475);

    // +18 Badge
    ctx.beginPath();
    ctx.arc(0, 600, 44, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.fillStyle = baseMid;
    ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
    ctx.fillText('+18', 0, 612);

    ctx.fillStyle = ink;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('APRECIE COM MODERAÇÃO', 0, 682);

    // Stylized barcode
    const barStart = -110;
    const barY = 740;
    let cursor = barStart;
    const widths = [6, 3, 9, 4, 3, 8, 5, 3, 7, 4, 6, 3, 10, 4, 5, 3, 8, 4, 6, 3, 9, 4, 5];
    widths.forEach((w, idx) => {
      if (idx % 2 === 0) {
        ctx.fillRect(cursor, barY, w, 78);
      }
      cursor += w + 4;
    });
    ctx.font = '600 18px monospace';
    ctx.fillText('7 896050 269018', 0, 848);
    ctx.restore();
  };

  // Place back graphics opposite the front (x = 0 wraps cleanly via two halves or centered at x = 0/2048; placing at x = 310 & 1738 frames nicely on side/back turns)
  drawBackPanel(310);
  drawBackPanel(1738);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

/**
 * Generates condensation water droplet bump & roughness maps so the 3D can looks ice-cold.
 */
function createCondensationMaps() {
  const w = 1024;
  const h = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  bCtx.fillStyle = '#757575';
  bCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = '#484848'; // satin metallic aluminum
  rCtx.fillRect(0, 0, w, h);

  // Deterministic pseudo-random droplets
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = 30 + rand() * (h - 60);
    const radius = 1.6 + rand() * 5.2;

    const grad = bCtx.createRadialGradient(x - radius * 0.28, y - radius * 0.28, 0.2, x, y, radius);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.7, '#bdbdbd');
    grad.addColorStop(1, '#757575');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(x, y, radius, 0, Math.PI * 2);
    bCtx.fill();

    // Droplets are glossier (darker in roughnessMap)
    rCtx.fillStyle = '#181818';
    rCtx.beginPath();
    rCtx.arc(x, y, radius * 0.9, 0, Math.PI * 2);
    rCtx.fill();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { bumpMap, roughnessMap };
}

/**
 * Builds a sleek 269 ml slim aluminum beverage can geometry using LatheGeometry.
 */
function buildSlimCanGroup(initialTexture, maps) {
  const canGroup = new THREE.Group();

  // Body label sleeve (main painted cylindrical section, UV-mapped cleanly from y=-1.04 to y=1.06)
  const labelGeo = new THREE.CylinderGeometry(0.62, 0.62, 2.08, 72, 1, true);
  // Rotate geometry so texture center (U=0.5) faces +Z directly
  labelGeo.rotateY(-Math.PI / 2);

  const labelMat = new THREE.MeshStandardMaterial({
    map: initialTexture,
    bumpMap: maps.bumpMap,
    bumpScale: 0.018,
    roughnessMap: maps.roughnessMap,
    roughness: 0.34,
    metalness: 0.58,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.02;
  canGroup.add(labelMesh);

  // Bare aluminum material for top rim, tapered shoulder, lid, and bottom foot
  const aluMat = new THREE.MeshStandardMaterial({
    color: 0xd9dee2,
    metalness: 0.92,
    roughness: 0.22,
  });

  // Top shoulder + rim profile
  const topPoints = [
    new THREE.Vector2(0.62, 1.06),
    new THREE.Vector2(0.615, 1.13),
    new THREE.Vector2(0.57, 1.24),
    new THREE.Vector2(0.52, 1.32),
    new THREE.Vector2(0.545, 1.35),
    new THREE.Vector2(0.525, 1.375),
    new THREE.Vector2(0.49, 1.345),
    new THREE.Vector2(0.48, 1.29),
    new THREE.Vector2(0.0, 1.29),
  ];
  const topGeo = new THREE.LatheGeometry(topPoints, 72);
  const topMesh = new THREE.Mesh(topGeo, aluMat);
  canGroup.add(topMesh);

  // Bottom foot profile
  const bottomPoints = [
    new THREE.Vector2(0.0, -1.24),
    new THREE.Vector2(0.42, -1.24),
    new THREE.Vector2(0.49, -1.32),
    new THREE.Vector2(0.53, -1.30),
    new THREE.Vector2(0.59, -1.16),
    new THREE.Vector2(0.62, -1.02),
  ];
  const bottomGeo = new THREE.LatheGeometry(bottomPoints, 72);
  const bottomMesh = new THREE.Mesh(bottomGeo, aluMat);
  canGroup.add(bottomMesh);

  // Pull-tab detail on top lid
  const tabGroup = new THREE.Group();
  const tabMat = new THREE.MeshStandardMaterial({
    color: 0xe7ebee,
    metalness: 0.95,
    roughness: 0.16,
  });
  const tabBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.28), tabMat);
  tabBody.position.set(0, 1.31, 0.08);
  tabGroup.add(tabBody);

  const tabRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 10, 24), tabMat);
  tabRing.rotation.x = Math.PI / 2;
  tabRing.position.set(0, 1.315, 0.19);
  tabGroup.add(tabRing);

  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 16), tabMat);
  rivet.position.set(0, 1.31, 0.02);
  tabGroup.add(rivet);

  canGroup.add(tabGroup);

  return { canGroup, labelMat };
}

export function initCanStage({ canvas, fallbackEl, onFlavorChange }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canMap = new Map(VIBE_PRODUCTS.map((p) => [p.id, p]));
  let activeFlavorId = 'abacaxi';
  let scrollProgress = 0;
  let spinImpulse = 0;
  let dragYaw = 0;
  let dragPitch = 0;
  let targetDragYaw = 0;
  let targetDragPitch = 0;
  let isDragging = false;
  let lastPointer = { x: 0, y: 0 };
  let isVisible = true;
  let destroyed = false;

  // CSS Fallback activator if WebGL fails
  const activateFallback = () => {
    if (canvas) canvas.hidden = true;
    if (fallbackEl) {
      fallbackEl.hidden = false;
      const img = fallbackEl.querySelector('img');
      if (img) {
        const prod = canMap.get(activeFlavorId);
        if (prod) img.src = prod.image;
      }
    }
    return {
      setFlavor(id) {
        activeFlavorId = id;
        const prod = canMap.get(id);
        if (fallbackEl && prod) {
          const img = fallbackEl.querySelector('img');
          if (img) img.src = prod.image;
        }
        onFlavorChange?.(id);
      },
      updateScrollProgress(t) {
        scrollProgress = clamp(t, 0, 1);
        if (fallbackEl) {
          const card = fallbackEl.querySelector('.stage-3d-fallback__can');
          if (card) {
            const deg = scrollProgress * 360;
            card.style.transform = `perspective(900px) rotateY(${deg}deg) rotateZ(${Math.sin(scrollProgress * Math.PI * 2) * 8}deg)`;
          }
        }
      },
      triggerSpin() {
        if (!fallbackEl) return;
        const card = fallbackEl.querySelector('.stage-3d-fallback__can');
        if (!card) return;
        card.animate(
          [
            { transform: 'perspective(900px) rotateY(0deg)' },
            { transform: 'perspective(900px) rotateY(360deg)' },
          ],
          { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      },
      destroy() {},
    };
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('WebGL indisponível, ativando fallback CSS 3D:', err);
    return activateFallback();
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0.1, 6.2);

  // Studio Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
  keyLight.position.set(3.5, 4.5, 5.2);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xff4d1a, 8, 12);
  rimLight.position.set(-2.8, 1.4, -1.8);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x68d300, 4.5, 10);
  fillLight.position.set(2.8, -1.6, 2.2);
  scene.add(fillLight);

  // Pre-build textures for all 3 VB Vibe flavors
  const maps = createCondensationMaps();
  const textures = {};
  VIBE_PRODUCTS.forEach((p) => {
    textures[p.id] = createCanLabelTexture(p);
  });

  const pivot = new THREE.Group();
  scene.add(pivot);

  const { canGroup, labelMat } = buildSlimCanGroup(textures[activeFlavorId], maps);
  pivot.add(canGroup);

  // Orbiting ice/bubble particles
  const particleGroup = new THREE.Group();
  scene.add(particleGroup);

  const particleGeo = new THREE.IcosahedronGeometry(0.055, 1);
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.6,
    transparent: true,
    opacity: 0.72,
  });

  const flavorOrbMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(canMap.get(activeFlavorId).canPalette.glow),
    emissive: new THREE.Color(canMap.get(activeFlavorId).canPalette.glow),
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });

  const particles = [];
  for (let i = 0; i < 36; i++) {
    const isFlavorOrb = i % 3 === 0;
    const mesh = new THREE.Mesh(particleGeo, isFlavorOrb ? flavorOrbMat : iceMat);
    const angle = (i / 36) * Math.PI * 2;
    const radius = 1.35 + (i % 5) * 0.28;
    const yBase = ((i % 9) - 4) * 0.34;
    const scale = isFlavorOrb ? 0.65 + (i % 4) * 0.25 : 0.75 + (i % 3) * 0.45;
    mesh.scale.setScalar(scale);
    mesh.position.set(Math.cos(angle) * radius, yBase, Math.sin(angle) * radius);
    particleGroup.add(mesh);
    particles.push({ mesh, angle, radius, yBase, speed: 0.3 + (i % 4) * 0.14 });
  }

  // Halo ring behind can
  const ringGeo = new THREE.TorusGeometry(1.58, 0.012, 12, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(canMap.get(activeFlavorId).accent),
    transparent: true,
    opacity: 0.45,
  });
  const haloRing = new THREE.Mesh(ringGeo, ringMat);
  haloRing.rotation.x = Math.PI * 0.42;
  haloRing.rotation.y = -0.25;
  scene.add(haloRing);

  // Target colors for smooth transitions
  const targetRimColor = new THREE.Color(canMap.get(activeFlavorId).canPalette.glow);
  const targetOrbColor = new THREE.Color(canMap.get(activeFlavorId).accent);

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width));
    const h = Math.max(320, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  resize();
  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);

  // Pointer drag interaction for 360 inspection
  const onPointerDown = (e) => {
    isDragging = true;
    lastPointer = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    lastPointer = { x: e.clientX, y: e.clientY };
    targetDragYaw += dx * 0.011;
    targetDragPitch = clamp(targetDragPitch + dy * 0.006, -0.45, 0.45);
  };
  const onPointerUp = (e) => {
    isDragging = false;
    canvas.releasePointerCapture?.(e.pointerId);
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  let rafId = 0;
  const clock = new THREE.Clock();

  const animate = () => {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth color transitions
    rimLight.color.lerp(targetRimColor, 0.08);
    flavorOrbMat.color.lerp(targetOrbColor, 0.08);
    flavorOrbMat.emissive.lerp(targetOrbColor, 0.08);
    ringMat.color.lerp(targetOrbColor, 0.08);

    // Smooth drag & spin impulse decay
    dragYaw = lerp(dragYaw, targetDragYaw, 0.12);
    dragPitch = lerp(dragPitch, targetDragPitch, 0.12);
    if (!isDragging) {
      targetDragPitch = lerp(targetDragPitch, 0, 0.03);
    }
    spinImpulse *= 0.92;

    // 3-Act scroll choreography
    const act2 = smoothstep(0.22, 0.58, scrollProgress);
    const act3 = smoothstep(0.58, 0.96, scrollProgress);

    const idleFloat = reducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.07;
    const idleSpin = reducedMotion ? 0 : elapsed * 0.32;

    // Position & tilt across scroll chapters
    const targetZ = lerp(0, 0.55, act2) - act3 * 0.35;
    const targetTiltZ = lerp(-0.14, 0.16, act2) - act3 * 0.16;
    const targetTiltX = lerp(0.08, -0.1, act2) + act3 * 0.14;
    const scrollSpin = scrollProgress * Math.PI * 2.15;

    pivot.position.y = lerp(pivot.position.y, idleFloat, 0.1);
    pivot.position.z = lerp(pivot.position.z, targetZ, 0.1);
    pivot.rotation.z = lerp(pivot.rotation.z, targetTiltZ, 0.09);
    pivot.rotation.x = lerp(pivot.rotation.x, targetTiltX + dragPitch, 0.1);

    canGroup.rotation.y += spinImpulse * dt * 8.5;
    pivot.rotation.y = scrollSpin + idleSpin + dragYaw;

    // Ring & particles motion
    haloRing.rotation.z = elapsed * 0.25 + scrollProgress * Math.PI;
    haloRing.scale.setScalar(1 + Math.sin(elapsed * 1.6) * 0.03 + act2 * 0.12);

    if (!reducedMotion) {
      particles.forEach((p, idx) => {
        const a = p.angle + elapsed * p.speed * 0.45 + scrollProgress * 2.4;
        const r = p.radius + act2 * 0.24;
        p.mesh.position.x = Math.cos(a) * r;
        p.mesh.position.z = Math.sin(a) * r;
        p.mesh.position.y = p.yBase + Math.sin(elapsed * 1.3 + idx) * 0.14;
        p.mesh.rotation.x += dt * 0.7;
        p.mesh.rotation.y += dt * 0.9;
      });
    }

    renderer.render(scene, camera);
  };

  animate();

  return {
    setFlavor(id) {
      if (!textures[id]) return;
      activeFlavorId = id;
      const prod = canMap.get(id);
      labelMat.map = textures[id];
      labelMat.needsUpdate = true;
      targetRimColor.set(prod.canPalette.glow);
      targetOrbColor.set(prod.accent);
      spinImpulse = 1.6;
      onFlavorChange?.(id);
    },
    updateScrollProgress(t) {
      scrollProgress = clamp(t, 0, 1);
    },
    triggerSpin() {
      spinImpulse = 2.4;
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      pmrem.dispose();
      envTex.dispose();
      Object.values(textures).forEach((t) => t.dispose());
      maps.bumpMap.dispose();
      maps.roughnessMap.dispose();
      renderer.dispose();
    },
  };
}
