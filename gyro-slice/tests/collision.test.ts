import { describe, it, expect } from 'vitest';
import { CollisionEngine } from '../src/game/engine/Collision';

describe('CollisionEngine Unit Tests', () => {
  it('should detect when line segment intersects circle', () => {
    const p1 = { x: 0, y: 100 };
    const p2 = { x: 200, y: 100 };
    const circle = { x: 100, y: 100, radius: 40 };

    const result = CollisionEngine.segmentIntersectsCircle(p1, p2, circle);
    expect(result.hit).toBe(true);
  });

  it('should detect when line segment passes through circle edge (swept slice)', () => {
    const p1 = { x: 50, y: 0 };
    const p2 = { x: 50, y: 200 };
    const circle = { x: 60, y: 100, radius: 25 };

    const result = CollisionEngine.segmentIntersectsCircle(p1, p2, circle);
    expect(result.hit).toBe(true);
  });

  it('should return false when line segment misses circle', () => {
    const p1 = { x: 0, y: 0 };
    const p2 = { x: 100, y: 0 };
    const circle = { x: 100, y: 200, radius: 30 };

    const result = CollisionEngine.segmentIntersectsCircle(p1, p2, circle);
    expect(result.hit).toBe(false);
  });

  it('should detect multi-point blade path intersection', () => {
    const path = [
      { x: 10, y: 10 },
      { x: 50, y: 50 },
      { x: 150, y: 150 },
    ];
    const circle = { x: 60, y: 60, radius: 30 };

    const result = CollisionEngine.bladePathIntersectsCircle(path, circle);
    expect(result.hit).toBe(true);
  });
});
