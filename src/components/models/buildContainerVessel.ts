import * as THREE from "three";

const HULL_HALF_L = 6.2;
const BEAM = 2.68;
const DECK_Y = 1.24;
const WATERLINE_Y = 0.56;
const BOW_DECK_Y = 1.62;

type HullSection = { x: number; halfW: number; keelY: number; bilgeY: number; deckY: number; flare: number };

const HULL_SECTIONS: HullSection[] = [
  { x: -6.2, halfW: 1.02, keelY: 0.42, bilgeY: 0.62, deckY: 1.28, flare: 0.14 },
  { x: -5.4, halfW: 1.18, keelY: 0.24, bilgeY: 0.46, deckY: 1.25, flare: 0.12 },
  { x: -4.2, halfW: 1.31, keelY: 0.08, bilgeY: 0.34, deckY: DECK_Y, flare: 0.08 },
  { x: -2.4, halfW: 1.34, keelY: 0.04, bilgeY: 0.28, deckY: DECK_Y, flare: 0.05 },
  { x: 0.0, halfW: 1.34, keelY: 0.04, bilgeY: 0.28, deckY: DECK_Y, flare: 0.05 },
  { x: 2.2, halfW: 1.33, keelY: 0.04, bilgeY: 0.3, deckY: DECK_Y, flare: 0.08 },
  { x: 3.6, halfW: 1.24, keelY: 0.06, bilgeY: 0.34, deckY: 1.28, flare: 0.16 },
  { x: 4.65, halfW: 0.98, keelY: 0.1, bilgeY: 0.38, deckY: 1.36, flare: 0.24 },
  { x: 5.45, halfW: 0.56, keelY: 0.16, bilgeY: 0.42, deckY: 1.48, flare: 0.28 },
  { x: 6.02, halfW: 0.18, keelY: 0.26, bilgeY: 0.48, deckY: 1.58, flare: 0.2 },
  { x: HULL_HALF_L, halfW: 0.03, keelY: 0.44, bilgeY: 0.56, deckY: BOW_DECK_Y, flare: 0.02 },
];

const sampleRing = (s: HullSection, halfSegs = 9): THREE.Vector3[] => {
  const half: THREE.Vector3[] = [];
  const maxW = s.halfW;
  const bottomW = Math.max(0.015, maxW * 0.72);
  const deckW = maxW + s.flare * 0.18;

  for (let i = 0; i <= halfSegs; i++) {
    const t = i / halfSegs;
    let z = 0;
    let y = s.keelY;
    if (t < 0.35) {
      const u = t / 0.35;
      z = bottomW * u;
      y = s.keelY + (s.bilgeY - s.keelY) * u * u * 0.45;
    } else if (t < 0.62) {
      const u = (t - 0.35) / 0.27;
      z = bottomW + (maxW - bottomW) * Math.sin(u * Math.PI * 0.5);
      y = s.keelY + (s.bilgeY - s.keelY) * (0.45 + 0.55 * u) + (WATERLINE_Y - s.bilgeY) * u * 0.5;
    } else {
      const u = (t - 0.62) / 0.38;
      z = maxW + (deckW - maxW) * Math.pow(u, 1.35);
      y = s.bilgeY + (s.deckY - s.bilgeY) * u;
    }
    half.push(new THREE.Vector3(s.x, y, z));
  }

  const pts: THREE.Vector3[] = [];
  for (let i = halfSegs; i >= 1; i--) {
    const p = half[i];
    pts.push(new THREE.Vector3(p.x, p.y, -p.z));
  }
  for (let i = 0; i <= halfSegs; i++) {
    pts.push(half[i]);
  }
  return pts;
};

type HullVert = { pos: THREE.Vector3; nrm: THREE.Vector3 };

const buildHullRings = (halfSegs = 10): THREE.Vector3[][] => HULL_SECTIONS.map((s) => sampleRing(s, halfSegs));

const computeRingNormals = (rings: THREE.Vector3[][]): THREE.Vector3[][] => {
  const ringLen = rings[0].length;
  const normals = rings.map((r) => r.map(() => new THREE.Vector3()));
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const faceN = new THREE.Vector3();

  for (let si = 0; si < rings.length - 1; si++) {
    const r0 = rings[si];
    const r1 = rings[si + 1];
    for (let pi = 0; pi < ringLen - 1; pi++) {
      e1.subVectors(r1[pi], r0[pi]);
      e2.subVectors(r1[pi + 1], r0[pi]);
      faceN.crossVectors(e1, e2);
      if (faceN.lengthSq() > 1e-10) {
        faceN.normalize();
        normals[si][pi].add(faceN);
        normals[si + 1][pi].add(faceN);
        normals[si + 1][pi + 1].add(faceN);
      }

      e1.subVectors(r1[pi + 1], r0[pi]);
      e2.subVectors(r0[pi + 1], r0[pi]);
      faceN.crossVectors(e1, e2);
      if (faceN.lengthSq() > 1e-10) {
        faceN.normalize();
        normals[si][pi].add(faceN);
        normals[si + 1][pi + 1].add(faceN);
        normals[si][pi + 1].add(faceN);
      }
    }
  }

  for (let si = 0; si < normals.length; si++) {
    for (let pi = 0; pi < ringLen; pi++) {
      if (normals[si][pi].lengthSq() > 1e-10) {
        normals[si][pi].normalize();
      } else {
        const z = rings[si][pi].z;
        normals[si][pi].set(0, 0, Math.abs(z) > 1e-4 ? Math.sign(z) : 1);
      }
    }
  }
  return normals;
};

const clipPolyAgainstY = (poly: HullVert[], planeY: number, keepAbove: boolean): HullVert[] => {
  const out: HullVert[] = [];
  const inside = (v: HullVert) => (keepAbove ? v.pos.y >= planeY : v.pos.y <= planeY);

  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const currIn = inside(curr);
    const prevIn = inside(prev);

    if (currIn !== prevIn) {
      const dy = curr.pos.y - prev.pos.y;
      const t = Math.abs(dy) > 1e-6 ? (planeY - prev.pos.y) / dy : 0;
      const pos = prev.pos.clone().lerp(curr.pos, t);
      pos.y = planeY;
      const nrm = prev.nrm.clone().lerp(curr.nrm, t);
      if (nrm.lengthSq() > 1e-10) nrm.normalize();
      out.push({ pos, nrm });
    }
    if (currIn) out.push(curr);
  }
  return out;
};

const buildHullBandGeometry = (yMin: number, yMax: number, outwardOffset = 0): THREE.BufferGeometry => {
  const rings = buildHullRings(10);
  const normals = computeRingNormals(rings);
  const ringLen = rings[0].length;
  const positions: number[] = [];
  const uvs: number[] = [];

  const offset = (v: HullVert) => {
    if (outwardOffset === 0) return v.pos;
    return v.pos.clone().addScaledVector(v.nrm, outwardOffset);
  };

  const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    uvs.push(a.x * 0.1, a.y, b.x * 0.1, b.y, c.x * 0.1, c.y);
  };

  for (let si = 0; si < rings.length - 1; si++) {
    const r0 = rings[si];
    const r1 = rings[si + 1];
    const n0 = normals[si];
    const n1 = normals[si + 1];
    for (let pi = 0; pi < ringLen - 1; pi++) {
      const quad: HullVert[] = [
        { pos: r0[pi], nrm: n0[pi] },
        { pos: r1[pi], nrm: n1[pi] },
        { pos: r1[pi + 1], nrm: n1[pi + 1] },
        { pos: r0[pi + 1], nrm: n0[pi + 1] },
      ];
      let clipped = clipPolyAgainstY(quad, yMin, true);
      if (clipped.length < 3) continue;
      clipped = clipPolyAgainstY(clipped, yMax, false);
      if (clipped.length < 3) continue;

      const v0 = offset(clipped[0]);
      for (let i = 1; i < clipped.length - 1; i++) {
        pushTri(v0, offset(clipped[i]), offset(clipped[i + 1]));
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
};

const buildSolidHullGeometry = (): THREE.BufferGeometry => {
  const rings = HULL_SECTIONS.map((s) => sampleRing(s, 10));
  const ringLen = rings[0].length;
  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    uvs.push(a.x * 0.08 + 0.5, a.y * 0.5, b.x * 0.08 + 0.5, b.y * 0.5, c.x * 0.08 + 0.5, c.y * 0.5);
  };

  for (let si = 0; si < rings.length - 1; si++) {
    const r0 = rings[si];
    const r1 = rings[si + 1];
    for (let pi = 0; pi < ringLen - 1; pi++) {
      pushTri(r0[pi], r1[pi], r1[pi + 1]);
      pushTri(r0[pi], r1[pi + 1], r0[pi + 1]);
    }
    const port0 = r0[0];
    const stbd0 = r0[ringLen - 1];
    const port1 = r1[0];
    const stbd1 = r1[ringLen - 1];
    pushTri(port0, stbd0, stbd1);
    pushTri(port0, stbd1, port1);
  }

  const sternRing = rings[0];
  const sternCenter = new THREE.Vector3(HULL_SECTIONS[0].x, (HULL_SECTIONS[0].bilgeY + HULL_SECTIONS[0].deckY) * 0.5, 0);
  for (let pi = 0; pi < ringLen - 1; pi++) {
    pushTri(sternCenter, sternRing[pi + 1], sternRing[pi]);
  }
  pushTri(sternCenter, sternRing[0], sternRing[ringLen - 1]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
};

const createCorrugationBump = (): THREE.CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x += 8) {
      const grad = ctx.createLinearGradient(x, 0, x + 8, 0);
      grad.addColorStop(0, "#404040");
      grad.addColorStop(0.22, "#e8e8e8");
      grad.addColorStop(0.55, "#eaeaea");
      grad.addColorStop(0.78, "#454545");
      grad.addColorStop(1, "#383838");
      ctx.fillStyle = grad;
      ctx.fillRect(x, 6, 8, canvas.height - 12);
    }
    ctx.strokeStyle = "#f2f2f2";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(1, 1);
  tex.needsUpdate = true;
  return tex;
};

const createWindowTexture = (): THREE.CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#121a15";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cols = 10;
    const gap = 10;
    const winW = (canvas.width - gap * (cols + 1)) / cols;
    for (let i = 0; i < cols; i++) {
      const lit = i === 2 || i === 5 || i === 7 || i === 8;
      ctx.fillStyle = lit ? "#ffe5a8" : "#1c2822";
      ctx.fillRect(gap + i * (winW + gap), 16, winW, 30);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

export const buildContainerVessel = (): THREE.Object3D => {
  const root = new THREE.Group();
  root.name = "tangier-container-vessel";

  const bump = createCorrugationBump();
  const windowTex = createWindowTexture();

  const hullDark = new THREE.MeshPhysicalMaterial({
    name: "hull-upper",
    color: "#1a261e",
    metalness: 0.42,
    roughness: 0.3,
    clearcoat: 0.62,
    clearcoatRoughness: 0.14,
    side: THREE.DoubleSide,
  });

  const hullLower = new THREE.MeshPhysicalMaterial({
    name: "hull-lower",
    color: "#3b2321",
    metalness: 0.25,
    roughness: 0.56,
    clearcoat: 0.22,
    side: THREE.DoubleSide,
  });

  const accentStripe = new THREE.MeshPhysicalMaterial({
    name: "accent-livery",
    color: "#c6f19d",
    metalness: 0.2,
    roughness: 0.26,
    clearcoat: 0.8,
    emissive: "#c6f19d",
    emissiveIntensity: 0.16,
    side: THREE.DoubleSide,
  });

  const deckMat = new THREE.MeshStandardMaterial({
    name: "deck",
    color: "#2b352f",
    metalness: 0.35,
    roughness: 0.68,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    name: "steel",
    color: "#5f6a63",
    metalness: 0.85,
    roughness: 0.28,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    name: "chrome",
    color: "#d9deda",
    metalness: 1,
    roughness: 0.12,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    name: "brass",
    color: "#c79f56",
    metalness: 0.92,
    roughness: 0.22,
  });

  const bridgeWhite = new THREE.MeshPhysicalMaterial({
    name: "superstructure",
    color: "#eceee9",
    metalness: 0.12,
    roughness: 0.32,
    clearcoat: 0.48,
    clearcoatRoughness: 0.18,
  });

  const bridgeGlass = new THREE.MeshPhysicalMaterial({
    name: "bridge-glass",
    color: "#09110d",
    metalness: 0.35,
    roughness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  });

  const windowStripMat = new THREE.MeshStandardMaterial({
    name: "cabin-windows",
    map: windowTex,
    emissiveMap: windowTex,
    emissive: "#ffdda0",
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.3,
  });

  const navPort = new THREE.MeshStandardMaterial({
    color: "#ff3d3d",
    emissive: "#ff2d2d",
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const navStarboard = new THREE.MeshStandardMaterial({
    color: "#4dff88",
    emissive: "#38f074",
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const navMast = new THREE.MeshStandardMaterial({
    color: "#fff8df",
    emissive: "#fff4cc",
    emissiveIntensity: 2.5,
    roughness: 0.15,
  });

  const lifeboatMat = new THREE.MeshPhysicalMaterial({
    color: "#d96c34",
    metalness: 0.15,
    roughness: 0.28,
    clearcoat: 0.7,
  });

  const makeContainerMat = (color: string, metalness = 0.28, roughness = 0.38) =>
    new THREE.MeshPhysicalMaterial({
      name: `container-${color}`,
      color,
      metalness,
      roughness,
      bumpMap: bump,
      bumpScale: 0.032,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    });

  const containerMats = [
    makeContainerMat("#e6e8e3", 0.2, 0.38),
    makeContainerMat("#243629", 0.34, 0.36),
    makeContainerMat("#3f5c49", 0.3, 0.4),
    makeContainerMat("#8a958e", 0.52, 0.32),
    makeContainerMat("#c6f19d", 0.22, 0.3),
    makeContainerMat("#1d2922", 0.38, 0.34),
  ];

  const box = new THREE.BoxGeometry(1, 1, 1);

  const hullGroup = new THREE.Group();
  hullGroup.name = "part-hull";

  const solidHull = new THREE.Mesh(buildSolidHullGeometry(), hullDark);
  hullGroup.add(solidHull);

  const lowerBoot = new THREE.Mesh(buildHullBandGeometry(0.0, WATERLINE_Y + 0.04, 0.008), hullLower);
  hullGroup.add(lowerBoot);

  const liveryBand = new THREE.Mesh(buildHullBandGeometry(WATERLINE_Y + 0.06, WATERLINE_Y + 0.16, 0.016), accentStripe);
  hullGroup.add(liveryBand);

  const upperDeckPlate = new THREE.Mesh(box, deckMat);
  upperDeckPlate.position.set(-0.3, DECK_Y + 0.015, 0);
  upperDeckPlate.scale.set(10.6, 0.04, BEAM - 0.18);
  hullGroup.add(upperDeckPlate);

  const bulbousGeo = new THREE.SphereGeometry(0.32, 24, 16);
  bulbousGeo.scale(2.3, 0.92, 0.72);
  const bulb = new THREE.Mesh(bulbousGeo, hullLower);
  bulb.position.set(5.98, 0.31, 0);
  hullGroup.add(bulb);

  const deckEdgeRailGeo = new THREE.BoxGeometry(1, 1, 1);
  [1, -1].forEach((side) => {
    const gunwale = new THREE.Mesh(deckEdgeRailGeo, hullDark);
    gunwale.position.set(-0.4, DECK_Y + 0.1, side * (BEAM / 2 - 0.02));
    gunwale.scale.set(10.1, 0.16, 0.08);
    hullGroup.add(gunwale);

    const gunwaleTrim = new THREE.Mesh(deckEdgeRailGeo, accentStripe);
    gunwaleTrim.position.set(-0.4, DECK_Y + 0.185, side * (BEAM / 2 - 0.02));
    gunwaleTrim.scale.set(10.1, 0.025, 0.09);
    hullGroup.add(gunwaleTrim);

    const anchorStem = new THREE.Mesh(box, steelMat);
    anchorStem.position.set(5.32, 1.06, side * 0.72);
    anchorStem.rotation.set(0, side * 0.48, -0.18);
    anchorStem.scale.set(0.12, 0.24, 0.06);
    hullGroup.add(anchorStem);

    const anchorFluke = new THREE.Mesh(box, steelMat);
    anchorFluke.position.set(5.32, 0.94, side * 0.72);
    anchorFluke.rotation.set(0, side * 0.48, 0);
    anchorFluke.scale.set(0.24, 0.08, 0.07);
    hullGroup.add(anchorFluke);
  });

  const forecastle = new THREE.Mesh(box, hullDark);
  forecastle.position.set(4.92, 1.44, 0);
  forecastle.scale.set(1.5, 0.28, 1.55);
  hullGroup.add(forecastle);

  const rudder = new THREE.Mesh(box, hullLower);
  rudder.position.set(-5.95, 0.36, 0);
  rudder.scale.set(0.42, 0.52, 0.08);
  hullGroup.add(rudder);

  const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 16).rotateZ(Math.PI / 2), brassMat);
  propHub.position.set(-5.58, 0.28, 0);
  hullGroup.add(propHub);
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.11), brassMat);
    const ang = (b / 5) * Math.PI * 2;
    blade.position.set(-5.58, 0.28 + Math.cos(ang) * 0.15, Math.sin(ang) * 0.15);
    blade.rotation.set(ang, 0.42, 0);
    hullGroup.add(blade);
  }

  root.add(hullGroup);

  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = "part-bridge";
  const BX = -2.45;

  const tiers: { y: number; h: number; w: number; l: number; win?: boolean }[] = [
    { y: DECK_Y + 0.38, h: 0.72, w: 2.38, l: 1.52 },
    { y: DECK_Y + 0.94, h: 0.44, w: 2.3, l: 1.38, win: true },
    { y: DECK_Y + 1.34, h: 0.4, w: 2.22, l: 1.28, win: true },
    { y: DECK_Y + 1.72, h: 0.38, w: 2.12, l: 1.18, win: true },
    { y: DECK_Y + 2.08, h: 0.38, w: 2.04, l: 1.08 },
  ];

  tiers.forEach((tier) => {
    const block = new THREE.Mesh(box, bridgeWhite);
    block.position.set(BX, tier.y, 0);
    block.scale.set(tier.l, tier.h, tier.w);
    bridgeGroup.add(block);

    if (tier.win) {
      const stripFront = new THREE.Mesh(box, windowStripMat);
      stripFront.position.set(BX + tier.l * 0.5 + 0.008, tier.y + 0.02, 0);
      stripFront.scale.set(0.015, tier.h * 0.38, tier.w * 0.88);
      bridgeGroup.add(stripFront);

      [1, -1].forEach((side) => {
        const stripSide = new THREE.Mesh(box, windowStripMat);
        stripSide.position.set(BX, tier.y + 0.02, side * (tier.w * 0.5 + 0.008));
        stripSide.scale.set(tier.l * 0.76, tier.h * 0.38, 0.015);
        bridgeGroup.add(stripSide);
      });
    }
  });

  const bridgeDeckY = DECK_Y + 2.4;
  const wheelhouse = new THREE.Mesh(box, bridgeWhite);
  wheelhouse.position.set(BX + 0.08, bridgeDeckY, 0);
  wheelhouse.scale.set(0.98, 0.34, 3.06);
  bridgeGroup.add(wheelhouse);

  const glassBand = new THREE.Mesh(box, bridgeGlass);
  glassBand.position.set(BX + 0.14, bridgeDeckY + 0.04, 0);
  glassBand.scale.set(0.92, 0.19, 3.1);
  bridgeGroup.add(glassBand);

  const visor = new THREE.Mesh(box, hullDark);
  visor.position.set(BX + 0.12, bridgeDeckY + 0.2, 0);
  visor.scale.set(1.12, 0.06, 3.22);
  bridgeGroup.add(visor);

  [1, -1].forEach((side) => {
    const wingSupport = new THREE.Mesh(box, bridgeWhite);
    wingSupport.position.set(BX + 0.08, bridgeDeckY - 0.26, side * 1.32);
    wingSupport.rotation.x = side * 0.52;
    wingSupport.scale.set(0.4, 0.07, 0.58);
    bridgeGroup.add(wingSupport);

    const wingTipLight = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), side > 0 ? navStarboard : navPort);
    wingTipLight.position.set(BX + 0.24, bridgeDeckY + 0.23, side * 1.56);
    bridgeGroup.add(wingTipLight);

    const lifeboat = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 12).rotateZ(Math.PI / 2), lifeboatMat);
    lifeboat.position.set(BX - 0.08, DECK_Y + 0.9, side * 1.24);
    bridgeGroup.add(lifeboat);

    const davit = new THREE.Mesh(box, steelMat);
    davit.position.set(BX - 0.08, DECK_Y + 0.98, side * 1.15);
    davit.scale.set(0.44, 0.06, 0.22);
    bridgeGroup.add(davit);
  });

  const funnelBase = new THREE.Mesh(box, hullDark);
  funnelBase.position.set(BX - 0.88, DECK_Y + 1.98, 0);
  funnelBase.rotation.z = 0.12;
  funnelBase.scale.set(0.86, 1.38, 0.94);
  bridgeGroup.add(funnelBase);

  const funnelAccent = new THREE.Mesh(box, accentStripe);
  funnelAccent.position.set(BX - 0.9, DECK_Y + 2.28, 0);
  funnelAccent.rotation.z = 0.12;
  funnelAccent.scale.set(0.89, 0.22, 0.97);
  bridgeGroup.add(funnelAccent);

  [-0.22, 0.22].forEach((z) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.44, 16), chromeMat);
    pipe.position.set(BX - 0.98, DECK_Y + 2.78, z);
    bridgeGroup.add(pipe);
  });

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.065, 1.48, 12), bridgeWhite);
  mast.position.set(BX + 0.08, bridgeDeckY + 0.94, 0);
  bridgeGroup.add(mast);

  const crossArm = new THREE.Mesh(box, chromeMat);
  crossArm.position.set(BX + 0.08, bridgeDeckY + 1.16, 0);
  crossArm.scale.set(0.04, 0.04, 0.96);
  bridgeGroup.add(crossArm);

  const radarBar = new THREE.Mesh(box, bridgeWhite);
  radarBar.position.set(BX + 0.16, bridgeDeckY + 0.9, 0);
  radarBar.scale.set(0.09, 0.05, 0.68);
  bridgeGroup.add(radarBar);

  const mastBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), navMast);
  mastBeacon.position.set(BX + 0.08, bridgeDeckY + 1.72, 0);
  bridgeGroup.add(mastBeacon);

  [-0.58, 0.58].forEach((z) => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), bridgeWhite);
    dome.position.set(BX - 0.02, bridgeDeckY + 0.34, z);
    bridgeGroup.add(dome);
  });

  root.add(bridgeGroup);

  const cargoGroup = new THREE.Group();
  cargoGroup.name = "part-cargo";

  const CW = 0.37;
  const CH = 0.33;
  const CL = 1.06;
  const GAP_Z = 0.032;
  const GAP_Y = 0.016;
  const GAP_X = 0.16;
  const ROWS = 6;

  const bays: { x: number; heights: number[] }[] = [
    { x: -4.95, heights: [2, 3, 3, 3, 2, 2] },
    { x: -3.72, heights: [2, 3, 4, 3, 3, 2] },
    { x: -0.95, heights: [3, 4, 4, 4, 4, 3] },
    { x: 0.28, heights: [3, 4, 5, 4, 4, 3] },
    { x: 1.51, heights: [2, 3, 4, 4, 3, 2] },
    { x: 2.74, heights: [2, 3, 3, 3, 2, 2] },
    { x: 3.97, heights: [1, 2, 2, 2, 2, 1] },
  ];

  const cGeo = new THREE.BoxGeometry(CL, CH, CW);
  const hatchBaseMat = new THREE.MeshStandardMaterial({ color: "#1c241f", metalness: 0.5, roughness: 0.62 });

  const pickColorIndex = (bayIdx: number, row: number, tier: number) => {
    const hash = (bayIdx * 17 + row * 31 + tier * 13) % 19;
    if (hash === 0 || hash === 11) return 4;
    if (hash % 5 === 0) return 0;
    if (hash % 4 === 1) return 2;
    if (hash % 3 === 0) return 3;
    if (hash % 2 === 0) return 1;
    return 5;
  };

  bays.forEach((bay, bayIdx) => {
    const hatch = new THREE.Mesh(box, hatchBaseMat);
    hatch.position.set(bay.x, DECK_Y + 0.08, 0);
    hatch.scale.set(CL + 0.04, 0.14, BEAM - 0.34);
    cargoGroup.add(hatch);

    for (let r = 0; r < ROWS; r++) {
      const z = (r - (ROWS - 1) / 2) * (CW + GAP_Z);
      const count = bay.heights[r];
      for (let t = 0; t < count; t++) {
        const y = DECK_Y + 0.15 + CH * 0.5 + t * (CH + GAP_Y);
        const mesh = new THREE.Mesh(cGeo, containerMats[pickColorIndex(bayIdx, r, t)]);
        mesh.position.set(bay.x, y, z);
        cargoGroup.add(mesh);
      }
    }

    if (bayIdx === 1 || bayIdx === 3 || bayIdx === 5) {
      const bridgeX = bay.x + CL * 0.5 + GAP_X * 0.5;
      const lashing = new THREE.Mesh(box, steelMat);
      lashing.position.set(bridgeX, DECK_Y + 0.72, 0);
      lashing.scale.set(0.05, 0.05, BEAM - 0.28);
      cargoGroup.add(lashing);

      [1, -1].forEach((side) => {
        const post = new THREE.Mesh(box, steelMat);
        post.position.set(bridgeX, DECK_Y + 0.44, side * (BEAM * 0.5 - 0.14));
        post.scale.set(0.05, 0.62, 0.05);
        cargoGroup.add(post);
      });
    }
  });

  const cranePositions = [-0.33, 2.12];
  cranePositions.forEach((cx) => {
    const crane = new THREE.Group();
    crane.position.set(cx, DECK_Y + 0.1, 0);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.35, 16), bridgeWhite);
    pedestal.position.y = 0.675;
    crane.add(pedestal);
    const turret = new THREE.Mesh(box, accentStripe);
    turret.position.set(0, 1.38, 0);
    turret.scale.set(0.28, 0.24, 0.24);
    crane.add(turret);
    const boom = new THREE.Mesh(box, bridgeWhite);
    boom.position.set(0.56, 1.62, 0);
    boom.rotation.z = 0.36;
    boom.scale.set(1.22, 0.08, 0.09);
    crane.add(boom);
    cargoGroup.add(crane);
  });

  root.add(cargoGroup);

  return root;
};
