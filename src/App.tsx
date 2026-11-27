/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { GameMode, GameSettings, PlayerStats, GameStats, LevelData } from './types';
import { loadPlayerStats, savePlayerStats, loadGameSettings, saveGameSettings } from './utils/storage';
import { INITIAL_CARS } from './data/cars';
import { ALL_LEVELS } from './data/levels';
import { MainMenu } from './components/MainMenu';
import { GarageModal } from './components/GarageModal';
import { GameModesModal } from './components/GameModesModal';
import { MissionsModal } from './components/MissionsModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { SettingsModal } from './components/SettingsModal';
import { HUD } from './components/HUD';
import { MobileControls } from './components/MobileControls';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { VictoryModal } from './components/VictoryModal';
import { GameCanvas } from './game/GameCanvas';
import { soundManager } from './utils/audio';

type ScreenState = 'menu' | 'ready' | 'playing' | 'paused' | 'stopped' | 'gameover' | 'victory';
type ModalState = 'none' | 'garage' | 'modes' | 'missions' | 'levels' | 'settings' | 'rewards';
type CountdownValue = 3 | 2 | 1 | 'GO' | null;

const INITIAL_CONTROLS = {
  steerLeft: false,
  steerRight: false,
  gas: false,
  brake: false,
  nitro: false,
};

const INITIAL_LIVE_STATS: GameStats = {
  coins: 0,
  score: 0,
  distance: 0,
  speed: 0,
  nitro: 100,
  combo: 1,
  multiplier: 1,
};

export default function App() {
  const [stats, setStats] = useState<PlayerStats>(loadPlayerStats);
  const [settings, setSettings] = useState<GameSettings>(loadGameSettings);
  const [screen, setScreen] = useState<ScreenState>('menu');
  const [modal, setModal] = useState<ModalState>('none');
  const [gameMode, setGameMode] = useState<GameMode>('level');
  const [selectedLevel, setSelectedLevel] = useState<LevelData | null>(ALL_LEVELS[0]);
  const [runId, setRunId] = useState<number>(1);
  const [isSceneLoading, setIsSceneLoading] = useState<boolean>(false);
  const [countdownValue, setCountdownValue] = useState<CountdownValue>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [liveStats, setLiveStats] = useState<GameStats>(INITIAL_LIVE_STATS);
  const [lastGameStats, setLastGameStats] = useState<GameStats>(INITIAL_LIVE_STATS);
  const [earnedCoins, setEarnedCoins] = useState<number>(0);
  const [wonLevelTitle, setWonLevelTitle] = useState<string>('Level 1: Countryside Run');
  const [wonStars, setWonStars] = useState<number>(3);
  const [wonDistance, setWonDistance] = useState<number>(1000);

  // Mobile controls state
  const [controls, setControls] = useState(INITIAL_CONTROLS);

  const resetControls = useCallback(() => {
    setControls(INITIAL_CONTROLS);
  }, []);

  useEffect(() => {
    const handleVisibilityOrBlur = () => {
      if (document.hidden) {
        resetControls();
      }
    };
    window.addEventListener('blur', resetControls);
    document.addEventListener('visibilitychange', handleVisibilityOrBlur);
    return () => {
      window.removeEventListener('blur', resetControls);
      document.removeEventListener('visibilitychange', handleVisibilityOrBlur);
    };
  }, [resetControls]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    savePlayerStats(stats);
  }, [stats]);

  useEffect(() => {
    saveGameSettings(settings);
    soundManager.setEnabled(settings.sfxEnabled);
    soundManager.setVolume(settings.audioVolume);
  }, [settings]);

  const currentCar = INITIAL_CARS.find((c) => c.id === stats.selectedCarId) || INITIAL_CARS[0];
  const currentUpgrades = stats.carUpgrades[currentCar.id] || { engine: 0, turbo: 0, brakes: 0, handling: 0, nitro: 0 };

  const triggerLoadingTransition = useCallback(() => {
    setIsSceneLoading(true);
  }, []);

  useEffect(() => {
    if (!isSceneLoading) return;
    const safety = window.setTimeout(() => setIsSceneLoading(false), 1200);
    return () => window.clearTimeout(safety);
  }, [isSceneLoading]);

  const handleSceneReady = useCallback(() => {
    window.setTimeout(() => {
      setIsSceneLoading(false);
    }, 320);
  }, []);

  useEffect(() => {
    if (screen !== 'playing' || isSceneLoading || countdownValue === null) return;

    if (countdownValue === 3 || countdownValue === 2 || countdownValue === 1) {
      soundManager.playClick();
    } else if (countdownValue === 'GO') {
      soundManager.playCoin();
    }

    const delay = countdownValue === 'GO' ? 450 : 650;
    const timer = window.setTimeout(() => {
      setCountdownValue((prev) => {
        if (prev === 3) return 2;
        if (prev === 2) return 1;
        if (prev === 1) return 'GO';
        return null;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [screen, isSceneLoading, countdownValue]);

  const handleStartGame = (modeOverride?: GameMode, levelOverride?: LevelData | null) => {
    const nextMode = modeOverride || gameMode;
    const nextLevel = levelOverride !== undefined ? levelOverride : (nextMode === 'level' ? (selectedLevel || ALL_LEVELS[0]) : null);
    setGameMode(nextMode);
    setSelectedLevel(nextLevel);
    setLiveStats({ ...INITIAL_LIVE_STATS });
    resetControls();
    triggerLoadingTransition();
    setCountdownValue(3);
    setRunId((id) => id + 1);
    setScreen('playing');
  };

  const handleRestart = () => {
    setLiveStats({ ...INITIAL_LIVE_STATS });
    resetControls();
    triggerLoadingTransition();
    setCountdownValue(3);
    setRunId((id) => id + 1);
    setScreen('playing');
  };

  const handleGameOver = (finalStats: GameStats, earned: number) => {
    resetControls();
    setCountdownValue(null);
    setIsSceneLoading(false);
    setLastGameStats(finalStats);
    setLiveStats(finalStats);
    setEarnedCoins(earned);
    setScreen('gameover');

    const newCoins = stats.coins + earned;
    const newHighScore = Math.max(stats.highScore, finalStats.score);
    const newMaxDistance = Math.max(stats.maxDistance, finalStats.distance);
    setStats((prev) => ({
      ...prev,
      coins: newCoins,
      highScore: newHighScore,
      maxDistance: newMaxDistance,
    }));
  };

  const handleVictory = (levelId: number, reward: number, stars: number, distanceDriven?: number) => {
    resetControls();
    setCountdownValue(null);
    setIsSceneLoading(false);
    setScreen('victory');
    setEarnedCoins(reward);
    setWonStars(stars);
    setWonDistance(distanceDriven || liveStats.distance);
    const lvl = ALL_LEVELS.find((l) => l.id === levelId);
    setWonLevelTitle(lvl ? lvl.title : `Level ${levelId}`);

    const newCoins = stats.coins + reward;
    const newCompleted = [...new Set([...stats.completedLevels, levelId])];
    const newUnlockedLevel = Math.max(stats.unlockedLevel || 1, levelId + 1);
    const prevStars = stats.levelStars[levelId] || 0;
    const newStars = Math.max(prevStars, stars);

    setStats((prev) => ({
      ...prev,
      coins: newCoins,
      completedLevels: newCompleted,
      unlockedLevel: newUnlockedLevel,
      levelStars: {
        ...prev.levelStars,
        [levelId]: newStars,
      },
    }));
  };

  const handleClaimDailyReward = () => {
    soundManager.playCoin();
    setStats((prev) => ({
      ...prev,
      coins: prev.coins + 1000,
    }));
    setToastMessage('Daily Bonus Claimed! +1,000 Coins added.');
  };

  const canvasGameState = screen === 'playing' ? 'playing' : screen === 'stopped' ? 'stopped' : screen === 'paused' ? 'paused' : 'playing';

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-black font-sans select-none">
      {/* Toast Notification (replaces window.alert) */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] bg-zinc-900 border border-amber-500/50 text-amber-300 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-2xl shadow-2xl text-center">
          {toastMessage}
        </div>
      )}

      {/* Smooth Short Loading Transition Overlay */}
      {isSceneLoading && (screen === 'playing' || screen === 'stopped') && (
        <div className="fixed inset-0 z-40 bg-gradient-to-br from-sky-600 via-blue-700 to-slate-950 flex flex-col items-center justify-center p-6 text-center pointer-events-auto">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-yellow-400 flex items-center justify-center shadow-xl shadow-orange-500/40 mb-4">
            <span className="text-2xl font-black text-slate-950">TC</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wider uppercase mb-1">
            {gameMode === 'level' && selectedLevel ? selectedLevel.title : 'Traffic Champion'}
          </h2>
          <p className="text-xs sm:text-sm text-sky-100/90 font-semibold mb-4">
            Preparing Highway & Moving Traffic...
          </p>
          <div className="w-48 sm:w-56 h-2 bg-slate-900/70 rounded-full overflow-hidden border border-sky-300/30">
            <div className="h-full w-4/5 bg-gradient-to-r from-orange-500 via-yellow-400 to-cyan-400 rounded-full" />
          </div>
        </div>
      )}

      {/* 3D Game Canvas when playing, paused, or stopped */}
      {(screen === 'playing' || screen === 'paused' || screen === 'stopped') && (
        <GameCanvas
          key={runId}
          mode={gameMode}
          level={selectedLevel}
          car={currentCar}
          upgrades={currentUpgrades}
          settings={settings}
          gameState={canvasGameState}
          isCountdownActive={countdownValue === 3 || countdownValue === 2 || countdownValue === 1}
          onGameOver={handleGameOver}
          onVictory={handleVictory}
          onUpdateStats={setLiveStats}
          onSceneReady={handleSceneReady}
          controlsState={controls}
        />
      )}

      {/* HUD during active or stopped gameplay */}
      {(screen === 'playing' || screen === 'stopped') && (
        <HUD
          stats={liveStats}
          settings={settings}
          gameState={screen}
          mode={gameMode}
          level={selectedLevel}
          onStart={() => setScreen('playing')}
          onResume={() => setScreen('playing')}
          onStop={() => {
            resetControls();
            setCountdownValue(null);
            setScreen('stopped');
          }}
          onPause={() => {
            resetControls();
            setScreen('paused');
          }}
        />
      )}

      {/* 3-2-1-GO Starting Countdown Overlay */}
      {!isSceneLoading && screen === 'playing' && countdownValue !== null && (
        <div className="fixed inset-x-0 top-[22%] sm:top-[20%] z-30 flex flex-col items-center justify-center pointer-events-none px-4">
          <div
            className={`px-7 py-3 sm:px-9 sm:py-4 rounded-3xl border-2 shadow-2xl flex flex-col items-center justify-center ${
              countdownValue === 'GO'
                ? 'bg-emerald-950/95 border-emerald-400 text-emerald-300'
                : 'bg-zinc-950/95 border-amber-400/80 text-amber-300'
            }`}
          >
            <span className="text-4xl sm:text-6xl font-black tracking-wider font-mono leading-none">
              {countdownValue === 'GO' ? 'GO!' : countdownValue}
            </span>
            <span className="mt-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-zinc-200">
              {countdownValue === 'GO' ? 'Hold Gas to Accelerate' : 'Get Ready • 0 KM/H'}
            </span>
          </div>
        </div>
      )}

      {/* Touch Controls active only during playing state */}
      {screen === 'playing' && (
        <MobileControls
          onSteerLeftDown={() => setControls((c) => ({ ...c, steerLeft: true }))}
          onSteerLeftUp={() => setControls((c) => ({ ...c, steerLeft: false }))}
          onSteerRightDown={() => setControls((c) => ({ ...c, steerRight: true }))}
          onSteerRightUp={() => setControls((c) => ({ ...c, steerRight: false }))}
          onGasDown={() => setControls((c) => ({ ...c, gas: true }))}
          onGasUp={() => setControls((c) => ({ ...c, gas: false }))}
          onBrakeDown={() => setControls((c) => ({ ...c, brake: true }))}
          onBrakeUp={() => setControls((c) => ({ ...c, brake: false }))}
          onNitroDown={() => setControls((c) => ({ ...c, nitro: true }))}
          onNitroUp={() => setControls((c) => ({ ...c, nitro: false }))}
        />
      )}

      {/* Main Menu */}
      {screen === 'menu' && (
        <MainMenu
          stats={stats}
          settings={settings}
          onStartGame={() => {
            const currentLvl = ALL_LEVELS.find((l) => l.id === (stats.unlockedLevel || 1)) || ALL_LEVELS[0];
            handleStartGame('level', currentLvl);
          }}
          onOpenModes={() => setModal('modes')}
          onOpenGarage={() => setModal('garage')}
          onOpenMissions={() => setModal('missions')}
          onOpenLevels={() => setModal('levels')}
          onOpenRewards={handleClaimDailyReward}
          onOpenSettings={() => setModal('settings')}
          onToggleAudio={() => setSettings((s) => ({ ...s, sfxEnabled: !s.sfxEnabled }))}
        />
      )}

      {/* Pause Modal */}
      {screen === 'paused' && modal === 'none' && (
        <PauseModal
          onResume={() => setScreen('playing')}
          onRestart={handleRestart}
          onEndGame={() => handleGameOver(liveStats, Math.round(liveStats.coins))}
          onOpenSettings={() => setModal('settings')}
          onHome={() => {
            resetControls();
            setCountdownValue(null);
            setScreen('menu');
          }}
        />
      )}

      {/* Game Over Modal */}
      {screen === 'gameover' && (
        <GameOverModal
          stats={lastGameStats}
          earnedCoins={earnedCoins}
          onRestart={handleRestart}
          onHome={() => setScreen('menu')}
        />
      )}

      {/* Victory Modal */}
      {screen === 'victory' && (
        <VictoryModal
          missionTitle={wonLevelTitle}
          rewardCoins={earnedCoins}
          stars={wonStars}
          distance={wonDistance}
          onNext={() => {
            if (selectedLevel) {
              const nextLvl = ALL_LEVELS.find((l) => l.id === selectedLevel.id + 1);
              if (nextLvl) {
                handleStartGame('level', nextLvl);
                return;
              }
            }
            setScreen('menu');
          }}
          onHome={() => setScreen('menu')}
        />
      )}

      {/* Modals */}
      {modal === 'garage' && (
        <GarageModal
          stats={stats}
          onUpdateStats={setStats}
          onClose={() => {
            setModal('none');
            if (screen === 'paused') {
              setScreen('playing');
            }
          }}
        />
      )}

      {modal === 'modes' && (
        <GameModesModal
          currentMode={gameMode}
          onSelectMode={(m) => {
            setGameMode(m);
            if (m === 'level') {
              setModal('levels');
            } else {
              setModal('none');
              handleStartGame(m, null);
            }
          }}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'levels' && (
        <LevelSelectModal
          stats={stats}
          onSelectLevel={(lvl) => {
            handleStartGame('level', lvl);
          }}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'missions' && (
        <MissionsModal
          stats={stats}
          onUpdateStats={setStats}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={setSettings}
          onClose={() => {
            setModal('none');
            if (screen === 'paused') {
              setScreen('playing');
            }
          }}
        />
      )}
    </div>
  );
}
