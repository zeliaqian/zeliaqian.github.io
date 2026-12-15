// Zelia's Space — Bespoke 3D Papercraft Landmarks, Regional Trees, and Interactive Mailboxes
// Modeled directly from Zelia's 33 regional reference photos across Hangzhou, Fuyang, Nanjing, JHU & Melbourne.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, prismFold } from 'papercraft/lib/paperkit-3d.js';

function matte(color, paper, opts = {}) {
  return new THREE.MeshLambertMaterial({
    color,
    map: paper?.map || null,
    flatShading: true,
    ...opts,
  });
}

function shadowize(obj) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return obj;
}

// Helper: paint crisp signage text onto a folded paper plaque texture
function signMaterial(bgColor, textColor, lines, { width = 512, height = 192, border = null, paper = null } = {}) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d');
  g.fillStyle = bgColor;
  g.fillRect(0, 0, width, height);
  if (border) {
    g.strokeStyle = border;
    g.lineWidth = 10;
    g.strokeRect(10, 10, width - 20, height - 20);
  }
  g.fillStyle = textColor;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const count = lines.length;
  lines.forEach((line, i) => {
    const size = line.size || Math.round(height / (count * 1.65));
    g.font = `${line.weight || 'bold'} ${size}px ${line.font || '"Noto Serif SC", Georgia, serif'}`;
    const y = height * ((i + 0.5) / count);
    g.fillText(line.text, width / 2, y);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex, bumpMap: paper?.bumpMap || null, bumpScale: 0.02 });
}

// Track placed tree positions, buildings & hoverable landmark meshes!
const placedTrees = [];
const placedBuildings = [];
export const landmarkHitMeshes = [];

function tagLandmark(node, label) {
  if (!label) return node;
  node.traverse((o) => {
    if (o.isMesh) {
      o.userData.landmarkName = label;
      landmarkHitMeshes.push(o);
    }
  });
  return node;
}

function registerBuilding(x, z, r) {
  placedBuildings.push([x, z, r]);
}
function reserveTreeSpot(x, z, minDist = 6.2) {
  for (const [px, pz, pr] of placedTrees) {
    if (Math.hypot(x - px, z - pz) < Math.max(minDist, pr)) return false;
  }
  for (const [bx, bz, br] of placedBuildings) {
    if (Math.hypot(x - bx, z - bz) < br + 2.6) return false;
  }
  placedTrees.push([x, z, minDist]);
  return true;
}

// ---- REGIONAL TREES (Slotted Cross Cardstock Style) ---------------------------------------------------------------

export function placeWillowTree(H, x, z, scale = 1, rnd) {
  if (!reserveTreeSpot(x, z, 6.2)) return null;
  const h = (6.4 + rnd() * 1.6) * scale;
  const w = h * 0.85;
  const pts = P2.fromDrawing((g) => {
    P2.draw2.rect(g, -0.18, 0, 0.36, 0.45);
    P2.draw2.ell(g, 0, 0.64, 0.48, 0.36);
    P2.draw2.rect(g, -0.44, 0.25, 0.88, 0.40, 0.15);
  }, { w, h });
  const paint = (P) => {
    const { g, box } = P;
    P.gradient('#9ab86c', '#6e8f4e', 0.4);
    // Cascading willow fronds
    P.draw(() => {
      g.strokeStyle = P2.rgba('#c6da8d', 0.72);
      g.lineWidth = box.w * 0.032;
      for (let i = 0; i < 9; i++) {
        const fx = box.x0 + box.w * (0.12 + i * 0.095);
        g.beginPath();
        g.moveTo(fx, box.y0 + box.h * 0.86);
        g.quadraticCurveTo(fx + (i - 4) * 3, box.y0 + box.h * 0.55, fx + (i - 4) * 1.5, box.y0 + box.h * 0.24);
        g.stroke();
      }
      g.fillStyle = '#73533a';
      g.fillRect(box.x0 + box.w * 0.43, box.y0, box.w * 0.14, box.h * 0.36);
    });
    P.innerShade('#3b4f2a', { alpha: 0.35, blurPx: 7 });
  };
  return H.popup(pts, paint, { x, z, cross: true, solid: 0.55 });
}

export function placePlaneTree(H, x, z, scale = 1, rnd, autumn = false) {
  if (!reserveTreeSpot(x, z, 6.4)) return null;
  const h = (7.2 + rnd() * 1.8) * scale;
  const w = h * 0.82;
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h, lobes: 9, depth: 0.16 }), rnd);
  const cTop = autumn ? '#d8a454' : '#79995a';
  const cBot = autumn ? '#b57b3b' : '#557542';
  const paint = (P) => {
    const { g, box } = P;
    P.gradient(cTop, cBot, 0.45);
    P.draw(() => {
      // Iconic whitewashed lower plane-tree trunk
      g.fillStyle = '#6f5c4a';
      g.fillRect(box.x0 + box.w * 0.43, box.y0, box.w * 0.14, box.h * 0.38);
      g.fillStyle = '#e7e1d4';
      g.fillRect(box.x0 + box.w * 0.43, box.y0, box.w * 0.14, box.h * 0.19);
      // Bold plane-tree leaf patches
      const leafC = autumn ? ['#e5be6c', '#c8843f', '#9fa65b'] : ['#9ab86e', '#65854b', '#b8c87a'];
      for (let i = 0; i < 14; i++) {
        g.fillStyle = leafC[i % leafC.length];
        const lx = box.x0 + box.w * (0.18 + ((i * 37) % 64) / 100);
        const ly = box.y0 + box.h * (0.38 + ((i * 23) % 52) / 100);
        g.beginPath();
        g.arc(lx, ly, box.w * 0.085, 0, Math.PI * 2);
        g.fill();
      }
    });
    P.innerShade('#3d3222', { alpha: 0.35, blurPx: 8 });
  };
  return H.popup(pts, paint, { x, z, cross: true, solid: 0.6 });
}

export function placeMetasequoiaTree(H, x, z, scale = 1, rnd) {
  if (!reserveTreeSpot(x, z, 4.6)) return null;
  // Tall slender burnt-orange / copper autumn Metasequoia (富阳中学水杉大道)
  const h = (8.2 + rnd() * 2.0) * scale;
  const w = h * 0.42;
  const pts = [
    [-w * 0.12, 0], [w * 0.12, 0],
    [w * 0.48, h * 0.24], [w * 0.38, h * 0.48],
    [w * 0.28, h * 0.72], [0, h],
    [-w * 0.28, h * 0.72], [-w * 0.38, h * 0.48],
    [-w * 0.48, h * 0.24],
  ];
  const paint = (P) => {
    const { g, box } = P;
    P.gradient('#d47b43', '#a64d2b', 0.4);
    P.draw(() => {
      g.fillStyle = '#6f4b35';
      g.fillRect(box.x0 + box.w * 0.42, box.y0, box.w * 0.16, box.h * 0.26);
      g.strokeStyle = P2.rgba('#ebb068', 0.65);
      g.lineWidth = box.w * 0.04;
      for (let i = 0; i < 6; i++) {
        const y = box.y0 + box.h * (0.28 + i * 0.11);
        const span = box.w * (0.36 - i * 0.045);
        g.beginPath();
        g.moveTo(box.x0 + box.w * 0.5 - span, y);
        g.lineTo(box.x0 + box.w * 0.5, y + box.h * 0.05);
        g.lineTo(box.x0 + box.w * 0.5 + span, y);
        g.stroke();
      }
    });
    P.innerShade('#4a2415', { alpha: 0.38, blurPx: 7 });
  };
  return H.popup(pts, paint, { x, z, cross: true, solid: 0.5 });
}

export function placeJacarandaTree(H, x, z, scale = 1, rnd) {
  if (!reserveTreeSpot(x, z, 6.4)) return null;
  // Billowy lavender / violet-purple Melbourne Jacaranda (蓝花楹)
  const h = (7.4 + rnd() * 1.7) * scale;
  const w = h * 0.92;
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h, lobes: 10, depth: 0.18 }), rnd);
  const paint = (P) => {
    const { g, box } = P;
    P.gradient('#a48ed4', '#7a63b0', 0.45);
    P.draw(() => {
      g.fillStyle = '#6b5a52';
      g.fillRect(box.x0 + box.w * 0.44, box.y0, box.w * 0.12, box.h * 0.35);
      const blossoms = ['#c5b3eb', '#957cc9', '#d9ccf4', '#86a27b'];
      for (let i = 0; i < 18; i++) {
        g.fillStyle = blossoms[i % blossoms.length];
        const bx = box.x0 + box.w * (0.14 + ((i * 29) % 72) / 100);
        const by = box.y0 + box.h * (0.36 + ((i * 19) % 54) / 100);
        g.beginPath();
        g.arc(bx, by, box.w * (i % 4 === 3 ? 0.055 : 0.085), 0, Math.PI * 2);
        g.fill();
      }
    });
    P.innerShade('#433368', { alpha: 0.35, blurPx: 8 });
  };
  return H.popup(pts, paint, { x, z, cross: true, solid: 0.6 });
}

export function placeGreyTree(H, x, z, scale = 1, rnd) {
  if (!reserveTreeSpot(x, z, 6.0)) return null;
  const h = (6.2 + rnd() * 1.4) * scale;
  const w = h * 0.72;
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h, lobes: 7, depth: 0.16 }), rnd);
  const paint = (P) => {
    const { g, box } = P;
    P.gradient('#b6bbc0', '#8c9299', 0.45);
    P.draw(() => {
      g.fillStyle = '#757a80';
      g.fillRect(box.x0 + box.w * 0.44, box.y0, box.w * 0.12, box.h * 0.34);
    });
    P.innerShade('#52575e', { alpha: 0.35, blurPx: 6 });
  };
  return H.popup(pts, paint, { x, z, cross: true, solid: 0.55 });
}

// ---- STATION 01: HANGZHOU GONGSHU & WEST LAKE ---------------------------------------------------------------------

export function placeHangzhouLandmarks(H, rnd) {
  const { paper } = H;
  const addNode = (node, x, z, h, solid = 2.6, label = null) => {
    if (solid > 1.2) registerBuilding(x, z, solid + 1.2);
    tagLandmark(node, label);
    return H.popup(null, null, { node: shadowize(node), x, z, height: h, solid });
  };

  // 1) Hangzhou Global Center (杭州环球中心 — pinched-waist origami skyscraper + 3-tier crown + spire)
  const gc = new THREE.Group();
  const podium = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.5, 5.2), matte('#d9d2c4', paper));
  podium.position.y = 0.75;
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 2.25, 4.8, 4), matte('#566d84', paper));
  lower.position.y = 3.9;
  lower.rotation.y = Math.PI / 4;
  const waistBand = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.38, 2.3), matte('#e5c991', paper));
  waistBand.position.y = 6.3;
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 1.45, 4.6, 4), matte('#647c94', paper));
  upper.position.y = 8.6;
  upper.rotation.y = Math.PI / 4;
  const crown1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.75, 2.5), matte('#d9cbb3', paper));
  crown1.position.y = 11.25;
  const crown2 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 1.75), matte('#e6d9c2', paper));
  crown2.position.y = 11.95;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 2.4, 4), matte('#c9b89c', paper));
  spire.position.y = 13.45;
  gc.add(podium, lower, waistBand, upper, crown1, crown2, spire);
  addNode(gc, -32, 11.5, 14.5, 3.2, '西湖文化广场 · 杭州环球中心');

  // 2) West Lake Leifeng Pagoda (雷峰塔 — 5-tier octagonal pagoda)
  const pagoda = new THREE.Group();
  const baseHill = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 1.2, 8), matte('#7c9768', paper));
  baseHill.position.y = 0.6;
  pagoda.add(baseHill);
  for (let i = 0; i < 5; i++) {
    const r = 1.65 - i * 0.22;
    const y = 1.45 + i * 1.25;
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r * 0.9, 0.85, 8), matte('#e6d7bd', paper));
    wall.position.y = y;
    const eave = new THREE.Mesh(new THREE.ConeGeometry(r * 1.32, 0.48, 8), matte('#6b5346', paper));
    eave.position.y = y + 0.58;
    pagoda.add(wall, eave);
  }
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.4, 6), matte('#cfa355', paper));
  finial.position.y = 8.3;
  pagoda.add(finial);
  addNode(pagoda, -38, 24, 9.2, 2.8, '西湖 · 雷峰塔');

  // 3) Three Pools Mirroring the Moon (三潭印月 — enlarged 1.8x iconic gourd stone pagodas with round apertures!)
  const poolPositions = [[-31, 32], [-23.5, 34.5], [-26.5, 29.2]];
  for (const [px, pz] of poolPositions) {
    const st = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.55, 8), matte('#beb39e', paper));
    plinth.position.y = 0.28;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.45, 8), matte('#cfc5b0', paper));
    collar.position.y = 0.76;
    const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.84, 1), matte('#dad1be', paper));
    bulb.position.y = 1.52;
    // Iconic circular holes around the spherical stone body
    for (let h = 0; h < 5; h++) {
      const a = (h / 5) * Math.PI * 2;
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 8), matte('#4a4339', paper));
      hole.rotation.z = Math.PI / 2;
      hole.rotation.y = -a;
      hole.position.set(Math.cos(a) * 0.78, 1.52, Math.sin(a) * 0.78);
      st.add(hole);
    }
    const eave = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.44, 6), matte('#aba08c', paper));
    eave.position.y = 2.42;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.48, 6), matte('#cfc5b0', paper));
    neck.position.y = 2.75;
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.88, 6), matte('#d8ceb8', paper));
    top.position.y = 3.35;
    st.add(plinth, collar, bulb, eave, neck, top);
    addNode(st, px, pz, 3.8, 1.1, '西湖 · 三潭印月');
  }

  // 4) West Lake Broken Bridge (断桥 — classic single-arch stone bridge + hexagonal Imperial Stele Pavilion 断桥残雪御碑亭)
  const duanqiao = new THREE.Group();
  const archSpan = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 2.2, 12, 1, false, 0, Math.PI), matte('#dcd3c2', paper));
  archSpan.rotation.z = Math.PI / 2;
  archSpan.rotation.y = Math.PI / 2;
  archSpan.scale.set(1, 0.42, 1);
  archSpan.position.y = 0.0;
  const archHole = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 2.28, 10, 1, false, 0, Math.PI), matte('#3d7d85', paper));
  archHole.rotation.z = Math.PI / 2;
  archHole.rotation.y = Math.PI / 2;
  archHole.scale.set(1, 0.44, 1);
  archHole.position.y = -0.05;
  for (const rz of [-1.02, 1.02]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.42, 0.16), matte('#eae3d4', paper));
    rail.position.set(0, 1.38, rz);
    duanqiao.add(rail);
  }
  const pav = new THREE.Group();
  pav.position.set(4.1, 0, -1.2);
  const pavBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.35, 6), matte('#d8cfc0', paper));
  pavBase.position.y = 0.18;
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 6), matte('#9e4538', paper));
    col.position.set(Math.cos(a) * 0.85, 1.05, Math.sin(a) * 0.85);
    pav.add(col);
  }
  const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.95, 6), matte('#4c555f', paper));
  pavRoof.position.y = 2.25;
  const pavTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), matte('#cfa355', paper));
  pavTip.position.y = 2.88;
  pav.add(pavBase, pavRoof, pavTip);
  duanqiao.add(archSpan, archHole, pav);
  duanqiao.rotation.y = -0.25;
  addNode(duanqiao, -18.5, 28.5, 3.2, 2.2, '西湖 · 断桥残雪');

  // 5) Charming Jiangnan white-wall dark-tile cottages & West Lake wooden pleasure boat (画舫)
  const makeJiangnanHouse = (w, d, h) => {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matte('#f3ece0', paper));
    wall.position.y = h / 2;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), matte('#464e57', paper));
    roof.position.y = h + h * 0.25;
    roof.rotation.y = Math.PI / 4;
    const door = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28, h * 0.45, d + 0.08), matte('#7a4d34', paper));
    door.position.y = h * 0.22;
    g.add(wall, roof, door);
    return g;
  };
  addNode(makeJiangnanHouse(2.8, 2.2, 1.9), -20, 15.5, 2.8, 1.4, '运河江南民居');
  addNode(makeJiangnanHouse(2.4, 2.0, 1.7), -34, 17.5, 2.5, 1.3, '运河江南民居');

  // West Lake traditional wooden boat gliding near Three Pools
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.32, 0.85), matte('#8a5a3a', paper));
  hull.position.y = 0.16;
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 1.15, 6, 1, false, 0, Math.PI), matte('#d9ccb2', paper));
  canopy.rotation.z = Math.PI / 2;
  canopy.position.y = 0.34;
  boat.add(hull, canopy);
  boat.rotation.y = 0.42;
  addNode(boat, -22, 31.2, 0.9, 0.6, '西湖游船');

  // Lush West Lake weeping willows (柳树) + Plane trees (梧桐树) around Global Center
  const willows = [[-36, 29], [-12, 29.5], [-40, 17], [-32, 39]];
  for (const [tx, tz] of willows) placeWillowTree(H, tx, tz, 0.88 + rnd() * 0.18, rnd);
  const planes = [[-39, 10], [-24, 11], [-37, 3], [-14, 15], [-7, 13]];
  for (const [tx, tz] of planes) placePlaneTree(H, tx, tz, 0.92 + rnd() * 0.2, rnd, rnd() < 0.25);
}

// ---- STATION 02: FUYANG HIGH SCHOOL & FUCHUN RIVER ----------------------------------------------------------------

export function placeFuyangLandmarks(H, rnd) {
  const { paper } = H;
  const addNode = (node, x, z, h, solid = 2.6, label = null) => {
    if (solid > 1.2) registerBuilding(x, z, solid + 1.2);
    tagLandmark(node, label);
    return H.popup(null, null, { node: shadowize(node), x, z, height: h, solid });
  };

  // 1) Fuyang High School Main Gate (浙江省富阳中学大门 — directly from Zelia's real photo!)
  const gate = new THREE.Group();
  const stoneLight = matte('#dfe2e5', paper);
  const stoneTrim = matte('#c7ccd0', paper);
  const ironDark = matte('#32373d', paper);
  // Central taller stone portal (pillars + wide inscribed header beam)
  const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.6, 1.4), stoneLight);
  pLeft.position.set(-2.0, 1.8, 0);
  const pRight = pLeft.clone();
  pRight.position.x = 2.0;
  const topBeam = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.25, 1.55),
    [
      stoneLight, stoneLight, stoneTrim, stoneTrim,
      signMaterial('#dfe2e5', '#232830', [{ text: '浙江省富阳中学', size: 68, weight: 'bold' }], { width: 560, height: 130, border: '#b7bdc2', paper }),
      stoneLight,
    ]
  );
  topBeam.position.set(0, 3.85, 0);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.24, 1.75), stoneTrim);
  cornice.position.set(0, 4.55, 0);
  // 4 Crimson lanterns hanging clearly under the front lip of the central portal beam
  for (const lx of [-1.25, -0.42, 0.42, 1.25]) {
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 1), matte('#d13832', paper));
    lantern.position.set(lx, 2.95, 0.72);
    gate.add(lantern);
  }
  // Dark iron gate bars inside central opening
  const centralMidPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.8, 0.28), stoneTrim);
  centralMidPost.position.set(0, 1.4, 0);
  for (let gx = -1.4; gx <= 1.4; gx += 0.4) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.08), ironDark);
    bar.position.set(gx, 1.05, 0);
    gate.add(bar);
  }
  // Left lower side wing (pedestrian iron gate)
  const lOuter = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.6, 1.25), stoneLight);
  lOuter.position.set(-4.6, 1.3, 0);
  const lRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.35), stoneLight);
  lRoof.position.set(-3.45, 2.68, 0);
  const lLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), matte('#d13832', paper));
  lLantern.position.set(-3.45, 2.15, 0.62);
  for (let gx = -4.1; gx <= -2.7; gx += 0.35) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.85, 0.08), ironDark);
    bar.position.set(gx, 0.92, 0);
    gate.add(bar);
  }
  // Right lower side wing (guardhouse with dark glass windows)
  const rWing = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.85, 1.35), stoneLight);
  rWing.position.set(3.65, 1.42, 0);
  const rGlass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.35, 1.44), matte('#5a7585', paper));
  rGlass.position.set(3.65, 1.45, 0);
  gate.add(pLeft, pRight, topBeam, cornice, centralMidPost, lOuter, lRoof, lLantern, rWing, rGlass);
  addNode(gate, 1.5, 12.2, 4.8, 3.0, '浙江省富阳中学大门');

  // 2) White square campus clock tower
  const tower = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.9, 5.4, 1.9), matte('#f2ebe0', paper));
  shaft.position.y = 2.7;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.2, 4), matte('#464d56', paper));
  cap.position.y = 6.0;
  cap.rotation.y = Math.PI / 4;
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 12), matte('#fbf6eb', paper));
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0, 4.3, 0.96);
  tower.add(shaft, cap, dial);
  addNode(tower, 17, 14, 6.8, 1.4, '富阳中学 · 钟楼');

  // 3) Campus side teaching hall (kept clean without disconnected grandstand/balcony!)
  const sideHall = new THREE.Group();
  const shBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 2.2), matte('#f3ece0', paper));
  shBody.position.y = 1.1;
  const shRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.0, 4), matte('#464e57', paper));
  shRoof.position.y = 2.7;
  shRoof.rotation.y = Math.PI / 4;
  shRoof.scale.set(1.05, 1, 0.62);
  sideHall.add(shBody, shRoof);
  addNode(sideHall, 19.8, 9.8, 3.4, 1.8, '富阳中学 · 教学楼');

  // Lush Autumn Metasequoia Avenue (水杉大道) + Fuchun riverside willows
  const metas = [[-4, 13.5], [16.5, 10], [18.5, 18], [15.5, 6], [19.5, 12], [-2, 24.5], [14, 24.5]];
  for (const [tx, tz] of metas) placeMetasequoiaTree(H, tx, tz, 0.88 + rnd() * 0.22, rnd);
  const fw = [[2, 25.5], [12, 26], [-8, 25.5], [18, 23]];
  for (const [tx, tz] of fw) placeWillowTree(H, tx, tz, 0.85 + rnd() * 0.18, rnd);
}

// ---- STATION 03: NANJING (NJUST ZIJIN LIBRARY + METRO + PLANE TREES) ----------------------------------------------

export function placeNanjingLandmarks(H, rnd) {
  const { paper } = H;
  const addNode = (node, x, z, h, solid = 2.6, label = null) => {
    if (solid > 1.2) registerBuilding(x, z, solid + 1.2);
    tagLandmark(node, label);
    return H.popup(null, null, { node: shadowize(node), x, z, height: h, solid });
  };

  // 1) NJUST Zijin College Library (南京理工大学紫金学院图书馆 — FAITHFUL CONCAVE C-shaped colonnade + twin cantilevered wing-caps + U-shaped white side wings + split steps!)
  const lib = new THREE.Group();
  // Curved CONCAVE 4-story white main building block (opening forward toward +z plaza!)
  const segs = 7;
  const innerR = 4.6;
  for (let i = 0; i < segs; i++) {
    const a = -Math.PI * 0.36 + (i / (segs - 1)) * Math.PI * 0.72;
    // Concave arc: center of circle is in front (+z), building sits along back arc (-z)
    const segX = Math.sin(a) * innerR;
    const segZ = 2.4 - Math.cos(a) * innerR;
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.6, 2.2), matte('#f0ebe2', paper));
    block.position.set(segX, 1.8, segZ);
    block.rotation.y = -a;
    const winBand1 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.55, 2.28), matte('#667785', paper));
    winBand1.position.set(segX, 1.25, segZ);
    winBand1.rotation.y = -a;
    const winBand2 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.55, 2.28), matte('#667785', paper));
    winBand2.position.set(segX, 2.35, segZ);
    winBand2.rotation.y = -a;
    lib.add(block, winBand1, winBand2);
  }
  // Signature CONCAVE semicircular silver-grey steel colonnade rising ABOVE the main block!
  const colR = 3.55;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.38 + (i / 6) * Math.PI * 0.76;
    const cx = Math.sin(a) * colR;
    const cz = 2.5 - Math.cos(a) * colR;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 5.2, 6), matte('#b8c0c8', paper));
    pillar.position.set(cx, 2.6, cz);
    lib.add(pillar);
  }
  // Curved horizontal steel tie-beams & sweeping concave visor roof connecting the colonnade
  for (const beamY of [2.4, 3.6, 5.25]) {
    const thick = beamY > 5 ? 0.32 : 0.16;
    const depth = beamY > 5 ? 1.15 : 0.22;
    for (let i = 0; i < 6; i++) {
      const a0 = -Math.PI * 0.38 + (i / 6) * Math.PI * 0.76;
      const a1 = -Math.PI * 0.38 + ((i + 1) / 6) * Math.PI * 0.76;
      const am = (a0 + a1) * 0.5;
      const x0 = Math.sin(a0) * colR, z0 = 2.5 - Math.cos(a0) * colR;
      const x1 = Math.sin(a1) * colR, z1 = 2.5 - Math.cos(a1) * colR;
      const len = Math.hypot(x1 - x0, z1 - z0) + 0.15;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(len, thick, depth), matte('#9ea7b0', paper));
      beam.position.set((x0 + x1) * 0.5, beamY, (z0 + z1) * 0.5);
      beam.rotation.y = -am;
      lib.add(beam);
    }
  }
  // Signature twin flared cantilevered wing-caps at both left & right ends of the curved visor!
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 2.2), matte('#96a0aa', paper));
    cap.position.set(side * 3.85, 5.32, 1.35);
    cap.rotation.y = side * -0.45;
    lib.add(cap);
  }
  // Two lower boxy white 2-story U-shaped flanking side wings (photo 538)
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 4.4), matte('#f3eee6', paper));
  wingL.position.set(-5.2, 1.1, 1.2);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 4.4), matte('#f3eee6', paper));
  wingR.position.set(5.2, 1.1, 1.2);
  // Wide split stone front steps + central green hedge planter
  const stepL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 1.8), matte('#d8d2c6', paper));
  stepL.position.set(-1.9, 0.22, 2.8);
  const stepR = stepL.clone();
  stepR.position.x = 1.9;
  const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 1.6), matte('#5c7e4a', paper));
  hedge.position.set(0, 0.26, 2.8);
  // Crisp 「圖書館」 signage plaque on the upper right-center curved facade
  const libSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.56, 0.14),
    signMaterial('#f4efe6', '#363d47', [{ text: '圖 書 館', size: 78 }], { width: 320, height: 110, paper })
  );
  libSign.position.set(1.5, 3.1, -0.75);
  libSign.rotation.y = -0.22;
  lib.add(wingL, wingR, stepL, stepR, hedge, libSign);
  addNode(lib, -27, -15, 5.6, 4.4, '南京理工大学紫金学院图书馆');

  // 2) Layered Papercraft Nanjing Hills / Mountains (紫金山 & 栖霞山 — fills the gap between Library & Metro!)
  const hillPaint = (c) => (P) => {
    P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.14), 0.45);
    P.innerShade(P2.shade(c, -0.45), { alpha: 0.3, blurPx: 8 });
  };
  // Scenic mountain range bridging behind and between the Library (-27,-15) and Metro (-10,-17)
  H.stack(-18.5, -22, [
    { pts: P2.shape.hill(rnd, { w: 15, h: 7.4, bumps: 3 }), paint: hillPaint('#7a947a'), d: -1.6 },
    { pts: P2.shape.hill(rnd, { w: 12.5, h: 5.5, bumps: 2 }), paint: hillPaint('#8da478'), d: 0 },
    { pts: P2.shape.hill(rnd, { w: 9.5, h: 3.8, bumps: 2 }), paint: hillPaint('#c48452'), d: 1.5 }, // Qixia autumn maple foothill!
  ]);
  H.stack(-35, -22, [
    { pts: P2.shape.hill(rnd, { w: 12, h: 6.2, bumps: 2 }), paint: hillPaint('#819a7e'), d: -1.2 },
    { pts: P2.shape.hill(rnd, { w: 9.5, h: 4.2, bumps: 2 }), paint: hillPaint('#9db082'), d: 0.9 },
  ]);

  // 3) Nanjing Metro Exit + Iconic Red 5-Petal Plum Blossom Pole + 「中医药大学 · 羊山公园站」
  const metro = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.0, 4.2), matte('#f1ede6', paper));
  shell.position.set(0, 1.0, 0);
  const roofSlope = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 4.8), matte('#f7f4ee', paper));
  roofSlope.position.set(0, 2.18, 0.2);
  roofSlope.rotation.x = -0.18;
  const glassSide = new THREE.Mesh(new THREE.BoxGeometry(3.92, 1.4, 3.2), matte('#6a95a6', paper));
  glassSide.position.set(0, 0.95, 0.1);
  const stationBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.92, 0.16),
    signMaterial('#f7f4ee', '#2b323b', [
      { text: '中医药大学 · 羊山公园站', size: 38, weight: 'bold' },
      { text: 'NANJING METRO · EXIT 2', size: 22, weight: 'normal' },
    ], { width: 640, height: 140, border: '#c43a35', paper })
  );
  stationBoard.position.set(0, 2.88, 2.1);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.8, 6), matte('#b8bec4', paper));
  pole.position.set(2.55, 2.4, 1.5);
  const blossom = new THREE.Group();
  blossom.position.set(2.55, 4.85, 1.5);
  const petalMat = matte('#c93430', paper);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const petal = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 10), petalMat);
    petal.rotation.x = Math.PI / 2;
    petal.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0);
    blossom.add(petal);
  }
  const glyphV = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.56, 0.20), matte('#ffffff', paper));
  const glyphRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12, Math.PI * 1.4), matte('#ffffff', paper));
  glyphRing.rotation.z = -Math.PI * 0.2;
  glyphRing.position.z = 0.06;
  blossom.add(glyphV, glyphRing);
  metro.add(shell, roofSlope, glassSide, stationBoard, pole, blossom);
  addNode(metro, -10.5, -16.5, 5.4, 2.6, '南京地铁 · 中医药大学·羊山公园站');

  // 4) Graceful Footbridge spanning across the new Nanjing Campus Little Lake (校园小湖与湖心桥)
  const br = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 1.85, 12, 1, false, 0, Math.PI), matte('#e4d7be', paper));
  deck.rotation.z = Math.PI / 2;
  deck.rotation.y = Math.PI / 2;
  deck.scale.set(1, 0.28, 1);
  deck.position.y = 0.05;
  const underWater = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1.92, 10, 1, false, 0, Math.PI), matte('#3d7f80', paper));
  underWater.rotation.z = Math.PI / 2;
  underWater.rotation.y = Math.PI / 2;
  underWater.scale.set(1, 0.30, 1);
  underWater.position.y = 0.0;
  for (const rz of [-0.84, 0.84]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.36, 0.14), matte('#b8895c', paper));
    rail.position.set(0, 1.18, rz);
    br.add(rail);
    for (const px of [-3.2, -1.6, 0, 1.6, 3.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.14), matte('#8e6440', paper));
      post.position.set(px, 0.92, rz);
      br.add(post);
    }
  }
  br.add(deck, underWater);
  br.rotation.y = 0.22;
  addNode(br, -32.5, -3.5, 1.6, 1.2, '校园小湖与湖心桥');

  // 5) Campus dormitory & vintage double-globe lampposts along Nanjing Plane Tree Avenue
  const dorm = new THREE.Group();
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 2.2), matte('#efe9df', paper));
  dBody.position.y = 1.4;
  const dRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 2.4), matte('#6d757e', paper));
  dRoof.position.y = 2.9;
  const dWin = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.6, 2.28), matte('#778f9c', paper));
  dWin.position.y = 1.45;
  dorm.add(dBody, dRoof, dWin);
  addNode(dorm, -19.5, -13.5, 3.2, 1.8, '紫金学院 · 教学楼');

  const makeLamp = () => {
    const g = new THREE.Group();
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), matte('#3d4248', paper));
    p.position.y = 1.1;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.06), matte('#3d4248', paper));
    bar.position.y = 2.15;
    for (const lx of [-0.32, 0.32]) {
      const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), matte('#fae5a5', paper));
      bulb.position.set(lx, 2.26, 0);
      g.add(bulb);
    }
    g.add(p, bar);
    return g;
  };
  addNode(makeLamp(), -16, -6.5, 2.5, 0.4, '梧桐大道复古路灯');
  addNode(makeLamp(), -6, -6.5, 2.5, 0.4, '梧桐大道复古路灯');

  // Rich Nanjing Plane Tree Avenue (法国梧桐大道) — safely spaced with zero overlap!
  const njPlanes = [
    [-37, -11], [-19, -15.5], [-4, -15.5], [-33, 3.5], [-10, -2],
    [-3, -2], [-25, 6.5], [-36, -18], [-17.5, -26],
  ];
  for (const [tx, tz] of njPlanes) placePlaneTree(H, tx, tz, 0.96 + rnd() * 0.22, rnd, rnd() < 0.45);
}

// ---- STATION 04: HANGZHOU INTERNSHIP (HUAHE HOLDINGS HQ) ----------------------------------------------------------

export function placeInternshipLandmarks(H, rnd) {
  const { paper } = H;
  const addNode = (node, x, z, h, solid = 2.8, label = null) => {
    if (solid > 1.2) registerBuilding(x, z, solid + 1.2);
    tagLandmark(node, label);
    return H.popup(null, null, { node: shadowize(node), x, z, height: h, solid });
  };

  // Huahe Holdings Headquarters (华和控股总部 — white staggered grid slab + upper sky-cutout + terracotta-orange core & roof blocks + glass atrium)
  const hq = new THREE.Group();
  // Main white staggered grid block
  const mainSlab = new THREE.Mesh(new THREE.BoxGeometry(9.2, 6.4, 3.6), matte('#efeae2', paper));
  mainSlab.position.set(-1.1, 3.2, 0);
  // Recessed glass window bands on the white slab
  for (let row = 0; row < 5; row++) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.62, 3.72), matte('#6d8ca3', paper));
    band.position.set(-1.1, 1.2 + row * 1.12, 0);
    hq.add(band);
  }
  // Vertical staggered white fins over the glass bands
  for (let col = 0; col < 7; col++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.1, 3.82), matte('#f6f2ea', paper));
    fin.position.set(-4.8 + col * 1.22, 3.2, 0);
    hq.add(fin);
  }
  // Signature upper rectangular sky-cutout & TERRACOTTA-ORANGE accent block!
  const skyCutout = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 3.9), matte('#c95e3a', paper));
  skyCutout.position.set(0.6, 5.2, 0);
  // Right-end transparent glazed atrium + vertical terracotta core + rooftop orange boxes
  const atrium = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6.4, 3.6), matte('#82a8bd', paper));
  atrium.position.set(4.8, 3.2, 0);
  const orangeCore = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.9, 3.75), matte('#d1643e', paper));
  orangeCore.position.set(3.55, 3.45, 0);
  const roofBox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 2.2), matte('#d1643e', paper));
  roofBox.position.set(4.2, 6.85, 0);
  hq.add(mainSlab, skyCutout, atrium, orangeCore, roofBox);
  addNode(hq, 7, -16.5, 7.6, 3.6, '华和控股集团总部大楼 · 杭州峰瞰智能科技有限公司');

  // Cozy waterside studio cafe & canal foot-dock beside Huahe HQ
  const cafe = new THREE.Group();
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.1, 2.2), matte('#f4ede0', paper));
  cBody.position.y = 1.05;
  const cAwning = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.9), matte('#c95e3a', paper));
  cAwning.position.set(0, 1.35, 1.35);
  cAwning.rotation.x = 0.28;
  const cRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 2.4), matte('#566470', paper));
  cRoof.position.y = 2.22;
  cafe.add(cBody, cAwning, cRoof);
  addNode(cafe, 16.5, -13.2, 2.5, 1.4, '运河咖啡馆');

  // Canal-side greenery
  const itTrees = [[1, -15], [16, -16], [19, -14], [14, -1.5], [4, -1.2], [11, 1.5]];
  for (const [tx, tz] of itTrees) placePlaneTree(H, tx, tz, 0.88 + rnd() * 0.2, rnd, false);
}

// ---- STATION 05-A: GREY BRANCH — JOHNS HOPKINS UNIVERSITY (555 PENN BLOOMBERG CENTER, WASHINGTON D.C.) ------------

function jhuCrestSignMaterial(paper) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  // Dark bronze-slate plaque background (matching photo 561)
  g.fillStyle = '#474542';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#6c6860';
  g.lineWidth = 10;
  g.strokeRect(14, 14, 484, 484);

  // Champagne-gold JHU Shield Crest
  const gold = '#dcd2b0';
  g.save();
  g.translate(256, 128);
  g.strokeStyle = gold;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(-64, -64);
  g.lineTo(64, -64);
  g.lineTo(64, 4);
  g.quadraticCurveTo(60, 56, 0, 82);
  g.quadraticCurveTo(-60, 56, -64, 4);
  g.closePath();
  g.stroke();
  // Top bar (open book)
  g.beginPath();
  g.moveTo(-62, -26);
  g.lineTo(62, -26);
  g.stroke();
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-42, -38);
  g.quadraticCurveTo(-18, -50, 0, -40);
  g.quadraticCurveTo(18, -50, 42, -38);
  g.stroke();
  // Center vertical divider
  g.beginPath();
  g.moveTo(0, -26);
  g.lineTo(0, 80);
  g.stroke();
  // Bottom-left globe
  g.beginPath();
  g.arc(-30, 20, 20, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(-50, 20);
  g.lineTo(-10, 20);
  g.moveTo(-30, 0);
  g.lineTo(-30, 40);
  g.stroke();
  // Bottom-right heraldic stripes
  for (let i = 10; i <= 48; i += 14) {
    g.beginPath();
    g.moveTo(i, -24);
    g.lineTo(i, 62 - i * 0.6);
    g.stroke();
  }
  g.restore();

  // Official lettering
  g.fillStyle = gold;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '600 40px Georgia, serif';
  g.fillText('JOHNS HOPKINS', 256, 274);
  g.font = '400 24px Georgia, serif';
  g.fillText('U N I V E R S I T Y', 256, 314);
  g.strokeStyle = 'rgba(220, 210, 176, 0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(76, 354);
  g.lineTo(436, 354);
  g.stroke();
  g.font = '500 38px Georgia, serif';
  g.fillText('BLOOMBERG', 256, 404);
  g.font = '400 22px Georgia, serif';
  g.fillText('C E N T E R', 256, 444);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex, bumpMap: paper?.bumpMap || null, bumpScale: 0.02 });
}

export function placeJhuGreyLandmarks(H, rnd) {
  const { paper } = H;
  const addNode = (node, x, z, h, solid = 2.6, label = null) => {
    if (solid > 1.2) registerBuilding(x, z, solid + 1.2);
    tagLandmark(node, label);
    return H.popup(null, null, { node: shadowize(node), x, z, height: h, solid });
  };

  // 1) JHU Bloomberg Center (555 Pennsylvania Ave, NW — single modern limestone-and-glass urban building in muted grey tones)
  const bldg = new THREE.Group();
  // Ground-floor recessed dark portico + steps
  const steps = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.35, 5.2), matte('#b8bdc2', paper));
  steps.position.y = 0.18;
  const groundCore = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.4, 4.0), matte('#52575e', paper));
  groundCore.position.set(-0.4, 1.0, -0.2);
  bldg.add(steps, groundCore);
  // Dark round portico columns
  for (const cx of [-3.8, -1.6, 0.6, 2.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.45, 8), matte('#3d4248', paper));
    col.position.set(cx, 1.0, 2.0);
    bldg.add(col);
  }
  // Entrance limestone lintel carved with JOHNS HOPKINS UNIVERSITY
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.72, 4.5),
    [
      matte('#aeb4ba', paper), matte('#aeb4ba', paper),
      matte('#b9bfc5', paper), matte('#9ea4aa', paper),
      signMaterial('#b6bcc2', '#525860', [{ text: 'JOHNS HOPKINS UNIVERSITY', size: 32, weight: '600', font: 'Georgia, serif' }], { width: 640, height: 84, paper }),
      matte('#aeb4ba', paper),
    ]
  );
  lintel.position.set(-0.4, 2.05, 0);
  // Thick travertine-grey outer portal frame (left, right, top)
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.4, 4.5), matte('#b5bbc1', paper));
  frameL.position.set(-4.2, 4.55, 0);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.4, 4.5), matte('#b5bbc1', paper));
  frameR.position.set(3.5, 4.55, 0);
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.05, 4.5), matte('#bdc3c9', paper));
  frameTop.position.set(-0.4, 6.25, 0);
  // Recessed multi-story horizontal-ribbed glass bay inside the limestone frame
  const glassBay = new THREE.Mesh(new THREE.BoxGeometry(6.7, 3.6, 3.8), matte('#7f8a94', paper));
  glassBay.position.set(-0.4, 4.2, -0.15);
  bldg.add(lintel, frameL, frameR, frameTop, glassBay);
  for (let r = 0; r < 4; r++) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 3.95), matte('#c9ced4', paper));
    mullion.position.set(-0.4, 2.9 + r * 0.85, -0.1);
    bldg.add(mullion);
  }
  // Signature cantilevered slatted roof pergola canopy above 555 Penn
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.22, 4.9), matte('#c6ccd2', paper));
  canopy.position.set(-0.4, 7.35, 0.1);
  for (const px of [-3.6, 0, 3.0]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), matte('#8e959c', paper));
    strut.position.set(px, 7.0, 1.9);
    bldg.add(strut);
  }
  // Taller glass atrium wing on the right side
  const glassWing = new THREE.Mesh(new THREE.BoxGeometry(2.8, 8.2, 4.2), matte('#8a96a0', paper));
  glassWing.position.set(5.1, 4.1, -0.1);
  const wingCap = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.35, 4.3), matte('#aeb5bc', paper));
  wingCap.position.set(5.1, 8.35, -0.1);
  bldg.add(canopy, glassWing, wingCap);
  bldg.rotation.y = -0.32;
  addNode(bldg, 34, -21, 8.8, 3.8, 'JHU Bloomberg Center（555 Penn）');

  // 2) Standing Official JHU Bloomberg Center Crest Signboard (photo 561)
  const crestBoard = new THREE.Group();
  const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.45, 0.9), matte('#9ea4aa', paper));
  basePlinth.position.y = 0.22;
  const monolith = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.8, 0.42),
    [
      matte('#474542', paper), matte('#474542', paper),
      matte('#555350', paper), matte('#3d3b38', paper),
      jhuCrestSignMaterial(paper),
      matte('#474542', paper),
    ]
  );
  monolith.position.y = 1.82;
  crestBoard.add(basePlinth, monolith);
  crestBoard.rotation.y = -0.32;
  addNode(crestBoard, 25.5, -17.5, 3.4, 1.2, 'Johns Hopkins University 校徽');

  // 3) Distant faded cool-grey U.S. Capitol silhouette (photo 558 — D.C. Pennsylvania Ave context)
  const capitol = new THREE.Group();
  const capWing = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.2, 2.8), matte('#cfd4d9', paper));
  capWing.position.y = 1.1;
  const drum1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 1.4, 12), matte('#c5cbd1', paper));
  drum1.position.y = 2.9;
  const drum2 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 1.0, 12), matte('#d0d5da', paper));
  drum2.position.y = 4.1;
  const capDome = new THREE.Mesh(new THREE.SphereGeometry(1.42, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), matte('#c9cfd5', paper));
  capDome.position.y = 4.55;
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.95, 8), matte('#b8bfc6', paper));
  lantern.position.y = 6.35;
  capitol.add(capWing, drum1, drum2, capDome, lantern);
  capitol.rotation.y = -0.32;
  addNode(capitol, 42.5, -26.5, 7.2, 3.2, '美国国会大厦（U.S. Capitol）');

  const gTrees = [[23, -14], [39.5, -16], [30, -26.5], [22, -23], [44, -19]];
  for (const [tx, tz] of gTrees) placeGreyTree(H, tx, tz, 0.85 + rnd() * 0.2, rnd);
}

// ---- STATION 05-B: MELBOURNE (FLINDERS ST + UNIMELB + JACARANDA TREES + TRAM) -------------------------------------

export function placeMelbourneLandmarks(H, rnd) {
  const { paper } = H;
  const addNode = (node, x, z, h, solid = 2.8, label = null) => {
    if (solid > 1.2) registerBuilding(x, z, solid + 1.2);
    tagLandmark(node, label);
    return H.popup(null, null, { node: shadowize(node), x, z, height: h, solid });
  };

  // 1) Flinders Street Station (ochre yellow walls + terracotta accents + iconic verdigris green copper dome)
  const flinders = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.6, 4.2), matte('#dfbb6d', paper));
  base.position.y = 1.8;
  const brickBand = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.85, 4.28), matte('#b85d43', paper));
  brickBand.position.y = 3.25;
  const archDoor = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 4.35, 12, 1, false, 0, Math.PI), matte('#3c4a57', paper));
  archDoor.rotation.z = Math.PI / 2;
  archDoor.rotation.y = Math.PI / 2;
  archDoor.position.set(0, 0.95, 0);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.58), matte('#6ea190', paper));
  dome.position.y = 3.6;
  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.1, 8), matte('#e5c884', paper));
  cupola.position.y = 5.95;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 8), matte('#5c8f7f', paper));
  spire.position.y = 6.9;
  for (const sx of [-3.4, 3.4]) {
    const miniDome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), matte('#6ea190', paper));
    miniDome.position.set(sx, 3.65, 0);
    flinders.add(miniDome);
  }
  flinders.add(base, brickBand, archDoor, dome, cupola, spire);
  addNode(flinders, 41.5, 10, 7.6, 3.8, '墨尔本 · Flinders Street Station');

  // 2) Royal Exhibition Building + University of Melbourne deep-navy "unimelb" 3D sign
  const unimelb = new THREE.Group();
  const hall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 3.4), matte('#f2ebe0', paper));
  hall.position.y = 1.6;
  const centralDome = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), matte('#445368', paper));
  centralDome.position.y = 3.2;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 1.35, 0.7),
    signMaterial('#17335c', '#ffffff', [
      { text: 'unimelb', size: 86, weight: 'bold', font: 'Georgia, serif' },
    ], { width: 520, height: 150, paper })
  );
  plinth.position.set(0, 0.72, 2.75);
  unimelb.add(hall, centralDome, plinth);
  addNode(unimelb, 36, 25.5, 5.2, 3.4, '墨尔本大学 · Royal Exhibition Building');

  // 3) Long steel tram tracks lying FLAT on the ground permanently + Melbourne tram car that appears & glides ONLY when Melbourne unfolds!
  const tramTrack = new THREE.Group();
  const railMat = matte('#6c747d', paper);
  const tieMat = matte('#8c6b4e', paper);
  const trackLen = 20.5;
  for (const rz of [-0.52, 0.52]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(trackLen, 0.08, 0.10), railMat);
    rail.position.set(0, 0.05, rz);
    tramTrack.add(rail);
  }
  for (let tx = -trackLen / 2 + 0.35; tx <= trackLen / 2 - 0.35; tx += 0.68) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.05, 1.50), tieMat);
    tie.position.set(tx, 0.025, 0);
    tramTrack.add(tie);
  }
  tramTrack.position.set(45.5, 0.02, 18.8);
  tramTrack.rotation.y = -0.18;
  shadowize(tramTrack);
  H.scene.add(tramTrack);

  // Vintage W-class Melbourne tram car — hidden while folded, pops in & glides once Melbourne unfolds!
  const tramCar = new THREE.Group();
  const tramBody = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.45, 1.45), matte('#dfb349', paper));
  tramBody.position.y = 0.94;
  const tramStripe = new THREE.Mesh(new THREE.BoxGeometry(3.66, 0.42, 1.48), matte('#4a7558', paper));
  tramStripe.position.y = 0.50;
  const tramWin = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.52, 1.50), matte('#536e7d', paper));
  tramWin.position.y = 1.15;
  const tramRoof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 1.38), matte('#f0e5ce', paper));
  tramRoof.position.y = 1.76;
  const panto = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.32, 0.08), railMat);
  panto.position.y = 2.02;
  const pantoBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.95), railMat);
  pantoBar.position.y = 2.18;
  tramCar.add(tramBody, tramStripe, tramWin, tramRoof, panto, pantoBar);
  tramCar.visible = false; // stays hidden until Melbourne unfolds!
  tagLandmark(tramCar, '墨尔本复古有轨电车');
  shadowize(tramCar);
  tramTrack.add(tramCar);

  let tramActive = false;
  let tramAppear = 0;
  H.onStep((time, dt) => {
    if (!tramActive) return;
    tramAppear = Math.min(1, tramAppear + dt * 2.4);
    const s = tramAppear < 1 ? 0.2 + 0.8 * (1 - Math.pow(1 - tramAppear, 3)) : 1;
    tramCar.scale.setScalar(s);
    const travel = Math.sin(time * 0.42) * 7.6;
    const speed = Math.abs(Math.cos(time * 0.42));
    tramCar.position.x = travel;
    tramCar.rotation.z = Math.sin(time * 7.0) * 0.018 * speed;
  });

  // 4) Clean original-style Paper Sea Bridge (fixed permanently on the river crossing, aligned cleanly with the road!)
  const seaBridge = new THREE.Group();
  const span = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.48, 3.2), matte('#e6d7bc', paper));
  span.position.y = 0.55;
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.55, 0.2), matte('#efe4ce', paper));
  r1.position.set(0, 1.05, 1.48);
  const r2 = r1.clone();
  r2.position.z = -1.48;
  seaBridge.add(span, r1, r2);
  seaBridge.position.set(27.6, 0.02, 1.7);
  seaBridge.rotation.y = -Math.atan2(14, 9);
  tagLandmark(seaBridge, '跨海纸桥');
  shadowize(seaBridge);
  H.scene.add(seaBridge);

  // 5) Lush Melbourne Jacaranda Trees (strictly on the Melbourne bank — zero trees on the opposite bank or in water!)
  const jacs = [[48.5, 5.5], [50.5, 13.5], [49.5, 23.5], [43.5, 27.5], [31.5, 29.0]];
  for (const [tx, tz] of jacs) placeJacarandaTree(H, tx, tz, 0.95 + rnd() * 0.24, rnd);

  return {
    activateTram: () => {
      tramActive = true;
      tramCar.visible = true;
    },
  };
}

// ---- INTERACTIVE FOLDED-PAPER MAILBOXES (with JHU glowing rotating halo!) -----------------------------------------

export function createMailbox(station, paper) {
  const group = new THREE.Group();
  group.name = `mailbox-${station.id}`;

  const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 0.28), matte('#6d533c', paper));
  post.position.y = 0.68;

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 1.5), matte(station.mailboxColor, paper));
  box.position.y = 1.68;

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.5, 8, 1, false, 0, Math.PI), matte(station.mailboxColor, paper));
  top.rotation.z = Math.PI / 2;
  top.rotation.y = Math.PI / 2;
  top.position.y = 2.14;

  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.08), matte('#2b1e14', paper));
  slot.position.set(0, 1.92, 0.76);

  const label = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.06), matte('#f6ecd4', paper));
  label.position.set(0, 1.52, 0.76);

  // Hinged red/cream notification flag on the side
  const flagPivot = new THREE.Group();
  flagPivot.position.set(0.62, 1.72, 0.25);
  const flagStick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), matte('#efe4ce', paper));
  flagStick.position.y = 0.36;
  const flagTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.38), matte(station.isGreyBranch ? '#f0c46c' : '#e0533f', paper));
  flagTip.position.set(0, 0.62, 0.18);
  flagPivot.add(flagStick, flagTip);

  // Generous invisible hitbox for effortless clicking
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 5.2, 2.8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 2.4;
  hitMesh.userData.stationId = station.id;

  group.add(post, box, top, slot, label, flagPivot, hitMesh);

  // Glowing rotating guide halo around EVERY mailbox (extra warm gold on JHU grey branch!)
  const glowGroup = new THREE.Group();
  glowGroup.position.y = 0.22;
  const ringColor = station.isGreyBranch ? '#ffd984' : '#f7d88b';
  const arcColor = station.isGreyBranch ? '#fff4c8' : '#fff0c4';
  const ringMat = new THREE.MeshBasicMaterial({
    color: ringColor,
    transparent: true,
    opacity: station.isGreyBranch ? 0.94 : 0.82,
    side: THREE.DoubleSide,
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.78, 48), ringMat);
  outerRing.rotation.x = -Math.PI / 2;
  glowGroup.add(outerRing);

  const arcMat = new THREE.MeshBasicMaterial({
    color: arcColor,
    transparent: true,
    opacity: station.isGreyBranch ? 0.95 : 0.85,
  });
  const orbitArc = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.068, 8, 36, Math.PI * 1.35), arcMat);
  orbitArc.rotation.x = Math.PI / 2 - 0.22;
  orbitArc.position.y = 1.42;
  glowGroup.add(orbitArc);

  const orbitArc2 = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.048, 8, 32, Math.PI * 1.1), ringMat);
  orbitArc2.rotation.x = Math.PI / 2 + 0.28;
  orbitArc2.position.y = 1.62;
  glowGroup.add(orbitArc2);

  const haloDot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), arcMat);
  haloDot.position.set(1.42, 1.42, 0);
  glowGroup.add(haloDot);
  group.add(glowGroup);

  // Bouncing 3D folded-paper downward-pointing arrow above the mailbox to invite clicking!
  const arrowGroup = new THREE.Group();
  arrowGroup.position.y = 3.95;
  const arrowColor = station.isGreyBranch ? '#f5cb6c' : '#e05b44';
  const arrowShaft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.22), matte(arrowColor, paper));
  arrowShaft.position.y = 0.56;
  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.66, 4), matte(arrowColor, paper));
  arrowHead.rotation.x = Math.PI;
  arrowHead.rotation.y = Math.PI / 4;
  arrowHead.position.y = 0.02;
  const arrowTrim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.26), matte('#faf0d7', paper));
  arrowTrim.position.y = 0.92;
  arrowGroup.add(arrowShaft, arrowHead, arrowTrim);
  group.add(arrowGroup);

  shadowize(group);
  return { node: group, hitMesh, flagPivot, glowGroup, arrowGroup, station };
}

// ---- 3 CLICKABLE 3D PAPERCRAFT PROJECT SYMBOLS (Water-Pump Trio between Nanjing & Hangzhou Internship!) -----------

export function createProjectSymbol(project, paper) {
  const group = new THREE.Group();
  group.name = `project-${project.id}`;

  // Tactile round cream cardstock pedestal sitting beside the winding canal
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.28, 12), matte('#efe4ce', paper));
  pedestal.position.y = 0.14;
  group.add(pedestal);

  const obj = new THREE.Group();
  obj.position.y = 0.28;

  if (project.symbolType === 'phone') {
    // 1) 泵能效诊断小程序 — Folded-paper 3D Smartphone standing slightly tilted on a paper strut!
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.08, 0.20), matte('#3c4b5c', paper));
    body.position.y = 1.12;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.00, 1.72, 0.22),
      signMaterial('#eaf4f2', '#2b5954', [
        { text: '泵能效诊断', size: 44, weight: 'bold' },
        { text: '小程序 · 48条', size: 28, weight: 'normal' },
      ], { width: 256, height: 384, border: '#4e8a84', paper })
    );
    screen.position.y = 1.12;
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 10), matte('#5ea878', paper));
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0.38, 1.88, 0.14);
    obj.add(body, screen, badge);
    obj.rotation.x = -0.14;
  } else if (project.symbolType === 'monitor') {
    // 2) 基于深度学习的水泵异常监测系统 — 3D Papercraft Monitoring Dashboard Screen with live waveform print!
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 0.65), matte('#6d757e', paper));
    standBase.position.y = 0.06;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.55, 0.20), matte('#6d757e', paper));
    neck.position.y = 0.36;
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.48, 0.20), matte('#394654', paper));
    bezel.position.y = 1.32;
    // Custom waveform dashboard canvas texture
    const c = document.createElement('canvas');
    c.width = 384; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#243442';
    g.fillRect(0, 0, 384, 256);
    g.strokeStyle = 'rgba(130, 195, 190, 0.25)';
    g.lineWidth = 2;
    for (let y = 48; y < 220; y += 40) { g.beginPath(); g.moveTo(20, y); g.lineTo(364, y); g.stroke(); }
    g.strokeStyle = '#73d4c2';
    g.lineWidth = 6;
    g.beginPath();
    const pts = [[24,160],[70,152],[115,165],[160,145],[205,72],[240,175],[290,148],[356,154]];
    pts.forEach(([px, py], i) => i === 0 ? g.moveTo(px, py) : g.lineTo(px, py));
    g.stroke();
    g.fillStyle = '#f28c68';
    g.beginPath(); g.arc(205, 72, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f5ecd8';
    g.font = 'bold 26px "Noto Serif SC", sans-serif';
    g.fillText('97.1% AI 异常监测', 24, 42);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.24, 0.22), new THREE.MeshLambertMaterial({ map: tex }));
    screen.position.y = 1.32;
    obj.add(standBase, neck, bezel, screen);
  } else {
    // 3) 水泵销售报价与合同管理系统 — 3D Papercraft Open Laptop with contract/quote UI!
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 1.32), matte('#b8bec4', paper));
    base.position.set(0, 0.08, 0.22);
    const kb = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 0.85), matte('#565e66', paper));
    kb.position.set(0, 0.09, 0.16);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.14, -0.42);
    lidPivot.rotation.x = -0.26;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.32, 0.12), matte('#9ea6ae', paper));
    lid.position.y = 0.66;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 1.12, 0.14),
      signMaterial('#f6efe0', '#463022', [
        { text: '报价与合同系统', size: 42, weight: 'bold' },
        { text: '23表 · 21页 · OCR', size: 28, weight: 'normal' },
      ], { width: 384, height: 240, border: '#cf6b42', paper })
    );
    screen.position.y = 0.66;
    lidPivot.add(lid, screen);
    obj.add(base, kb, lidPivot);
  }

  group.add(obj);

  // Soft warm rotating halo ring around each project symbol so users immediately spot they're clickable!
  const glowGroup = new THREE.Group();
  glowGroup.position.y = 0.16;
  const ringMat = new THREE.MeshBasicMaterial({ color: '#f2c974', transparent: true, opacity: 0.84, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.36, 1.56, 36), ringMat);
  ring.rotation.x = -Math.PI / 2;
  glowGroup.add(ring);
  const arc = new THREE.Mesh(
    new THREE.TorusGeometry(1.28, 0.05, 8, 28, Math.PI * 1.15),
    new THREE.MeshBasicMaterial({ color: '#fff0c4', transparent: true, opacity: 0.9 })
  );
  arc.rotation.x = Math.PI / 2 - 0.2;
  arc.position.y = 1.05;
  glowGroup.add(arc);
  group.add(glowGroup);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.2, 2.6),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 1.5;
  hitMesh.userData.projectId = project.id;
  hitMesh.userData.projectTitle = project.title;
  group.add(hitMesh);

  shadowize(group);
  return { node: group, obj, glowGroup, hitMesh, project };
}
