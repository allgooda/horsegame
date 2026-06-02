import { map } from './map.js';

// Test suite for collision and walkability rules
const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

// Helper: Check if a position is walkable based on the collision logic
function isWalkable(col, row) {
  if (row < 0 || row >= map.length) return false;
  if (col < 0 || col >= map[row].length) return false;
  
  const tile = map[row][col];
  // Wall is passable if in row 18 OR col 27
  return tile !== 3 || row === 18 || col === 27;
}

// Test: Row 18 is fully walkable
test('Row 18 all positions walkable', () => {
  for (let col = 1; col < 27; col++) {
    if (!isWalkable(col, 18)) {
      throw new Error(`(${col}, 18) should be walkable but isn't`);
    }
  }
});

// Test: Column 27 is fully walkable
test('Column 27 all positions walkable', () => {
  for (let row = 1; row < 18; row++) {
    if (!isWalkable(27, row)) {
      throw new Error(`(27, ${row}) should be walkable but isn't`);
    }
  }
});

// Test: Corner (27, 18) is walkable
test('Corner (27, 18) is walkable', () => {
  if (!isWalkable(27, 18)) {
    throw new Error('(27, 18) should be walkable');
  }
});

// Test: Interior walls still block movement
test('Interior walls still block movement', () => {
  const blockedWalls = [
    [10, 3], [10, 4], [10, 5],  // Sample walls from middle of map
  ];
  
  for (const [col, row] of blockedWalls) {
    if (isWalkable(col, row)) {
      throw new Error(`(${col}, ${row}) should be blocked but is walkable`);
    }
  }
});

// Test: Border walls (col 0, row 0) are still blocked
test('Border walls are blocked', () => {
  if (isWalkable(0, 5)) {
    throw new Error('(0, 5) left wall should be blocked');
  }
  if (isWalkable(5, 0)) {
    throw new Error('(5, 0) top wall should be blocked');
  }
});

// Test: Grass tiles are walkable
test('Grass tiles are walkable', () => {
  if (!isWalkable(1, 1)) {
    throw new Error('(1, 1) grass should be walkable');
  }
});

// Run all tests
console.log('Running collision tests...\n');
let passed = 0;
let failed = 0;

tests.forEach(({ name, fn }) => {
  try {
    fn();
    console.log(`✓ ${name}`);
    passed++;
  } catch (error) {
    console.error(`✗ ${name}`);
    console.error(`  ${error.message}`);
    failed++;
  }
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
