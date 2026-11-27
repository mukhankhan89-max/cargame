import React from 'react';
import { X, ArrowLeft, Trophy, Zap, Compass, ArrowRight, Flag } from 'lucide-react';
import { GameMode } from '../types';
import { soundManager } from '../utils/audio';

interface GameModesModalProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onClose: () => void;
}

export const GameModesModal: React.FC<GameModesModalProps> = ({ currentMode, onSelectMode, onClose }) => {
  const modes: { id: GameMode; title: string; description: string; icon: React.ReactNode; color: string }[] = [
    {
      id: 'endless',
      title: 'Endless Highway',
      description: 'Drive as far as you can through heavy traffic without crashing. Beat your personal high score!',
      icon: <Zap className="w-6 h-6 text-orange-400" />,
      color: 'from-orange-500/20 border-orange-500/50',
    },
    {
      id: 'level',
      title: '30 Levels Campaign',
      description: 'Progress through 30 unique levels with varying objectives, environments, and massive coin rewards.',
      icon: <Flag className="w-6 h-6 text-amber-400" />,
      color: 'from-amber-500/20 border-amber-500/50',
    },
    {
      id: 'career',
      title: 'Career Missions',
      description: 'Complete specific missions, target distances, and coin collection objectives.',
      icon: <Trophy className="w-6 h-6 text-blue-400" />,
      color: 'from-blue-500/20 border-blue-500/50',
    },
    {
      id: 'free',
      title: 'Free Drive',
      description: 'Relaxed driving with no game over or traffic collision penalty. Cruise at your own pace.',
      icon: <Compass className="w-6 h-6 text-emerald-400" />,
      color: 'from-emerald-500/20 border-emerald-500/50',
    },
  ];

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
                SELECT GAME MODE
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate">
                Choose how you want to race in Traffic Champion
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

        {/* Modes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mt-4 flex-1 min-h-0 overflow-y-auto pr-1">
          {modes.map((mode) => {
            const isSelected = currentMode === mode.id;
            return (
              <div
                key={mode.id}
                onClick={() => {
                  soundManager.playClick();
                  onSelectMode(mode.id);
                }}
                className={`p-4 sm:p-5 rounded-2xl border transition cursor-pointer bg-gradient-to-br ${mode.color} ${
                  isSelected ? 'ring-2 ring-orange-500 shadow-xl' : 'hover:border-zinc-700 bg-zinc-900/60'
                } flex flex-col justify-between min-w-0`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-11 h-11 rounded-xl bg-zinc-900/90 flex items-center justify-center border border-zinc-800 shadow-md shrink-0">
                    {mode.icon}
                  </div>
                  {isSelected && (
                    <span className="bg-orange-500 text-white text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                      Selected
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-white mb-1">{mode.title}</h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">{mode.description}</p>
                </div>

                <div className="mt-4 flex items-center text-xs font-bold text-orange-400 gap-1 group">
                  <span>Select Mode</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
