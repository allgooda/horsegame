import { CANVAS_W, CANVAS_H, PLAYER_SPRITE, HORSE_COL, HORSE_ROW, VILLAGER_COL, VILLAGER_ROW } from './config.js';
import { tileset, map, toScreen } from './map.js';
import { Player } from './characters/player.js';
import { NPC } from './characters/npc.js';
import { keys, setInteractCallback, updateGamepadInput } from './input.js';
import { dialogueState, handleInteraction } from './dialogue.js';
import { updateCamera } from './camera.js';
import { drawScene } from './renderer.js';

// --- CANVAS SETUP ---
const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');
canvas.width  = CANVAS_W;
canvas.height = CANVAS_H;

// --- GAME OBJECTS ---
const player  = new Player(10, 8);
const villager = new NPC(VILLAGER_COL, VILLAGER_ROW, 'Villager', ["Hello, this is the world as we know. Theres nothing else so just accept it."]);
const horse    = new NPC(HORSE_COL, HORSE_ROW, 'Horse', ["Neighhh..."]);

// Single source of truth for all NPCs. Used for collision and interaction checks.
// Add new NPCs here and they are automatically covered everywhere.
const npcs = [villager, horse];

// Wire the interact button to the dialogue system.
// Passes the full npcs array so handleInteraction checks each one for proximity.
setInteractCallback(() => handleInteraction(player, npcs));

// Lookup table: maps a (col delta, row delta) string key to a direction name.
// Used to set player.direction when a new tile target is chosen.
const dirLookup = {
  '1,-1':  'right',
  '1,0':   'down',
  '1,1':   'downleft',
  '0,1':   'left',
  '0,-1':  'downright',
  '-1,1':  'upleft',
  '-1,0':  'up',
  '-1,-1': 'upright',
};

function update() {
  updateGamepadInput(player, dialogueState.isTalking);

  const dx   = player.targetX - player.x;
  const dy   = player.targetY - player.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist > player.speed) {
    // Still travelling toward target tile — advance pixel position
    player.x += (dx / dist) * player.speed;
    player.y += (dy / dist) * player.speed;
    player.moving = true;
  } else {
    // Arrived — snap to target and read new input
    player.x   = player.targetX;
    player.y   = player.targetY;
    player.col = player.targetCol;
    player.row = player.targetRow;
    player.moving = false;

    if (!dialogueState.isTalking) {
      let newCol = player.col;
      let newRow = player.row;

      // Map WASD key combos to isometric grid movement.
      // Two-key combos are checked first so diagonals take priority.
      if      (keys['w'] && keys['d']) { newCol--; newRow--; }
      else if (keys['w'] && keys['a']) { newCol--; newRow++; }
      else if (keys['s'] && keys['d']) { newCol++; newRow--; }
      else if (keys['s'] && keys['a']) { newCol++; newRow++; }
      else if (keys['w'])              { newCol--; }
      else if (keys['s'])              { newCol++; }
      else if (keys['a'])              { newRow++; }
      else if (keys['d'])              { newRow--; }

      if (newCol !== player.col || newRow !== player.row) {
        console.log(`at (${player.col}, ${player.col}) → trying (${newCol}, ${newRow})`);
        const inBounds   = newRow >= 0 && newRow < map.length &&
                           newCol >= 0 && newCol < map[newRow].length;
        const notWall    = (map[newRow]?.[newCol] !== 3 || newRow === 18 || newCol === 27) && newRow !== 1 && newCol !== 1;
        const notNpcTile = !npcs.some(npc => npc.col === newCol && npc.row === newRow);

        if (inBounds && notWall && notNpcTile) {
          // Set facing direction from the delta before committing the move
          const k = `${newCol - player.col},${newRow - player.row}`;
          if (dirLookup[k]) player.direction = dirLookup[k];

          player.targetCol = newCol;
          player.targetRow = newRow;
          const dest       = toScreen(newCol, newRow);
          player.targetX   = dest.x;
          player.targetY   = dest.y;
          player.moving    = true;
        }
      }
    }
  }

  // Advance the animation frame while moving; hold the idle frame when stopped
  if (player.moving) {
    player.frameTimer += 1;
    if (player.frameTimer >= player.frameDuration) {
      player.frameTimer   = 0;
      player.currentFrame = (player.currentFrame + 1) % PLAYER_SPRITE.framesPerDirection;
    }
  } else {
    player.currentFrame = 1;
    player.frameTimer   = 0;
  }

  updateCamera(player);
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  update();
  drawScene(ctx, player, villager, horse);
  requestAnimationFrame(loop);
}

// Start the game loop only after the tileset image has fully loaded
tileset.onload = () => requestAnimationFrame(loop);
