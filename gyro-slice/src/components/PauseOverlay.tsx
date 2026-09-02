import React from 'react';
import { Play, RotateCcw, Home, Volume2, VolumeX, Music } from 'lucide-react';
import { audioService } from '../services/AudioService';

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({
  onResume,
  onRestart,
  onHome,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 z-50 select-none">
      <div className="max-w-xs w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-center">
        <h2 className="text-2xl sm:text-3xl font-black font-['Russo_One'] text-amber-400 mb-6 tracking-wider">
          GAME PAUSED
        </h2>

        <div className="flex flex-col gap-3 mb-6">
          <button
            onClick={() => {
              audioService.playUIClick();
              onResume();
            }}
            className="w-full py-3 sm:py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 font-['Russo_One'] font-bold text-xs sm:text-sm text-slate-950 rounded-xl shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 active:scale-95"
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            RESUME
          </button>

          <button
            onClick={() => {
              audioService.playUIClick();
              onRestart();
            }}
            className="w-full py-2.5 sm:py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 font-mono text-xs text-slate-200 rounded-xl flex items-center justify-center gap-2 active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            RESTART ROUND
          </button>

          <button
            onClick={() => {
              audioService.playUIClick();
              onHome();
            }}
            className="w-full py-2.5 sm:py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 font-mono text-xs text-slate-200 rounded-xl flex items-center justify-center gap-2 active:scale-95"
          >
            <Home className="w-4 h-4" />
            MAIN MENU
          </button>
        </div>

        {/* Audio Toggles */}
        <div className="flex items-center justify-center gap-4 pt-4 border-t border-slate-800">
          <button
            onClick={onToggleSound}
            className={`p-2.5 rounded-xl border transition-colors ${
              soundEnabled ? 'bg-cyan-950 border-cyan-500/40 text-cyan-400' : 'bg-slate-800 border-slate-700 text-slate-500'
            }`}
            title="Toggle Sound Effects"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button
            onClick={onToggleMusic}
            className={`p-2.5 rounded-xl border transition-colors ${
              musicEnabled ? 'bg-pink-950 border-pink-500/40 text-pink-400' : 'bg-slate-800 border-slate-700 text-slate-500'
            }`}
            title="Toggle Arcade Music"
          >
            <Music className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
