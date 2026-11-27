import * as THREE from 'three';

export type TrafficType = 'sports' | 'sedan' | 'suv' | 'pickup' | 'bus' | 'truck' | 'taxi';

export interface TrafficVehicle {
  group: THREE.Group;
  type: TrafficType;
  currentLane: number;
  targetLane: number;
  isChangingLane: boolean;
  laneChangeProgress: number; // 0 to 1
  laneChangeSpeed: number;
  speed: number; // in km/h
  length: number; // bounding length for collision
  width: number; // bounding width
  wheels: THREE.Mesh[];
  leftBlinker?: THREE.Mesh;
  rightBlinker?: THREE.Mesh;
  blinkTimer: number;
  aiTimer: number;
}

// Lane coordinates for 4-lane highway
export const HIGHWAY_LANES = [-5.7, -1.9, 1.9, 5.7];

// Materials for vehicles
const wheelRubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
const wheelRimMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, metalness: 0.92, roughness: 0.16 });
const windowTintMat = new THREE.MeshPhysicalMaterial({
  color: 0x0b1020,
  metalness: 0.88,
  roughness: 0.08,
  clearcoat: 0.9,
});
const headlightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff2424 });
const blinkerMatOff = new THREE.MeshStandardMaterial({ color: 0x78350f });
const blinkerMatOn = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, metalness: 0.95, roughness: 0.1 });
const blackTrimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.7, roughness: 0.25 });

// Vibrant arcade vehicle palette
const TRAFFIC_COLORS = [
  '#ef4444', // Crimson Red
  '#3b82f6', // Electric Blue
  '#10b981', // Emerald Green
  '#f97316', // Sunset Orange
  '#8b5cf6', // Violet
  '#ec4899', // Magenta
  '#f8fafc', // Pearl White
  '#06b6d4', // Sky Cyan
  '#eab308', // Golden Yellow
  '#22c55e', // Lime Green
];

function createTrafficShadowMat(): THREE.MeshBasicMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 64, 6, 32, 64, 30);
  grad.addColorStop(0, 'rgba(5, 8, 22, 0.65)');
  grad.addColorStop(0.7, 'rgba(5, 8, 22, 0.28)');
  grad.addColorStop(1, 'rgba(5, 8, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
}

function createExtrudedProfile(
  pts: [number, number][],
  width: number,
  bevelSize = 0.08
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -width / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

const trafficShadowMat = createTrafficShadowMat();

// Shared sculpted geometries for mobile performance
const sharedTrafficGeos = {
  sportsBody: createExtrudedProfile(
    [
      [-2.15, 0.2],
      [2.15, 0.18],
      [2.26, 0.48],
      [1.0, 0.68],
      [0.3, 1.08],
      [-0.45, 1.1],
      [-1.95, 0.74],
      [-2.18, 0.52],
    ],
    1.62,
    0.1
  ),
  sedanBody: createExtrudedProfile(
    [
      [-2.2, 0.22],
      [2.22, 0.22],
      [2.28, 0.56],
      [1.15, 0.78],
      [0.5, 1.24],
      [-0.8, 1.24],
      [-1.7, 0.82],
      [-2.22, 0.72],
    ],
    1.64,
    0.09
  ),
  suvBody: createExtrudedProfile(
    [
      [-2.3, 0.3],
      [2.3, 0.28],
      [2.38, 0.76],
      [1.25, 0.96],
      [0.65, 1.54],
      [-1.95, 1.54],
      [-2.32, 0.95],
    ],
    1.76,
    0.1
  ),
  shadowPlane: new THREE.PlaneGeometry(2.45, 4.9),
  shadowLarge: new THREE.PlaneGeometry(3.0, 10.4),
  sportsCabinGlass: new THREE.BoxGeometry(1.48, 0.28, 1.75),
  sportsSpoiler: new THREE.BoxGeometry(1.86, 0.06, 0.34),
  sportsEndplate: new THREE.BoxGeometry(0.05, 0.16, 0.38),
  sportsStrut: new THREE.BoxGeometry(0.06, 0.22, 0.14),
  mirror: new THREE.BoxGeometry(0.22, 0.1, 0.14),
  diffuser: new THREE.BoxGeometry(1.88, 0.14, 0.42),
  exhaust: new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10),
  tlHousing: new THREE.BoxGeometry(0.52, 0.14, 0.08),
  tlLed: new THREE.BoxGeometry(0.46, 0.09, 0.04),
  sedanGlass: new THREE.BoxGeometry(1.56, 0.32, 1.9),
  sedanGrill: new THREE.BoxGeometry(1.1, 0.22, 0.1),
  suvGlass: new THREE.BoxGeometry(1.68, 0.42, 2.75),
};

/**
 * Creates realistic composite 3D vehicles (Sports, Sedan, SUV, Pickup, Bus, Heavy Truck, Taxi)
 */
export function createTrafficVehicle(type: TrafficType, colorHex?: string): TrafficVehicle {
  const group = new THREE.Group();
  const color = colorHex || TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];
  const bodyPaintMat = new THREE.MeshPhysicalMaterial({
    color: type === 'taxi' ? '#eab308' : color,
    metalness: 0.55,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });

  const wheels: THREE.Mesh[] = [];
  let length = 4.4;
  let width = 1.9;
  let baseSpeed = 75 + Math.random() * 25;

  let leftBlinker: THREE.Mesh | undefined;
  let rightBlinker: THREE.Mesh | undefined;

  // Ground contact shadow
  const isHeavy = type === 'bus' || type === 'truck';
  const shadowMesh = new THREE.Mesh(
    isHeavy ? sharedTrafficGeos.shadowLarge : sharedTrafficGeos.shadowPlane,
    trafficShadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.025, 0);
  group.add(shadowMesh);

  if (type === 'sports') {
    length = 4.4;
    width = 2.02;
    baseSpeed = 95 + Math.random() * 25;

    const body = new THREE.Mesh(sharedTrafficGeos.sportsBody, bodyPaintMat);
    body.castShadow = true;
    group.add(body);

    const glass = new THREE.Mesh(sharedTrafficGeos.sportsCabinGlass, windowTintMat);
    glass.position.set(0, 0.88, -0.25);
    group.add(glass);

    const mirrorL = new THREE.Mesh(sharedTrafficGeos.mirror, blackTrimMat);
    mirrorL.position.set(-1.02, 0.78, 0.32);
    group.add(mirrorL);
    const mirrorR = new THREE.Mesh(sharedTrafficGeos.mirror, blackTrimMat);
    mirrorR.position.set(1.02, 0.78, 0.32);
    group.add(mirrorR);

    const spoiler = new THREE.Mesh(sharedTrafficGeos.sportsSpoiler, blackTrimMat);
    spoiler.position.set(0, 0.95, -1.92);
    spoiler.castShadow = true;
    group.add(spoiler);

    const endL = new THREE.Mesh(sharedTrafficGeos.sportsEndplate, blackTrimMat);
    endL.position.set(-0.92, 0.92, -1.92);
    group.add(endL);
    const endR = new THREE.Mesh(sharedTrafficGeos.sportsEndplate, blackTrimMat);
    endR.position.set(0.92, 0.92, -1.92);
    group.add(endR);

    const strutL = new THREE.Mesh(sharedTrafficGeos.sportsStrut, blackTrimMat);
    strutL.position.set(-0.5, 0.83, -1.92);
    group.add(strutL);
    const strutR = new THREE.Mesh(sharedTrafficGeos.sportsStrut, blackTrimMat);
    strutR.position.set(0.5, 0.83, -1.92);
    group.add(strutR);

    const diffuser = new THREE.Mesh(sharedTrafficGeos.diffuser, blackTrimMat);
    diffuser.position.set(0, 0.22, -2.06);
    group.add(diffuser);

    const exhL = new THREE.Mesh(sharedTrafficGeos.exhaust, chromeMat);
    exhL.rotation.x = Math.PI / 2;
    exhL.position.set(-0.52, 0.23, -2.22);
    group.add(exhL);
    const exhR = new THREE.Mesh(sharedTrafficGeos.exhaust, chromeMat);
    exhR.rotation.x = Math.PI / 2;
    exhR.position.set(0.52, 0.23, -2.22);
    group.add(exhR);

    const tlHL = new THREE.Mesh(sharedTrafficGeos.tlHousing, blackTrimMat);
    tlHL.position.set(-0.66, 0.52, -2.24);
    group.add(tlHL);
    const tlHR = new THREE.Mesh(sharedTrafficGeos.tlHousing, blackTrimMat);
    tlHR.position.set(0.66, 0.52, -2.24);
    group.add(tlHR);

    const tlLedL = new THREE.Mesh(sharedTrafficGeos.tlLed, taillightMat);
    tlLedL.position.set(-0.66, 0.52, -2.28);
    group.add(tlLedL);
    const tlLedR = new THREE.Mesh(sharedTrafficGeos.tlLed, taillightMat);
    tlLedR.position.set(0.66, 0.52, -2.28);
    group.add(tlLedR);

    addLights(group, 1.98, 4.45, 0.44);
    const blinkers = addBlinkers(group, 1.98, 4.45, 0.44);
    leftBlinker = blinkers.left;
    rightBlinker = blinkers.right;

    addStandardWheels(group, wheels, 0.96, 1.35, 0.38);
  } else if (type === 'sedan' || type === 'taxi') {
    length = 4.55;
    width = 1.94;
    baseSpeed = type === 'taxi' ? 85 + Math.random() * 20 : 78 + Math.random() * 20;

    const body = new THREE.Mesh(sharedTrafficGeos.sedanBody, bodyPaintMat);
    body.castShadow = true;
    group.add(body);

    const glass = new THREE.Mesh(sharedTrafficGeos.sedanGlass, windowTintMat);
    glass.position.set(0, 1.0, -0.15);
    group.add(glass);

    const mirrorL = new THREE.Mesh(sharedTrafficGeos.mirror, blackTrimMat);
    mirrorL.position.set(-0.98, 0.84, 0.38);
    group.add(mirrorL);
    const mirrorR = new THREE.Mesh(sharedTrafficGeos.mirror, blackTrimMat);
    mirrorR.position.set(0.98, 0.84, 0.38);
    group.add(mirrorR);

    const grill = new THREE.Mesh(sharedTrafficGeos.sedanGrill, chromeMat);
    grill.position.set(0, 0.44, 2.3);
    group.add(grill);

    const diffuser = new THREE.Mesh(sharedTrafficGeos.diffuser, blackTrimMat);
    diffuser.position.set(0, 0.24, -2.14);
    group.add(diffuser);

    const tlHL = new THREE.Mesh(sharedTrafficGeos.tlHousing, blackTrimMat);
    tlHL.position.set(-0.62, 0.56, -2.29);
    group.add(tlHL);
    const tlHR = new THREE.Mesh(sharedTrafficGeos.tlHousing, blackTrimMat);
    tlHR.position.set(0.62, 0.56, -2.29);
    group.add(tlHR);

    const tlLedL = new THREE.Mesh(sharedTrafficGeos.tlLed, taillightMat);
    tlLedL.position.set(-0.62, 0.56, -2.33);
    group.add(tlLedL);
    const tlLedR = new THREE.Mesh(sharedTrafficGeos.tlLed, taillightMat);
    tlLedR.position.set(0.62, 0.56, -2.33);
    group.add(tlLedR);

    if (type === 'taxi') {
      const taxiSignMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const signMesh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.36), taxiSignMat);
      signMesh.position.set(0, 1.44, -0.1);
      group.add(signMesh);

      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(1.88, 0.14, 3.0),
        blackTrimMat
      );
      stripe.position.set(0, 0.55, 0);
      group.add(stripe);
    }

    addLights(group, 1.94, 4.6, 0.5);
    const blinkers = addBlinkers(group, 1.94, 4.6, 0.5);
    leftBlinker = blinkers.left;
    rightBlinker = blinkers.right;

    addStandardWheels(group, wheels, 0.96, 1.4, 0.4);
  } else if (type === 'suv') {
    length = 4.8;
    width = 2.08;
    baseSpeed = 72 + Math.random() * 20;

    const body = new THREE.Mesh(sharedTrafficGeos.suvBody, bodyPaintMat);
    body.castShadow = true;
    group.add(body);

    const glass = new THREE.Mesh(sharedTrafficGeos.suvGlass, windowTintMat);
    glass.position.set(0, 1.24, -0.55);
    group.add(glass);

    const grill = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.3, 0.12), chromeMat);
    grill.position.set(0, 0.56, 2.42);
    group.add(grill);

    // Roof rack rails
    const rack1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.4), chromeMat);
    rack1.position.set(-0.68, 1.66, -0.55);
    group.add(rack1);
    const rack2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.4), chromeMat);
    rack2.position.set(0.68, 1.66, -0.55);
    group.add(rack2);

    addLights(group, 2.04, 4.8, 0.65);
    const blinkers = addBlinkers(group, 2.04, 4.8, 0.65);
    leftBlinker = blinkers.left;
    rightBlinker = blinkers.right;

    addStandardWheels(group, wheels, 1.02, 1.5, 0.44);
  } else if (type === 'pickup') {
    length = 5.2;
    width = 2.08;
    baseSpeed = 68 + Math.random() * 20;

    // Sculpted cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 2.6), bodyPaintMat);
    cab.position.set(0, 0.68, 1.2);
    cab.castShadow = true;
    group.add(cab);

    const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.56, 1.65), windowTintMat);
    cabTop.position.set(0, 1.32, 0.9);
    cabTop.castShadow = true;
    group.add(cabTop);

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 1.45), bodyPaintMat);
    roofCap.position.set(0, 1.62, 0.85);
    group.add(roofCap);

    // Open truck bed
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.2, 2.4), blackTrimMat);
    bedFloor.position.set(0, 0.48, -1.3);
    group.add(bedFloor);

    const bedWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 2.4), bodyPaintMat);
    bedWallLeft.position.set(-0.92, 0.72, -1.3);
    group.add(bedWallLeft);
    const bedWallRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 2.4), bodyPaintMat);
    bedWallRight.position.set(0.92, 0.72, -1.3);
    group.add(bedWallRight);
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.52, 0.12), bodyPaintMat);
    tailgate.position.set(0, 0.72, -2.44);
    group.add(tailgate);

    addLights(group, 2.02, 5.1, 0.7);
    const blinkers = addBlinkers(group, 2.02, 5.1, 0.7);
    leftBlinker = blinkers.left;
    rightBlinker = blinkers.right;

    addStandardWheels(group, wheels, 1.04, 1.6, 0.45);
  } else if (type === 'bus') {
    length = 9.5;
    width = 2.46;
    baseSpeed = 54 + Math.random() * 14;

    const busBody = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.35, 9.4), bodyPaintMat);
    busBody.position.y = 1.56;
    busBody.castShadow = true;
    group.add(busBody);

    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.88, 8.5), windowTintMat);
    winStrip.position.set(0, 1.88, 0.1);
    group.add(winStrip);

    const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.18, 0.1), windowTintMat);
    frontWindshield.position.set(0, 1.78, 4.71);
    group.add(frontWindshield);

    const acUnit1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 1.8), chromeMat);
    acUnit1.position.set(0, 2.84, 1.2);
    group.add(acUnit1);
    const acUnit2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 1.8), chromeMat);
    acUnit2.position.set(0, 2.84, -1.8);
    group.add(acUnit2);

    addLights(group, 2.44, 9.4, 0.78);
    const blinkers = addBlinkers(group, 2.44, 9.4, 0.78);
    leftBlinker = blinkers.left;
    rightBlinker = blinkers.right;

    addHeavyWheels(group, wheels, 1.24, [3.2, -2.4, -3.6], 0.5);
  } else if (type === 'truck') {
    length = 10.5;
    width = 2.55;
    baseSpeed = 50 + Math.random() * 14;

    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.15, 2.75), bodyPaintMat);
    cab.position.set(0, 1.55, 3.8);
    cab.castShadow = true;
    group.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.88, 0.1), windowTintMat);
    windshield.position.set(0, 1.86, 5.18);
    group.add(windshield);

    const stackGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8);
    const stackL = new THREE.Mesh(stackGeo, chromeMat);
    stackL.position.set(-1.18, 2.35, 2.4);
    group.add(stackL);
    const stackR = new THREE.Mesh(stackGeo, chromeMat);
    stackR.position.set(1.18, 2.35, 2.4);
    group.add(stackR);

    const containerMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.2,
    });
    const container = new THREE.Mesh(new THREE.BoxGeometry(2.52, 2.55, 7.1), containerMat);
    container.position.set(0, 1.88, -1.4);
    container.castShadow = true;
    group.add(container);

    // Side accent stripe on trailer
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.35, 7.0), bodyPaintMat);
    stripe.position.set(0, 1.85, -1.4);
    group.add(stripe);

    addLights(group, 2.44, 10.4, 0.78, 5.18, -4.96);
    const blinkers = addBlinkers(group, 2.44, 10.4, 0.78, 5.18, -4.96);
    leftBlinker = blinkers.left;
    rightBlinker = blinkers.right;

    addHeavyWheels(group, wheels, 1.28, [3.8, -2.2, -3.5, -4.6], 0.5);
  }

  return {
    group,
    type,
    currentLane: 0,
    targetLane: 0,
    isChangingLane: false,
    laneChangeProgress: 1,
    laneChangeSpeed: 0.02,
    speed: baseSpeed,
    length,
    width,
    wheels,
    leftBlinker,
    rightBlinker,
    blinkTimer: 0,
    aiTimer: 1.5 + Math.random() * 3.5,
  };
}

function addStandardWheels(
  group: THREE.Group,
  wheelsArray: THREE.Mesh[],
  xOffset: number,
  zOffset: number,
  radius: number
) {
  const wheelGeo = new THREE.CylinderGeometry(radius, radius, 0.28, 16);
  const rimGeo = new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, 0.295, 12);
  const positions = [
    [-xOffset, radius, zOffset],
    [xOffset, radius, zOffset],
    [-xOffset, radius, -zOffset],
    [xOffset, radius, -zOffset],
  ];

  positions.forEach((pos) => {
    const wheelGroup = new THREE.Mesh(wheelGeo, wheelRubberMat);
    wheelGroup.rotation.z = Math.PI / 2;
    wheelGroup.position.set(pos[0], pos[1], pos[2]);
    wheelGroup.castShadow = true;

    const rim = new THREE.Mesh(rimGeo, wheelRimMat);
    wheelGroup.add(rim);

    group.add(wheelGroup);
    wheelsArray.push(wheelGroup);
  });
}

function addHeavyWheels(
  group: THREE.Group,
  wheelsArray: THREE.Mesh[],
  xOffset: number,
  zOffsets: number[],
  radius: number
) {
  const wheelGeo = new THREE.CylinderGeometry(radius, radius, 0.34, 14);
  const rimGeo = new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, 0.355, 10);
  zOffsets.forEach((z) => {
    [-xOffset, xOffset].forEach((x) => {
      const w = new THREE.Mesh(wheelGeo, wheelRubberMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(x, radius, z);
      w.castShadow = true;
      w.add(new THREE.Mesh(rimGeo, wheelRimMat));
      group.add(w);
      wheelsArray.push(w);
    });
  });
}

function addLights(
  group: THREE.Group,
  width: number,
  length: number,
  y: number,
  frontZOverride?: number,
  rearZOverride?: number
) {
  const fz = frontZOverride !== undefined ? frontZOverride : length / 2 + 0.02;
  const rz = rearZOverride !== undefined ? rearZOverride : -length / 2 - 0.02;
  const x = width / 2 - 0.32;

  const hlGeo = new THREE.BoxGeometry(0.36, 0.14, 0.08);
  const hlL = new THREE.Mesh(hlGeo, headlightMat);
  hlL.position.set(-x, y, fz);
  group.add(hlL);

  const hlR = new THREE.Mesh(hlGeo, headlightMat);
  hlR.position.set(x, y, fz);
  group.add(hlR);

  const tlGeo = new THREE.BoxGeometry(0.36, 0.14, 0.08);
  const tlL = new THREE.Mesh(tlGeo, taillightMat);
  tlL.position.set(-x, y, rz);
  group.add(tlL);

  const tlR = new THREE.Mesh(tlGeo, taillightMat);
  tlR.position.set(x, y, rz);
  group.add(tlR);
}

function addBlinkers(
  group: THREE.Group,
  width: number,
  length: number,
  y: number,
  frontZOverride?: number,
  rearZOverride?: number
) {
  const rz = rearZOverride !== undefined ? rearZOverride : -length / 2 - 0.03;
  const x = width / 2 - 0.15;

  const bGeo = new THREE.BoxGeometry(0.16, 0.12, 0.08);
  const left = new THREE.Mesh(bGeo, blinkerMatOff);
  left.position.set(-x, y, rz);
  group.add(left);

  const right = new THREE.Mesh(bGeo, blinkerMatOff);
  right.position.set(x, y, rz);
  group.add(right);

  return { left, right };
}

/**
 * Updates a traffic vehicle's forward motion, lane change AI, turn signals, and wheel rotation.
 */
export function updateTrafficVehicle(
  vehicle: TrafficVehicle,
  _playerSpeed: number,
  allVehicles: TrafficVehicle[],
  deltaSec: number,
  trafficPaceMultiplier = 1.0
) {
  const effectiveSpeedKmh = vehicle.speed * trafficPaceMultiplier;
  const metersPerSec = effectiveSpeedKmh / 3.6;
  const forwardStep = metersPerSec * deltaSec;
  vehicle.group.position.z -= forwardStep;

  const wheelAngularVel = (metersPerSec / 0.42) * deltaSec;
  vehicle.wheels.forEach((w) => {
    w.rotation.x += wheelAngularVel;
  });

  // Traffic AI: overtake or change lanes naturally
  vehicle.aiTimer -= deltaSec;
  if (!vehicle.isChangingLane && vehicle.aiTimer <= 0) {
    vehicle.aiTimer = 1.2 + Math.random() * 2.2;

    let carAheadBlocked = false;
    for (const other of allVehicles) {
      if (other === vehicle) continue;
      if (Math.abs(other.group.position.x - vehicle.group.position.x) < 1.4) {
        const distanceAhead = other.group.position.z - vehicle.group.position.z;
        if (distanceAhead < 0 && distanceAhead > -30 && other.speed <= vehicle.speed) {
          carAheadBlocked = true;
          break;
        }
      }
    }

    if (carAheadBlocked || Math.random() < 0.42) {
      const currentIdx = HIGHWAY_LANES.findIndex(
        (l) => Math.abs(l - vehicle.group.position.x) < 0.5
      );
      if (currentIdx !== -1) {
        const possibleTargets: number[] = [];
        if (currentIdx > 0) possibleTargets.push(HIGHWAY_LANES[currentIdx - 1]);
        if (currentIdx < HIGHWAY_LANES.length - 1) possibleTargets.push(HIGHWAY_LANES[currentIdx + 1]);

        if (possibleTargets.length > 0) {
          const chosenTarget = possibleTargets[Math.floor(Math.random() * possibleTargets.length)];

          let targetClear = true;
          for (const other of allVehicles) {
            if (other === vehicle) continue;
            if (Math.abs(other.group.position.x - chosenTarget) < 1.5) {
              const dist = Math.abs(other.group.position.z - vehicle.group.position.z);
              if (dist < 16) {
                targetClear = false;
                break;
              }
            }
          }

          if (targetClear) {
            vehicle.isChangingLane = true;
            vehicle.targetLane = chosenTarget;
            vehicle.laneChangeProgress = 0;
            vehicle.laneChangeSpeed = 0.022 + Math.random() * 0.012;
          }
        }
      }
    }
  }

  if (vehicle.isChangingLane) {
    vehicle.laneChangeProgress = Math.min(
      1,
      vehicle.laneChangeProgress + vehicle.laneChangeSpeed * (deltaSec * 60)
    );
    const startX = vehicle.currentLane;
    const targetX = vehicle.targetLane;
    vehicle.group.position.x = THREE.MathUtils.lerp(startX, targetX, vehicle.laneChangeProgress);

    const dir = targetX > startX ? -1 : 1;
    vehicle.group.rotation.y = Math.sin(vehicle.laneChangeProgress * Math.PI) * 0.12 * dir;

    vehicle.blinkTimer += deltaSec * 8;
    const isBlinkingOn = Math.floor(vehicle.blinkTimer) % 2 === 0;
    if (targetX < startX && vehicle.leftBlinker) {
      vehicle.leftBlinker.material = isBlinkingOn ? blinkerMatOn : blinkerMatOff;
    } else if (targetX > startX && vehicle.rightBlinker) {
      vehicle.rightBlinker.material = isBlinkingOn ? blinkerMatOn : blinkerMatOff;
    }

    if (vehicle.laneChangeProgress >= 1) {
      vehicle.isChangingLane = false;
      vehicle.currentLane = vehicle.targetLane;
      vehicle.group.position.x = vehicle.targetLane;
      vehicle.group.rotation.y = 0;
      if (vehicle.leftBlinker) vehicle.leftBlinker.material = blinkerMatOff;
      if (vehicle.rightBlinker) vehicle.rightBlinker.material = blinkerMatOff;
    }
  }
}
