/* 화면을 그릴 때 쓰는 작은 도우미. PDT.dom으로 쓴다. */
(function (root) {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* lucide 아이콘의 선 그림. 색은 글자색(currentColor)을 따른다. */
  const ICONS = {
    'arrow-left': ['m12 19-7-7 7-7', 'M19 12H5'],
    'arrow-right': ['M5 12h14', 'm12 5 7 7-7 7'],
    bookmark: ['m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z'],
    check: ['M20 6 9 17l-5-5'],
    x: ['M18 6 6 18', 'm6 6 12 12'],
    underline: ['M6 4v6a6 6 0 0 0 12 0V4', 'M4 20h16'],
    pencil: ['M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z', 'm15 5 4 4'],
    eraser: [
      'm7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21',
      'M22 21H7',
      'm5 11 9 9',
    ],
    'rotate-ccw': ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'],
    highlighter: ['m9 11-6 6v3h9l3-3', 'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4'],
    'external-link': ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'],
    share: [
      'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8',
      'm16 6-4-4-4 4',
      'M12 2v13',
    ],
  };

  function icon(name) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    ICONS[name].forEach((d) => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      svg.append(path);
    });
    return svg;
  }

  /* h('a', { class: 'more', href: '...' }, '기사 읽기', icon('arrow-right')) */
  function h(tag, attributes, ...children) {
    const element = document.createElement(tag);
    Object.entries(attributes || {}).forEach(([name, value]) => {
      if (value === null || value === undefined || value === false) return;
      if (name === 'on') {
        Object.entries(value).forEach(([type, handler]) => element.addEventListener(type, handler));
      } else if (name === 'vars') {
        Object.entries(value).forEach(([key, v]) => element.style.setProperty(key, v));
      } else {
        element.setAttribute(name, value === true ? '' : value);
      }
    });
    element.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
    return element;
  }

  const articleUrl = (id) => `article.html?id=${encodeURIComponent(id)}`;
  const param = (name) => new URLSearchParams(root.location.search).get(name);

  (root.PDT = root.PDT || {}).dom = { h, icon, articleUrl, param };
})(self);
