import { TILE_H } from '../config.js';
import { Character } from './character.js';

export class NPC extends Character {
  constructor(col, row, name = 'Villager', dialogueLines = []) {
    // Run the base Character constructor to set up position and stats
    super(col, row, name);

    // Lines of dialogue spoken when the player interacts with this NPC.
    // An array allows for multi-line conversations in the future.
    this.dialogueLines = dialogueLines

    // Size of the diamond placeholder shape in pixels.
    // Replace this with a sprite sheet when NPC art is ready.
    this.size = 20;
  }

  // Draws a cyan diamond at this NPC's tile position.
  // The +TILE_H/2 offset places the diamond at the visual center of the tile
  // rather than at its top-center point (which is what toScreen returns).
  draw(ctx) {
    const cx = Math.round(this.x);
    const cy = Math.round(this.y + TILE_H / 2);

    ctx.fillStyle = 'cyan';
    ctx.beginPath();
    ctx.moveTo(cx,                  cy - this.size / 2); // top point
    ctx.lineTo(cx + this.size / 2,  cy);                 // right point
    ctx.lineTo(cx,                  cy + this.size / 2); // bottom point
    ctx.lineTo(cx - this.size / 2,  cy);                 // left point
    ctx.closePath();
    ctx.fill();
  }
}
