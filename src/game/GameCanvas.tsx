import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameMode, GameSettings, CarData, CarUpgrades, GameStats, LevelData } from '../types';
import { soundManager } from '../utils/audio';
import { createRoadChunk } from './environment';
import { createTrafficVehicle, updateTrafficVehicle, HIGHWAY_LANES, TrafficVehicle, TrafficType } from './traffic';
import { buildPlayerCar } from './carBuilder';
import { createArcadeVfx } from './vfx';

import { SPEED_PRESETS } from '../utils/storage';

interface GameCanvasProps {
  mode: GameMode;
  level?: LevelData | null;
  car: CarData;
  upgrades: CarUpgrades;
  settings: GameSettings;
  gameState: 'playing' | 'stopped' | 'paused';
  onGameOver: (finalStats: GameStats, earnedCoins: number) => void;
  onVictory: (levelId: number, reward: number, stars: number, distanceDriven?: number) => void;
  onUpdateStats?: (stats: GameStats) => void;
  onSceneReady?: () => void;
  controlsState: {
    steerLeft: boolean;
    steerRight: boolean;
    gas: boolean;
    brake: boolean;
    nitro: boolean;
  };
}

function createSkyDomeTexture(topHex: string, midHex: string, horizonHex: string, glowHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.38, midHex);
  grad.addColorStop(0.54, horizonHex);
  grad.addColorStop(1.0, horizonHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit cyan glow on upper horizon (matching reference image)
  const sunGlow = ctx.createRadialGradient(150, 195, 10, 150, 195, 190);
  sunGlow.addColorStop(0, glowHex);
  sunGlow.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  mode,
  level,
  car,
  upgrades,
  settings,
  gameState,
  onGameOver,
  onVictory,
  onUpdateStats,
  onSceneReady,
  controlsState,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef(controlsState);
  controlsRef.current = controlsState;

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const upgradesRef = useRef(upgrades);
  upgradesRef.current = upgrades;

  const onUpdateStatsRef = useRef(onUpdateStats);
  onUpdateStatsRef.current = onUpdateStats;

  const onSceneReadyRef = useRef(onSceneReady);
  onSceneReadyRef.current = onSceneReady;

  const statsRef = useRef<GameStats>({
    coins: 0,
    score: 0,
    distance: 0,
    speed: 0,
    nitro: 100,
    combo: 1,
    multiplier: 1,
  });

  const onGameOverRef = useRef(onGameOver);
  onGameOverRef.current = onGameOver;
  const onVictoryRef = useRef(onVictory);
  onVictoryRef.current = onVictory;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const quality = settingsRef.current.graphicsQuality;

    // Default to bright modern City Skyline matching reference art style
    const theme = level?.theme || 'city';
    let fogColor = 0x38bdf8;
    let fogDensity = settingsRef.current.weather === 'foggy' ? 0.0055 : 0.0014;
    let skyTex: THREE.CanvasTexture;

    if (theme === 'city') {
      fogColor = 0x38bdf8;
      skyTex = createSkyDomeTexture('#0284c7', '#2563eb', '#60a5fa', 'rgba(186, 230, 253, 0.72)');
    } else if (theme === 'night') {
      fogColor = 0x0f172a;
      fogDensity = 0.0028;
      skyTex = createSkyDomeTexture('#020617', '#0f172a', '#1e3a8a', 'rgba(56, 189, 248, 0.25)');
    } else if (theme === 'desert') {
      fogColor = 0xf59e0b;
      skyTex = createSkyDomeTexture('#0ea5e9', '#fbbf24', '#f59e0b', 'rgba(254, 240, 138, 0.65)');
    } else if (theme === 'coastal') {
      fogColor = 0x38bdf8;
      skyTex = createSkyDomeTexture('#0284c7', '#38bdf8', '#7dd3fc', 'rgba(224, 242, 254, 0.75)');
    } else if (theme === 'mountain') {
      fogColor = 0x60a5fa;
      skyTex = createSkyDomeTexture('#1d4ed8', '#3b82f6', '#93c5fd', 'rgba(224, 242, 254, 0.6)');
    } else {
      fogColor = 0x60a5fa;
      skyTex = createSkyDomeTexture('#0284c7', '#38bdf8', '#93c5fd', 'rgba(224, 242, 254, 0.65)');
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(fogColor, fogDensity);
    scene.background = new THREE.Color(fogColor);

    const getViewportSize = () => ({
      width: Math.max(1, container.clientWidth || window.innerWidth),
      height: Math.max(1, container.clientHeight || window.innerHeight),
    });
    const { width: initW, height: initH } = getViewportSize();
    const initAspect = initW / initH;
    const getResponsiveFov = (aspect: number) => (aspect < 0.85 ? 66 : aspect < 1.1 ? 58 : 54);

    const camera = new THREE.PerspectiveCamera(getResponsiveFov(initAspect), initAspect, 0.1, 1200);
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && quality !== 'low',
      powerPreference: 'high-performance',
    });
    renderer.setSize(initW, initH);
    const maxDpr = isSoftwareGl ? 1 : quality === 'low' ? 1 : quality === 'medium' ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl && quality !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Reflection Environment for crisp metallic & clearcoat car paint
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Bright Vibrant Gradient Sky Dome
    const skyGeo = new THREE.SphereGeometry(620, 20, 14);
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // --- VIBRANT ARCADE LIGHTING RIG ---
    const isNight = theme === 'night';
    const sunLight = new THREE.DirectionalLight(
      isNight ? 0x93c5fd : 0xffffff,
      isNight ? 0.9 : 1.85
    );
    sunLight.position.set(38, 75, 45);
    sunLight.castShadow = !isSoftwareGl && quality !== 'low';
    if (sunLight.castShadow) {
      sunLight.shadow.mapSize.width = quality === 'high' ? 1024 : 512;
      sunLight.shadow.mapSize.height = quality === 'high' ? 1024 : 512;
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 220;
      const d = 32;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);
    scene.add(sunLight.target);

    const hemiLight = new THREE.HemisphereLight(
      isNight ? 0x38bdf8 : 0xbae6fd,
      isNight ? 0x0f172a : 0x334155,
      isNight ? 0.7 : 1.25
    );
    scene.add(hemiLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, isNight ? 0.35 : 0.65);
    scene.add(ambientLight);

    // --- PROCEDURAL ENDLESS ROAD RECYCLING SYSTEM ---
    const roadWidth = 17.5;
    const chunkLength = 160;
    const totalChunks = 6;
    const roadChunks: THREE.Group[] = [];

    for (let i = 0; i < totalChunks; i++) {
      const chunk = createRoadChunk(theme, roadWidth, chunkLength, -i * chunkLength);
      scene.add(chunk);
      roadChunks.push(chunk);
    }

    // --- SCULPTED HERO PLAYER SPORTS CAR (YELLOW-ORANGE ARCADE COUPE) ---
    const playerRig = buildPlayerCar(car.color || '#facc15', car.bodyStyle);
    const playerGroup = playerRig.group;
    playerGroup.position.set(0, 0, 10);
    scene.add(playerGroup);

    // Position camera cleanly behind car immediately
    camera.position.set(0, initAspect < 0.85 ? 2.9 : 2.5, 16);
    camera.lookAt(0, 1.25, -35);

    // --- IMMEDIATE VISIBLE MOVING TRAFFIC POOL ---
    const trafficDensity = level?.trafficDensity || 'medium';
    const maxVehiclesPool =
      trafficDensity === 'low' ? 16 : trafficDensity === 'medium' ? 20 : trafficDensity === 'high' ? 24 : 28;
    // Initial active vehicle count grows progressively as player travels further
    let activeTrafficCap =
      trafficDensity === 'low' ? 11 : trafficDensity === 'medium' ? 14 : trafficDensity === 'high' ? 18 : 22;

    const trafficPool: TrafficVehicle[] = [];
    const vehicleTypes: TrafficType[] = ['sports', 'sedan', 'suv', 'taxi', 'pickup', 'sports', 'bus', 'truck'];
    const starterColors = ['#ef4444', '#f8fafc', '#06b6d4', '#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#eab308'];

    // First 8 vehicles placed directly ahead in camera view with clean lane spacing!
    const immediateSpawns: { laneIdx: number; zOffset: number; type: TrafficType; color: string }[] = [
      { laneIdx: 1, zOffset: 24, type: 'sports', color: '#ef4444' },
      { laneIdx: 2, zOffset: 38, type: 'sedan', color: '#f8fafc' },
      { laneIdx: 0, zOffset: 50, type: 'sports', color: '#06b6d4' },
      { laneIdx: 3, zOffset: 64, type: 'suv', color: '#3b82f6' },
      { laneIdx: 1, zOffset: 80, type: 'taxi', color: '#eab308' },
      { laneIdx: 2, zOffset: 96, type: 'pickup', color: '#10b981' },
      { laneIdx: 0, zOffset: 114, type: 'sedan', color: '#8b5cf6' },
      { laneIdx: 3, zOffset: 132, type: 'bus', color: '#f97316' },
    ];

    for (let i = 0; i < maxVehiclesPool; i++) {
      const preset = immediateSpawns[i];
      const type = preset ? preset.type : vehicleTypes[i % vehicleTypes.length];
      const colorHex = preset ? preset.color : starterColors[i % starterColors.length];
      const vehicle = createTrafficVehicle(type, colorHex);

      const speedBonus = level ? level.id * 1.3 : 0;
      vehicle.speed += speedBonus;

      const lane = preset ? HIGHWAY_LANES[preset.laneIdx] : HIGHWAY_LANES[i % HIGHWAY_LANES.length];
      const initialZ = preset
        ? playerGroup.position.z - preset.zOffset
        : playerGroup.position.z - 150 - (i - immediateSpawns.length) * 20 - Math.random() * 6;

      vehicle.group.position.set(lane, 0, initialZ);
      vehicle.currentLane = lane;
      vehicle.targetLane = lane;
      vehicle.group.visible = i < activeTrafficCap;

      scene.add(vehicle.group);
      trafficPool.push(vehicle);
    }

    // --- COLLECTIBLE COIN PICKUPS ---
    const coins: THREE.Mesh[] = [];
    const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.14, 16);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.92,
      roughness: 0.12,
      emissive: 0xb45309,
    });

    for (let i = 0; i < 8; i++) {
      const coin = new THREE.Mesh(coinGeo, coinMat);
      coin.rotation.x = Math.PI / 2;
      const lane = HIGHWAY_LANES[i % HIGHWAY_LANES.length];
      coin.position.set(lane, 0.88, playerGroup.position.z - 32 - i * 38);
      scene.add(coin);
      coins.push(coin);
    }

    // --- POOLED ARCADE VFX SYSTEM ---
    const vfx = createArcadeVfx(scene, quality === 'low' || isSoftwareGl);

    // --- GAME PHYSICS & MOTION STATE ---
    // Balanced arcade starting speed (~30 KM/H) so road & traffic move smoothly right away
    let playerSpeed = 30;
    let throttleRamp = 0.35;
    let scoreFloat = 0;
    const handlingBase = 6.8 + (car.handling + upgrades.handling * 2) * 0.09;

    let nitro = 100;
    let distance = 0;
    let score = 0;
    let sessionCoins = 0;
    const multiplier = 1;
    let isGameOver = false;
    let cameraShake = 0;
    let prevGameState = gameStateRef.current;

    soundManager.startEngine();
    soundManager.updateEngine(0.16, false);

    const keys: Record<string, boolean> = {};
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') {
        e.preventDefault();
      }
      keys[k] = true;
      keys[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
      keys[e.code] = false;
    };
    const handleWindowBlur = () => {
      Object.keys(keys).forEach((k) => {
        keys[k] = false;
      });
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);

    let animationFrameId = 0;
    let timeoutId = 0;
    let isDisposed = false;
    let lastTime = performance.now();
    let lastStatsEmitTime = 0;
    let readyNotified = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    }

    const scheduleNextFrame = () => {
      if (isDisposed) return;
      if (isSoftwareGl) {
        afterDraw(() => animate(performance.now()));
      } else {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const animate = (currentTime: number) => {
      if (isDisposed) return;

      const deltaMs = Math.min(100, Math.max(1, currentTime - lastTime));
      const deltaSec = deltaMs / 1000;
      lastTime = currentTime;

      const activeSettings = settingsRef.current;
      const activeUpgrades = upgradesRef.current;
      const presetConfig = SPEED_PRESETS[activeSettings.speedPreset || 'normal'];
      const maxSpeedLimit = activeSettings.maxSpeedSetting || presetConfig.maxSpeed;
      const carPotentialMaxSpeed = 155 + (car.speed + activeUpgrades.engine * 5) * 0.85;
      const maxSpeed = Math.min(maxSpeedLimit, carPotentialMaxSpeed);

      // Handle STOPPED or PAUSED state cleanly without resetting score, distance, coins, or positions
      if (gameStateRef.current !== 'playing' || isGameOver) {
        if (gameStateRef.current === 'stopped') {
          if (prevGameState !== 'stopped' || playerSpeed !== 0) {
            playerSpeed = 0;
            throttleRamp = 0;
            soundManager.updateEngine(0, false);
            playerRig.nitroLeftOuter.scale.set(0.12, 0.12, 0.12);
            playerRig.nitroRightOuter.scale.set(0.12, 0.12, 0.12);
            playerRig.nitroLeftCore.scale.set(0.08, 0.08, 0.08);
            playerRig.nitroRightCore.scale.set(0.08, 0.08, 0.08);
            playerRig.nitroLightL.intensity = 0.15;
            playerRig.nitroLightR.intensity = 0.15;
            statsRef.current = {
              coins: sessionCoins,
              score,
              distance,
              speed: 0,
              nitro,
              combo: 1,
              multiplier,
            };
            onUpdateStatsRef.current?.(statsRef.current);
          }
        } else if (gameStateRef.current === 'paused') {
          soundManager.updateEngine(0, false);
        }
        prevGameState = gameStateRef.current;
        renderer.render(scene, camera);
        if (!readyNotified) {
          readyNotified = true;
          onSceneReadyRef.current?.();
        }
        scheduleNextFrame();
        return;
      }

      prevGameState = gameStateRef.current;

      const currentControls = controlsRef.current;
      const steerLeft = keys['arrowleft'] || keys['ArrowLeft'] || keys['a'] || keys['KeyA'] || currentControls.steerLeft;
      const steerRight = keys['arrowright'] || keys['ArrowRight'] || keys['d'] || keys['KeyD'] || currentControls.steerRight;
      const gas = keys['arrowup'] || keys['ArrowUp'] || keys['w'] || keys['KeyW'] || currentControls.gas;
      const brake = keys['arrowdown'] || keys['ArrowDown'] || keys['s'] || keys['KeyS'] || currentControls.brake;
      const isNitro = (keys['shift'] || keys['ShiftLeft'] || keys['ShiftRight'] || currentControls.nitro) && nitro > 0;

      // 1. Balanced Progressive Acceleration (30 KM/H start preserved -> 60 -> 100 -> 150 -> 200+ KM/H, 250+ Nitro)
      const rollingCruiseSpeed = Math.round(30 * Math.min(1.18, Math.max(0.85, presetConfig.accelMultiplier)));
      const nitroMaxSpeed = Math.min(270, Math.max(maxSpeed + 55, maxSpeed * 1.28));
      const targetMaxSpeed = isNitro ? nitroMaxSpeed : maxSpeed;
      const baseAccelPerSec = (20 + (car.acceleration + activeUpgrades.turbo * 3) * 0.16) * presetConfig.accelMultiplier;
      const brakeDecelPerSec = 82 + (car.braking + activeUpgrades.brakes * 4) * 0.55;
      const coastDecelPerSec = 8 + playerSpeed * 0.05;

      if (gas || isNitro) {
        throttleRamp = Math.min(1, throttleRamp + deltaSec * 4.5);
        if (playerSpeed <= targetMaxSpeed) {
          const speedRatio = Math.min(1, playerSpeed / Math.max(1, targetMaxSpeed));
          const torqueCurve = 1.12 - Math.pow(speedRatio, 1.45) * 0.68;
          const nitroBoost = isNitro ? 1.65 : 1.0;
          playerSpeed = Math.min(
            targetMaxSpeed,
            playerSpeed + baseAccelPerSec * throttleRamp * torqueCurve * nitroBoost * deltaSec
          );
        } else {
          // Smooth bleed if Nitro just ended while holding Gas above normal top speed
          playerSpeed = Math.max(
            targetMaxSpeed,
            playerSpeed - (22 + (playerSpeed - targetMaxSpeed) * 1.4) * deltaSec
          );
        }
      } else if (brake) {
        throttleRamp = 0;
        playerSpeed -= brakeDecelPerSec * deltaSec;
      } else {
        throttleRamp = Math.max(0, throttleRamp - deltaSec * 3.5);
        if (playerSpeed > rollingCruiseSpeed) {
          playerSpeed = Math.max(rollingCruiseSpeed, playerSpeed - coastDecelPerSec * deltaSec);
        } else if (playerSpeed < rollingCruiseSpeed) {
          // Smoothly recover back to balanced 30 KM/H rolling pace after releasing brake
          playerSpeed = Math.min(rollingCruiseSpeed, playerSpeed + (baseAccelPerSec * 0.5) * deltaSec);
        }
      }
      playerSpeed = Math.max(0, Math.min(nitroMaxSpeed, playerSpeed));
      playerRig.brakeMat.color.setHex(brake ? 0xff4d4d : 0xdc2626);

      // 2. Nitro Handling
      if (isNitro) {
        nitro = Math.max(0, nitro - 22 * deltaSec);
      } else if (nitro < 100) {
        nitro = Math.min(100, nitro + 4.5 * deltaSec);
      }

      // 3. Smooth Steering & Realistic Body Roll (proportional to movement, allows gentle steering when rolling)
      const steerSpeedFactor = playerSpeed > 1 ? Math.min(1.25, 0.35 + playerSpeed / 95) : 0;
      if (steerLeft && steerSpeedFactor > 0) {
        playerGroup.position.x -= handlingBase * steerSpeedFactor * deltaSec;
        playerGroup.rotation.z = Math.min(0.22, playerGroup.rotation.z + 2.1 * deltaSec);
        playerGroup.rotation.y = Math.min(0.1, playerGroup.rotation.y + 1.3 * deltaSec);
      } else if (steerRight && steerSpeedFactor > 0) {
        playerGroup.position.x += handlingBase * steerSpeedFactor * deltaSec;
        playerGroup.rotation.z = Math.max(-0.22, playerGroup.rotation.z - 2.1 * deltaSec);
        playerGroup.rotation.y = Math.max(-0.1, playerGroup.rotation.y - 1.3 * deltaSec);
      } else {
        playerGroup.rotation.z *= Math.pow(0.08, deltaSec);
        playerGroup.rotation.y *= Math.pow(0.08, deltaSec);
      }

      const roadLimit = roadWidth / 2 - 1.25;
      playerGroup.position.x = Math.max(-roadLimit, Math.min(roadLimit, playerGroup.position.x));

      // 4. Forward Player Movement (True 1:1 Metric: KM/H / 3.6 = meters/second!)
      const metersPerSec = playerSpeed / 3.6;
      const forwardDelta = metersPerSec * deltaSec;
      playerGroup.position.z -= forwardDelta;

      distance += forwardDelta;
      scoreFloat += metersPerSec * 1.8 * multiplier * deltaSec;
      score = Math.floor(scoreFloat);

      // Keep sky dome & directional shadow frustum centered around player
      skyDome.position.set(0, 0, playerGroup.position.z - 60);
      sunLight.position.set(playerGroup.position.x + 36, 75, playerGroup.position.z + 35);
      sunLight.target.position.set(playerGroup.position.x, 0, playerGroup.position.z - 20);

      // 5. Endless Procedural Road Chunk Recycling
      roadChunks.forEach((chunk) => {
        if (chunk.position.z > playerGroup.position.z + chunkLength) {
          let minZ = Infinity;
          roadChunks.forEach((c) => {
            if (c.position.z < minZ) minZ = c.position.z;
          });
          chunk.position.z = minZ - chunkLength;
        }
      });

      // 6. True Wheel Rotation (omega = v / radius)
      const wheelRotDelta = (metersPerSec / 0.4) * deltaSec;
      playerRig.wheels.forEach((w) => {
        w.rotation.x += wheelRotDelta;
      });

      const maxSpeedRef = Math.max(1, maxSpeed);
      soundManager.updateEngine(playerSpeed / maxSpeedRef, isNitro);

      // 7. Check Level Objectives
      if (mode === 'level' && level && distance >= level.targetDistance) {
        isGameOver = true;
        soundManager.stopEngine();
        const stars = sessionCoins >= level.targetCoins ? 3 : distance >= level.targetDistance ? 2 : 1;
        onVictoryRef.current(level.id, level.rewardCoins, stars, distance);
        return;
      }

      // Progressive traffic density increase as player drives further
      const progressTier = Math.floor(distance / 350);
      activeTrafficCap = Math.min(maxVehiclesPool, (trafficDensity === 'low' ? 11 : 14) + progressTier * 2);
      const recycleSpread = Math.max(85, 140 - progressTier * 8);
      // Traffic cruises at natural highway speeds so accelerating to 100-220+ KM/H visibly overtakes cars
      const trafficPace = 0.65 + Math.min(0.28, (playerSpeed / 240) * 0.28);

      // 8. Update Traffic Vehicles Movement & Smart AI
      for (let i = 0; i < trafficPool.length; i++) {
        const vehicle = trafficPool[i];
        if (!vehicle.group.visible) {
          if (i < activeTrafficCap) {
            const newLane = HIGHWAY_LANES[Math.floor(Math.random() * HIGHWAY_LANES.length)];
            vehicle.group.position.set(newLane, 0, playerGroup.position.z - 140 - Math.random() * 80);
            vehicle.currentLane = newLane;
            vehicle.targetLane = newLane;
            vehicle.group.visible = true;
          } else {
            continue;
          }
        }

        updateTrafficVehicle(vehicle, playerSpeed, trafficPool, deltaSec, Math.min(1.15, trafficPace));

        // Recycle traffic vehicles that fall behind camera OR pull back ones that drifted too far ahead at start
        if (vehicle.group.position.z > playerGroup.position.z + 28) {
          const newLane = HIGHWAY_LANES[Math.floor(Math.random() * HIGHWAY_LANES.length)];
          const newZ = playerGroup.position.z - 165 - Math.random() * recycleSpread;

          vehicle.group.position.set(newLane, 0, newZ);
          vehicle.currentLane = newLane;
          vehicle.targetLane = newLane;
          vehicle.isChangingLane = false;
          vehicle.group.rotation.y = 0;

          sessionCoins += 15;
          scoreFloat += 150 * multiplier;
          score = Math.floor(scoreFloat);
        } else if (vehicle.group.position.z < playerGroup.position.z - 250) {
          const newLane = HIGHWAY_LANES[Math.floor(Math.random() * HIGHWAY_LANES.length)];
          vehicle.group.position.set(newLane, 0, playerGroup.position.z - 120 - Math.random() * 85);
          vehicle.currentLane = newLane;
          vehicle.targetLane = newLane;
        }

        // Collision Detection
        const dx = Math.abs(playerGroup.position.x - vehicle.group.position.x);
        const dz = Math.abs(playerGroup.position.z - vehicle.group.position.z);
        const collisionThresholdX = (vehicle.width + 1.95) * 0.43;
        const collisionThresholdZ = (vehicle.length + 4.3) * 0.43;

        if (dx < collisionThresholdX && dz < collisionThresholdZ) {
          vfx.spawnCollisionBurst(playerGroup.position);
          cameraShake = 0.65;
          if (mode !== 'free') {
            isGameOver = true;
            soundManager.playCrash();
            soundManager.stopEngine();
            const earned = Math.round(sessionCoins + distance * 0.25);
            onGameOverRef.current(
              {
                coins: sessionCoins,
                score,
                distance,
                speed: playerSpeed,
                nitro,
                combo: 1,
                multiplier,
              },
              earned
            );
          } else {
            // Free Drive gentle bump bounce
            playerSpeed = Math.max(25, playerSpeed * 0.55);
            vehicle.group.position.z -= 20;
          }
        }
      }

      // 9. Collect Coins + Sparkle VFX
      coins.forEach((coin) => {
        coin.rotation.z += 0.08 * (deltaSec * 60);
        const dx = Math.abs(playerGroup.position.x - coin.position.x);
        const dz = Math.abs(playerGroup.position.z - coin.position.z);

        if (dx < 1.65 && dz < 2.25) {
          soundManager.playCoin();
          vfx.spawnCoinBurst(coin.position);
          sessionCoins += 50;
          coin.position.z = playerGroup.position.z - 210 - Math.random() * 110;
          coin.position.x = HIGHWAY_LANES[Math.floor(Math.random() * HIGHWAY_LANES.length)];
        }

        if (coin.position.z > playerGroup.position.z + 25) {
          coin.position.z = playerGroup.position.z - 210 - Math.random() * 110;
          coin.position.x = HIGHWAY_LANES[Math.floor(Math.random() * HIGHWAY_LANES.length)];
        }
      });

      // 10. Smooth Dynamic Third-Person Camera Follow + Speed-Sense FOV
      const activeCam = settingsRef.current.cameraView;
      const isPortrait = camera.aspect < 0.85;
      if (cameraShake > 0.01) {
        cameraShake *= Math.pow(0.84, deltaSec * 60);
      } else {
        cameraShake = 0;
      }
      const speedRumble = isNitro ? 0.032 : playerSpeed > 155 ? ((playerSpeed - 155) / 100) * 0.022 : 0;
      const totalShake = cameraShake + speedRumble;
      const shakeX = totalShake > 0 ? (Math.random() - 0.5) * totalShake : 0;
      const shakeY = totalShake > 0 ? (Math.random() - 0.5) * totalShake * 0.7 : 0;

      const baseFov = getResponsiveFov(camera.aspect);
      const speedFovBonus = Math.min(14, Math.max(0, (playerSpeed - 55) * 0.08)) + (isNitro ? 6.0 : 0);
      const targetFov = baseFov + speedFovBonus;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, deltaSec * 6);
        camera.updateProjectionMatrix();
      }

      if (activeCam === 'third') {
        const targetCamX = playerGroup.position.x * 0.42 + shakeX;
        const targetCamY = playerGroup.position.y + (isPortrait ? 2.9 : 2.45) + (isNitro ? 0.14 : 0) + shakeY;
        const targetCamZ = playerGroup.position.z + (isPortrait ? 6.8 : 5.75) + (isNitro ? 0.4 : 0);

        camera.position.x += (targetCamX - camera.position.x) * 0.18;
        camera.position.y += (targetCamY - camera.position.y) * 0.18;
        camera.position.z += (targetCamZ - camera.position.z) * 0.3;
        camera.lookAt(playerGroup.position.x * 0.5, playerGroup.position.y + 1.25, playerGroup.position.z - 42);
      } else if (activeCam === 'hood') {
        camera.position.set(playerGroup.position.x + shakeX, playerGroup.position.y + 1.35 + shakeY, playerGroup.position.z + 0.5);
        camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.2, playerGroup.position.z - 40);
      } else {
        camera.position.set(playerGroup.position.x + 4.4 + shakeX, playerGroup.position.y + 2.45 + shakeY, playerGroup.position.z + 6.1);
        camera.lookAt(playerGroup.position.x * 0.5, playerGroup.position.y + 1.2, playerGroup.position.z - 25);
      }

      // 11. Animate Twin Blue Nitro Exhaust Jets + Pooled Arcade VFX
      const flameBaseScale = isNitro ? 2.0 : gas && playerSpeed > 25 ? 0.95 : 0.35;
      const flameFlicker = Math.sin(currentTime * 0.05) * 0.2 + Math.cos(currentTime * 0.08) * 0.15;
      const currentFlameScale = Math.max(0.1, flameBaseScale + flameFlicker);

      playerRig.nitroLeftOuter.scale.set(currentFlameScale * 0.9, currentFlameScale * 0.9, currentFlameScale);
      playerRig.nitroRightOuter.scale.set(currentFlameScale * 0.9, currentFlameScale * 0.9, currentFlameScale);
      playerRig.nitroLeftCore.scale.set(currentFlameScale * 0.8, currentFlameScale * 0.8, currentFlameScale);
      playerRig.nitroRightCore.scale.set(currentFlameScale * 0.8, currentFlameScale * 0.8, currentFlameScale);

      const lightIntensity = isNitro ? 3.4 : gas && playerSpeed > 25 ? 1.5 : 0.4;
      playerRig.nitroLightL.intensity = lightIntensity;
      playerRig.nitroLightR.intensity = lightIntensity;

      const isDrifting = Math.abs(playerGroup.rotation.z) > 0.11;
      vfx.update({
        deltaSec,
        playerPos: playerGroup.position,
        playerSpeed,
        isNitro,
        isDrifting,
        cameraPos: camera.position,
      });

      // Sync stats ref for HUD
      statsRef.current = {
        coins: sessionCoins,
        score,
        distance,
        speed: playerSpeed,
        nitro,
        combo: 1,
        multiplier,
      };

      if (currentTime - lastStatsEmitTime > 80) {
        lastStatsEmitTime = currentTime;
        onUpdateStatsRef.current?.(statsRef.current);
      }

      renderer.render(scene, camera);
      if (!readyNotified) {
        readyNotified = true;
        onSceneReadyRef.current?.();
      }
      scheduleNextFrame();
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    scheduleNextFrame();

    const handleResize = () => {
      const { width, height } = getViewportSize();
      const aspect = width / height;
      camera.aspect = aspect;
      camera.fov = getResponsiveFov(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    return () => {
      isDisposed = true;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      resizeObserver?.disconnect();
      cancelAnimationFrame(animationFrameId);
      clearTimeout(timeoutId);
      soundManager.stopEngine();
      vfx.dispose();
      skyTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
        }
      });
      if (container) container.innerHTML = '';
      renderer.dispose();
    };
  }, [mode, level?.id, car.id, settings.graphicsQuality, settings.weather]);

  return <div ref={containerRef} className="absolute inset-0 w-full h-full overflow-hidden" />;
};
