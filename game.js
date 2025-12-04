/**
 * Flappy Kiro - Main Game Module
 * Entry point for the game, handles initialization and game loop
 */

import { CONFIG } from './config.js';
import { assetLoader } from './assetLoader.js';
import { Player } from './player.js';
import { PipeManager } from './pipes.js';
import { StorageManager } from './storage.js';
import { AudioManager } from './audio.js';
import { Background } from './background.js';

// Game state enum
export const GameStates = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameOver',
};

// Main game class
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    
    if (!this.ctx) {
      this.showError('Canvas 2D context not available. Please use a modern browser.');
      throw new Error('Canvas 2D context not available');
    }

    // Set canvas dimensions from config
    this.canvas.width = CONFIG.canvas.width;
    this.canvas.height = CONFIG.canvas.height;

    // Game state
    this.state = GameStates.MENU;
    this.score = 0;
    this.highScore = 0;
    this.frameCount = 0;
    this.lastFrameTime = 0;
    
    // State transition animation
    this.stateTransitionAlpha = 0;
    this.isTransitioning = false;

    // Game components
    this.player = null;
    this.pipeManager = null;
    this.background = null;
    this.storageManager = new StorageManager();
    this.audioManager = new AudioManager();

    // Loading screen elements
    this.loadingScreen = document.getElementById('loadingScreen');
    this.loadingProgress = document.getElementById('loadingProgress');

    // Set up input handlers
    this.setupInputHandlers();

    // Set up resize handler
    this.setupResizeHandler();

    console.log('Flappy Kiro initialized with config:', CONFIG);
  }

  /**
   * Set up resize handler for responsive canvas
   */
  setupResizeHandler() {
    const handleResize = () => {
      const container = document.getElementById('gameContainer');
      if (!container) return;

      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      // Calculate scale to fit window while maintaining aspect ratio
      const scaleX = windowWidth / CONFIG.canvas.width;
      const scaleY = windowHeight / CONFIG.canvas.height;
      const scale = Math.min(scaleX, scaleY, 1); // Don't scale up beyond 1x
      
      // Apply scaling
      this.canvas.style.width = `${CONFIG.canvas.width * scale}px`;
      this.canvas.style.height = `${CONFIG.canvas.height * scale}px`;
    };

    // Initial resize
    handleResize();

    // Listen for window resize
    window.addEventListener('resize', handleResize);
  }

  /**
   * Set up input event listeners
   */
  setupInputHandlers() {
    // Spacebar for jump/start
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        this.handleInput('jump');
      } else if (e.code === 'KeyP') {
        e.preventDefault();
        this.handleInput('pause');
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        this.audioManager.toggleMute();
      }
    });

    // Mouse click for jump/start
    this.canvas.addEventListener('click', () => {
      this.handleInput('jump');
    });
  }

  /**
   * Show error message to user
   */
  showError(message) {
    document.body.innerHTML = `<h1 style="color: white; text-align: center; margin-top: 50px;">Error: ${message}</h1>`;
  }

  /**
   * Update loading progress
   */
  updateLoadingProgress(percent) {
    if (this.loadingProgress) {
      this.loadingProgress.style.width = `${percent}%`;
    }
  }

  /**
   * Hide loading screen
   */
  hideLoadingScreen() {
    if (this.loadingScreen) {
      this.loadingScreen.classList.add('hidden');
    }
  }

  /**
   * Initialize game and load assets
   */
  async init() {
    try {
      console.log('Initializing game...');
      
      // Load all assets with progress tracking
      await assetLoader.loadAll((progress) => {
        this.updateLoadingProgress(progress);
      });
      
      // Check if any assets failed to load
      const failedAssets = assetLoader.getFailedAssets();
      if (failedAssets.length > 0) {
        console.warn('Some assets failed to load, using fallback rendering');
        console.warn('Failed assets:', failedAssets);
      }
      
      // Load audio files (gracefully handle failures)
      try {
        await this.audioManager.loadSounds();
      } catch (audioError) {
        console.warn('Audio loading failed, continuing without sound:', audioError);
      }
      
      this.hideLoadingScreen();
      
      // Load high score from storage
      this.highScore = this.storageManager.getHighScore();
      console.log(`High score loaded: ${this.highScore}`);
      
      // Initialize player
      this.player = new Player(CONFIG.player.startX, CONFIG.player.startY);
      
      // Initialize pipe manager
      this.pipeManager = new PipeManager();
      
      // Initialize background
      this.background = new Background(this.canvas.width, this.canvas.height);
      
      console.log('Game initialized successfully');
      
      // Start game loop
      this.start();
    } catch (error) {
      console.error('Failed to initialize game:', error);
      this.showError('Failed to load game assets');
    }
  }

  /**
   * Start the game loop
   */
  start() {
    this.lastFrameTime = performance.now();
    this.gameLoop(this.lastFrameTime);
  }

  /**
   * Main game loop
   */
  gameLoop(currentTime) {
    // Calculate delta time with cap for lag spikes
    const deltaTime = Math.min(
      currentTime - this.lastFrameTime,
      CONFIG.timing.maxDeltaTime
    );
    this.lastFrameTime = currentTime;

    // Update and render
    this.update(deltaTime);
    this.render();

    // Continue loop
    requestAnimationFrame((time) => this.gameLoop(time));
  }

  /**
   * Transition to a new game state
   */
  transitionToState(newState) {
    const oldState = this.state;
    this.state = newState;
    this.stateTransitionAlpha = 1; // Start fade effect
    this.isTransitioning = true;
    console.log(`State transition: ${oldState} -> ${newState}`);

    // Handle state entry logic
    switch (newState) {
      case GameStates.MENU:
        // Reset game when returning to menu
        this.reset();
        break;
      case GameStates.PLAYING:
        // If coming from GAME_OVER or MENU, reset the game
        if (oldState === GameStates.GAME_OVER || oldState === GameStates.MENU) {
          this.reset();
        }
        break;
      case GameStates.PAUSED:
        // Pause logic (if needed)
        break;
      case GameStates.GAME_OVER:
        // Play game over sound
        this.audioManager.playGameOver();
        
        // Compare current score with high score and update if exceeded
        if (this.score > this.highScore) {
          this.highScore = this.score;
          this.storageManager.setHighScore(this.score);
        }
        break;
    }
  }

  /**
   * Reset game state for a new game
   */
  reset() {
    this.score = 0;
    this.frameCount = 0;
    
    // Reset player position and velocity
    if (this.player) {
      this.player.reset();
    }
    
    // Clear all pipes
    if (this.pipeManager) {
      this.pipeManager.reset();
    }
    
    // Reset background
    if (this.background) {
      this.background.reset();
    }
    
    console.log('Game reset');
  }

  /**
   * Handle input based on current state
   */
  handleInput(inputType) {
    switch (this.state) {
      case GameStates.MENU:
        if (inputType === 'jump') {
          this.transitionToState(GameStates.PLAYING);
        }
        break;
      case GameStates.PLAYING:
        if (inputType === 'jump') {
          // Make player jump
          if (this.player) {
            this.player.jump();
            // Play jump sound
            this.audioManager.playJump();
          }
        } else if (inputType === 'pause') {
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

  /**
   * Update game state
   */
  update(deltaTime) {
    this.frameCount++;
    
    // Update state transition fade
    if (this.isTransitioning) {
      this.stateTransitionAlpha -= 0.05;
      if (this.stateTransitionAlpha <= 0) {
        this.stateTransitionAlpha = 0;
        this.isTransitioning = false;
      }
    }
    
    // Update based on current state
    switch (this.state) {
      case GameStates.MENU:
        // No updates needed in menu
        break;
      case GameStates.PLAYING:
        // Update player physics
        if (this.player) {
          const hitBottom = this.player.update(deltaTime, this.canvas.height);
          if (hitBottom) {
            this.transitionToState(GameStates.GAME_OVER);
          }
        }
        
        // Update pipes
        if (this.pipeManager) {
          this.pipeManager.update(deltaTime, this.canvas.width);
          
          // Check for scoring
          const points = this.pipeManager.checkScoring(this.player);
          this.score += points;
          
          // Check for collisions
          const collision = this.pipeManager.checkCollision(this.player, this.canvas.height);
          if (collision) {
            this.transitionToState(GameStates.GAME_OVER);
          }
        }
        
        // Update background
        if (this.background) {
          this.background.update(deltaTime);
        }
        break;
      case GameStates.PAUSED:
        // No updates while paused
        break;
      case GameStates.GAME_OVER:
        // No updates in game over state
        break;
    }
  }

  /**
   * Render game
   */
  render() {
    // Clear canvas
    this.ctx.fillStyle = CONFIG.canvas.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Render based on current state
    switch (this.state) {
      case GameStates.MENU:
        this.renderMenu();
        break;
      case GameStates.PLAYING:
        this.renderPlaying();
        break;
      case GameStates.PAUSED:
        this.renderPaused();
        break;
      case GameStates.GAME_OVER:
        this.renderGameOver();
        break;
    }
    
    // Render state transition fade effect
    if (this.isTransitioning && this.stateTransitionAlpha > 0) {
      this.ctx.fillStyle = `rgba(0, 0, 0, ${this.stateTransitionAlpha * 0.5})`;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  /**
   * Render menu state
   */
  renderMenu() {
    // Render background
    if (this.background) {
      this.background.render(this.ctx);
    }
    
    // Title
    this.ctx.fillStyle = '#333';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Flappy Kiro', this.canvas.width / 2, this.canvas.height / 2 - 60);
    
    // Instructions
    this.ctx.font = '20px Arial';
    this.ctx.fillText('Press SPACE or CLICK to start', this.canvas.width / 2, this.canvas.height / 2 + 20);
    
    // High score display
    this.ctx.font = '18px Arial';
    this.ctx.fillText(`High Score: ${this.highScore}`, this.canvas.width / 2, this.canvas.height / 2 + 60);
  }

  /**
   * Render playing state
   */
  renderPlaying() {
    // Render background
    if (this.background) {
      this.background.render(this.ctx);
    }
    
    // Render pipes
    if (this.pipeManager) {
      this.pipeManager.render(this.ctx, this.canvas.height);
    }
    
    // Render player
    if (this.player) {
      this.player.render(this.ctx);
    }
    
    // Score display
    this.ctx.fillStyle = '#333';
    this.ctx.font = 'bold 32px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`Score: ${this.score}`, 20, 40);
    
    // High score display
    this.ctx.font = '18px Arial';
    this.ctx.fillText(`High Score: ${this.highScore}`, 20, 70);
  }

  /**
   * Render paused state
   */
  renderPaused() {
    // Render the game state underneath
    // Render background
    if (this.background) {
      this.background.render(this.ctx);
    }
    
    // Render pipes
    if (this.pipeManager) {
      this.pipeManager.render(this.ctx, this.canvas.height);
    }
    
    // Render player
    if (this.player) {
      this.player.render(this.ctx);
    }
    
    // Score display
    this.ctx.fillStyle = '#333';
    this.ctx.font = 'bold 32px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`Score: ${this.score}`, 20, 40);
    
    // Pause overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Pause text
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);
    
    this.ctx.font = '20px Arial';
    this.ctx.fillText('Press P to resume', this.canvas.width / 2, this.canvas.height / 2 + 50);
  }

  /**
   * Render game over state
   */
  renderGameOver() {
    // Render background
    if (this.background) {
      this.background.render(this.ctx);
    }
    
    // Render pipes
    if (this.pipeManager) {
      this.pipeManager.render(this.ctx, this.canvas.height);
    }
    
    // Render player
    if (this.player) {
      this.player.render(this.ctx);
    }
    
    // Game over overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Game over text
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 60);
    
    // Final score
    this.ctx.font = 'bold 32px Arial';
    this.ctx.fillText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2);
    
    // High score
    this.ctx.font = '24px Arial';
    this.ctx.fillText(`High Score: ${this.highScore}`, this.canvas.width / 2, this.canvas.height / 2 + 40);
    
    // Restart instructions
    this.ctx.font = '20px Arial';
    this.ctx.fillText('Press SPACE or CLICK to restart', this.canvas.width / 2, this.canvas.height / 2 + 90);
  }
}

// Initialize game when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.init();
});
