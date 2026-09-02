import React from 'react';
import { ControlMode } from '../types/game';
import { Heart, Pause, Smartphone, Hand, Smile, MousePointer } from 'lucide-react';
import { audioService } from '../services/AudioService';

interface HUDProps {
  score: number;
  combo: number;
  lives: number;
  level: number;
  controlMode: ControlMode;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({ score, combo, lives, level, controlMode, onPause }) => {
  const getModeBadge = () => {
    switch (controlMode) {
      case 'gyro':
        return { label: 'GYRO', icon: <Smartphone className="w-3 h-3" />, color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/80' };
      case 'finger':
        return { label: 'FINGER', icon: <Hand className="w-3 h-3" />, color: 'text-pink-400 border-pink-500/40 bg-pink-950/80' };
      case 'nose':
        return { label: 'NOSE', icon: <Smile className="w-3 h-3" />, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/80' };
      default:
        return { label: 'TOUCH/MOUSE', icon: <MousePointer className="w-3 h-3" />, color: 'text-purple-400 border-purple-500/40 bg-purple-950/80' };
    }
  };

  const badge = getModeBadge();

  return (
    <div className="absolute inset-0 pointer-events-none p-3 sm:p-6 flex flex-col justify-between select-none z-20">
      {/* Top Header Bar */}
      <div className="flex items-start justify-between w-full">
        {/* Score & Combo */}
        <div className="flex flex-col">
          <span className="text-slate-400 text-[10px] sm:text-xs font-mono tracking-widest">SCORE</span>
          <div className="text-3xl sm:text-5xl font-black font-['Russo_One'] text-amber-300 drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]">
            {score}
          </div>

          {/* Combo Multiplier Banner */}
          {combo > 1 && (
            <div className="animate-bounce mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-500/20 border border-amber-400 text-amber-300 rounded-full font-['Russo_One'] font-bold text-xs sm:text-sm tracking-wider shadow-[0_0_15px_rgba(245,158,11,0.5)]">
              ⚡ COMBO {combo}x!
            </div>
          )}
        </div>

        {/* Center Level & Mode Badge */}
        <div className="bg-slate-900/90 border border-slate-800 backdrop-blur-md px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3">
          <div className={`flex items-center gap-1 border px-2 py-0.5 rounded-lg text-[10px] sm:text-xs font-mono ${badge.color}`}>
            {badge.icon}
            <span>{badge.label}</span>
          </div>
          <div className="text-[10px] sm:text-xs font-mono text-cyan-400">
            LVL <span className="font-bold text-white font-['Russo_One'] text-xs sm:text-sm">{level}</span>
          </div>
        </div>

        {/* Right Lives & Pause */}
        <div className="flex items-center gap-2 sm:gap-4 pointer-events-auto">
          {/* Hearts Lives */}
          <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl">
            {[1, 2, 3].map((heartIndex) => (
              <Heart
                key={heartIndex}
                className={`w-4 h-4 sm:w-6 sm:h-6 transition-all duration-300 ${
                  heartIndex <= lives
                    ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.7)] scale-100'
                    : 'text-slate-700 fill-slate-800 scale-90 opacity-40'
                }`}
              />
            ))}
          </div>

          {/* Pause Button */}
          <button
            onClick={() => {
              audioService.playUIClick();
              onPause();
            }}
            className="p-2 sm:p-3 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl sm:rounded-2xl transition-colors shadow-lg active:scale-95"
            title="Pause Game"
          >
            <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
};
