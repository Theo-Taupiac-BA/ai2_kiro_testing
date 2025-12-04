/**
 * Integration tests for high score persistence in game flow
 */

import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { StorageManager } from './storage.js';

describe('High Score Persistence Integration', () => {
  let storageManager;

  beforeEach(() => {
    localStorage.clear();
    storageManager = new StorageManager();
  });

  afterEach(() => {
    localStorage.clear();
  });

  test('complete game flow: first game sets high score', () => {
    // Start with no high score
    expect(storageManager.getHighScore()).toBe(0);

    // Player finishes first game with score 50
    const firstGameScore = 50;
    const updated = storageManager.setHighScore(firstGameScore);
    
    expect(updated).toBe(true);
    expect(storageManager.getHighScore()).toBe(50);
  });

  test('complete game flow: second game with lower score does not update', () => {
    // First game
    storageManager.setHighScore(100);
    expect(storageManager.getHighScore()).toBe(100);

    // Second game with lower score
    const secondGameScore = 75;
    const updated = storageManager.setHighScore(secondGameScore);
    
    expect(updated).toBe(false);
    expect(storageManager.getHighScore()).toBe(100);
  });

  test('complete game flow: third game with higher score updates', () => {
    // First game
    storageManager.setHighScore(100);
    
    // Second game (lower)
    storageManager.setHighScore(75);
    
    // Third game (higher)
    const thirdGameScore = 150;
    const updated = storageManager.setHighScore(thirdGameScore);
    
    expect(updated).toBe(true);
    expect(storageManager.getHighScore()).toBe(150);
  });

  test('high score persists across browser sessions', () => {
    // Simulate first session
    const session1Manager = new StorageManager();
    session1Manager.setHighScore(200);

    // Simulate closing and reopening browser (new StorageManager instance)
    const session2Manager = new StorageManager();
    expect(session2Manager.getHighScore()).toBe(200);

    // Play another game in new session
    session2Manager.setHighScore(250);
    expect(session2Manager.getHighScore()).toBe(250);
  });

  test('game over flow: compare and update high score', () => {
    // Initial high score
    storageManager.setHighScore(100);
    const initialHighScore = storageManager.getHighScore();

    // Simulate game over with higher score
    const currentScore = 150;
    let highScore = initialHighScore;

    // This is what happens in game.js on GAME_OVER state
    if (currentScore > highScore) {
      highScore = currentScore;
      storageManager.setHighScore(currentScore);
    }

    expect(highScore).toBe(150);
    expect(storageManager.getHighScore()).toBe(150);
  });

  test('game over flow: high score unchanged when current score is lower', () => {
    // Initial high score
    storageManager.setHighScore(100);
    const initialHighScore = storageManager.getHighScore();

    // Simulate game over with lower score
    const currentScore = 50;
    let highScore = initialHighScore;

    // This is what happens in game.js on GAME_OVER state
    if (currentScore > highScore) {
      highScore = currentScore;
      storageManager.setHighScore(currentScore);
    }

    expect(highScore).toBe(100);
    expect(storageManager.getHighScore()).toBe(100);
  });
});

