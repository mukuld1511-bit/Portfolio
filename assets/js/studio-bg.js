// Lightweight architectural 3D grid & telemetry field for subpages (replaces legacy sky/clouds theme)
(function () {
  const canvas = document.getElementById('studio-canvas-bg');
  if (!canvas || typeof THREE === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 3.2, 8.5);
  camera.lookAt(0, 0.5, 0);

  const grid = new THREE.GridHelper(36, 36, 0x22d3ee, 0x162235);
  grid.position.y = -2.2;
  grid.material.transparent = true;
  grid.material.opacity = 0.25;
  scene.add(grid);

  const count = 420;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 1] = Math.random() * 10 - 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0x22d3ee, size: 0.045, transparent: true, opacity: 0.45 })
  );
  scene.add(pts);

  let rafId = null;
  function renderFrame(t) {
    if (!prefersReduced) {
      pts.rotation.y = t * 0.00004;
      grid.position.z = ((t * 0.0004) % 1);
    }
    renderer.render(scene, camera);
    if (!prefersReduced) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }
  renderFrame(0);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (prefersReduced) renderer.render(scene, camera);
  });
})();
