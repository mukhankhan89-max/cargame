import React from 'react';
import { RotateCcw, Home, Trophy, Coins } from 'lucide-react';
import { GameStats } from '../types';
import { soundManager } from '../utils/audio';

interface GameOverModalProps {
  stats: GameStats;
  earnedCoins: number;
  onRestart: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ stats, earnedCoins, onRestart, onHome }) => {
  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-3 sm:p-4 z-50 select-none overflow-hidden">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 w-full max-w-md rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl text-center flex flex-col items-center max-h-[92dvh] overflow-y-auto">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center justify-center text-rose-500 mb-3 sm:mb-4 shrink-0">
          <Trophy className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wider mb-1">CRASHED!</h2>
        <p className="text-xs text-zinc-400 mb-5 sm:mb-6">Your run has ended. Here are your stats:</p>

        {/* Stats Grid */}
        <div className="w-full space-y-2.5 sm:space-y-3 mb-6 sm:mb-8">
          <div className="bg-zinc-900/80 border border-zinc-800 p-3.5 sm:p-4 rounded-2xl flex justify-between items-center gap-2">
            <span className="text-xs font-bold text-zinc-400 uppercase">Distance Driven</span>
            <span className="text-white font-black font-mono text-base sm:text-lg">
              {Math.round(stats.distance).toLocaleString()} m
            </span>
          </div>

          <div className="bg-zinc-900/80 border border-zinc-800 p-3.5 sm:p-4 rounded-2xl flex justify-between items-center gap-2">
            <span className="text-xs font-bold text-zinc-400 uppercase">Final Score</span>
            <span className="text-orange-400 font-black font-mono text-base sm:text-lg">
              {stats.score.toLocaleString()}
            </span>
          </div>

          <div className="bg-zinc-900/80 border border-zinc-800 p-3.5 sm:p-4 rounded-2xl flex justify-between items-center gap-2">
            <span className="text-xs font-bold text-zinc-400 uppercase flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Coins Earned</span>
            </span>
            <span className="text-amber-300 font-black font-mono text-base sm:text-lg">
              +{earnedCoins.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 sm:gap-4 w-full">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onHome();
            }}
            className="flex-1 py-3.5 sm:py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md text-sm sm:text-base"
          >
            <Home className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Menu</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onRestart();
            }}
            className="flex-1 py-3.5 sm:py-4 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-orange-600/30 text-sm sm:text-base"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    </div>
  );
};
