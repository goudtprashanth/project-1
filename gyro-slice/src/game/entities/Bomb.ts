import { BombEntity } from '../../types/game';

export function createBomb(
  canvasWidth: number,
  canvasHeight: number,
  speedMultiplier: number = 1.0
): BombEntity {
  const margin = 120;
  const x = margin + Math.random() * (canvasWidth - margin * 2);
  const y = canvasHeight + 45;

  const targetX = canvasWidth * 0.25 + Math.random() * (canvasWidth * 0.5);
  const targetY = canvasHeight * 0.2 + Math.random() * (canvasHeight * 0.25);

  const gravity = 850;
  const peakHeight = canvasHeight - targetY;
  const vy = -Math.sqrt(2 * gravity * peakHeight) * speedMultiplier;
  const timeToPeak = -vy / gravity;

  const dx = targetX - x;
  const vx = (dx / (timeToPeak * 1.8)) * (0.8 + Math.random() * 0.4);
  const vrot = (Math.random() - 0.5) * 3;

  return {
    id: `bomb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    x,
    y,
    vx,
    vy,
    rotation: Math.random() * Math.PI * 2,
    vrot,
    radius: 42,
    sliced: false,
    fusePhase: 0,
  };
}
