import React, { useState } from 'react';
import { Play, Square, Pause, Zap, Gauge, Target, Smartphone, X } from 'lucide-react';
import { GameStats, GameSettings, LevelData, GameMode } from '../types';
import { soundManager } from '../utils/audio';

interface HUDProps {
  stats: GameStats;
  settings: GameSettings;
  gameState: 'playing' | 'stopped' | 'paused';
  mode: GameMode;
  level?: LevelData | null;
  onStart?: () => void;
  onResume: () => void;
  onStop: () => void;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  stats,
  settings,
  gameState,
  mode,
  level,
  onResume,
  onStop,
  onPause,
}) => {
  const [hintDismissed, setHintDismissed] = useState(false);
  const speedDisplay = settings.unit === 'mph' ? Math.round(stats.speed * 0.621371) : Math.round(stats.speed);
  const levelProgress =
    mode === 'level' && level ? Math.min(100, Math.round((stats.distance / level.targetDistance) * 100)) : 0;

  return (
    <div className="absolute inset-0 w-full max-w-full overflow-hidden pointer-events-none flex flex-col justify-between safe-area-hud pb-2 select-none z-10">
      {/* Top HUD Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-start w-full max-w-full gap-1.5 sm:gap-2.5 px-1 sm:px-3">
        {/* Left/Top: Score, Distance, Coins, Speed & Nitro */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-2 min-w-0">
          {/* Score */}
          <div className="bg-zinc-950/90 border border-zinc-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1 sm:gap-1.5 min-w-0">
            <span className="text-[9px] sm:text-[11px] font-bold text-zinc-400 uppercase tracking-wide">Score</span>
            <span className="text-white font-black text-[clamp(0.7rem,2.4vw,0.95rem)] tracking-tight font-mono">
              {stats.score.toLocaleString()}
            </span>
          </div>

          {/* Distance */}
          <div className="bg-zinc-950/90 border border-zinc-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1 sm:gap-1.5 min-w-0">
            <span className="text-[9px] sm:text-[11px] font-bold text-zinc-400 uppercase tracking-wide">Dist</span>
            <span className="text-orange-400 font-black text-[clamp(0.7rem,2.4vw,0.95rem)] tracking-tight font-mono">
              {Math.round(stats.distance).toLocaleString()}m
            </span>
          </div>

          {/* Coins */}
          <div className="bg-zinc-950/90 border border-zinc-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1 min-w-0">
            <span className="text-amber-400 font-bold text-xs sm:text-sm">🪙</span>
            <span className="text-amber-300 font-black text-[clamp(0.7rem,2.4vw,0.95rem)] font-mono">
              {stats.coins.toLocaleString()}
            </span>
          </div>

          {/* Real-time Speedometer */}
          <div className="bg-zinc-950/90 border border-zinc-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1 sm:gap-1.5 min-w-0">
            <Gauge className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-400 shrink-0" />
            <span className="text-white font-black text-[clamp(0.7rem,2.4vw,0.95rem)] font-mono">{speedDisplay}</span>
            <span className="text-[9px] sm:text-[10px] font-bold text-orange-400 uppercase">{settings.unit}</span>
          </div>

          {/* Nitro Mini Bar */}
          <div className="bg-zinc-950/90 border border-zinc-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 w-24 min-[400px]:w-28 sm:w-32 shrink-0">
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400 fill-current shrink-0" />
            <div className="flex-1 bg-zinc-900 h-1.5 sm:h-2 rounded-full overflow-hidden border border-zinc-800 min-w-0">
              <div
                className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-75"
                style={{ width: `${Math.min(100, Math.max(0, stats.nitro))}%` }}
              />
            </div>
          </div>

          {/* Active Level Target Objective Badge if in Level Mode */}
          {mode === 'level' && level && (
            <div className="flex bg-emerald-950/90 border border-emerald-500/50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-lg items-center gap-1 text-emerald-300 text-[10px] sm:text-xs font-bold min-w-0">
              <Target className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{level.targetDistance}m</span>
              <span className="text-emerald-400 font-mono">({levelProgress}%)</span>
            </div>
          )}
        </div>

        {/* Right/Second Row Controls Panel: Dedicated separate STOP, RESUME, and PAUSE buttons */}
        <div className="flex items-center self-end lg:self-auto gap-1.5 sm:gap-2 pointer-events-auto bg-zinc-950/95 border border-zinc-800 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl shadow-xl shrink-0">
          {/* Permanent STOP Button - Always displays STOP, never changes to START */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onStop();
            }}
            className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] sm:text-xs rounded-lg sm:rounded-xl shadow-md flex items-center gap-1 transition active:scale-95 cursor-pointer ${
              gameState === 'stopped' ? 'ring-2 ring-rose-400' : ''
            }`}
            title="Stop Car Immediately (0 KM/H)"
          >
            <Square className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" />
            <span>STOP</span>
          </button>

          {/* Separate Permanent RESUME Button */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onResume();
            }}
            className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] sm:text-xs rounded-lg sm:rounded-xl shadow-md flex items-center gap-1 transition active:scale-95 cursor-pointer ${
              gameState === 'stopped' ? 'ring-2 ring-emerald-400' : 'opacity-90'
            }`}
            title="Resume Gameplay"
          >
            <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" />
            <span>RESUME</span>
          </button>

          {/* Permanent PAUSE Button */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onPause();
            }}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white font-bold text-[10px] sm:text-xs rounded-lg sm:rounded-xl shadow-md flex items-center gap-1 transition active:scale-95 cursor-pointer"
            title="Pause Menu"
          >
            <Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>PAUSE</span>
          </button>
        </div>
      </div>

      {/* Subtle non-blocking portrait tip on small phones */}
      {!hintDismissed && (
        <div className="hidden portrait:max-sm:flex self-center items-center gap-2 bg-zinc-950/90 border border-zinc-800 px-3 py-1 rounded-full text-[10px] text-zinc-300 pointer-events-auto shadow-md">
          <Smartphone className="w-3 h-3 text-orange-400 shrink-0" />
          <span>Rotate to landscape for wider highway view</span>
          <button
            type="button"
            onClick={() => setHintDismissed(true)}
            className="text-zinc-400 hover:text-white p-0.5 cursor-pointer"
            aria-label="Dismiss orientation tip"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Bottom Area: Clear for Touch Controls */}
      <div className="w-full pb-1 pointer-events-none" />
    </div>
  );
};
