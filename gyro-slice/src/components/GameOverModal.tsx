import React, { useState } from 'react';
import { ControlMode } from '../types/game';
import { RotateCcw, Home, Trophy, Send } from 'lucide-react';
import { audioService } from '../services/AudioService';

interface GameOverModalProps {
  score: number;
  bestCombo: number;
  level: number;
  fruitsSliced: number;
  controlMode: ControlMode;
  onPlayAgain: () => void;
  onHome: () => void;
  onSaveScore: (name: string) => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  bestCombo,
  level,
  fruitsSliced,
  controlMode,
  onPlayAgain,
  onHome,
  onSaveScore,
}) => {
  const [playerName, setPlayerName] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || submitted) return;
    audioService.playUIClick();
    onSaveScore(playerName.trim());
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 z-50 select-none">
      <div className="max-w-md w-full bg-slate-900 border border-rose-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(244,63,94,0.2)] text-center">
        <h2 className="text-4xl font-black font-['Orbitron'] text-rose-500 mb-1 tracking-wider drop-shadow-[0_0_15px_rgba(244,63,94,0.5)]">
          GAME OVER
        </h2>
        <p className="text-slate-400 text-xs mb-6">GREAT RUN! HERE ARE YOUR SLICING METRICS:</p>

        {/* Score & Metrics Cards */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 mb-6">
          <span className="text-slate-400 text-xs font-mono">FINAL SCORE</span>
          <div className="text-5xl font-black font-['Orbitron'] text-cyan-300 my-1">
            {score}
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-900 font-mono text-xs">
            <div>
              <span className="text-slate-500 text-[10px] block">BEST COMBO</span>
              <span className="text-amber-400 font-bold">{bestCombo}x</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px]">LEVEL</span>
              <span className="text-cyan-400 font-bold block">{level}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px]">SLICED</span>
              <span className="text-emerald-400 font-bold block">{fruitsSliced}</span>
            </div>
          </div>
        </div>

        {/* Submit to Leaderboard Form */}
        {!submitted ? (
          <form onSubmit={handleSubmitScore} className="flex items-center gap-2 mb-6">
            <input
              type="text"
              maxLength={12}
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 text-white font-mono text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={!playerName.trim()}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold font-mono text-xs rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              SAVE
            </button>
          </form>
        ) : (
          <div className="mb-6 py-2 px-4 bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 font-mono text-xs rounded-xl flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4" />
            Score submitted to leaderboard!
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              audioService.playUIClick();
              onPlayAgain();
            }}
            className="flex-1 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 font-['Orbitron'] font-bold text-xs text-slate-950 rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            PLAY AGAIN
          </button>

          <button
            onClick={() => {
              audioService.playUIClick();
              onHome();
            }}
            className="px-5 py-3.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 font-mono text-xs text-slate-300 rounded-xl flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
