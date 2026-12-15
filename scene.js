// Zelia's Space — Main 3D Papercraft Journey Map Scene
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { MAP_BOUNDS, MAIN_ROUTE, JHU_GREY_ROUTE, FORK_POINT, STATIONS } from './data/stories.js';
import { MAP_PROJECTS } from './data/projects.js';
import { createTraveler } from './traveler.js';
import {
  placeHangzhouLandmarks,
  placeFuyangLandmarks,
  placeNanjingLandmarks,
  placeInternshipLandmarks,
  placeJhuGreyLandmarks,
  placeMelbourneLandmarks,
  createMailbox,
  createProjectSymbol,
  landmarkHitMeshes,
} from './landmarks.js';

// ---- 1. World Palette (warm cream cardstock + muted regional tones) -----------------------------------------------
const C = {
  ground: '#d6cfa8',
  washA: '#b7c196',
  washB: '#d9d1b2',
  washGrey: '#c2c7cc',
  path: '#f1e5ca',
  pathGrey: '#adb3b8',
  water: '#5aa2a4',
  waterDeep: '#3b7e86',
  foam: '#f4ecd8',
  track: '#c4634b',
};

const START_POS = STATIONS[0].walkTarget; // [-54, 19]

const H = createHarness({
  ground: C.ground,
  stock: '#f6efe0',
  bounds: MAP_BOUNDS,
  // Start zoomed out wide (dist: 112) for the cinematic opening zoom-in onto Station 1!
  view: { pitch: 47, dist: 112, target: [START_POS[0] + 5, 1.5, START_POS[1] - 4], follow: [2, -2] },
  walkArea: { x0: -48, x1: 52, z0: -32, z1: 36 },
  subject: START_POS,
  play: true,
  autoOpen: false, // keep clicks for mailboxes & map navigation!
  roam: true,
  heroHeight: 3.4,
});

const { walk } = H;
const rnd = P2.rng(2026);

// ---- 2. Printed Watercolor & Cardstock Ground Sheet ---------------------------------------------------------------
function drawPolylineRibbon(g, pts, X, Z, widthPx, color, dash = null) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = widthPx;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (dash) g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, z], i) => {
    if (i === 0) g.moveTo(X(x), Z(z));
    else g.lineTo(X(x), Z(z));
  });
  g.stroke();
  g.restore();
}

const inWater = [];

H.printGround(({ g, ppu, X, Z, rnd: grnd, washes, water, torn, drifts }) => {
  washes([C.washA, C.washB, C.washA, C.washB]);

  // Subtle desaturated grey cardstock wash under the JHU unwalked branch region
  const jhuZone = [[21, -9], [46, -12], [48, -32], [20, -30]];
  torn(jhuZone, P2.rgba(C.washGrey, 0.72));

  // West Lake (西湖) in bottom-left of Station 1
  const westLake = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const rx = 12.5 + Math.sin(a * 3) * 1.2;
    const rz = 8.0 + Math.cos(a * 2) * 0.9;
    return [-27 + Math.cos(a) * rx, 32 + Math.sin(a) * rz];
  });
  inWater.push(water(westLake, { colors: [C.water, C.waterDeep] }));

  // Fuchun River (富春江) sweeping south of Fuyang High School
  const fuchun = [
    [-12, 27.5], [2, 27], [14, 28], [22, 32], [22, 42], [-12, 42],
  ];
  inWater.push(water(fuchun, { colors: ['#529ca8', '#377787'] }));

  // Fuyang High School red oval running track with crisp white lane lines & inner soccer field markings!
  g.save();
  g.translate(X(10), Z(18.5));
  g.rotate(-0.14);
  g.fillStyle = P2.rgba(C.track, 0.88);
  g.beginPath();
  g.ellipse(0, 0, 4.9 * ppu, 2.85 * ppu, 0, 0, Math.PI * 2);
  g.fill();
  // Crisp white concentric running track lanes
  g.strokeStyle = 'rgba(252, 248, 238, 0.78)';
  g.lineWidth = Math.max(1.2, 0.075 * ppu);
  for (const k of [0.95, 0.84, 0.73]) {
    g.beginPath();
    g.ellipse(0, 0, 4.9 * k * ppu, 2.85 * k * ppu, 0, 0, Math.PI * 2);
    g.stroke();
  }
  // Inner green pitch
  g.fillStyle = P2.rgba('#8fa766', 0.96);
  g.beginPath();
  g.ellipse(0, 0, 3.1 * ppu, 1.65 * ppu, 0, 0, Math.PI * 2);
  g.fill();
  // White soccer field markings (outer box, halfway line, center circle)
  g.strokeStyle = 'rgba(252, 248, 238, 0.85)';
  g.lineWidth = Math.max(1.1, 0.065 * ppu);
  const fw = 4.2 * ppu, fh = 2.2 * ppu;
  g.strokeRect(-fw / 2, -fh / 2, fw, fh);
  g.beginPath();
  g.moveTo(0, -fh / 2);
  g.lineTo(0, fh / 2);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, 0.45 * ppu, 0, Math.PI * 2);
  g.stroke();
  // Finish line stripes on straightaway
  g.beginPath();
  g.moveTo(0, 1.75 * ppu);
  g.lineTo(0, 2.8 * ppu);
  g.stroke();
  g.restore();

  // Nanjing Campus Little Lake (校园小湖) around [-32.5, -3.5]
  const njLake = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    const rx = 5.6 + Math.sin(a * 3) * 0.55;
    const rz = 3.7 + Math.cos(a * 2) * 0.45;
    return [-32.5 + Math.cos(a) * rx, -3.5 + Math.sin(a) * rz];
  });
  inWater.push(water(njLake, { colors: ['#58a09c', '#387b7c'] }));

  // Scenic Winding River curving behind Nanjing's mountains & flowing behind Nanjing -> Hangzhou Internship!
  const northRiverPath = [
    [-46, -24], [-36, -28], [-23, -29.5], [-10, -25.5], [-2, -18.5], [4, -15.5], [14, -18.5], [22, -25],
  ];
  const northRiverBand = (pts, halfW) => {
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
      const dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      left.push([pts[i][0] + nx * halfW, pts[i][1] + nz * halfW]);
      right.unshift([pts[i][0] - nx * halfW, pts[i][1] - nz * halfW]);
    }
    return [...left, ...right];
  };
  inWater.push(water(northRiverBand(northRiverPath, 2.1), { colors: ['#5ca2a6', '#3c7e88'] }));

  // Hangzhou Internship Canal beside Huahe Holdings HQ
  const canal = [
    [-2, -13], [16, -20], [19, -17], [1, -10],
  ];
  water(canal, { colors: ['#629fa8', '#447c88'], edge: 'cut', rim: '#cdc5b4', inset: 0.35 });

  // Ocean Strait separating Mainland -> Melbourne (crossed by the Paper Bridge at [28, 1.5])
  const strait = [
    [22, 36], [23, 10], [26, 0], [34, -5], [52, -7], [52, 0], [36, 4], [30, 14], [27, 36],
  ];
  const inStrait = water(strait, { colors: ['#5098a8', '#2f6e80'] });
  // Allow walking across the bridge corridor around [28, 1.5]
  inWater.push((x, z) => {
    if (Math.hypot(x - 28, z - 1.5) < 7.2) return false;
    return inStrait(x, z);
  });

  // Winding Cobblestone Main Path
  drawPolylineRibbon(g, MAIN_ROUTE, X, Z, 3.1 * ppu, P2.rgba('#8a9464', 0.28));
  drawPolylineRibbon(g, MAIN_ROUTE, X, Z, 2.4 * ppu, C.path);
  drawPolylineRibbon(g, MAIN_ROUTE, X, Z, 1.3 * ppu, P2.rgba('#faf2df', 0.55));
  drawPolylineRibbon(g, MAIN_ROUTE, X, Z, 0.22 * ppu, P2.rgba('#9c8663', 0.45), [0.6 * ppu, 0.7 * ppu]);

  // Grey Unwalked Branch Road (Fork -> JHU)
  drawPolylineRibbon(g, JHU_GREY_ROUTE, X, Z, 2.3 * ppu, P2.rgba('#7f868d', 0.4));
  drawPolylineRibbon(g, JHU_GREY_ROUTE, X, Z, 1.9 * ppu, C.pathGrey);
  drawPolylineRibbon(g, JHU_GREY_ROUTE, X, Z, 0.2 * ppu, P2.rgba('#687078', 0.6), [0.5 * ppu, 0.65 * ppu]);

  // Vintage Atlas Printed City Names & Years right onto the paper ground sheet!
  const mapLabels = [
    { x: -28, z: 25.4, text: 'HANGZHOU · 拱墅', size: 1.05, color: 'rgba(92, 66, 44, 0.56)' },
    { x: 10, z: 23.8, text: 'FUYANG · 富阳', size: 1.0, color: 'rgba(92, 66, 44, 0.54)' },
    { x: -18, z: -11.4, text: '2022 · NANJING', size: 1.05, color: 'rgba(66, 94, 88, 0.58)' },
    { x: 8, z: -4.2, text: '2026 · HANGZHOU', size: 0.98, color: 'rgba(128, 72, 46, 0.56)' },
    { x: 32, z: -12.6, text: 'JHU · 555 PENN', size: 0.92, color: 'rgba(84, 92, 100, 0.55)' },
    { x: 38, z: 16.2, text: 'MELBOURNE · UNIMELB', size: 1.0, color: 'rgba(46, 72, 108, 0.58)' },
  ];
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const lb of mapLabels) {
    g.font = `italic 600 ${lb.size * ppu}px Georgia, "Noto Serif SC", serif`;
    g.fillStyle = lb.color;
    g.fillText(lb.text, X(lb.x), Z(lb.z));
  }
  g.restore();

  // Subtle grass ticks & petals across the paper sheet
  drifts((x, y) => {
    if (grnd() < 0.78) {
      g.strokeStyle = P2.rgba(grnd() < 0.5 ? '#758554' : '#94a168', 0.6);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (grnd() - 0.5) * 3, y - 4 - grnd() * 4);
      g.stroke();
    } else {
      g.fillStyle = grnd() < 0.5 ? '#f4ead2' : '#c98874';
      g.beginPath();
      g.arc(x, y, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  });
});

// Block walking into lakes/rivers AND block walking onto the grey JHU branch past the fork!
const isOnGreyJhuBranch = (x, z) => x > 23.2 && z < -8.8 && z > -34;
walk.block((x, z) => inWater.some((fn) => fn(x, z)) || isOnGreyJhuBranch(x, z));

// ---- 3. Place All 6 Regional Landmark Clusters (tagged per station for clean arrival-triggered pop-up!) -----------
const stationHinges = Object.fromEntries(STATIONS.map((s) => [s.id, []]));

function buildRegion(stationId, fn) {
  const before = H.hinges.length;
  fn();
  for (let i = before; i < H.hinges.length; i++) {
    stationHinges[stationId].push(H.hinges[i]);
  }
}

buildRegion('hangzhou', () => placeHangzhouLandmarks(H, rnd));
buildRegion('fuyang', () => placeFuyangLandmarks(H, rnd));
buildRegion('nanjing', () => placeNanjingLandmarks(H, rnd));
buildRegion('internship', () => placeInternshipLandmarks(H, rnd));
buildRegion('jhu', () => placeJhuGreyLandmarks(H, rnd));
let melbourneCtrl = null;
buildRegion('melbourne', () => { melbourneCtrl = placeMelbourneLandmarks(H, rnd); });

// ---- 4. Place Interactive Folded-Paper Mailboxes ------------------------------------------------------------------
const mailboxes = [];
const mailboxHitMeshes = [];

for (const st of STATIONS) {
  const mb = createMailbox(st, H.paper);
  const h = H.popup(null, null, {
    node: mb.node,
    x: st.mailboxPos[0],
    z: st.mailboxPos[1],
    height: 3.0,
    solid: 1.0,
  });
  stationHinges[st.id].push(h);
  mailboxes.push(mb);
  mailboxHitMeshes.push(mb.hitMesh);
}

// ---- 4a. Place 3 Clickable 3D Project Symbols (Water-Pump Trio between Nanjing & Hangzhou Internship!) ------------
const projectSymbols = [];
const projectHitMeshes = [];

for (const proj of MAP_PROJECTS) {
  const sym = createProjectSymbol(proj, H.paper);
  const h = H.popup(null, null, {
    node: sym.node,
    x: proj.mapPos[0],
    z: proj.mapPos[1],
    height: 2.6,
    solid: 1.2,
  });
  // Unfold smoothly along with Nanjing / Internship chapter (or as soon as traveler walks between them!)
  stationHinges.nanjing.push(h);
  projectSymbols.push(sym);
  projectHitMeshes.push(sym.hitMesh);
}

// ---- 4b. Clickable 3D Road Navigation Arrows (Prev / Next placed right on the cobblestone path!) -----------------
const roadArrowHitMeshes = [];

function createRoadArrow(dirKey, color) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color, map: H.paper?.map || null, flatShading: true });
  const rimMat = new THREE.MeshLambertMaterial({ color: '#fbf4e2', flatShading: true });
  // Bold flat-lying paper arrow pointing toward +z in local space
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.25);
  shape.lineTo(1.05, 0.05);
  shape.lineTo(0.45, 0.05);
  shape.lineTo(0.45, -1.05);
  shape.lineTo(-0.45, -1.05);
  shape.lineTo(-0.45, 0.05);
  shape.lineTo(-1.05, 0.05);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0.16, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const baseRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.38, 24), new THREE.MeshBasicMaterial({
    color: '#fff2cc', transparent: true, opacity: 0.88, side: THREE.DoubleSide,
  }));
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.05;

  const hit = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.8, 3.0), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 0.8;
  hit.userData.roadNavDir = dirKey;
  roadArrowHitMeshes.push(hit);

  g.add(mesh, baseRing, hit);
  H.scene.add(g);
  return { group: g, mesh, baseRing, hit, basePos: new THREE.Vector3(), yaw: 0 };
}

const prevRoadArrow = createRoadArrow('prev', '#6b8588');
const nextRoadArrow = createRoadArrow('next', '#c95c46');

function placeRoadArrowsForStation(stationId) {
  const idx = STATIONS.findIndex((s) => s.id === stationId);
  const st = STATIONS[idx];
  if (!st) return;
  const rIdx = st.routeIndex;

  // Prev arrow: placed slightly behind current station along MAIN_ROUTE
  if (idx > 0 && rIdx > 0) {
    const pCur = MAIN_ROUTE[rIdx];
    const pPrev = MAIN_ROUTE[Math.max(0, rIdx - 1)];
    const dx = pPrev[0] - pCur[0], dz = pPrev[1] - pCur[1];
    const len = Math.hypot(dx, dz) || 1;
    const dist = Math.min(4.8, len * 0.55);
    prevRoadArrow.basePos.set(pCur[0] + (dx / len) * dist, 0.24, pCur[1] + (dz / len) * dist);
    prevRoadArrow.yaw = Math.atan2(dx, dz);
    prevRoadArrow.group.position.copy(prevRoadArrow.basePos);
    prevRoadArrow.group.rotation.y = prevRoadArrow.yaw;
    prevRoadArrow.group.visible = true;
    prevRoadArrow.hit.userData.targetStationId = STATIONS[idx - 1].id;
    prevRoadArrow.hit.userData.targetLabel = `← 返回上一站：${STATIONS[idx - 1].shortName}`;
  } else {
    prevRoadArrow.group.visible = false;
  }

  // Next arrow: placed slightly ahead of current station along MAIN_ROUTE
  if (idx < STATIONS.length - 1) {
    const nextSt = STATIONS[idx + 1];
    const pCur = MAIN_ROUTE[rIdx];
    const pNext = nextSt.isGreyBranch
      ? JHU_GREY_ROUTE[1]
      : MAIN_ROUTE[Math.min(MAIN_ROUTE.length - 1, rIdx + 1)];
    const dx = pNext[0] - pCur[0], dz = pNext[1] - pCur[1];
    const len = Math.hypot(dx, dz) || 1;
    const dist = Math.min(4.8, len * 0.55);
    nextRoadArrow.basePos.set(pCur[0] + (dx / len) * dist, 0.24, pCur[1] + (dz / len) * dist);
    nextRoadArrow.yaw = Math.atan2(dx, dz);
    nextRoadArrow.group.position.copy(nextRoadArrow.basePos);
    nextRoadArrow.group.rotation.y = nextRoadArrow.yaw;
    nextRoadArrow.group.visible = true;
    nextRoadArrow.hit.userData.targetStationId = nextSt.id;
    nextRoadArrow.hit.userData.targetLabel = `→ 前往下一站：${nextSt.shortName}`;
  } else {
    nextRoadArrow.group.visible = false;
  }
}

// ---- 5. Place True 3D Monument Valley Faceless Hatted Traveler ----------------------------------------------------
const traveler = createTraveler(H.paper);
const heroHandle = H.popup(null, null, {
  node: traveler.node,
  x: START_POS[0],
  z: START_POS[1],
  height: 3.4,
});
H.setHero(heroHandle, {
  stride: (walked, gait) => traveler.stride(walked, gait),
  turn: 'yaw',
  step: 1.15,
});

// Ambient floating paper petals & tiny paper birds
const life = createLife(H, {
  birds: { count: 4, color: '#f7efe0' },
  petals: { count: 14, colors: ['#c5b3eb', '#f2d6c9', '#f6edd4'] },
});
H.onRestart(() => life.reset(H.target));

// ---- 6. Auto-Walk Route Navigation, Stage Auto-Hat Swap & Grey Fork Guard -----------------------------------------
let navQueue = [];
let pendingOpenStationId = null;
let activeStationId = STATIONS[0].id;
let hoveredMailboxId = null;
let lastForkToastTime = -10;

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 3200);
}

function nearestRouteIndex(x, z) {
  let best = 0;
  let bestD = Infinity;
  MAIN_ROUTE.forEach(([rx, rz], i) => {
    const d = Math.hypot(x - rx, z - rz);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

function navigateToStation(stationId, openOnArrive = true) {
  const st = STATIONS.find((s) => s.id === stationId);
  if (!st || !window.__papercraft) return;

  followHero = true; // smoothly ease camera back onto the traveling character
  const hp = window.__papercraft.heroPos;
  const fromIdx = nearestRouteIndex(hp.x, hp.z);
  const toIdx = st.routeIndex;

  navQueue = [];
  if (fromIdx < toIdx) {
    for (let i = fromIdx + 1; i <= toIdx; i++) navQueue.push(MAIN_ROUTE[i]);
  } else if (fromIdx > toIdx) {
    for (let i = fromIdx - 1; i >= toIdx; i--) navQueue.push(MAIN_ROUTE[i]);
  }
  navQueue.push(st.walkTarget);

  pendingOpenStationId = openOnArrive ? st.id : null;
  activeStationId = st.id;
  updateMiniMapUI();

  if (st.isGreyBranch) {
    showToast('小人正走向分叉路口……灰色支线无法踏入，到达路口后可拆开前方发光信箱 ✉');
  }
}

// Cancel auto-walk & resume hero camera follow if user presses WASD / Arrow keys manually
addEventListener('keydown', (e) => {
  if (/^(Key[WASD]|Arrow)/.test(e.code)) {
    followHero = true;
    navQueue = [];
    pendingOpenStationId = null;
    window.__papercraft?.steer(null);
  }
});

// Determine nearest stage based on traveler world position -> automatically swap Monument Valley hat & cloak!
function syncStageByPosition(x, z) {
  let closest = STATIONS[0];
  let bestDist = Infinity;
  for (const st of STATIONS) {
    if (st.isGreyBranch) continue; // JHU shares fork/stage 3
    const d = Math.hypot(x - st.walkTarget[0], z - st.walkTarget[1]);
    if (d < bestDist) {
      bestDist = d;
      closest = st;
    }
  }
  if (traveler.getStage() !== closest.stageIndex) {
    traveler.setStage(closest.stageIndex);
  }
  if (!navQueue.length && activeStationId !== closest.id && !(activeStationId === 'jhu' && Math.hypot(x - FORK_POINT[0], z - FORK_POINT[1]) < 6)) {
    activeStationId = closest.id;
    updateMiniMapUI();
  }
}

// ---- 7. Free Mouse-Drag Map Panning, Opening Zoom-In & Smooth Manual Zoom -----------------------------------------
let targetDist = H.view.dist; // starts at 112 (wide panoramic)
let introZoomActive = true;
let followHero = true; // left-dragging the map pauses auto-follow so user can freely pan anywhere!
const camTarget = new THREE.Vector3(START_POS[0] + 5, 1.5, START_POS[1] - 4);
const camGoal = camTarget.clone();
let camYaw = 0;
let camPitch = 47;
const ZOOM_MIN = 28;
const ZOOM_MAX = 128;

H.setCameraController((time, dt, { camera, target, post, lights, fitShadow, shadowAt, setFocus }) => {
  const hp = window.__papercraft?.heroPos;
  if (followHero && hp) {
    camGoal.set(hp.x + 2, 1.5, hp.z - 2);
  }
  camTarget.lerp(camGoal, Math.min(1, dt * 6));
  target.copy(camTarget);

  const yawRad = THREE.MathUtils.degToRad(camYaw);
  const pitchRad = THREE.MathUtils.degToRad(camPitch);
  const d = H.view.dist;
  camera.position.set(
    camTarget.x + Math.sin(yawRad) * Math.cos(pitchRad) * d,
    camTarget.y + Math.sin(pitchRad) * d,
    camTarget.z + Math.cos(yawRad) * Math.cos(pitchRad) * d
  );
  camera.lookAt(camTarget);
  setFocus(camTarget.x, camTarget.y, camTarget.z);

  if (camTarget.distanceTo(shadowAt) > 2) {
    shadowAt.copy(camTarget);
    fitShadow(lights, shadowAt);
  }
});

H.renderer.domElement.addEventListener('wheel', (e) => {
  e.preventDefault();
  introZoomActive = false;
  targetDist = THREE.MathUtils.clamp(targetDist + e.deltaY * 0.022, ZOOM_MIN, ZOOM_MAX);
}, { passive: false });

document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
  introZoomActive = false;
  targetDist = THREE.MathUtils.clamp(targetDist - 14, ZOOM_MIN, ZOOM_MAX);
});
document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
  introZoomActive = false;
  targetDist = THREE.MathUtils.clamp(targetDist + 16, ZOOM_MIN, ZOOM_MAX);
});

H.renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

H.onStep((time, dt) => {
  life.update(dt, H.target);

  // Opening cinematic zoom-in: hold panoramic wide during the 3s vintage frame, then glide in onto Station 1!
  if (introZoomActive && time >= 2.75) {
    targetDist = 52;
    if (Math.abs(H.view.dist - targetDist) < 0.4) introZoomActive = false;
  }

  // Smooth camera zoom interpolation (slower graceful glide during intro, snappy on manual wheel/click)
  if (Math.abs(H.view.dist - targetDist) > 0.05) {
    const rate = introZoomActive ? 2.2 : 8;
    H.view.dist += (targetDist - H.view.dist) * Math.min(1, dt * rate);
  }

  // Gently pulse the 3D road Prev/Next arrows along their pointing direction
  for (const arr of [prevRoadArrow, nextRoadArrow]) {
    if (!arr.group.visible) continue;
    const shift = Math.sin(time * 3.6) * 0.35;
    arr.group.position.set(
      arr.basePos.x + Math.sin(arr.yaw) * shift,
      arr.basePos.y + Math.abs(Math.sin(time * 3.6)) * 0.08,
      arr.basePos.z + Math.cos(arr.yaw) * shift
    );
  }

  const hp = window.__papercraft?.heroPos;
  if (!hp) return;

  // Station-Triggered Pop-Up Reveal: a city unfolds ONLY when the traveler arrives at that station (no premature pop-up while passing by!)
  if (introFinished) {
    for (const st of STATIONS) {
      if (revealedStations.has(st.id)) continue;
      const triggerR = st.id === 'melbourne' ? 13.5 : 8.5;
      const d = Math.hypot(hp.x - st.walkTarget[0], hp.z - st.walkTarget[1]);
      if (d < triggerR) {
        revealStation(st.id);
      }
    }
  }

  // Auto-walk steering along route waypoints
  if (navQueue.length > 0) {
    const [tx, tz] = navQueue[0];
    const dx = tx - hp.x;
    const dz = tz - hp.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1.65) {
      navQueue.shift();
      if (navQueue.length === 0) {
        window.__papercraft.steer(null);
        if (pendingOpenStationId) {
          const idToOpen = pendingOpenStationId;
          pendingOpenStationId = null;
          openStoryModal(idToOpen);
        }
      }
    } else {
      window.__papercraft.steer(dx, dz);
    }
  }

  // Gentle fork reminder if user walks manually right up against the grey JHU boundary
  if (hp.x > 20.5 && hp.x < 25.5 && hp.z < -7.2 && hp.z > -11.5 && time - lastForkToastTime > 6) {
    lastForkToastTime = time;
    showToast('这里是毕业分叉口：灰色支线无法通行，但可以点击前方带发光圈的 JHU 信箱拆信 ✉');
  }

  // Auto-swap traveler hat/cloak based on region
  syncStageByPosition(hp.x, hp.z);

  // Animate mailboxes (wag flag + rotate glowing halo on EVERY mailbox + bounce downward arrow to invite clicking!)
  for (const mb of mailboxes) {
    const d = Math.hypot(hp.x - mb.station.mailboxPos[0], hp.z - mb.station.mailboxPos[1]);
    const isCurrent = activeStationId === mb.station.id;
    const excited = d < 9 || isCurrent || hoveredMailboxId === mb.station.id;
    const targetRot = excited ? Math.sin(time * 6.2) * 0.22 : -0.72;
    mb.flagPivot.rotation.x += (targetRot - mb.flagPivot.rotation.x) * Math.min(1, dt * 8);

    if (mb.glowGroup) {
      mb.glowGroup.rotation.y = time * 1.35;
      mb.glowGroup.position.y = 0.22 + Math.sin(time * 2.4) * 0.14;
    }

    if (mb.arrowGroup) {
      const targetScale = excited ? 1.05 : 0.62;
      mb.arrowGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 7));
      const bounce = excited ? Math.abs(Math.sin(time * 4.4)) * 0.65 : Math.abs(Math.sin(time * 2.4)) * 0.22;
      mb.arrowGroup.position.y = 3.75 + bounce;
      mb.arrowGroup.rotation.y = time * (excited ? 1.4 : 0.6);
    }
  }

  // Gently bob & rotate glowing halos on the 3 clickable Water-Pump 3D project symbols
  for (let i = 0; i < projectSymbols.length; i++) {
    const ps = projectSymbols[i];
    ps.glowGroup.rotation.y = time * 1.15 + i;
    ps.obj.position.y = 0.28 + Math.sin(time * 2.6 + i * 1.4) * 0.09;
  }

  // Update live traveler dot on top-left mini-map
  updateMiniMapTravelerDot(hp.x, hp.z);
});

// ---- 8. Free Drag Panning + 3D Mailbox, Road Arrow & Landmark Hover/Click Raycasting ------------------------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tooltipEl = document.getElementById('mailbox-tooltip');

let dragState = null;

H.renderer.domElement.addEventListener('pointerdown', (e) => {
  dragState = {
    x: e.clientX,
    y: e.clientY,
    lastX: e.clientX,
    lastY: e.clientY,
    moved: 0,
    button: e.button, // 0 = left drag pan map, 2 = right drag orbit yaw/pitch
  };
  H.renderer.domElement.style.cursor = 'grabbing';
});

H.renderer.domElement.addEventListener('pointermove', (e) => {
  if (dragState) {
    const dx = e.clientX - dragState.lastX;
    const dy = e.clientY - dragState.lastY;
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
    dragState.moved += Math.hypot(dx, dy);

    if (dragState.moved > 3) {
      if (dragState.button === 2 || e.shiftKey) {
        // Right-click drag (or Shift+drag): gentle yaw/pitch orbit
        camYaw = THREE.MathUtils.clamp(camYaw - dx * 0.075, -24, 24);
        camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.055, 36, 62);
      } else {
        // Left-click drag: calm, low-sensitivity map panning
        followHero = false;
        const panScale = H.view.dist * 0.00072;
        const yr = THREE.MathUtils.degToRad(camYaw);
        const rx = Math.cos(yr), rz = -Math.sin(yr);
        const fx = -Math.sin(yr), fz = -Math.cos(yr);
        camGoal.x = THREE.MathUtils.clamp(camGoal.x - dx * panScale * rx + dy * panScale * fx, -46, 50);
        camGoal.z = THREE.MathUtils.clamp(camGoal.z - dx * panScale * rz + dy * panScale * fz, -32, 36);
      }
      tooltipEl?.classList.remove('visible');
      return;
    }
  }

  const rect = H.renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, H.camera);

  // 1) Check Mailboxes first
  const mbHits = raycaster.intersectObjects(mailboxHitMeshes, false);
  if (mbHits.length > 0) {
    const sid = mbHits[0].object.userData.stationId;
    hoveredMailboxId = sid;
    H.renderer.domElement.style.cursor = 'pointer';
    const st = STATIONS.find((s) => s.id === sid);
    if (tooltipEl && st) {
      tooltipEl.textContent = `✉ 点击拆开「${st.shortName}」信箱`;
      tooltipEl.style.left = `${e.clientX + 14}px`;
      tooltipEl.style.top = `${e.clientY - 12}px`;
      tooltipEl.classList.add('visible');
    }
    return;
  }
  hoveredMailboxId = null;

  // 1b) Check 3D Water-Pump Project Symbols
  const projHits = raycaster.intersectObjects(projectHitMeshes, false);
  if (projHits.length > 0) {
    H.renderer.domElement.style.cursor = 'pointer';
    const title = projHits[0].object.userData.projectTitle;
    if (tooltipEl && title) {
      tooltipEl.textContent = `✦ 点击查看项目：「${title}」`;
      tooltipEl.style.left = `${e.clientX + 14}px`;
      tooltipEl.style.top = `${e.clientY - 12}px`;
      tooltipEl.classList.add('visible');
    }
    return;
  }

  // 2) Check 3D Road Prev/Next Arrows
  const visibleArrows = roadArrowHitMeshes.filter((m) => m.parent?.visible);
  const arrowHits = raycaster.intersectObjects(visibleArrows, false);
  if (arrowHits.length > 0) {
    H.renderer.domElement.style.cursor = 'pointer';
    const label = arrowHits[0].object.userData.targetLabel;
    if (tooltipEl && label) {
      tooltipEl.textContent = label;
      tooltipEl.style.left = `${e.clientX + 14}px`;
      tooltipEl.style.top = `${e.clientY - 12}px`;
      tooltipEl.classList.add('visible');
    }
    return;
  }

  // 3) Check every 3D Landmark for hover name tooltip!
  const lmHits = raycaster.intersectObjects(landmarkHitMeshes, false);
  if (lmHits.length > 0) {
    const name = lmHits[0].object.userData.landmarkName;
    H.renderer.domElement.style.cursor = 'grab';
    if (tooltipEl && name) {
      tooltipEl.textContent = `✦ ${name}`;
      tooltipEl.style.left = `${e.clientX + 14}px`;
      tooltipEl.style.top = `${e.clientY - 12}px`;
      tooltipEl.classList.add('visible');
    }
    return;
  }

  H.renderer.domElement.style.cursor = 'grab';
  tooltipEl?.classList.remove('visible');
});

addEventListener('pointerup', (e) => {
  if (!dragState) return;
  const moved = dragState.moved;
  dragState = null;
  H.renderer.domElement.style.cursor = 'grab';
  if (moved > 7) return; // was a map pan or orbit drag

  const rect = H.renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, H.camera);

  const mbHits = raycaster.intersectObjects(mailboxHitMeshes, false);
  if (mbHits.length > 0) {
    const sid = mbHits[0].object.userData.stationId;
    openStoryModal(sid);
    navigateToStation(sid, false);
    return;
  }

  const projHits = raycaster.intersectObjects(projectHitMeshes, false);
  if (projHits.length > 0) {
    const pid = projHits[0].object.userData.projectId;
    openProjectPostcard(pid);
    return;
  }

  const visibleArrows = roadArrowHitMeshes.filter((m) => m.parent?.visible);
  const arrowHits = raycaster.intersectObjects(visibleArrows, false);
  if (arrowHits.length > 0) {
    const targetId = arrowHits[0].object.userData.targetStationId;
    if (targetId) navigateToStation(targetId, false);
  }
});

// ---- 9. Top-Left Mini-Map & Paper UI Letter Modal -----------------------------------------------------------------
function renderMiniMap() {
  const nodesContainer = document.getElementById('minimap-nodes');
  if (!nodesContainer) return;
  nodesContainer.innerHTML = '';

  STATIONS.forEach((st) => {
    const btn = document.createElement('button');
    btn.className = `mm-node ${st.isGreyBranch ? 'grey-branch' : ''}`;
    btn.dataset.stationId = st.id;
    btn.style.left = `${st.miniMap.x}%`;
    btn.style.top = `${st.miniMap.y}%`;
    btn.title = `${st.shortName} — ${st.period}`;
    btn.innerHTML = `<span class="mm-dot" style="--dot-color:${st.mailboxColor}"></span><span class="mm-label">${st.shortName.replace(' · ', '·')}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateToStation(st.id, false); // walk there & let bouncing arrow invite clicking the mailbox!
    });
    nodesContainer.appendChild(btn);
  });
  updateMiniMapUI();
}

function updateMiniMapUI() {
  document.querySelectorAll('.mm-node').forEach((el) => {
    el.classList.toggle('active', el.dataset.stationId === activeStationId);
  });
  const st = STATIONS.find((s) => s.id === activeStationId);
  const stageBadge = document.getElementById('current-stage-label');
  if (stageBadge && st) {
    stageBadge.textContent = `${st.shortName} · ${st.period}`;
  }
  const chEyebrow = document.getElementById('chapter-eyebrow');
  const chCity = document.getElementById('chapter-city');
  if (chEyebrow && chCity && st) {
    chEyebrow.textContent = `CHAPTER 0${st.order} · ${st.badge}`;
    chCity.textContent = `${st.shortName} — ${st.enName.split('·')[0].trim()}`;
  }
  placeRoadArrowsForStation(activeStationId);
}

function updateMiniMapTravelerDot(wx, wz) {
  const dot = document.getElementById('mm-traveler');
  if (!dot) return;
  // Map compact serpentine world coordinates [-36..44] x [-24..28] -> mini-map percentage
  const px = THREE.MathUtils.clamp(((wx + 38) / 84) * 78 + 10, 6, 94);
  const py = THREE.MathUtils.clamp(((wz + 25) / 54) * 72 + 12, 10, 90);
  dot.style.left = `${px}%`;
  dot.style.top = `${py}%`;
}

function openStoryModal(stationId) {
  const st = STATIONS.find((s) => s.id === stationId);
  if (!st) return;
  if (pendingOpenStationId === stationId) pendingOpenStationId = null;
  activeStationId = st.id;
  updateMiniMapUI();

  const modal = document.getElementById('letter-modal');
  const card = document.getElementById('letter-card');
  if (!modal || !card) return;

  card.classList.toggle('is-grey-branch', !!st.isGreyBranch);
  document.getElementById('letter-postmark').textContent = st.postmark;
  document.getElementById('letter-badge').textContent = st.badge;
  document.getElementById('letter-title').textContent = st.shortName;
  document.getElementById('letter-period').textContent = `${st.enName} · ${st.period}`;
  document.getElementById('letter-subtitle').textContent = st.subtitle;
  document.getElementById('letter-summary').textContent = st.summary;

  const lmEl = document.getElementById('letter-landmarks');
  lmEl.innerHTML = st.landmarks.map((l) => `<span class="lm-chip">✦ ${l}</span>`).join('');

  const bodyEl = document.getElementById('letter-sections');
  bodyEl.innerHTML = st.sections
    .map(
      (sec) => `
      <div class="letter-section">
        <h4>${sec.heading}</h4>
        <ul>${sec.items.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>`
    )
    .join('');

  const tagsEl = document.getElementById('letter-tags');
  tagsEl.innerHTML = st.tags.map((t) => `<span class="paper-tag"># ${t}</span>`).join('');

  const actionsEl = document.getElementById('letter-actions');
  if (actionsEl) actionsEl.innerHTML = '';

  modal.classList.add('open');
}

function openProjectPostcard(projectId) {
  const proj = MAP_PROJECTS.find((p) => p.id === projectId);
  if (!proj) return;
  const modal = document.getElementById('letter-modal');
  const card = document.getElementById('letter-card');
  if (!modal || !card) return;

  card.classList.remove('is-grey-branch');
  document.getElementById('letter-postmark').textContent = proj.postmark;
  document.getElementById('letter-badge').textContent = proj.categoryLabel;
  document.getElementById('letter-title').textContent = proj.title;
  document.getElementById('letter-period').textContent = `${proj.role} · ${proj.period}`;
  document.getElementById('letter-subtitle').textContent = '水泵行业 0→1 独立交付项目摘要';
  document.getElementById('letter-landmarks').innerHTML = proj.metrics
    .map((m) => `<span class="lm-chip"><strong>${m.value}</strong> · ${m.label}</span>`)
    .join('');
  document.getElementById('letter-summary').textContent = proj.shortSummary;
  document.getElementById('letter-sections').innerHTML = '';
  document.getElementById('letter-tags').innerHTML = proj.tech
    .map((t) => `<span class="paper-tag"># ${t}</span>`)
    .join('');

  const actionsEl = document.getElementById('letter-actions');
  if (actionsEl) {
    actionsEl.innerHTML = `
      <a class="paper-btn primary" href="./projects.html#${proj.id}" style="text-decoration:none;">查看完整项目详情 →</a>
      <button class="paper-btn" id="btn-back-to-map">← 返回地图</button>
    `;
    document.getElementById('btn-back-to-map')?.addEventListener('click', closeStoryModal);
  }
  modal.classList.add('open');
}

function closeStoryModal() {
  document.getElementById('letter-modal')?.classList.remove('open');
}

document.getElementById('letter-close')?.addEventListener('click', closeStoryModal);
document.getElementById('letter-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'letter-modal') closeStoryModal();
});
document.getElementById('btn-open-current')?.addEventListener('click', () => openStoryModal(activeStationId));
document.getElementById('btn-prev')?.addEventListener('click', () => {
  const idx = STATIONS.findIndex((s) => s.id === activeStationId);
  const prev = STATIONS[(idx - 1 + STATIONS.length) % STATIONS.length];
  navigateToStation(prev.id, false);
});
document.getElementById('btn-next')?.addEventListener('click', () => {
  const idx = STATIONS.findIndex((s) => s.id === activeStationId);
  const next = STATIONS[(idx + 1) % STATIONS.length];
  navigateToStation(next.id, false);
});

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeStoryModal();
});

renderMiniMap();

// ---- 10. Start & Station-by-Station Pop-Up Reveal (Hangzhou unfolds AFTER the intro fades & map sharpens!) --------
const revealedStations = new Set();
let introFinished = false;

function revealStation(stationId) {
  if (revealedStations.has(stationId)) return;
  revealedStations.add(stationId);
  const st = STATIONS.find((s) => s.id === stationId);
  const cx = st ? st.walkTarget[0] : 0;
  const cz = st ? st.walkTarget[1] : 0;
  const list = [...(stationHinges[stationId] || [])].sort(
    (a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)
  );
  list.forEach((h, idx) => {
    H.fold(h, true, 0.05 + idx * 0.055);
  });
  if (stationId === 'melbourne') {
    setTimeout(() => melbourneCtrl?.activateTram(), 420);
  }
}

H.cue(0.1, () => {
  // Traveler stands ready on the flat printed map during the blurred intro
  H.fold(heroHandle, true, 0.02);
});
H.cue(3.15, () => {
  // Right as the intro tag begins fading out & map becomes crisp, reveal HUD and unfold Hangzhou Gongshu!
  document.body.classList.add('hud-visible');
  introFinished = true;
  revealStation('hangzhou');
});
H.start();
// Trigger the intro hold & smooth blur reveal ONLY after the 3D scene is fully initialized!
requestAnimationFrame(() => document.body.classList.add('scene-ready'));
