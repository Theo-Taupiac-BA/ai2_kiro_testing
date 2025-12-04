/**
 * Unit tests for AudioManager
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { AudioManager } from './audio.js';

describe('AudioManager', () => {
  let audioManager;

  beforeEach(() => {
    audioManager = new AudioManager();
  });

  test('initializes with correct default state', () => {
    expect(audioManager.sounds).toBeInstanceOf(Map);
    expect(audioManager.sounds.size).toBe(0);
  });

  test('mute() sets isMuted to true', () => {
    audioManager.isMuted = false;
    audioManager.mute();
    expect(audioManager.isMuted).toBe(true);
  });

  test('unmute() sets isMuted to false', () => {
    audioManager.isMuted = true;
    audioManager.unmute();
    expect(audioManager.isMuted).toBe(false);
  });

  test('toggleMute() switches mute state', () => {
    const initialState = audioManager.isMuted;
    const newState = audioManager.toggleMute();
    expect(newState).toBe(!initialState);
    expect(audioManager.isMuted).toBe(!initialState);
  });

  test('getMuteState() returns current mute state', () => {
    audioManager.isMuted = true;
    expect(audioManager.getMuteState()).toBe(true);
    
    audioManager.isMuted = false;
    expect(audioManager.getMuteState()).toBe(false);
  });

  test('playSound() does not play when muted', () => {
    // Create a mock sound
    const mockSound = {
      currentTime: 0,
      play: vi.fn().mockResolvedValue(undefined)
    };
    
    audioManager.sounds.set('test', mockSound);
    audioManager.isMuted = true;
    
    audioManager.playSound('test');
    
    expect(mockSound.play).not.toHaveBeenCalled();
  });

  test('playSound() plays when not muted', () => {
    // Create a mock sound
    const mockSound = {
      currentTime: 0,
      play: vi.fn().mockResolvedValue(undefined)
    };
    
    audioManager.sounds.set('test', mockSound);
    audioManager.isMuted = false;
    
    audioManager.playSound('test');
    
    expect(mockSound.play).toHaveBeenCalled();
  });

  test('playSound() resets currentTime before playing', () => {
    const mockSound = {
      currentTime: 5.5,
      play: vi.fn().mockResolvedValue(undefined)
    };
    
    audioManager.sounds.set('test', mockSound);
    audioManager.isMuted = false;
    
    audioManager.playSound('test');
    
    expect(mockSound.currentTime).toBe(0);
  });

  test('playJump() calls playSound with jump', () => {
    const playSoundSpy = vi.spyOn(audioManager, 'playSound');
    audioManager.playJump();
    expect(playSoundSpy).toHaveBeenCalledWith('jump');
  });

  test('playGameOver() calls playSound with gameOver', () => {
    const playSoundSpy = vi.spyOn(audioManager, 'playSound');
    audioManager.playGameOver();
    expect(playSoundSpy).toHaveBeenCalledWith('gameOver');
  });

  test('playSound() handles missing sound gracefully', () => {
    // Should not throw error
    expect(() => {
      audioManager.playSound('nonexistent');
    }).not.toThrow();
  });
});
