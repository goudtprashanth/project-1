import { describe, it, expect } from 'vitest';
import { createFruit, FRUIT_CONFIGS } from '../src/game/entities/Fruit';
import { createBomb } from '../src/game/entities/Bomb';

describe('Entities & Game Logic Unit Tests', () => {
  it('should create valid fruit entities with parabolic trajectory velocities', () => {
    const fruit = createFruit('watermelon', 1280, 720);

    expect(fruit.type).toBe('watermelon');
    expect(fruit.radius).toBe(FRUIT_CONFIGS.watermelon.radius);
    expect(fruit.scoreValue).toBe(10);
    expect(fruit.sliced).toBe(false);
    expect(fruit.vy).toBeLessThan(0); // Initial upward velocity
  });

  it('should create all 5 fruit types with distinct visual configurations', () => {
    const types = ['watermelon', 'apple', 'banana', 'orange', 'strawberry'] as const;
    types.forEach((type) => {
      const fruit = createFruit(type, 1000, 600);
      expect(fruit.type).toBe(type);
      expect(fruit.radius).toBeGreaterThan(20);
      expect(fruit.scoreValue).toBeGreaterThan(0);
    });
  });

  it('should create valid bomb entities with hazard configuration', () => {
    const bomb = createBomb(1280, 720);

    expect(bomb.radius).toBe(42);
    expect(bomb.sliced).toBe(false);
    expect(bomb.vy).toBeLessThan(0);
  });
});
