import * as THREE from 'three';
import { EnvironmentTheme } from '../types';

export interface RoadChunkData {
  group: THREE.Group;
  theme: EnvironmentTheme;
  length: number;
}

// Cached reusable road asphalt textures & materials
const roadMatCache = new Map<string, THREE.Material>();

function createAsphaltTexture(baseColorHex: string, streakHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical speed streaks & asphalt grain
  ctx.fillStyle = streakHex;
  for (let i = 0; i < 60; i++) {
    const x = (i * 47) % 256;
    const y = (i * 83) % 256;
    const w = 1 + (i % 3);
    const h = 14 + (i % 24);
    ctx.globalAlpha = 0.08 + (i % 4) * 0.03;
    ctx.fillRect(x, y, w, h);
  }
  ctx.globalAlpha = 1.0;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 16);
  return tex;
}

function getRoadMaterial(
  colorHex: string,
  streakHex: string,
  roughness = 0.55,
  metalness = 0.12
): THREE.MeshStandardMaterial {
  const key = `road_${colorHex}_${roughness}_${metalness}`;
  if (!roadMatCache.has(key)) {
    const tex = createAsphaltTexture(colorHex, streakHex);
    roadMatCache.set(
      key,
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        roughness,
        metalness,
      })
    );
  }
  return roadMatCache.get(key) as THREE.MeshStandardMaterial;
}

// Materials for guardrails, curbs, signs, lights, modern blue/cyan skyline towers
const metalGuardrailMat = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  metalness: 0.85,
  roughness: 0.22,
});
const guardrailPostMat = new THREE.MeshStandardMaterial({
  color: 0x64748b,
  metalness: 0.88,
  roughness: 0.28,
});
const concreteBarrierMat = new THREE.MeshStandardMaterial({
  color: 0x94a3b8,
  roughness: 0.65,
  metalness: 0.15,
});
const arcadeBlueBarrierMat = new THREE.MeshStandardMaterial({
  color: 0x1d4ed8,
  roughness: 0.35,
  metalness: 0.3,
});
const curbMat = new THREE.MeshStandardMaterial({
  color: 0x475569,
  roughness: 0.7,
});
const sidewalkMat = new THREE.MeshStandardMaterial({
  color: 0x64748b,
  roughness: 0.75,
});
const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
const cyanAccentMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
const reflectorOrangeMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
const reflectorWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
const streetlightPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
const streetlightLampMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
const oceanWaterMat = new THREE.MeshStandardMaterial({
  color: 0x0284c7,
  roughness: 0.15,
  metalness: 0.6,
});
const rockMat = new THREE.MeshStandardMaterial({
  color: 0x64748b,
  roughness: 0.9,
  metalness: 0.05,
});
const woodFenceMat = new THREE.MeshStandardMaterial({
  color: 0x854d0e,
  roughness: 0.85,
  metalness: 0.05,
});
const trunkMat = new THREE.MeshStandardMaterial({
  color: 0x5c3412,
  roughness: 0.85,
});
const greenFoliageMat = new THREE.MeshStandardMaterial({
  color: 0x22c55e,
  roughness: 0.7,
});
const darkPineMat = new THREE.MeshStandardMaterial({
  color: 0x16a34a,
  roughness: 0.75,
});
const autumnFoliageMat = new THREE.MeshStandardMaterial({
  color: 0x4ade80,
  roughness: 0.72,
});
const palmLeafMat = new THREE.MeshStandardMaterial({
  color: 0x10b981,
  roughness: 0.65,
});

// Vibrant Blue & Cyan Arcade City Skyline Materials (matching reference image!)
const cityTowerMats = [
  new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.25 }), // Cobalt blue
  new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4, metalness: 0.3 }),   // Bright royal blue
  new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.3 }),   // Azure blue
  new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.42, metalness: 0.25 }), // Vibrant sky cyan-blue
  new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.5, metalness: 0.2 }),   // Deep indigo blue
];
const buildingWindowCyanMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
const buildingNightLitMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

// Canyon Sandstone & Utility Pole Materials
const canyonRockMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
const canyonLedgeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 });
const canyonDarkMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92 });
const utilityPoleMat = new THREE.MeshStandardMaterial({ color: 0x5c3412, roughness: 0.85 });
const pylonSteelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.85 });

/**
 * Creates a detailed, continuous road section with smooth slate-blue arcade asphalt,
 * crisp lane dividers, curbs, stylish illuminated barriers, streetlights, greenery, and vibrant blue city skyline.
 */
export function createRoadChunk(
  theme: EnvironmentTheme,
  roadWidth: number,
  chunkLength: number,
  zPos: number
): THREE.Group {
  const chunkGroup = new THREE.Group();

  // 1. Vibrant Ground & Asphalt Palette
  let groundColor = 0x1e3a8a;
  let asphaltBase = '#343b5c'; // Sleek blue-indigo asphalt (matching reference image!)
  let asphaltStreak = '#47507a';

  if (theme === 'city') {
    groundColor = 0x1e3a8a;
    asphaltBase = '#343b5c';
    asphaltStreak = '#47507a';
  } else if (theme === 'countryside') {
    groundColor = 0x16a34a;
    asphaltBase = '#313647';
    asphaltStreak = '#434a61';
  } else if (theme === 'coastal') {
    groundColor = 0x0ea5e9;
    asphaltBase = '#2f384e';
    asphaltStreak = '#414d69';
  } else if (theme === 'mountain') {
    groundColor = 0x1d4ed8;
    asphaltBase = '#323a52';
    asphaltStreak = '#455070';
  } else if (theme === 'forest') {
    groundColor = 0x15803d;
    asphaltBase = '#2e3546';
    asphaltStreak = '#3f485e';
  } else if (theme === 'desert') {
    groundColor = 0xea580c;
    asphaltBase = '#323544';
    asphaltStreak = '#44485c';
  } else if (theme === 'night') {
    groundColor = 0x0f172a;
    asphaltBase = '#1e2438';
    asphaltStreak = '#2d3552';
  }

  // Extended vibrant ground
  const groundGeo = new THREE.PlaneGeometry(460, chunkLength);
  const groundMat = new THREE.MeshStandardMaterial({
    color: groundColor,
    roughness: 0.85,
  });
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.09, 0);
  groundMesh.receiveShadow = true;
  chunkGroup.add(groundMesh);

  if (theme === 'coastal') {
    const oceanGeo = new THREE.PlaneGeometry(180, chunkLength);
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanWaterMat);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.set(roadWidth / 2 + 95, -0.04, 0);
    chunkGroup.add(oceanMesh);
  }

  // 2. Smooth Procedural Arcade Asphalt Road Deck
  const roadGeo = new THREE.PlaneGeometry(roadWidth, chunkLength);
  const roadMat = getRoadMaterial(asphaltBase, asphaltStreak, 0.55, 0.12);
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, 0);
  roadMesh.receiveShadow = true;
  chunkGroup.add(roadMesh);

  // 3. Raised Sidewalks & Stylish Road Shoulder Curbs
  const curbGeo = new THREE.BoxGeometry(0.65, 0.22, chunkLength);
  const curbLeft = new THREE.Mesh(curbGeo, curbMat);
  curbLeft.position.set(-roadWidth / 2 - 0.32, 0.08, 0);
  curbLeft.receiveShadow = true;
  chunkGroup.add(curbLeft);

  const curbRight = new THREE.Mesh(curbGeo, curbMat);
  curbRight.position.set(roadWidth / 2 + 0.32, 0.08, 0);
  curbRight.receiveShadow = true;
  chunkGroup.add(curbRight);

  // Clean decorative sidewalks along shoulders
  const swGeo = new THREE.BoxGeometry(2.8, 0.12, chunkLength);
  const swLeft = new THREE.Mesh(swGeo, sidewalkMat);
  swLeft.position.set(-roadWidth / 2 - 2.0, 0.03, 0);
  swLeft.receiveShadow = true;
  chunkGroup.add(swLeft);

  const swRight = new THREE.Mesh(swGeo, sidewalkMat);
  swRight.position.set(roadWidth / 2 + 2.0, 0.03, 0);
  swRight.receiveShadow = true;
  chunkGroup.add(swRight);

  // Outer road edge markings (bright crisp lines)
  const edgeLineGeo = new THREE.PlaneGeometry(0.3, chunkLength);
  const edgeLineLeft = new THREE.Mesh(edgeLineGeo, whiteLineMat);
  edgeLineLeft.rotation.x = -Math.PI / 2;
  edgeLineLeft.position.set(-roadWidth / 2 + 0.36, 0.015, 0);
  chunkGroup.add(edgeLineLeft);

  const edgeLineRight = new THREE.Mesh(edgeLineGeo, whiteLineMat);
  edgeLineRight.rotation.x = -Math.PI / 2;
  edgeLineRight.position.set(roadWidth / 2 - 0.36, 0.015, 0);
  chunkGroup.add(edgeLineRight);

  // Center lane divider dashes
  const centerDashGeo = new THREE.PlaneGeometry(0.24, 5.2);
  for (let z = -chunkLength / 2 + 3; z < chunkLength / 2; z += 12) {
    const dash = new THREE.Mesh(centerDashGeo, yellowLineMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.018, z);
    chunkGroup.add(dash);
  }

  // White dashed lane dividers separating the 4 lanes
  const whiteDashGeo = new THREE.PlaneGeometry(0.2, 5.0);
  for (const laneOffset of [-3.95, 3.95]) {
    for (let z = -chunkLength / 2 + 3; z < chunkLength / 2; z += 12) {
      const dash = new THREE.Mesh(whiteDashGeo, whiteLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(laneOffset, 0.018, z);
      chunkGroup.add(dash);
    }
  }

  // Reflective road markers (cat's eyes)
  const studGeo = new THREE.BoxGeometry(0.14, 0.06, 0.22);
  for (let z = -chunkLength / 2 + 6; z < chunkLength / 2; z += 24) {
    const centerStud = new THREE.Mesh(studGeo, yellowLineMat);
    centerStud.position.set(0, 0.03, z);
    chunkGroup.add(centerStud);

    const leftStud = new THREE.Mesh(studGeo, reflectorWhiteMat);
    leftStud.position.set(-roadWidth / 2 + 0.36, 0.03, z);
    chunkGroup.add(leftStud);

    const rightStud = new THREE.Mesh(studGeo, reflectorOrangeMat);
    rightStud.position.set(roadWidth / 2 - 0.36, 0.03, z);
    chunkGroup.add(rightStud);
  }

  // 4. Stylish Roadside Barriers
  buildRoadsideBarriers(chunkGroup, theme, roadWidth, chunkLength);

  // 5. Modern Roadside Streetlights (both sides alternating every 36m)
  for (let z = -chunkLength / 2 + 12; z < chunkLength / 2; z += 36) {
    const leftLight = createStreetlight(true, theme === 'night');
    leftLight.position.set(-roadWidth / 2 - 2.4, 0, z);
    chunkGroup.add(leftLight);

    const rightLight = createStreetlight(false, theme === 'night');
    rightLight.position.set(roadWidth / 2 + 2.4, 0, z + 18);
    chunkGroup.add(rightLight);
  }

  // 6. Vibrant Modern City Skyline + Themed Scenery & Greenery
  populateThemedScenery(chunkGroup, theme, roadWidth, chunkLength);

  chunkGroup.position.z = zPos;
  return chunkGroup;
}

function buildRoadsideBarriers(
  group: THREE.Group,
  theme: EnvironmentTheme,
  roadWidth: number,
  chunkLength: number
) {
  const barrierOffset = roadWidth / 2 + 1.1;

  if (theme === 'city' || theme === 'night') {
    // Stylish modern blue & silver highway barrier with glowing cyan strip
    const baseGeo = new THREE.BoxGeometry(0.45, 0.72, chunkLength);
    const leftBase = new THREE.Mesh(baseGeo, arcadeBlueBarrierMat);
    leftBase.position.set(-barrierOffset, 0.36, 0);
    leftBase.castShadow = true;
    leftBase.receiveShadow = true;
    group.add(leftBase);

    const rightBase = new THREE.Mesh(baseGeo, arcadeBlueBarrierMat);
    rightBase.position.set(barrierOffset, 0.36, 0);
    rightBase.castShadow = true;
    rightBase.receiveShadow = true;
    group.add(rightBase);

    const railGeo = new THREE.BoxGeometry(0.5, 0.14, chunkLength);
    const leftTop = new THREE.Mesh(railGeo, metalGuardrailMat);
    leftTop.position.set(-barrierOffset, 0.76, 0);
    group.add(leftTop);

    const rightTop = new THREE.Mesh(railGeo, metalGuardrailMat);
    rightTop.position.set(barrierOffset, 0.76, 0);
    group.add(rightTop);

    // Bright cyan light trim along top of barrier
    const glowStripGeo = new THREE.BoxGeometry(0.08, 0.08, chunkLength);
    const glowLeft = new THREE.Mesh(glowStripGeo, theme === 'night' ? yellowLineMat : cyanAccentMat);
    glowLeft.position.set(-barrierOffset + 0.24, 0.62, 0);
    group.add(glowLeft);

    const glowRight = new THREE.Mesh(glowStripGeo, theme === 'night' ? yellowLineMat : cyanAccentMat);
    glowRight.position.set(barrierOffset - 0.24, 0.62, 0);
    group.add(glowRight);
  } else if (theme === 'countryside' || theme === 'forest') {
    createWBeamGuardrail(group, -barrierOffset, chunkLength);
    createWBeamGuardrail(group, barrierOffset, chunkLength);
    createRusticWoodFence(group, -roadWidth / 2 - 7.5, chunkLength);
    createRusticWoodFence(group, roadWidth / 2 + 7.5, chunkLength);
  } else if (theme === 'mountain') {
    const rockBarrierGeo = new THREE.BoxGeometry(0.6, 0.85, chunkLength);
    const leftWall = new THREE.Mesh(rockBarrierGeo, concreteBarrierMat);
    leftWall.position.set(-barrierOffset, 0.42, 0);
    leftWall.castShadow = true;
    group.add(leftWall);

    const rightWall = new THREE.Mesh(rockBarrierGeo, concreteBarrierMat);
    rightWall.position.set(barrierOffset, 0.42, 0);
    rightWall.castShadow = true;
    group.add(rightWall);
  } else if (theme === 'coastal') {
    createSeasideRailing(group, -barrierOffset, chunkLength);
    createSeasideRailing(group, barrierOffset, chunkLength);
  } else {
    createWBeamGuardrail(group, -barrierOffset, chunkLength);
    createWBeamGuardrail(group, barrierOffset, chunkLength);
  }
}

function createWBeamGuardrail(group: THREE.Group, xPos: number, length: number) {
  const railGeo = new THREE.BoxGeometry(0.12, 0.36, length);
  const rail = new THREE.Mesh(railGeo, metalGuardrailMat);
  rail.position.set(xPos, 0.64, 0);
  rail.castShadow = true;
  group.add(rail);

  const lowerRailGeo = new THREE.BoxGeometry(0.08, 0.16, length);
  const lowerRail = new THREE.Mesh(lowerRailGeo, metalGuardrailMat);
  lowerRail.position.set(xPos, 0.32, 0);
  group.add(lowerRail);

  const postGeo = new THREE.BoxGeometry(0.16, 0.78, 0.16);
  for (let z = -length / 2 + 2.5; z < length / 2; z += 5) {
    const post = new THREE.Mesh(postGeo, guardrailPostMat);
    post.position.set(xPos, 0.39, z);
    post.castShadow = true;
    group.add(post);

    const markerGeo = new THREE.BoxGeometry(0.04, 0.12, 0.08);
    const marker = new THREE.Mesh(markerGeo, xPos < 0 ? reflectorWhiteMat : reflectorOrangeMat);
    marker.position.set(xPos + (xPos < 0 ? 0.1 : -0.1), 0.64, z);
    group.add(marker);
  }
}

function createRusticWoodFence(group: THREE.Group, xPos: number, length: number) {
  const railGeo = new THREE.CylinderGeometry(0.07, 0.07, length, 5);
  const topRail = new THREE.Mesh(railGeo, woodFenceMat);
  topRail.rotation.x = Math.PI / 2;
  topRail.position.set(xPos, 0.85, 0);
  group.add(topRail);

  const midRail = new THREE.Mesh(railGeo, woodFenceMat);
  midRail.rotation.x = Math.PI / 2;
  midRail.position.set(xPos, 0.45, 0);
  group.add(midRail);

  const postGeo = new THREE.CylinderGeometry(0.1, 0.12, 1.1, 6);
  for (let z = -length / 2 + 3; z < length / 2; z += 6) {
    const post = new THREE.Mesh(postGeo, woodFenceMat);
    post.position.set(xPos, 0.55, z);
    group.add(post);
  }
}

function createSeasideRailing(group: THREE.Group, xPos: number, length: number) {
  const topBarGeo = new THREE.CylinderGeometry(0.06, 0.06, length, 8);
  const topBar = new THREE.Mesh(topBarGeo, metalGuardrailMat);
  topBar.rotation.x = Math.PI / 2;
  topBar.position.set(xPos, 0.95, 0);
  group.add(topBar);

  const midBar = new THREE.Mesh(topBarGeo, metalGuardrailMat);
  midBar.rotation.x = Math.PI / 2;
  midBar.position.set(xPos, 0.55, 0);
  group.add(midBar);

  const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.05, 8);
  for (let z = -length / 2 + 2; z < length / 2; z += 4) {
    const post = new THREE.Mesh(postGeo, metalGuardrailMat);
    post.position.set(xPos, 0.52, z);
    group.add(post);
  }
}

function createStreetlight(leftSide: boolean, isNight: boolean): THREE.Group {
  const poleGroup = new THREE.Group();

  const col = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 7.2, 8),
    streetlightPoleMat
  );
  col.position.y = 3.6;
  col.castShadow = true;
  poleGroup.add(col);

  const arm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 2.6, 6),
    streetlightPoleMat
  );
  arm.rotation.z = leftSide ? -Math.PI / 4 : Math.PI / 4;
  arm.position.set(leftSide ? 0.9 : -0.9, 7.5, 0);
  poleGroup.add(arm);

  const fixture = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.16, 0.35),
    streetlightPoleMat
  );
  fixture.position.set(leftSide ? 1.8 : -1.8, 8.2, 0);
  poleGroup.add(fixture);

  const lamp = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.28),
    isNight ? buildingNightLitMat : streetlightLampMat
  );
  lamp.rotation.x = Math.PI / 2;
  lamp.position.set(leftSide ? 1.8 : -1.8, 8.11, 0);
  poleGroup.add(lamp);

  return poleGroup;
}

/**
 * Populates colorful arcade surroundings: blue/cyan city towers, stylized trees, greenery, and skyline depth.
 */
function populateThemedScenery(
  group: THREE.Group,
  theme: EnvironmentTheme,
  roadWidth: number,
  chunkLength: number
) {
  const offset = roadWidth / 2 + 6;

  if (theme === 'city' || theme === 'night') {
    // Foreground vibrant greenery trees + shrubs lining sidewalks
    for (let z = -chunkLength / 2 + 8; z < chunkLength / 2; z += 22) {
      const treeL = createDeciduousTree(4.6 + Math.random() * 1.4);
      treeL.position.set(-offset + 1.5, 0, z);
      group.add(treeL);

      const treeR = createDeciduousTree(4.6 + Math.random() * 1.4);
      treeR.position.set(offset - 1.5, 0, z + 11);
      group.add(treeR);

      const bushL = createBush();
      bushL.position.set(-offset + 2.2, 0, z + 10);
      group.add(bushL);

      const bushR = createBush();
      bushR.position.set(offset - 2.2, 0, z);
      group.add(bushR);
    }

    // Layered Modern Blue & Cyan City Skyline Buildings (matching reference image!)
    for (let z = -chunkLength / 2 + 12; z < chunkLength / 2; z += 26) {
      // Midground blue/cyan buildings
      const hLeft = 24 + Math.random() * 34;
      const bLeft = createBlueArcadeSkyscraper(hLeft, theme === 'night', false);
      bLeft.position.set(-offset - 12 - Math.random() * 6, 0, z);
      group.add(bLeft);

      const hRight = 22 + Math.random() * 32;
      const bRight = createBlueArcadeSkyscraper(hRight, theme === 'night', false);
      bRight.position.set(offset + 12 + Math.random() * 6, 0, z + 10);
      group.add(bRight);

      // Tall distant skyline backdrop towers for rich depth
      const farLeft = createBlueArcadeSkyscraper(42 + Math.random() * 45, theme === 'night', true);
      farLeft.position.set(-offset - 36 - Math.random() * 14, 0, z + 6);
      group.add(farLeft);

      const farRight = createBlueArcadeSkyscraper(40 + Math.random() * 45, theme === 'night', true);
      farRight.position.set(offset + 36 + Math.random() * 14, 0, z + 18);
      group.add(farRight);
    }
  } else if (theme === 'mountain') {
    for (let z = -chunkLength / 2 + 10; z < chunkLength / 2; z += 22) {
      const rockLeft = createMountainRock(3.5 + Math.random() * 3);
      rockLeft.position.set(-offset - 5, 0, z);
      group.add(rockLeft);

      const treeRight = createPineTree(5.5 + Math.random() * 2.5);
      treeRight.position.set(offset + 4, 0, z + 8);
      group.add(treeRight);
    }
  } else if (theme === 'coastal') {
    for (let z = -chunkLength / 2 + 12; z < chunkLength / 2; z += 24) {
      const palm = createPalmTree();
      palm.position.set(-offset - 3, 0, z);
      group.add(palm);

      const rock = createMountainRock(4 + Math.random() * 3.5);
      rock.position.set(roadWidth / 2 + 45 + Math.random() * 25, -0.4, z);
      group.add(rock);
    }
  } else if (theme === 'desert') {
    for (let z = -chunkLength / 2 + 10; z < chunkLength / 2; z += 24) {
      const cliffLeft = createCanyonMesa(20 + Math.random() * 8, 10 + Math.random() * 6, 22);
      cliffLeft.position.set(-offset - 12 - Math.random() * 4, 0, z);
      group.add(cliffLeft);

      const cliffRight = createCanyonMesa(18 + Math.random() * 8, 9 + Math.random() * 5, 20);
      cliffRight.position.set(offset + 14 + Math.random() * 4, 0, z + 8);
      group.add(cliffRight);

      const pole = createUtilityPole();
      pole.position.set(roadWidth / 2 + 2.8, 0, z);
      group.add(pole);
    }
    const pylon = createTransmissionTower();
    pylon.position.set(-offset - 28, 0, -chunkLength / 4);
    group.add(pylon);
  } else {
    // Countryside & Forest: Rich vibrant greenery + distant city skyline hint
    for (let z = -chunkLength / 2 + 10; z < chunkLength / 2; z += 18) {
      const isPine = Math.random() > 0.5;
      const treeLeft = isPine ? createPineTree(5.2 + Math.random() * 2) : createDeciduousTree(5.2 + Math.random() * 2);
      treeLeft.position.set(-offset - 3 - Math.random() * 5, 0, z);
      group.add(treeLeft);

      const treeRight = isPine ? createDeciduousTree(5.2 + Math.random() * 2) : createPineTree(5.2 + Math.random() * 2);
      treeRight.position.set(offset + 3 + Math.random() * 5, 0, z + 7);
      group.add(treeRight);

      const bush = createBush();
      bush.position.set(-offset - 0.5, 0, z + 9);
      group.add(bush);
    }
  }
}

/**
 * Creates colorful modern blue & cyan arcade skyscraper towers matching the reference image skyline.
 */
function createBlueArcadeSkyscraper(height: number, isNight: boolean, isDistant: boolean): THREE.Group {
  const bGroup = new THREE.Group();
  const width = isDistant ? 16 + Math.random() * 8 : 11 + Math.random() * 5;
  const depth = isDistant ? 16 + Math.random() * 8 : 11 + Math.random() * 5;

  const towerMat = isNight
    ? new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 })
    : cityTowerMats[Math.floor(Math.random() * cityTowerMats.length)];

  const buildingMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    towerMat
  );
  buildingMesh.position.y = height / 2;
  buildingMesh.castShadow = !isDistant;
  buildingMesh.receiveShadow = true;
  bGroup.add(buildingMesh);

  // Rooftop stepped crown
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.72, 2.2, depth * 0.72),
    towerMat
  );
  crown.position.y = height + 1.1;
  bGroup.add(crown);

  // Glowing horizontal cyan window bands
  if (!isDistant) {
    const bandGeo = new THREE.BoxGeometry(width + 0.14, 0.65, depth + 0.14);
    const winMat = isNight ? buildingNightLitMat : buildingWindowCyanMat;
    for (let y = 3.5; y < height - 2; y += 3.6) {
      const band = new THREE.Mesh(bandGeo, winMat);
      band.position.y = y;
      bGroup.add(band);
    }
  }

  return bGroup;
}

function createCanyonMesa(width: number, height: number, depth: number): THREE.Group {
  const mesa = new THREE.Group();

  const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(width, height * 0.45, depth), canyonDarkMat);
  baseMesh.position.y = (height * 0.45) / 2;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  mesa.add(baseMesh);

  const midMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.88, height * 0.35, depth * 0.88),
    canyonRockMat
  );
  midMesh.position.y = height * 0.45 + (height * 0.35) / 2;
  midMesh.castShadow = true;
  midMesh.receiveShadow = true;
  mesa.add(midMesh);

  const capMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.78, height * 0.22, depth * 0.78),
    canyonLedgeMat
  );
  capMesh.position.y = height * 0.8 + (height * 0.22) / 2;
  capMesh.castShadow = true;
  capMesh.receiveShadow = true;
  mesa.add(capMesh);

  return mesa;
}

function createUtilityPole(): THREE.Group {
  const pole = new THREE.Group();
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 9.5, 8), utilityPoleMat);
  col.position.y = 4.75;
  col.castShadow = true;
  pole.add(col);

  const cross = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.16), utilityPoleMat);
  cross.position.set(0, 8.8, 0);
  pole.add(cross);
  return pole;
}

function createTransmissionTower(): THREE.Group {
  const tower = new THREE.Group();
  const legGeo = new THREE.CylinderGeometry(0.14, 0.2, 28, 4);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const x = Math.cos(angle) * 3.5;
    const z = Math.sin(angle) * 3.5;
    const leg = new THREE.Mesh(legGeo, pylonSteelMat);
    leg.position.set(x, 14, z);
    tower.add(leg);
  }
  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.6, 0.6), pylonSteelMat);
  arm1.position.set(0, 22, 0);
  tower.add(arm1);
  return tower;
}

function createDeciduousTree(height: number): THREE.Group {
  const tree = new THREE.Group();
  const trunkHeight = height * 0.42;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.45, trunkHeight, 6),
    trunkMat
  );
  trunk.position.y = trunkHeight / 2;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(height * 0.44, 1),
    greenFoliageMat
  );
  foliage.position.y = trunkHeight + height * 0.34;
  foliage.castShadow = true;
  tree.add(foliage);

  return tree;
}

function createPineTree(height: number): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.4, height * 0.3, 6),
    trunkMat
  );
  trunk.position.y = height * 0.15;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const tier = new THREE.Mesh(
      new THREE.ConeGeometry(2.1 - i * 0.48, height * 0.34, 7),
      darkPineMat
    );
    tier.position.y = height * (0.28 + i * 0.22);
    tier.castShadow = true;
    tree.add(tier);
  }

  return tree;
}

function createPalmTree(): THREE.Group {
  const palm = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 7, 7), trunkMat);
  trunk.position.y = 3.5;
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  palm.add(trunk);

  const fronds = new THREE.Mesh(new THREE.ConeGeometry(3.4, 0.85, 6), palmLeafMat);
  fronds.position.set(0.3, 7.2, 0);
  fronds.castShadow = true;
  palm.add(fronds);

  return palm;
}

function createBush(): THREE.Mesh {
  const bush = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 6, 5),
    autumnFoliageMat
  );
  bush.position.y = 0.55;
  bush.scale.set(1.2, 0.8, 1.2);
  return bush;
}

function createMountainRock(size: number): THREE.Mesh {
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), rockMat);
  rock.position.y = size * 0.6;
  rock.scale.set(1.3, 0.9, 1.1);
  rock.castShadow = true;
  return rock;
}
