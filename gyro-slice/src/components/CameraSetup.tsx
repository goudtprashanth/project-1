import React, { useEffect, useState } from 'react';
import { fingerAdapter } from '../controllers/FingerAdapter';
import { noseAdapter } from '../controllers/NoseAdapter';
import { Camera, Hand, Smile, ArrowLeft, CheckCircle, AlertTriangle, Play } from 'lucide-react';
import { audioService } from '../services/AudioService';

interface CameraSetupProps {
  mode: 'finger' | 'nose';
  videoRef: React.RefObject<HTMLVideoElement>;
  onBack: () => void;
  onStartGame: () => void;
}

export const CameraSetup: React.FC<CameraSetupProps> = ({ mode, videoRef, onBack, onStartGame }) => {
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [trackingActive, setTrackingActive] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('Requesting camera access...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let adapter = mode === 'finger' ? fingerAdapter : noseAdapter;

    adapter.setTrackingStatusCallback(({ tracking, message }) => {
      setTrackingActive(tracking);
      setStatusMsg(message);
    });

    if (videoRef.current) {
      adapter.startCamera(videoRef.current).then((success) => {
        setCameraActive(success);
        if (!success) {
          setErrorMsg('Camera access was denied or device was not found.');
        }
      });
    }

    return () => {
      // Do not stop stream here, allow smooth transition into gameplay
    };
  }, [mode, videoRef]);

  const handleBack = () => {
    audioService.playUIClick();
    if (mode === 'finger') fingerAdapter.stop();
    else noseAdapter.stop();
    onBack();
  };

  const isFinger = mode === 'finger';
  const themeColor = isFinger ? 'pink' : 'emerald';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 sm:p-6 relative z-10 select-none">
      <div className="max-w-lg w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-center relative">
        <button
          onClick={handleBack}
          className="absolute top-5 sm:top-6 left-5 sm:left-6 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <div className={`w-12 sm:w-16 h-12 sm:h-16 rounded-2xl bg-${themeColor}-950 border border-${themeColor}-500/40 flex items-center justify-center text-${themeColor}-400 mx-auto mb-3 sm:mb-4`}>
          {isFinger ? <Hand className="w-6 sm:w-8 h-6 sm:h-8" /> : <Smile className="w-6 sm:w-8 h-6 sm:h-8" />}
        </div>

        <h2 className={`text-xl sm:text-2xl font-bold font-['Russo_One'] text-${themeColor}-300 mb-1 sm:mb-2`}>
          {isFinger ? 'FINGER TRACKING SETUP' : 'HANDS-FREE NOSE SETUP'}
        </h2>
        <p className="text-slate-400 text-[11px] sm:text-xs mb-4 sm:mb-6">
          {isFinger
            ? 'Hold your hand up to the webcam and move your index fingertip to slice fruits.'
            : 'Center your face in the camera. Move your head/nose to slice fruits hands-free!'}
        </p>

        {/* Live Camera View Box */}
        <div className="relative w-full h-52 sm:h-64 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden mb-4 sm:mb-6 flex items-center justify-center">
          {/* Neutral Center Alignment Crosshair */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
            <div className="w-20 sm:w-24 h-20 sm:h-24 border border-white/20 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white/40 rounded-full" />
            </div>
          </div>

          {!cameraActive && !errorMsg && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 text-slate-400 font-mono text-xs p-4 z-20">
              <Camera className="w-6 sm:w-8 h-6 sm:h-8 mb-2 animate-bounce text-cyan-400" />
              Waiting for camera permission...
            </div>
          )}

          {errorMsg && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-red-400 font-mono text-xs p-4 text-center z-20">
              <AlertTriangle className="w-6 sm:w-8 h-6 sm:h-8 mb-2 text-red-500" />
              {errorMsg}
            </div>
          )}
        </div>

        {/* Local Privacy Note */}
        <div className="bg-slate-950/80 border border-slate-800 p-2.5 sm:p-3 rounded-xl mb-4 sm:mb-6 text-left flex items-start gap-2.5">
          <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-[10px] sm:text-[11px] text-slate-400 leading-relaxed font-mono">
            <strong className="text-slate-200">PRIVACY:</strong> Camera frames are processed strictly locally inside your browser. Video is never uploaded or saved.
          </p>
        </div>

        {/* Status Indicator */}
        <div className="mb-4 sm:mb-6 font-mono text-xs">
          {trackingActive ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 py-1.5 sm:py-2 px-3 sm:px-4 rounded-xl font-bold animate-pulse text-[11px] sm:text-xs">
              <CheckCircle className="w-3.5 h-3.5" />
              {statusMsg}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-400 bg-amber-950/60 border border-amber-500/40 py-1.5 sm:py-2 px-3 sm:px-4 rounded-xl text-[11px] sm:text-xs">
              <AlertTriangle className="w-3.5 h-3.5" />
              {statusMsg}
            </span>
          )}
        </div>

        {/* Action Button */}
        <button
          disabled={!cameraActive}
          onClick={() => {
            audioService.playUIClick();
            onStartGame();
          }}
          className={`w-full py-3 sm:py-3.5 rounded-xl font-['Russo_One'] font-bold text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 ${
            cameraActive
              ? isFinger
                ? 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-slate-950 shadow-[0_0_25px_rgba(236,72,153,0.4)] cursor-pointer'
                : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.4)] cursor-pointer'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
          }`}
        >
          <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
          START RUSH
        </button>
      </div>
    </div>
  );
};
