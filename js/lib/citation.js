/* 출처 문장을 글과 링크로 나눈다. 브라우저에서는 PDT.citation, Node에서는 require로 쓴다. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).citation = api;
})(typeof self !== 'undefined' ? self : this, function () {
  /* 출처 문장에 없는 대목(위치 -1)과 앞 링크와 겹치는 대목은 건너뛴다. */
  function parts(source, links) {
    const found = links
      .map(({ text, url }) => ({ start: source.indexOf(text), text, url }))
      .sort((a, b) => a.start - b.start);
    const result = [];
    let cursor = 0;
    found.forEach(({ start, text, url }) => {
      if (start < cursor) return;
      if (start > cursor) result.push({ text: source.slice(cursor, start), url: null });
      result.push({ text, url });
      cursor = start + text.length;
    });
    if (cursor < source.length) result.push({ text: source.slice(cursor), url: null });
    return result;
  }

  return { parts };
});
