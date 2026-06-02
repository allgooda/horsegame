import { CANVAS_W, CANVAS_H, TILE_H } from './config.js';
import { map, drawTile, toScreen } from './map.js';
import { CAMERA } from './camera.js';

// Renders one complete frame in two passes:
//   Pass 1 — ground tiles drawn in order (no overlap, no sorting needed)
//   Pass 2 — walls + entities collected into a depth-sort queue and drawn
//             back-to-front by screen Y so nearer objects overlap farther ones
//
// Characters are passed in rather than imported so this function stays a
// pure "draw this stuff" utility — main.js owns all game objects.
export function drawScene(ctx, player, villager, horse) {
  ctx.save();

  // Disable browser anti-aliasing to preserve pixel-art sharpness
  ctx.imageSmoothingEnabled        = false;
  ctx.mozImageSmoothingEnabled     = false;
  ctx.webkitImageSmoothingEnabled  = false;

  // Center the viewport on the canvas, apply zoom, then offset by camera position.
  // Order matters: translate first, then scale, so the scale pivot is the canvas center.
  ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
  ctx.scale(CAMERA.zoom, CAMERA.zoom);
  ctx.translate(-CAMERA.x, -CAMERA.y);

  // --- PASS 1: GROUND TILES ---
  // Walls (tile 3) are skipped here and handled in the depth-sorted pass.
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] !== 3) {
        drawTile(ctx, col, row);
      }
    }
  }

  // --- PASS 2: DEPTH-SORTED WALLS AND ENTITIES ---
  // Everything that can overlap something else gets a depthY value:
  // the screen Y of its visual "base" (tile bottom or character feet).
  // Sorting by depthY ascending draws back objects first.
  const renderQueue = [];

  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === 3) {
        const screenPos = toScreen(col, row);
        renderQueue.push({
          depthY: screenPos.y + TILE_H + 1, // +1 ensures walls always sort after an equal-depth player
          render: () => drawTile(ctx, col, row),
        });
      }
    }
  }

  renderQueue.push({
    depthY: player.y  + TILE_H / 2, // player's feet
    render: () => player.draw(ctx),
  });

  renderQueue.push({
    depthY: villager.y + TILE_H / 2, // villager's feet
    render: () => villager.draw(ctx),
  });

  renderQueue.push({
    depthY: horse.y + TILE_H / 2, // horse's feet
    render: () => horse.draw(ctx),
  });

  renderQueue.sort((a, b) => a.depthY - b.depthY);
  renderQueue.forEach(item => item.render());

  ctx.restore();
}
