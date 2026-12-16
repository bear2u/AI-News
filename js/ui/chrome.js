/* 모든 화면에 공통인 제호, 메뉴, 판권. PDT.chrome으로 쓴다. */
(function (root) {
  const { h } = root.PDT.dom;
  const { issue } = root.PDT;

  function createReader() {
    let storage;
    try {
      storage = root.localStorage;
    } catch (error) {
      storage = null;
    }
    const fallback = { getItem: () => null, setItem: () => {} };
    return root.PDT.readerState.createReaderState(storage || fallback);
  }

  const reader = createReader();
  const articleIds = issue.articles.map((article) => article.id);

  function menuItems() {
    return [
      { key: 'front', label: '1면', href: 'index.html' },
      ...issue.sections.map((section) => ({
        key: section.key,
        label: section.label,
        href: `index.html?section=${section.key}`,
      })),
      { key: 'puzzles', label: '퍼즐', href: 'puzzles.html', divided: true },
      { key: 'archive', label: '지난 호', href: 'archive.html' },
    ];
  }

  function readBadge() {
    return h(
      'a',
      { class: 'masthead__read', href: 'archive.html#scraps', 'data-read-badge': true },
      '읽은 기사',
      h('strong', null, String(reader.readCount(articleIds))),
      `/ ${articleIds.length}`
    );
  }

  function masthead({ current, compact }) {
    return h(
      'header',
      { class: compact ? 'masthead masthead--compact page' : 'masthead page' },
      h(
        'div',
        { class: 'masthead__meta' },
        h('span', null, issue.meta.edition),
        h('time', { datetime: issue.meta.date }, issue.meta.dateLabel),
        readBadge()
      ),
      h('a', { class: 'nameplate', href: 'index.html', 'aria-label': `${issue.meta.name} 1면으로` }, issue.meta.name),
      h('p', { class: 'masthead__motto' }, issue.meta.motto),
      h(
        'nav',
        { class: 'menu', 'aria-label': '주 메뉴' },
        h(
          'ul',
          { class: 'menu__list' },
          menuItems().map((item) =>
            h(
              'li',
              null,
              h(
                'a',
                {
                  class: item.divided ? 'menu__link menu__link--divided' : 'menu__link',
                  href: item.href,
                  'aria-current': item.key === current ? 'page' : null,
                },
                item.label
              )
            )
          )
        )
      )
    );
  }

  function colophon() {
    return h(
      'footer',
      { class: 'colophon page' },
      h(
        'div',
        { class: 'colophon__inner' },
        h('p', { class: 'colophon__name' }, issue.meta.name),
        h(
          'ul',
          { class: 'colophon__notes' },
          h('li', null, `${issue.meta.edition} · ${issue.meta.dateLabel}`),
          issue.articles.some((article) => article.image)
            ? h('li', null, '그림은 모두 AI로 그린 삽화를 단색 판화풍으로 바꾼 것이며 실제 사진이 아닙니다.')
            : null,
          issue.meta.reviewed
            ? h('li', null, '기사는 AI 에이전트가 원문을 읽고 썼고, 사람 편집자가 검토했습니다.')
            : h('li', null, '기사는 AI 에이전트가 원문을 읽고 썼습니다. 사람이 검토하지 않았습니다.'),
          h('li', null, '기사는 각 기사 끝에 적은 출처에서 확인한 사실만 다시 썼습니다.'),
          h('li', null, '방향을 보기 위한 시제품이며 실제로 발행하는 신문이 아닙니다.')
        )
      )
    );
  }

  /* 본문(main)을 감싸 화면 전체를 만든다. current는 메뉴에서 강조할 항목이다. */
  function mount({ current, compact = false, main }) {
    const skip = h('a', { class: 'skip-link', href: '#main' }, '본문으로 건너뛰기');
    main.id = 'main';
    document.body.replaceChildren(skip, masthead({ current, compact }), main, colophon());
    settleMenu();
  }

  /* 좁은 화면에서 메뉴가 넘치면 현재 항목이 보이게 옮기고, 오른쪽에 더 남았는지 표시한다. */
  function settleMenu() {
    const menu = document.querySelector('.menu');
    const list = menu.querySelector('.menu__list');
    const current = list.querySelector('[aria-current="page"]');
    if (current) {
      const offset = current.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
      list.scrollLeft = offset - (list.clientWidth - current.offsetWidth) / 2;
    }
    const update = () => {
      menu.dataset.more = String(list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
    };
    update();
    list.addEventListener('scroll', update, { passive: true });
    root.addEventListener('resize', update);
  }

  function refreshReadBadge() {
    const badge = document.querySelector('[data-read-badge]');
    if (badge) badge.replaceWith(readBadge());
  }

  root.PDT.chrome = { mount, reader, articleIds, refreshReadBadge };
})(self);
