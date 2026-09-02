import { FruitEntity, FruitType, FruitTypeConfig } from '../../types/game';

export const FRUIT_CONFIGS: Record<FruitType, FruitTypeConfig> = {
  watermelon: {
    type: 'watermelon',
    name: 'Watermelon',
    color: '#15803d',
    innerColor: '#ef4444',
    seedColor: '#000000',
    radius: 48,
    scoreValue: 10,
  },
  apple: {
    type: 'apple',
    name: 'Apple',
    color: '#dc2626',
    innerColor: '#fef08a',
    seedColor: '#78350f',
    radius: 40,
    scoreValue: 15,
  },
  banana: {
    type: 'banana',
    name: 'Banana',
    color: '#facc15',
    innerColor: '#fef9c3',
    seedColor: '#a16207',
    radius: 36,
    scoreValue: 20,
  },
  orange: {
    type: 'orange',
    name: 'Orange',
    color: '#f97316',
    innerColor: '#ffedd5',
    seedColor: '#ea580c',
    radius: 42,
    scoreValue: 15,
  },
  strawberry: {
    type: 'strawberry',
    name: 'Strawberry',
    color: '#e11d48',
    innerColor: '#fecdd3',
    seedColor: '#ffffff',
    radius: 32,
    scoreValue: 25,
  },
};

export function createFruit(
  type: FruitType,
  canvasWidth: number,
  canvasHeight: number,
  speedMultiplier: number = 1.0
): FruitEntity {
  const config = FRUIT_CONFIGS[type];
  const margin = 100;
  const x = margin + Math.random() * (canvasWidth - margin * 2);
  const y = canvasHeight + config.radius;

  // Arc physics parameters
  const targetX = canvasWidth * 0.2 + Math.random() * (canvasWidth * 0.6);
  const targetY = canvasHeight * 0.15 + Math.random() * (canvasHeight * 0.3);

  // Calculate required initial velocity for parabolic trajectory
  const gravity = 850; // px/s^2
  const peakHeight = canvasHeight - targetY;
  const vy = -Math.sqrt(2 * gravity * peakHeight) * speedMultiplier;
  const timeToPeak = -vy / gravity;

  const dx = targetX - x;
  const vx = (dx / (timeToPeak * 1.8)) * (0.8 + Math.random() * 0.4);
  const vrot = (Math.random() - 0.5) * 4; // Radians per sec

  return {
    id: `fruit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    type,
    x,
    y,
    vx,
    vy,
    rotation: Math.random() * Math.PI * 2,
    vrot,
    radius: config.radius,
    scoreValue: config.scoreValue,
    sliced: false,
  };
}
