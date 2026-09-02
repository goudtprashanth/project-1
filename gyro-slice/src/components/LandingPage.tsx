import React from 'react';
import { ControlMode } from '../types/game';
import { Smartphone, Hand, Smile, MousePointer, Volume2, VolumeX, Music, Info, Trophy } from 'lucide-react';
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
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background Glow Elements */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header / Title */}
      <div className="text-center z-10 mb-10">
        <div className="inline-block bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 px-4 py-1.5 rounded-full text-xs font-mono tracking-widest uppercase mb-4 shadow-lg shadow-cyan-500/10">
          Motion-Controlled Arcade Slicing
        </div>
        <h1 className="text-6xl md:text-8xl font-black font-['Orbitron'] tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-emerald-400 drop-shadow-[0_0_25px_rgba(6,182,212,0.4)]">
          GYRO SLICE
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-lg mx-auto mt-3 font-medium">
          Control the virtual blade using your smartphone gyroscope, webcam index fingertip, or hands-free nose movement!
        </p>
      </div>

      {/* Control Mode Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full z-10 mb-10">
        {/* Gyro Mode Card */}
        <div
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('gyro');
          }}
          className="group relative bg-slate-900/80 border border-cyan-500/30 hover:border-cyan-400 p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] flex flex-col items-center text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform">
            <Smartphone className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold font-['Orbitron'] text-cyan-300 mb-2">GYROSCOPE</h3>
          <p className="text-slate-400 text-xs leading-relaxed">
            Scan QR code with your phone. Stream smartphone orientation & motion directly to desktop via WebSockets!
          </p>
          <div className="mt-4 px-3 py-1 bg-cyan-950/80 text-cyan-400 border border-cyan-500/40 rounded-full text-[11px] font-mono">
            Phone Controller Required
          </div>
        </div>

        {/* Finger Mode Card */}
        <div
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('finger');
          }}
          className="group relative bg-slate-900/80 border border-pink-500/30 hover:border-pink-400 p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_0_30px_rgba(236,72,153,0.3)] flex flex-col items-center text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-pink-950 border border-pink-500/40 flex items-center justify-center text-pink-400 mb-4 group-hover:scale-110 transition-transform">
            <Hand className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold font-['Orbitron'] text-pink-300 mb-2">FINGER TRACKING</h3>
          <p className="text-slate-400 text-xs leading-relaxed">
            Uses MediaPipe webcam vision to track your index fingertip. Slice fruit by wafting your hand!
          </p>
          <div className="mt-4 px-3 py-1 bg-pink-950/80 text-pink-400 border border-pink-500/40 rounded-full text-[11px] font-mono">
            Desktop Webcam Required
          </div>
        </div>

        {/* Nose Mode Card */}
        <div
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('nose');
          }}
          className="group relative bg-slate-900/80 border border-emerald-500/30 hover:border-emerald-400 p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] flex flex-col items-center text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
            <Smile className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold font-['Orbitron'] text-emerald-300 mb-2">NOSE TRACKING</h3>
          <p className="text-slate-400 text-xs leading-relaxed">
            Hands-free arcade slicing! Move your head/nose to steer the blade across the arena.
          </p>
          <div className="mt-4 px-3 py-1 bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 rounded-full text-[11px] font-mono">
            Hands-Free Webcam
          </div>
        </div>
      </div>

      {/* Mouse Debug / Fallback & Action Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-4 z-10">
        <button
          onClick={() => {
            audioService.playUIClick();
            onSelectMode('mouse');
          }}
          className="px-5 py-2.5 bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 hover:border-purple-400 text-purple-300 rounded-xl font-mono text-xs flex items-center gap-2 transition-all"
        >
          <MousePointer className="w-4 h-4" />
          MOUSE/TOUCH DEBUG MODE
        </button>

        <button
          onClick={onViewLeaderboard}
          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-400 rounded-xl font-mono text-xs flex items-center gap-2 transition-all"
        >
          <Trophy className="w-4 h-4" />
          LEADERBOARD
        </button>

        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-1.5">
          <button
            onClick={onToggleSound}
            className={`p-2 rounded-lg transition-colors ${soundEnabled ? 'text-cyan-400 bg-cyan-950/60' : 'text-slate-500'}`}
            title="Toggle Sound Effects"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleMusic}
            className={`p-2 rounded-lg transition-colors ${musicEnabled ? 'text-pink-400 bg-pink-950/60' : 'text-slate-500'}`}
            title="Toggle Arcade Music"
          >
            <Music className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
