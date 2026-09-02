import { FruitEntity, BombEntity } from '../../types/game';
import { FRUIT_CONFIGS } from '../entities/Fruit';

export class EntityRenderer {
  public static drawFruit(ctx: CanvasRenderingContext2D, fruit: FruitEntity) {
    const config = FRUIT_CONFIGS[fruit.type];
    ctx.save();

    if (!fruit.sliced) {
      // Draw unsliced whole fruit
      ctx.translate(fruit.x, fruit.y);
      ctx.rotate(fruit.rotation);

      this.renderWholeFruit(ctx, fruit.type, config.radius, config.color, config.innerColor, config.seedColor);
    } else if (fruit.halves) {
      // Draw sliced halves flying apart
      const { left, right } = fruit.halves;

      // Left half
      ctx.save();
      ctx.translate(left.x, left.y);
      ctx.rotate(left.rotation);
      this.renderFruitHalf(ctx, fruit.type, config.radius, config.color, config.innerColor, config.seedColor, 'left');
      ctx.restore();

      // Right half
      ctx.save();
      ctx.translate(right.x, right.y);
      ctx.rotate(right.rotation);
      this.renderFruitHalf(ctx, fruit.type, config.radius, config.color, config.innerColor, config.seedColor, 'right');
      ctx.restore();
    }

    ctx.restore();
  }

  private static renderWholeFruit(
    ctx: CanvasRenderingContext2D,
    type: string,
    r: number,
    color: string,
    innerColor: string,
    seedColor: string
  ) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;

    if (type === 'banana') {
      // Crescent banana shape
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r, -Math.PI * 0.4, Math.PI * 0.8);
      ctx.quadraticCurveTo(0, r * 0.5, 0, -r * 0.5);
      ctx.fill();

      // Tip stem
      ctx.fillStyle = '#713f12';
      ctx.fillRect(r * 0.7, -r * 0.6, 6, 12);
      return;
    }

    // Outer skin
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Inner pulp glow ring
    ctx.shadowBlur = 0;
    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
    ctx.fill();

    // Seed/detail accents
    if (type === 'watermelon') {
      ctx.fillStyle = seedColor;
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5;
        const sx = Math.cos(angle) * (r * 0.4);
        const sy = Math.sin(angle) * (r * 0.4);
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'orange') {
      ctx.strokeStyle = seedColor;
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI * 2) / 8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * (r * 0.7), Math.sin(angle) * (r * 0.7));
        ctx.stroke();
      }
    } else if (type === 'strawberry') {
      ctx.fillStyle = '#15803d'; // Green leaf top
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, -r * 0.7);
      ctx.lineTo(0, -r * 1.1);
      ctx.lineTo(r * 0.6, -r * 0.7);
      ctx.fill();
    }
  }

  private static renderFruitHalf(
    ctx: CanvasRenderingContext2D,
    type: string,
    r: number,
    color: string,
    innerColor: string,
    seedColor: string,
    side: 'left' | 'right'
  ) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;

    const startAngle = side === 'left' ? Math.PI * 0.5 : -Math.PI * 0.5;
    const endAngle = side === 'left' ? Math.PI * 1.5 : Math.PI * 0.5;

    // Outer skin half
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();

    // Inner pulp half
    ctx.shadowBlur = 0;
    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();
  }

  public static drawBomb(ctx: CanvasRenderingContext2D, bomb: BombEntity) {
    if (bomb.sliced) return;

    ctx.save();
    ctx.translate(bomb.x, bomb.y);
    ctx.rotate(bomb.rotation);

    // Glowing bomb body
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 16;

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, bomb.radius, 0, Math.PI * 2);
    ctx.fill();

    // Metallic ring gradient border
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Hazard symbol / icon cross
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💣', 0, 2);

    // Burning fuse spark at top
    const fuseX = 0;
    const fuseY = -bomb.radius - 8;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(fuseX, fuseY, 6 + Math.sin(performance.now() * 0.02) * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fuseX, fuseY, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
