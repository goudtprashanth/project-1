import { BladeInput, BladePoint, ControlMode } from '../types/game';

export type InputCallback = (input: BladeInput) => void;

export class InputManager {
  private currentInput: BladeInput = {
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    speed: 0,
    active: false,
    source: 'mouse',
    timestamp: performance.now(),
  };

  private listeners: Set<InputCallback> = new Set();
  private bladeTrail: BladePoint[] = [];
  private maxTrailPoints: number = 20;
  private maxTrailAgeMs: number = 200;
  private smoothingFactor: number = 0.85; // High responsiveness by default
  private activeSource: ControlMode = 'mouse';

  constructor() {
    this.currentInput.x = typeof window !== 'undefined' ? window.innerWidth / 2 : 500;
    this.currentInput.y = typeof window !== 'undefined' ? window.innerHeight / 2 : 500;
  }

  public setControlMode(mode: ControlMode) {
    this.activeSource = mode;
    this.currentInput.source = mode;
    this.clearTrail();

    // Mode-specific responsiveness tuning
    if (mode === 'mouse') {
      this.smoothingFactor = 0.95; // Instantaneous touch/mouse
    } else if (mode === 'gyro') {
      this.smoothingFactor = 0.65;
    } else {
      this.smoothingFactor = 0.55; // Camera landmarks
    }
  }

  public getControlMode(): ControlMode {
    return this.activeSource;
  }

  public setSmoothing(factor: number) {
    this.smoothingFactor = Math.max(0.1, Math.min(1.0, factor));
  }

  public updateRawInput(x: number, y: number, active: boolean, source?: ControlMode) {
    const now = performance.now();
    const inputSource = source || this.activeSource;

    let smoothX = x;
    let smoothY = y;

    if (this.currentInput.active && active) {
      smoothX = this.currentInput.x + (x - this.currentInput.x) * this.smoothingFactor;
      smoothY = this.currentInput.y + (y - this.currentInput.y) * this.smoothingFactor;
    }

    const dx = smoothX - this.currentInput.x;
    const dy = smoothY - this.currentInput.y;
    const dt = Math.max(1, now - this.currentInput.timestamp);
    const speed = Math.sqrt(dx * dx + dy * dy) / (dt / 1000); // px/s

    this.currentInput = {
      x: smoothX,
      y: smoothY,
      dx,
      dy,
      speed,
      active,
      source: inputSource,
      timestamp: now,
    };

    if (active) {
      this.bladeTrail.push({ x: smoothX, y: smoothY, timestamp: now });
      this.pruneTrail(now);
    } else {
      this.clearTrail();
    }

    this.notifyListeners();
  }

  private pruneTrail(now: number) {
    const cutoff = now - this.maxTrailAgeMs;
    this.bladeTrail = this.bladeTrail.filter(p => p.timestamp >= cutoff);
    if (this.bladeTrail.length > this.maxTrailPoints) {
      this.bladeTrail = this.bladeTrail.slice(this.bladeTrail.length - this.maxTrailPoints);
    }
  }

  public clearTrail() {
    this.bladeTrail = [];
  }

  public getCurrentInput(): BladeInput {
    return { ...this.currentInput };
  }

  public getBladeTrail(): BladePoint[] {
    return [...this.bladeTrail];
  }

  public subscribe(callback: InputCallback): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners() {
    for (const callback of this.listeners) {
      callback(this.currentInput);
    }
  }
}

export const inputManager = new InputManager();
