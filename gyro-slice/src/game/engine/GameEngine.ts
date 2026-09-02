import { FruitEntity, BombEntity, GameStatus } from '../../types/game';
import { inputManager } from '../../controllers/InputManager';
import { CollisionEngine } from './Collision';
import { Spawner } from './Spawner';
import { ParticleEngine } from './ParticleEngine';
import { BladeEngine } from './BladeEngine';
import { EntityRenderer } from './EntityRenderer';
import { audioService } from '../../services/AudioService';
import { fingerAdapter } from '../../controllers/FingerAdapter';
import { noseAdapter } from '../../controllers/NoseAdapter';

export interface GameEngineState {
  status: GameStatus;
  score: number;
  combo: number;
  bestCombo: number;
  lives: number;
  level: number;
  fruitsSliced: number;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animFrameId: number | null = null;
  private lastTime: number = 0;

  private fruits: FruitEntity[] = [];
  private bombs: BombEntity[] = [];

  private spawner: Spawner = new Spawner();
  private particleEngine: ParticleEngine = new ParticleEngine();
  private bladeEngine: BladeEngine = new BladeEngine();

  // Game metrics
  public score: number = 0;
  public combo: number = 0;
  public bestCombo: number = 0;
  public lives: number = 3;
  public level: number = 1;
  public fruitsSliced: number = 0;
  public status: GameStatus = 'landing';

  // Combo timer
  private lastSliceTime: number = 0;
  private comboWindowMs: number = 550;
  private currentSliceComboCount: number = 0;

  // Callbacks for React state synchronization
  private onStateUpdate?: (state: GameEngineState) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Could not get 2D context');
    this.ctx = context;
  }

  public setOnStateUpdate(cb: (state: GameEngineState) => void) {
    this.onStateUpdate = cb;
  }

  public startNewGame() {
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.lives = 3;
    this.level = 1;
    this.fruitsSliced = 0;
    this.fruits = [];
    this.bombs = [];
    this.lastSliceTime = 0;
    this.currentSliceComboCount = 0;

    this.spawner.reset();
    this.particleEngine.clear();
    inputManager.clearTrail();

    this.status = 'playing';
    this.notifyState();

    if (!this.animFrameId) {
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
  }

  public pause() {
    if (this.status === 'playing') {
      this.status = 'paused';
      this.notifyState();
    }
  }

  public resume() {
    if (this.status === 'paused') {
      this.status = 'playing';
      this.lastTime = performance.now();
      this.notifyState();
    }
  }

  public stop() {
    this.status = 'landing';
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.notifyState();
  }

  private notifyState() {
    if (this.onStateUpdate) {
      this.onStateUpdate({
        status: this.status,
        score: this.score,
        combo: this.combo,
        bestCombo: this.bestCombo,
        lives: this.lives,
        level: this.level,
        fruitsSliced: this.fruitsSliced,
      });
    }
  }

  private loop = (now: number) => {
    // Frame-rate independent delta time clamped between 1ms and 33ms
    const dt = Math.min(0.033, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.status === 'playing') {
      this.update(now, dt);
    }

    this.render();

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(now: number, dt: number) {
    const width = this.canvas.width;
    const height = this.canvas.height;
    const gravity = Math.max(650, height * 1.15); // Responsive gravity

    // Reset slice combo if window expired
    if (this.currentSliceComboCount > 0 && now - this.lastSliceTime > this.comboWindowMs) {
      this.currentSliceComboCount = 0;
      this.combo = 0;
      this.notifyState();
    }

    // Update difficulty based on score
    const newLevel = 1 + Math.floor(this.score / 100);
    if (newLevel !== this.level) {
      this.level = newLevel;
      this.spawner.setDifficulty(this.level);
      this.particleEngine.addScorePopup(width / 2, height / 3, `LEVEL ${this.level}!`, '#06b6d4');
      this.notifyState();
    }

    // Spawn wave
    this.spawner.update(now, width, height,
      (fruit) => this.fruits.push(fruit),
      (bomb) => this.bombs.push(bomb)
    );

    // Update Fruits
    for (let i = this.fruits.length - 1; i >= 0; i--) {
      const f = this.fruits[i];

      if (!f.sliced) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += gravity * dt;
        f.rotation += f.vrot * dt;

        // Check if fruit fell off bottom unsliced -> Miss / Lose Life
        if (f.y > height + f.radius * 2 && f.vy > 0) {
          this.fruits.splice(i, 1);
          this.lives -= 1;
          this.combo = 0;
          this.particleEngine.addScorePopup(f.x, height - 60, 'MISS!', '#ef4444');
          this.notifyState();

          if (this.lives <= 0) {
            this.handleGameOver();
            return;
          }
        }
      } else if (f.halves) {
        // Update sliced halves flying apart
        f.halves.left.x += f.halves.left.vx * dt;
        f.halves.left.y += f.halves.left.vy * dt;
        f.halves.left.vy += gravity * dt;
        f.halves.left.rotation += f.halves.left.vrot * dt;

        f.halves.right.x += f.halves.right.vx * dt;
        f.halves.right.y += f.halves.right.vy * dt;
        f.halves.right.vy += gravity * dt;
        f.halves.right.rotation += f.halves.right.vrot * dt;

        if (f.halves.left.y > height + 100 && f.halves.right.y > height + 100) {
          this.fruits.splice(i, 1);
        }
      }
    }

    // Update Bombs
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      if (!b.sliced) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += gravity * dt;
        b.rotation += b.vrot * dt;

        if (b.y > height + b.radius * 2 && b.vy > 0) {
          this.bombs.splice(i, 1);
        }
      }
    }

    // Check Slice Collisions
    const bladeTrail = inputManager.getBladeTrail();
    const currentInput = inputManager.getCurrentInput();

    // Responsive slicing trigger: requires active input and minimum movement
    if (currentInput.active && (bladeTrail.length >= 2 || currentInput.speed > 25)) {
      // Test Fruits
      for (const f of this.fruits) {
        if (f.sliced) continue;

        const hitTest = CollisionEngine.bladePathIntersectsCircle(bladeTrail, { x: f.x, y: f.y, radius: f.radius });
        if (hitTest.hit) {
          this.sliceFruit(f, now);
        }
      }

      // Test Bombs
      for (const b of this.bombs) {
        if (b.sliced) continue;

        const hitTest = CollisionEngine.bladePathIntersectsCircle(bladeTrail, { x: b.x, y: b.y, radius: b.radius });
        if (hitTest.hit) {
          this.sliceBomb(b);
          if (this.lives <= 0) {
            this.handleGameOver();
            return;
          }
        }
      }
    }

    // Update Particles and Effects
    this.particleEngine.update(dt);
  }

  private sliceFruit(fruit: FruitEntity, now: number) {
    fruit.sliced = true;
    this.fruitsSliced += 1;

    // Slice halves split physics
    const splitAngle = Math.atan2(fruit.vy, fruit.vx) + Math.PI / 2;
    const splitSpeed = 180 + Math.random() * 120;

    fruit.halves = {
      left: {
        x: fruit.x,
        y: fruit.y,
        vx: fruit.vx + Math.cos(splitAngle) * splitSpeed,
        vy: fruit.vy + Math.sin(splitAngle) * splitSpeed - 100,
        rotation: fruit.rotation,
        vrot: fruit.vrot - 3,
      },
      right: {
        x: fruit.x,
        y: fruit.y,
        vx: fruit.vx - Math.cos(splitAngle) * splitSpeed,
        vy: fruit.vy - Math.sin(splitAngle) * splitSpeed - 100,
        rotation: fruit.rotation,
        vrot: fruit.vrot + 3,
      },
    };

    // Combo calculation
    this.currentSliceComboCount += 1;
    this.lastSliceTime = now;
    let points = fruit.scoreValue;

    if (this.currentSliceComboCount > 1) {
      this.combo = this.currentSliceComboCount;
      if (this.combo > this.bestCombo) {
        this.bestCombo = this.combo;
      }
      points *= this.combo;
      audioService.playComboSound(this.combo);
      this.particleEngine.addScorePopup(fruit.x, fruit.y - 30, `COMBO ${this.combo}x!`, '#facc15');
    } else {
      audioService.playSliceSound();
      audioService.playSplatSound();
      this.particleEngine.addScorePopup(fruit.x, fruit.y - 20, `+${points}`, '#ffffff');
    }

    this.score += points;

    // Visual particles
    const fruitColors: Record<string, string> = {
      watermelon: '#ef4444',
      apple: '#dc2626',
      banana: '#facc15',
      orange: '#f97316',
      strawberry: '#e11d48',
    };
    this.particleEngine.triggerSplat(fruit.x, fruit.y, fruitColors[fruit.type] || '#ef4444');

    this.notifyState();
  }

  private sliceBomb(bomb: BombEntity) {
    bomb.sliced = true;
    this.lives -= 1;
    this.combo = 0;
    this.currentSliceComboCount = 0;

    audioService.playBombExplosion();
    this.particleEngine.triggerBombExplosion(bomb.x, bomb.y);
    this.particleEngine.addScorePopup(bomb.x, bomb.y - 40, 'BOMB! -1 LIFE', '#ef4444');

    this.notifyState();
  }

  private handleGameOver() {
    this.status = 'gameover';
    audioService.stopBGM();
    this.notifyState();
  }

  private render() {
    const width = this.canvas.width;
    const height = this.canvas.height;

    // Apply Screen Shake offset if active
    this.ctx.save();
    if (this.particleEngine.screenShakeTime > 0) {
      const shakeX = (Math.random() - 0.5) * this.particleEngine.screenShakeIntensity;
      const shakeY = (Math.random() - 0.5) * this.particleEngine.screenShakeIntensity;
      this.ctx.translate(shakeX, shakeY);
    }

    // Clear dark neon arcade background
    this.ctx.fillStyle = '#020617'; // slate-950
    this.ctx.fillRect(0, 0, width, height);

    // Subtle neon grid lines
    this.ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
    this.ctx.lineWidth = 1;
    const gridSize = Math.max(40, Math.min(60, width / 20));
    for (let x = 0; x < width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, height);
      this.ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
      this.ctx.stroke();
    }

    // Render Fruits
    for (const f of this.fruits) {
      EntityRenderer.drawFruit(this.ctx, f);
    }

    // Render Bombs
    for (const b of this.bombs) {
      EntityRenderer.drawBomb(this.ctx, b);
    }

    // Render Particles & Popups
    this.particleEngine.draw(this.ctx);

    // Render Hand / Finger skeleton in finger mode, or Nose reticle in nose mode
    const mode = inputManager.getControlMode();
    if (mode === 'finger') {
      const handLandmarks = fingerAdapter.getHandLandmarks();
      this.bladeEngine.drawHandLandmarks(this.ctx, handLandmarks, width, height);
    } else if (mode === 'nose') {
      const faceLandmarks = noseAdapter.getFaceLandmarks();
      const nosePos = noseAdapter.getNosePosition();
      this.bladeEngine.drawNoseLandmark(this.ctx, faceLandmarks, nosePos, width, height);
    }

    // Render Blade Trail
    const trail = inputManager.getBladeTrail();
    this.bladeEngine.drawTrail(this.ctx, trail, mode);

    this.ctx.restore();
  }

  public resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
  }
}
