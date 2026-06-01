// Shared dialogue state. Exported as an object so all importers share
// a live reference — a plain exported boolean would be a stale copy.
export const dialogueState = { isTalking: false };

// DOM elements controlled by the dialogue system
const dialogueBox  = document.getElementById('dialogueBox');
const dialogueText = document.getElementById('dialogueText');

// Called when the player presses the interact button (registered via setInteractCallback).
// Accepts the full npcs array so it works for any number of NPCs without changes here.
//
// Behavior:
//   - If dialogue is already open: close it and resume movement.
//   - Otherwise: find the first NPC within one tile of the player and open their dialogue.
//     The loop stops on the first match so two close NPCs don't both trigger at once.
export function handleInteraction(player, npcs) {
  if (dialogueState.isTalking) {
    dialogueState.isTalking    = false;
    dialogueBox.style.display  = 'none';
    return;
  }

  for (const npc of npcs) {
    // Proximity check: player must be within one tile in both axes
    const colDiff = Math.abs(player.col - npc.col);
    const rowDiff = Math.abs(player.row - npc.row);

    if (colDiff <= 1 && rowDiff <= 1) {
      dialogueState.isTalking   = true;
      dialogueText.innerText    = npc.dialogueLines[0] ?? '...';
      dialogueBox.style.display = 'block';
      return; // stop after the first NPC in range
    }
  }
}
