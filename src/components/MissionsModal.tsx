import React from 'react';
import { X, ArrowLeft, Target, CheckCircle2 } from 'lucide-react';
import { PlayerStats } from '../types';
import { CAREER_MISSIONS } from '../data/missions';
import { soundManager } from '../utils/audio';

interface MissionsModalProps {
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onClose: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({ stats, onUpdateStats, onClose }) => {
  const handleClaimReward = (missionId: string, rewardCoins: number) => {
    soundManager.playCoin();
    const newCompleted = [...stats.completedMissions, missionId];
    const newCoins = stats.coins + rewardCoins;
    onUpdateStats({
      ...stats,
      coins: newCoins,
      completedMissions: newCompleted,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-2 sm:p-4 z-50 select-none overflow-hidden">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 w-full max-w-3xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center gap-2 pb-4 border-b border-zinc-800 shrink-0">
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
                CAREER MISSIONS
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate">
                Complete challenges to earn massive coin rewards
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

        {/* Missions List */}
        <div className="space-y-3 sm:space-y-4 mt-4 flex-1 min-h-0 overflow-y-auto pr-1">
          {CAREER_MISSIONS.map((mission) => {
            const isCompleted = stats.completedMissions.includes(mission.id);
            const canClaim =
              !isCompleted &&
              stats.maxDistance >= mission.targetDistance &&
              stats.totalOvertakes >= mission.targetOvertakes;

            return (
              <div
                key={mission.id}
                className="bg-zinc-900/80 border border-zinc-800 p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 min-w-0"
              >
                <div className="flex items-start gap-3 sm:gap-4 min-w-0 w-full">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-orange-500/10 border-orange-500/30 text-orange-400'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" /> : <Target className="w-5 h-5 sm:w-6 sm:h-6" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base sm:text-lg font-bold text-white truncate">{mission.title}</h3>
                    <p className="text-xs text-zinc-300 mt-0.5">{mission.description}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[11px] text-zinc-400">
                      <span>Target Dist: {mission.targetDistance.toLocaleString()}m</span>
                      <span>•</span>
                      <span>Target Overtakes: {mission.targetOvertakes}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-3 pt-2.5 md:pt-0 border-t md:border-t-0 border-zinc-800 shrink-0">
                  <div className="md:text-right">
                    <span className="text-[11px] text-zinc-400 block">Reward</span>
                    <span className="text-amber-400 font-extrabold text-sm sm:text-base">
                      +{mission.rewardCoins.toLocaleString()}🪙
                    </span>
                  </div>

                  {isCompleted ? (
                    <span className="px-3.5 py-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-xs rounded-xl uppercase">
                      Completed
                    </span>
                  ) : canClaim ? (
                    <button
                      type="button"
                      onClick={() => handleClaimReward(mission.id, mission.rewardCoins)}
                      className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer hover:from-orange-500 hover:to-amber-400 transition"
                    >
                      Claim Reward
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="px-4 py-2 bg-zinc-800 text-zinc-500 font-bold text-xs rounded-xl cursor-not-allowed"
                    >
                      In Progress
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
