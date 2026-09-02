import React from 'react';
import { ControlMode } from '../types/game';
import { Smartphone, Hand, Smile, MousePointer, Volume2, VolumeX, Music, Trophy, Zap } from 'lucide-react';
import { audioService } from '../services/AudioService';

interface LandingPageProps {
  onSelectMode: (mode: ControlMode) => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onViewLeaderboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectMode,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onViewLeaderboard,
}) => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-between p-4 sm:p-6 relative overflow-y-auto sm:overflow-hidden select-none">
      {/* Dynamic Background Glow Elements */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-64 sm:w-80 h-64 sm:h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header / Title */}
      <div className="text-center z-10 mt-2 sm:mt-6 mb-4 sm:mb-8">
        <div className="inline-flex items-center gap-1.5 bg-orange-950/70 border border-orange-500/40 text-orange-400 px-3.5 py-1 rounded-full text-[10px] sm:text-xs font-mono tracking-widest uppercase mb-3 shadow-lg shadow-orange-500/10">
          <Zap className="w-3 h-3 text-amber-400 animate-pulse" />
          Motion-Controlled Arcade Action
        </div>
        <h1 className="text-5xl sm:text-7xl md:text-8xl font-black font-['Russo_One'] tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 drop-shadow-[0_0_35px_rgba(249,115,22,0.5)]">
          FRUITS RUSH
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm md:text-base max-w-md mx-auto mt-2 font-medium px-2">
          Slice fast, dodge bombs! Control the blade using your smartphone gyro, camera fingertip, or hands-free nose movement.
        </p>
      </div>

      {/* Control Mode Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-6 max-w-4xl w-full z-10 mb-4 sm:mb-8">
        {/* Gyro Mode Card */}
        <div
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('gyro');
          }}
          className="group relative bg-slate-900/80 border border-cyan-500/30 hover:border-cyan-400 p-4 sm:p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(6,182,212,0.3)] flex flex-col items-center text-center active:scale-95"
        >
          <div className="w-12 sm:w-16 h-12 sm:h-16 rounded-2xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-2 sm:mb-4 group-hover:scale-110 transition-transform">
            <Smartphone className="w-6 sm:w-8 h-6 sm:h-8" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold font-['Russo_One'] text-cyan-300 mb-1">GYROSCOPE</h3>
          <p className="text-slate-400 text-[11px] sm:text-xs leading-relaxed hidden sm:block">
            Scan QR code with your phone. Stream smartphone orientation & motion directly to desktop!
          </p>
          <div className="mt-2 sm:mt-4 px-2.5 py-0.5 sm:py-1 bg-cyan-950/80 text-cyan-400 border border-cyan-500/40 rounded-full text-[10px] font-mono">
            Phone Controller
          </div>
        </div>

        {/* Finger Mode Card */}
        <div
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('finger');
          }}
          className="group relative bg-slate-900/80 border border-pink-500/30 hover:border-pink-400 p-4 sm:p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(236,72,153,0.3)] flex flex-col items-center text-center active:scale-95"
        >
          <div className="w-12 sm:w-16 h-12 sm:h-16 rounded-2xl bg-pink-950 border border-pink-500/40 flex items-center justify-center text-pink-400 mb-2 sm:mb-4 group-hover:scale-110 transition-transform">
            <Hand className="w-6 sm:w-8 h-6 sm:h-8" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold font-['Russo_One'] text-pink-300 mb-1">FINGER TRACKING</h3>
          <p className="text-slate-400 text-[11px] sm:text-xs leading-relaxed hidden sm:block">
            Uses MediaPipe webcam vision to track your index fingertip. Slice fruit by moving your hand!
          </p>
          <div className="mt-2 sm:mt-4 px-2.5 py-0.5 sm:py-1 bg-pink-950/80 text-pink-400 border border-pink-500/40 rounded-full text-[10px] font-mono">
            Webcam Required
          </div>
        </div>

        {/* Nose Mode Card */}
        <div
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('nose');
          }}
          className="group relative bg-slate-900/80 border border-emerald-500/30 hover:border-emerald-400 p-4 sm:p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] flex flex-col items-center text-center active:scale-95"
        >
          <div className="w-12 sm:w-16 h-12 sm:h-16 rounded-2xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-2 sm:mb-4 group-hover:scale-110 transition-transform">
            <Smile className="w-6 sm:w-8 h-6 sm:h-8" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold font-['Russo_One'] text-emerald-300 mb-1">NOSE TRACKING</h3>
          <p className="text-slate-400 text-[11px] sm:text-xs leading-relaxed hidden sm:block">
            Hands-free arcade slicing! Move your head/nose to steer the blade across the arena.
          </p>
          <div className="mt-2 sm:mt-4 px-2.5 py-0.5 sm:py-1 bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 rounded-full text-[10px] font-mono">
            Hands-Free Mode
          </div>
        </div>
      </div>

      {/* Mouse Debug / Fallback & Action Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 z-10 mb-2 sm:mb-6">
        <button
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('mouse');
          }}
          className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-purple-900 to-indigo-900 hover:from-purple-800 hover:to-indigo-800 border border-purple-500/40 hover:border-purple-400 text-purple-200 rounded-xl font-mono text-[11px] sm:text-xs flex items-center gap-2 transition-all shadow-md active:scale-95"
        >
          <MousePointer className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
          MOUSE / TOUCH SLICE
        </button>

        <button
          onClick={onViewLeaderboard}
          className="px-4 sm:px-5 py-2 sm:py-2.5 bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-400 rounded-xl font-mono text-[11px] sm:text-xs flex items-center gap-2 transition-all active:scale-95"
        >
          <Trophy className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
          LEADERBOARD
        </button>

        <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 rounded-xl p-1">
          <button
            onClick={onToggleSound}
            className={`p-1.5 sm:p-2 rounded-lg transition-colors ${soundEnabled ? 'text-cyan-400 bg-cyan-950/60' : 'text-slate-500'}`}
            title="Toggle Sound Effects"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleMusic}
            className={`p-1.5 sm:p-2 rounded-lg transition-colors ${musicEnabled ? 'text-pink-400 bg-pink-950/60' : 'text-slate-500'}`}
            title="Toggle Arcade Music"
          >
            <Music className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
