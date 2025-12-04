/**
 * Background Layer Module
 * Handles sky background rendering and animated airplane elements with parallax scrolling
 */

import { CONFIG } from './config.js';
import { assetLoader } from './assetLoader.js';

/**
 * Airplane object for background animation
 */
class Airplane {
  constructor(x, y, speed, sprite) {
    this.x = x;
    this.y = y;
    this.speed = speed; // Horizontal scroll speed (pixels per frame)
    this.sprite = sprite;
    this.width = 60; // Airplane sprite width
    this.height = 30; // Airplane sprite height
  }

  /**
   * Update airplane position
   * @param {number} deltaTime - Time since last frame
   * @param {number} canvasWidth - Canvas width for repositioning
   */
  update(deltaTime, canvasWidth) {
    // Move airplane left at its assigned speed
    this.x -= this.speed;

    // Reposition when off-screen (moved completely off left edge)
    if (this.x + this.width < 0) {
      this.x = canvasWidth;
    }
  }

  /**
   * Render airplane
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  render(ctx) {
    if (this.sprite && assetLoader.isLoaded('airplane')) {
      // Draw airplane sprite
      ctx.drawImage(this.sprite, this.x, this.y, this.width, this.height);
    } else {
      // Fallback rendering if sprite failed to load
      assetLoader.renderFallback(ctx, this.x, this.y, this.width, this.height, '#CCCCCC');
    }
  }
}

/**
 * Background class manages sky rendering and airplane animations
 */
export class Background {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.skyColor = CONFIG.background.skyColor;
    this.airplanes = [];

    // Initialize airplanes
    this.initAirplanes();
  }

  /**
   * Initialize multiple airplanes at different positions and speeds
   */
  initAirplanes() {
    const airplaneSprite = assetLoader.get('airplane');
    const airplaneCount = CONFIG.background.airplaneCount;
    const speeds = CONFIG.background.airplaneSpeeds;

    // Create airplanes with different starting positions and speeds for parallax effect
    for (let i = 0; i < airplaneCount; i++) {
      const speed = speeds[i] || 0.5; // Use configured speed or default
      
      // Distribute airplanes across the canvas width
      const x = (this.canvasWidth / airplaneCount) * i + Math.random() * 100;
      
      // Distribute airplanes at different heights
      const y = 50 + (i * 80) + Math.random() * 50;
      
      const airplane = new Airplane(x, y, speed, airplaneSprite);
      this.airplanes.push(airplane);
    }

    console.log(`Initialized ${this.airplanes.length} airplanes with parallax scrolling`);
  }

  /**
   * Update background animations
   * @param {number} deltaTime - Time since last frame
   */
  update(deltaTime) {
    // Update all airplanes
    for (const airplane of this.airplanes) {
      airplane.update(deltaTime, this.canvasWidth);
    }
  }

  /**
   * Render background layer
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  render(ctx) {
    // Render sky background
    ctx.fillStyle = this.skyColor;
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    // Render all airplanes (back to front for proper layering)
    for (const airplane of this.airplanes) {
      airplane.render(ctx);
    }
  }

  /**
   * Reset background to initial state
   */
  reset() {
    // Clear existing airplanes
    this.airplanes = [];
    
    // Reinitialize airplanes
    this.initAirplanes();
  }
}
