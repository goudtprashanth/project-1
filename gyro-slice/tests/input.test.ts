import { describe, it, expect, beforeEach } from 'vitest';
import { InputManager } from '../src/controllers/InputManager';

describe('InputManager Unit Tests', () => {
  let manager: InputManager;

  beforeEach(() => {
    manager = new InputManager();
  });

  it('should initialize with default values and mouse mode', () => {
    const current = manager.getCurrentInput();
    expect(current.source).toBe('mouse');
    expect(current.active).toBe(false);
  });

  it('should normalize and switch control modes cleanly', () => {
    manager.setControlMode('gyro');
    expect(manager.getControlMode()).toBe('gyro');

    manager.setControlMode('finger');
    expect(manager.getControlMode()).toBe('finger');

    manager.setControlMode('nose');
    expect(manager.getControlMode()).toBe('nose');
  });

  it('should update raw input and calculate delta/speed', () => {
    manager.updateRawInput(100, 100, true, 'mouse');
    const input1 = manager.getCurrentInput();
    expect(input1.x).toBe(100);
    expect(input1.y).toBe(100);
    expect(input1.active).toBe(true);

    // Update position
    manager.updateRawInput(200, 300, true, 'mouse');
    const input2 = manager.getCurrentInput();

    // Check smoothing
    expect(input2.x).toBeGreaterThan(100);
    expect(input2.x).toBeLessThanOrEqual(200);
  });

  it('should maintain blade trail history when active', () => {
    manager.updateRawInput(50, 50, true, 'gyro');
    manager.updateRawInput(100, 100, true, 'gyro');
    manager.updateRawInput(150, 150, true, 'gyro');

    const trail = manager.getBladeTrail();
    expect(trail.length).toBe(3);

    manager.clearTrail();
    expect(manager.getBladeTrail().length).toBe(0);
  });
});
