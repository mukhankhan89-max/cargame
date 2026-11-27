export type GameMode = 'career' | 'endless' | 'time' | 'free' | 'level';

export type BodyStyle = 'sports' | 'supercar' | 'muscle' | 'suv' | 'hypercar';

export type EnvironmentTheme = 'countryside' | 'city' | 'desert' | 'mountain' | 'coastal' | 'forest' | 'night';

export interface CarData {
  id: string;
  name: string;
  price: number;
  speed: number;        // Max speed (1-100)
  handling: number;     // Steering responsiveness (1-100)
  acceleration: number; // 0-100
  braking: number;      // 1-100
  nitro: number;        // Nitro capacity/power (1-100)
  color: string;
  secondaryColor?: string;
  bodyStyle: BodyStyle;
  unlocked: boolean;
}

export interface CarUpgrades {
  engine: number;    // Level 0-5
  turbo: number;     // Level 0-5
  brakes: number;    // Level 0-5
  handling: number;  // Level 0-5
  nitro: number;     // Level 0-5
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  targetDistance: number;   // meters
  targetCoins: number;
  targetOvertakes: number;
  timeLimit?: number;       // seconds
  rewardCoins: number;
  completed: boolean;
}

export interface LevelData {
  id: number;
  title: string;
  description: string;
  targetDistance: number; // meters
  targetCoins: number;
  targetOvertakes: number;
  timeLimit?: number;     // seconds
  rewardCoins: number;
  theme: EnvironmentTheme;
  trafficDensity: 'low' | 'medium' | 'high' | 'extreme';
}

export type SpeedPreset = 'beginner' | 'normal' | 'advanced' | 'pro';

export interface GameSettings {
  audioVolume: number;      // 0 - 1
  sfxEnabled: boolean;
  graphicsQuality: 'low' | 'medium' | 'high';
  controlType: 'buttons' | 'tilt';
  cameraView: 'third' | 'hood' | 'cinematic';
  unit: 'kmh' | 'mph';
  timeOfDay: 'day' | 'sunset' | 'night';
  weather: 'sunny' | 'rainy' | 'foggy';
  speedPreset: SpeedPreset;
  maxSpeedSetting: number;  // 80 to 260 KM/H
}

export interface PlayerStats {
  coins: number;
  highScore: number;
  maxDistance: number;
  totalOvertakes: number;
  unlockedCars: string[];
  carUpgrades: Record<string, CarUpgrades>;
  selectedCarId: string;
  completedMissions: string[];
  completedLevels: number[]; // level IDs completed
  levelStars: Record<number, number>; // level ID -> stars (1-3)
  unlockedLevel: number;
}

export interface GameStats {
  coins: number;
  score: number;
  distance: number;
  speed: number;
  nitro: number;
  combo: number;
  multiplier: number;
}
