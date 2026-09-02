import React, { useState, useEffect, useRef } from 'react';
import { ControlMode } from './types/game';
import { inputManager } from './controllers/InputManager';
import { audioService } from './services/AudioService';
import { LandingPage } from './components/LandingPage';
import { GyroSetup } from './components/GyroSetup';
import { CameraSetup } from './components/CameraSetup';
import { MobileController } from './components/MobileController';
import { GameCanvas } from './game/GameCanvas';
import { HUD } from './components/HUD';
import { PauseOverlay } from './components/PauseOverlay';
import { GameOverModal } from './components/GameOverModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { GameEngine, GameEngineState } from './game/engine/GameEngine';
import { fingerAdapter } from './controllers/FingerAdapter';
import { noseAdapter } from './controllers/NoseAdapter';
import { gyroAdapter } from './controllers/GyroAdapter';
import { Camera, CheckCircle } from 'lucide-react';

export const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<ControlMode>('mouse');
  const [viewState, setViewState] = useState<'landing' | 'setup' | 'playing' | 'leaderboard'>('landing');

  // Mobile controller standalone mode check
  const [isMobileController, setIsMobileController] = useState<boolean>(false);
  const [initialRoomId, setInitialRoomId] = useState<string>('');

  // Audio Toggles
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);

  // Persistent Camera Video Element
  const cameraVideoRef = useRef<HTMLVideoElement>(null);

  // Engine state
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameEngineState>({
    status: 'landing',
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: 3,
    level: 1,
    fruitsSliced: 0,
  });

  useEffect(() => {
    // Check URL parameters for mobile controller route
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode');
    const roomParam = params.get('room');

    if (modeParam === 'controller' || roomParam) {
      setIsMobileController(true);
      if (roomParam) setInitialRoomId(roomParam);
    }
  }, []);

  const handleSelectMode = (mode: ControlMode) => {
    setActiveMode(mode);
    inputManager.setControlMode(mode);

    if (mode === 'mouse') {
      // Direct play for debug mode
      setViewState('playing');
      setTimeout(() => {
        engineRef.current?.startNewGame();
        audioService.startBGM();
      }, 50);
    } else {
      setViewState('setup');
    }
  };

  const handleStartGameFromSetup = () => {
    setViewState('playing');
    setTimeout(() => {
      engineRef.current?.startNewGame();
      audioService.startBGM();
    }, 50);
  };

  const handlePause = () => {
    engineRef.current?.pause();
  };

  const handleResume = () => {
    engineRef.current?.resume();
  };

  const handleRestart = () => {
    engineRef.current?.startNewGame();
    audioService.startBGM();
  };

  const handleHome = () => {
    engineRef.current?.stop();
    audioService.stopBGM();

    // Release controller resources
    if (activeMode === 'finger') fingerAdapter.stop();
    if (activeMode === 'nose') noseAdapter.stop();
    if (activeMode === 'gyro') gyroAdapter.disconnect();

    setViewState('landing');
  };

  const handleSaveScore = async (name: string) => {
    try {
      await fetch('/api/game/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          score: gameState.score,
          mode: activeMode,
          combo: gameState.bestCombo,
        }),
      });
    } catch (err) {
      console.warn('Failed to save score:', err);
    }
  };

  // If URL indicates mobile controller route, render standalone mobile UI
  if (isMobileController) {
    return <MobileController initialRoomId={initialRoomId} />;
  }

  const isCameraMode = activeMode === 'finger' || activeMode === 'nose';

  return (
    <div className="w-screen h-screen bg-slate-950 overflow-hidden relative">
      {/* Persistent Video Element for Camera Modes */}
      <video
        ref={cameraVideoRef}
        playsInline
        muted
        autoPlay
        className={`object-cover scale-x-[-1] transition-all duration-300 ${
          isCameraMode && viewState === 'setup'
            ? 'absolute z-0 w-[320px] sm:w-[440px] h-[200px] sm:h-[240px] rounded-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
            : isCameraMode && viewState === 'playing'
            ? 'absolute bottom-3 sm:bottom-6 right-3 sm:right-6 w-28 sm:w-48 h-20 sm:h-36 rounded-2xl border-2 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.3)] z-30 opacity-90 hover:opacity-100'
            : 'hidden'
        }`}
      />

      {/* Camera In-Game PiP Badge */}
      {isCameraMode && viewState === 'playing' && (
        <div className="absolute bottom-24 sm:bottom-44 right-3 sm:right-6 z-30 pointer-events-none bg-slate-900/90 border border-slate-800 px-2 sm:px-3 py-0.5 sm:py-1 rounded-xl text-[9px] sm:text-[10px] font-mono flex items-center gap-1.5 text-cyan-400">
          <Camera className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-cyan-400 animate-pulse" />
          <span>{activeMode === 'finger' ? 'FINGER TRACKING' : 'NOSE TRACKING'}</span>
        </div>
      )}

      {/* 1. Landing View */}
      {viewState === 'landing' && (
        <LandingPage
          onSelectMode={handleSelectMode}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            audioService.setSoundEnabled(next);
          }}
          onToggleMusic={() => {
            const next = !musicEnabled;
            setMusicEnabled(next);
            audioService.setMusicEnabled(next);
          }}
          onViewLeaderboard={() => setViewState('leaderboard')}
        />
      )}

      {/* 2. Setup Modals */}
      {viewState === 'setup' && (
        <>
          {activeMode === 'gyro' && (
            <GyroSetup
              onBack={() => setViewState('landing')}
              onStartGame={handleStartGameFromSetup}
            />
          )}

          {(activeMode === 'finger' || activeMode === 'nose') && (
            <CameraSetup
              mode={activeMode}
              videoRef={cameraVideoRef}
              onBack={() => setViewState('landing')}
              onStartGame={handleStartGameFromSetup}
            />
          )}
        </>
      )}

      {/* 3. Gameplay View (Canvas + HUD) */}
      {viewState === 'playing' && (
        <div className="w-full h-full relative">
          <GameCanvas
            onEngineReady={(engine) => {
              engineRef.current = engine;
            }}
            onStateUpdate={(state) => setGameState(state)}
          />

          {/* HUD Overlay during play */}
          <HUD
            score={gameState.score}
            combo={gameState.combo}
            lives={gameState.lives}
            level={gameState.level}
            controlMode={activeMode}
            onPause={handlePause}
          />

          {/* Pause Modal */}
          {gameState.status === 'paused' && (
            <PauseOverlay
              onResume={handleResume}
              onRestart={handleRestart}
              onHome={handleHome}
              soundEnabled={soundEnabled}
              musicEnabled={musicEnabled}
              onToggleSound={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                audioService.setSoundEnabled(next);
              }}
              onToggleMusic={() => {
                const next = !musicEnabled;
                setMusicEnabled(next);
                audioService.setMusicEnabled(next);
              }}
            />
          )}

          {/* Game Over Modal */}
          {gameState.status === 'gameover' && (
            <GameOverModal
              score={gameState.score}
              bestCombo={gameState.bestCombo}
              level={gameState.level}
              fruitsSliced={gameState.fruitsSliced}
              controlMode={activeMode}
              onPlayAgain={handleRestart}
              onHome={handleHome}
              onSaveScore={handleSaveScore}
            />
          )}
        </div>
      )}

      {/* 4. Leaderboard View */}
      {viewState === 'leaderboard' && (
        <LeaderboardModal onClose={() => setViewState('landing')} />
      )}
    </div>
  );
};
