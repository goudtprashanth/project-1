import React, { useEffect, useState } from 'react';
import { Trophy, ArrowLeft, Smartphone, Hand, Smile, MousePointer } from 'lucide-react';
import { audioService } from '../services/AudioService';

interface LeaderboardEntry {
  name: string;
  score: number;
  mode: string;
  combo: number;
  date: string;
}

interface LeaderboardModalProps {
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ onClose }) => {
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = await res.json();
        setScores(data);
      } else {
        // Fallback default scores
        setScores([
          { name: 'NinjaMaster', score: 850, mode: 'gyro', combo: 7, date: '2026-09-02' },
          { name: 'HandNinja', score: 620, mode: 'finger', combo: 5, date: '2026-09-02' },
          { name: 'NoseHero', score: 490, mode: 'nose', combo: 4, date: '2026-09-02' },
        ]);
      }
    } catch (err) {
      console.warn('Could not fetch leaderboard API:', err);
    } finally {
      setLoading(false);
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'gyro': return <Smartphone className="w-3.5 h-3.5 text-cyan-400" />;
      case 'finger': return <Hand className="w-3.5 h-3.5 text-pink-400" />;
      case 'nose': return <Smile className="w-3.5 h-3.5 text-emerald-400" />;
      default: return <MousePointer className="w-3.5 h-3.5 text-purple-400" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 z-50 select-none">
      <div className="max-w-md w-full bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
        <button
          onClick={() => {
            audioService.playUIClick();
            onClose();
          }}
          className="absolute top-5 sm:top-6 left-5 sm:left-6 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <div className="w-12 sm:w-14 h-12 sm:h-14 rounded-2xl bg-amber-950 border border-amber-500/40 flex items-center justify-center text-amber-400 mx-auto mb-2 sm:mb-3">
          <Trophy className="w-6 sm:w-7 h-6 sm:h-7" />
        </div>

        <h2 className="text-xl sm:text-2xl font-bold font-['Russo_One'] text-amber-400 text-center mb-1">HALL OF FAME</h2>
        <p className="text-slate-400 text-[10px] sm:text-xs text-center mb-4 sm:mb-6">TOP HIGH SCORES ACROSS ALL MODES</p>

        {loading ? (
          <div className="text-center font-mono text-slate-400 text-xs py-8">Loading leaderboard...</div>
        ) : (
          <div className="flex flex-col gap-2 max-h-72 sm:max-h-80 overflow-y-auto pr-1">
            {scores.map((entry, index) => (
              <div
                key={index}
                className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 sm:p-3 flex items-center justify-between font-mono text-xs"
              >
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className={`w-5 sm:w-6 text-center font-bold font-['Russo_One'] ${
                    index === 0 ? 'text-amber-400 text-sm' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-amber-700' : 'text-slate-500'
                  }`}>
                    #{index + 1}
                  </span>
                  <div>
                    <span className="text-slate-200 font-bold block text-xs sm:text-sm">{entry.name}</span>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-0.5">
                      {getModeIcon(entry.mode)}
                      <span className="uppercase">{entry.mode}</span> • Max {entry.combo}x
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-amber-400 font-bold font-['Russo_One'] text-sm sm:text-base block">{entry.score}</span>
                  <span className="text-[9px] sm:text-[10px] text-slate-600">{entry.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
