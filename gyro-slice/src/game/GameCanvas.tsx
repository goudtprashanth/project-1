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
    
    // Set actual responsive dimensions
    const updateSize = () => {
      const width = window.visualViewport ? window.visualViewport.width : window.innerWidth;
      const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      if (engineRef.current) {
        engineRef.current.resize(canvas.width, canvas.height);
      }
    };

    updateSize();

    const engine = new GameEngine(canvas);
    engine.setOnStateUpdate(onStateUpdate);
    engineRef.current = engine;

    // Attach mouse & touch adapter
    mouseAdapter.attach(canvas);
    onEngineReady(engine);

    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateSize);
    }

    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateSize);
      }
      mouseAdapter.detach();
      engine.stop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block cursor-crosshair touch-none select-none overscroll-none"
    />
  );
};
