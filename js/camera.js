import { CAMERA_ZOOM, TILE_H } from './config.js';

// World-space pixel position the renderer centers the viewport on.
// Starts at the origin; updateCamera() moves it toward the player each frame.
export const CAMERA = {
  zoom: CAMERA_ZOOM,
  x: 0,
  y: 0,
};

// Smoothly moves the camera toward the player using lerp (linear interpolation).
// Each frame the camera closes 10% of the remaining distance to the target.
// Math.round keeps the camera on whole pixels to prevent scene-wide blurring.
export function updateCamera(player) {
  const targetX   = player.x;
  const targetY   = player.y + TILE_H / 2; // center on the player's feet, not their top
  const lerpSpeed = 0.1;

  CAMERA.x += Math.round((targetX - CAMERA.x) * lerpSpeed);
  CAMERA.y += Math.round((targetY - CAMERA.y) * lerpSpeed);
}
