// Zelia's Space — True 3D Monument Valley-style faceless folded-paper traveler
// Features 5 distinct sculptural hats, faceted A-line cloaks, and stage accessories.
import * as THREE from 'three';

function matte(color, paper, opts = {}) {
  return new THREE.MeshLambertMaterial({
    color,
    map: paper?.map || null,
    flatShading: true,
    ...opts,
  });
}

function addShadows(obj) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return obj;
}

// Builds one of the 5 sculptural Monument Valley paper hats
function buildHat(stage, paper) {
  const g = new THREE.Group();
  if (stage === 0) {
    // 0: Hangzhou Gongshu — cute navy & cream paneled dome school cap
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.56),
      matte('#38506e', paper)
    );
    dome.position.y = 0.08;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.47, 0.48, 0.11, 8),
      matte('#f0e5cc', paper)
    );
    band.position.y = 0.06;
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.52, 0.05, 8, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
      matte('#2f4460', paper)
    );
    brim.position.set(0, 0.02, 0.14);
    brim.rotation.x = 0.14;
    const button = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), matte('#2a3c55', paper));
    button.position.y = 0.54;
    g.add(dome, band, brim, button);
  } else if (stage === 1) {
    // 1: Fuyang High School — iconic tall Monument Valley slate-navy pointed cone hat
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.49, 1.38, 7),
      matte('#39526f', paper)
    );
    cone.position.y = 0.72;
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.50, 0.52, 0.08, 7),
      matte('#2c4158', paper)
    );
    rim.position.y = 0.05;
    g.add(cone, rim);
  } else if (stage === 2) {
    // 2: Nanjing University — dusty-teal wide-brim pointed storybook hat + tiny paper blossom
    const brim = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 0.16, 9),
      matte('#6b989d', paper)
    );
    brim.position.y = 0.10;
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(0.44, 1.02, 7),
      matte('#7aa6aa', paper)
    );
    crown.position.set(0, 0.62, -0.02);
    crown.rotation.z = -0.14;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.48, 0.10, 8),
      matte('#c9c1b0', paper)
    );
    band.position.y = 0.19;
    // Tiny colorful paper flower on brim
    const flower = new THREE.Group();
    flower.position.set(0.38, 0.24, 0.22);
    flower.rotation.set(0.3, 0.5, -0.2);
    const petalColors = ['#d97b6c', '#e6b85c', '#df9b88'];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.07), matte(petalColors[i % 3], paper));
      p.position.set(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07);
      p.rotation.y = -a;
      flower.add(p);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), matte('#f0d47a', paper));
    flower.add(core);
    g.add(brim, crown, band, flower);
  } else if (stage === 3) {
    // 3: Hangzhou Internship — architectural charcoal faceted origami beret
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.42, 0.12, 8),
      matte('#5f5852', paper)
    );
    base.position.y = 0.07;
    const puff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.57, 0.28, 8),
      matte('#787069', paper)
    );
    puff.position.set(0.03, 0.25, -0.02);
    puff.rotation.z = -0.09;
    const top = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.12, 8),
      matte('#847b73', paper)
    );
    top.position.set(0.04, 0.45, -0.02);
    top.rotation.z = -0.09;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.12, 5), matte('#544d47', paper));
    stem.position.set(0.05, 0.53, -0.02);
    g.add(base, puff, top, stem);
  } else {
    // 4: Melbourne — warm ochre tall pointed explorer hat with crisp brim & terracotta ribbon
    const brim = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 0.13, 9),
      matte('#c9a06c', paper)
    );
    brim.position.y = 0.09;
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.48, 0.12, 8),
      matte('#c26146', paper)
    );
    ribbon.position.y = 0.19;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.44, 1.08, 7),
      matte('#d2ab76', paper)
    );
    cone.position.y = 0.77;
    g.add(brim, ribbon, cone);
  }
  return addShadows(g);
}

const STAGE_STYLES = [
  { scale: 1.18, cloak: '#ede2ca', inner: '#344c69', collar: '#38506e', cuff: '#38506e', shoe: '#4b4038', prop: 'backpack' },
  { scale: 1.32, cloak: '#9b9a95', inner: '#364e6c', collar: '#8a8984', cuff: '#344c69', shoe: '#5e6268', prop: 'scarf' },
  { scale: 1.38, cloak: '#689398', inner: '#5a8287', collar: '#5e888d', cuff: '#5a8287', shoe: '#c9bfa8', prop: 'satchel' },
  { scale: 1.40, cloak: '#6c7c8e', inner: '#5b5957', collar: '#646260', cuff: '#576678', shoe: '#453e3a', prop: 'laptop' },
  { scale: 1.42, cloak: '#c4935a', inner: '#8ba395', collar: '#a9a28c', cuff: '#7f998c', shoe: '#a87c4b', prop: 'suitcase' },
];

export function createTraveler(paper) {
  const root = new THREE.Group();
  root.name = 'zelia-traveler';

  // Animated body group (receives scale pop & walk bob)
  const body = new THREE.Group();
  root.add(body);

  // Legs (strictly parallel 0 deg forward!)
  const legMat = matte('#ede1c8', paper);
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.18, 0.82, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.18, 0.82, 0);

  const makeLeg = () => {
    const g = new THREE.Group();
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.16), legMat);
    shin.position.y = -0.36;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.28), matte('#4b4038', paper));
    shoe.position.set(0, -0.75, 0.05);
    shoe.name = 'shoe';
    g.add(shin, shoe);
    return addShadows(g);
  };
  const leftLeg = makeLeg();
  const rightLeg = makeLeg();
  leftLegPivot.add(leftLeg);
  rightLegPivot.add(rightLeg);
  body.add(leftLegPivot, rightLegPivot);

  // Torso / faceted A-line folded paper cloak
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.82;
  body.add(torsoGroup);

  const innerSkirtMat = matte('#344c69', paper);
  const cloakMat = matte('#ede2ca', paper);
  const collarMat = matte('#38506e', paper);
  const cuffMat = matte('#38506e', paper);

  const innerCone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.64, 1.38, 7), innerSkirtMat);
  innerCone.position.y = 0.68;
  torsoGroup.add(innerCone);

  const outerCloak = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.72, 1.24, 7, 1, false, Math.PI * 0.15, Math.PI * 1.7),
    cloakMat
  );
  outerCloak.position.y = 0.76;
  outerCloak.rotation.y = Math.PI * 0.5;
  torsoGroup.add(outerCloak);

  const collar = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.28, 7), collarMat);
  collar.position.y = 1.38;
  torsoGroup.add(collar);

  // Arms (folded sleeves swinging gently with gait)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 1.30, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 1.30, 0);

  const makeArm = (side) => {
    const g = new THREE.Group();
    const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.86, 5), cloakMat);
    sleeve.position.set(side * 0.10, -0.40, 0);
    sleeve.rotation.z = side * 0.24;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.10, 5), cuffMat);
    cuff.position.set(side * 0.19, -0.80, 0);
    cuff.rotation.z = side * 0.24;
    const hand = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), legMat);
    hand.position.set(side * 0.22, -0.90, 0.02);
    g.add(sleeve, cuff, hand);
    return addShadows(g);
  };
  leftArmPivot.add(makeArm(-1));
  rightArmPivot.add(makeArm(1));
  torsoGroup.add(leftArmPivot, rightArmPivot);

  // Faceless ivory-cream faceted head (Monument Valley style — ZERO eyes/mouth/nose!)
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.84;
  const headMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.44, 1), matte('#efe3ca', paper));
  headMesh.scale.set(0.96, 1.02, 0.94);
  headGroup.add(headMesh);
  torsoGroup.add(headGroup);

  // Containers for swappable hat & stage prop
  const hatSlot = new THREE.Group();
  hatSlot.position.y = 0.28;
  headGroup.add(hatSlot);

  const propSlot = new THREE.Group();
  torsoGroup.add(propSlot);

  // Pre-build all 5 hats & props so switching stages is instant & zero-lag
  const hats = STAGE_STYLES.map((_, i) => buildHat(i, paper));
  const props = STAGE_STYLES.map((st) => {
    const g = new THREE.Group();
    if (st.prop === 'backpack') {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.28), matte('#2e425b', paper));
      pack.position.set(0, 0.95, -0.44);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.08), matte('#24364c', paper));
      pocket.position.set(0, 0.78, -0.58);
      g.add(pack, pocket);
    } else if (st.prop === 'scarf') {
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.47, 0.20, 7), matte('#8a8883', paper));
      wrap.position.set(0, 1.44, 0);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.08), matte('#7c7a75', paper));
      tail.position.set(0.20, 1.12, 0.38);
      tail.rotation.z = -0.14;
      g.add(wrap, tail);
    } else if (st.prop === 'satchel') {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.06), matte('#b89974', paper));
      strap.position.set(-0.08, 0.96, 0.44);
      strap.rotation.z = -0.58;
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.30, 0.16), matte('#c9ae89', paper));
      bag.position.set(-0.46, 0.54, 0.34);
      bag.rotation.y = 0.35;
      const dot = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), matte('#df8f7d', paper));
      dot.position.set(-0.49, 0.54, 0.44);
      g.add(strap, bag, dot);
    } else if (st.prop === 'laptop') {
      const folio = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.56), matte('#54504d', paper));
      folio.position.set(0.56, 0.62, 0.18);
      folio.rotation.z = 0.14;
      g.add(folio);
    } else if (st.prop === 'suitcase') {
      const caseBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.50, 0.62), matte('#c4a47c', paper));
      caseBody.position.set(0.76, -0.44, 0.06);
      const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.07), matte('#8a6845', paper));
      strap1.position.set(0.76, -0.44, -0.12);
      const strap2 = strap1.clone();
      strap2.position.z = 0.24;
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.20), matte('#7a5b3b', paper));
      handle.position.set(0.76, -0.14, 0.06);
      g.add(caseBody, strap1, strap2, handle);
    }
    return addShadows(g);
  });

  addShadows(root);

  let currentStage = -1;
  let popSpring = 0;

  function setStage(idx) {
    const safe = Math.max(0, Math.min(STAGE_STYLES.length - 1, idx));
    if (safe === currentStage) return;
    currentStage = safe;
    const st = STAGE_STYLES[safe];
    cloakMat.color.set(st.cloak);
    innerSkirtMat.color.set(st.inner);
    collarMat.color.set(st.collar);
    cuffMat.color.set(st.cuff);
    for (const leg of [leftLeg, rightLeg]) {
      const sh = leg.getObjectByName('shoe');
      if (sh) sh.material.color.set(st.shoe);
    }
    hatSlot.clear();
    hatSlot.add(hats[safe]);
    propSlot.clear();
    propSlot.add(props[safe]);
    popSpring = 1.0;
  }

  setStage(0);

  function stride(walked, gait) {
    const phase = walked * 2.2;
    const swing = Math.sin(phase) * 0.52 * gait;
    leftLegPivot.rotation.x = swing;
    rightLegPivot.rotation.x = -swing;
    leftArmPivot.rotation.x = -swing * 0.55;
    rightArmPivot.rotation.x = swing * 0.55;
    // Gentle paper-doll bounce while walking
    body.position.y = Math.abs(Math.sin(phase)) * 0.12 * gait;
    torsoGroup.rotation.z = Math.sin(phase) * 0.04 * gait;
    // Stage change spring pop
    const targetScale = STAGE_STYLES[currentStage]?.scale || 1;
    if (popSpring > 0.001) {
      popSpring *= 0.88;
      const pulse = 1 + Math.sin(popSpring * Math.PI * 2) * 0.12 * popSpring;
      body.scale.set(targetScale * pulse, targetScale * (2 - pulse * 0.96) * 0.96, targetScale * pulse);
    } else {
      body.scale.setScalar(targetScale);
    }
  }

  return { node: root, setStage, stride, getStage: () => currentStage };
}
