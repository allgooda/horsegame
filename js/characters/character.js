import { toScreen } from '../map.js';

// Base class for all characters in the game (player, NPCs, enemies).
// Holds shared state every character needs: position, name, and stats.
// Subclasses must override draw(ctx) — calling the base version throws.
export class Character {
  constructor(col, row, name = 'Unknown') {
    // --- GRID POSITION ---
    // Tile coordinates on the map. All pathfinding and collision uses these.
    this.col = col;
    this.row = row;

    // --- PIXEL POSITION ---
    // Derived from grid position via isometric math.
    // Subclasses that move smoothly will add targetX/targetY on top of these.
    const pos = toScreen(col, row);
    this.x = pos.x;
    this.y = pos.y;

    // --- IDENTITY ---
    this.name = name;

    // --- STATS ---
    this.hp    = 100;
    this.maxHp = 100;
    this.gold  = 0;
  }

  // Subclasses must implement their own draw(ctx).
  // This base version exists only to catch a missing override at runtime.
  draw(ctx) {
    throw new Error(`${this.constructor.name} must implement draw(ctx)`);
  }
}
