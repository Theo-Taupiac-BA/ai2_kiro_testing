# Implementation Plan

- [x] 1. Set up project structure and configuration

  - Create HTML file with canvas element
  - Create config.js with all tunable game parameters
  - Set up ES6 module structure
  - _Requirements: 7.1_

- [x] 2. Implement asset loading system

  - Create asset loader utility for images and audio
  - Preload existing assets (ghosty.png, jump.wav, game_over.wav)
  - Add loading screen with progress indicator
  - Implement fallback rendering for failed asset loads
  - _Requirements: 7.5, 5.3_

- [x] 3. Create game state machine

  - Implement GameStates enum (MENU, PLAYING, PAUSED, GAME_OVER)
  - Create state transition logic
  - Add state-specific rendering methods
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 4. Implement Player component with physics

  - Create Player class with position and velocity properties
  - Implement gravity application each frame
  - Implement jump action with ascent velocity
  - Add terminal velocity clamping
  - Implement position updates with movement interpolation
  - Add boundary collision detection (top and bottom)
  - Render ghost sprite from assets/ghosty.png
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 10.1, 10.5_

- [ ]\* 4.1 Write property test for jump velocity

  - **Property 1: Jump applies ascent velocity**
  - **Validates: Requirements 1.1**

- [ ]\* 4.2 Write property test for gravity accumulation

  - **Property 2: Gravity accumulates each frame**
  - **Validates: Requirements 1.2**

- [ ]\* 4.3 Write property test for terminal velocity

  - **Property 3: Terminal velocity clamping**
  - **Validates: Requirements 1.3**

- [ ]\* 4.4 Write property test for position updates

  - **Property 4: Position updates from velocity**
  - **Validates: Requirements 1.4**

- [ ]\* 4.5 Write property test for top boundary

  - **Property 5: Top boundary prevents upward movement**
  - **Validates: Requirements 1.5**

- [ ]\* 4.6 Write property test for bottom boundary

  - **Property 6: Bottom boundary triggers game over**
  - **Validates: Requirements 1.6**

- [ ]\* 4.7 Write property test for gravity constant consistency

  - **Property 7: Gravity constant consistency**
  - **Validates: Requirements 10.1**

- [ ]\* 4.8 Write property test for momentum preservation

  - **Property 8: Velocity accumulation preserves momentum**
  - **Validates: Requirements 10.5**

- [x] 5. Implement PipeManager component

  - Create PipeManager class to manage pipe array
  - Implement pipe generation with randomized gap positions
  - Add horizontal scrolling at constant speed
  - Implement off-screen pipe removal and recycling
  - Add pipe rendering with proper dimensions
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [ ]\* 5.1 Write property test for pipe gap bounds

  - **Property 9: Pipe gap positions within bounds**
  - **Validates: Requirements 2.2**

- [ ]\* 5.2 Write property test for pipe scrolling speed

  - **Property 10: Pipes scroll at constant speed**
  - **Validates: Requirements 2.3**

- [ ]\* 5.3 Write property test for pipe recycling

  - **Property 11: Off-screen pipe recycling**
  - **Validates: Requirements 2.4**

- [ ]\* 5.4 Write property test for consistent pipe spacing

  - **Property 26: Consistent pipe spacing**
  - **Validates: Requirements 8.2**

- [x] 6. Implement collision detection system

  - Create AABB collision detection utility function
  - Implement player-to-pipe collision checking
  - Add collision detection to game loop
  - Trigger game over state on collision
  - _Requirements: 3.1, 3.2, 3.5_

- [ ]\* 6.1 Write property test for collision detection

  - **Property 13: Collision detection accuracy**
  - **Validates: Requirements 3.1**

- [ ]\* 6.2 Write property test for collision state transition

  - **Property 14: Collision triggers game over**
  - **Validates: Requirements 3.2**

- [x] 7. Implement scoring system

  - Add score tracking variable
  - Detect when player passes through pipe gap
  - Increment score by one per pipe passed
  - Prevent double-counting with scored flag on pipes
  - Display current score on canvas during gameplay
  - _Requirements: 2.5, 4.1_

- [ ]\* 7.1 Write property test for score increment

  - **Property 12: Score increments on pipe passage**
  - **Validates: Requirements 2.5**

- [x] 8. Implement high score persistence

  - Create StorageManager class for localStorage operations
  - Load high score on game initialization
  - Compare current score with high score on game over
  - Update and persist high score when exceeded
  - Display high score on canvas during gameplay and game over
  - Handle localStorage errors gracefully
  - _Requirements: 4.2, 4.3, 4.4, 4.5_

- [ ]\* 8.1 Write property test for high score comparison

  - **Property 15: High score comparison on game end**
  - **Validates: Requirements 4.3**

- [ ]\* 8.2 Write property test for high score updates

  - **Property 16: High score updates when exceeded**
  - **Validates: Requirements 4.4**

- [ ]\* 8.3 Write property test for high score persistence

  - **Property 17: High score persistence**
  - **Validates: Requirements 4.5**

- [x] 9. Implement audio system

  - Create AudioManager class
  - Load jump and game over sound effects
  - Play jump sound on jump action
  - Play game over sound on collision
  - Add mute/unmute functionality
  - Handle audio context initialization
  - _Requirements: 5.1, 5.2_

- [ ]\* 9.1 Write property test for jump sound

  - **Property 18: Jump sound on jump action**
  - **Validates: Requirements 5.1**

- [ ]\* 9.2 Write property test for game over sound

  - **Property 19: Game over sound on collision**
  - **Validates: Requirements 5.2**

- [x] 10. Implement background layer with airplanes

  - Create Background class
  - Render sky background color
  - Create or source airplane sprite with English flag
  - Implement airplane scrolling at different speeds (parallax)
  - Add airplane repositioning when off-screen
  - Initialize multiple airplanes at different positions
  - _Requirements: 5.5, 9.1, 9.3, 9.4, 9.5_

- [ ]\* 10.1 Write property test for airplane scrolling

  - **Property 23: Airplane scrolling**
  - **Validates: Requirements 9.3**

- [ ]\* 10.2 Write property test for airplane repositioning

  - **Property 24: Airplane repositioning**
  - **Validates: Requirements 9.4**

- [x] 11. Implement input handling

  - Add event listeners for spacebar and mouse click
  - Route input to appropriate handlers based on game state
  - Implement jump action in PLAYING state
  - Implement state transitions in MENU and GAME_OVER states
  - Add pause functionality with 'P' key
  - _Requirements: 1.1, 6.2, 6.4_

- [ ]\* 11.1 Write property test for menu state transition

  - **Property 20: Menu to playing state transition**
  - **Validates: Requirements 6.2**

- [ ]\* 11.2 Write property test for game over state transition

  - **Property 21: Game over to playing with reset**
  - **Validates: Requirements 6.4**

- [x] 12. Implement game reset functionality

  - Create reset method that clears all pipes
  - Reset score to zero
  - Reset player to starting position and velocity
  - Call reset on game over to playing transition
  - _Requirements: 6.5_

- [ ]\* 12.1 Write property test for game reset

  - **Property 22: Reset clears game state**
  - **Validates: Requirements 6.5**

- [x] 13. Implement main game loop

  - Set up requestAnimationFrame loop
  - Calculate deltaTime between frames
  - Cap maximum deltaTime for lag spikes
  - Call update methods for all active components
  - Call render methods for all visible components
  - Maintain proper update order (input → physics → collision → state → render)
  - _Requirements: 7.2, 7.3_

- [x] 14. Implement game difficulty balancing

  - Ensure pipe gap size allows player passage with clearance
  - Set appropriate physics constants for responsive controls
  - Tune scroll speed for adequate reaction time
  - Test and adjust all config values for balanced gameplay
  - _Requirements: 8.1, 8.3, 8.4_

- [ ]\* 14.1 Write property test for gap size

  - **Property 25: Gap size allows passage**
  - **Validates: Requirements 8.1**

- [x] 15. Add responsive canvas handling

  - Implement canvas resize handler
  - Maintain aspect ratio on window resize
  - Scale canvas appropriately for different screen sizes
  - _Requirements: 7.4_

- [x] 16. Implement UI rendering for all game states

  - Create menu screen with title and instructions
  - Add score display during gameplay
  - Add high score display during gameplay
  - Create game over screen with final score and restart prompt
  - Add pause screen overlay
  - _Requirements: 4.1, 4.2, 6.1, 6.3_

- [x] 17. Polish and optimization

  - Add visual polish (player rotation based on velocity)
  - Optimize rendering (only redraw when needed)
  - Add smooth transitions between states
  - Test performance across browsers
  - Fine-tune all config parameters for best game feel
  - _Requirements: 7.2_

- [x] 18. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
