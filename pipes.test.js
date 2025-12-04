/**
 * Unit tests for PipeManager component
 */

import { describe, test, expect, beforeEach } from 'vitest';
import { PipeManager } from './pipes.js';
import { CONFIG } from './config.js';

describe('PipeManager', () => {
  let pipeManager;
  let mockPlayer;

  beforeEach(() => {
    pipeManager = new PipeManager();
    
    // Create a mock player for testing
    mockPlayer = {
      getBounds: () => ({
        x: 150,
        y: 300,
        width: 40,
        height: 40,
      }),
    };
  });

  describe('Initialization', () => {
    test('should initialize with empty pipes array', () => {
      expect(pipeManager.pipes).toEqual([]);
    });

    test('should initialize with config values', () => {
      expect(pipeManager.pipeWidth).toBe(CONFIG.pipes.width);
      expect(pipeManager.gapHeight).toBe(CONFIG.pipes.gapHeight);
      expect(pipeManager.spacing).toBe(CONFIG.pipes.spacing);
      expect(pipeManager.speed).toBe(CONFIG.pipes.speed);
    });

    test('should set nextPipeX to canvas width', () => {
      expect(pipeManager.nextPipeX).toBe(CONFIG.canvas.width);
    });
  });

  describe('addPipe', () => {
    test('should add a pipe to the pipes array', () => {
      pipeManager.addPipe();
      expect(pipeManager.pipes.length).toBe(1);
    });

    test('should create pipe with correct properties', () => {
      pipeManager.addPipe();
      const pipe = pipeManager.pipes[0];
      
      expect(pipe).toHaveProperty('x');
      expect(pipe).toHaveProperty('gapY');
      expect(pipe).toHaveProperty('gapHeight');
      expect(pipe).toHaveProperty('width');
      expect(pipe).toHaveProperty('scored');
      expect(pipe.scored).toBe(false);
    });

    test('should randomize gap position within bounds', () => {
      // Add multiple pipes and check they're all within bounds
      for (let i = 0; i < 10; i++) {
        pipeManager.addPipe();
      }
      
      pipeManager.pipes.forEach(pipe => {
        expect(pipe.gapY).toBeGreaterThanOrEqual(CONFIG.pipes.gapMinY);
        expect(pipe.gapY).toBeLessThanOrEqual(CONFIG.pipes.gapMaxY);
      });
    });

    test('should use seed for deterministic gap position', () => {
      pipeManager.addPipe(500);
      const pipe1 = pipeManager.pipes[0];
      
      pipeManager.reset();
      pipeManager.addPipe(500);
      const pipe2 = pipeManager.pipes[0];
      
      expect(pipe1.gapY).toBe(pipe2.gapY);
    });

    test('should update nextPipeX after adding pipe', () => {
      const initialNextPipeX = pipeManager.nextPipeX;
      pipeManager.addPipe();
      expect(pipeManager.nextPipeX).toBe(initialNextPipeX + CONFIG.pipes.spacing);
    });
  });

  describe('update', () => {
    test('should move pipes horizontally', () => {
      pipeManager.addPipe();
      const initialX = pipeManager.pipes[0].x;
      
      pipeManager.update(16.67, CONFIG.canvas.width); // One frame at 60 FPS
      
      expect(pipeManager.pipes[0].x).toBeLessThan(initialX);
    });

    test('should move pipes at constant speed', () => {
      pipeManager.addPipe();
      const initialX = pipeManager.pipes[0].x;
      
      pipeManager.update(16.67, CONFIG.canvas.width); // One frame
      const movedDistance = initialX - pipeManager.pipes[0].x;
      
      // Should move approximately by speed (accounting for normalization)
      expect(movedDistance).toBeCloseTo(CONFIG.pipes.speed, 0);
    });

    test('should remove off-screen pipes', () => {
      pipeManager.addPipe();
      // Move pipe far off screen
      pipeManager.pipes[0].x = -200;
      
      const initialLength = pipeManager.pipes.length;
      pipeManager.update(16.67, CONFIG.canvas.width);
      
      // Pipe should be removed (but a new one might be added)
      expect(pipeManager.pipes.every(p => p.x >= -200)).toBe(true);
    });

    test('should generate new pipe when one is removed', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = -200; // Move off screen
      
      pipeManager.update(16.67, CONFIG.canvas.width);
      
      // Should have at least one pipe (the new one)
      expect(pipeManager.pipes.length).toBeGreaterThan(0);
    });

    test('should add pipes when nextPipeX is on screen', () => {
      // Start with no pipes
      pipeManager.reset();
      
      // Update should add pipes as needed
      pipeManager.update(16.67, CONFIG.canvas.width);
      
      expect(pipeManager.pipes.length).toBeGreaterThan(0);
    });
  });

  describe('checkScoring', () => {
    test('should return 0 when player has not passed any pipes', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = 200; // Pipe ahead of player
      
      const points = pipeManager.checkScoring(mockPlayer);
      expect(points).toBe(0);
    });

    test('should return points when player passes a pipe', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = 100; // Pipe behind player (player at x=150)
      
      const points = pipeManager.checkScoring(mockPlayer);
      expect(points).toBe(CONFIG.scoring.pointsPerPipe);
    });

    test('should not score the same pipe twice', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = 100;
      
      const points1 = pipeManager.checkScoring(mockPlayer);
      const points2 = pipeManager.checkScoring(mockPlayer);
      
      expect(points1).toBe(CONFIG.scoring.pointsPerPipe);
      expect(points2).toBe(0);
    });

    test('should mark pipe as scored after passing', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = 100;
      
      pipeManager.checkScoring(mockPlayer);
      
      expect(pipeManager.pipes[0].scored).toBe(true);
    });
  });

  describe('checkCollision', () => {
    test('should return false when no collision', () => {
      pipeManager.addPipe();
      // Position pipe far away
      pipeManager.pipes[0].x = 500;
      
      const collision = pipeManager.checkCollision(mockPlayer, CONFIG.canvas.height);
      expect(collision).toBe(false);
    });

    test('should detect collision with top pipe', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = 150; // Same x as player
      pipeManager.pipes[0].gapY = 400; // Gap below player
      
      const collision = pipeManager.checkCollision(mockPlayer, CONFIG.canvas.height);
      expect(collision).toBe(true);
    });

    test('should detect collision with bottom pipe', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = 150; // Same x as player
      pipeManager.pipes[0].gapY = 200; // Gap above player
      
      const collision = pipeManager.checkCollision(mockPlayer, CONFIG.canvas.height);
      expect(collision).toBe(true);
    });

    test('should not detect collision when player is in gap', () => {
      pipeManager.addPipe();
      pipeManager.pipes[0].x = 150; // Same x as player
      pipeManager.pipes[0].gapY = 320; // Gap centered on player (player at y=300, height=40)
      
      const collision = pipeManager.checkCollision(mockPlayer, CONFIG.canvas.height);
      expect(collision).toBe(false);
    });
  });

  describe('checkAABBCollision', () => {
    test('should detect overlapping rectangles', () => {
      const rect1 = { x: 0, y: 0, width: 50, height: 50 };
      const rect2 = { x: 25, y: 25, width: 50, height: 50 };
      
      expect(pipeManager.checkAABBCollision(rect1, rect2)).toBe(true);
    });

    test('should not detect non-overlapping rectangles', () => {
      const rect1 = { x: 0, y: 0, width: 50, height: 50 };
      const rect2 = { x: 100, y: 100, width: 50, height: 50 };
      
      expect(pipeManager.checkAABBCollision(rect1, rect2)).toBe(false);
    });

    test('should detect edge-touching rectangles', () => {
      const rect1 = { x: 0, y: 0, width: 50, height: 50 };
      const rect2 = { x: 50, y: 0, width: 50, height: 50 };
      
      // Edge touching should not be considered collision in AABB
      expect(pipeManager.checkAABBCollision(rect1, rect2)).toBe(false);
    });
  });

  describe('getPipes', () => {
    test('should return pipes array', () => {
      pipeManager.addPipe();
      pipeManager.addPipe();
      
      const pipes = pipeManager.getPipes();
      expect(pipes).toBe(pipeManager.pipes);
      expect(pipes.length).toBe(2);
    });
  });

  describe('reset', () => {
    test('should clear all pipes', () => {
      pipeManager.addPipe();
      pipeManager.addPipe();
      
      pipeManager.reset();
      
      expect(pipeManager.pipes.length).toBe(0);
    });

    test('should reset nextPipeX to canvas width', () => {
      pipeManager.addPipe();
      pipeManager.update(100, CONFIG.canvas.width);
      
      pipeManager.reset();
      
      expect(pipeManager.nextPipeX).toBe(CONFIG.canvas.width);
    });
  });

  describe('render', () => {
    test('should not throw when rendering with no pipes', () => {
      const mockCtx = {
        fillStyle: '',
        fillRect: () => {},
      };
      
      expect(() => {
        pipeManager.render(mockCtx, CONFIG.canvas.height);
      }).not.toThrow();
    });

    test('should call fillRect for each pipe', () => {
      pipeManager.addPipe();
      pipeManager.addPipe();
      
      let fillRectCalls = 0;
      const mockCtx = {
        fillStyle: '',
        fillRect: () => { fillRectCalls++; },
      };
      
      pipeManager.render(mockCtx, CONFIG.canvas.height);
      
      // Each pipe has 2 rectangles (top and bottom) + 2 caps = 4 calls per pipe
      expect(fillRectCalls).toBe(pipeManager.pipes.length * 4);
    });
  });
});
