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
  
  // Responsive margin and scale for mobile & desktop
  const margin = Math.max(30, Math.min(100, canvasWidth * 0.12));
  const minX = margin;
  const maxX = Math.max(margin + 50, canvasWidth - margin);
  const x = minX + Math.random() * (maxX - minX);
  const y = canvasHeight + config.radius;

  // Target trajectory peak proportionally inside upper 15% - 40% of viewport
  const targetX = canvasWidth * 0.2 + Math.random() * (canvasWidth * 0.6);
  const targetY = canvasHeight * 0.15 + Math.random() * (canvasHeight * 0.25);

  const gravity = Math.max(650, canvasHeight * 1.15); // Responsive gravity px/s^2
  const peakHeight = Math.max(200, canvasHeight - targetY);
  const vy = -Math.sqrt(2 * gravity * peakHeight) * speedMultiplier;
  const timeToPeak = -vy / gravity;

  const dx = targetX - x;
  const vx = (dx / (timeToPeak * 1.8)) * (0.8 + Math.random() * 0.4);
  const vrot = (Math.random() - 0.5) * 4; // Radians per sec

  // Scale radius slightly for compact mobile screens
  const scale = canvasWidth < 480 ? 0.85 : 1.0;

  return {
    id: `fruit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    type,
    x,
    y,
    vx,
    vy,
    rotation: Math.random() * Math.PI * 2,
    vrot,
    radius: config.radius * scale,
    scoreValue: config.scoreValue,
    sliced: false,
  };
}
