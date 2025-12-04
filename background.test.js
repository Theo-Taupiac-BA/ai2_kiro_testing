/**
 * Background Module Tests
 * Tests for background rendering and airplane animations
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Background } from './background.js';
import { assetLoader } from './assetLoader.js';

// Mock the assetLoader
vi.mock('./assetLoader.js', () => ({
  assetLoader: {
    get: vi.fn(),
    isLoaded: vi.fn(),
    renderFallback: vi.fn(),
  },
}));

describe('Background', () => {
  let background;
  const canvasWidth = 800;
  const canvasHeight = 600;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    
    // Mock airplane sprite
    assetLoader.get.mockReturnValue({ width: 60, height: 30 });
    assetLoader.isLoaded.mockReturnValue(true);
    
    // Create background instance
    background = new Background(canvasWidth, canvasHeight);
  });

  describe('Initialization', () => {
    it('should create background with correct dimensions', () => {
      expect(background.canvasWidth).toBe(canvasWidth);
      expect(background.canvasHeight).toBe(canvasHeight);
    });

    it('should initialize multiple airplanes', () => {
      expect(background.airplanes.length).toBe(3); // CONFIG.background.airplaneCount
    });

    it('should initialize airplanes with different speeds for parallax', () => {
      const speeds = background.airplanes.map(a => a.speed);
      // Check that we have different speeds
      const uniqueSpeeds = new Set(speeds);
      expect(uniqueSpeeds.size).toBeGreaterThan(1);
    });

    it('should initialize airplanes at different positions', () => {
      const positions = background.airplanes.map(a => ({ x: a.x, y: a.y }));
      // Check that airplanes are not all at the same position
      const uniquePositions = new Set(positions.map(p => `${p.x},${p.y}`));
      expect(uniquePositions.size).toBe(background.airplanes.length);
    });
  });

  describe('Update', () => {
    it('should update all airplane positions', () => {
      const initialPositions = background.airplanes.map(a => a.x);
      
      background.update(16); // ~60 FPS frame
      
      const newPositions = background.airplanes.map(a => a.x);
      
      // All airplanes should have moved left
      for (let i = 0; i < initialPositions.length; i++) {
        expect(newPositions[i]).toBeLessThan(initialPositions[i]);
      }
    });

    it('should reposition airplanes when they move off-screen', () => {
      // Move an airplane off-screen
      background.airplanes[0].x = -100;
      
      background.update(16);
      
      // Airplane should be repositioned to the right side
      expect(background.airplanes[0].x).toBeGreaterThanOrEqual(canvasWidth);
    });
  });

  describe('Render', () => {
    it('should render sky background', () => {
      const mockCtx = {
        fillStyle: '',
        fillRect: vi.fn(),
        drawImage: vi.fn(),
      };
      
      background.render(mockCtx);
      
      // Check that sky was rendered
      expect(mockCtx.fillRect).toHaveBeenCalledWith(0, 0, canvasWidth, canvasHeight);
      expect(mockCtx.fillStyle).toBe('#87CEEB'); // Sky color
    });

    it('should render all airplanes', () => {
      const mockCtx = {
        fillStyle: '',
        fillRect: vi.fn(),
        drawImage: vi.fn(),
      };
      
      background.render(mockCtx);
      
      // Should draw each airplane
      expect(mockCtx.drawImage).toHaveBeenCalledTimes(background.airplanes.length);
    });

    it('should use fallback rendering when sprite fails to load', () => {
      assetLoader.isLoaded.mockReturnValue(false);
      
      const mockCtx = {
        fillStyle: '',
        fillRect: vi.fn(),
        drawImage: vi.fn(),
      };
      
      background.render(mockCtx);
      
      // Should call fallback rendering for each airplane
      expect(assetLoader.renderFallback).toHaveBeenCalledTimes(background.airplanes.length);
    });
  });

  describe('Reset', () => {
    it('should reinitialize airplanes', () => {
      const originalAirplanes = [...background.airplanes];
      
      // Modify airplane positions
      background.airplanes.forEach(a => a.x = -100);
      
      background.reset();
      
      // Should have new airplanes
      expect(background.airplanes.length).toBe(3);
      expect(background.airplanes).not.toBe(originalAirplanes);
    });

    it('should reset airplane positions to initial state', () => {
      // Move airplanes
      background.airplanes.forEach(a => a.x = -100);
      
      background.reset();
      
      // All airplanes should be back on screen
      background.airplanes.forEach(a => {
        expect(a.x).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Airplane Scrolling', () => {
    it('should scroll airplanes at different speeds (parallax)', () => {
      const initialPositions = background.airplanes.map(a => a.x);
      
      background.update(16);
      
      const distances = background.airplanes.map((a, i) => initialPositions[i] - a.x);
      
      // Different airplanes should have moved different distances
      const uniqueDistances = new Set(distances);
      expect(uniqueDistances.size).toBeGreaterThan(1);
    });

    it('should maintain continuous scrolling with repositioning', () => {
      // Run many updates to ensure continuous scrolling
      for (let i = 0; i < 1000; i++) {
        background.update(16);
        
        // All airplanes should remain visible or just repositioned
        background.airplanes.forEach(a => {
          expect(a.x).toBeLessThanOrEqual(canvasWidth + 100);
        });
      }
    });
  });
});
