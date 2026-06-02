import { TILE_W, TILE_H, MAP_OFFSET_Y, CANVAS_W } from './config.js';

// The tileset spritesheet. drawTile slices frames from this image.
// main.js listens for .onload to start the game loop.
export const tileset = new Image();
tileset.src = 'media/tiles.png';

// 2D tile grid. Each cell is a tile type:
//   1 = stone path  (walkable, drawn in depth-sorted pass)
//   2 = grass       (walkable ground)
//   3 = wall        (impassable, drawn in depth-sorted pass so it overlaps entities)
export const map = [
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,1,1,1,1,1,2,2,2,2,2,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,1,1,2,2,2,1,2,2,2,2,2,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,1,1,1,1,1,2,2,2,1,1,1,1,2,1,1,1,1,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,1,2,2,2,1,1,1,1,1,1,2,2,1,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,1,1,1,1,1,2,1,1,1,1,2,2,1,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,2,2,1,1,1,1,1,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
];

// Converts a map grid position (col, row) to isometric screen pixel coordinates.
// Returns the top-center point of the tile diamond at that position.
// The CANVAS_W / 2 term centers the grid horizontally on screen.
export function toScreen(col, row) {
  return {
    x: (col - row) * (TILE_W / 2) + CANVAS_W / 2,
    y: (col + row) * (TILE_H / 2) + MAP_OFFSET_Y,
  };
}

// Draws a single tile at map grid position (col, row) using ctx.drawImage's 9-argument form:
//   (image, sx, sy, sW, sH, dx, dy, dW, dH)
//
// tiles.png has 3 tiles in a single row, each 32×32 px:
//   column 0 = path (map value 1)
//   column 1 = grass (map value 2)
//   column 2 = wall (map value 3)
//
// Map values 1/2/3 subtract 1 to become column indices 0/1/2 directly.
// Each source tile is drawn at 128×128 on screen (4× scale) to match TILE_W geometry.
export function drawTile(ctx, col, row) {
  const tile = map[row][col];
  if (tile === 0) return;

  const { x, y } = toScreen(col, row);

  // tile - 1 converts map value (1/2/3) to sheet column index (0/1/2)
  const tileIndex    = tile - 1;
  const sourceX      = tileIndex * 32; // each tile is 32px wide on the sheet
  const sourceY      = 0;              // all tiles are in a single row
  const sourceWidth  = 32;             // cut one 32px-wide tile from the sheet
  const sourceHeight = 32;             // cut one 32px-tall tile from the sheet

  // Draw at 128×128 to match TILE_W and maintain map geometry
  const destX      = Math.round(x - TILE_W / 2); // center on the iso coordinate
  const destY      = Math.round(y);
  const destWidth  = 128;
  const destHeight = 128;

  ctx.drawImage(
    tileset,
    sourceX,      // left edge of this tile on the sheet (0, 32, or 64)
    sourceY,      // top edge — always 0 (single row sheet)
    sourceWidth,  // cut 32px wide
    sourceHeight, // cut 32px tall
    destX,        // canvas X (centered on iso coordinate)
    destY,        // canvas Y
    destWidth,    // scale up to 128px wide on screen
    destHeight,   // scale up to 128px tall on screen
  );
}
