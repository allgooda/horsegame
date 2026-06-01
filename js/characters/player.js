import { TILE_H, PLAYER_SPRITE } from '../config.js';
import { Character } from './character.js';

export class Player extends Character {
  constructor(col, row) {
    // Run the base Character constructor first to set up position and stats
    super(col, row, 'Player');

    // --- MOVEMENT TARGET ---
    // The tile the player is currently moving toward.
    // targetX/targetY are the pixel coordinates of that tile.
    // this.x/y interpolate toward these each frame for smooth sliding movement.
    this.targetCol = col;
    this.targetRow = row;
    this.targetX   = this.x;
    this.targetY   = this.y;

    // --- MOVEMENT STATE ---
    this.speed     = 3;      // pixels advanced per frame toward the target tile
    this.moving    = false;
    this.direction = 'down'; // last-known facing direction, preserved while standing still

    // --- ANIMATION ---
    this.currentFrame  = 1; // column index within the current sprite sheet row
    this.frameTimer    = 0; // counts ticks since the last frame advance
    this.frameDuration = 8; // ticks to hold each frame before advancing to the next

    // --- SPRITE SHEET ---
    // Setting .src starts an async browser fetch.
    // spriteLoaded gates draw() until the image has fully arrived.
    this.spriteImage  = new Image();
    this.spriteLoaded = false;

    this.spriteImage.src = 'media/main_character_running_64x64-sheet.png';

    this.spriteImage.onload = () => {
      this.spriteLoaded = true;
      // Overwrite the config defaults with the sheet's real dimensions
      const cols = Math.floor(this.spriteImage.width  / PLAYER_SPRITE.frameWidth)  || 1;
      const rows = Math.floor(this.spriteImage.height / PLAYER_SPRITE.frameHeight) || 1;
      PLAYER_SPRITE.framesPerDirection = cols;
      PLAYER_SPRITE.sheetRows          = rows;
      console.log('Player sheet detected:', cols, 'cols x', rows, 'rows');
    };

    this.spriteImage.onerror = () =>
      console.warn('Player sprite failed to load. Falling back to placeholder shape.');
  }

  // Maps a direction string to a sprite sheet row index and whether to flip horizontally.
  // The sheet only contains 5 rows (down through up, left-facing only).
  // Right-facing directions reuse mirrored versions of the left-facing rows.
  #getSpriteFrame(direction) {
    switch (direction) {
      case 'right':     return { row: 2, flip: true  }; // mirror of 'left'
      case 'downright': return { row: 1, flip: true  }; // mirror of 'downleft'
      case 'down':      return { row: 0, flip: false };
      case 'downleft':  return { row: 1, flip: false };
      case 'left':      return { row: 2, flip: false };
      case 'upleft':    return { row: 3, flip: false };
      case 'up':        return { row: 4, flip: false };
      case 'upright':   return { row: 3, flip: true  }; // mirror of 'upleft'
      default:          return { row: 0, flip: false };
    }
  }

  // Draws the player at this.x / this.y.
  // Derives facing direction from the movement vector while moving,
  // picks the correct sheet row and animation frame, and handles
  // horizontal mirroring for right-facing directions.
  // Falls back to a magenta diamond placeholder until the sheet loads.
  draw(ctx) {
    if (this.spriteLoaded) {
      const mvx = this.targetX - this.x;
      const mvy = this.targetY - this.y;
      let frameInfo;

      if (Math.abs(mvx) < 0.001 && Math.abs(mvy) < 0.001) {
        // Standing still — preserve the last known facing direction
        frameInfo = this.#getSpriteFrame(this.direction);
      } else {
        // Convert the pixel movement vector to one of 8 named directions via atan2.
        // atan2 returns an angle in radians: 0 = right, PI/2 = down.
        // Dividing by PI/4 maps that to one of 8 sectors (0–7).
        const angle          = Math.atan2(mvy, mvx);
        const sector         = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
        const directionNames = ['right','downright','down','downleft','left','upleft','up','upright'];
        const facingDir      = directionNames[sector] || 'down';
        this.direction = facingDir;
        frameInfo = this.#getSpriteFrame(facingDir);
      }

      let rowIndex = frameInfo.row;
      const flip   = frameInfo.flip;
      // Clamp row index in case the loaded sheet has fewer rows than expected
      if (rowIndex >= (PLAYER_SPRITE.sheetRows || 1)) rowIndex = 0;

      const sourceX      = this.currentFrame * PLAYER_SPRITE.frameWidth;  // animation column
      const sourceY      = rowIndex * PLAYER_SPRITE.frameHeight;           // direction row
      const sourceWidth  = PLAYER_SPRITE.frameWidth;
      const sourceHeight = PLAYER_SPRITE.frameHeight;

      // Align feet to the tile's isometric center point
      const destX      = Math.round(this.x - PLAYER_SPRITE.frameWidth / 2);
      const destY      = Math.round(this.y + TILE_H / 2 - PLAYER_SPRITE.frameHeight);
      const destWidth  = PLAYER_SPRITE.frameWidth;
      const destHeight = PLAYER_SPRITE.frameHeight;

      if (!flip) {
        ctx.drawImage(
          this.spriteImage,
          sourceX,      // left edge of this animation frame on the sheet
          sourceY,      // top edge of the direction row on the sheet
          sourceWidth,  // one frame wide
          sourceHeight, // one frame tall
          destX,        // canvas X (centered on player position)
          destY,        // canvas Y (feet aligned to tile center)
          destWidth,
          destHeight,
        );
      } else {
        // Mirror horizontally: translate to the right edge of the destination,
        // then scale(-1, 1) flips the X axis so drawing at x=0 lands at destX.
        ctx.save();
        ctx.translate(destX + PLAYER_SPRITE.frameWidth, destY);
        ctx.scale(-1, 1);
        ctx.drawImage(
          this.spriteImage,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          0, // origin — the translate already positioned us correctly
          0,
          destWidth,
          destHeight,
        );
        ctx.restore();
      }
      return;
    }

    // Fallback: draw a magenta diamond at the player's screen position
    const cx = Math.round(this.x);
    const cy = Math.round(this.y + TILE_H / 2);
    ctx.fillStyle = '#e040fb';
    ctx.beginPath();
    ctx.moveTo(cx,     cy - 12);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx,     cy + 6);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();
  }
}
