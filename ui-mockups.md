# Flappy Kiro UI Mockups

## Overview

This document provides detailed interface designs for all game states in Flappy Kiro. The UI follows a minimalist, retro-inspired aesthetic that keeps focus on gameplay while providing clear feedback and navigation.

## Design Principles

- **Minimalist**: Clean, uncluttered interfaces that don't distract from gameplay
- **Retro Aesthetic**: Pixel-perfect fonts and simple geometric shapes
- **High Contrast**: Readable text against all backgrounds
- **Responsive Feedback**: Clear visual states for interactive elements
- **Accessibility**: Large touch targets, readable font sizes

## Color Palette

```
Primary Colors:
- Sky Blue: #87CEEB (background)
- White: #FFFFFF (primary text)
- Dark Gray: #333333 (secondary text, shadows)
- Green: #2D5016 (pipes, accent)
- Yellow: #FFD700 (highlights, scores)
- Red: #FF4444 (game over, warnings)

UI Elements:
- Button Background: rgba(255, 255, 255, 0.9)
- Button Hover: rgba(255, 255, 255, 1.0)
- Button Shadow: rgba(0, 0, 0, 0.3)
- Text Shadow: rgba(0, 0, 0, 0.5)
```

## Typography

```
Title Font:
- Family: "Press Start 2P" or monospace fallback
- Size: 48px
- Weight: Bold
- Color: White with dark shadow

Subtitle Font:
- Family: "Press Start 2P" or monospace fallback
- Size: 24px
- Weight: Normal
- Color: White with dark shadow

Body Font:
- Family: "Press Start 2P" or monospace fallback
- Size: 16px
- Weight: Normal
- Color: White

Score Font:
- Family: "Press Start 2P" or monospace fallback
- Size: 36px
- Weight: Bold
- Color: Yellow (#FFD700)
```

---

## 1. Main Menu Screen

### Layout

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                    FLAPPY KIRO                          │
│                   ═══════════════                       │
│                                                         │
│                                                         │
│                      [Ghosty]                           │
│                   (animated idle)                       │
│                                                         │
│                                                         │
│                  ┌─────────────────┐                    │
│                  │   PLAY GAME     │                    │
│                  └─────────────────┘                    │
│                                                         │
│                  ┌─────────────────┐                    │
│                  │  HIGH SCORES    │                    │
│                  └─────────────────┘                    │
│                                                         │
│                                                         │
│              Press SPACE or CLICK to Start              │
│                                                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Specifications

**Title Section**:

- Position: Top center, 80px from top
- Text: "FLAPPY KIRO"
- Font Size: 48px
- Color: White (#FFFFFF)
- Text Shadow: 4px offset, dark gray (#333333)
- Underline: Double line, 300px wide, centered

**Ghosty Character**:

- Position: Center, 180px from top
- Animation: Idle state (floating)
- Size: 64x64px (2x scale for menu)
- Gentle bobbing animation (±10px vertical)

**Play Button**:

- Position: Center, 320px from top
- Dimensions: 280px × 60px
- Background: White with 90% opacity
- Border: 3px solid dark gray
- Border Radius: 8px
- Text: "PLAY GAME"
- Font Size: 24px
- Color: Dark gray (#333333)
- Shadow: 4px offset bottom-right

**High Scores Button**:

- Position: Center, 400px from top
- Dimensions: 280px × 60px
- Background: White with 90% opacity
- Border: 3px solid dark gray
- Border Radius: 8px
- Text: "HIGH SCORES"
- Font Size: 24px
- Color: Dark gray (#333333)
- Shadow: 4px offset bottom-right

**Instructions Text**:

- Position: Bottom center, 40px from bottom
- Text: "Press SPACE or CLICK to Start"
- Font Size: 16px
- Color: White with 80% opacity
- Blinking animation: Fade in/out every 1.5 seconds

### Interactive States

**Button Hover**:

- Background: White with 100% opacity
- Scale: 1.05x
- Cursor: Pointer
- Transition: 0.2s ease

**Button Active (Click)**:

- Scale: 0.95x
- Shadow: 2px offset (pressed effect)

### High Scores Overlay

When "HIGH SCORES" is clicked:

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                   HIGH SCORES                           │
│                  ═════════════                          │
│                                                         │
│                                                         │
│                  1st Place: 42                          │
│                  ──────────────                         │
│                                                         │
│                  Your Best: 42                          │
│                                                         │
│                                                         │
│                                                         │
│                  ┌─────────────────┐                    │
│                  │      BACK       │                    │
│                  └─────────────────┘                    │
│                                                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 2. In-Game HUD (Playing State)

### Layout

```
┌─────────────────────────────────────────────────────────┐
│  Score: 5                                  High: 42     │
│                                                         │
│                                                         │
│                                                         │
│                      [Ghosty]                           │
│                                                         │
│                                                         │
│                                                         │
│                                                         │
│                                                         │
│                                                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Specifications

**Current Score Display**:

- Position: Top-left, 20px from edges
- Label: "Score:"
- Font Size: 20px
- Color: White (#FFFFFF)
- Value Font Size: 36px
- Value Color: Yellow (#FFD700)
- Text Shadow: 3px offset, black with 50% opacity
- Update Animation: Scale pulse (1.0x → 1.2x → 1.0x) when score increases

**High Score Display**:

- Position: Top-right, 20px from edges
- Label: "High:"
- Font Size: 20px
- Color: White (#FFFFFF)
- Value Font Size: 24px
- Value Color: White with 80% opacity
- Text Shadow: 2px offset, black with 50% opacity

**Pause Indicator** (when paused):

- Position: Center screen
- Text: "PAUSED"
- Font Size: 48px
- Color: White (#FFFFFF)
- Background: Semi-transparent dark overlay (rgba(0, 0, 0, 0.7))
- Padding: 40px
- Border: 4px solid white
- Sub-text: "Press P to Resume"
- Sub-text Size: 16px

### Score Increment Animation

```javascript
// When score increases
1. Scale score value from 1.0x to 1.3x (100ms)
2. Change color to bright yellow (#FFFF00) briefly
3. Scale back to 1.0x (100ms)
4. Return to normal yellow (#FFD700)
5. Optional: Particle burst effect (3-5 small stars)
```

---

## 3. Game Over Screen

### Layout

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                                                         │
│                    GAME OVER                            │
│                   ═══════════                           │
│                                                         │
│                                                         │
│                  ┌─────────────────┐                    │
│                  │                 │                    │
│                  │   Final Score   │                    │
│                  │       23        │                    │
│                  │                 │                    │
│                  │   High Score    │                    │
│                  │       42        │                    │
│                  │                 │                    │
│                  └─────────────────┘                    │
│                                                         │
│                  ┌─────────────────┐                    │
│                  │   PLAY AGAIN    │                    │
│                  └─────────────────┘                    │
│                                                         │
│                  ┌─────────────────┐                    │
│                  │   MAIN MENU     │                    │
│                  └─────────────────┘                    │
│                                                         │
│              Press SPACE to Play Again                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Specifications

**Game Over Title**:

- Position: Top center, 100px from top
- Text: "GAME OVER"
- Font Size: 48px
- Color: Red (#FF4444)
- Text Shadow: 4px offset, black
- Animation: Fade in + slight shake on appear

**Score Card**:

- Position: Center, 200px from top
- Dimensions: 320px × 240px
- Background: White with 95% opacity
- Border: 4px solid dark gray
- Border Radius: 12px
- Shadow: 8px offset, black with 30% opacity

**Final Score Section** (within card):

- Position: Top of card, 30px padding
- Label: "Final Score"
- Label Font Size: 20px
- Label Color: Dark gray (#333333)
- Value Font Size: 64px
- Value Color: Yellow (#FFD700)
- Value Weight: Bold
- Separator: Thin line, 80% width, centered

**High Score Section** (within card):

- Position: Below separator, 20px padding
- Label: "High Score"
- Label Font Size: 18px
- Label Color: Dark gray (#666666)
- Value Font Size: 36px
- Value Color: Dark gray (#333333)

**New High Score Indicator**:

- Display when final score > high score
- Text: "★ NEW HIGH SCORE! ★"
- Position: Above score card
- Font Size: 20px
- Color: Gold (#FFD700)
- Animation: Sparkle/pulse effect
- Stars: Animated rotation

**Play Again Button**:

- Position: Center, 460px from top
- Dimensions: 280px × 60px
- Background: Green (#2D5016)
- Border: 3px solid darker green
- Border Radius: 8px
- Text: "PLAY AGAIN"
- Font Size: 24px
- Color: White (#FFFFFF)
- Shadow: 4px offset bottom-right
- Primary action (highlighted)

**Main Menu Button**:

- Position: Center, 540px from top
- Dimensions: 280px × 60px
- Background: White with 90% opacity
- Border: 3px solid dark gray
- Border Radius: 8px
- Text: "MAIN MENU"
- Font Size: 24px
- Color: Dark gray (#333333)
- Shadow: 4px offset bottom-right

**Instructions Text**:

- Position: Bottom center, 40px from bottom
- Text: "Press SPACE to Play Again"
- Font Size: 16px
- Color: White with 80% opacity

### Animations

**Screen Entrance**:

1. Fade in dark overlay (0.3s)
2. Slide in "GAME OVER" title from top (0.4s)
3. Scale in score card from 0.8x to 1.0x (0.3s)
4. Fade in buttons sequentially (0.2s each)

**New High Score Celebration**:

1. Flash screen with gold tint (0.2s)
2. Particle burst from score value
3. Pulse animation on "NEW HIGH SCORE" text
4. Confetti falling animation (optional)

---

## 4. Pause Screen Overlay

### Layout

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                                                         │
│                                                         │
│              ┌─────────────────────────┐                │
│              │                         │                │
│              │        PAUSED           │                │
│              │                         │                │
│              │   Press P to Resume     │                │
│              │                         │                │
│              │  ┌─────────────────┐   │                │
│              │  │     RESUME      │   │                │
│              │  └─────────────────┘   │                │
│              │                         │                │
│              │  ┌─────────────────┐   │                │
│              │  │   MAIN MENU     │   │                │
│              │  └─────────────────┘   │                │
│              │                         │                │
│              └─────────────────────────┘                │
│                                                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Specifications

**Overlay Background**:

- Full screen coverage
- Color: Black with 70% opacity
- Blur effect on game content (optional)

**Pause Panel**:

- Position: Center screen
- Dimensions: 400px × 320px
- Background: White with 95% opacity
- Border: 4px solid dark gray
- Border Radius: 12px
- Shadow: 8px offset, black with 40% opacity

**Pause Title**:

- Position: Top of panel, 30px padding
- Text: "PAUSED"
- Font Size: 36px
- Color: Dark gray (#333333)

**Instructions**:

- Position: Below title, 10px spacing
- Text: "Press P to Resume"
- Font Size: 16px
- Color: Gray (#666666)

**Resume Button**:

- Position: Center of panel, 140px from panel top
- Dimensions: 240px × 50px
- Background: Green (#2D5016)
- Text: "RESUME"
- Primary action

**Main Menu Button**:

- Position: Below resume button, 20px spacing
- Dimensions: 240px × 50px
- Background: White with 90% opacity
- Text: "MAIN MENU"

---

## 5. Loading Screen

### Layout

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                                                         │
│                                                         │
│                                                         │
│                    FLAPPY KIRO                          │
│                                                         │
│                                                         │
│                   Loading...                            │
│              ▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░                      │
│                      50%                                │
│                                                         │
│                                                         │
│                                                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Specifications

**Title**:

- Position: Center, 200px from top
- Text: "FLAPPY KIRO"
- Font Size: 48px
- Color: White (#FFFFFF)

**Loading Text**:

- Position: Center, 300px from top
- Text: "Loading..."
- Font Size: 24px
- Color: White with 80% opacity
- Animation: Pulsing opacity

**Progress Bar**:

- Position: Center, 340px from top
- Dimensions: 400px × 30px
- Background: Dark gray with 50% opacity
- Border: 2px solid white
- Border Radius: 15px
- Fill Color: Green (#2D5016)
- Fill Animation: Smooth left-to-right

**Percentage Text**:

- Position: Below progress bar, 10px spacing
- Font Size: 18px
- Color: White
- Format: "XX%"

---

## 6. Responsive Design

### Mobile Adaptations (< 768px width)

**Adjustments**:

- Font sizes reduced by 25%
- Button heights increased to 70px (better touch targets)
- Minimum button width: 200px
- Score displays moved to avoid thumb zones
- Pause button added to top-right corner (hamburger icon)

### Tablet Adaptations (768px - 1024px width)

**Adjustments**:

- Font sizes reduced by 15%
- Button sizes remain standard
- Layout remains centered

---

## 7. Implementation Code Snippets

### Drawing Text with Shadow

```javascript
function drawTextWithShadow(ctx, text, x, y, fontSize, color, shadowColor) {
  ctx.font = `${fontSize}px "Press Start 2P", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Draw shadow
  ctx.fillStyle = shadowColor || "rgba(0, 0, 0, 0.5)";
  ctx.fillText(text, x + 3, y + 3);

  // Draw main text
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
```

### Drawing Button

```javascript
function drawButton(ctx, x, y, width, height, text, isHovered) {
  // Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.fillRect(x + 4, y + 4, width, height);

  // Button background
  ctx.fillStyle = isHovered
    ? "rgba(255, 255, 255, 1.0)"
    : "rgba(255, 255, 255, 0.9)";
  ctx.fillRect(x, y, width, height);

  // Border
  ctx.strokeStyle = "#333333";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, width, height);

  // Text
  drawTextWithShadow(ctx, text, x + width / 2, y + height / 2, 24, "#333333");
}
```

### Score Pulse Animation

```javascript
class ScoreDisplay {
  constructor() {
    this.scale = 1.0;
    this.targetScale = 1.0;
  }

  onScoreIncrease() {
    this.targetScale = 1.3;
  }

  update(deltaTime) {
    // Smooth scale interpolation
    this.scale += (this.targetScale - this.scale) * 0.2;

    // Return to normal
    if (this.scale > 1.1) {
      this.targetScale = 1.0;
    }
  }

  render(ctx, score, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(this.scale, this.scale);
    drawTextWithShadow(ctx, score.toString(), 0, 0, 36, "#FFD700");
    ctx.restore();
  }
}
```

---

## 8. Accessibility Considerations

**Keyboard Navigation**:

- Tab key to cycle through buttons
- Enter/Space to activate focused button
- Escape to pause/return to menu
- Visual focus indicators (outline)

**Screen Reader Support**:

- ARIA labels on all interactive elements
- Announce score changes
- Announce game state changes

**Color Contrast**:

- All text meets WCAG AA standards (4.5:1 minimum)
- High contrast mode option (future enhancement)

**Touch Targets**:

- Minimum 44x44px touch targets
- Adequate spacing between interactive elements (8px minimum)

---

## 9. Asset Requirements

**Fonts**:

- "Press Start 2P" (Google Fonts) or similar pixel font
- Fallback: monospace system font

**Icons** (optional enhancements):

- Play icon (triangle)
- Pause icon (two bars)
- Trophy icon (high scores)
- Star icon (new high score)

**Sound Effects** (UI feedback):

- Button hover sound
- Button click sound
- Score increment sound
- New high score fanfare

---

## Testing Checklist

- [ ] All text is readable against backgrounds
- [ ] Buttons respond to hover/click states
- [ ] Score animations play smoothly
- [ ] Game over screen displays correct scores
- [ ] High score indicator appears when appropriate
- [ ] Pause overlay blocks game interaction
- [ ] Loading screen shows progress accurately
- [ ] Mobile layout adapts correctly
- [ ] Keyboard navigation works
- [ ] Focus indicators are visible
