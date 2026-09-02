export type ControlMode = 'gyro' | 'finger' | 'nose' | 'mouse';

export type GameStatus = 'landing' | 'setup' | 'playing' | 'paused' | 'gameover';

export interface BladeInput {
  x: number;
  y: number;
  dx: number;
  dy: number;
  speed: number;
  active: boolean;
  source: ControlMode;
  timestamp: number;
}

export type FruitType = 'watermelon' | 'apple' | 'banana' | 'orange' | 'strawberry';

export interface FruitTypeConfig {
  type: FruitType;
  name: string;
  color: string;
  innerColor: string;
  seedColor: string;
  radius: number;
  scoreValue: number;
}

export interface FruitEntity {
  id: string;
  type: FruitType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vrot: number;
  radius: number;
  scoreValue: number;
  sliced: boolean;
  sliceAngle?: number;
  halves?: {
    left: { x: number; y: number; vx: number; vy: number; rotation: number; vrot: number };
    right: { x: number; y: number; vx: number; vy: number; rotation: number; vrot: number };
  };
}

export interface BombEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vrot: number;
  radius: number;
  sliced: boolean;
  fusePhase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface BladePoint {
  x: number;
  y: number;
  timestamp: number;
}

export interface ScorePopup {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  life: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  sensitivity: number;
  smoothing: number;
  difficulty: 'easy' | 'normal' | 'hard';
}
