/**
 * Flappy Kiro - Audio Manager
 * Handles loading and playback of sound effects
 */

import { CONFIG } from './config.js';

export class AudioManager {
  constructor() {
    // Map to store loaded audio elements
    this.sounds = new Map();
    
    // Mute state
    this.isMuted = !CONFIG.audio.enabled;
    
    // Audio context for better control (optional, using HTML5 Audio for simplicity)
    this.audioContext = null;
    
    console.log('AudioManager initialized');
  }

  /**
   * Load all sound effects
   * @returns {Promise<void>}
   */
  async loadSounds() {
    try {
      // Load jump sound
      await this.loadSound('jump', CONFIG.assets.jumpSound, CONFIG.audio.jumpVolume);
      
      // Load game over sound
      await this.loadSound('gameOver', CONFIG.assets.gameOverSound, CONFIG.audio.gameOverVolume);
      
      console.log('All sounds loaded successfully');
    } catch (error) {
      console.warn('Failed to load some audio files:', error);
      // Continue without audio - graceful degradation
    }
  }

  /**
   * Load a single sound file
   * @param {string} name - Name identifier for the sound
   * @param {string} path - Path to the audio file
   * @param {number} volume - Volume level (0.0 to 1.0)
   * @returns {Promise<void>}
   */
  loadSound(name, path, volume) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      
      audio.addEventListener('canplaythrough', () => {
        this.sounds.set(name, audio);
        resolve();
      }, { once: true });
      
      audio.addEventListener('error', (e) => {
        console.warn(`Failed to load sound: ${path}`, e);
        reject(new Error(`Failed to load sound: ${path}`));
      });
      
      audio.src = path;
      audio.volume = volume;
      audio.preload = 'auto';
      audio.load();
    });
  }

  /**
   * Play the jump sound effect
   */
  playJump() {
    this.playSound('jump');
  }

  /**
   * Play the game over sound effect
   */
  playGameOver() {
    this.playSound('gameOver');
  }

  /**
   * Play a sound by name
   * @param {string} name - Name of the sound to play
   */
  playSound(name) {
    if (this.isMuted) {
      return;
    }

    const sound = this.sounds.get(name);
    if (!sound) {
      console.warn(`Sound not found: ${name}`);
      return;
    }

    try {
      // Reset to beginning if already playing
      sound.currentTime = 0;
      
      // Play the sound
      const playPromise = sound.play();
      
      // Handle play promise (required for some browsers)
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.warn(`Failed to play sound: ${name}`, error);
        });
      }
    } catch (error) {
      console.warn(`Error playing sound: ${name}`, error);
    }
  }

  /**
   * Mute all sounds
   */
  mute() {
    this.isMuted = true;
    console.log('Audio muted');
  }

  /**
   * Unmute all sounds
   */
  unmute() {
    this.isMuted = false;
    console.log('Audio unmuted');
  }

  /**
   * Toggle mute state
   * @returns {boolean} - New mute state
   */
  toggleMute() {
    this.isMuted = !this.isMuted;
    console.log(`Audio ${this.isMuted ? 'muted' : 'unmuted'}`);
    return this.isMuted;
  }

  /**
   * Get current mute state
   * @returns {boolean}
   */
  getMuteState() {
    return this.isMuted;
  }
}
