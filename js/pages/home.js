/* 1면과 분야별 목록. */
(function (root) {
  const { h, icon, articleUrl, param } = root.PDT.dom;
  const { issue, puzzles, chrome, picture, marking } = root.PDT;
  const { reader, articleIds } = chrome;

  const kickerOf = (article) => `${issue.sectionLabel(article.section)} · ${article.kicker}`;

  /* 목록에서도 제목과 설명의 중요한 구절에 형광펜을 칠한다. 한 덩어리에 제목 한 곳, 설명 한 곳.
   * 독자가 기사 화면에서 형광펜을 꺼 두었으면 칠하지 않는다. */
  function inked(article, line) {
    const text = article[line];
    const phrase = reader.highlighterOn() ? (article.listPoints || {})[line] : null;
    return marking
      .pieces(text, marking.phraseRanges(text, [phrase]), [])
      .map((piece) => (piece.key ? h('mark', { class: 'highlighter' }, piece.text) : piece.text));
  }

  function readMark(article) {
    if (!reader.hasRead(article.id)) return null;
    return h('span', { class: 'read-mark' }, icon('check'), '읽음');
  }

  /* slot: 그림이 놓이는 자리. PDT.picture의 SIZES 참고. */
  function plate(article, { eager = false, slot = 'story' } = {}) {
    if (!article.image) return null;
    const { alt, caption, width, height } = article.image;
    return h(
      'figure',
      { class: 'plate' },
      h('a', { href: articleUrl(article.id), tabindex: '-1', 'aria-hidden': 'true' },
        h('img', { ...picture.attributes(article.image, slot), alt, width, height, loading: eager ? 'eager' : 'lazy', decoding: 'async' })),
      h('figcaption', null, caption)
    );
  }

  const more = (article, label = '기사 읽기') =>
    h('a', { class: 'more', href: articleUrl(article.id), 'aria-label': `${label}: ${article.headline}` }, label, icon('arrow-right'));

  /* 면의 머리기사. 1면에서는 h1, 분야 목록에서는 화면 제목 아래의 h2로 쓴다. */
  function lead(article, { level = 'h1' } = {}) {
    return h(
      'article',
      { class: article.image ? 'lead' : 'lead lead--plain' },
      h(
        'div',
        { class: 'lead__top' },
        h('p', { class: 'kicker' }, kickerOf(article)),
        h(level, { class: 'headline lead__headline' }, h('a', { href: articleUrl(article.id) }, inked(article, 'headline')))
      ),
      plate(article, { eager: true, slot: 'wide' }),
      h(
        'div',
        { class: 'lead__text' },
        h('p', { class: 'deck' }, inked(article, 'deck')),
        h('p', { class: 'lead__summary' }, article.body[0]),
        more(article),
        readMark(article)
      )
    );
  }

  function numeral() {
    const { value, label, note, relatedId } = issue.frontPage.numberOfTheDay;
    return h(
      'section',
      { class: 'numeral', 'aria-labelledby': 'numeral-title' },
      h('h2', { class: 'numeral__label', id: 'numeral-title' }, '오늘의 숫자'),
      h('p', { class: 'numeral__value' }, value),
      h('p', { class: 'numeral__what' }, label),
      h('p', { class: 'numeral__note' }, note),
      more(issue.byId(relatedId), '관련 기사 읽기')
    );
  }

  function brief(article) {
    return h(
      'article',
      { class: 'brief' },
      h('p', { class: 'kicker' }, kickerOf(article)),
      h('h2', { class: 'headline brief__headline' }, h('a', { href: articleUrl(article.id) }, inked(article, 'headline'))),
      h('p', { class: 'brief__summary' }, inked(article, 'summary')),
      readMark(article)
    );
  }

  function progress() {
    const count = reader.readCount(articleIds);
    return h(
      'section',
      { class: 'progress', 'aria-labelledby': 'progress-title' },
      h('h2', { id: 'progress-title' }, '오늘 읽은 기사'),
      h('p', { class: 'progress__count' }, String(count), h('small', null, ` / ${articleIds.length}`)),
      h(
        'div',
        { class: 'progress__bar', role: 'img', 'aria-label': `기사 ${articleIds.length}건 가운데 ${count}건을 읽었습니다` },
        articleIds.map((id) => h('span', { class: 'progress__tick', 'data-read': String(reader.hasRead(id)) }))
      ),
      h(
        'p',
        { class: 'progress__hint' },
        count === 0 ? '기사를 끝까지 읽으면 여기에 표시됩니다.' : count === articleIds.length ? '오늘 신문을 모두 읽었습니다.' : `${articleIds.length - count}건이 남았습니다.`
      )
    );
  }

  function story(article, { major = false, withImage = true } = {}) {
    return h(
      'article',
      { class: major ? 'story story--major' : 'story' },
      h('p', { class: 'kicker' }, kickerOf(article)),
      h('h2', { class: 'headline story__headline' }, h('a', { href: articleUrl(article.id) }, inked(article, 'headline'))),
      withImage ? plate(article, { slot: major ? 'major' : 'story' }) : null,
      /* 그림이 있는 단 머리기사는 그림이 부제 자리를 채운다. 그림이 없으면 부제를 싣는다. */
      major && withImage && article.image ? null : h('p', { class: 'story__deck' }, inked(article, 'deck')),
      h('p', { class: 'story__summary' }, article.summary),
      readMark(article)
    );
  }

  function essay(article, { leadEssay = false } = {}) {
    return h(
      'article',
      { class: leadEssay ? 'essay essay--lead' : 'essay' },
      h('p', { class: 'kicker' }, article.kicker),
      h('h3', { class: 'headline essay__headline' }, h('a', { href: articleUrl(article.id) }, inked(article, 'headline'))),
      h('p', { class: 'essay__deck' }, inked(article, leadEssay ? 'summary' : 'deck')),
      leadEssay ? more(article, '풀이 읽기') : null,
      readMark(article)
    );
  }

  function puzzleBand() {
    const blanks = Array.from(puzzles.sudoku.givens).filter((ch) => ch === '0').length;
    const links = [
      { hash: 'sudoku', name: '스도쿠', detail: `9×9 · 난이도 ${puzzles.sudoku.level} · 빈칸 ${blanks}개` },
      { hash: 'crossword', name: '가로세로 낱말', detail: `오늘 기사에서 뽑은 낱말 ${puzzles.crossword.entries.length}개` },
      { hash: 'quiz', name: '뉴스 퀴즈', detail: `${puzzles.quiz.questions.length}문제 · 해설과 관련 기사` },
    ];
    return h(
      'section',
      { class: 'puzzle-band', 'aria-labelledby': 'puzzle-band-title' },
      h(
        'div',
        { class: 'puzzle-band__intro' },
        h('p', { class: 'kicker' }, '퍼즐'),
        h('h2', { class: 'puzzle-band__title', id: 'puzzle-band-title' }, '신문을 덮기 전에'),
        h('p', { class: 'puzzle-band__text' }, '낱말과 퀴즈의 답은 모두 오늘 기사 안에 있습니다.')
      ),
      h(
        'div',
        { class: 'puzzle-band__list' },
        links.map((link) =>
          h(
            'a',
            { class: 'puzzle-link', href: `puzzles.html#${link.hash}` },
            h('span', { class: 'puzzle-link__name' }, link.name),
            h('span', { class: 'puzzle-link__detail' }, link.detail),
            icon('arrow-right')
          )
        )
      )
    );
  }

  function frontPage() {
    const article = (id) => issue.byId(id);
    const front = issue.frontPage;
    return h(
      'main',
      { class: 'page' },
      h(
        'div',
        { class: 'front' },
        lead(article(front.lead)),
        h('aside', { class: 'rail', 'aria-label': '오늘의 숫자와 읽기 기록' }, numeral(), brief(article(front.brief)), progress())
      ),
      front.tiers.map((tier, index) =>
        h(
          'section',
          { class: 'tier', 'aria-labelledby': `tier-title-${index}` },
          h('h2', { class: 'section-title', id: `tier-title-${index}` }, tier.title, h('span', { class: 'section-title__note' }, tier.note)),
          h(
            'div',
            { class: 'tier__stories', 'data-count': String(tier.stories.length + 1) },
            story(article(tier.major), { major: true }),
            tier.stories.map((id) => story(article(id)))
          )
        )
      ),
      front.opinion
        ? h(
          'section',
          { class: 'opinion', 'aria-labelledby': 'opinion-title' },
          h('h2', { class: 'section-title', id: 'opinion-title' }, front.opinion.title, h('span', { class: 'section-title__note' }, front.opinion.note)),
          h(
            'div',
            { class: 'opinion__grid' },
            essay(article(front.opinion.lead), { leadEssay: true }),
            front.opinion.stories.map((id) => essay(article(id)))
          )
        )
        : null,
      puzzleBand()
    );
  }

  /* 조용한 날에는 기사가 없는 분야가 있다. */
  function emptySection(section) {
    return h(
      'main',
      { class: 'page' },
      h(
        'div',
        { class: 'listing' },
        h('h1', { class: 'page-title' }, section.label),
        h('p', { class: 'listing__empty' }, '이번 호에는 이 분야 기사가 없습니다.'),
        h('a', { class: 'more', href: 'index.html' }, '1면으로 돌아가기', icon('arrow-right'))
      )
    );
  }

  function sectionPage(section) {
    const stories = issue.articles.filter((article) => article.section === section.key);
    if (stories.length === 0) return emptySection(section);
    /* 삽화가 있는 기사를 분야 머리기사로 세우고, 나머지는 오른쪽 단에 둔다. */
    const top = stories.find((article) => article.image) || stories[0];
    const rest = stories.filter((article) => article !== top);
    /* 나머지가 한두 건이면 오른쪽 단에, 세 건 이상이면 머리기사 아래 3단에 둔다. */
    const inGrid = rest.length >= 3;
    const inRail = rest.length > 0 && !inGrid;
    return h(
      'main',
      { class: 'page' },
      h(
        'div',
        { class: 'listing' },
        h('h1', { class: 'page-title' }, section.label),
        h(
          'div',
          { class: inRail ? 'front' : 'front front--solo' },
          lead(top, { level: 'h2' }),
          inRail ? h('div', { class: 'rail' }, rest.map((article) => story(article))) : null
        ),
        inGrid ? h('div', { class: 'tier__stories tier__stories--even' }, rest.map((article) => story(article))) : null,
        h('a', { class: 'more', href: 'index.html' }, '1면으로 돌아가기', icon('arrow-right'))
      )
    );
  }

  const section = issue.sections.find((candidate) => candidate.key === param('section'));
  if (section) {
    document.title = `${section.label} | ${issue.meta.name}`;
    chrome.mount({ current: section.key, compact: true, main: sectionPage(section) });
  } else {
    chrome.mount({ current: 'front', main: frontPage() });
  }
})(self);
