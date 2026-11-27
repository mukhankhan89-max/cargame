import React, { useState } from 'react';
import { Play, RotateCcw, Settings, Home, XCircle } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onEndGame: () => void;
  onOpenSettings: () => void;
  onHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onEndGame,
  onOpenSettings,
  onHome,
}) => {
  const [confirmEnd, setConfirmEnd] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-3 sm:p-4 z-50 select-none overflow-hidden">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 w-full max-w-sm rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl text-center flex flex-col items-center max-h-[92dvh] overflow-y-auto">
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wider mb-5">GAME PAUSED</h2>

        <div className="w-full space-y-2.5 sm:space-y-3">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onResume();
            }}
            className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-orange-600 to-amber-500 text-white font-black rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer hover:from-orange-500 hover:to-amber-400 transition text-sm sm:text-base"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onRestart();
            }}
            className="w-full py-3.5 sm:py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Restart</span>
          </button>

          {!confirmEnd ? (
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setConfirmEnd(true);
              }}
              className="w-full py-3.5 sm:py-4 bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-400 font-bold rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base"
            >
              <XCircle className="w-5 h-5" />
              <span>End Game</span>
            </button>
          ) : (
            <div className="bg-rose-950/50 border border-rose-500/40 rounded-2xl p-3 space-y-2">
              <p className="text-xs font-bold text-rose-200">End current race now?</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setConfirmEnd(false);
                  }}
                  className="py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onEndGame();
                  }}
                  className="py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl cursor-pointer"
                >
                  Yes, End
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenSettings();
            }}
            className="w-full py-3.5 sm:py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base"
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onHome();
            }}
            className="w-full py-3.5 sm:py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base"
          >
            <Home className="w-5 h-5" />
            <span>Quit to Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
