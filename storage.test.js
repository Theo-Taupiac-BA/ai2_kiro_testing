/**
 * Tests for StorageManager
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { StorageManager } from './storage.js';

describe('StorageManager', () => {
  let storageManager;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    storageManager = new StorageManager();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  describe('getHighScore', () => {
    test('returns 0 when no high score is stored', () => {
      const highScore = storageManager.getHighScore();
      expect(highScore).toBe(0);
    });

    test('returns stored high score', () => {
      localStorage.setItem('flappyKiroHighScore', '42');
      const highScore = storageManager.getHighScore();
      expect(highScore).toBe(42);
    });

    test('returns 0 for invalid stored value', () => {
      localStorage.setItem('flappyKiroHighScore', 'invalid');
      const highScore = storageManager.getHighScore();
      expect(highScore).toBe(0);
    });

    test('returns 0 for negative stored value', () => {
      localStorage.setItem('flappyKiroHighScore', '-10');
      const highScore = storageManager.getHighScore();
      expect(highScore).toBe(0);
    });
  });

  describe('setHighScore', () => {
    test('saves high score when higher than current', () => {
      const result = storageManager.setHighScore(100);
      expect(result).toBe(true);
      expect(storageManager.getHighScore()).toBe(100);
    });

    test('does not save when score is lower than current high score', () => {
      storageManager.setHighScore(100);
      const result = storageManager.setHighScore(50);
      expect(result).toBe(false);
      expect(storageManager.getHighScore()).toBe(100);
    });

    test('does not save when score equals current high score', () => {
      storageManager.setHighScore(100);
      const result = storageManager.setHighScore(100);
      expect(result).toBe(false);
      expect(storageManager.getHighScore()).toBe(100);
    });

    test('saves when score is higher than current high score', () => {
      storageManager.setHighScore(100);
      const result = storageManager.setHighScore(150);
      expect(result).toBe(true);
      expect(storageManager.getHighScore()).toBe(150);
    });

    test('does not save invalid score (NaN)', () => {
      const result = storageManager.setHighScore(NaN);
      expect(result).toBe(false);
      expect(storageManager.getHighScore()).toBe(0);
    });

    test('does not save invalid score (negative)', () => {
      const result = storageManager.setHighScore(-10);
      expect(result).toBe(false);
      expect(storageManager.getHighScore()).toBe(0);
    });

    test('does not save invalid score (non-number)', () => {
      const result = storageManager.setHighScore('invalid');
      expect(result).toBe(false);
      expect(storageManager.getHighScore()).toBe(0);
    });
  });

  describe('clear', () => {
    test('removes high score from storage', () => {
      storageManager.setHighScore(100);
      expect(storageManager.getHighScore()).toBe(100);
      
      storageManager.clear();
      expect(storageManager.getHighScore()).toBe(0);
    });
  });

  describe('localStorage error handling', () => {
    test('handles localStorage unavailability gracefully', () => {
      // Mock localStorage to throw errors
      const originalSetItem = Storage.prototype.setItem;
      const originalGetItem = Storage.prototype.getItem;
      
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('localStorage not available');
      });
      Storage.prototype.getItem = vi.fn(() => {
        throw new Error('localStorage not available');
      });

      // Create new instance with mocked localStorage
      const manager = new StorageManager();
      
      // Should not throw and should return default values
      expect(manager.getHighScore()).toBe(0);
      expect(manager.setHighScore(100)).toBe(false);

      // Restore original methods
      Storage.prototype.setItem = originalSetItem;
      Storage.prototype.getItem = originalGetItem;
    });
  });

  describe('persistence', () => {
    test('high score persists across StorageManager instances', () => {
      const manager1 = new StorageManager();
      manager1.setHighScore(200);

      const manager2 = new StorageManager();
      expect(manager2.getHighScore()).toBe(200);
    });
  });
});

