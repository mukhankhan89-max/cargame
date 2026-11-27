import React from 'react';
import { X, ArrowLeft, Lock, Star, Play, CheckCircle2 } from 'lucide-react';
import { PlayerStats, LevelData } from '../types';
import { ALL_LEVELS } from '../data/levels';
import { soundManager } from '../utils/audio';

interface LevelSelectModalProps {
  stats: PlayerStats;
  onSelectLevel: (level: LevelData) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({ stats, onSelectLevel, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-2 sm:p-4 z-50 select-none overflow-hidden">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 w-full max-w-5xl rounded-2xl sm:rounded-3xl p-3 sm:p-6 md:p-8 shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center gap-2 pb-3 sm:pb-5 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              className="w-9 h-9 sm:w-10 sm:h-10 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl flex items-center justify-center transition cursor-pointer shrink-0"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl md:text-2xl font-black text-white tracking-wider truncate">
                LEVEL SELECT (30 LEVELS)
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate">
                Complete levels to earn coins, stars, and unlock challenges
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Levels Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3 mt-4 flex-1 min-h-0 overflow-y-auto pr-1">
          {ALL_LEVELS.map((level) => {
            const isUnlocked = level.id <= (stats.unlockedLevel || 1);
            const isCompleted = stats.completedLevels.includes(level.id);
            const stars = stats.levelStars[level.id] || 0;

            return (
              <div
                key={level.id}
                onClick={() => {
                  if (!isUnlocked) {
                    soundManager.playClick();
                    return;
                  }
                  soundManager.playClick();
                  onSelectLevel(level);
                  onClose();
                }}
                className={`p-3 sm:p-4 rounded-2xl border transition flex flex-col justify-between relative min-w-0 ${
                  !isUnlocked
                    ? 'bg-zinc-950/60 border-zinc-900 opacity-60 cursor-not-allowed'
                    : isCompleted
                    ? 'bg-emerald-950/30 border-emerald-500/40 hover:border-emerald-500 cursor-pointer shadow-lg'
                    : 'bg-zinc-900/80 border-zinc-800 hover:border-orange-500/60 cursor-pointer shadow-md'
                }`}
              >
                <div className="flex justify-between items-start gap-1 mb-1.5">
                  <span className="text-xs font-black text-white font-mono">LVL {level.id}</span>
                  {!isUnlocked ? (
                    <Lock className="w-4 h-4 text-zinc-500 shrink-0" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Play className="w-4 h-4 text-orange-400 shrink-0" />
                  )}
                </div>

                <div className="my-1.5 text-center min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-bold text-orange-400 uppercase tracking-wider block truncate">
                    {level.theme}
                  </span>
                  <span className="text-xs text-zinc-300 font-medium block truncate">{level.title}</span>
                </div>

                {/* Stars display */}
                <div className="flex justify-center gap-0.5 my-1">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= stars ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-1.5 pt-1.5 border-t border-zinc-800/80 flex justify-between items-center gap-1 text-[10px] text-zinc-400">
                  <span>{level.targetDistance}m</span>
                  <span className="text-amber-400 font-bold">+{level.rewardCoins}🪙</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
