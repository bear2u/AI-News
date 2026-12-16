/* 지난 호와 스크랩한 기사. */
(function (root) {
  const { h, icon, articleUrl } = root.PDT.dom;
  const { issue, chrome } = root.PDT;

  /* 이번 호만 열 수 있다. 지난 호의 기사는 이번 호 자료에 없어서 제목을 글로만 보인다. */
  function issueRow(entry) {
    return h(
      'li',
      { class: 'issue', 'data-available': String(entry.current) },
      h('span', { class: 'issue__number' }, entry.label),
      h('span', { class: 'issue__date' }, entry.dateLabel),
      h('h3', { class: 'headline issue__headline' }, entry.current ? h('a', { href: articleUrl(issue.frontPage.lead) }, entry.headline) : entry.headline),
      entry.current
        ? h('a', { class: 'more', href: 'index.html' }, `${entry.label} 1면 보기`, icon('arrow-right'))
        : h('p', { class: 'issue__missing' }, '지난 호는 아직 다시 열어 볼 수 없습니다.')
    );
  }

  function scraps() {
    const saved = chrome.reader.scraps().map(issue.byId).filter(Boolean);
    const list =
      saved.length === 0
        ? h('p', { class: 'scraps__empty' }, '아직 스크랩한 기사가 없습니다. 기사 화면 위쪽의 스크랩 단추로 모을 수 있습니다.')
        : h(
            'ul',
            { class: 'onward__list' },
            saved.map((article) =>
              h(
                'li',
                null,
                h(
                  'a',
                  { class: 'onward__link', href: articleUrl(article.id) },
                  h('span', { class: 'kicker' }, `${issue.sectionLabel(article.section)} · ${article.kicker}`),
                  h('span', { class: 'onward__headline' }, article.headline)
                )
              )
            )
          );
    return h(
      'section',
      { class: 'scraps', id: 'scraps', 'aria-labelledby': 'scraps-title' },
      h(
        'h2',
        { class: 'section-title', id: 'scraps-title' },
        '스크랩한 기사',
        h('span', { class: 'section-title__note' }, `${saved.length}건 · 읽은 기사 ${chrome.reader.readCount(chrome.articleIds)}건`)
      ),
      list
    );
  }

  const main = h(
    'main',
    { class: 'page' },
    h(
      'div',
      { class: 'archive' },
      h(
        'section',
        { 'aria-labelledby': 'archive-title' },
        h('h1', { class: 'page-title', id: 'archive-title' }, '지난 호'),
        h('ol', { class: 'issues', reversed: true }, issue.archive.map(issueRow)),
        h(
          'p',
          { class: 'issue__missing' },
          issue.archive.length === 1
            ? `${issue.meta.name}는 ${issue.meta.edition}가 첫 호입니다. 지난 호는 발행하는 대로 여기에 쌓입니다.`
            : `지금까지 ${issue.archive.length}호를 냈습니다. 새 호는 오전에 한 번 나옵니다.`
        )
      ),
      scraps()
    )
  );

  chrome.mount({ current: 'archive', compact: true, main });
})(self);
