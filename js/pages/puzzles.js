/* 퍼즐 화면: 스도쿠(메모), 가로세로 낱말, 뉴스 퀴즈. 규칙과 채점은 js/lib에 있다. */
(function (root) {
  const { h, icon, articleUrl } = root.PDT.dom;
  const { issue, puzzles, chrome, sudoku, crossword, quiz } = root.PDT;

  function statusLine() {
    const node = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
    return {
      node,
      set(message, tone) {
        node.textContent = message;
        node.dataset.tone = tone || '';
      },
    };
  }

  /* ---------- 스도쿠 ---------- */

  function sudokuPanel() {
    const givens = sudoku.parse(puzzles.sudoku.givens);
    let game = sudoku.createGame(givens);
    let selected = givens.findIndex((value) => value === 0);
    let notesMode = false;
    const status = statusLine();

    const cells = [];
    const board = h(
      'div',
      { class: 'sudoku', role: 'grid', 'aria-label': '스도쿠 판. 화살표로 칸을 옮기고 숫자를 누릅니다.' },
      Array.from({ length: sudoku.SIZE }, (_, row) =>
        h(
          'div',
          { class: 'sudoku__row', role: 'row' },
          Array.from({ length: sudoku.SIZE }, (_, col) => {
            const index = row * sudoku.SIZE + col;
            const cell = h('button', {
              class: 'sudoku__cell',
              type: 'button',
              role: 'gridcell',
              'data-given': String(sudoku.isGiven(game, index)),
              on: { click: () => select(index) },
            });
            cells.push(cell);
            return cell;
          })
        )
      )
    );

    const digitButtons = Array.from({ length: sudoku.SIZE }, (_, offset) =>
      h('button', { class: 'btn', type: 'button', on: { click: () => enter(offset + 1) } }, String(offset + 1))
    );
    const notesButton = h(
      'button',
      { class: 'btn', type: 'button', 'aria-pressed': 'false', on: { click: () => toggleNotes() } },
      icon('pencil'),
      '메모'
    );
    const eraseButton = h('button', { class: 'btn', type: 'button', on: { click: () => enter(0) } }, icon('eraser'), '지우기');
    const resetButton = h('button', { class: 'btn btn--quiet', type: 'button', on: { click: () => reset() } }, icon('rotate-ccw'), '처음부터');

    function describe(index) {
      const place = `${Math.floor(index / sudoku.SIZE) + 1}행 ${(index % sudoku.SIZE) + 1}열`;
      const value = game.values[index];
      if (value) return `${place}, ${value}${sudoku.isGiven(game, index) ? ', 주어진 숫자' : ''}`;
      const notes = [...game.notes[index]].sort();
      return notes.length ? `${place}, 빈칸, 메모 ${notes.join(' ')}` : `${place}, 빈칸`;
    }

    function cellContent(index) {
      const value = game.values[index];
      if (value) return [String(value)];
      if (game.notes[index].size === 0) return [];
      return [
        h(
          'span',
          { class: 'sudoku__notes', 'aria-hidden': 'true' },
          Array.from({ length: sudoku.SIZE }, (_, offset) => h('span', null, game.notes[index].has(offset + 1) ? String(offset + 1) : ''))
        ),
      ];
    }

    function render() {
      const conflicts = sudoku.conflicts(game.values);
      const peers = new Set(sudoku.PEERS[selected]);
      const selectedValue = game.values[selected];
      cells.forEach((cell, index) => {
        cell.replaceChildren(...cellContent(index));
        cell.setAttribute('aria-label', describe(index));
        cell.setAttribute('aria-selected', String(index === selected));
        cell.tabIndex = index === selected ? 0 : -1;
        cell.dataset.peer = String(peers.has(index));
        cell.dataset.same = String(Boolean(selectedValue) && index !== selected && game.values[index] === selectedValue);
        cell.dataset.conflict = String(conflicts.has(index));
      });

      digitButtons.forEach((button, offset) => {
        const digit = offset + 1;
        const placed = game.values.filter((value) => value === digit).length;
        button.disabled = !notesMode && placed >= sudoku.SIZE;
        button.setAttribute('aria-label', notesMode ? `메모 ${digit}` : `숫자 ${digit}`);
      });
      eraseButton.disabled = sudoku.isGiven(game, selected);
      notesButton.setAttribute('aria-pressed', String(notesMode));

      const blanks = game.values.filter((value) => !value).length;
      if (sudoku.isComplete(game)) status.set('완성했습니다. 모든 줄과 상자가 맞습니다.', 'done');
      else if (conflicts.size > 0) status.set(`겹치는 숫자가 ${conflicts.size}칸 있습니다. 물결 밑줄로 표시했습니다.`, 'alert');
      else status.set(`빈칸 ${blanks}개 남았습니다.${notesMode ? ' 메모 쓰는 중입니다.' : ''}`);
    }

    function select(index) {
      selected = index;
      render();
      cells[index].focus();
    }

    function enter(digit) {
      if (sudoku.isGiven(game, selected)) return;
      if (digit === 0) {
        game = sudoku.setValue(game, selected, 0);
        if (game.notes[selected].size > 0) {
          [...game.notes[selected]].forEach((note) => {
            game = sudoku.toggleNote(game, selected, note);
          });
        }
      } else if (notesMode) {
        game = sudoku.toggleNote(game, selected, digit);
      } else {
        game = sudoku.setValue(game, selected, game.values[selected] === digit ? 0 : digit);
      }
      render();
    }

    function toggleNotes() {
      notesMode = !notesMode;
      render();
    }

    function reset() {
      game = sudoku.createGame(givens);
      notesMode = false;
      selected = givens.findIndex((value) => value === 0);
      render();
    }

    const MOVES = { ArrowUp: -sudoku.SIZE, ArrowDown: sudoku.SIZE, ArrowLeft: -1, ArrowRight: 1 };
    board.addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key in MOVES) {
        const step = MOVES[event.key];
        const next = selected + step;
        const sameRow = Math.floor(next / sudoku.SIZE) === Math.floor(selected / sudoku.SIZE);
        if (next >= 0 && next < sudoku.CELLS && (Math.abs(step) !== 1 || sameRow)) select(next);
        event.preventDefault();
      } else if (event.key >= '1' && event.key <= '9') {
        enter(Number(event.key));
        event.preventDefault();
      } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
        enter(0);
        event.preventDefault();
      } else if (event.key === 'n' || event.key === 'N' || event.key === 'ㅜ') {
        toggleNotes();
        event.preventDefault();
      }
    });

    render();

    return h(
      'div',
      null,
      h(
        'div',
        { class: 'panel__head' },
        h('h2', { class: 'panel__title' }, `스도쿠 · 난이도 ${puzzles.sudoku.level}`),
        h('p', { class: 'panel__rule' }, '가로줄, 세로줄, 굵은 선 상자(3×3)마다 1부터 9까지 한 번씩만 들어갑니다. 답은 하나입니다.')
      ),
      h(
        'div',
        { class: 'board board--split' },
        board,
        h(
          'div',
          { class: 'board__side' },
          h(
            'div',
            { class: 'pad' },
            h('div', { class: 'pad__digits', role: 'group', 'aria-label': '숫자 넣기' }, digitButtons),
            h('div', { class: 'pad__tools' }, notesButton, eraseButton, resetButton)
          ),
          status.node,
          h(
            'p',
            { class: 'keys' },
            h('span', { class: 'keys__keyboard' }, '자판: 화살표로 칸 이동, 숫자 1~9로 입력, 백스페이스로 지우기, N으로 메모 켜고 끄기. '),
            '메모를 켜면 한 칸에 후보 숫자를 여러 개 적어 둘 수 있고, 숫자를 넣으면 같은 줄과 상자의 메모에서 그 숫자가 지워집니다.'
          )
        )
      )
    );
  }

  /* ---------- 가로세로 낱말 ---------- */

  function crosswordPanel() {
    const grid = crossword.buildGrid(puzzles.crossword.entries);
    const LABEL = { across: '가로', down: '세로' };
    let filled = {};
    let active = 0;
    let typedLength = 0;
    let wrong = new Set();
    let solved = new Set();
    const status = statusLine();

    const cellNodes = new Map();
    const letterNodes = new Map();
    const board = h(
      'div',
      { class: 'xw', role: 'group', 'aria-label': '가로세로 낱말 판', vars: { '--xw-cols': String(grid.cols) } },
      grid.cells.map((cell) => {
        const letter = h('span', null);
        const node = h(
          'button',
          {
            class: 'xw__cell',
            type: 'button',
            vars: { '--row': String(cell.row + 1), '--col': String(cell.col + 1) },
            on: { click: () => pickCell(cell) },
          },
          cell.number ? h('span', { class: 'xw__number', 'aria-hidden': 'true' }, String(cell.number)) : null,
          letter
        );
        cellNodes.set(cell.key, node);
        letterNodes.set(cell.key, letter);
        return node;
      })
    );

    const answerLabel = h('label', { class: 'answer__label', for: 'xw-answer' });
    const answerClue = h('p', { class: 'answer__clue', id: 'xw-clue' });
    const input = h('input', {
      class: 'answer__input',
      id: 'xw-answer',
      type: 'text',
      lang: 'ko',
      autocomplete: 'off',
      autocapitalize: 'off',
      autocorrect: 'off',
      spellcheck: 'false',
      enterkeyhint: 'next',
      'aria-describedby': 'xw-clue',
    });

    const clueButtons = grid.entries.map((entry, index) =>
      h(
        'button',
        { class: 'clue', type: 'button', 'aria-pressed': 'false', on: { click: () => activate(index, true) } },
        h('span', { class: 'clue__number' }, String(entry.number)),
        h('span', { class: 'clue__text' }, entry.clue),
        h(
          'span',
          { class: 'clue__length' },
          h('span', { class: 'clue__done' }, icon('check'), '맞힘'),
          `${entry.answer.length}글자`
        )
      )
    );

    function clueList(direction) {
      const items = grid.entries
        .map((entry, index) => ({ entry, index }))
        .filter(({ entry }) => entry.direction === direction)
        .sort((a, b) => a.entry.number - b.entry.number);
      return h(
        'section',
        { 'aria-labelledby': `clues-${direction}` },
        h('h3', { class: 'clues__title', id: `clues-${direction}` }, `${LABEL[direction]} 열쇠`),
        h('ul', null, items.map(({ index }) => h('li', null, clueButtons[index])))
      );
    }

    function render() {
      const entry = grid.entries[active];
      const activeKeys = new Set(entry.keys);
      const cursorKey = entry.keys.find((key) => !filled[key]);
      grid.cells.forEach((cell) => {
        const node = cellNodes.get(cell.key);
        const typed = filled[cell.key] || '';
        letterNodes.get(cell.key).textContent = typed;
        node.dataset.active = String(activeKeys.has(cell.key));
        node.dataset.cursor = String(cell.key === cursorKey);
        node.dataset.result = wrong.has(cell.key) ? 'wrong' : '';
        const place = `${cell.row + 1}행 ${cell.col + 1}열`;
        node.setAttribute('aria-label', `${place}, ${typed || '빈칸'}${wrong.has(cell.key) ? ', 틀림' : ''}`);
      });
      clueButtons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(index === active));
        button.dataset.solved = String(solved.has(index));
      });
      answerLabel.textContent = `${entry.number}번 ${LABEL[entry.direction]} · ${entry.answer.length}글자`;
      answerClue.textContent = entry.clue;
      input.placeholder = '○'.repeat(entry.answer.length);
    }

    function activate(index, focusInput) {
      active = index;
      const text = crossword.entryText(grid, filled, active);
      input.value = text;
      typedLength = Array.from(text).length;
      render();
      if (focusInput) {
        input.focus();
        /* 이미 채워진 글자를 모두 골라 두어, 낱말을 처음부터 다시 쓰면 바뀌게 한다. */
        input.select();
      }
    }

    function pickCell(cell) {
      const { across, down } = cell.entries;
      let next = across !== null ? across : down;
      if (active === across && down !== null) next = down;
      activate(next, true);
    }

    function readInput() {
      const length = grid.entries[active].answer.length;
      filled = crossword.typeAnswer(grid, filled, active, input.value, typedLength);
      typedLength = Math.min(Array.from(input.value).length, length);
      grid.entries[active].keys.forEach((key) => wrong.delete(key));
      solved = new Set();
      render();
    }

    /* 조합이 끝난 뒤에만 입력란 글자 수를 낱말 길이에 맞춘다. 조합 중에는 값을 건드리지 않는다. */
    function trimInput() {
      const length = grid.entries[active].answer.length;
      const chars = Array.from(input.value);
      if (chars.length > length) input.value = chars.slice(0, length).join('');
    }

    input.addEventListener('input', (event) => {
      readInput();
      if (!event.isComposing) trimInput();
    });
    input.addEventListener('compositionend', () => {
      readInput();
      trimInput();
    });
    input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      activate((active + 1) % grid.entries.length, true);
    });

    function grade() {
      const result = crossword.check(grid, filled);
      wrong = new Set(result.wrong);
      solved = new Set(grid.entries.map((_, index) => index).filter((index) => crossword.isEntrySolved(grid, filled, index)));
      render();
      if (result.complete) {
        status.set(`낱말 ${grid.entries.length}개를 모두 맞혔습니다.`, 'done');
      } else if (result.wrong.length > 0) {
        status.set(`낱말 ${grid.entries.length}개 가운데 ${solved.size}개를 맞혔습니다. 틀린 칸 ${result.wrong.length}개에 표시했습니다.`, 'alert');
      } else {
        status.set(`낱말 ${grid.entries.length}개 가운데 ${solved.size}개를 맞혔습니다. 빈칸 ${result.empty.length}개가 남았습니다.`);
      }
    }

    function clearAll() {
      filled = {};
      wrong = new Set();
      solved = new Set();
      status.set('판을 비웠습니다.');
      activate(0, false);
    }

    activate(0, false);
    status.set('칸이나 열쇠를 고른 뒤 아래 입력란에 낱말을 씁니다.');

    return h(
      'div',
      null,
      h(
        'div',
        { class: 'panel__head' },
        h('h2', { class: 'panel__title' }, '가로세로 낱말'),
        h('p', { class: 'panel__rule' }, '한 칸에 한 글자가 들어갑니다. 답은 모두 오늘 기사에 나온 낱말입니다.')
      ),
      h(
        'div',
        { class: 'board board--split' },
        h(
          'div',
          { class: 'board__side' },
          board,
          h('div', { class: 'answer' }, answerLabel, answerClue, input),
          h(
            'div',
            { class: 'pad__tools' },
            h('button', { class: 'btn btn--primary', type: 'button', on: { click: grade } }, icon('check'), '채점'),
            h('button', { class: 'btn btn--quiet', type: 'button', on: { click: clearAll } }, icon('rotate-ccw'), '모두 지우기')
          ),
          status.node
        ),
        h('div', { class: 'clues' }, clueList('across'), clueList('down'))
      )
    );
  }

  /* ---------- 뉴스 퀴즈 ---------- */

  function quizPanel() {
    const { questions } = puzzles.quiz;
    let answers = {};
    const list = h('div', { class: 'quiz' });

    function choiceMark(result, choiceIndex) {
      if (result.chosen === null) return null;
      if (choiceIndex === result.answer) return { mark: 'answer', node: h('span', { class: 'choice__mark' }, icon('check'), '정답') };
      if (choiceIndex === result.chosen) return { mark: 'miss', node: h('span', { class: 'choice__mark' }, icon('x'), '고른 답') };
      return null;
    }

    function explanation(result) {
      if (result.chosen === null) return null;
      const related = issue.byId(result.relatedId);
      return h(
        'div',
        { class: 'explain' },
        h(
          'p',
          { class: 'explain__verdict', 'data-correct': String(result.correct) },
          icon(result.correct ? 'check' : 'x'),
          result.correct ? '맞혔습니다' : '틀렸습니다'
        ),
        h('p', null, result.explanation),
        h('a', { class: 'more', href: articleUrl(related.id) }, `관련 기사: ${related.headline}`, icon('arrow-right'))
      );
    }

    function render(focusId) {
      const graded = quiz.grade(questions, answers);
      const items = questions.map((question, number) => {
        const result = graded.results[number];
        const locked = result.chosen !== null;
        return h(
          'fieldset',
          { class: 'question', 'data-question': question.id },
          h(
            'legend',
            { class: 'question__prompt' },
            h('span', { class: 'question__number', 'aria-hidden': 'true' }, String(number + 1)),
            h('span', null, h('span', { class: 'visually-hidden' }, `${number + 1}번 문제. `), question.prompt)
          ),
          h(
            'div',
            { class: 'choices' },
            question.choices.map((choice, choiceIndex) => {
              const marked = choiceMark(result, choiceIndex);
              return h(
                'button',
                {
                  class: 'choice',
                  type: 'button',
                  'aria-pressed': String(result.chosen === choiceIndex),
                  'data-mark': marked ? marked.mark : null,
                  disabled: locked,
                  on: {
                    click: () => {
                      answers = { ...answers, [question.id]: choiceIndex };
                      render(question.id);
                    },
                  },
                },
                h('span', { class: 'choice__dot', 'aria-hidden': 'true' }),
                h('span', null, choice),
                marked ? marked.node : null
              );
            })
          ),
          h('div', { role: 'status', 'aria-live': 'polite' }, explanation(result))
        );
      });

      const left = graded.total - graded.answered;
      const score = h(
        'div',
        { class: 'score' },
        h('p', { class: 'score__value' }, `${graded.score} / ${graded.total}`),
        h('p', null, left > 0 ? `${graded.answered}문제를 풀었습니다. ${left}문제가 남았습니다.` : `${graded.total}문제 가운데 ${graded.score}문제를 맞혔습니다.`),
        h(
          'button',
          {
            class: 'btn',
            type: 'button',
            disabled: graded.answered === 0,
            on: {
              click: () => {
                answers = {};
                render();
                list.querySelector('.choice').focus();
              },
            },
          },
          icon('rotate-ccw'),
          '다시 풀기'
        )
      );

      list.replaceChildren(h('div', { class: 'quiz__questions' }, items), score);
      if (focusId) {
        const link = list.querySelector(`[data-question="${focusId}"] .explain .more`);
        if (link) link.focus({ preventScroll: true });
      }
    }

    render();

    return h(
      'div',
      null,
      h(
        'div',
        { class: 'panel__head' },
        h('h2', { class: 'panel__title' }, '뉴스 퀴즈'),
        h('p', { class: 'panel__rule' }, '보기를 누르면 바로 해설과 관련 기사가 나옵니다. 한번 고른 답은 다시 풀기 전까지 바꿀 수 없습니다.')
      ),
      list
    );
  }

  /* ---------- 탭 ---------- */

  const TABS = [
    { key: 'sudoku', label: '스도쿠', build: sudokuPanel },
    { key: 'crossword', label: '가로세로 낱말', build: crosswordPanel },
    { key: 'quiz', label: '뉴스 퀴즈', build: quizPanel },
  ];

  const tabButtons = TABS.map((tab) =>
    h('button', { class: 'btn', type: 'button', role: 'tab', id: `tab-${tab.key}`, 'aria-controls': `panel-${tab.key}` }, tab.label)
  );
  const panels = TABS.map((tab) =>
    h('section', { class: 'panel', role: 'tabpanel', id: `panel-${tab.key}`, 'aria-labelledby': `tab-${tab.key}` }, tab.build())
  );

  function show(key, { focus = false, updateHash = true } = {}) {
    const current = Math.max(0, TABS.findIndex((tab) => tab.key === key));
    TABS.forEach((tab, index) => {
      tabButtons[index].setAttribute('aria-selected', String(index === current));
      tabButtons[index].tabIndex = index === current ? 0 : -1;
      panels[index].hidden = index !== current;
    });
    if (focus) tabButtons[current].focus();
    if (updateHash) root.history.replaceState(null, '', `#${TABS[current].key}`);
  }

  tabButtons.forEach((button, index) => {
    button.addEventListener('click', () => show(TABS[index].key));
    button.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      show(TABS[(index + step + TABS.length) % TABS.length].key, { focus: true });
    });
  });

  const main = h(
    'main',
    { class: 'page' },
    h(
      'div',
      { class: 'puzzles' },
      h('h1', { class: 'page-title' }, '퍼즐'),
      h('p', { class: 'puzzles__lede' }, `${issue.meta.edition}의 퍼즐 세 가지. 낱말과 퀴즈의 답은 오늘 기사 안에 있습니다.`),
      h('div', { class: 'tabs', role: 'tablist', 'aria-label': '퍼즐 종류' }, tabButtons),
      panels
    )
  );

  document.title = `퍼즐 | ${issue.meta.name}`;
  chrome.mount({ current: 'puzzles', compact: true, main });
  show(root.location.hash.slice(1), { updateHash: false });
  root.addEventListener('hashchange', () => show(root.location.hash.slice(1), { updateHash: false }));
})(self);
