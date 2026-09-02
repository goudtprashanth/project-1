import React, { useEffect, useRef } from 'react';
import { GameEngine, GameEngineState } from './engine/GameEngine';
import { mouseAdapter } from '../controllers/MouseAdapter';

interface GameCanvasProps {
  onEngineReady: (engine: GameEngine) => void;
  onStateUpdate: (state: GameEngineState) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ onEngineReady, onStateUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const engine = new GameEngine(canvas);
    engine.setOnStateUpdate(onStateUpdate);
    engineRef.current = engine;

    // Attach mouse adapter for debug/fallback interactions
    mouseAdapter.attach(canvas);
    onEngineReady(engine);

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      mouseAdapter.detach();
      engine.stop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block cursor-crosshair touch-none select-none"
    />
  );
};
