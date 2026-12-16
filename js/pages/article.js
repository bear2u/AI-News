/* 기사 한 건을 크게 펼쳐 읽는 읽기 모드: 미리 칠한 형광펜, 글자 크기, 밑줄, 스크랩, 공유. */
(function (root) {
  const { h, icon, articleUrl, param } = root.PDT.dom;
  const { issue, chrome, picture, marking, citation } = root.PDT;
  const { reader } = chrome;
  const { FONT_STEPS } = root.PDT.readerState;

  /* 주소에 기사 id가 없으면 톱기사를 보여 준다. */
  const article = issue.byId(param('id') || issue.frontPage.lead);

  if (!article) {
    document.title = `기사를 찾을 수 없음 | ${issue.meta.name}`;
    chrome.mount({
      current: null,
      compact: true,
      main: h(
        'main',
        { class: 'page' },
        h(
          'div',
          { class: 'empty' },
          h('h1', { class: 'empty__title' }, '찾는 기사가 이번 호에 없습니다'),
          h('p', null, '주소가 바뀌었거나 지난 호의 기사일 수 있습니다.'),
          h('a', { class: 'btn btn--primary', href: 'index.html' }, '1면으로 가기')
        )
      ),
    });
    return;
  }

  const status = h('p', { class: 'toolbar__status page', role: 'status', 'aria-live': 'polite' });
  /* 안내 글은 도구 막대 아래에 잠깐 떴다가 사라진다. */
  const STATUS_MS = 4000;
  let statusTimer = null;
  const say = (message) => {
    status.textContent = message;
    root.clearTimeout(statusTimer);
    statusTimer = root.setTimeout(() => {
      status.textContent = '';
    }, STATUS_MS);
  };

  /* ----- 본문, 형광펜, 밑줄 ----- */

  const body = h('div', { class: 'reader__body' });
  let paragraphs = [];
  /* 형광펜은 기사 자료가 정한 핵심 대목이고, 밑줄은 독자가 그은 것이다. */
  const keyRanges = marking.keyRanges(article);

  /* 형광펜은 보여 주기만 한다. 누를 수 없고 Tab도 서지 않는다. */
  const inked = (piece) => (piece.key ? h('mark', { class: 'highlighter' }, piece.text) : piece.text);

  /* 독자 밑줄 하나는 단추 하나다. 형광펜과 겹친 부분은 그 안에 넣는다. */
  function underlined(index, start, pieces) {
    const erase = () => {
      reader.removeHighlight(article.id, { paragraph: index, offset: start });
      renderBody();
      say('밑줄을 지웠습니다.');
    };
    return h(
      'mark',
      {
        class: 'underlined',
        tabindex: '0',
        role: 'button',
        'aria-label': `밑줄 지우기: ${pieces.map((piece) => piece.text).join('')}`,
        title: '눌러서 밑줄 지우기',
        on: {
          click: erase,
          keydown: (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            erase();
          },
        },
      },
      pieces.map(inked)
    );
  }

  /* 문단 안에는 본문 글자만 둔다. 밑줄 위치를 문단의 글자 수로 세기 때문이다. */
  function paragraphNode(text, index) {
    const here = (range) => range.paragraph === index;
    const keys = reader.highlighterOn() ? keyRanges.filter(here) : [];
    const pieces = marking.pieces(text, keys, reader.highlights(article.id).filter(here));
    const runs = [];
    pieces.forEach((piece) => {
      const last = runs[runs.length - 1];
      if (last && last.own === piece.own) last.pieces.push(piece);
      else runs.push({ own: piece.own, pieces: [piece] });
    });
    return h(
      'p',
      { 'data-paragraph': String(index) },
      runs.flatMap((run) => (run.own === null ? run.pieces.map(inked) : [underlined(index, run.own, run.pieces)]))
    );
  }

  const legend = () =>
    h(
      'p',
      { class: 'reader__legend' },
      h('mark', { class: 'highlighter' }, '형광펜'),
      '은 미리 칠해 둔 핵심 대목, ',
      h('span', { class: 'reader__legend-own' }, '밑줄'),
      '은 내가 그은 곳입니다.'
    );

  function dataTable(table) {
    return h(
      'div',
      { class: 'datatable', tabindex: '0', role: 'region', 'aria-label': table.caption },
      h(
        'table',
        null,
        h('caption', null, table.caption),
        h('thead', null, h('tr', null, table.columns.map((column) => h('th', { scope: 'col' }, column)))),
        h(
          'tbody',
          null,
          table.rows.map((row) =>
            h('tr', null, row.map((cell, index) => (index === 0 ? h('th', { scope: 'row' }, cell) : h('td', null, cell))))
          )
        )
      )
    );
  }

  function renderBody() {
    paragraphs = article.body.map(paragraphNode);
    /* 형광펜을 끄면 구분할 것이 없으므로 안내 줄도 없앤다. */
    const blocks = keyRanges.length > 0 && reader.highlighterOn() ? [legend()] : [];
    paragraphs.forEach((node, index) => {
      blocks.push(node);
      if (article.table && article.table.afterParagraph === index) blocks.push(dataTable(article.table));
    });
    if (article.aside) {
      blocks.push(
        h('aside', { class: 'fact' }, h('h2', { class: 'fact__title' }, article.aside.title), h('p', null, article.aside.text))
      );
    }
    body.replaceChildren(...blocks);
  }

  /* 고른 글의 범위를 문단별 글자 위치로 바꾼다. */
  function offsetIn(paragraph, container, offset, fallback) {
    if (!paragraph.contains(container)) return fallback;
    const probe = document.createRange();
    probe.selectNodeContents(paragraph);
    probe.setEnd(container, offset);
    return probe.toString().length;
  }

  function selectedRanges() {
    const selection = root.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return [];
    const range = selection.getRangeAt(0);
    return paragraphs
      .map((paragraph, index) => {
        if (!range.intersectsNode(paragraph)) return null;
        return {
          paragraph: index,
          start: offsetIn(paragraph, range.startContainer, range.startOffset, 0),
          end: offsetIn(paragraph, range.endContainer, range.endOffset, paragraph.textContent.length),
        };
      })
      .filter((found) => found && found.end > found.start);
  }

  /* ----- 도구 막대 ----- */

  const smaller = h('button', { class: 'btn', type: 'button', 'aria-label': '글자 작게' }, '가', h('span', { 'aria-hidden': 'true' }, '−'));
  const larger = h('button', { class: 'btn', type: 'button', 'aria-label': '글자 크게' }, '가', h('span', { 'aria-hidden': 'true' }, '+'));
  const pen = h('button', { class: 'btn btn--pen', type: 'button', 'aria-label': '핵심 대목 형광펜' }, icon('highlighter'), h('span', { class: 'toolbar__label' }, '형광펜'));
  const underline = h('button', { class: 'btn', type: 'button', disabled: true }, icon('underline'), h('span', { class: 'toolbar__label' }, '밑줄'), h('span', { class: 'visually-hidden' }, '고른 글에 밑줄 긋기'));
  const scrap = h('button', { class: 'btn', type: 'button' }, icon('bookmark'), h('span', { class: 'toolbar__label', 'data-scrap-label': true }, '스크랩'));
  const share = h('button', { class: 'btn', type: 'button' }, icon('share'), h('span', { class: 'toolbar__label' }, '공유'), h('span', { class: 'visually-hidden' }, '이 기사 공유'));

  function applyFontStep() {
    const step = reader.fontStep();
    body.style.setProperty('--reader-scale', String(FONT_STEPS[step]));
    smaller.disabled = step === 0;
    larger.disabled = step === FONT_STEPS.length - 1;
    return step;
  }

  function changeFont(delta) {
    reader.changeFontStep(delta);
    say(`글자 크기 ${applyFontStep() + 1}단계 (전체 ${FONT_STEPS.length}단계)`);
  }

  function applyPen() {
    pen.setAttribute('aria-pressed', String(reader.highlighterOn()));
  }

  function applyScrap() {
    const scrapped = reader.isScrapped(article.id);
    scrap.setAttribute('aria-pressed', String(scrapped));
    scrap.setAttribute('aria-label', scrapped ? '스크랩 해제' : '이 기사 스크랩');
    scrap.querySelector('[data-scrap-label]').textContent = scrapped ? '스크랩함' : '스크랩';
  }

  async function shareArticle() {
    const url = root.location.href;
    try {
      if (root.navigator.share) {
        await root.navigator.share({ title: article.headline, url });
        return;
      }
      await root.navigator.clipboard.writeText(url);
      say('기사 주소를 복사했습니다.');
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      say('주소를 복사하지 못했습니다. 주소 표시줄의 주소를 직접 복사해 주세요.');
    }
  }

  smaller.addEventListener('click', () => changeFont(-1));
  larger.addEventListener('click', () => changeFont(1));
  scrap.addEventListener('click', () => {
    say(reader.toggleScrap(article.id) ? '스크랩했습니다. 지난 호 화면에서 모아 볼 수 있습니다.' : '스크랩을 해제했습니다.');
    applyScrap();
  });
  share.addEventListener('click', shareArticle);
  /* 본문을 다시 그려도 읽던 문단이 화면의 같은 자리에 있게 한다. 맨 위의 안내 줄이 생기고 없어지기 때문이다. */
  function keepingPlace(redraw) {
    const floor = main.querySelector('.toolbar').getBoundingClientRect().bottom;
    const index = Math.max(0, paragraphs.findIndex((paragraph) => paragraph.getBoundingClientRect().bottom > floor));
    const before = paragraphs[index].getBoundingClientRect().top;
    redraw();
    root.scrollBy(0, paragraphs[index].getBoundingClientRect().top - before);
  }

  pen.addEventListener('click', () => {
    say(reader.toggleHighlighter() ? '핵심 대목에 형광펜을 칠했습니다.' : '형광펜을 껐습니다. 내가 그은 밑줄은 그대로 있습니다.');
    applyPen();
    keepingPlace(renderBody);
  });

  /* 단추를 눌러도 고른 글이 풀리지 않게 한다. */
  underline.addEventListener('pointerdown', (event) => event.preventDefault());
  underline.addEventListener('click', () => {
    const ranges = selectedRanges();
    if (ranges.length === 0) return;
    ranges.forEach((range) => reader.addHighlight(article.id, range));
    root.getSelection().removeAllRanges();
    renderBody();
    say('밑줄을 그었습니다. 밑줄을 누르면 지워집니다.');
  });
  document.addEventListener('selectionchange', () => {
    underline.disabled = selectedRanges().length === 0;
  });

  /* ----- 화면 ----- */

  const meta = h(
    'p',
    { class: 'reader__meta' },
    h('span', null, issue.meta.edition),
    h('time', { datetime: issue.meta.date }, issue.meta.dateLabel),
    h('span', null, `${issue.sectionLabel(article.section)} · ${article.kicker}`),
    h('span', { 'data-read-note': true }, reader.hasRead(article.id) ? '읽음' : '')
  );

  /* 원문 주소를 확인한 출처는 새 창으로 여는 링크다. 떠나도 읽던 자리가 남는다. */
  const sourceLink = ({ text, url }) =>
    h(
      'a',
      { class: 'reader__source-link', href: url, target: '_blank', rel: 'noopener noreferrer' },
      text,
      icon('external-link'),
      h('span', { class: 'visually-hidden' }, ' (새 창에서 열림)')
    );
  const source = h(
    'p',
    { class: 'reader__source' },
    '출처: ',
    citation.parts(article.source, article.sourceLinks || []).map((part) => (part.url ? sourceLink(part) : part.text))
  );

  const others = issue.articles.filter((candidate) => candidate.id !== article.id);
  const startAt = issue.articles.findIndex((candidate) => candidate.id === article.id) % others.length;
  const onward = [0, 1, 2].map((step) => others[(startAt + step) % others.length]);

  const main = h(
    'main',
    null,
    h(
      'div',
      { class: 'toolbar' },
      h(
        'div',
        { class: 'toolbar__row page', role: 'group', 'aria-label': '읽기 도구' },
        h('a', { class: 'btn btn--quiet', href: 'index.html', 'aria-label': '1면으로' }, icon('arrow-left'), h('span', { class: 'toolbar__label' }, '1면')),
        h('span', { class: 'toolbar__spacer' }),
        h('div', { class: 'toolbar__group', role: 'group', 'aria-label': '글자 크기' }, smaller, larger),
        keyRanges.length > 0 ? pen : null,
        underline,
        scrap,
        share
      ),
      status
    ),
    h(
      'div',
      { class: 'page' },
      h(
        'article',
        { class: article.image ? 'reader reader--plated' : 'reader reader--plain' },
        h(
          'header',
          { class: 'reader__head' },
          h('p', { class: 'kicker' }, `${issue.sectionLabel(article.section)} · ${article.kicker}`),
          h('h1', { class: 'headline reader__headline' }, article.headline),
          h('p', { class: 'deck' }, article.deck),
          meta
        ),
        article.image
          ? h(
              'figure',
              { class: 'plate' },
              h('img', {
                ...picture.attributes(article.image, 'reader'),
                alt: article.image.alt,
                width: article.image.width,
                height: article.image.height,
              }),
              h('figcaption', null, article.image.caption)
            )
          : null,
        body,
        h(
          'div',
          { class: 'reader__foot' },
          source,
          h(
          'nav',
          { class: 'onward', 'aria-labelledby': 'onward-title' },
          h('h2', { class: 'section-title', id: 'onward-title' }, '이어서 읽기'),
          h(
            'ul',
            { class: 'onward__list' },
            onward.map((next) =>
              h(
                'li',
                null,
                h(
                  'a',
                  { class: 'onward__link', href: articleUrl(next.id) },
                  h('span', { class: 'kicker' }, `${issue.sectionLabel(next.section)} · ${next.kicker}`),
                  h('span', { class: 'onward__headline' }, next.headline)
                )
              )
            )
          )
        )
        )
      )
    )
  );

  document.title = `${article.headline} | ${issue.meta.name}`;
  renderBody();
  applyFontStep();
  applyScrap();
  applyPen();
  chrome.mount({ current: article.section, compact: true, main });

  /* 출처 줄까지 내려오면 끝까지 읽은 것으로 본다. */
  function markRead() {
    if (reader.hasRead(article.id)) return;
    reader.markRead(article.id);
    meta.querySelector('[data-read-note]').textContent = '읽음';
    chrome.refreshReadBadge();
  }

  if ('IntersectionObserver' in root) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        markRead();
        observer.disconnect();
      }
    });
    observer.observe(source);
  } else {
    markRead();
  }
})(self);
