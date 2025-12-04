/**
 * Flappy Kiro Game Configuration
 * All tunable game parameters in one place for easy balancing
 */

export const CONFIG = {
  // Canvas dimensions
  canvas: {
    width: 800,
    height: 600,
    backgroundColor: '#87CEEB', // Sky blue
  },

  // Player physics
  player: {
    startX: 150,
    startY: 300,
    width: 40,
    height: 40,
    gravity: 0.5, // Pixels per frame squared (downward acceleration)
    jumpVelocity: -8, // Pixels per frame (negative = up)
    terminalVelocity: 10, // Maximum fall speed in pixels per frame
    rotationSpeed: 3, // Degrees per frame (visual tilt based on velocity)
  },

  // Pipe obstacles
  pipes: {
    width: 60,
    gapHeight: 150, // Vertical gap size that player must pass through
    spacing: 250, // Horizontal distance between pipe pairs
    speed: 2, // Scroll speed in pixels per frame
    gapMinY: 100, // Minimum gap center Y position
    gapMaxY: 500, // Maximum gap center Y position
    color: '#2D5016', // Dark green
  },

  // Background
  background: {
    skyColor: '#87CEEB', // Light blue sky
    airplaneCount: 3,
    airplaneSpeeds: [0.3, 0.5, 0.8], // Parallax layers (pixels per frame)
    cloudCount: 5,
    cloudSpeed: 0.2, // Pixels per frame
  },

  // Scoring
  scoring: {
    pointsPerPipe: 1,
    difficultyIncreaseInterval: 10, // Increase difficulty every N points
    speedIncrement: 0.1, // Speed increase per difficulty level
    gapDecrement: 5, // Gap decrease per difficulty level (optional)
  },

  // Audio
  audio: {
    jumpVolume: 0.3,
    gameOverVolume: 0.5,
    enabled: true,
  },

  // Game feel and timing
  timing: {
    targetFPS: 60,
    maxDeltaTime: 50, // Cap for lag spikes (milliseconds)
  },

  // Asset paths
  assets: {
    ghostSprite: 'assets/ghosty.png',
    airplaneSprite: 'assets/airplane.png',
    jumpSound: 'assets/jump.wav',
    gameOverSound: 'assets/game_over.wav',
  },
};
