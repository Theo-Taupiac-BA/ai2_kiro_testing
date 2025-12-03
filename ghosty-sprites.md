# Ghosty Character Sprite Specifications

## Overview

This document defines the sprite specifications for the Ghosty character in Flappy Kiro. The character uses a sprite sheet approach with multiple animation states to provide visual feedback during gameplay.

## Sprite Dimensions

- **Base Sprite Size**: 32x32 pixels
- **Hitbox Type**: Circular
- **Hitbox Radius**: 12 pixels (centered on sprite)
- **Hitbox Center Offset**: (16px, 16px) from top-left corner

## Asset File

- **Primary Asset**: `assets/ghosty.png` (existing asset)
- **Format**: PNG with transparency
- **Color Depth**: 32-bit RGBA

## Animation States

### 1. Idle State

**Description**: Default floating animation when the game is in menu or paused state.

**Specifications**:

- **Frame Count**: 2 frames
- **Frame Dimensions**: 32x32px each
- **Animation Speed**: 8 frames per second (125ms per frame)
- **Loop**: Yes (continuous)
- **Sprite Sheet Layout**: Frames 0-1 (horizontal strip)

**Frame Details**:

- Frame 0: Ghosty with neutral expression, slight upward position
- Frame 1: Ghosty with neutral expression, slight downward position (creates floating effect)

**Usage**:

- Menu screen
- Paused state
- Initial game state before first jump

### 2. Flap State

**Description**: Active flying animation during gameplay when player is controlling the character.

**Specifications**:

- **Frame Count**: 3 frames
- **Frame Dimensions**: 32x32px each
- **Animation Speed**: 12 frames per second (83ms per frame)
- **Loop**: Yes (continuous during gameplay)
- **Sprite Sheet Layout**: Frames 2-4 (horizontal strip)

**Frame Details**:

- Frame 2: Ghosty with determined expression, wings/tail up
- Frame 3: Ghosty with determined expression, wings/tail middle
- Frame 4: Ghosty with determined expression, wings/tail down

**Usage**:

- Active gameplay (PLAYING state)
- Triggered continuously while game is running

**Visual Feedback**:

- Sprite rotation based on velocity:
  - Upward velocity (after jump): Rotate -15° to -25°
  - Neutral velocity: 0° rotation
  - Downward velocity (falling): Rotate +15° to +45°

### 3. Death State

**Description**: Impact animation when collision occurs.

**Specifications**:

- **Frame Count**: 4 frames
- **Frame Dimensions**: 32x32px each
- **Animation Speed**: 15 frames per second (67ms per frame)
- **Loop**: No (play once, hold on last frame)
- **Sprite Sheet Layout**: Frames 5-8 (horizontal strip)

**Frame Details**:

- Frame 5: Ghosty with surprised expression, slight squash
- Frame 6: Ghosty with X eyes, beginning to fade
- Frame 7: Ghosty with X eyes, more transparent (70% opacity)
- Frame 8: Ghosty with X eyes, very transparent (40% opacity)

**Usage**:

- Triggered on collision detection
- Plays once when transitioning to GAME_OVER state
- Remains on final frame during game over screen

## Sprite Sheet Layout

```
┌────────┬────────┬────────┬────────┬────────┬────────┬────────┬────────┬────────┐
│ Idle 0 │ Idle 1 │ Flap 0 │ Flap 1 │ Flap 2 │Death 0 │Death 1 │Death 2 │Death 3 │
│  32x32 │  32x32 │  32x32 │  32x32 │  32x32 │  32x32 │  32x32 │  32x32 │  32x32 │
└────────┴────────┴────────┴────────┴────────┴────────┴────────┴────────┴────────┘
   0-31     32-63    64-95   96-127  128-159  160-191  192-223  224-255  256-287
```

**Total Sprite Sheet Dimensions**: 288x32 pixels (9 frames horizontal)

## Collision Detection

### Hitbox Specifications

- **Shape**: Circle (more forgiving than square hitbox)
- **Radius**: 12 pixels
- **Center Point**: (sprite.x + 16, sprite.y + 16)
- **Visual Debug**: Optional red circle overlay in debug mode

### Collision Calculation

```javascript
// Circular hitbox center
const hitboxCenterX = player.x + 16;
const hitboxCenterY = player.y + 16;
const hitboxRadius = 12;

// Check collision with rectangular pipe
function checkCircleRectCollision(circleX, circleY, radius, rect) {
  // Find closest point on rectangle to circle center
  const closestX = Math.max(rect.x, Math.min(circleX, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(circleY, rect.y + rect.height));

  // Calculate distance between circle center and closest point
  const distanceX = circleX - closestX;
  const distanceY = circleY - closestY;
  const distanceSquared = distanceX * distanceX + distanceY * distanceY;

  // Collision if distance is less than radius
  return distanceSquared < radius * radius;
}
```

## Rendering Guidelines

### Drawing the Sprite

```javascript
// Basic sprite rendering
ctx.save();
ctx.translate(player.x + 16, player.y + 16); // Move to center
ctx.rotate((player.rotation * Math.PI) / 180); // Apply rotation
ctx.drawImage(
  spriteSheet,
  frameX,
  0, // Source position
  32,
  32, // Source dimensions
  -16,
  -16, // Destination position (centered)
  32,
  32 // Destination dimensions
);
ctx.restore();
```

### Animation Frame Selection

```javascript
// Determine current animation state
let frameOffset = 0;
let frameCount = 0;

if (gameState === "MENU" || gameState === "PAUSED") {
  frameOffset = 0; // Idle animation
  frameCount = 2;
} else if (gameState === "PLAYING") {
  frameOffset = 2; // Flap animation
  frameCount = 3;
} else if (gameState === "GAME_OVER") {
  frameOffset = 5; // Death animation
  frameCount = 4;
}

// Calculate current frame based on time
const frameIndex = Math.floor(animationTimer / frameDuration) % frameCount;
const currentFrame = frameOffset + frameIndex;
const frameX = currentFrame * 32;
```

## Visual Effects

### Rotation Based on Velocity

```javascript
// Calculate rotation angle based on vertical velocity
const maxRotation = 45; // degrees
const rotationFactor = player.velocity / CONFIG.player.terminalVelocity;
player.rotation = Math.max(
  -25,
  Math.min(maxRotation, rotationFactor * maxRotation)
);
```

### Opacity During Death

```javascript
// Fade out during death animation
if (gameState === "GAME_OVER" && deathAnimationFrame >= 1) {
  const opacityValues = [1.0, 1.0, 0.7, 0.4];
  ctx.globalAlpha = opacityValues[deathAnimationFrame];
}
```

## Implementation Notes

### Single Sprite Fallback

If the existing `assets/ghosty.png` is a single 32x32 sprite (not a sprite sheet):

1. Use the single sprite for all states
2. Apply rotation and opacity effects for visual variety
3. Consider creating a sprite sheet in the future for enhanced animation

### Performance Considerations

- **Sprite Sheet Caching**: Load sprite sheet once during initialization
- **Frame Calculation**: Pre-calculate frame positions to avoid runtime math
- **Rotation Optimization**: Only apply rotation transform when velocity changes significantly
- **Animation Throttling**: Update animation frames at fixed intervals, not every render frame

## Configuration Integration

Add to `game-config.json`:

```json
{
  "player": {
    "spriteWidth": 32,
    "spriteHeight": 32,
    "hitboxRadius": 12,
    "maxRotation": 45,
    "animationSpeeds": {
      "idle": 125,
      "flap": 83,
      "death": 67
    }
  }
}
```

## Testing Checklist

- [ ] Sprite renders at correct size (32x32px)
- [ ] Hitbox radius is accurate (12px from center)
- [ ] Idle animation loops smoothly
- [ ] Flap animation plays during gameplay
- [ ] Death animation plays once on collision
- [ ] Rotation responds to velocity changes
- [ ] Sprite remains centered during rotation
- [ ] Collision detection uses circular hitbox
- [ ] Animation frame timing is consistent
- [ ] Sprite sheet frames are correctly indexed
