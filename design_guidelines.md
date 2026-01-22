# Tetris Evolution - Design Guidelines

## Brand Identity

**Purpose**: A next-generation Tetris experience that transcends the classic formula through mesmerizing visuals and fluid gameplay.

**Aesthetic Direction**: **Neon Cyberpunk** - Dark, immersive background with glowing, luminescent blocks that pulse with energy. Think Tokyo nightscape meets arcade cabinet. The falling blocks should feel alive with subtle glow effects and smooth animations.

**Memorable Element**: GLOW. Every block, score counter, and UI element has a subtle neon glow that makes the game feel electric and alive. The game board itself appears to float in a dark void with ambient particles drifting in the background.

## Navigation Architecture

**Root Navigation**: Stack Navigation (linear game flow)

**Screens**:
1. **Home** - Main menu with play button, leaderboard, settings
2. **Game** - Active gameplay screen
3. **Pause Modal** - Overlay during pause
4. **Game Over** - Score display with retry/home options
5. **Leaderboard** - High scores list
6. **Settings** - User profile, audio, visual preferences

## Screen Specifications

### Home Screen
**Purpose**: Gateway to gameplay with ambient, inviting atmosphere

**Layout**:
- Header: None (full-screen experience)
- Main content: Centered vertically, not scrollable
- Safe area: top: insets.top + Spacing.xl, bottom: insets.bottom + Spacing.xl

**Components**:
- Large app title at top third ("TETRIS EVOLUTION" with neon glow)
- Three stacked buttons (center): Play, Leaderboard, Settings
- High score counter at bottom
- Animated background with drifting particles

### Game Screen
**Purpose**: Immersive gameplay area

**Layout**:
- Header: Transparent with pause button (right)
- Main content: Not scrollable, fixed layout
- Safe area: top: headerHeight + Spacing.md, bottom: insets.bottom + Spacing.md

**Components**:
- Score counter (top left, below header)
- Level indicator (top right, below header)
- Game board (centered, 10×20 grid with glowing borders)
- Next piece preview (right side of board)
- Touch controls overlay (bottom): Left arrow, Right arrow, Rotate, Hard drop

### Pause Modal
**Purpose**: Quick break without losing game state

**Layout**: Native modal, centered card

**Components**:
- "PAUSED" title
- Resume button
- Restart button
- Quit to home button

### Game Over Screen
**Purpose**: Celebrate achievement and encourage replay

**Layout**:
- Header: None
- Main content: Centered, not scrollable
- Safe area: top/bottom: insets + Spacing.xl

**Components**:
- "GAME OVER" title with glow effect
- Final score (large, emphasized)
- High score indicator if new record
- Play Again button
- Home button

### Leaderboard Screen
**Purpose**: Display top 10 scores

**Layout**:
- Header: Default with "Leaderboard" title, back button (left)
- Main content: Scrollable list
- Safe area: top: Spacing.xl, bottom: insets.bottom + Spacing.xl

**Components**:
- List of score entries (rank, score, date)
- Empty state if no scores yet

### Settings Screen
**Purpose**: Personalization and preferences

**Layout**:
- Header: Default with "Settings" title, back button (left)
- Main content: Scrollable form
- Safe area: top: Spacing.xl, bottom: insets.bottom + Spacing.xl

**Components**:
- Profile section: Avatar (editable), Display name field
- Audio toggles: Sound effects, Music
- Visual toggles: Particle effects, Glow intensity
- Reset high scores button (destructive, with confirmation)

## Color Palette

**Primary**: #00F0FF (Electric cyan - for blocks and accents)
**Secondary**: #FF00FF (Neon magenta - for highlights)
**Tertiary**: #39FF14 (Neon green - for success states)

**Background**: #0A0A0F (Near-black with blue tint)
**Surface**: #1A1A2E (Dark blue-gray for cards)
**Border**: #2E2E4E (Subtle borders)

**Text Primary**: #FFFFFF (Pure white)
**Text Secondary**: #9A9AC5 (Muted lavender)

**Block Colors** (7 classic pieces, all with glow):
- I: #00F0FF (Cyan)
- O: #FFD700 (Gold)
- T: #9D00FF (Purple)
- S: #00FF41 (Green)
- Z: #FF1744 (Red)
- J: #2979FF (Blue)
- L: #FF6D00 (Orange)

## Typography

**Font**: System default (SF Pro on iOS, Roboto on Android) for maximum performance

**Type Scale**:
- Display: 48px, Bold (titles, game over)
- Title: 32px, Bold (screen headers, score)
- Headline: 24px, Semibold (buttons, labels)
- Body: 16px, Regular (settings text)
- Caption: 12px, Regular (timestamps, hints)

## Visual Design

**Touchables**: All buttons use glowing border on press (Primary color, 2px stroke, with subtle scale animation 0.95)

**Floating Buttons**: Game controls use:
- shadowOffset: {width: 0, height: 2}
- shadowOpacity: 0.10
- shadowRadius: 2
- Background: Surface color with 30% opacity

**Icons**: Feather icons from @expo/vector-icons, all in Primary color

## Assets to Generate

1. **icon.png** - App icon: Glowing Tetris T-block on dark background with cyan/magenta gradient
   - WHERE USED: Device home screen

2. **splash-icon.png** - Same T-block, optimized for splash
   - WHERE USED: App launch screen

3. **empty-leaderboard.png** - Minimalist trophy icon with particles
   - WHERE USED: Leaderboard screen when no scores exist

4. **default-avatar-1.png** - Geometric avatar: Glowing cyan hexagon
   - WHERE USED: Settings profile section (preset option 1)

5. **particle-texture.png** - Small glowing dot for background particles
   - WHERE USED: Home and Game Over screens (animated background)

6. **game-background.png** - Subtle grid pattern with glow effect
   - WHERE USED: Game screen behind the board