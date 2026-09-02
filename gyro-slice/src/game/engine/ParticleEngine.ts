import { Particle, ScorePopup } from '../../types/game';

export class ParticleEngine {
  private particles: Particle[] = [];
  private popups: ScorePopup[] = [];
  public screenShakeTime: number = 0;
  public screenShakeIntensity: number = 0;

  public triggerSplat(x: number, y: number, color: string, count: number = 22) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 320;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 7,
        color,
        alpha: 1.0,
        life: 0,
        maxLife: 0.4 + Math.random() * 0.5,
      });
    }

    // Add white slice sparkles
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 280;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 4,
        color: '#ffffff',
        alpha: 1.0,
        life: 0,
        maxLife: 0.25,
      });
    }
  }

  public triggerBombExplosion(x: number, y: number) {
    this.screenShakeTime = 0.5; // 500ms shake
    this.screenShakeIntensity = 18;

    const colors = ['#ef4444', '#f97316', '#eab308', '#ffffff', '#334155'];
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 100 + Math.random() * 500;
      const color = colors[Math.floor(Math.random() * colors.length)];
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 12,
        color,
        alpha: 1.0,
        life: 0,
        maxLife: 0.6 + Math.random() * 0.6,
      });
    }
  }

  public addScorePopup(x: number, y: number, text: string, color: string = '#facc15') {
    this.popups.push({
      id: `popup_${Date.now()}_${Math.random()}`,
      x,
      y,
      text,
      color,
      alpha: 1.0,
      life: 0,
    });
  }

  public update(dt: number) {
    // Update screen shake
    if (this.screenShakeTime > 0) {
      this.screenShakeTime -= dt;
      if (this.screenShakeTime <= 0) {
        this.screenShakeTime = 0;
        this.screenShakeIntensity = 0;
      }
    }

    // Update particles
    const gravity = 400;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += gravity * dt;
      p.alpha = Math.max(0, 1.0 - p.life / p.maxLife);

      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    // Update popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const popup = this.popups[i];
      popup.life += dt;
      popup.y -= 45 * dt; // Float upwards
      popup.alpha = Math.max(0, 1.0 - popup.life / 0.8);

      if (popup.life >= 0.8) {
        this.popups.splice(i, 1);
      }
    }
  }

  public draw(ctx: CanvasRenderingContext2D) {
    // Draw particles
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Draw popups
    ctx.save();
    for (const popup of this.popups) {
      ctx.globalAlpha = popup.alpha;
      ctx.fillStyle = popup.color;
      ctx.font = 'bold 24px "Orbitron", sans-serif';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 6;
      ctx.textAlign = 'center';
      ctx.fillText(popup.text, popup.x, popup.y);
    }
    ctx.restore();
  }

  public clear() {
    this.particles = [];
    this.popups = [];
    this.screenShakeTime = 0;
  }
}
