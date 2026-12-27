// Kolam circuit logic. Sides are bits: 1 up, 2 right, 4 down, 8 left.
const Kolam = (() => {
  const STEPS = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]];
  const rotate = (m) => ((m << 1) | (m >> 3)) & 15;
  const DISTRACTORS_SMALL = [3, 5];
  const DISTRACTORS_LARGE = [3, 5, 3, 5, 7];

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

  // Build a guaranteed-solvable board that never starts solved.
  function create(n) {
    let path;
    const minLen = n === 3 ? 6 : n * 2;
    do {
      path = [[0, 0]];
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
    } while (path.at(-1).join() !== `${n - 1},${n - 1}` || path.length < minLen);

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

    let tiles;
    let par = 0;
    let attempts = 0;
    do {
      tiles = solution.map((m) => {
        let out = m;
        for (let k = Math.floor(Math.random() * 4); k > 0; k--) out = rotate(out);
        return out;
      });
      par = pathIndices.reduce((sum, idx) => sum + minTurns(tiles[idx], solution[idx]), 0);
      attempts++;
      const scrambled = pathIndices.filter((idx) => minTurns(tiles[idx], solution[idx]) > 0).length;
      if (!trace(tiles, n).solved && scrambled >= Math.min(pathIndices.length - 1, Math.max(3, n))) {
        break;
      }
    } while (attempts < 40);

    // Final safety: if somehow still solved, rotate the start tile once.
    if (trace(tiles, n).solved) {
      tiles[0] = rotate(tiles[0]);
      par = pathIndices.reduce((sum, idx) => sum + minTurns(tiles[idx], solution[idx]), 0);
    }

    return {
      tiles,
      initial: [...tiles],
      solution,
      pathIndices,
      par: Math.max(par, 3),
    };
  }

  // Cells reached by light entering the top-left tile from the left.
  function trace(tiles, n) {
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
    const solved = lit.has(exit) && (tiles[exit] & 2) !== 0;
    return { lit, order, solved };
  }

  // Find the first path tile needing rotation (preferring one nearest the lit frontier).
  function hint(tiles, solution, pathIndices) {
    for (const idx of pathIndices) {
      if (minTurns(tiles[idx], solution[idx]) > 0) return idx;
    }
    return -1;
  }

  // Compute 1..3 stars relative to par turns.
  function stars(turns, par) {
    if (turns <= Math.ceil(par * 1.25)) return 3;
    if (turns <= Math.ceil(par * 1.9)) return 2;
    return 1;
  }

  return { create, rotate, trace, hint, minTurns, stars };
})();
