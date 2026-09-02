import React, { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Smartphone, CheckCircle, ShieldAlert, Crosshair, Wifi, WifiOff, Play, Zap } from 'lucide-react';

interface MobileControllerProps {
  initialRoomId?: string;
}

export const MobileController: React.FC<MobileControllerProps> = ({ initialRoomId }) => {
  const [roomId, setRoomId] = useState<string>(initialRoomId || '');
  const [joined, setJoined] = useState<boolean>(false);
  const [permissionGranted, setPermissionGranted] = useState<boolean>(false);
  const [gameLive, setGameLive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [calibrated, setCalibrated] = useState<boolean>(false);

  // Calibration baseline
  const neutralBetaRef = useRef<number>(45); // Default holding angle ~45 deg
  const neutralGammaRef = useRef<number>(0);
  const lastBetaRef = useRef<number>(45);
  const lastGammaRef = useRef<number>(0);

  // Current normalized position
  const [displayPos, setDisplayPos] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const posRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const socketRef = useRef<Socket | null>(null);
  const touchActiveRef = useRef<boolean>(false);

  useEffect(() => {
    // If room param present in URL, auto join
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room') || initialRoomId;
    if (roomParam) {
      setRoomId(roomParam.toUpperCase());
      connectAndJoin(roomParam.toUpperCase());
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const connectAndJoin = (targetRoom: string) => {
    if (!targetRoom) return;

    if (!socketRef.current) {
      socketRef.current = io(window.location.origin, { reconnection: true });

      socketRef.current.on('connect', () => {
        socketRef.current?.emit('room:join', { roomId: targetRoom.toUpperCase() });
      });

      socketRef.current.on('room:joined', () => {
        setJoined(true);
        setErrorMsg(null);
        startMotionListener();
      });

      socketRef.current.on('game:started', () => {
        setGameLive(true);
        if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
      });

      socketRef.current.on('room:error', (data: { message: string }) => {
        setErrorMsg(data.message);
        setJoined(false);
      });

      socketRef.current.on('desktop:disconnected', () => {
        setErrorMsg('Desktop game session ended.');
        setJoined(false);
        setGameLive(false);
      });
    } else {
      socketRef.current.emit('room:join', { roomId: targetRoom.toUpperCase() });
    }
  };

  const requestSensorPermission = async () => {
    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof (DeviceOrientationEvent as any).requestPermission === 'function'
      ) {
        const response = await (DeviceOrientationEvent as any).requestPermission();
        if (response === 'granted') {
          setPermissionGranted(true);
          startMotionListener();
        } else {
          setErrorMsg('Orientation sensor permission denied.');
        }
      } else {
        setPermissionGranted(true);
        startMotionListener();
      }
    } catch (err) {
      console.warn('Sensor permission check fallback:', err);
      setPermissionGranted(true);
      startMotionListener();
    }
  };

  const calibrateBaseline = () => {
    neutralBetaRef.current = lastBetaRef.current;
    neutralGammaRef.current = lastGammaRef.current;
    setCalibrated(true);
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const startMotionListener = () => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const beta = e.beta ?? 45; // pitch -180..180
      const gamma = e.gamma ?? 0; // roll -90..90

      lastBetaRef.current = beta;
      lastGammaRef.current = gamma;

      // Calculate deltas relative to baseline
      const deltaBeta = beta - neutralBetaRef.current;
      const deltaGamma = gamma - neutralGammaRef.current;

      // Responsive sensitivity mapping to 0..1 range
      const normX = Math.max(0, Math.min(1, 0.5 + deltaGamma / 32));
      const normY = Math.max(0, Math.min(1, 0.5 - deltaBeta / 36));

      posRef.current = { x: normX, y: normY };
      setDisplayPos({ x: normX, y: normY });

      sendMotionData(normX, normY, true);
    };

    window.addEventListener('deviceorientation', handleOrientation);
  };

  const sendMotionData = (x: number, y: number, active: boolean) => {
    if (socketRef.current && joined) {
      socketRef.current.emit('controller:motion', {
        roomId: roomId.toUpperCase(),
        x,
        y,
        active,
        timestamp: performance.now(),
      });
    }
  };

  const triggerDesktopGameStart = () => {
    if (socketRef.current && roomId) {
      socketRef.current.emit('game:start', { roomId: roomId.toUpperCase() });
      setGameLive(true);
      if (navigator.vibrate) navigator.vibrate([50, 50]);
    }
  };

  // Touch pad fallback controls on mobile screen
  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const rect = e.currentTarget.getBoundingClientRect();
      const normX = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
      const normY = Math.max(0, Math.min(1, (touch.clientY - rect.top) / rect.height));

      posRef.current = { x: normX, y: normY };
      setDisplayPos({ x: normX, y: normY });
      touchActiveRef.current = true;
      sendMotionData(normX, normY, true);
    }
  };

  const handleTouchEnd = () => {
    touchActiveRef.current = false;
    sendMotionData(posRef.current.x, posRef.current.y, false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-between p-4 sm:p-6 select-none touch-none overscroll-none">
      {/* Header Bar */}
      <div className="w-full max-w-md flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-950 border border-orange-500/40 flex items-center justify-center text-orange-400 font-bold">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-['Russo_One'] font-bold text-sm text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">
              FRUITS RUSH
            </h1>
            <p className="text-[9px] font-mono text-slate-400">MOTION CONTROLLER</p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          {joined ? (
            <span className="flex items-center gap-1 text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
              <Wifi className="w-3 h-3" />
              CONNECTED
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400 bg-amber-950/60 border border-amber-500/40 px-2.5 py-0.5 rounded-full text-[10px]">
              <WifiOff className="w-3 h-3" />
              OFFLINE
            </span>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {!joined ? (
        <div className="max-w-md w-full my-auto bg-slate-900/90 border border-orange-500/30 rounded-3xl p-6 text-center shadow-xl">
          <h2 className="text-xl font-bold font-['Russo_One'] text-orange-300 mb-2">JOIN GAME ROOM</h2>
          <p className="text-slate-400 text-xs mb-6">Enter the room code displayed on your desktop screen.</p>

          <input
            type="text"
            maxLength={10}
            value={roomId}
            onChange={(e) => setRoomId(e.target.value.toUpperCase())}
            placeholder="e.g. GYRO-7281"
            className="w-full bg-slate-950 border border-orange-500/40 text-orange-300 text-center font-mono font-bold text-2xl py-3 rounded-2xl mb-4 focus:outline-none focus:border-orange-400 uppercase tracking-widest"
          />

          {errorMsg && (
            <div className="mb-4 text-xs text-red-400 bg-red-950/60 border border-red-500/40 p-2.5 rounded-xl flex items-center justify-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              {errorMsg}
            </div>
          )}

          <button
            onClick={() => connectAndJoin(roomId)}
            disabled={!roomId.trim()}
            className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 font-['Russo_One'] font-bold text-sm text-slate-950 rounded-2xl shadow-lg shadow-orange-500/20 disabled:opacity-50 active:scale-95"
          >
            CONNECT TO GAME
          </button>
        </div>
      ) : (
        <div className="max-w-md w-full my-auto flex flex-col items-center gap-3">
          {/* Active Status Badge */}
          <div className="w-full flex items-center justify-between bg-slate-900/80 border border-slate-800 p-2.5 rounded-2xl font-mono text-xs">
            <span className="text-slate-400">ROOM: <strong className="text-orange-300">{roomId}</strong></span>
            {gameLive ? (
              <span className="text-emerald-400 flex items-center gap-1 font-bold animate-pulse">
                <Zap className="w-3.5 h-3.5" /> GAME LIVE
              </span>
            ) : (
              <span className="text-amber-400">READY IN LOBBY</span>
            )}
          </div>

          {/* Sensor Permission Button */}
          {!permissionGranted && (
            <button
              onClick={requestSensorPermission}
              className="w-full py-2.5 bg-cyan-950/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs rounded-2xl flex items-center justify-center gap-2 shadow-lg"
            >
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              ENABLE GYRO SENSORS
            </button>
          )}

          {/* Start Game Trigger Button if not live */}
          {!gameLive && (
            <button
              onClick={triggerDesktopGameStart}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-['Russo_One'] font-bold text-sm rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              START GAME ON SCREEN
            </button>
          )}

          {/* Touch Trackpad & Gyro Visualizer */}
          <div
            onTouchMove={handleTouchMove}
            onTouchStart={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="w-full h-64 sm:h-72 bg-slate-900/90 border-2 border-orange-500/40 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center shadow-inner cursor-pointer"
          >
            {/* Motion Position Visualizer Dot */}
            <div
              className="w-10 h-10 rounded-full bg-orange-400/90 border-2 border-white shadow-[0_0_25px_#f97316] absolute transition-all duration-75 pointer-events-none"
              style={{
                left: `${displayPos.x * 100}%`,
                top: `${displayPos.y * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />

            <Crosshair className="w-10 h-10 text-slate-700 pointer-events-none mb-1.5" />
            <p className="text-slate-300 text-xs font-mono font-bold pointer-events-none tracking-wider">
              {gameLive ? '⚡ TILT OR SWIPE TO SLICE!' : 'TILT PHONE OR DRAG TOUCHPAD'}
            </p>
            <span className="text-[10px] text-orange-400/70 font-mono mt-0.5 pointer-events-none">
              {calibrated ? '✓ Neutral Calibrated' : 'Hold phone steady & calibrate'}
            </span>
          </div>

          <button
            onClick={calibrateBaseline}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 border border-orange-500/30 text-orange-300 text-xs font-mono rounded-xl transition-colors flex items-center justify-center gap-2 shadow active:scale-95"
          >
            <Crosshair className="w-4 h-4 text-orange-400" />
            CALIBRATE POSTURE (NEUTRAL)
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="text-[10px] font-mono text-slate-500 text-center">
        FRUITS RUSH v2.0 • Ultra-Responsive Motion Engine
      </div>
    </div>
  );
};
