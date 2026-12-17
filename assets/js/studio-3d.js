import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const data = window.STUDIO_DATA;
const canvas = document.getElementById('studio-canvas');
const pinsLayer = document.getElementById('spatial-pins');
const loaderOverlay = document.getElementById('studio-loader');
const loaderStatus = document.getElementById('loader-status');
const stationDock = document.getElementById('station-dock');
const activeTitleEl = document.getElementById('hud-station-title');
const activeCatEl = document.getElementById('hud-station-cat');
const activeDescEl = document.getElementById('hud-station-desc');
const activeMetricsEl = document.getElementById('hud-station-metrics');
const inspectBtn = document.getElementById('inspect-station-btn');
const motionToggleBtn = document.getElementById('motion-toggle-btn');
const resetCamBtn = document.getElementById('reset-cam-btn');

// Modal Dialog Elements
const stationDialog = document.getElementById('station-dialog');
const dialogTitle = document.getElementById('dialog-title');
const dialogCat = document.getElementById('dialog-cat');
const dialogSummary = document.getElementById('dialog-summary');
const dialogMetrics = document.getElementById('dialog-metrics');
const dialogArch = document.getElementById('dialog-arch');
const dialogStack = document.getElementById('dialog-stack');
const dialogLink = document.getElementById('dialog-link');

// Light-dismiss fallback for browsers without <dialog closedby="any">
if (stationDialog && !('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dlg) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  stationDialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e, stationDialog);
  });
  stationDialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e, stationDialog)) stationDialog.close();
  });
}

// ── Three.js Renderer, Scene & Lighting ──
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x06080d);
scene.fog = new THREE.FogExp2(0x06080d, 0.032);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(44, (canvas.clientWidth || window.innerWidth) / (canvas.clientHeight || window.innerHeight), 0.1, 120);
camera.position.set(0.0, 6.4, 11.8);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 2.4;
controls.maxDistance = 20.0;
controls.target.set(0.0, 1.0, -1.2);

// Studio key / rim / ambient fill lights complementing exported glTF lights
const ambient = new THREE.AmbientLight(0x94a3b8, 0.55);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.6);
keyLight.position.set(-6, 10, 8);
scene.add(keyLight);

const cyanRim = new THREE.PointLight(0x22d3ee, 14, 24);
cyanRim.position.set(0, 3.2, -1.35);
scene.add(cyanRim);

const amberFill = new THREE.PointLight(0xf59e0b, 8, 18);
amberFill.position.set(-4.5, 3.0, -3.5);
scene.add(amberFill);

// Subtle architectural radial grid beneath Blender floor
const floorGrid = new THREE.GridHelper(32, 32, 0x1e293b, 0x0f172a);
floorGrid.position.y = -0.31;
scene.add(floorGrid);

// ── State ──
let mixer = null;
const clipActions = [];
const stationNodes = new Map();
const clickableMeshes = [];
const pinElements = new Map();
let activeStationId = 'overview';
let isMotionPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let cameraTween = null;

function updateMotionButton() {
  if (!motionToggleBtn) return;
  motionToggleBtn.textContent = isMotionPaused ? '▶ Resume 3D' : '⏸ Pause 3D';
}
updateMotionButton();

if (motionToggleBtn) {
  motionToggleBtn.addEventListener('click', () => {
    isMotionPaused = !isMotionPaused;
    updateMotionButton();
  });
}

// Cancel camera tween if user grabs OrbitControls
controls.addEventListener('start', () => {
  cameraTween = null;
});

function focusStation(stationId, openModal = false) {
  const st = data.stations.find((s) => s.id === stationId) || data.stations[0];
  activeStationId = st.id;

  // Update active UI chips & pins
  document.querySelectorAll('.dock-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.station === st.id);
  });
  pinElements.forEach((el, id) => {
    el.classList.toggle('active', id === st.id);
  });

  // Update bottom-left Telemetry HUD
  if (activeTitleEl) activeTitleEl.textContent = st.title;
  if (activeCatEl) activeCatEl.textContent = `${st.code} // ${st.category}`;
  if (activeDescEl) activeDescEl.textContent = st.summary;
  if (activeMetricsEl) {
    activeMetricsEl.innerHTML = st.metrics
      .map((m) => `<span class="tag-chip">${m}</span>`)
      .join('');
  }

  // Modulate animation speed slightly on focused station for tactile feedback
  clipActions.forEach(({ name, action }) => {
    const boost =
      (st.id === 'drone' && name.startsWith('Drone_')) ||
      (st.id === 'rag' && name.startsWith('RAG_')) ||
      (st.id === 'estime' && name.startsWith('ESTIME_')) ||
      (st.id === 'mindbloom' && (name.startsWith('KG_') || name.startsWith('LabGuard_'))) ||
      (st.id === 'synthe' && name.startsWith('SYNTHE_')) ||
      (st.id === 'agent-core' && name.startsWith('Agent'));
    action.timeScale = boost ? 1.65 : 1.0;
  });

  // Smooth camera glide
  const toPos = st.id === 'overview' ? new THREE.Vector3(0.0, 6.4, 11.8) : new THREE.Vector3(...st.cameraPos);
  const toTarget = st.id === 'overview' ? new THREE.Vector3(0.0, 1.0, -1.2) : new THREE.Vector3(...st.targetPos);

  cameraTween = {
    fromPos: camera.position.clone(),
    toPos,
    fromTarget: controls.target.clone(),
    toTarget,
    progress: 0,
    duration: 0.9,
  };

  if (openModal) openStationModal(st.id);
}

function openStationModal(stationId) {
  const st = data.stations.find((s) => s.id === stationId) || data.stations[0];
  if (!stationDialog) return;
  dialogCat.textContent = `${st.code} // ${st.category}`;
  dialogTitle.textContent = st.title;
  dialogSummary.textContent = st.summary;
  dialogMetrics.innerHTML = st.metrics.map((m) => `<span class="tag-chip emerald">${m}</span>`).join('');
  dialogArch.innerHTML = st.architecture.map((line) => `<li>${line}</li>`).join('');
  dialogStack.innerHTML = st.stack.map((tech) => `<span class="tag-chip">${tech}</span>`).join('');

  if (st.link) {
    dialogLink.href = st.link;
    dialogLink.hidden = false;
  } else {
    dialogLink.hidden = true;
  }
  stationDialog.showModal();
}

if (inspectBtn) {
  inspectBtn.addEventListener('click', () => openStationModal(activeStationId));
}
if (resetCamBtn) {
  resetCamBtn.addEventListener('click', () => focusStation('overview'));
}

// Build Station Dock & Spatial Pins
function initStudioUI() {
  if (stationDock) {
    stationDock.innerHTML = data.stations
      .map(
        (st) => `
      <button type="button" class="dock-btn ${st.id === 'overview' ? 'active' : ''}" data-station="${st.id}">
        <span class="dock-code">${st.code}</span>
        <span>${st.short}</span>
      </button>`
      )
      .join('');

    stationDock.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => focusStation(btn.dataset.station));
    });
  }

  if (pinsLayer) {
    pinsLayer.innerHTML = '';
    data.stations
      .filter((st) => st.nodeName)
      .forEach((st) => {
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'spatial-pin';
        pin.dataset.station = st.id;
        pin.innerHTML = `<span class="pin-dot" style="background:${st.accent};box-shadow:0 0 10px ${st.accent}"></span><span class="pin-label">${st.code} · ${st.short}</span>`;
        pin.addEventListener('click', () => focusStation(st.id));
        pinsLayer.appendChild(pin);
        pinElements.set(st.id, pin);
      });
  }
}
initStudioUI();

// ── Load Blender 4.5 GLB (HTTP or embedded file:// fallback) ──
function base64ToArrayBuffer(b64) {
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

function onGltfLoaded(gltf) {
  const root = gltf.scene;
  scene.add(root);

  // Map Blender station hierarchies for raycasting & spatial pins
  const stationByNode = new Map();
  data.stations.forEach((st) => {
    if (st.nodeName) stationByNode.set(st.nodeName, st.id);
  });

  root.traverse((obj) => {
    if (stationByNode.has(obj.name)) {
      const stId = stationByNode.get(obj.name);
      stationNodes.set(stId, obj);
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.stationId = stId;
          clickableMeshes.push(child);
        }
      });
    }
  });

  // Start all 35 Blender keyframe animation clips
  if (gltf.animations && gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(root);
    gltf.animations.forEach((clip) => {
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopRepeat);
      action.play();
      clipActions.push({ name: clip.name, action });
    });
    // Advance once so paused mode still displays rich initial pose
    mixer.update(0.016);
  }

  if (loaderStatus) {
    loaderStatus.textContent = `BLENDER 4.5 GLB READY · ${gltf.animations.length} ANIMATION CLIPS`;
  }
  if (loaderOverlay) {
    loaderOverlay.classList.add('ready');
    setTimeout(() => {
      loaderOverlay.hidden = true;
    }, 450);
  }
}

const gltfLoader = new GLTFLoader();

function loadEmbeddedFallback() {
  if (window.__BLENDER_STUDIO_GLB_B64__) {
    if (loaderStatus) loaderStatus.textContent = 'DECODING BLENDER 4.5 WORKSPACE...';
    const buf = base64ToArrayBuffer(window.__BLENDER_STUDIO_GLB_B64__);
    gltfLoader.parse(buf, '', onGltfLoaded, (err) => {
      console.error('GLB parse failed:', err);
      if (loaderStatus) loaderStatus.textContent = 'Failed to parse 3D studio.';
    });
  } else if (loaderStatus) {
    loaderStatus.textContent = '3D asset missing. Run blender/build_studio.py.';
  }
}

if (window.location.protocol === 'file:' && window.__BLENDER_STUDIO_GLB_B64__) {
  loadEmbeddedFallback();
} else {
  gltfLoader.load(
    './assets/3d/agentic_studio.glb',
    onGltfLoaded,
    (xhr) => {
      if (xhr.total && loaderStatus) {
        const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
        loaderStatus.textContent = `STREAMING BLENDER 4.5 GLB · ${pct}%`;
      }
    },
    () => loadEmbeddedFallback()
  );
}

// ── Raycasting for Direct 3D Station Clicking ──
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drags

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickableMeshes, false);
  if (hits.length > 0 && hits[0].object.userData.stationId) {
    focusStation(hits[0].object.userData.stationId);
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (clickableMeshes.length === 0) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickableMeshes, false);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

// ── Project 3D Blender Nodes to Screen Pins ──
const tmpVec = new THREE.Vector3();
function updateSpatialPins() {
  if (!pinsLayer || stationNodes.size === 0) return;
  const width = renderer.domElement.clientWidth;
  const height = renderer.domElement.clientHeight;

  stationNodes.forEach((node, stId) => {
    const pin = pinElements.get(stId);
    if (!pin) return;
    node.getWorldPosition(tmpVec);
    tmpVec.y += stId === 'rag' ? 2.6 : 2.35;
    tmpVec.project(camera);

    const visible = tmpVec.z < 1.0 && tmpVec.z > -1.0;
    if (!visible) {
      pin.style.opacity = '0';
      pin.style.pointerEvents = 'none';
      return;
    }

    const x = (tmpVec.x * 0.5 + 0.5) * width;
    const y = (-tmpVec.y * 0.5 + 0.5) * height;
    pin.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    pin.style.opacity = '1';
    pin.style.pointerEvents = 'auto';
  });
}

// ── Interactive AI / LLM Agentic Console ──
const workflowChips = document.getElementById('workflow-chips');
const agentFeed = document.getElementById('agent-feed');
const agentForm = document.getElementById('agent-form');
const agentInput = document.getElementById('agent-input');
let activeWorkflowTimer = null;

function appendAgentMsg(role, text, badge = 'TRACE') {
  if (!agentFeed) return;
  const item = document.createElement('div');
  item.className = 'agent-msg';
  item.innerHTML = `
    <div class="agent-msg-head">
      <span class="agent-role ${role.toLowerCase()}">${role}</span>
      <span class="agent-badge">${badge}</span>
    </div>
    <p>${text}</p>
  `;
  agentFeed.appendChild(item);
  agentFeed.scrollTop = agentFeed.scrollHeight;
}

function runWorkflow(workflow) {
  if (activeWorkflowTimer) clearTimeout(activeWorkflowTimer);
  if (agentFeed) agentFeed.innerHTML = '';

  focusStation(workflow.targetStationId || workflow.stationId);
  appendAgentMsg('USER', workflow.prompt, 'QUERY');

  let idx = 0;
  function stepNext() {
    if (idx >= workflow.steps.length) return;
    const s = workflow.steps[idx];
    appendAgentMsg(s.role, s.detail, `STEP ${idx + 1}/4`);
    idx += 1;
    if (idx < workflow.steps.length) {
      activeWorkflowTimer = setTimeout(stepNext, 650);
    }
  }
  activeWorkflowTimer = setTimeout(stepNext, 350);
}

function answerStudioQuery(queryText) {
  const q = queryText.toLowerCase();
  if (agentFeed) agentFeed.innerHTML = '';
  appendAgentMsg('USER', queryText, 'PROMPT');

  if (q.includes('drone') || q.includes('dqn') || q.includes('reinforcement')) {
    focusStation('drone');
    appendAgentMsg('PLANNER', 'Routing query to Station 03 (Autonomous Drone Navigation).', 'ROUTE');
    appendAgentMsg('AGENT', 'Trained a PyTorch Deep Q-Network over 10,000+ episodes with shaped reward functions, reaching 95%+ navigation success by episode 5,000 in a 60+ FPS Three.js + Azure simulation.', 'RESULT');
  } else if (q.includes('rag') || q.includes('real estate') || q.includes('sql') || q.includes('paper')) {
    focusStation('rag');
    appendAgentMsg('RETRIEVER', 'Focusing Station 04 (RAG + SQL Studio).', 'ROUTE');
    appendAgentMsg('AGENT', 'Built a local Dockerized Real Estate RAG using pure SQL keyword search & multi-factor ROI/cap-rate scoring (<100ms latency across 100+ properties), plus co-authored AR-RAG Integration (ICCIMMR 2026, Paper ID 589).', 'RESULT');
  } else if (q.includes('estime') || q.includes('stock') || q.includes('finbert') || q.includes('n8n') || q.includes('swaptech')) {
    focusStation('estime');
    appendAgentMsg('EXECUTOR', 'Focusing Station 02 (ESTIME FinBERT + n8n).', 'ROUTE');
    appendAgentMsg('AGENT', 'ESTIME runs daily n8n news scraping → FastAPI FinBERT inference → SQLite + Slack/email alerts for 50+ stocks (85%+ accuracy, <2s latency). At Swaptech Technology (Mar–May 2026), Mukul engineered production AI automation pipelines.', 'RESULT');
  } else if (q.includes('mindbloom') || q.includes('graph') || q.includes('labguard') || q.includes('vision') || q.includes('face')) {
    focusStation('mindbloom');
    appendAgentMsg('RETRIEVER', 'Focusing Station 05 (MindBloom KG + LabGuard CV).', 'ROUTE');
    appendAgentMsg('AGENT', 'MindBloom extracts concepts with spaCy NER/TextRank into NetworkX graphs with SM-2 spaced repetition (3x retention, Chrome MV3). LabGuard delivers TensorFlow.js facial recognition lab entry & attendance telemetry.', 'RESULT');
  } else if (q.includes('synthe') || q.includes('xr') || q.includes('vr') || q.includes('ar') || q.includes('patent') || q.includes('unity')) {
    focusStation('synthe');
    appendAgentMsg('PLANNER', 'Focusing Station 06 (SYNTHÉ AI/XR Studio).', 'ROUTE');
    appendAgentMsg('AGENT', 'Built SYNTHÉ (Next.js, Gemini AI, WebXR, Firebase) and 10+ Unity AR modules at PIET AR/VR Studio Lab, including Apple Vision Pro experiences and Indian Patent No. 202511131985 (VR Industrial Safety Simulator).', 'RESULT');
  } else if (q.includes('blender') || q.includes('3d') || q.includes('glb')) {
    focusStation('overview');
    appendAgentMsg('EXECUTOR', 'Inspecting Blender 4.5 → glTF 2.0 Studio Pipeline.', 'PIPELINE');
    appendAgentMsg('AGENT', 'This workspace was generated procedurally in Blender 4.5 (blender/build_studio.py → agentic_studio.blend + agentic_studio.glb with 35 keyframed animation clips) and supports live Blender MCP syncing via blender/connect_mcp.py.', 'RESULT');
  } else {
    focusStation('agent-core');
    appendAgentMsg('PLANNER', 'Activating Station 01 (LLM Agentic Core) for full studio overview.', 'SUMMARY');
    appendAgentMsg('AGENT', 'Mukul Dhankhar is an AI/ML & Agentic Systems Engineer (B.Tech CSE AI/ML @ PIET, Swaptech AI & Automation Intern). Try asking about FinBERT/n8n, DQN Drone, SQL RAG, MindBloom, SYNTHÉ XR, Patent 202511131985, or Blender!', 'READY');
  }
}

if (workflowChips) {
  workflowChips.innerHTML = data.workflows
    .map((wf) => `<button type="button" class="wf-chip" data-wf="${wf.id}">${wf.label}</button>`)
    .join('');

  workflowChips.querySelectorAll('.wf-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wf = data.workflows.find((w) => w.id === btn.dataset.wf);
      if (wf) runWorkflow(wf);
    });
  });
}

if (agentForm && agentInput) {
  agentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = agentInput.value.trim();
    if (!val) return;
    answerStudioQuery(val);
    agentInput.value = '';
  });
}

// ── Resize & Render Loop ──
function handleResize() {
  const w = canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth;
  const h = canvas.parentElement ? canvas.parentElement.clientHeight : window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', handleResize);
handleResize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (mixer && !isMotionPaused) {
    mixer.update(dt);
  }

  if (cameraTween) {
    cameraTween.progress += dt / cameraTween.duration;
    const t = Math.min(cameraTween.progress, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(cameraTween.fromPos, cameraTween.toPos, ease);
    controls.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, ease);
    if (t >= 1) cameraTween = null;
  }

  controls.update();
  updateSpatialPins();
  renderer.render(scene, camera);
}
animate();
