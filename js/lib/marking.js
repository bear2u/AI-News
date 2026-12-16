/* 본문에 얹는 표시 두 가지를 다룬다: 미리 칠한 형광펜(핵심 대목)과 독자가 그은 밑줄.
 * 브라우저에서는 PDT.marking, Node에서는 require로 쓴다. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).marking = api;
})(typeof self !== 'undefined' ? self : this, function () {
  /* 기사 자료의 구절을 문단별 글자 범위로 바꾼다. 본문에 없는 구절은 건너뛴다. */
  function keyRanges(article) {
    return (article.keyPoints || [])
      .map(({ paragraph, text }) => {
        const start = (article.body[paragraph] || '').indexOf(text);
        return { paragraph, start, end: start + text.length };
      })
      .filter((range) => range.start >= 0)
      .sort((a, b) => a.paragraph - b.paragraph || a.start - b.start);
  }

  /* 한 문단을 표시가 바뀌는 자리마다 끊는다. */
  function pieces(text, keys, owns) {
    const covers = (range, from) => range.start <= from && from < range.end;
    const cuts = new Set([0, text.length]);
    const inside = (offset) => Math.min(text.length, Math.max(0, offset));
    [...keys, ...owns].forEach((range) => {
      cuts.add(inside(range.start));
      cuts.add(inside(range.end));
    });
    const edges = [...cuts].sort((a, b) => a - b);
    return edges.slice(0, -1).map((from, index) => {
      const own = owns.find((range) => covers(range, from));
      return {
        text: text.slice(from, edges[index + 1]),
        key: keys.some((range) => covers(range, from)),
        own: own ? own.start : null,
      };
    });
  }

  /* 한 줄(제목, 부제, 요약)에서 구절의 글자 범위를 찾는다. 그 줄에 없는 구절은 건너뛴다. */
  function phraseRanges(text, phrases) {
    return phrases
      .filter(Boolean)
      .map((phrase) => ({ start: text.indexOf(phrase), end: text.indexOf(phrase) + phrase.length }))
      .filter((range) => range.start >= 0)
      .sort((a, b) => a.start - b.start);
  }

  return { keyRanges, pieces, phraseRanges };
});
