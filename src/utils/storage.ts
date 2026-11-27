import { GameSettings, PlayerStats, SpeedPreset } from '../types';
import { DEFAULT_UPGRADES } from '../data/cars';

const STATS_KEY = 'traffic_champion_stats_v3';
const SETTINGS_KEY = 'traffic_champion_settings_v3';

export const SPEED_PRESETS: Record<
  SpeedPreset,
  { label: string; maxSpeed: number; accelMultiplier: number; description: string }
> = {
  beginner: {
    label: 'Beginner',
    maxSpeed: 130,
    accelMultiplier: 0.8,
    description: 'Smooth beginner pace, 130 KM/H cap',
  },
  normal: {
    label: 'Normal',
    maxSpeed: 200,
    accelMultiplier: 1.0,
    description: 'Balanced arcade racing, 200 KM/H (255 Nitro)',
  },
  advanced: {
    label: 'Advanced',
    maxSpeed: 225,
    accelMultiplier: 1.22,
    description: 'Fast acceleration, 225 KM/H',
  },
  pro: {
    label: 'Pro',
    maxSpeed: 250,
    accelMultiplier: 1.45,
    description: 'Pro high speed, 250 KM/H',
  },
};

function getDefaultGraphicsQuality(): 'low' | 'medium' | 'high' {
  if (typeof window === 'undefined') return 'medium';
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  if (isMobile && cores <= 4) return 'low';
  if (isMobile) return 'medium';
  return 'high';
}

export const DEFAULT_SETTINGS: GameSettings = {
  audioVolume: 0.8,
  sfxEnabled: true,
  graphicsQuality: getDefaultGraphicsQuality(),
  controlType: 'buttons',
  cameraView: 'third',
  unit: 'kmh',
  timeOfDay: 'day',
  weather: 'sunny',
  speedPreset: 'normal',
  maxSpeedSetting: SPEED_PRESETS.normal.maxSpeed,
};

export const DEFAULT_STATS: PlayerStats = {
  coins: 2500,
  highScore: 0,
  maxDistance: 0,
  totalOvertakes: 0,
  unlockedCars: ['starter_sedan'],
  carUpgrades: {
    starter_sedan: { ...DEFAULT_UPGRADES },
  },
  selectedCarId: 'starter_sedan',
  completedMissions: [],
  completedLevels: [],
  levelStars: {},
  unlockedLevel: 1,
};

export function loadPlayerStats(): PlayerStats {
  try {
    const data = localStorage.getItem(STATS_KEY);
    if (!data) return DEFAULT_STATS;
    const parsed = JSON.parse(data);
    return {
      ...DEFAULT_STATS,
      ...parsed,
      carUpgrades: {
        ...DEFAULT_STATS.carUpgrades,
        ...(parsed.carUpgrades || {}),
      },
    };
  } catch (e) {
    console.error('Error loading player stats:', e);
    return DEFAULT_STATS;
  }
}

export function savePlayerStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error('Error saving player stats:', e);
  }
}

export function loadGameSettings(): GameSettings {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(data);
    // Ensure older saved settings migrate cleanly to balanced Normal 180 KM/H preset
    if (!parsed.speedPreset || !SPEED_PRESETS[parsed.speedPreset as SpeedPreset]) {
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        speedPreset: 'normal',
        maxSpeedSetting: SPEED_PRESETS.normal.maxSpeed,
      };
    }
    if (parsed.speedPreset === 'normal' && (!parsed.maxSpeedSetting || parsed.maxSpeedSetting < 200)) {
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        maxSpeedSetting: SPEED_PRESETS.normal.maxSpeed,
      };
    }
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch (e) {
    console.error('Error loading game settings:', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving game settings:', e);
  }
}
