// Isometric tile dimensions in pixels.
// TILE_W is the full width of one diamond tile; TILE_H is its half-height.
export const TILE_W = 128;
export const TILE_H = 64;

// Shifts the whole map downward so there is empty space above it on the canvas.
export const MAP_OFFSET_Y = 80;

// Fixed canvas resolution the game always renders at.
export const CANVAS_W = 800;
export const CANVAS_H = 600;

// Initial camera zoom applied to every draw call.
export const CAMERA_ZOOM = 1.5;

// Grid position of the stationary NPC on the map.
export const VILLAGER_COL = 5;
export const VILLAGER_ROW = 5;

export const HORSE_COL = 8;
export const HORSE_ROW = 3;

// Describes how the player sprite sheet is laid out.
// Each direction occupies one row; each animation pose is one column.
// framesPerDirection and sheetRows are overwritten once the image loads.
export const PLAYER_SPRITE = {
  frameWidth: 64,
  frameHeight: 64,
  drawScale: 1.5,
  framesPerDirection: 3,
  sheetRows: 1,
  directions: {
    down: 0,
    downleft: 1,
    left: 2,
    upleft: 3,
    up: 4,
  },
};
