import { BladePoint, ControlMode } from '../../types/game';
import { LandmarkPoint } from '../../controllers/FingerAdapter';

// Standard MediaPipe Hand Skeleton connections
const HAND_CONNECTIONS = [
  // Palm
  [0, 1], [0, 5], [9, 13], [13, 17], [5, 9], [0, 17],
  // Thumb
  [1, 2], [2, 3], [3, 4],
  // Index
  [5, 6], [6, 7], [7, 8],
  // Middle
  [9, 10], [10, 11], [11, 12],
  // Ring
  [13, 14], [14, 15], [15, 16],
  // Pinky
  [17, 18], [18, 19], [19, 20],
];

export class BladeEngine {
  private bladeColorMap: Record<ControlMode, { glow: string; core: string }> = {
    gyro: { glow: '#06b6d4', core: '#67e8f9' },    // Cyan
    finger: { glow: '#ec4899', core: '#f472b6' },  // Neon Pink
    nose: { glow: '#10b981', core: '#6ee7b7' },    // Emerald Green
    mouse: { glow: '#a855f7', core: '#c084fc' },   // Purple
  };

  public drawTrail(ctx: CanvasRenderingContext2D, trail: BladePoint[], mode: ControlMode) {
    if (trail.length < 2) return;

    const colors = this.bladeColorMap[mode] || this.bladeColorMap.mouse;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const now = performance.now();

    for (let i = 0; i < trail.length - 1; i++) {
      const p1 = trail[i];
      const p2 = trail[i + 1];

      const age = now - p2.timestamp;
      const progress = i / (trail.length - 1); // 0 at tail, 1 at head
      const alpha = Math.max(0.1, progress * (1.0 - Math.min(1.0, age / 250)));
      const width = Math.max(2, progress * 16);

      // Neon outer glow stroke
      ctx.shadowColor = colors.glow;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = colors.glow;
      ctx.globalAlpha = alpha * 0.7;
      ctx.lineWidth = width + 6;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      // Bright inner core stroke
      ctx.shadowBlur = 4;
      ctx.strokeStyle = colors.core;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Glowing blade tip cursor
    const tip = trail[trail.length - 1];
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Visibly renders the tracked hand skeleton and finger joints on the arena canvas.
   */
  public drawHandLandmarks(ctx: CanvasRenderingContext2D, landmarks: LandmarkPoint[], width: number, height: number) {
    if (!landmarks || landmarks.length === 0) return;

    ctx.save();

    // Draw Bone Connections
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.45)'; // Semi-transparent neon pink
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 8;

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      if (landmarks[startIdx] && landmarks[endIdx]) {
        const p1 = landmarks[startIdx];
        const p2 = landmarks[endIdx];
        ctx.beginPath();
        ctx.moveTo(p1.x * width, p1.y * height);
        ctx.lineTo(p2.x * width, p2.y * height);
        ctx.stroke();
      }
    }

    // Draw Joint Nodes
    for (let i = 0; i < landmarks.length; i++) {
      const pt = landmarks[i];
      const px = pt.x * width;
      const py = pt.y * height;
      const isIndexTip = i === 8;

      ctx.beginPath();
      if (isIndexTip) {
        // Highlighting the active index slicing finger!
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ffffff';
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();

        // Pulsing outer ring
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const pulse = 14 + Math.sin(performance.now() * 0.01) * 4;
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#fbcfe8';
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  /**
   * Visibly renders the tracked facial reticle and nose point on the arena canvas.
   */
  public drawNoseLandmark(
    ctx: CanvasRenderingContext2D,
    faceLandmarks: LandmarkPoint[],
    nosePos: LandmarkPoint | null,
    width: number,
    height: number
  ) {
    if (!nosePos) return;

    ctx.save();
    const nx = nosePos.x * width;
    const ny = nosePos.y * height;

    // Outer Target Reticle
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)';
    ctx.lineWidth = 2;

    const radius = 22 + Math.sin(performance.now() * 0.008) * 4;
    ctx.beginPath();
    ctx.arc(nx, ny, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshairs
    const lineLen = 10;
    ctx.beginPath();
    ctx.moveTo(nx - radius - lineLen, ny);
    ctx.lineTo(nx - radius + 4, ny);
    ctx.moveTo(nx + radius - 4, ny);
    ctx.lineTo(nx + radius + lineLen, ny);
    ctx.moveTo(nx, ny - radius - lineLen);
    ctx.lineTo(nx, ny - radius + 4);
    ctx.moveTo(nx, ny + radius - 4);
    ctx.lineTo(nx, ny + radius + lineLen);
    ctx.stroke();

    // Glowing center nose slicing node
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(nx, ny, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
