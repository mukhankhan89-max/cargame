import React, { useEffect, useRef, useState } from 'react';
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

type ControlKey = 'steerLeft' | 'steerRight' | 'gas' | 'brake' | 'nitro';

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
  const [pressed, setPressed] = useState<Record<ControlKey, boolean>>({
    steerLeft: false,
    steerRight: false,
    gas: false,
    brake: false,
    nitro: false,
  });

  // Track active pointer IDs per control independently so multi-touch and slight thumb drift never drop Gas
  const pointerMapRef = useRef<Map<number, ControlKey>>(new Map());

  const callbacksRef = useRef({
    steerLeft: { down: onSteerLeftDown, up: onSteerLeftUp },
    steerRight: { down: onSteerRightDown, up: onSteerRightUp },
    gas: { down: onGasDown, up: onGasUp },
    brake: { down: onBrakeDown, up: onBrakeUp },
    nitro: { down: onNitroDown, up: onNitroUp },
  });
  callbacksRef.current = {
    steerLeft: { down: onSteerLeftDown, up: onSteerLeftUp },
    steerRight: { down: onSteerRightDown, up: onSteerRightUp },
    gas: { down: onGasDown, up: onGasUp },
    brake: { down: onBrakeDown, up: onBrakeUp },
    nitro: { down: onNitroDown, up: onNitroUp },
  };

  const syncControlActive = (key: ControlKey) => {
    let stillHeld = false;
    pointerMapRef.current.forEach((mappedKey) => {
      if (mappedKey === key) stillHeld = true;
    });
    setPressed((prev) => (prev[key] === stillHeld ? prev : { ...prev, [key]: stillHeld }));
    if (stillHeld) {
      callbacksRef.current[key].down();
    } else {
      callbacksRef.current[key].up();
    }
  };

  useEffect(() => {
    const releasePointer = (e: PointerEvent) => {
      const key = pointerMapRef.current.get(e.pointerId);
      if (!key) return;
      pointerMapRef.current.delete(e.pointerId);
      syncControlActive(key);
    };

    const releaseAll = () => {
      if (pointerMapRef.current.size === 0) return;
      const keysToReset = new Set(pointerMapRef.current.values());
      pointerMapRef.current.clear();
      keysToReset.forEach((k) => {
        callbacksRef.current[k].up();
      });
      setPressed({
        steerLeft: false,
        steerRight: false,
        gas: false,
        brake: false,
        nitro: false,
      });
    };

    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
      window.removeEventListener('blur', releaseAll);
      releaseAll();
    };
  }, []);

  const handlePointerDown = (key: ControlKey) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    pointerMapRef.current.set(e.pointerId, key);
    syncControlActive(key);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const key = pointerMapRef.current.get(e.pointerId);
    if (!key) return;
    pointerMapRef.current.delete(e.pointerId);
    syncControlActive(key);
  };

  return (
    <div className="absolute inset-0 w-full max-w-full overflow-hidden pointer-events-none flex justify-between items-end safe-area-controls pt-2 z-10 select-none">
      {/* Left Side: Steering Buttons */}
      <div className="flex items-center gap-2 min-[380px]:gap-3 sm:gap-4 pointer-events-auto">
        <button
          type="button"
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown('steerLeft')}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Steer Left"
          className={`w-14 h-14 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20 border rounded-2xl sm:rounded-3xl flex items-center justify-center text-white transition shadow-xl select-none cursor-pointer ${
            pressed.steerLeft
              ? 'bg-zinc-800 border-amber-400 scale-95'
              : 'bg-zinc-950/85 hover:bg-zinc-900 border-zinc-700/80'
          }`}
        >
          <ChevronLeft className="w-7 h-7 sm:w-9 sm:h-9" />
        </button>

        <button
          type="button"
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown('steerRight')}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Steer Right"
          className={`w-14 h-14 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20 border rounded-2xl sm:rounded-3xl flex items-center justify-center text-white transition shadow-xl select-none cursor-pointer ${
            pressed.steerRight
              ? 'bg-zinc-800 border-amber-400 scale-95'
              : 'bg-zinc-950/85 hover:bg-zinc-900 border-zinc-700/80'
          }`}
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
          onPointerDown={handlePointerDown('nitro')}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Nitro Boost"
          className={`w-12 h-12 min-[380px]:w-14 min-[380px]:h-14 sm:w-16 sm:h-16 bg-gradient-to-tr from-cyan-600 to-blue-500 hover:from-cyan-500 hover:to-blue-400 border rounded-2xl flex items-center justify-center text-white transition shadow-xl shadow-cyan-500/25 select-none cursor-pointer ${
            pressed.nitro ? 'border-white scale-95 ring-2 ring-cyan-300' : 'border-cyan-400/60'
          }`}
        >
          <Zap className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
        </button>

        {/* Brake + Gas Row */}
        <div className="flex items-end gap-2 min-[380px]:gap-3 sm:gap-4">
          <button
            type="button"
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown('brake')}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Brake"
            className={`w-14 h-14 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20 border rounded-2xl sm:rounded-3xl flex items-center justify-center text-rose-400 transition shadow-xl select-none cursor-pointer ${
              pressed.brake
                ? 'bg-rose-950/90 border-rose-400 scale-95'
                : 'bg-zinc-950/85 hover:bg-zinc-900 border-zinc-700/80'
            }`}
          >
            <ArrowDown className="w-7 h-7 sm:w-8 sm:h-8" />
          </button>

          <button
            type="button"
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown('gas')}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Accelerate"
            className={`w-16 h-16 min-[380px]:w-20 min-[380px]:h-20 sm:w-24 sm:h-24 bg-gradient-to-tr from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 border rounded-2xl sm:rounded-3xl flex items-center justify-center text-white transition shadow-xl shadow-orange-600/35 select-none cursor-pointer ${
              pressed.gas ? 'border-white scale-95 ring-2 ring-amber-300' : 'border-orange-400/60'
            }`}
          >
            <ArrowUp className="w-8 h-8 sm:w-10 sm:h-10 stroke-[3]" />
          </button>
        </div>
      </div>
    </div>
  );
};
