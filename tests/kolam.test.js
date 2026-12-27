// Zero-dependency logic test suite for Kolam circuit generation, tracing, hints, and scoring.
// Run with: node tests/kolam.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'kolam.js'), 'utf8');
const Kolam = new Function(`${source}\nreturn Kolam;`)();

// 1. Rotation wraps around cleanly every 4 turns.
for (let mask = 0; mask < 16; mask++) {
  let m = mask;
  for (let k = 0; k < 4; k++) m = Kolam.rotate(m);
  assert.equal(m, mask, `4 clockwise rotations must restore mask ${mask}`);
}

// 2. minTurns returns exact distance in [0..3].
assert.equal(Kolam.minTurns(1, 1), 0);
assert.equal(Kolam.minTurns(1, 2), 1);
assert.equal(Kolam.minTurns(1, 4), 2);
assert.equal(Kolam.minTurns(1, 8), 3);

// 3. Star rating scales fairly around par.
assert.equal(Kolam.stars(10, 10), 3);
assert.equal(Kolam.stars(12, 10), 3);
assert.equal(Kolam.stars(15, 10), 2);
assert.equal(Kolam.stars(30, 10), 1);

// 4. Generated boards across all 3 shrine sizes (3x3, 4x4, 5x5).
for (const n of [3, 4, 5]) {
  for (let trial = 0; trial < 200; trial++) {
    const board = Kolam.create(n);
    assert.equal(board.tiles.length, n * n);
    assert.equal(board.solution.length, n * n);
    assert.equal(board.initial.length, n * n);
    assert.equal(Kolam.trace(board.tiles, n).solved, false, `Board n=${n} started solved`);
    assert.equal(Kolam.trace(board.solution, n).solved, true, `Solution n=${n} must be solvable`);

    // Solving strictly via hint() must converge to a solved state.
    const work = [...board.tiles];
    let steps = 0;
    while (!Kolam.trace(work, n).solved) {
      const idx = Kolam.hint(work, board.solution, board.pathIndices);
      assert.ok(idx >= 0 && idx < n * n, `Hint returned invalid index ${idx} for n=${n}`);
      work[idx] = Kolam.rotate(work[idx]);
      steps++;
      assert.ok(steps <= n * n * 4, `Hint solver exceeded step bound for n=${n}`);
    }
    assert.ok(board.par >= 3, `Par must be >= 3 for n=${n}`);
  }
}

console.log('PASS: Kolam tests (rotations, minTurns, stars, 600 generated boards across 3x3/4x4/5x5)');
