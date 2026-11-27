import React, { useState, useEffect } from 'react';
import { X, ArrowLeft, Lock, Check, ArrowUp } from 'lucide-react';
import { PlayerStats, CarData, CarUpgrades } from '../types';
import { INITIAL_CARS, DEFAULT_UPGRADES } from '../data/cars';
import { soundManager } from '../utils/audio';

interface GarageModalProps {
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onClose: () => void;
}

export const GarageModal: React.FC<GarageModalProps> = ({ stats, onUpdateStats, onClose }) => {
  const [selectedId, setSelectedId] = useState<string>(stats.selectedCarId);
  const [notice, setNotice] = useState<string | null>(null);

  const currentCar = INITIAL_CARS.find((c) => c.id === selectedId) || INITIAL_CARS[0];
  const isUnlocked = stats.unlockedCars.includes(currentCar.id);
  const upgrades: CarUpgrades = stats.carUpgrades[currentCar.id] || { ...DEFAULT_UPGRADES };

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(t);
  }, [notice]);

  const handleSelectCar = (car: CarData) => {
    soundManager.playClick();
    setSelectedId(car.id);
    setNotice(null);
  };

  const handleUnlockCar = (car: CarData) => {
    if (stats.coins < car.price) {
      soundManager.playClick();
      setNotice('Not enough coins! Play more races to earn coins.');
      return;
    }
    soundManager.playCoin();
    const newCoins = stats.coins - car.price;
    const newUnlocked = [...stats.unlockedCars, car.id];
    const newUpgrades = {
      ...stats.carUpgrades,
      [car.id]: { ...DEFAULT_UPGRADES },
    };
    onUpdateStats({
      ...stats,
      coins: newCoins,
      unlockedCars: newUnlocked,
      carUpgrades: newUpgrades,
      selectedCarId: car.id,
    });
  };

  const handleEquipCar = (car: CarData) => {
    soundManager.playClick();
    onUpdateStats({
      ...stats,
      selectedCarId: car.id,
    });
  };

  const handleUpgrade = (type: keyof CarUpgrades) => {
    const currentLevel = upgrades[type];
    if (currentLevel >= 5) return;
    const cost = (currentLevel + 1) * 750;
    if (stats.coins < cost) {
      soundManager.playClick();
      setNotice(`Need ${cost.toLocaleString()} coins to upgrade ${type}!`);
      return;
    }

    soundManager.playCoin();
    const newUpgrades: CarUpgrades = {
      ...upgrades,
      [type]: currentLevel + 1,
    };
    onUpdateStats({
      ...stats,
      coins: stats.coins - cost,
      carUpgrades: {
        ...stats.carUpgrades,
        [currentCar.id]: newUpgrades,
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-2 sm:p-4 z-50 select-none overflow-hidden">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 w-full max-w-5xl rounded-2xl sm:rounded-3xl p-3 sm:p-6 md:p-8 shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-2 pb-3 sm:pb-5 border-b border-zinc-800 shrink-0">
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
              <h2 className="text-base sm:text-xl md:text-2xl font-black text-white tracking-wider truncate">CAR GARAGE</h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate">Unlock cars and upgrade performance</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="bg-zinc-900 border border-zinc-800 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl flex items-center gap-1.5">
              <span className="text-amber-400 font-bold text-sm">🪙</span>
              <span className="text-amber-300 font-extrabold text-sm sm:text-lg">{stats.coins.toLocaleString()}</span>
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
        </div>

        {/* Inline Notification Banner */}
        {notice && (
          <div className="mt-3 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold text-center shrink-0">
            {notice}
          </div>
        )}

        {/* Content Body */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mt-3 sm:mt-5 flex-1 min-h-0 overflow-y-auto pr-1">
          {/* Left: Car List */}
          <div className="lg:col-span-2 grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 lg:max-h-full lg:overflow-y-auto lg:pr-1">
            {INITIAL_CARS.map((car) => {
              const unlocked = stats.unlockedCars.includes(car.id);
              const equipped = stats.selectedCarId === car.id;
              const isFocused = selectedId === car.id;
              return (
                <div
                  key={car.id}
                  onClick={() => handleSelectCar(car)}
                  className={`relative p-3 sm:p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between min-w-0 ${
                    isFocused
                      ? 'bg-orange-500/10 border-orange-500 shadow-lg shadow-orange-500/15'
                      : unlocked
                      ? 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
                      : 'bg-zinc-950/80 border-zinc-900 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-orange-400 truncate">
                      {car.bodyStyle}
                    </span>
                    {equipped ? (
                      <span className="bg-orange-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase shrink-0">
                        Equipped
                      </span>
                    ) : unlocked ? (
                      <span className="bg-zinc-800 text-zinc-300 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                        Unlocked
                      </span>
                    ) : (
                      <span className="bg-zinc-800 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                        <Lock className="w-3 h-3 inline" />
                        <span>{car.price.toLocaleString()}</span>
                      </span>
                    )}
                  </div>

                  <div className="h-16 sm:h-20 w-full bg-zinc-950/60 rounded-xl my-1.5 flex items-center justify-center px-2">
                    <div
                      className="w-full max-w-[140px] h-9 rounded-xl shadow-md flex items-center justify-center font-bold text-xs px-2 truncate"
                      style={{ backgroundColor: car.color, color: '#fff' }}
                    >
                      {car.name}
                    </div>
                  </div>

                  <div className="mt-1.5 min-w-0">
                    <h4 className="font-bold text-white text-sm truncate">{car.name}</h4>
                    <p className="text-[11px] text-zinc-400 truncate">
                      Speed: {car.speed} • Acc: {car.acceleration}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Car Stats & Upgrades */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex justify-between items-center gap-2 mb-3">
                <h3 className="text-base sm:text-lg font-black text-white truncate">{currentCar.name}</h3>
                <span className="text-[10px] sm:text-xs text-orange-400 font-bold uppercase shrink-0">
                  {currentCar.bodyStyle}
                </span>
              </div>

              {/* Stats overview */}
              <div className="space-y-2 mb-4 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Speed</span>
                  <span className="text-white font-mono">{currentCar.speed + upgrades.engine * 3}%</span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-orange-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, currentCar.speed + upgrades.engine * 3)}%` }}
                  />
                </div>

                <div className="flex justify-between text-zinc-400">
                  <span>Acceleration</span>
                  <span className="text-white font-mono">{currentCar.acceleration + upgrades.turbo * 3}%</span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-orange-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, currentCar.acceleration + upgrades.turbo * 3)}%` }}
                  />
                </div>

                <div className="flex justify-between text-zinc-400">
                  <span>Handling</span>
                  <span className="text-white font-mono">{currentCar.handling + upgrades.handling * 3}%</span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-orange-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, currentCar.handling + upgrades.handling * 3)}%` }}
                  />
                </div>
              </div>

              {/* Upgrades List if Unlocked */}
              {isUnlocked && (
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <p className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">Performance Upgrades</p>

                  {(['engine', 'turbo', 'brakes', 'handling', 'nitro'] as (keyof CarUpgrades)[]).map((type) => {
                    const level = upgrades[type];
                    const cost = (level + 1) * 750;
                    return (
                      <div
                        key={type}
                        className="flex items-center justify-between bg-zinc-950/60 px-3 py-2 rounded-xl border border-zinc-800 gap-2"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-bold capitalize text-white block truncate">{type}</span>
                          <span className="text-[10px] text-zinc-400 block">Lvl {level}/5</span>
                        </div>
                        {level < 5 ? (
                          <button
                            type="button"
                            onClick={() => handleUpgrade(type)}
                            className="px-2.5 py-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <ArrowUp className="w-3 h-3" />
                            <span>{cost}🪙</span>
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-emerald-400 uppercase shrink-0">MAX</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action Button */}
            <div className="mt-4 sm:mt-6">
              {isUnlocked ? (
                stats.selectedCarId === currentCar.id ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3 bg-emerald-600/20 text-emerald-400 font-bold text-sm rounded-xl border border-emerald-500/30 cursor-default flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Currently Equipped</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleEquipCar(currentCar)}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-xl transition shadow-lg cursor-pointer"
                  >
                    Equip Car
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => handleUnlockCar(currentCar)}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-sm rounded-xl transition shadow-lg cursor-pointer flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Unlock ({currentCar.price.toLocaleString()}🪙)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
