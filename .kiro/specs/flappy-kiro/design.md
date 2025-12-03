# Flappy Kiro Design Document

## Overview

Flappy Kiro is a browser-based endless scroller game implemented in vanilla JavaScript using the HTML5 Canvas API. The game follows a component-based architecture with clear separation between game state management, physics simulation, rendering, input handling, and audio systems. The design emphasizes smooth 60 FPS gameplay, responsive controls, and maintainable code structure.

The game loop follows the standard pattern: process input → update physics → detect collisions → update game state → render frame. All game logic runs client-side with persistent high score storage using the browser's localStorage API.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     index.html                          │
│  ┌───────────────────────────────────────────────────┐ │
│  │              Canvas Element                       │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    game.js (Main)                       │
│  ┌─────────────────────────────────────────────────┐   │
│  │           Game Loop (RAF)                       │   │
│  │  • Input Processing                             │   │
│  │  • Physics Update                               │   │
│  │  • Collision Detection                          │   │
│  │  • State Management                             │   │
│  │  • Rendering                                    │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
           │         │         │         │         │
           ▼         ▼         ▼         ▼         ▼
    ┌─────────┐ ┌────────┐ ┌──────┐ ┌──────┐ ┌────────┐
    │ Player  │ │ Pipes  │ │ BG   │ │Audio │ │Storage │
    │ Physics │ │ Manager│ │Layer │ │System│ │Manager │
    └─────────┘ └────────┘ └──────┘ └──────┘ └────────┘
```

### Module Structure

The game is organized into the following modules:

1. **game.js** - Main game loop, state machine, and orchestration
2. **player.js** - Ghost character physics and rendering
3. **pipes.js** - Pipe obstacle generation, movement, and collision geometry
4. **background.js** - Background rendering and airplane animations
5. **audio.js** - Sound effect management and playback
6. **storage.js** - LocalStorage wrapper for high score persistence
7. **config.js** - Centralized game configuration with all tunable parameters
8. **utils.js** - Utility functions (collision detection, random number generation)

### Configuration Management

All game parameters are centralized in `config.js` for easy tuning and balancing. The configuration is organized into logical sections:

**config.js Structure:**

```javascript
export const CONFIG = {
  // Canvas dimensions
  canvas: {
    width: 800,
    height: 600,
    backgroundColor: "#87CEEB",
  },

  // Player physics
  player: {
    startX: 150,
    startY: 300,
    width: 40,
    height: 40,
    gravity: 0.5, // Pixels per frame squared
    jumpVelocity: -8, // Pixels per frame (negative = up)
    terminalVelocity: 10, // Maximum fall speed
    rotationSpeed: 3, // Degrees per frame (visual tilt)
  },

  // Pipe obstacles
  pipes: {
    width: 60,
    gapHeight: 150, // Vertical gap size
    spacing: 250, // Horizontal distance between pipes
    speed: 2, // Scroll speed in pixels per frame
    gapMinY: 100, // Minimum gap center Y position
    gapMaxY: 500, // Maximum gap center Y position
    color: "#2D5016", // Dark green
  },

  // Background
  background: {
    airplaneCount: 3,
    airplaneSpeeds: [0.3, 0.5, 0.8], // Parallax layers
    cloudCount: 5,
    cloudSpeed: 0.2,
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

  // Game feel
  timing: {
    targetFPS: 60,
    maxDeltaTime: 50, // Cap for lag spikes (milliseconds)
  },
};
```

**Benefits of this approach:**

1. **Single source of truth** - All tunable values in one place
2. **Easy balancing** - Adjust physics and difficulty without hunting through code
3. **Quick iteration** - Change values and refresh browser to test
4. **Documentation** - Comments explain what each parameter does
5. **Testing** - Can override config values in tests
6. **Future enhancement** - Easy to add UI controls or load from JSON

**Usage in modules:**

```javascript
// In player.js
import { CONFIG } from "./config.js";

class Player {
  constructor() {
    this.x = CONFIG.player.startX;
    this.y = CONFIG.player.startY;
    this.velocity = 0;
    this.gravity = CONFIG.player.gravity;
  }

  jump() {
    this.velocity = CONFIG.player.jumpVelocity;
  }
}
```

**Advanced: Runtime Configuration Override**

For even more flexibility, add a debug panel or URL parameter support:

```javascript
// Allow URL parameters to override config
// Example: ?gravity=0.3&jumpVelocity=-10
function applyURLOverrides() {
  const params = new URLSearchParams(window.location.search);

  if (params.has("gravity")) {
    CONFIG.player.gravity = parseFloat(params.get("gravity"));
  }
  if (params.has("jumpVelocity")) {
    CONFIG.player.jumpVelocity = parseFloat(params.get("jumpVelocity"));
  }
  // ... more overrides
}
```

This makes it trivial to share specific configurations for testing or to find the perfect game feel.

## Components and Interfaces

### Game State Machine

The game uses a finite state machine with four states:

```javascript
const GameStates = {
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "gameOver",
};
```

**State Transitions:**

- MENU → PLAYING (on spacebar/click)
- PLAYING → PAUSED (on 'P' key)
- PLAYING → GAME_OVER (on collision)
- PAUSED → PLAYING (on 'P' key)
- GAME_OVER → PLAYING (on spacebar/click, triggers reset)

### Player Component

**Responsibilities:**

- Manage ghost character position and velocity
- Apply physics (gravity, jump, terminal velocity)
- Render ghost sprite using the provided asset (assets/ghosty.png)
- Provide collision bounds

**Interface:**

```javascript
class Player {
  constructor(x, y, sprite)

  // Physics
  jump()                    // Apply ascent velocity
  update(deltaTime)         // Update position with physics

  // Rendering
  render(ctx)              // Draw sprite at current position

  // Collision
  getBounds()              // Return {x, y, width, height}

  // State
  reset()                  // Return to starting position/velocity

  // Properties
  x, y                     // Position
  velocity                 // Current vertical velocity
  width, height            // Sprite dimensions
  sprite                   // Image loaded from assets/ghosty.png
}
```

**Physics Constants:**

- `GRAVITY`: 0.5 pixels/frame² (downward acceleration)
- `JUMP_VELOCITY`: -8 pixels/frame (upward velocity on jump)
- `TERMINAL_VELOCITY`: 10 pixels/frame (maximum fall speed)

### Pipes Component

**Responsibilities:**

- Generate pipe obstacles at intervals
- Scroll pipes horizontally
- Detect when player passes through gap
- Provide collision geometry
- Remove off-screen pipes

**Interface:**

```javascript
class PipeManager {
  constructor()

  // Generation
  addPipe()                // Create new pipe pair

  // Update
  update(deltaTime)        // Move pipes, check scoring, cleanup

  // Rendering
  render(ctx)              // Draw all active pipes

  // Collision
  checkCollision(player)   // Return true if collision detected

  // State
  reset()                  // Clear all pipes
  getPipes()               // Return array of pipe objects

  // Properties
  pipes                    // Array of {x, gapY, gapHeight, scored}
}
```

**Pipe Constants:**

- `PIPE_WIDTH`: 60 pixels
- `PIPE_GAP`: 150 pixels (vertical gap height)
- `PIPE_SPACING`: 250 pixels (horizontal distance between pipes)
- `PIPE_SPEED`: 2 pixels/frame (scroll speed)
- `GAP_MIN_Y`: 100 pixels (minimum gap center position)
- `GAP_MAX_Y`: canvas.height - 100 pixels (maximum gap center position)

### Background Component

**Responsibilities:**

- Render sky background
- Animate airplane sprites with English flags
- Create parallax scrolling effect

**Interface:**

```javascript
class Background {
  constructor(canvasWidth, canvasHeight)

  // Update
  update(deltaTime)        // Move airplanes

  // Rendering
  render(ctx)              // Draw background and airplanes

  // State
  reset()                  // Reset airplane positions

  // Properties
  airplanes                // Array of {x, y, speed, sprite}
}
```

**Background Constants:**

- `SKY_COLOR`: '#87CEEB' (light blue)
- `AIRPLANE_COUNT`: 3
- `AIRPLANE_SPEEDS`: [0.3, 0.5, 0.8] pixels/frame (parallax layers)

### Audio System

**Responsibilities:**

- Load and cache audio files
- Play sound effects on events
- Handle audio context initialization

**Interface:**

```javascript
class AudioManager {
  constructor()

  // Loading
  async loadSounds()       // Preload all audio files

  // Playback
  playJump()              // Play jump sound
  playGameOver()          // Play game over sound

  // Control
  mute()                  // Disable all sounds
  unmute()                // Enable all sounds

  // Properties
  sounds                  // Map of loaded audio elements
  isMuted                 // Boolean mute state
}
```

### Storage Manager

**Responsibilities:**

- Persist high score to localStorage
- Retrieve high score on game load
- Handle storage errors gracefully

**Interface:**

```javascript
class StorageManager {
  // High Score
  getHighScore()          // Return number (default 0)
  setHighScore(score)     // Save if score > current high score

  // Utility
  clear()                 // Reset all stored data
}
```

### Collision Detection Utility

**Responsibilities:**

- Perform bounding box collision detection
- Check player against pipes and boundaries

**Interface:**

```javascript
// Axis-Aligned Bounding Box collision
function checkAABBCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

// Check if player collides with pipe pair
function checkPipeCollision(player, pipe) {
  const playerBounds = player.getBounds();

  // Top pipe bounds
  const topPipe = {
    x: pipe.x,
    y: 0,
    width: PIPE_WIDTH,
    height: pipe.gapY - PIPE_GAP / 2,
  };

  // Bottom pipe bounds
  const bottomPipe = {
    x: pipe.x,
    y: pipe.gapY + PIPE_GAP / 2,
    width: PIPE_WIDTH,
    height: canvas.height - (pipe.gapY + PIPE_GAP / 2),
  };

  return (
    checkAABBCollision(playerBounds, topPipe) ||
    checkAABBCollision(playerBounds, bottomPipe)
  );
}
```

## Data Models

### Player State

```javascript
{
  x: number,              // Horizontal position (fixed during gameplay)
  y: number,              // Vertical position
  velocity: number,       // Vertical velocity (negative = up, positive = down)
  width: number,          // Sprite width
  height: number,         // Sprite height
  sprite: Image           // Ghost sprite image
}
```

### Pipe Object

```javascript
{
  x: number,              // Horizontal position
  gapY: number,           // Vertical center of gap
  gapHeight: number,      // Height of passable gap
  scored: boolean,        // Whether player has passed this pipe
  width: number           // Pipe width
}
```

### Airplane Object

```javascript
{
  x: number,              // Horizontal position
  y: number,              // Vertical position
  speed: number,          // Horizontal scroll speed
  sprite: Image           // Airplane with flag sprite
}
```

### Game State

```javascript
{
  state: string,          // Current GameState (menu/playing/paused/gameOver)
  score: number,          // Current score
  highScore: number,      // All-time high score
  frameCount: number,     // Total frames elapsed
  lastFrameTime: number   // Timestamp of last frame (for deltaTime)
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

Based on the prework analysis, the following properties have been identified after eliminating redundancies:

**Property 1: Jump applies ascent velocity**
_For any_ game state where jumping is allowed, when a jump action is performed, the Ghost Character's velocity should be set to the ascent velocity value.
**Validates: Requirements 1.1**

**Property 2: Gravity accumulates each frame**
_For any_ frame where no jump action occurs, the Ghost Character's velocity should increase by the gravity constant.
**Validates: Requirements 1.2**

**Property 3: Terminal velocity clamping**
_For any_ velocity value that exceeds terminal velocity, the Ghost Character's velocity should be clamped to the terminal velocity limit.
**Validates: Requirements 1.3**

**Property 4: Position updates from velocity**
_For any_ velocity value and deltaTime, the Ghost Character's position change should equal velocity multiplied by deltaTime.
**Validates: Requirements 1.4**

**Property 5: Top boundary prevents upward movement**
_For any_ upward velocity when the Ghost Character is at the top canvas boundary, the position should not move above the boundary.
**Validates: Requirements 1.5**

**Property 6: Bottom boundary triggers game over**
_For any_ game state, when the Ghost Character reaches the bottom canvas boundary, the game state should transition to game over.
**Validates: Requirements 1.6**

**Property 7: Gravity constant consistency**
_For any_ frame during gameplay, the gravity constant value should remain unchanged from initialization.
**Validates: Requirements 10.1**

**Property 8: Velocity accumulation preserves momentum**
_For any_ sequence of velocity changes, the final velocity should equal the sum of all changes applied to the initial velocity.
**Validates: Requirements 10.5**

**Property 9: Pipe gap positions within bounds**
_For any_ generated pipe obstacle, the gap vertical position should be within the defined minimum and maximum bounds.
**Validates: Requirements 2.2**

**Property 10: Pipes scroll at constant speed**
_For any_ pipe obstacle during gameplay, the horizontal position should decrease by the pipe speed constant each frame.
**Validates: Requirements 2.3**

**Property 11: Off-screen pipe recycling**
_For any_ pipe obstacle that moves completely off the left edge, it should be removed from the active pipes array and a new pipe should be generated on the right edge.
**Validates: Requirements 2.4**

**Property 12: Score increments on pipe passage**
_For any_ pipe obstacle, when the Ghost Character's x position passes the pipe's x position and the character is within the gap, the score should increment by exactly one.
**Validates: Requirements 2.5**

**Property 13: Collision detection accuracy**
_For any_ position where the Ghost Character's bounding box intersects with a pipe obstacle's bounding box, a collision should be detected.
**Validates: Requirements 3.1**

**Property 14: Collision triggers game over**
_For any_ detected collision, the game state should transition to game over.
**Validates: Requirements 3.2**

**Property 15: High score comparison on game end**
_For any_ final score when the game ends, the system should compare it with the stored high score.
**Validates: Requirements 4.3**

**Property 16: High score updates when exceeded**
_For any_ final score that exceeds the current high score, the high score should be updated to the new value.
**Validates: Requirements 4.4**

**Property 17: High score persistence**
_For any_ high score update, the new value should be persisted to browser localStorage.
**Validates: Requirements 4.5**

**Property 18: Jump sound on jump action**
_For any_ jump action performed by the player, the jump sound effect should be played.
**Validates: Requirements 5.1**

**Property 19: Game over sound on collision**
_For any_ collision detection, the game over sound effect should be played.
**Validates: Requirements 5.2**

**Property 20: Menu to playing state transition**
_For any_ jump action performed while in menu state, the game state should transition to playing.
**Validates: Requirements 6.2**

**Property 21: Game over to playing with reset**
_For any_ jump action performed while in game over state, the game should reset and transition to playing state.
**Validates: Requirements 6.4**

**Property 22: Reset clears game state**
_For any_ game reset, all pipes should be cleared, score should be set to zero, and the Ghost Character should be positioned at the starting location.
**Validates: Requirements 6.5**

**Property 23: Airplane scrolling**
_For any_ airplane element during gameplay, the horizontal position should decrease by its assigned speed value each frame.
**Validates: Requirements 9.3**

**Property 24: Airplane repositioning**
_For any_ airplane element that moves completely off the left canvas edge, it should be repositioned to the right edge.
**Validates: Requirements 9.4**

**Property 25: Gap size allows passage**
_For any_ generated pipe obstacle, the gap height should be greater than the Ghost Character height plus a minimum clearance margin.
**Validates: Requirements 8.1**

**Property 26: Consistent pipe spacing**
_For any_ two consecutive pipe obstacles, the horizontal distance between them should equal the pipe spacing constant.
**Validates: Requirements 8.2**

**Property 27: Difficulty scaling (if implemented)**
_For any_ score milestone reached, if difficulty scaling is enabled, the scroll speed should increase or gap size should decrease by defined increments.
**Validates: Requirements 8.5**

## Error Handling

### Asset Loading Errors

**Strategy:** Graceful degradation with user feedback

- If sprite images fail to load, render colored rectangles as fallbacks
- If audio files fail to load, continue gameplay without sound
- Display error messages in the console for debugging
- Show loading screen until all critical assets are loaded or timeout occurs

**Implementation:**

```javascript
async function loadAssets() {
  try {
    await Promise.all([
      loadImage("assets/ghosty.png"), // Existing asset - ghost character sprite
      loadImage("assets/airplane.png"), // To be created - airplane with English flag
      loadAudio("assets/jump.wav"), // Existing asset - jump sound effect
      loadAudio("assets/game_over.wav"), // Existing asset - game over sound effect
    ]);
  } catch (error) {
    console.error("Asset loading failed:", error);
    // Use fallback rendering
    useFallbackGraphics = true;
  }
}
```

**Existing Assets:**

- `assets/ghosty.png` - Ghost character sprite (provided)
- `assets/jump.wav` - Jump sound effect (provided)
- `assets/game_over.wav` - Game over sound effect (provided)
- `assets/airplane.png` - Airplane sprite with English flag for background animation

### LocalStorage Errors

**Strategy:** Continue gameplay without persistence

- Wrap all localStorage calls in try-catch blocks
- If localStorage is unavailable (private browsing, quota exceeded), track high score in memory only
- Display warning message to user that scores won't persist

**Implementation:**

```javascript
function saveHighScore(score) {
  try {
    localStorage.setItem("flappyKiroHighScore", score.toString());
  } catch (error) {
    console.warn("Could not save high score:", error);
    // Continue with in-memory high score only
  }
}
```

### Canvas Context Errors

**Strategy:** Fail fast with clear error message

- If canvas context cannot be obtained, display error message and halt initialization
- This is a critical error that prevents the game from running

**Implementation:**

```javascript
function initCanvas() {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    document.body.innerHTML =
      "<h1>Error: Canvas not supported in this browser</h1>";
    throw new Error("Canvas 2D context not available");
  }

  return { canvas, ctx };
}
```

### Frame Rate Issues

**Strategy:** Adaptive deltaTime with maximum threshold

- Calculate deltaTime between frames to handle variable frame rates
- Cap maximum deltaTime to prevent physics breaking during lag spikes
- If frame rate drops below 20 FPS, physics remains stable but gameplay may feel slow

**Implementation:**

```javascript
const MAX_DELTA_TIME = 50; // milliseconds (20 FPS minimum)

function gameLoop(currentTime) {
  const deltaTime = Math.min(currentTime - lastFrameTime, MAX_DELTA_TIME);
  lastFrameTime = currentTime;

  update(deltaTime);
  render();

  requestAnimationFrame(gameLoop);
}
```

## Testing Strategy

### Unit Testing

The game will use **Vitest** as the testing framework for unit tests. Unit tests will focus on:

**Core Logic Tests:**

- Physics calculations (gravity application, velocity clamping, position updates)
- Collision detection functions with known coordinates
- Score increment logic
- State machine transitions
- High score comparison and update logic

**Utility Function Tests:**

- AABB collision detection with various rectangle configurations
- Random number generation within bounds
- LocalStorage wrapper functions with mocked storage

**Example Unit Tests:**

```javascript
describe("Physics", () => {
  test("gravity increases velocity", () => {
    const player = new Player(100, 100);
    const initialVelocity = player.velocity;
    player.applyGravity();
    expect(player.velocity).toBe(initialVelocity + GRAVITY);
  });

  test("terminal velocity is enforced", () => {
    const player = new Player(100, 100);
    player.velocity = TERMINAL_VELOCITY + 5;
    player.clampVelocity();
    expect(player.velocity).toBe(TERMINAL_VELOCITY);
  });
});
```

### Property-Based Testing

The game will use **fast-check** as the property-based testing library for JavaScript. Property-based tests will verify universal properties across many randomly generated inputs.

**Configuration:**

- Each property test will run a minimum of 100 iterations
- Tests will use custom generators for game-specific data types
- Each test will be tagged with a comment referencing the design document property

**Property Test Implementation:**

Each property-based test MUST:

1. Be tagged with the format: `// Feature: flappy-kiro, Property {number}: {property_text}`
2. Run at least 100 iterations
3. Use appropriate generators for game state, positions, velocities, etc.
4. Test a single correctness property from the design document

**Example Property Tests:**

```javascript
import fc from "fast-check";

// Feature: flappy-kiro, Property 3: Terminal velocity clamping
test("velocity is clamped to terminal velocity", () => {
  fc.assert(
    fc.property(
      fc.float({ min: TERMINAL_VELOCITY, max: TERMINAL_VELOCITY * 10 }),
      (velocity) => {
        const player = new Player(100, 100);
        player.velocity = velocity;
        player.clampVelocity();
        expect(player.velocity).toBeLessThanOrEqual(TERMINAL_VELOCITY);
      }
    ),
    { numRuns: 100 }
  );
});

// Feature: flappy-kiro, Property 9: Pipe gap positions within bounds
test("pipe gaps are always within bounds", () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: 100 }), (seed) => {
      const pipeManager = new PipeManager();
      pipeManager.addPipe(seed);
      const pipe = pipeManager.pipes[0];
      expect(pipe.gapY).toBeGreaterThanOrEqual(GAP_MIN_Y);
      expect(pipe.gapY).toBeLessThanOrEqual(GAP_MAX_Y);
    }),
    { numRuns: 100 }
  );
});
```

**Custom Generators:**

```javascript
// Generator for valid player positions
const playerPositionGen = fc.record({
  x: fc.float({ min: 0, max: 800 }),
  y: fc.float({ min: 0, max: 600 }),
  velocity: fc.float({ min: -20, max: 20 }),
});

// Generator for pipe configurations
const pipeGen = fc.record({
  x: fc.float({ min: 0, max: 1000 }),
  gapY: fc.float({ min: GAP_MIN_Y, max: GAP_MAX_Y }),
  scored: fc.boolean(),
});
```

### Integration Testing

Integration tests will verify that components work together correctly:

- Game loop orchestration (input → physics → collision → render)
- State transitions with side effects (reset clears pipes and score)
- Audio system integration with game events
- Storage system integration with score updates

### Manual Testing Checklist

Since some requirements involve subjective qualities or visual verification:

- [ ] Game feels responsive and controls are intuitive
- [ ] Difficulty progression feels balanced
- [ ] Visual elements render correctly (sprites, colors, animations)
- [ ] Audio plays at appropriate times and volumes
- [ ] Game runs smoothly at 60 FPS on target browsers
- [ ] Responsive canvas scaling works on different screen sizes

## Implementation Notes

### Performance Considerations

1. **Object Pooling:** Reuse pipe objects instead of creating/destroying them each time
2. **Render Optimization:** Only redraw changed regions if performance issues arise
3. **Asset Preloading:** Load all assets before starting game loop
4. **RequestAnimationFrame:** Use RAF for smooth 60 FPS rendering

### Browser Compatibility

Target modern browsers with Canvas and localStorage support:

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Code Organization

- Use ES6 modules for clean separation of concerns
- Keep constants in a separate file for easy tuning
- Use classes for stateful components (Player, PipeManager, Background)
- Use pure functions for utilities (collision detection, math helpers)

### Development Workflow

1. Implement core game loop and state machine
2. Add player physics and controls
3. Implement pipe generation and scrolling
4. Add collision detection
5. Implement scoring and persistence
6. Add audio and visual polish
7. Add background animations
8. Write unit tests for core logic
9. Write property-based tests for correctness properties
10. Manual testing and tuning
