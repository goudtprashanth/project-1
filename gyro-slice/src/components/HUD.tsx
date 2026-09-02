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
        return { label: 'GYRO MODE', icon: <Smartphone className="w-3.5 h-3.5" />, color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/80' };
      case 'finger':
        return { label: 'FINGER MODE', icon: <Hand className="w-3.5 h-3.5" />, color: 'text-pink-400 border-pink-500/40 bg-pink-950/80' };
      case 'nose':
        return { label: 'NOSE MODE', icon: <Smile className="w-3.5 h-3.5" />, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/80' };
      default:
        return { label: 'MOUSE DEBUG', icon: <MousePointer className="w-3.5 h-3.5" />, color: 'text-purple-400 border-purple-500/40 bg-purple-950/80' };
    }
  };

  const badge = getModeBadge();

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between select-none z-20">
      {/* Top Header Bar */}
      <div className="flex items-start justify-between w-full">
        {/* Score & Combo */}
        <div className="flex flex-col gap-1">
          <span className="text-slate-400 text-xs font-mono tracking-widest">SCORE</span>
          <div className="text-5xl font-black font-['Orbitron'] text-cyan-300 drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            {score}
          </div>

          {/* Combo Multiplier Banner */}
          {combo > 1 && (
            <div className="animate-bounce mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 border border-amber-400 text-amber-300 rounded-full font-['Orbitron'] font-bold text-sm tracking-wider shadow-[0_0_15px_rgba(245,158,11,0.5)]">
              ⚡ COMBO {combo}x!
            </div>
          )}
        </div>

        {/* Center Level Badge */}
        <div className="bg-slate-900/90 border border-slate-800 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-3">
          <div className={`flex items-center gap-1.5 border px-2.5 py-1 rounded-lg text-xs font-mono ${badge.color}`}>
            {badge.icon}
            {badge.label}
          </div>
          <div className="text-xs font-mono text-cyan-400">
            LEVEL <span className="font-bold text-white font-['Orbitron'] text-sm">{level}</span>
          </div>
        </div>

        {/* Right Lives & Pause */}
        <div className="flex items-center gap-4 pointer-events-auto">
          {/* Hearts Lives */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 px-3.5 py-2 rounded-2xl">
            {[1, 2, 3].map((heartIndex) => (
              <Heart
                key={heartIndex}
                className={`w-6 h-6 transition-all duration-300 ${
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
            className="p-3 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-2xl transition-colors shadow-lg"
            title="Pause Game"
          >
            <Pause className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
};
