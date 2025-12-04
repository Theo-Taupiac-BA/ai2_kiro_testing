/**
 * Asset Loader Utility
 * Handles loading of images and audio files with progress tracking
 * Implements fallback rendering for failed asset loads
 */

import { CONFIG } from './config.js';

/**
 * Asset types
 */
export const AssetType = {
  IMAGE: 'image',
  AUDIO: 'audio',
};

/**
 * Asset loader class
 */
export class AssetLoader {
  constructor() {
    this.assets = new Map();
    this.loadedCount = 0;
    this.totalCount = 0;
    this.useFallbackGraphics = false;
    this.failedAssets = [];
  }

  /**
   * Load an image asset
   * @param {string} key - Unique identifier for the asset
   * @param {string} path - Path to the image file
   * @returns {Promise<HTMLImageElement>}
   */
  loadImage(key, path) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        this.assets.set(key, { type: AssetType.IMAGE, data: img, loaded: true });
        this.loadedCount++;
        console.log(`✓ Loaded image: ${key} (${path})`);
        resolve(img);
      };
      
      img.onerror = () => {
        console.error(`✗ Failed to load image: ${key} (${path})`);
        this.failedAssets.push({ key, path, type: AssetType.IMAGE });
        this.useFallbackGraphics = true;
        this.loadedCount++;
        
        // Store null to indicate failed load
        this.assets.set(key, { type: AssetType.IMAGE, data: null, loaded: false });
        
        // Resolve anyway to continue loading other assets
        resolve(null);
      };
      
      img.src = path;
    });
  }

  /**
   * Load an audio asset
   * @param {string} key - Unique identifier for the asset
   * @param {string} path - Path to the audio file
   * @returns {Promise<HTMLAudioElement>}
   */
  loadAudio(key, path) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      
      audio.addEventListener('canplaythrough', () => {
        this.assets.set(key, { type: AssetType.AUDIO, data: audio, loaded: true });
        this.loadedCount++;
        console.log(`✓ Loaded audio: ${key} (${path})`);
        resolve(audio);
      }, { once: true });
      
      audio.addEventListener('error', () => {
        console.error(`✗ Failed to load audio: ${key} (${path})`);
        this.failedAssets.push({ key, path, type: AssetType.AUDIO });
        this.loadedCount++;
        
        // Store null to indicate failed load
        this.assets.set(key, { type: AssetType.AUDIO, data: null, loaded: false });
        
        // Resolve anyway to continue loading other assets
        resolve(null);
      }, { once: true });
      
      audio.src = path;
      audio.load();
    });
  }

  /**
   * Load all game assets
   * @param {Function} onProgress - Callback for progress updates (0-100)
   * @returns {Promise<void>}
   */
  async loadAll(onProgress) {
    console.log('Starting asset loading...');
    
    // Define all assets to load
    const assetsToLoad = [
      { key: 'ghost', path: CONFIG.assets.ghostSprite, type: AssetType.IMAGE },
      { key: 'airplane', path: CONFIG.assets.airplaneSprite, type: AssetType.IMAGE },
      { key: 'jumpSound', path: CONFIG.assets.jumpSound, type: AssetType.AUDIO },
      { key: 'gameOverSound', path: CONFIG.assets.gameOverSound, type: AssetType.AUDIO },
    ];
    
    this.totalCount = assetsToLoad.length;
    this.loadedCount = 0;
    
    // Load all assets
    const loadPromises = assetsToLoad.map(asset => {
      const promise = asset.type === AssetType.IMAGE
        ? this.loadImage(asset.key, asset.path)
        : this.loadAudio(asset.key, asset.path);
      
      // Update progress after each asset loads
      return promise.then(() => {
        if (onProgress) {
          const progress = (this.loadedCount / this.totalCount) * 100;
          onProgress(progress);
        }
      });
    });
    
    // Wait for all assets to load (or fail)
    await Promise.all(loadPromises);
    
    console.log(`Asset loading complete: ${this.loadedCount}/${this.totalCount} loaded`);
    
    if (this.failedAssets.length > 0) {
      console.warn('Some assets failed to load:', this.failedAssets);
      console.warn('Using fallback rendering for missing graphics');
    }
  }

  /**
   * Get a loaded asset
   * @param {string} key - Asset identifier
   * @returns {HTMLImageElement|HTMLAudioElement|null}
   */
  get(key) {
    const asset = this.assets.get(key);
    return asset ? asset.data : null;
  }

  /**
   * Check if an asset loaded successfully
   * @param {string} key - Asset identifier
   * @returns {boolean}
   */
  isLoaded(key) {
    const asset = this.assets.get(key);
    return asset ? asset.loaded : false;
  }

  /**
   * Check if fallback graphics should be used
   * @returns {boolean}
   */
  shouldUseFallbackGraphics() {
    return this.useFallbackGraphics;
  }

  /**
   * Get list of failed assets
   * @returns {Array}
   */
  getFailedAssets() {
    return this.failedAssets;
  }

  /**
   * Render fallback rectangle for missing sprite
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {string} color - Fill color
   */
  renderFallback(ctx, x, y, width, height, color = '#FF00FF') {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
    
    // Draw X to indicate missing asset
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + width, y + height);
    ctx.moveTo(x + width, y);
    ctx.lineTo(x, y + height);
    ctx.stroke();
  }
}

// Create singleton instance
export const assetLoader = new AssetLoader();

