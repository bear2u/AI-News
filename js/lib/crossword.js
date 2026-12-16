/* 가로세로 낱말 격자. 한 칸에 한 음절이 들어간다. 브라우저에서는 PDT.crossword. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).crossword = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const keyOf = (row, col) => `${row},${col}`;
  const STEP = { across: [0, 1], down: [1, 0] };

  function positionsOf(entry) {
    const [rowStep, colStep] = STEP[entry.direction];
    return Array.from(entry.answer, (char, offset) => ({
      row: entry.row + rowStep * offset,
      col: entry.col + colStep * offset,
      char,
    }));
  }

  function placeEntries(entries) {
    const byKey = new Map();
    entries.forEach((entry, entryIndex) => {
      positionsOf(entry).forEach(({ row, col, char }) => {
        if (row < 0 || col < 0) throw new Error(`좌표가 격자 밖입니다: ${entry.answer}`);
        const key = keyOf(row, col);
        if (!byKey.has(key)) {
          byKey.set(key, { row, col, char, key, number: null, entries: { across: null, down: null } });
        }
        const cell = byKey.get(key);
        if (cell.char !== char) {
          throw new Error(`${key} 칸의 음절이 다릅니다: ${cell.char} / ${char}`);
        }
        if (cell.entries[entry.direction] !== null) {
          throw new Error(`${key} 칸에서 같은 방향 낱말이 겹칩니다: ${entry.answer}`);
        }
        cell.entries[entry.direction] = entryIndex;
      });
    });
    return byKey;
  }

  /* 한 방향으로 이어진 칸 묶음은 반드시 낱말 하나와 정확히 같아야 한다. */
  function assertNoStrayRuns(byKey, entries) {
    Object.entries(STEP).forEach(([direction, [rowStep, colStep]]) => {
      byKey.forEach((cell) => {
        if (byKey.has(keyOf(cell.row - rowStep, cell.col - colStep))) return;
        let length = 1;
        while (byKey.has(keyOf(cell.row + rowStep * length, cell.col + colStep * length))) {
          length += 1;
        }
        if (length === 1) return;
        const entry = entries[cell.entries[direction]];
        const matches =
          entry && entry.row === cell.row && entry.col === cell.col && entry.answer.length === length;
        if (!matches) {
          throw new Error(`${cell.key} 칸에서 낱말이 아닌 이웃 칸 묶음이 생깁니다 (${direction})`);
        }
      });
    });
  }

  function numberEntries(cells, entries) {
    let next = 1;
    cells.forEach((cell) => {
      const starting = entries.filter((entry) => entry.row === cell.row && entry.col === cell.col);
      if (starting.length === 0) return;
      cell.number = next;
      starting.forEach((entry) => {
        entry.number = next;
      });
      next += 1;
    });
  }

  function buildGrid(sourceEntries) {
    const entries = sourceEntries.map((entry) => ({ ...entry, number: null }));
    const byKey = placeEntries(entries);
    assertNoStrayRuns(byKey, entries);
    const cells = [...byKey.values()].sort((a, b) => a.row - b.row || a.col - b.col);
    numberEntries(cells, entries);
    entries.forEach((entry) => {
      entry.keys = positionsOf(entry).map(({ row, col }) => keyOf(row, col));
    });
    return {
      rows: Math.max(...cells.map((cell) => cell.row)) + 1,
      cols: Math.max(...cells.map((cell) => cell.col)) + 1,
      cells,
      byKey,
      entries,
    };
  }

  const cellAt = (grid, row, col) => grid.byKey.get(keyOf(row, col)) || null;

  function check(grid, filled) {
    const result = { correct: [], wrong: [], empty: [], complete: false };
    grid.cells.forEach((cell) => {
      const typed = filled[cell.key];
      if (!typed) result.empty.push(cell.key);
      else if (typed === cell.char) result.correct.push(cell.key);
      else result.wrong.push(cell.key);
    });
    result.complete = result.correct.length === grid.cells.length;
    return result;
  }

  /* 교차 칸을 따라가며 첫 낱말에서 모든 낱말에 닿는지 본다. */
  function isConnected(grid) {
    const reached = new Set([0]);
    const queue = [0];
    while (queue.length > 0) {
      const entry = grid.entries[queue.shift()];
      entry.keys.forEach((key) => {
        Object.values(grid.byKey.get(key).entries).forEach((other) => {
          if (other !== null && !reached.has(other)) {
            reached.add(other);
            queue.push(other);
          }
        });
      });
    }
    return reached.size === grid.entries.length;
  }

  const isSyllable = (char) => char >= '가' && char <= '힣';

  /* 낱말 입력란의 글을 그 낱말의 칸에 차례로 넣는다. 조합 중인 낱자는 건너뛰고,
   * 앞서 쓴 길이(previousLength)보다 짧아지면 지워진 자리의 칸을 비운다. */
  function typeAnswer(grid, filled, entryIndex, text, previousLength) {
    const { keys } = grid.entries[entryIndex];
    const next = { ...filled };
    const chars = Array.from(text).slice(0, keys.length);
    keys.forEach((key, position) => {
      if (position < chars.length) {
        if (isSyllable(chars[position])) next[key] = chars[position];
        else delete next[key];
      } else if (position < previousLength) {
        delete next[key];
      }
    });
    return next;
  }

  function entryText(grid, filled, entryIndex) {
    const chars = [];
    for (const key of grid.entries[entryIndex].keys) {
      if (!filled[key]) break;
      chars.push(filled[key]);
    }
    return chars.join('');
  }

  const isEntrySolved = (grid, filled, entryIndex) =>
    grid.entries[entryIndex].keys.every((key) => filled[key] === grid.byKey.get(key).char);

  return {
    buildGrid,
    cellAt,
    keyOf,
    check,
    isConnected,
    typeAnswer,
    entryText,
    isEntrySolved,
  };
});
