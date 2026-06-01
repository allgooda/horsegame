// Shared key-state map. Both keyboard and gamepad write here each frame.
// Movement code reads from this map so it doesn't need to know the input source.
export const keys = {};

window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup',   e => { keys[e.key.toLowerCase()] = false; });

// Callback fired when the interact button is pressed (gamepad B).
// Registered by main.js so this module stays decoupled from specific characters.
let onInteract = null;
export function setInteractCallback(fn) { onInteract = fn; }

// Tracks whether B was held last frame.
// We only want to fire onInteract on the rising edge (was-up → now-down),
// not every frame the button is held.
let lastBButtonPressed = false;

// Reads the connected gamepad each frame and writes into the shared keys map.
// player is passed in so the analog stick can update player.direction directly.
// isTalking is passed in to disable movement input while dialogue is open.
export function updateGamepadInput(player, isTalking) {
  const gamepads = navigator.getGamepads();
  if (!gamepads || !gamepads[0]) return;

  const gp       = gamepads[0];
  const DEADZONE = 0.3;

  // Fire the interact callback on the rising edge of the B button (index 1)
  const bButtonPressed = gp.buttons[1]?.pressed;
  if (bButtonPressed && !lastBButtonPressed) onInteract?.();
  lastBButtonPressed = bButtonPressed;

  // Reset virtual WASD before re-reading stick and d-pad this frame
  keys['w'] = false;
  keys['s'] = false;
  keys['a'] = false;
  keys['d'] = false;

  // Skip movement input entirely while a dialogue box is open
  if (isTalking) return;

  // --- D-PAD ---
  // Maps directly to WASD (index 12=up, 13=down, 14=left, 15=right)
  if (gp.buttons[12]?.pressed) keys['w'] = true;
  if (gp.buttons[13]?.pressed) keys['s'] = true;
  if (gp.buttons[14]?.pressed) keys['a'] = true;
  if (gp.buttons[15]?.pressed) keys['d'] = true;

  // --- LEFT ANALOG STICK ---
  const stickX = gp.axes[0]; // -1 = left,  +1 = right
  const stickY = gp.axes[1]; // -1 = up,    +1 = down
  const mag    = Math.sqrt(stickX * stickX + stickY * stickY);

  if (mag > DEADZONE) {
    // atan2 converts the stick vector to an angle (-PI to PI, where 0 = right).
    // Dividing by PI/4 and rounding snaps that angle to one of 8 sectors (0–7).
    // This means even if the stick is 20° off from "straight left", it still
    // reliably registers as left — no more drifting into a wrong diagonal.
    const angle  = Math.atan2(stickY, stickX);
    const sector = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;

    // Each sector maps to exactly one key combination.
    // Cardinal screen directions (up/down/left/right) require two keys;
    // diagonal screen directions require one. No sector overlaps.
    switch (sector) {
      case 0: keys['s'] = true; keys['d'] = true; break; // screen right
      case 1: keys['s'] = true;                   break; // screen down-right
      case 2: keys['s'] = true; keys['a'] = true; break; // screen down
      case 3:                   keys['a'] = true; break; // screen down-left
      case 4: keys['w'] = true; keys['a'] = true; break; // screen left
      case 5: keys['w'] = true;                   break; // screen up-left
      case 6: keys['w'] = true; keys['d'] = true; break; // screen up
      case 7:                   keys['d'] = true; break; // screen up-right
    }

    // Update the player's facing direction from whichever stick axis is dominant.
    // This ensures the idle sprite faces the right way after releasing the stick.
    if (Math.abs(stickY) > Math.abs(stickX)) {
      player.direction = stickY < 0 ? 'up' : 'down';
    } else {
      player.direction = stickX < 0 ? 'left' : 'right';
    }
  }
}
