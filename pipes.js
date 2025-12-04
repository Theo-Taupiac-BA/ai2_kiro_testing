/**
 * Flappy Kiro - Pipe Manager Component
 * Handles pipe obstacle generation, movement, collision geometry, and recycling
 */

import { CONFIG } from './config.js';

export class PipeManager {
  /**
   * Create a new pipe manager
   */
  constructor() {
    // Array to store active pipe pairs
    this.pipes = [];
    
    // Configuration from config
    this.pipeWidth = CONFIG.pipes.width;
    this.gapHeight = CONFIG.pipes.gapHeight;
    this.spacing = CONFIG.pipes.spacing;
    this.speed = CONFIG.pipes.speed;
    this.gapMinY = CONFIG.pipes.gapMinY;
    this.gapMaxY = CONFIG.pipes.gapMaxY;
    this.color = CONFIG.pipes.color;
    
    // Track when to spawn next pipe
    this.nextPipeX = CONFIG.canvas.width;
  }

  /**
   * Generate a new pipe pair with randomized gap position
   * @param {number} [seed] - Optional seed for testing (uses random if not provided)
   */
  addPipe(seed) {
    // Randomize gap vertical position within bounds
    let gapY;
    if (seed !== undefined) {
      // Use seed for deterministic testing
      // Simple seeded random: use seed to generate value in range
      const normalized = (seed % 1000) / 1000; // Normalize to 0-1
      gapY = this.gapMinY + normalized * (this.gapMaxY - this.gapMinY);
    } else {
      // Random gap position
      gapY = this.gapMinY + Math.random() * (this.gapMaxY - this.gapMinY);
    }
    
    const pipe = {
      x: this.nextPipeX,
      gapY: gapY,
      gapHeight: this.gapHeight,
      width: this.pipeWidth,
      scored: false, // Track if player has passed this pipe for scoring
    };
    
    this.pipes.push(pipe);
    
    // Set position for next pipe
    this.nextPipeX += this.spacing;
  }

  /**
   * Update all pipes - scroll horizontally, check for recycling
   * @param {number} deltaTime - Time elapsed since last frame (milliseconds)
   * @param {number} canvasWidth - Width of the game canvas
   * @returns {number} - Number of points scored this frame
   */
  update(deltaTime, canvasWidth) {
    let pointsScored = 0;
    
    // Normalize deltaTime to 60 FPS
    const normalizedDelta = deltaTime / (1000 / 60);
    
    // Move all pipes horizontally at constant speed
    for (const pipe of this.pipes) {
      pipe.x -= this.speed * normalizedDelta;
    }
    
    // Remove off-screen pipes and recycle
    // A pipe is off-screen when its right edge is past the left edge of canvas
    const pipesToRemove = [];
    for (let i = 0; i < this.pipes.length; i++) {
      const pipe = this.pipes[i];
      if (pipe.x + pipe.width < 0) {
        pipesToRemove.push(i);
      }
    }
    
    // Remove pipes from back to front to maintain indices
    for (let i = pipesToRemove.length - 1; i >= 0; i--) {
      this.pipes.splice(pipesToRemove[i], 1);
      // Generate a new pipe on the right edge
      this.addPipe();
    }
    
    // Update nextPipeX if it's scrolled off screen
    this.nextPipeX -= this.speed * normalizedDelta;
    
    // If we need more pipes (nextPipeX is on screen or close), add one
    if (this.nextPipeX < canvasWidth + this.spacing) {
      this.addPipe();
    }
    
    return pointsScored;
  }

  /**
   * Check if player has passed through a pipe gap (for scoring)
   * @param {Object} player - Player object with getBounds() method
   * @returns {number} - Number of points scored (0 or 1)
   */
  checkScoring(player) {
    let pointsScored = 0;
    const playerBounds = player.getBounds();
    const playerCenterX = playerBounds.x + playerBounds.width / 2;
    
    for (const pipe of this.pipes) {
      // Check if player has passed the pipe and hasn't been scored yet
      if (!pipe.scored && playerCenterX > pipe.x + pipe.width) {
        pipe.scored = true;
        pointsScored += CONFIG.scoring.pointsPerPipe;
      }
    }
    
    return pointsScored;
  }

  /**
   * Render all active pipes
   * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
   * @param {number} canvasHeight - Height of the game canvas
   */
  render(ctx, canvasHeight) {
    ctx.fillStyle = this.color;
    
    for (const pipe of this.pipes) {
      // Calculate top and bottom pipe dimensions
      const topPipeHeight = pipe.gapY - pipe.gapHeight / 2;
      const bottomPipeY = pipe.gapY + pipe.gapHeight / 2;
      const bottomPipeHeight = canvasHeight - bottomPipeY;
      
      // Draw top pipe
      ctx.fillRect(pipe.x, 0, pipe.width, topPipeHeight);
      
      // Draw bottom pipe
      ctx.fillRect(pipe.x, bottomPipeY, pipe.width, bottomPipeHeight);
      
      // Optional: Add pipe caps for visual polish
      const capHeight = 30;
      const capWidth = pipe.width + 10;
      const capOffset = (capWidth - pipe.width) / 2;
      
      // Top pipe cap
      ctx.fillRect(pipe.x - capOffset, topPipeHeight - capHeight, capWidth, capHeight);
      
      // Bottom pipe cap
      ctx.fillRect(pipe.x - capOffset, bottomPipeY, capWidth, capHeight);
    }
  }

  /**
   * Check collision between player and any pipe
   * @param {Object} player - Player object with getBounds() method
   * @param {number} canvasHeight - Height of the game canvas
   * @returns {boolean} - True if collision detected
   */
  checkCollision(player, canvasHeight) {
    const playerBounds = player.getBounds();
    
    for (const pipe of this.pipes) {
      // Only check pipes that are near the player
      if (pipe.x + pipe.width < playerBounds.x || pipe.x > playerBounds.x + playerBounds.width) {
        continue; // Pipe is too far away
      }
      
      // Calculate top and bottom pipe bounds
      const topPipeHeight = pipe.gapY - pipe.gapHeight / 2;
      const bottomPipeY = pipe.gapY + pipe.gapHeight / 2;
      
      // Check collision with top pipe
      const topPipe = {
        x: pipe.x,
        y: 0,
        width: pipe.width,
        height: topPipeHeight,
      };
      
      // Check collision with bottom pipe
      const bottomPipe = {
        x: pipe.x,
        y: bottomPipeY,
        width: pipe.width,
        height: canvasHeight - bottomPipeY,
      };
      
      // AABB collision detection
      if (this.checkAABBCollision(playerBounds, topPipe) ||
          this.checkAABBCollision(playerBounds, bottomPipe)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Axis-Aligned Bounding Box collision detection
   * @param {Object} rect1 - First rectangle {x, y, width, height}
   * @param {Object} rect2 - Second rectangle {x, y, width, height}
   * @returns {boolean} - True if rectangles overlap
   */
  checkAABBCollision(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  /**
   * Get all active pipes
   * @returns {Array} - Array of pipe objects
   */
  getPipes() {
    return this.pipes;
  }

  /**
   * Reset pipe manager - clear all pipes
   */
  reset() {
    this.pipes = [];
    this.nextPipeX = CONFIG.canvas.width;
  }
}
