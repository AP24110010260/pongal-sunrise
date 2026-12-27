// Kolam circuit logic. Sides are bits: 1 up, 2 right, 4 down, 8 left.
const Kolam = (() => {
  const STEPS = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]];
  const rotate = (m) => ((m << 1) | (m >> 3)) & 15;
  const DISTRACTORS_SMALL = [3, 5, 7];
  const DISTRACTORS_LARGE = [3, 5, 3, 7, 7, 15];

  function minTurns(from, to) {
    let cur = from;
    for (let k = 0; k < 4; k++) {
      if (cur === to) return k;
      cur = rotate(cur);
    }
    return 0;
  }

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Generate a winding non-self-intersecting path from (0,0) to (n-1,n-1).
  function carvePath(n, minLen) {
    let best = [];
    for (let attempt = 0; attempt < 250; attempt++) {
      const path = [[0, 0]];
      let [x, y] = path[0];
      while (x !== n - 1 || y !== n - 1) {
        const options = shuffle(
          STEPS.map(([, dx, dy]) => [x + dx, y + dy]).filter(
            ([a, b]) =>
              a >= 0 && b >= 0 && a < n && b < n && !path.some(([c, d]) => c === a && d === b)
          )
        );
        if (!options.length) break;
        [x, y] = options[0];
        path.push([x, y]);
      }
      if (path.at(-1).join() === `${n - 1},${n - 1}`) {
        if (path.length >= minLen) return path;
        if (path.length > best.length) best = path;
      }
    }
    return best;
  }

  // Build a guaranteed-solvable board with winding paths, Diya checkpoints, and locked anchor tiles.
  function create(n, opts = {}) {
    const mode = opts.mode || 'medium';
    const targetLen = n === 3 ? 7 : n === 4 ? 10 : 14;
    const path = carvePath(n, targetLen);

    const pool = n >= 4 ? DISTRACTORS_LARGE : DISTRACTORS_SMALL;
    const solution = Array.from(
      { length: n * n },
      () => pool[Math.floor(Math.random() * pool.length)]
    );
    const pathIndices = [];
    path.forEach(([x, y], i) => {
      const from = path[i - 1] || [-1, 0];
      const to = path[i + 1] || [n, n - 1];
      const idx = y * n + x;
      pathIndices.push(idx);
      solution[idx] = STEPS.reduce(
        (mask, [bit, dx, dy]) =>
          [from, to].some(([a, b]) => a === x + dx && b === y + dy) ? mask | bit : mask,
        0
      );
    });

    // Place Diya checkpoints along the true path (interior tiles so they are never trivial start/exit).
    const interior = pathIndices.slice(1, -1);
    const desiredDiyas =
      n === 3 ? 1 : n === 4 ? (mode === 'easy' ? 1 : 2) : (mode === 'easy' ? 2 : 3);
    const checkpoints = [];
    if (interior.length > 0) {
      const count = Math.min(desiredDiyas, interior.length);
      for (let i = 0; i < count; i++) {
        const pos = Math.floor(((i + 0.5) * interior.length) / count);
        const idx = interior[pos];
        if (!checkpoints.includes(idx)) checkpoints.push(idx);
      }
    }
    const cpSet = new Set(checkpoints);

    // Select locked anchor tiles (interior path tiles that are not checkpoints).
    const lockCount =
      n === 3 ? 0 : n === 4 ? (mode === 'easy' ? 0 : 1) : (mode === 'easy' ? 1 : 2);
    const lockCandidates = shuffle(interior.filter((idx) => !cpSet.has(idx)));
    const locked = new Set(lockCandidates.slice(0, Math.min(lockCount, lockCandidates.length)));

    const unlockedPath = pathIndices.filter((idx) => !locked.has(idx));
    let tiles;
    let par = 0;
    let attempts = 0;
    do {
      tiles = solution.map((m, idx) => {
        if (locked.has(idx)) return m; // locked tiles stay fixed at their solution orientation
        let out = m;
        const turns = Math.floor(Math.random() * 4);
        for (let k = turns; k > 0; k--) out = rotate(out);
        return out;
      });
      par = unlockedPath.reduce((sum, idx) => sum + minTurns(tiles[idx], solution[idx]), 0);
      attempts++;
      const scrambled = unlockedPath.filter((idx) => minTurns(tiles[idx], solution[idx]) > 0).length;
      const minScrambled = Math.min(unlockedPath.length - 1, Math.max(4, n + (mode === 'hard' ? 1 : 0)));
      if (!trace(tiles, n, checkpoints).solved && scrambled >= minScrambled) {
        break;
      }
    } while (attempts < 60);

    // Final safety guarantee: never start solved.
    if (trace(tiles, n, checkpoints).solved) {
      const fixIdx = unlockedPath[0] ?? 0;
      tiles[fixIdx] = rotate(tiles[fixIdx]);
      par = unlockedPath.reduce((sum, idx) => sum + minTurns(tiles[idx], solution[idx]), 0);
    }

    return {
      tiles,
      initial: [...tiles],
      solution,
      pathIndices,
      checkpoints,
      locked: [...locked],
      par: Math.max(par, 4),
    };
  }

  // Cells reached by light entering the top-left tile from the left.
  // When checkpoints are provided, EVERY checkpoint diya must also be lit to solve.
  function trace(tiles, n, checkpoints = []) {
    const lit = new Set();
    const order = [];
    const queue = tiles[0] & 8 ? [0] : [];
    while (queue.length) {
      const i = queue.shift();
      if (lit.has(i)) continue;
      lit.add(i);
      order.push(i);
      for (const [bit, dx, dy, back] of STEPS) {
        const x = (i % n) + dx;
        const y = Math.floor(i / n) + dy;
        const next = y * n + x;
        if (tiles[i] & bit && x >= 0 && y >= 0 && x < n && y < n && tiles[next] & back) {
          queue.push(next);
        }
      }
    }
    const exit = n * n - 1;
    const diyasLit = checkpoints.filter((idx) => lit.has(idx)).length;
    const allDiyas = diyasLit === checkpoints.length;
    const solved = lit.has(exit) && (tiles[exit] & 2) !== 0 && allDiyas;
    return { lit, order, diyasLit, solved };
  }

  // Find the first unlocked path tile needing rotation.
  function hint(tiles, solution, pathIndices, locked = []) {
    const lockSet = new Set(locked);
    for (const idx of pathIndices) {
      if (lockSet.has(idx)) continue;
      if (minTurns(tiles[idx], solution[idx]) > 0) return idx;
    }
    return -1;
  }

  // Compute 1..3 stars relative to par turns.
  function stars(turns, par) {
    if (turns <= Math.ceil(par * 1.25)) return 3;
    if (turns <= Math.ceil(par * 1.85)) return 2;
    return 1;
  }

  // Balanced per-level countdown timer (in seconds) scaled from board size & par.
  function levelTimer(n, par, mode) {
    if (mode === 'easy') return 0; // untimed cozy play
    if (mode === 'hard') return Math.round(24 + n * 8 + par * 1.7);
    return Math.round(36 + n * 12 + par * 2.5);
  }

  return { create, rotate, trace, hint, minTurns, stars, levelTimer };
})();
