import React, { useEffect } from 'react';
import { Trophy, Home, ArrowRight, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/audio';

interface VictoryModalProps {
  missionTitle: string;
  rewardCoins: number;
  stars?: number;
  distance?: number;
  onNext: () => void;
  onHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  missionTitle,
  rewardCoins,
  stars = 3,
  distance,
  onNext,
  onHome,
}) => {
  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.55 },
    });
  }, []);

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-3 sm:p-4 z-50 select-none overflow-hidden">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-emerald-500/40 w-full max-w-md rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl text-center flex flex-col items-center max-h-[92dvh] overflow-y-auto">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-amber-500/20 border border-amber-500/40 rounded-2xl flex items-center justify-center text-amber-400 mb-3 shrink-0">
          <Trophy className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wider mb-1 uppercase">LEVEL COMPLETED!</h2>
        <p className="text-xs sm:text-sm font-semibold text-emerald-400 mb-3">{missionTitle}</p>

        {/* 3 Stars Display */}
        <div className="flex items-center justify-center gap-2 my-2">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-7 h-7 sm:w-8 sm:h-8 transition transform ${
                s <= stars ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]' : 'text-zinc-700'
              }`}
            />
          ))}
        </div>

        {/* Stats card */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 sm:p-5 rounded-2xl w-full my-4 space-y-2">
          {distance !== undefined && (
            <div className="flex justify-between items-center text-xs gap-2">
              <span className="text-zinc-400 font-bold uppercase">Distance Driven</span>
              <span className="text-white font-black font-mono text-sm sm:text-base">
                {Math.round(distance).toLocaleString()} m
              </span>
            </div>
          )}
          <div className="flex justify-between items-center text-xs pt-1 border-t border-zinc-800 gap-2">
            <span className="text-zinc-400 font-bold uppercase">Reward Claimed</span>
            <span className="text-amber-400 font-black font-mono text-lg sm:text-xl">
              +{rewardCoins.toLocaleString()} 🪙
            </span>
          </div>
        </div>

        <div className="flex gap-3 sm:gap-4 w-full mt-2">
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
              onNext();
            }}
            className="flex-1 py-3.5 sm:py-4 bg-gradient-to-r from-emerald-600 via-teal-500 to-amber-500 hover:from-emerald-500 hover:to-amber-400 text-white font-black rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-emerald-600/30 text-sm sm:text-base"
          >
            <span>Next Level</span>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
