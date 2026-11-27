import React from 'react';
import { X, ArrowLeft, Volume2, Sliders, Gauge } from 'lucide-react';
import { GameSettings, SpeedPreset } from '../types';
import { soundManager } from '../utils/audio';
import { SPEED_PRESETS } from '../utils/storage';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onUpdateSettings, onClose }) => {
  const handleChange = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    soundManager.playClick();
    const updated = { ...settings, [key]: value };
    onUpdateSettings(updated);
    if (key === 'sfxEnabled') {
      soundManager.setEnabled(value as boolean);
    }
  };

  const handleSelectSpeedPreset = (preset: SpeedPreset) => {
    soundManager.playClick();
    onUpdateSettings({
      ...settings,
      speedPreset: preset,
      maxSpeedSetting: SPEED_PRESETS[preset].maxSpeed,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-2 sm:p-4 z-50 select-none overflow-hidden">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 w-full max-w-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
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
              <h2 className="text-base sm:text-xl md:text-2xl font-black text-white tracking-wider truncate">GAME SETTINGS</h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate">Configure speed profile, audio, and graphics</p>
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

        {/* Settings Options */}
        <div className="space-y-4 sm:space-y-5 mt-4 flex-1 min-h-0 overflow-y-auto pr-1">
          {/* Speed Profile & Max Speed Control */}
          <div className="bg-zinc-900/60 p-3.5 sm:p-4 rounded-2xl border border-zinc-800">
            <div className="flex items-center gap-3 mb-3">
              <Gauge className="w-5 h-5 text-orange-400 shrink-0" />
              <div className="min-w-0">
                <h4 className="font-bold text-white text-sm truncate">
                  Speed Mode: {SPEED_PRESETS[settings.speedPreset || 'normal'].label} ({settings.maxSpeedSetting} KM/H)
                </h4>
                <p className="text-xs text-zinc-400">
                  {SPEED_PRESETS[settings.speedPreset || 'normal'].description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              {(['beginner', 'normal', 'advanced', 'pro'] as SpeedPreset[]).map((presetKey) => {
                const preset = SPEED_PRESETS[presetKey];
                const active = (settings.speedPreset || 'normal') === presetKey;
                return (
                  <button
                    type="button"
                    key={presetKey}
                    onClick={() => handleSelectSpeedPreset(presetKey)}
                    className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer flex flex-col items-center ${
                      active
                        ? 'bg-orange-600 text-white shadow-lg'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{preset.label}</span>
                    <span className="text-[10px] opacity-80 font-mono">{preset.maxSpeed} KM/H</span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
              <span>Fine-Tune Top Speed</span>
              <span className="font-mono text-white font-bold">{settings.maxSpeedSetting} KM/H</span>
            </div>
            <input
              type="range"
              min="80"
              max="260"
              step="10"
              value={settings.maxSpeedSetting}
              onChange={(e) => handleChange('maxSpeedSetting', parseInt(e.target.value, 10))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Audio */}
          <div className="flex items-center justify-between gap-3 bg-zinc-900/60 p-3.5 sm:p-4 rounded-2xl border border-zinc-800">
            <div className="flex items-center gap-3 min-w-0">
              <Volume2 className="w-5 h-5 text-orange-400 shrink-0" />
              <div className="min-w-0">
                <h4 className="font-bold text-white text-sm">Sound Effects & Engine</h4>
                <p className="text-xs text-zinc-400">Enable realistic engine and crash audio</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.sfxEnabled}
              onChange={(e) => handleChange('sfxEnabled', e.target.checked)}
              className="w-5 h-5 accent-orange-500 rounded cursor-pointer shrink-0"
            />
          </div>

          {/* Speed Unit */}
          <div className="bg-zinc-900/60 p-3.5 sm:p-4 rounded-2xl border border-zinc-800">
            <h4 className="font-bold text-white text-sm mb-2">Speedometer Unit</h4>
            <div className="grid grid-cols-2 gap-2">
              {(['kmh', 'mph'] as const).map((unit) => (
                <button
                  type="button"
                  key={unit}
                  onClick={() => handleChange('unit', unit)}
                  className={`py-2 rounded-xl font-bold text-xs uppercase transition cursor-pointer ${
                    settings.unit === unit
                      ? 'bg-orange-600 text-white shadow-lg'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {unit === 'kmh' ? 'KM/H' : 'MPH'}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Quality */}
          <div className="bg-zinc-900/60 p-3.5 sm:p-4 rounded-2xl border border-zinc-800">
            <div className="flex items-center gap-3 mb-3">
              <Sliders className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <h4 className="font-bold text-white text-sm">Graphics Quality</h4>
                <p className="text-xs text-zinc-400">Adjust shadow and detail density for smooth mobile FPS</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as const).map((q) => (
                <button
                  type="button"
                  key={q}
                  onClick={() => handleChange('graphicsQuality', q)}
                  className={`py-2.5 rounded-xl font-bold text-xs uppercase transition cursor-pointer ${
                    settings.graphicsQuality === q
                      ? 'bg-orange-600 text-white shadow-lg'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
