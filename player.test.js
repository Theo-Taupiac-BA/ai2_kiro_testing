/**
 * Flappy Kiro - Player Component Tests
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { Player } from './player.js';
import { CONFIG } from './config.js';

// Mock the asset loader
vi.mock('./assetLoader.js', () => ({
  assetLoader: {
    getAsset: vi.fn(() => null)
  }
}));

describe('Player Component', () => {
  let player;
  const startX = 150;
  const startY = 300;
  const canvasHeight = 600;

  beforeEach(() => {
    player = new Player(startX, startY);
  });

  describe('Initialization', () => {
    test('should initialize with correct position', () => {
      expect(player.x).toBe(startX);
      expect(player.y).toBe(startY);
    });

    test('should initialize with zero velocity', () => {
      expect(player.velocity).toBe(0);
    });

    test('should initialize with correct dimensions from config', () => {
      expect(player.width).toBe(CONFIG.player.width);
      expect(player.height).toBe(CONFIG.player.height);
    });

    test('should store starting position for reset', () => {
      expect(player.startX).toBe(startX);
      expect(player.startY).toBe(startY);
    });
  });

  describe('Jump Action', () => {
    test('should set velocity to jump velocity when jumping', () => {
      player.jump();
      expect(player.velocity).toBe(CONFIG.player.jumpVelocity);
    });

    test('should override current velocity when jumping', () => {
      player.velocity = 5;
      player.jump();
      expect(player.velocity).toBe(CONFIG.player.jumpVelocity);
    });
  });

  describe('Gravity', () => {
    test('should increase velocity by gravity constant', () => {
      const initialVelocity = player.velocity;
      player.applyGravity();
      expect(player.velocity).toBe(initialVelocity + CONFIG.player.gravity);
    });

    test('should accumulate gravity over multiple frames', () => {
      player.applyGravity();
      player.applyGravity();
      player.applyGravity();
      expect(player.velocity).toBe(CONFIG.player.gravity * 3);
    });
  });

  describe('Terminal Velocity', () => {
    test('should clamp velocity to terminal velocity when exceeded', () => {
      player.velocity = CONFIG.player.terminalVelocity + 5;
      player.clampVelocity();
      expect(player.velocity).toBe(CONFIG.player.terminalVelocity);
    });

    test('should not change velocity when below terminal velocity', () => {
      player.velocity = CONFIG.player.terminalVelocity - 1;
      player.clampVelocity();
      expect(player.velocity).toBe(CONFIG.player.terminalVelocity - 1);
    });

    test('should not change velocity when equal to terminal velocity', () => {
      player.velocity = CONFIG.player.terminalVelocity;
      player.clampVelocity();
      expect(player.velocity).toBe(CONFIG.player.terminalVelocity);
    });
  });

  describe('Position Updates', () => {
    test('should update position based on velocity', () => {
      player.velocity = 5;
      const deltaTime = 16.67; // One frame at 60 FPS
      const initialY = player.y;
      
      player.update(deltaTime, canvasHeight);
      
      // Position should change based on velocity
      expect(player.y).toBeGreaterThan(initialY);
    });

    test('should apply gravity during update', () => {
      const initialVelocity = player.velocity;
      player.update(16.67, canvasHeight);
      expect(player.velocity).toBe(initialVelocity + CONFIG.player.gravity);
    });

    test('should clamp to terminal velocity during update', () => {
      player.velocity = CONFIG.player.terminalVelocity + 10;
      player.update(16.67, canvasHeight);
      expect(player.velocity).toBe(CONFIG.player.terminalVelocity);
    });
  });

  describe('Top Boundary', () => {
    test('should prevent movement above top boundary', () => {
      player.y = 10;
      player.velocity = -20; // Strong upward velocity
      player.update(16.67, canvasHeight);
      
      expect(player.y).toBe(0);
    });

    test('should stop upward velocity at top boundary', () => {
      player.y = 10;
      player.velocity = -20;
      player.update(16.67, canvasHeight);
      
      expect(player.velocity).toBe(0);
    });
  });

  describe('Bottom Boundary', () => {
    test('should return true when hitting bottom boundary', () => {
      player.y = canvasHeight - player.height + 10; // Below bottom
      const hitBottom = player.update(16.67, canvasHeight);
      
      expect(hitBottom).toBe(true);
    });

    test('should return false when not hitting bottom boundary', () => {
      player.y = 300;
      const hitBottom = player.update(16.67, canvasHeight);
      
      expect(hitBottom).toBe(false);
    });

    test('should clamp position at bottom boundary', () => {
      player.y = canvasHeight - player.height + 10;
      player.update(16.67, canvasHeight);
      
      expect(player.y).toBe(canvasHeight - player.height);
    });
  });

  describe('Collision Bounds', () => {
    test('should return correct bounding box', () => {
      const bounds = player.getBounds();
      
      expect(bounds.x).toBe(player.x);
      expect(bounds.y).toBe(player.y);
      expect(bounds.width).toBe(player.width);
      expect(bounds.height).toBe(player.height);
    });
  });

  describe('Reset', () => {
    test('should reset position to starting position', () => {
      player.x = 200;
      player.y = 400;
      player.reset();
      
      expect(player.x).toBe(startX);
      expect(player.y).toBe(startY);
    });

    test('should reset velocity to zero', () => {
      player.velocity = 10;
      player.reset();
      
      expect(player.velocity).toBe(0);
    });
  });

  describe('Rendering', () => {
    test('should have a render method', () => {
      expect(typeof player.render).toBe('function');
    });

    test('should render without errors when sprite is not loaded', () => {
      const mockCtx = {
        fillStyle: '',
        fillRect: vi.fn(),
        beginPath: vi.fn(),
        arc: vi.fn(),
        fill: vi.fn(),
        drawImage: vi.fn(),
        save: vi.fn(),
        restore: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn()
      };
      
      expect(() => player.render(mockCtx)).not.toThrow();
    });
  });
});
