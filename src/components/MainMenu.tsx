import React from 'react';
import { Play, Trophy, Wrench, Target, Gift, Settings, Volume2, VolumeX, Flame } from 'lucide-react';
import { PlayerStats, GameSettings } from '../types';
import { INITIAL_CARS } from '../data/cars';
import { soundManager } from '../utils/audio';

interface MainMenuProps {
  stats: PlayerStats;
  settings: GameSettings;
  onStartGame: () => void;
  onOpenModes: () => void;
  onOpenGarage: () => void;
  onOpenMissions: () => void;
  onOpenLevels: () => void;
  onOpenRewards: () => void;
  onOpenSettings: () => void;
  onToggleAudio: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  stats,
  settings,
  onStartGame,
  onOpenModes,
  onOpenGarage,
  onOpenMissions,
  onOpenLevels,
  onOpenRewards,
  onOpenSettings,
  onToggleAudio,
}) => {
  const currentCar = INITIAL_CARS.find((c) => c.id === stats.selectedCarId) || INITIAL_CARS[0];

  return (
    <div className="relative h-[100dvh] w-full max-w-full bg-gradient-to-br from-slate-950 via-zinc-900 to-neutral-950 text-white flex flex-col justify-between safe-area-menu px-3 sm:px-6 lg:px-10 py-3 sm:py-6 overflow-y-auto overflow-x-hidden select-none z-20 gap-4 sm:gap-6">
      {/* Background ambient glowing gradient spheres */}
      <div className="fixed top-[-15%] left-[-10%] w-64 h-64 sm:w-[460px] sm:h-[460px] bg-orange-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-15%] right-[-10%] w-72 h-72 sm:w-[520px] sm:h-[520px] bg-red-600/15 rounded-full blur-[110px] pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 flex flex-wrap justify-between items-center w-full max-w-7xl mx-auto gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-tr from-orange-600 to-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30 border border-orange-400/30 shrink-0">
            <Flame className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[clamp(1.05rem,4vw,1.75rem)] font-black tracking-wider bg-gradient-to-r from-orange-400 via-amber-200 to-red-500 bg-clip-text text-transparent uppercase truncate">
              Traffic Champion
            </h1>
            <p className="text-[11px] sm:text-xs text-zinc-400 font-medium tracking-wide truncate">
              3D Open-World Highway Racing
            </p>
          </div>
        </div>

        {/* Stats & Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="bg-zinc-900/85 border border-zinc-800 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl flex items-center gap-1.5 shadow-inner">
            <span className="text-amber-400 font-bold text-sm sm:text-base">🪙</span>
            <span className="font-extrabold text-amber-300 tracking-wide text-sm sm:text-base">
              {stats.coins.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onToggleAudio();
            }}
            className="w-9 h-9 sm:w-11 sm:h-11 bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 rounded-xl flex items-center justify-center transition active:scale-95 shadow-md text-zinc-300 hover:text-white cursor-pointer"
            title="Toggle Audio"
          >
            {settings.sfxEnabled ? (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
            ) : (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenSettings();
            }}
            className="w-9 h-9 sm:w-11 sm:h-11 bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 rounded-xl flex items-center justify-center transition active:scale-95 shadow-md text-zinc-300 hover:text-white cursor-pointer"
            title="Settings"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Center Hero / Car Preview */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between my-auto max-w-7xl mx-auto w-full gap-6 lg:gap-8 py-2">
        <div className="flex flex-col items-center lg:items-start space-y-4 sm:space-y-5 max-w-xl w-full text-center lg:text-left min-w-0">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/30 px-3 py-1 rounded-full text-orange-400 text-[11px] sm:text-xs font-bold tracking-wider uppercase max-w-full">
            <span>🔥 Featured Ride</span>
            <span>•</span>
            <span className="truncate">{currentCar.name}</span>
          </div>

          <h2 className="text-[clamp(1.8rem,7vw,3.5rem)] font-black tracking-tight leading-[1.05] text-white">
            DRIVE FAST. <br />
            <span className="bg-gradient-to-r from-orange-500 via-amber-400 to-red-500 bg-clip-text text-transparent">
              RULE THE HIGHWAY.
            </span>
          </h2>

          <p className="text-zinc-400 text-xs sm:text-sm md:text-base leading-relaxed max-w-md lg:max-w-xl">
            Experience realistic 3D physics, high-speed traffic dodging, nitro boosts, near-miss bonuses, and legendary supercars in Traffic Champion.
          </p>

          <div className="flex flex-col min-[380px]:flex-row gap-3 pt-1 w-full justify-center lg:justify-start">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onStartGame();
              }}
              className="flex-1 lg:flex-none px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black rounded-2xl shadow-xl shadow-orange-600/40 active:scale-95 transition flex items-center justify-center gap-2.5 text-base sm:text-lg border border-orange-400/40 cursor-pointer"
            >
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              <span>START RACE</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onOpenLevels();
              }}
              className="px-5 sm:px-6 py-3.5 sm:py-4 bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 hover:text-white font-bold rounded-2xl transition shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
            >
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>30 Levels</span>
            </button>
          </div>
        </div>

        {/* Garage Preview Card */}
        <div className="relative w-full max-w-md bg-gradient-to-b from-zinc-900/90 to-zinc-950/90 border border-zinc-800/80 rounded-3xl p-4 sm:p-6 shadow-2xl group min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-base sm:text-xl font-bold text-white truncate">{currentCar.name}</h3>
            <span className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] sm:text-xs font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0">
              {currentCar.bodyStyle}
            </span>
          </div>

          {/* Car visual preview box */}
          <div className="relative h-32 sm:h-40 w-full bg-gradient-to-b from-sky-500 via-blue-600 to-slate-800 rounded-2xl border border-sky-400/30 flex items-center justify-center overflow-hidden mb-4">
            <div className="absolute inset-x-0 bottom-0 h-14 bg-slate-800/95 border-t border-slate-500/40" />
            <div className="relative w-44 sm:w-52 h-20 sm:h-24 transform transition duration-500 group-hover:scale-105">
              <div
                className="absolute inset-x-2 top-5 h-11 sm:h-12 rounded-2xl shadow-xl flex items-center justify-center border border-white/20"
                style={{
                  background:
                    currentCar.color.toLowerCase() === '#facc15'
                      ? 'linear-gradient(135deg, #facc15 0%, #f97316 100%)'
                      : currentCar.color,
                }}
              >
                <div className="absolute w-16 sm:w-20 h-5 sm:h-6 bg-slate-950/80 rounded-lg top-1" />
                <div className="absolute -right-1 top-2 w-4 h-2.5 bg-cyan-200 rounded-full" />
                <div className="absolute left-4 -bottom-3 w-7 h-7 sm:w-8 sm:h-8 bg-zinc-900 rounded-full border-2 border-zinc-300" />
                <div className="absolute right-4 -bottom-3 w-7 h-7 sm:w-8 sm:h-8 bg-zinc-900 rounded-full border-2 border-zinc-300" />
              </div>
            </div>
          </div>

          {/* Stats breakdown */}
          <div className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-5">
            <div className="flex justify-between text-xs font-semibold text-zinc-400">
              <span>Top Speed</span>
              <span className="text-white font-mono">{currentCar.speed}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-1.5 sm:h-2 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full" style={{ width: `${currentCar.speed}%` }} />
            </div>

            <div className="flex justify-between text-xs font-semibold text-zinc-400">
              <span>Acceleration</span>
              <span className="text-white font-mono">{currentCar.acceleration}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-1.5 sm:h-2 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full" style={{ width: `${currentCar.acceleration}%` }} />
            </div>

            <div className="flex justify-between text-xs font-semibold text-zinc-400">
              <span>Handling</span>
              <span className="text-white font-mono">{currentCar.handling}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-1.5 sm:h-2 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full" style={{ width: `${currentCar.handling}%` }} />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenGarage();
            }}
            className="w-full py-2.5 sm:py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-sm font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Wrench className="w-4 h-4 text-orange-400" />
            <span>Open Garage & Upgrade</span>
          </button>
        </div>
      </div>

      {/* Bottom Navigation Grid */}
      <div className="relative z-10 grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5 max-w-7xl mx-auto w-full pb-1">
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenGarage();
          }}
          className="bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 hover:border-orange-500/50 p-3 sm:p-4 rounded-2xl flex items-center gap-3 transition group cursor-pointer min-w-0"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-500/10 border border-orange-500/30 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
            <Wrench className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="text-left min-w-0">
            <h4 className="font-bold text-white text-sm truncate">Garage</h4>
            <p className="text-[11px] sm:text-xs text-zinc-400 truncate">{stats.unlockedCars.length} Cars</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenLevels();
          }}
          className="bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 hover:border-orange-500/50 p-3 sm:p-4 rounded-2xl flex items-center gap-3 transition group cursor-pointer min-w-0"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400 shrink-0">
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="text-left min-w-0">
            <h4 className="font-bold text-white text-sm truncate">30 Levels</h4>
            <p className="text-[11px] sm:text-xs text-zinc-400 truncate">Lvl {stats.unlockedLevel || 1} Open</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenMissions();
          }}
          className="bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 hover:border-orange-500/50 p-3 sm:p-4 rounded-2xl flex items-center gap-3 transition group cursor-pointer min-w-0"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center justify-center text-blue-400 shrink-0">
            <Target className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="text-left min-w-0">
            <h4 className="font-bold text-white text-sm truncate">Missions</h4>
            <p className="text-[11px] sm:text-xs text-zinc-400 truncate">Challenges</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenRewards();
          }}
          className="bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 hover:border-orange-500/50 p-3 sm:p-4 rounded-2xl flex items-center gap-3 transition group cursor-pointer min-w-0"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-center text-rose-400 shrink-0">
            <Gift className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="text-left min-w-0">
            <h4 className="font-bold text-white text-sm truncate">Daily Bonus</h4>
            <p className="text-[11px] sm:text-xs text-zinc-400 truncate">+1,000 Coins</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenModes();
          }}
          className="bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-800 hover:border-orange-500/50 p-3 sm:p-4 rounded-2xl flex items-center gap-3 transition group cursor-pointer min-w-0 min-[360px]:col-span-2 lg:col-span-1"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400 shrink-0">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="text-left min-w-0">
            <h4 className="font-bold text-white text-sm truncate">Modes</h4>
            <p className="text-[11px] sm:text-xs text-zinc-400 truncate">Endless & Free</p>
          </div>
        </button>
      </div>
    </div>
  );
};
