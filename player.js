/**
 * Flappy Kiro - Player Component
 * Handles ghost character physics, rendering, and collision bounds
 */

import { CONFIG } from './config.js';
import { assetLoader } from './assetLoader.js';

export class Player {
  /**
   * Create a new player
   * @param {number} x - Initial horizontal position
   * @param {number} y - Initial vertical position
   */
  constructor(x, y) {
    // Position
    this.x = x;
    this.y = y;
    
    // Velocity (vertical only, horizontal is fixed)
    this.velocity = 0;
    
    // Dimensions
    this.width = CONFIG.player.width;
    this.height = CONFIG.player.height;
    
    // Physics constants
    this.gravity = CONFIG.player.gravity;
    this.jumpVelocity = CONFIG.player.jumpVelocity;
    this.terminalVelocity = CONFIG.player.terminalVelocity;
    
    // Store starting position for reset
    this.startX = x;
    this.startY = y;
    
    // Get sprite from asset loader
    this.sprite = assetLoader.get('ghost');
  }

  /**
   * Apply jump action - sets velocity to ascent velocity
   */
  jump() {
    this.velocity = this.jumpVelocity;
  }

  /**
   * Apply gravity to velocity
   */
  applyGravity() {
    this.velocity += this.gravity;
  }

  /**
   * Clamp velocity to terminal velocity
   */
  clampVelocity() {
    if (this.velocity > this.terminalVelocity) {
      this.velocity = this.terminalVelocity;
    }
  }

  /**
   * Update player position and physics
   * @param {number} deltaTime - Time elapsed since last frame (milliseconds)
   * @param {number} canvasHeight - Height of the game canvas
   * @returns {boolean} - True if player hit bottom boundary (game over)
   */
  update(deltaTime, canvasHeight) {
    // Apply gravity each frame
    this.applyGravity();
    
    // Clamp to terminal velocity
    this.clampVelocity();
    
    // Update position with movement interpolation
    // deltaTime is in milliseconds, normalize to 60 FPS (16.67ms per frame)
    const normalizedDelta = deltaTime / (1000 / 60);
    this.y += this.velocity * normalizedDelta;
    
    // Check top boundary - prevent upward movement
    if (this.y < 0) {
      this.y = 0;
      this.velocity = 0; // Stop upward movement
    }
    
    // Check bottom boundary - trigger game over
    if (this.y + this.height > canvasHeight) {
      this.y = canvasHeight - this.height;
      return true; // Signal game over
    }
    
    return false; // No game over
  }

  /**
   * Render the player sprite
   * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
   */
  render(ctx) {
    // Save context state
    ctx.save();
    
    // Calculate rotation based on velocity (tilt up when jumping, down when falling)
    const rotation = (this.velocity / this.terminalVelocity) * (Math.PI / 6); // Max 30 degrees
    
    // Translate to player center for rotation
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.rotate(rotation);
    
    if (this.sprite && this.sprite.complete) {
      // Draw the ghost sprite (centered)
      ctx.drawImage(
        this.sprite,
        -this.width / 2,
        -this.height / 2,
        this.width,
        this.height
      );
    } else {
      // Fallback rendering if sprite not loaded
      ctx.fillStyle = '#fff';
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      
      // Draw simple ghost shape
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(-this.width * 0.2, -this.height * 0.2, 3, 0, Math.PI * 2);
      ctx.arc(this.width * 0.2, -this.height * 0.2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Restore context state
    ctx.restore();
  }

  /**
   * Get collision bounding box
   * @returns {{x: number, y: number, width: number, height: number}}
   */
  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  /**
   * Reset player to starting position and velocity
   */
  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.velocity = 0;
  }
}
