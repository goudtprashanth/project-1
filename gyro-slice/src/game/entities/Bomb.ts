import { BombEntity } from '../../types/game';

export function createBomb(
  canvasWidth: number,
  canvasHeight: number,
  speedMultiplier: number = 1.0
): BombEntity {
  const margin = Math.max(30, Math.min(100, canvasWidth * 0.12));
  const minX = margin;
  const maxX = Math.max(margin + 50, canvasWidth - margin);
  const x = minX + Math.random() * (maxX - minX);
  const y = canvasHeight + 45;

  const targetX = canvasWidth * 0.25 + Math.random() * (canvasWidth * 0.5);
  const targetY = canvasHeight * 0.2 + Math.random() * (canvasHeight * 0.25);

  const gravity = Math.max(650, canvasHeight * 1.15);
  const peakHeight = Math.max(200, canvasHeight - targetY);
  const vy = -Math.sqrt(2 * gravity * peakHeight) * speedMultiplier;
  const timeToPeak = -vy / gravity;

  const dx = targetX - x;
  const vx = (dx / (timeToPeak * 1.8)) * (0.8 + Math.random() * 0.4);
  const vrot = (Math.random() - 0.5) * 3;

  const scale = canvasWidth < 480 ? 0.85 : 1.0;

  return {
    id: `bomb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    x,
    y,
    vx,
    vy,
    rotation: Math.random() * Math.PI * 2,
    vrot,
    radius: 42 * scale,
    sliced: false,
    fusePhase: 0,
  };
}
