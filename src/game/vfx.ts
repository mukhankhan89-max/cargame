import * as THREE from 'three';

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  baseScale: number;
}

interface SpeedStreak {
  mesh: THREE.Mesh;
  offsetX: number;
  offsetY: number;
  relZ: number;
  speedScale: number;
}

export interface ArcadeVfxSystem {
  update: (params: {
    deltaSec: number;
    playerPos: THREE.Vector3;
    playerSpeed: number;
    isNitro: boolean;
    isDrifting: boolean;
    cameraPos: THREE.Vector3;
  }) => void;
  spawnCoinBurst: (pos: THREE.Vector3) => void;
  spawnCollisionBurst: (pos: THREE.Vector3) => void;
  dispose: () => void;
}

/**
 * Pooled mobile-optimized arcade VFX:
 * - Nitro plasma trails streaming behind exhausts
 * - Tire smoke puffs during sharp turns/drifts
 * - High-speed peripheral speed lines
 * - Coin pickup sparkles & collision spark bursts
 * Zero allocations inside per-frame loop.
 */
export function createArcadeVfx(scene: THREE.Scene, lowQuality: boolean): ArcadeVfxSystem {
  const vfxGroup = new THREE.Group();
  scene.add(vfxGroup);

  const trailCount = lowQuality ? 10 : 18;
  const smokeCount = lowQuality ? 10 : 18;
  const burstCount = lowQuality ? 12 : 20;
  const streakCount = lowQuality ? 12 : 22;

  const sphereGeo = new THREE.SphereGeometry(0.18, 6, 6);
  const trailGeo = new THREE.BoxGeometry(0.14, 0.1, 1.15);
  const sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  const streakGeo = new THREE.BoxGeometry(0.035, 0.035, 4.5);

  const nitroTrailMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
  });
  const smokeMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.45,
  });
  const coinMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.9,
  });
  const crashMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.95,
  });
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
  });

  const trails: Particle[] = [];
  for (let i = 0; i < trailCount; i++) {
    const mesh = new THREE.Mesh(trailGeo, nitroTrailMat);
    mesh.visible = false;
    vfxGroup.add(mesh);
    trails.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.28, baseScale: 1 });
  }

  const smokes: Particle[] = [];
  for (let i = 0; i < smokeCount; i++) {
    const mesh = new THREE.Mesh(sphereGeo, smokeMat);
    mesh.visible = false;
    vfxGroup.add(mesh);
    smokes.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.45, baseScale: 1 });
  }

  const bursts: Particle[] = [];
  for (let i = 0; i < burstCount; i++) {
    const mesh = new THREE.Mesh(sparkGeo, coinMat);
    mesh.visible = false;
    vfxGroup.add(mesh);
    bursts.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.45, baseScale: 1 });
  }

  const streaks: SpeedStreak[] = [];
  for (let i = 0; i < streakCount; i++) {
    const mesh = new THREE.Mesh(streakGeo, streakMat);
    mesh.visible = false;
    vfxGroup.add(mesh);
    const angle = (i / streakCount) * Math.PI * 2;
    const radius = 5.5 + (i % 3) * 1.4;
    streaks.push({
      mesh,
      offsetX: Math.cos(angle) * radius,
      offsetY: Math.max(0.8, Math.sin(angle) * 2.8 + 2.2),
      relZ: -10 - (i / streakCount) * 32,
      speedScale: 0.8 + (i % 4) * 0.25,
    });
  }

  let trailIdx = 0;
  let smokeIdx = 0;
  let burstIdx = 0;
  let trailSpawnAcc = 0;
  let smokeSpawnAcc = 0;

  const spawnBurst = (pos: THREE.Vector3, mat: THREE.MeshBasicMaterial, count: number, speed: number) => {
    for (let i = 0; i < count; i++) {
      const p = bursts[burstIdx];
      burstIdx = (burstIdx + 1) % bursts.length;
      p.mesh.material = mat;
      p.mesh.position.set(pos.x, pos.y + 0.5, pos.z);
      p.vx = (Math.random() - 0.5) * speed;
      p.vy = 2 + Math.random() * (speed * 0.7);
      p.vz = (Math.random() - 0.5) * speed;
      p.life = 0.42;
      p.maxLife = 0.42;
      p.baseScale = 1.2;
      p.mesh.scale.setScalar(1.2);
      p.mesh.visible = true;
    }
  };

  const updateParticleList = (list: Particle[], deltaSec: number, growSmoke = false) => {
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.life <= 0) continue;
      p.life -= deltaSec;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.position.x += p.vx * deltaSec;
      p.mesh.position.y += p.vy * deltaSec;
      p.mesh.position.z += p.vz * deltaSec;
      const ratio = Math.max(0.05, p.life / p.maxLife);
      if (growSmoke) {
        p.mesh.scale.setScalar(p.baseScale * (1.8 - ratio * 0.8));
      } else {
        p.mesh.scale.set(p.baseScale * ratio, p.baseScale * ratio, p.baseScale * (0.6 + ratio * 0.6));
      }
    }
  };

  return {
    update: ({ deltaSec, playerPos, playerSpeed, isNitro, isDrifting, cameraPos }) => {
      // 1. Nitro trail ribbons behind twin exhausts
      if (isNitro && playerSpeed > 25) {
        trailSpawnAcc += deltaSec;
        if (trailSpawnAcc >= 0.028) {
          trailSpawnAcc = 0;
          for (const ex of [-0.56, 0.56]) {
            const p = trails[trailIdx];
            trailIdx = (trailIdx + 1) % trails.length;
            p.mesh.position.set(playerPos.x + ex, 0.24, playerPos.z - 2.65);
            p.vx = (Math.random() - 0.5) * 0.8;
            p.vy = 0.25 + Math.random() * 0.4;
            p.vz = 14 + playerSpeed * 0.1;
            p.life = 0.24;
            p.maxLife = 0.24;
            p.baseScale = 1.05;
            p.mesh.visible = true;
          }
        }
      }

      // 2. Tire drift smoke puffs when steering sharply at speed
      if (isDrifting && playerSpeed > 45) {
        smokeSpawnAcc += deltaSec;
        if (smokeSpawnAcc >= 0.045) {
          smokeSpawnAcc = 0;
          for (const wx of [-1.02, 1.02]) {
            const p = smokes[smokeIdx];
            smokeIdx = (smokeIdx + 1) % smokes.length;
            p.mesh.position.set(playerPos.x + wx, 0.22, playerPos.z - 1.3);
            p.vx = (Math.random() - 0.5) * 1.4;
            p.vy = 0.9 + Math.random() * 0.8;
            p.vz = 5 + Math.random() * 2;
            p.life = 0.42;
            p.maxLife = 0.42;
            p.baseScale = 0.85;
            p.mesh.visible = true;
          }
        }
      }

      // 3. Peripheral speed lines at high velocity (95+ KM/H) or Nitro boost
      const showStreaks = playerSpeed > 95 || (isNitro && playerSpeed > 45);
      if (showStreaks) {
        const intensity = isNitro ? 0.56 : Math.min(0.48, (playerSpeed - 95) / 130);
        streakMat.opacity = intensity;
        for (let i = 0; i < streaks.length; i++) {
          const st = streaks[i];
          st.relZ += (28 + playerSpeed * 0.45) * st.speedScale * deltaSec;
          if (st.relZ > 4) st.relZ = -34 - Math.random() * 10;
          st.mesh.visible = true;
          st.mesh.position.set(cameraPos.x + st.offsetX, st.offsetY, cameraPos.z + st.relZ);
        }
      } else {
        for (let i = 0; i < streaks.length; i++) {
          streaks[i].mesh.visible = false;
        }
      }

      updateParticleList(trails, deltaSec, false);
      updateParticleList(smokes, deltaSec, true);
      updateParticleList(bursts, deltaSec, false);
    },
    spawnCoinBurst: (pos) => spawnBurst(pos, coinMat, lowQuality ? 6 : 10, 9),
    spawnCollisionBurst: (pos) => spawnBurst(pos, crashMat, lowQuality ? 10 : 18, 16),
    dispose: () => {
      sphereGeo.dispose();
      trailGeo.dispose();
      sparkGeo.dispose();
      streakGeo.dispose();
      nitroTrailMat.dispose();
      smokeMat.dispose();
      coinMat.dispose();
      crashMat.dispose();
      streakMat.dispose();
    },
  };
}
