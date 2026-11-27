import React from 'react';
import { ChevronLeft, ChevronRight, Zap, ArrowUp, ArrowDown } from 'lucide-react';

interface MobileControlsProps {
  onSteerLeftDown: () => void;
  onSteerLeftUp: () => void;
  onSteerRightDown: () => void;
  onSteerRightUp: () => void;
  onGasDown: () => void;
  onGasUp: () => void;
  onBrakeDown: () => void;
  onBrakeUp: () => void;
  onNitroDown: () => void;
  onNitroUp: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onSteerLeftDown,
  onSteerLeftUp,
  onSteerRightDown,
  onSteerRightUp,
  onGasDown,
  onGasUp,
  onBrakeDown,
  onBrakeUp,
  onNitroDown,
  onNitroUp,
}) => {
  const handlePointerDown = (cb: () => void) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    cb();
  };

  const handlePointerUp = (cb: () => void) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture is unavailable
    }
    cb();
  };

  return (
    <div className="absolute inset-0 w-full max-w-full overflow-hidden pointer-events-none flex justify-between items-end safe-area-controls pt-2 z-10 select-none">
      {/* Left Side: Steering Buttons */}
      <div className="flex items-center gap-2 min-[380px]:gap-3 sm:gap-4 pointer-events-auto">
        <button
          type="button"
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown(onSteerLeftDown)}
          onPointerUp={handlePointerUp(onSteerLeftUp)}
          onPointerCancel={handlePointerUp(onSteerLeftUp)}
          onLostPointerCapture={onSteerLeftUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Steer Left"
          className="w-14 h-14 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20 bg-zinc-950/85 hover:bg-zinc-900 border border-zinc-700/80 rounded-2xl sm:rounded-3xl flex items-center justify-center text-white active:scale-95 transition shadow-xl select-none cursor-pointer"
        >
          <ChevronLeft className="w-7 h-7 sm:w-9 sm:h-9" />
        </button>

        <button
          type="button"
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown(onSteerRightDown)}
          onPointerUp={handlePointerUp(onSteerRightUp)}
          onPointerCancel={handlePointerUp(onSteerRightUp)}
          onLostPointerCapture={onSteerRightUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Steer Right"
          className="w-14 h-14 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20 bg-zinc-950/85 hover:bg-zinc-900 border border-zinc-700/80 rounded-2xl sm:rounded-3xl flex items-center justify-center text-white active:scale-95 transition shadow-xl select-none cursor-pointer"
        >
          <ChevronRight className="w-7 h-7 sm:w-9 sm:h-9" />
        </button>
      </div>

      {/* Right Side: Nitro stacked cleanly above Brake + Gas so 320px screens never overlap */}
      <div className="flex flex-col items-end gap-2 sm:gap-3 pointer-events-auto">
        {/* Nitro Button */}
        <button
          type="button"
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown(onNitroDown)}
          onPointerUp={handlePointerUp(onNitroUp)}
          onPointerCancel={handlePointerUp(onNitroUp)}
          onLostPointerCapture={onNitroUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Nitro Boost"
          className="w-12 h-12 min-[380px]:w-14 min-[380px]:h-14 sm:w-16 sm:h-16 bg-gradient-to-tr from-cyan-600 to-blue-500 hover:from-cyan-500 hover:to-blue-400 border border-cyan-400/60 rounded-2xl flex items-center justify-center text-white active:scale-95 transition shadow-xl shadow-cyan-500/25 select-none cursor-pointer"
        >
          <Zap className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
        </button>

        {/* Brake + Gas Row */}
        <div className="flex items-end gap-2 min-[380px]:gap-3 sm:gap-4">
          <button
            type="button"
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown(onBrakeDown)}
            onPointerUp={handlePointerUp(onBrakeUp)}
            onPointerCancel={handlePointerUp(onBrakeUp)}
            onLostPointerCapture={onBrakeUp}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Brake"
            className="w-14 h-14 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20 bg-zinc-950/85 hover:bg-zinc-900 border border-zinc-700/80 rounded-2xl sm:rounded-3xl flex items-center justify-center text-rose-400 active:scale-95 transition shadow-xl select-none cursor-pointer"
          >
            <ArrowDown className="w-7 h-7 sm:w-8 sm:h-8" />
          </button>

          <button
            type="button"
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown(onGasDown)}
            onPointerUp={handlePointerUp(onGasUp)}
            onPointerCancel={handlePointerUp(onGasUp)}
            onLostPointerCapture={onGasUp}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Accelerate"
            className="w-16 h-16 min-[380px]:w-20 min-[380px]:h-20 sm:w-24 sm:h-24 bg-gradient-to-tr from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 border border-orange-400/60 rounded-2xl sm:rounded-3xl flex items-center justify-center text-white active:scale-95 transition shadow-xl shadow-orange-600/35 select-none cursor-pointer"
          >
            <ArrowUp className="w-8 h-8 sm:w-10 sm:h-10 stroke-[3]" />
          </button>
        </div>
      </div>
    </div>
  );
};
