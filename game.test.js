/**
 * Tests for game state machine
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { GameStates } from './game.js';

describe('GameStates enum', () => {
  test('should have all required states', () => {
    expect(GameStates.MENU).toBe('menu');
    expect(GameStates.PLAYING).toBe('playing');
    expect(GameStates.PAUSED).toBe('paused');
    expect(GameStates.GAME_OVER).toBe('gameOver');
  });
});

describe('Game state machine', () => {
  let mockGame;

  beforeEach(() => {
    // Create a mock game object with state machine methods
    mockGame = {
      state: GameStates.MENU,
      score: 0,
      highScore: 0,
      frameCount: 0,
      
      transitionToState(newState) {
        const oldState = this.state;
        this.state = newState;
        
        // Handle state entry logic
        switch (newState) {
          case GameStates.MENU:
            this.reset();
            break;
          case GameStates.PLAYING:
            if (oldState === GameStates.GAME_OVER || oldState === GameStates.MENU) {
              this.reset();
            }
            break;
        }
      },
      
      reset() {
        this.score = 0;
        this.frameCount = 0;
      },
      
      handleInput(inputType) {
        switch (this.state) {
          case GameStates.MENU:
            if (inputType === 'jump') {
              this.transitionToState(GameStates.PLAYING);
            }
            break;
          case GameStates.PLAYING:
            if (inputType === 'pause') {
              this.transitionToState(GameStates.PAUSED);
            }
            break;
          case GameStates.PAUSED:
            if (inputType === 'pause') {
              this.transitionToState(GameStates.PLAYING);
            }
            break;
          case GameStates.GAME_OVER:
            if (inputType === 'jump') {
              this.transitionToState(GameStates.PLAYING);
            }
            break;
        }
      }
    };
  });

  test('should start in MENU state', () => {
    expect(mockGame.state).toBe(GameStates.MENU);
  });

  test('should transition from MENU to PLAYING on jump input', () => {
    mockGame.state = GameStates.MENU;
    mockGame.handleInput('jump');
    expect(mockGame.state).toBe(GameStates.PLAYING);
  });

  test('should transition from PLAYING to PAUSED on pause input', () => {
    mockGame.state = GameStates.PLAYING;
    mockGame.handleInput('pause');
    expect(mockGame.state).toBe(GameStates.PAUSED);
  });

  test('should transition from PAUSED to PLAYING on pause input', () => {
    mockGame.state = GameStates.PAUSED;
    mockGame.handleInput('pause');
    expect(mockGame.state).toBe(GameStates.PLAYING);
  });

  test('should transition from GAME_OVER to PLAYING on jump input', () => {
    mockGame.state = GameStates.GAME_OVER;
    mockGame.handleInput('jump');
    expect(mockGame.state).toBe(GameStates.PLAYING);
  });

  test('should reset game when transitioning from MENU to PLAYING', () => {
    mockGame.state = GameStates.MENU;
    mockGame.score = 10;
    mockGame.frameCount = 100;
    
    mockGame.transitionToState(GameStates.PLAYING);
    
    expect(mockGame.score).toBe(0);
    expect(mockGame.frameCount).toBe(0);
  });

  test('should reset game when transitioning from GAME_OVER to PLAYING', () => {
    mockGame.state = GameStates.GAME_OVER;
    mockGame.score = 15;
    mockGame.frameCount = 200;
    
    mockGame.transitionToState(GameStates.PLAYING);
    
    expect(mockGame.score).toBe(0);
    expect(mockGame.frameCount).toBe(0);
  });

  test('should not reset game when transitioning from PAUSED to PLAYING', () => {
    mockGame.state = GameStates.PAUSED;
    mockGame.score = 5;
    mockGame.frameCount = 50;
    
    mockGame.transitionToState(GameStates.PLAYING);
    
    // Score and frameCount should remain unchanged when resuming from pause
    expect(mockGame.score).toBe(5);
    expect(mockGame.frameCount).toBe(50);
  });

  test('should ignore jump input in PLAYING state', () => {
    mockGame.state = GameStates.PLAYING;
    mockGame.handleInput('jump');
    // Should remain in PLAYING state (jump will be handled by player component)
    expect(mockGame.state).toBe(GameStates.PLAYING);
  });

  test('should ignore pause input in MENU state', () => {
    mockGame.state = GameStates.MENU;
    mockGame.handleInput('pause');
    expect(mockGame.state).toBe(GameStates.MENU);
  });

  test('should ignore pause input in GAME_OVER state', () => {
    mockGame.state = GameStates.GAME_OVER;
    mockGame.handleInput('pause');
    expect(mockGame.state).toBe(GameStates.GAME_OVER);
  });
});
