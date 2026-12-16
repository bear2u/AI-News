/* 스도쿠 규칙과 게임 상태. 브라우저에서는 PDT.sudoku, Node에서는 require로 쓴다. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).sudoku = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const SIZE = 9;
  const CELLS = SIZE * SIZE;

  function parse(text) {
    if (typeof text !== 'string' || text.length !== CELLS) {
      throw new Error('스도쿠 판은 81자여야 합니다');
    }
    return Array.from(text, (ch) => (ch >= '1' && ch <= '9' ? Number(ch) : 0));
  }

  const rowOf = (index) => Math.floor(index / SIZE);
  const colOf = (index) => index % SIZE;
  const boxOf = (index) => Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);

  /* 각 칸과 같은 줄, 같은 세로줄, 같은 상자에 있는 다른 칸들 */
  const PEERS = Array.from({ length: CELLS }, (_, index) => {
    const peers = [];
    for (let other = 0; other < CELLS; other += 1) {
      if (other === index) continue;
      if (
        rowOf(other) === rowOf(index) ||
        colOf(other) === colOf(index) ||
        boxOf(other) === boxOf(index)
      ) {
        peers.push(other);
      }
    }
    return peers;
  });

  function conflicts(grid) {
    const found = new Set();
    grid.forEach((value, index) => {
      if (value && PEERS[index].some((peer) => grid[peer] === value)) found.add(index);
    });
    return found;
  }

  function candidates(grid, index) {
    const used = new Set(PEERS[index].map((peer) => grid[peer]));
    const free = [];
    for (let value = 1; value <= SIZE; value += 1) if (!used.has(value)) free.push(value);
    return free;
  }

  /* 후보가 가장 적은 빈칸부터 채워 보며 해를 찾는다. onSolution이 false를 돌려주면 멈춘다. */
  function search(grid, onSolution) {
    let best = -1;
    let bestCandidates = null;
    for (let index = 0; index < CELLS; index += 1) {
      if (grid[index]) continue;
      const free = candidates(grid, index);
      if (free.length === 0) return true;
      if (!bestCandidates || free.length < bestCandidates.length) {
        best = index;
        bestCandidates = free;
      }
    }
    if (best === -1) return onSolution(grid);
    for (const value of bestCandidates) {
      grid[best] = value;
      const keepGoing = search(grid, onSolution);
      grid[best] = 0;
      if (!keepGoing) return false;
    }
    return true;
  }

  function countSolutions(grid, limit = 2) {
    if (conflicts(grid).size > 0) return 0;
    let count = 0;
    search(grid.slice(), () => {
      count += 1;
      return count < limit;
    });
    return count;
  }

  function solve(grid) {
    if (conflicts(grid).size > 0) return null;
    let solution = null;
    search(grid.slice(), (solved) => {
      solution = solved.slice();
      return false;
    });
    return solution;
  }

  /* 게임 상태는 바꾸지 않고 늘 새 객체를 돌려준다. */
  function createGame(givens) {
    return {
      givens: givens.slice(),
      values: givens.slice(),
      notes: Array.from({ length: CELLS }, () => new Set()),
    };
  }

  const isGiven = (game, index) => game.givens[index] !== 0;

  function setValue(game, index, value) {
    if (isGiven(game, index)) return game;
    const values = game.values.slice();
    values[index] = value;
    const notes = game.notes.map((cellNotes) => new Set(cellNotes));
    if (value) {
      notes[index].clear();
      PEERS[index].forEach((peer) => notes[peer].delete(value));
    }
    return { givens: game.givens, values, notes };
  }

  function toggleNote(game, index, value) {
    if (isGiven(game, index) || game.values[index]) return game;
    const notes = game.notes.map((cellNotes) => new Set(cellNotes));
    if (notes[index].has(value)) notes[index].delete(value);
    else notes[index].add(value);
    return { givens: game.givens, values: game.values, notes };
  }

  function isComplete(game) {
    return game.values.every(Boolean) && conflicts(game.values).size === 0;
  }

  return {
    SIZE,
    CELLS,
    PEERS,
    parse,
    conflicts,
    countSolutions,
    solve,
    createGame,
    isGiven,
    setValue,
    toggleNote,
    isComplete,
  };
});
