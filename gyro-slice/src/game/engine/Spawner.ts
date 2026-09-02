import { FruitEntity, BombEntity, FruitType } from '../../types/game';
import { createFruit } from '../entities/Fruit';
import { createBomb } from '../entities/Bomb';

export class Spawner {
  private lastSpawnTime: number = 0;
  private spawnInterval: number = 2200; // Ms between waves
  private difficultyLevel: number = 1;
  private fruitTypes: FruitType[] = ['watermelon', 'apple', 'banana', 'orange', 'strawberry'];

  public setDifficulty(level: number) {
    this.difficultyLevel = level;
    // Faster spawning as level increases
    this.spawnInterval = Math.max(900, 2200 - (level - 1) * 180);
  }

  public update(
    now: number,
    canvasWidth: number,
    canvasHeight: number,
    onSpawnFruit: (fruit: FruitEntity) => void,
    onSpawnBomb: (bomb: BombEntity) => void
  ) {
    if (now - this.lastSpawnTime >= this.spawnInterval) {
      this.lastSpawnTime = now;
      this.spawnWave(canvasWidth, canvasHeight, onSpawnFruit, onSpawnBomb);
    }
  }

  private spawnWave(
    canvasWidth: number,
    canvasHeight: number,
    onSpawnFruit: (fruit: FruitEntity) => void,
    onSpawnBomb: (bomb: BombEntity) => void
  ) {
    // Number of fruits in wave scales with level (1-4)
    const count = 1 + Math.floor(Math.random() * Math.min(3, 1 + Math.floor(this.difficultyLevel / 2)));
    const speedMult = 1.0 + (this.difficultyLevel - 1) * 0.08;

    for (let i = 0; i < count; i++) {
      const typeIndex = Math.floor(Math.random() * this.fruitTypes.length);
      const fruit = createFruit(this.fruitTypes[typeIndex], canvasWidth, canvasHeight, speedMult);
      onSpawnFruit(fruit);
    }

    // Bomb spawn chance (increases from 15% to 35% with level)
    const bombChance = Math.min(0.35, 0.12 + this.difficultyLevel * 0.04);
    if (Math.random() < bombChance) {
      const bomb = createBomb(canvasWidth, canvasHeight, speedMult);
      onSpawnBomb(bomb);
    }
  }

  public reset() {
    this.lastSpawnTime = performance.now();
    this.difficultyLevel = 1;
    this.spawnInterval = 2200;
  }
}
