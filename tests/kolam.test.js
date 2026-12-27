// Zero-dependency logic test suite for Kolam circuit generation, Diya checkpoints,
// locked anchor tiles, per-level timers, hints, and star scoring.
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

// 4. Stress-test 900 generated boards (3 sizes x 3 modes x 100 trials).
for (const mode of ['easy', 'medium', 'hard']) {
  for (const n of [3, 4, 5]) {
    for (let trial = 0; trial < 100; trial++) {
      const board = Kolam.create(n, { mode });
      assert.equal(board.tiles.length, n * n);
      assert.equal(board.solution.length, n * n);
      assert.ok(board.checkpoints.length >= 1, `Expected >=1 Diya checkpoint for n=${n}, mode=${mode}`);
      for (const li of board.locked) {
        assert.equal(board.tiles[li], board.solution[li], 'Locked tile must start solved');
        assert.ok(!board.checkpoints.includes(li), 'Locked tile must not overlap a checkpoint');
      }
      assert.equal(
        Kolam.trace(board.tiles, n, board.checkpoints).solved,
        false,
        `Board n=${n} mode=${mode} started solved`
      );
      assert.equal(
        Kolam.trace(board.solution, n, board.checkpoints).solved,
        true,
        `Solution n=${n} mode=${mode} must light all checkpoints and reach pot`
      );

      // Level timer scaling checks.
      const timer = Kolam.levelTimer(n, board.par, mode);
      if (mode === 'easy') assert.equal(timer, 0);
      else assert.ok(timer >= 40 && timer <= 300, `Unexpected levelTimer=${timer} for n=${n} par=${board.par} mode=${mode}`);

      // Solving strictly via hint() must never touch locked tiles and must converge within par+safety.
      const work = [...board.tiles];
      let steps = 0;
      while (!Kolam.trace(work, n, board.checkpoints).solved) {
        const idx = Kolam.hint(work, board.solution, board.pathIndices, board.locked);
        assert.ok(idx >= 0 && idx < n * n, `Hint returned invalid index ${idx}`);
        assert.ok(!board.locked.includes(idx), 'Hint must never return a locked tile');
        work[idx] = Kolam.rotate(work[idx]);
        steps++;
        assert.ok(steps <= board.par + 2, `Hint solver exceeded par bound (${steps} > ${board.par}) for n=${n} mode=${mode}`);
      }
    }
  }
}

console.log('PASS: Kolam tests (900 boards across 3x3/4x4/5x5 x easy/medium/hard, Diyas, locks, timers, hints)');
