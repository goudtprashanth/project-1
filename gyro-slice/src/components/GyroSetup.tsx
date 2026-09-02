import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { gyroAdapter } from '../controllers/GyroAdapter';
import { Smartphone, CheckCircle, RefreshCw, ArrowLeft, Play } from 'lucide-react';
import { audioService } from '../services/AudioService';

interface GyroSetupProps {
  onBack: () => void;
  onStartGame: () => void;
}

export const GyroSetup: React.FC<GyroSetupProps> = ({ onBack, onStartGame }) => {
  const [roomId, setRoomId] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [mobileConnected, setMobileConnected] = useState<boolean>(false);

  useEffect(() => {
    gyroAdapter.setStatusCallback(({ connected, mobileConnected, roomId }) => {
      setMobileConnected(mobileConnected);
      if (roomId) {
        setRoomId(roomId);
        generateQRCode(roomId);
      }
    });

    gyroAdapter.setGameStartedCallback(() => {
      onStartGame();
    });

    gyroAdapter.connect();

    return () => {
      // Keep socket open for active game transition
    };
  }, [onStartGame]);

  const generateQRCode = async (code: string) => {
    try {
      const controllerUrl = `${window.location.origin}?mode=controller&room=${code}`;
      const dataUrl = await QRCode.toDataURL(controllerUrl, {
        width: 260,
        margin: 2,
        color: {
          dark: '#06b6d4',
          light: '#020617',
        },
      });
      setQrUrl(dataUrl);
    } catch (err) {
      console.error('Failed to generate QR code:', err);
    }
  };

  const handleRegenerate = () => {
    audioService.playUIClick();
    gyroAdapter.disconnect();
    gyroAdapter.connect();
  };

  const handleStart = () => {
    audioService.playUIClick();
    gyroAdapter.startGame();
    onStartGame();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 sm:p-6 relative select-none">
      <div className="max-w-md w-full bg-slate-900/90 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_40px_rgba(6,182,212,0.2)] text-center relative z-10">
        <button
          onClick={() => {
            audioService.playUIClick();
            gyroAdapter.disconnect();
            onBack();
          }}
          className="absolute top-5 sm:top-6 left-5 sm:left-6 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <div className="w-12 sm:w-16 h-12 sm:h-16 rounded-2xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mx-auto mb-3 sm:mb-4">
          <Smartphone className="w-6 sm:w-8 h-6 sm:h-8" />
        </div>

        <h2 className="text-xl sm:text-2xl font-bold font-['Russo_One'] text-cyan-300 mb-1 sm:mb-2">PHONE GYRO PAIRING</h2>
        <p className="text-slate-400 text-[11px] sm:text-xs mb-4 sm:mb-6">
          Scan the QR code with your mobile camera to control the blade using your phone.
        </p>

        {/* QR Code Container */}
        <div className="bg-slate-950 p-3 sm:p-4 rounded-2xl border border-cyan-500/30 inline-block mb-4 sm:mb-6 relative">
          {qrUrl ? (
            <img src={qrUrl} alt="Pairing QR Code" className="w-48 sm:w-60 h-48 sm:h-60 rounded-xl" />
          ) : (
            <div className="w-48 sm:w-60 h-48 sm:h-60 flex items-center justify-center text-cyan-400 font-mono text-xs sm:text-sm">
              Generating pairing code...
            </div>
          )}
        </div>

        {/* Room Code Badge */}
        {roomId && (
          <div className="mb-4 sm:mb-6">
            <span className="text-slate-400 text-[10px] sm:text-xs block mb-1 font-mono">ROOM CODE</span>
            <div className="inline-block bg-slate-950 text-cyan-400 border border-cyan-500/40 px-4 sm:px-6 py-1.5 sm:py-2 rounded-xl text-xl sm:text-2xl font-mono font-bold tracking-widest">
              {roomId}
            </div>
          </div>
        )}

        {/* Connection Status Badge */}
        <div className="mb-4 sm:mb-6">
          {mobileConnected ? (
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 py-2 px-3 sm:px-4 rounded-xl font-mono text-[11px] sm:text-xs font-bold animate-pulse">
              <CheckCircle className="w-4 h-4" />
              PHONE CONTROLLER CONNECTED!
            </div>
          ) : (
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-amber-400 bg-amber-950/60 border border-amber-500/40 py-2 px-3 sm:px-4 rounded-xl font-mono text-[11px] sm:text-xs">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              WAITING FOR PHONE TO SCAN & JOIN...
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            disabled={!mobileConnected}
            onClick={handleStart}
            className={`w-full py-3 sm:py-3.5 rounded-xl font-['Russo_One'] font-bold text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 ${
              mobileConnected
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_25px_rgba(6,182,212,0.4)] cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            START GYRO RUSH
          </button>

          <button
            onClick={handleRegenerate}
            className="text-slate-400 hover:text-cyan-400 text-xs font-mono py-1 flex items-center justify-center gap-1.5 transition-colors active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate Room Code
          </button>
        </div>
      </div>
    </div>
  );
};
