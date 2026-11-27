import * as THREE from 'three';
import { BodyStyle } from '../types';

export interface PlayerCarRig {
  group: THREE.Group;
  wheels: THREE.Group[];
  nitroLeftOuter: THREE.Mesh;
  nitroRightOuter: THREE.Mesh;
  nitroLeftCore: THREE.Mesh;
  nitroRightCore: THREE.Mesh;
  nitroLightL: THREE.PointLight;
  nitroLightR: THREE.PointLight;
  brakeGlowL: THREE.Mesh;
  brakeGlowR: THREE.Mesh;
  brakeMat: THREE.MeshBasicMaterial;
}

/**
 * Generates a glossy two-tone yellow-to-orange gradient CanvasTexture for the iconic arcade hero sports car,
 * or a sleek metallic tone gradient for any selected car color.
 */
function createCarPaintTexture(primaryHex: string, isDefaultYellowOrange: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (isDefaultYellowOrange) {
    // Rich golden-yellow top/rear fading smoothly into vibrant warm orange front/lower nose (matching reference image)
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, '#f97316'); // Vibrant warm orange nose/lower
    grad.addColorStop(0.45, '#fb923c');
    grad.addColorStop(0.7, '#facc15'); // Bright golden yellow hood/top
    grad.addColorStop(1.0, '#fde047');
    ctx.fillStyle = grad;
  } else {
    const base = new THREE.Color(primaryHex);
    const bright = base.clone().offsetHSL(0, 0.05, 0.08);
    const deep = base.clone().offsetHSL(0, 0.05, -0.08);
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, `#${deep.getHexString()}`);
    grad.addColorStop(0.55, `#${base.getHexString()}`);
    grad.addColorStop(1, `#${bright.getHexString()}`);
    ctx.fillStyle = grad;
  }
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial ground contact shadow texture so the car sits firmly on the asphalt.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 128, 12, 64, 128, 62);
  grad.addColorStop(0, 'rgba(6, 10, 24, 0.72)');
  grad.addColorStop(0.65, 'rgba(6, 10, 24, 0.36)');
  grad.addColorStop(1, 'rgba(6, 10, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a sculpted 3D side-profile ExtrudeGeometry for a sleek low-slung sports coupe.
 * Profile lies in Z (length) and Y (height), extruded symmetrically across X (width).
 */
function createCoupeBodyGeometry(style: BodyStyle): THREE.ExtrudeGeometry {
  const isSuv = style === 'suv';
  const isMuscle = style === 'muscle';
  const shape = new THREE.Shape();

  // X in shape -> world Z (front = +2.25, rear = -2.25), Y in shape -> world Y
  if (isSuv) {
    shape.moveTo(-2.2, 0.25);
    shape.lineTo(2.25, 0.25);
    shape.quadraticCurveTo(2.35, 0.45, 2.2, 0.78);
    shape.lineTo(1.2, 0.92);
    shape.lineTo(0.6, 1.48);
    shape.lineTo(-1.7, 1.46);
    shape.lineTo(-2.22, 0.92);
    shape.lineTo(-2.25, 0.35);
    shape.closePath();
  } else if (isMuscle) {
    shape.moveTo(-2.22, 0.2);
    shape.lineTo(2.25, 0.18);
    shape.quadraticCurveTo(2.38, 0.42, 2.25, 0.66);
    shape.lineTo(0.85, 0.76);
    shape.lineTo(0.2, 1.18);
    shape.lineTo(-1.15, 1.16);
    shape.lineTo(-2.1, 0.78);
    shape.lineTo(-2.25, 0.28);
    shape.closePath();
  } else {
    // Sleek low-profile aerodynamic supercar/sports coupe (matching reference image)
    shape.moveTo(-2.22, 0.2);
    shape.lineTo(2.22, 0.17);
    shape.quadraticCurveTo(2.42, 0.32, 2.26, 0.56); // sharp aero nose
    shape.quadraticCurveTo(1.6, 0.72, 0.95, 0.72); // sculpted hood slope
    shape.quadraticCurveTo(0.35, 1.12, -0.25, 1.14); // swept windshield & roof
    shape.quadraticCurveTo(-1.15, 1.12, -2.05, 0.76); // fastback rear deck
    shape.lineTo(-2.26, 0.58);
    shape.lineTo(-2.25, 0.24);
    shape.closePath();
  }

  const extrudeWidth = 1.66;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeWidth,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 3,
    curveSegments: 10,
  });
  // Center along extrusion depth, then rotate so shape X -> world Z and depth -> world X
  geo.translate(0, 0, -extrudeWidth / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a detailed 5-spoke arcade sports wheel with wide rubber tire & machined alloy rim.
 */
function createDetailedWheel(radius = 0.4, width = 0.32): THREE.Group {
  const wheel = new THREE.Group();

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.85,
    metalness: 0.08,
  });
  const rimDarkMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    metalness: 0.85,
    roughness: 0.22,
  });
  const rimSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe4e4e7,
    metalness: 0.95,
    roughness: 0.12,
  });

  // Outer tire
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 20),
    rubberMat
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  wheel.add(tire);

  // Outer machined metallic lip ring
  const lip = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, width + 0.012, 18),
    rimSilverMat
  );
  lip.rotation.z = Math.PI / 2;
  wheel.add(lip);

  // Inner dark recessed barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.63, radius * 0.63, width + 0.018, 16),
    rimDarkMat
  );
  barrel.rotation.z = Math.PI / 2;
  wheel.add(barrel);

  // 5-Spoke star pattern
  const spokeGeo = new THREE.BoxGeometry(width + 0.025, radius * 1.15, 0.075);
  for (let s = 0; s < 5; s++) {
    const spoke = new THREE.Mesh(spokeGeo, rimSilverMat);
    spoke.rotation.x = (s * Math.PI) / 2.5;
    wheel.add(spoke);
  }

  // Center hub cap
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, width + 0.032, 12),
    rimDarkMat
  );
  hub.rotation.z = Math.PI / 2;
  wheel.add(hub);

  return wheel;
}

/**
 * Builds the hero player sports car matching the colorful arcade reference aesthetic:
 * Yellow-orange glossy sculpted bodywork, black hood vent, swept tinted cabin, boomerang side vents,
 * side mirrors, GT rear wing, rear diffuser, twin exhausts, glowing headlights & brake lights, and 5-spoke rims.
 */
export function buildPlayerCar(colorHex: string, bodyStyle: BodyStyle): PlayerCarRig {
  const playerGroup = new THREE.Group();
  const isStarterYellowOrange = colorHex.toLowerCase() === '#facc15' || colorHex.toLowerCase() === '#f97316';

  const paintTex = createCarPaintTexture(colorHex, isStarterYellowOrange);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: isStarterYellowOrange ? 0xffffff : colorHex,
    map: paintTex,
    metalness: 0.45,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const noseAccentMat = new THREE.MeshPhysicalMaterial({
    color: isStarterYellowOrange ? 0xf97316 : colorHex,
    metalness: 0.5,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });

  const carbonTrimMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    metalness: 0.65,
    roughness: 0.28,
  });

  const tintedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1020,
    metalness: 0.9,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f5,
    metalness: 0.95,
    roughness: 0.08,
  });

  // 0. Grounded Contact Shadow Decal directly under car
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 5.15), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, 0.02, 0);
  playerGroup.add(shadowPlane);

  // 1. Sculpted Aerodynamic Coupe Body (ExtrudeGeometry with bevels)
  const mainBody = new THREE.Mesh(createCoupeBodyGeometry(bodyStyle), bodyMat);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  playerGroup.add(mainBody);

  // Sculpted wide fender flares (muscular front & rear arches matching reference car)
  const fenderGeo = new THREE.BoxGeometry(0.22, 0.34, 1.35);
  const archOffsets: [number, number, number][] = [
    [-0.98, 0.44, 1.35],
    [0.98, 0.44, 1.35],
    [-1.0, 0.48, -1.3],
    [1.0, 0.48, -1.3],
  ];
  archOffsets.forEach(([x, y, z], idx) => {
    const fender = new THREE.Mesh(fenderGeo, idx < 2 ? noseAccentMat : bodyMat);
    fender.position.set(x, y, z);
    fender.castShadow = true;
    playerGroup.add(fender);
  });

  // Front sculpted lower bumper & black aerodynamic chin splitter
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.3, 0.5), noseAccentMat);
  frontBumper.position.set(0, 0.36, 2.1);
  frontBumper.castShadow = true;
  playerGroup.add(frontBumper);

  const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.1, 0.42), carbonTrimMat);
  frontSplitter.position.set(0, 0.17, 2.22);
  playerGroup.add(frontSplitter);

  // Signature Black Hood Scoop V-Inlay (matching reference image!)
  const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.05, 1.05), carbonTrimMat);
  hoodVent.position.set(0, 0.69, 1.38);
  hoodVent.rotation.x = 0.12;
  playerGroup.add(hoodVent);

  // Black aerodynamic side skirts & boomerang side intake vents
  const skirtGeo = new THREE.BoxGeometry(0.12, 0.12, 2.3);
  const skirtL = new THREE.Mesh(skirtGeo, carbonTrimMat);
  skirtL.position.set(-0.98, 0.19, 0);
  playerGroup.add(skirtL);
  const skirtR = new THREE.Mesh(skirtGeo, carbonTrimMat);
  skirtR.position.set(0.98, 0.19, 0);
  playerGroup.add(skirtR);

  const sideScoopGeo = new THREE.BoxGeometry(0.08, 0.28, 0.95);
  const sideScoopL = new THREE.Mesh(sideScoopGeo, carbonTrimMat);
  sideScoopL.position.set(-0.96, 0.46, -0.35);
  sideScoopL.rotation.x = -0.18;
  playerGroup.add(sideScoopL);
  const sideScoopR = new THREE.Mesh(sideScoopGeo, carbonTrimMat);
  sideScoopR.position.set(0.96, 0.46, -0.35);
  sideScoopR.rotation.x = -0.18;
  playerGroup.add(sideScoopR);

  // 2. Tinted Wraparound Windshield, Side Glass & Fastback Rear Window
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 0.95), tintedGlassMat);
  windshield.position.set(0, 0.9, 0.35);
  windshield.rotation.x = 0.42;
  playerGroup.add(windshield);

  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.28, 1.55), tintedGlassMat);
  sideGlass.position.set(0, 0.93, -0.35);
  playerGroup.add(sideGlass);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.22, 0.95), tintedGlassMat);
  rearGlass.position.set(0, 0.87, -1.25);
  rearGlass.rotation.x = -0.34;
  playerGroup.add(rearGlass);

  // 3. Detailed Wing Mirrors on Stalks
  const mirrorHousingGeo = new THREE.BoxGeometry(0.24, 0.11, 0.15);
  const mirrorL = new THREE.Mesh(mirrorHousingGeo, carbonTrimMat);
  mirrorL.position.set(-1.04, 0.82, 0.48);
  mirrorL.rotation.z = 0.12;
  mirrorL.castShadow = true;
  playerGroup.add(mirrorL);

  const mirrorR = new THREE.Mesh(mirrorHousingGeo, carbonTrimMat);
  mirrorR.position.set(1.04, 0.82, 0.48);
  mirrorR.rotation.z = -0.12;
  mirrorR.castShadow = true;
  playerGroup.add(mirrorR);

  // 4. Aggressive Headlight Pods with Cyan Projector Lenses (matching reference image)
  const hlPodGeo = new THREE.BoxGeometry(0.48, 0.14, 0.16);
  const hlPodL = new THREE.Mesh(hlPodGeo, carbonTrimMat);
  hlPodL.position.set(-0.68, 0.48, 2.26);
  hlPodL.rotation.y = -0.16;
  playerGroup.add(hlPodL);

  const hlPodR = new THREE.Mesh(hlPodGeo, carbonTrimMat);
  hlPodR.position.set(0.68, 0.48, 2.26);
  hlPodR.rotation.y = 0.16;
  playerGroup.add(hlPodR);

  const lensMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const lensGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10);
  lensGeo.rotateX(Math.PI / 2);
  [-0.76, -0.6, 0.6, 0.76].forEach((lx) => {
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(lx, 0.48, 2.34);
    playerGroup.add(lens);
  });

  // Front license plate bar
  const frontPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.14, 0.05),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  frontPlate.position.set(0, 0.3, 2.36);
  playerGroup.add(frontPlate);

  // 5. Rear GT Wing Spoiler + Endplates + Struts
  const spoilerBlade = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.07, 0.36), carbonTrimMat);
  spoilerBlade.position.set(0, 1.04, -2.02);
  spoilerBlade.castShadow = true;
  playerGroup.add(spoilerBlade);

  const endplateGeo = new THREE.BoxGeometry(0.05, 0.2, 0.42);
  const endplateL = new THREE.Mesh(endplateGeo, carbonTrimMat);
  endplateL.position.set(-0.96, 1.0, -2.02);
  playerGroup.add(endplateL);
  const endplateR = new THREE.Mesh(endplateGeo, carbonTrimMat);
  endplateR.position.set(0.96, 1.0, -2.02);
  playerGroup.add(endplateR);

  const uprightGeo = new THREE.BoxGeometry(0.06, 0.26, 0.14);
  const uprightL = new THREE.Mesh(uprightGeo, carbonTrimMat);
  uprightL.position.set(-0.56, 0.89, -2.02);
  playerGroup.add(uprightL);
  const uprightR = new THREE.Mesh(uprightGeo, carbonTrimMat);
  uprightR.position.set(0.56, 0.89, -2.02);
  playerGroup.add(uprightR);

  // 6. Detailed Rear Fascia, Horizontal LED Brake/Taillights, Diffuser & Dual Chrome Exhausts
  const rearFascia = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.32, 0.24), bodyMat);
  rearFascia.position.set(0, 0.46, -2.22);
  playerGroup.add(rearFascia);

  const plateRecess = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.08), carbonTrimMat);
  plateRecess.position.set(0, 0.46, -2.33);
  playerGroup.add(plateRecess);

  const rearPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  rearPlate.rotation.y = Math.PI;
  rearPlate.position.set(0, 0.46, -2.38);
  playerGroup.add(rearPlate);

  // LED Taillight housings & glowing red strips (brighten on braking)
  const tlHousingGeo = new THREE.BoxGeometry(0.58, 0.16, 0.08);
  const tlHousingL = new THREE.Mesh(tlHousingGeo, carbonTrimMat);
  tlHousingL.position.set(-0.68, 0.56, -2.32);
  playerGroup.add(tlHousingL);
  const tlHousingR = new THREE.Mesh(tlHousingGeo, carbonTrimMat);
  tlHousingR.position.set(0.68, 0.56, -2.32);
  playerGroup.add(tlHousingR);

  const brakeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const tlLedGeo = new THREE.BoxGeometry(0.5, 0.1, 0.04);
  const brakeGlowL = new THREE.Mesh(tlLedGeo, brakeMat);
  brakeGlowL.position.set(-0.68, 0.56, -2.37);
  playerGroup.add(brakeGlowL);
  const brakeGlowR = new THREE.Mesh(tlLedGeo, brakeMat);
  brakeGlowR.position.set(0.68, 0.56, -2.37);
  playerGroup.add(brakeGlowR);

  // Rear diffuser + vertical strakes
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.18, 0.48), carbonTrimMat);
  diffuser.position.set(0, 0.22, -2.14);
  playerGroup.add(diffuser);

  const finGeo = new THREE.BoxGeometry(0.04, 0.14, 0.46);
  for (const fx of [-0.42, -0.14, 0.14, 0.42]) {
    const fin = new THREE.Mesh(finGeo, carbonTrimMat);
    fin.position.set(fx, 0.2, -2.18);
    playerGroup.add(fin);
  }

  // Twin chrome exhausts
  const exhaustGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.34, 14);
  const exhL = new THREE.Mesh(exhaustGeo, chromeMat);
  exhL.rotation.x = Math.PI / 2;
  exhL.position.set(-0.56, 0.24, -2.3);
  playerGroup.add(exhL);
  const exhR = new THREE.Mesh(exhaustGeo, chromeMat);
  exhR.rotation.x = Math.PI / 2;
  exhR.position.set(0.56, 0.24, -2.3);
  playerGroup.add(exhR);

  // 7. Twin Cyan-Blue Nitro Plasma Jets + Exhaust Ground Lights
  const nitroOuterMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });
  const nitroCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const jetOuterGeo = new THREE.ConeGeometry(0.24, 1.45, 10);
  jetOuterGeo.rotateX(-Math.PI / 2);
  jetOuterGeo.translate(0, 0, -0.72);

  const jetCoreGeo = new THREE.ConeGeometry(0.12, 0.92, 8);
  jetCoreGeo.rotateX(-Math.PI / 2);
  jetCoreGeo.translate(0, 0, -0.46);

  const nitroLeftOuter = new THREE.Mesh(jetOuterGeo, nitroOuterMat);
  nitroLeftOuter.position.set(-0.56, 0.24, -2.36);
  playerGroup.add(nitroLeftOuter);

  const nitroLeftCore = new THREE.Mesh(jetCoreGeo, nitroCoreMat);
  nitroLeftCore.position.set(-0.56, 0.24, -2.36);
  playerGroup.add(nitroLeftCore);

  const nitroRightOuter = new THREE.Mesh(jetOuterGeo, nitroOuterMat);
  nitroRightOuter.position.set(0.56, 0.24, -2.36);
  playerGroup.add(nitroRightOuter);

  const nitroRightCore = new THREE.Mesh(jetCoreGeo, nitroCoreMat);
  nitroRightCore.position.set(0.56, 0.24, -2.36);
  playerGroup.add(nitroRightCore);

  const nitroLightL = new THREE.PointLight(0x00d8ff, 2.2, 6);
  nitroLightL.position.set(-0.56, 0.22, -2.6);
  playerGroup.add(nitroLightL);

  const nitroLightR = new THREE.PointLight(0x00d8ff, 2.2, 6);
  nitroLightR.position.set(0.56, 0.22, -2.6);
  playerGroup.add(nitroLightR);

  // 8. Detailed 5-Spoke Alloy Wheels
  const wheels: THREE.Group[] = [];
  const wheelPositions: [number, number, number][] = [
    [-1.02, 0.4, 1.35],
    [1.02, 0.4, 1.35],
    [-1.02, 0.4, -1.3],
    [1.02, 0.4, -1.3],
  ];
  wheelPositions.forEach(([x, y, z]) => {
    const wheel = createDetailedWheel(0.4, 0.32);
    wheel.position.set(x, y, z);
    playerGroup.add(wheel);
    wheels.push(wheel);
  });

  return {
    group: playerGroup,
    wheels,
    nitroLeftOuter,
    nitroRightOuter,
    nitroLeftCore,
    nitroRightCore,
    nitroLightL,
    nitroLightR,
    brakeGlowL,
    brakeGlowR,
    brakeMat,
  };
}
