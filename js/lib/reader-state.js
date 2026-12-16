/* 독자가 남긴 읽기 기록: 읽은 기사, 스크랩, 글자 크기, 밑줄, 형광펜 켬/끔. 브라우저에서는 PDT.readerState. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).readerState = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const STORAGE_KEY = 'pdt.reader.v1';
  /* 본문 글자 크기 배율. 가운데 값이 기본이다. */
  const FONT_STEPS = [0.9, 1, 1.12, 1.25, 1.4];
  const DEFAULT_FONT_STEP = 1;

  const emptyState = () => ({ read: [], scraps: [], fontStep: DEFAULT_FONT_STEP, highlights: {}, highlighter: true });

  function load(storage) {
    try {
      const saved = JSON.parse(storage.getItem(STORAGE_KEY));
      return saved && typeof saved === 'object' ? { ...emptyState(), ...saved } : emptyState();
    } catch (error) {
      return emptyState();
    }
  }

  const clampStep = (step) => Math.min(FONT_STEPS.length - 1, Math.max(0, step));

  /* 같은 문단에서 겹치거나 맞닿은 범위를 하나로 합친다. */
  function mergeRanges(ranges) {
    const sorted = ranges
      .filter((range) => range.end > range.start)
      .sort((a, b) => a.paragraph - b.paragraph || a.start - b.start);
    const merged = [];
    sorted.forEach((range) => {
      const last = merged[merged.length - 1];
      if (last && last.paragraph === range.paragraph && range.start <= last.end) {
        last.end = Math.max(last.end, range.end);
      } else {
        merged.push({ paragraph: range.paragraph, start: range.start, end: range.end });
      }
    });
    return merged;
  }

  function createReaderState(storage) {
    const state = load(storage);

    function save() {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        /* 저장소를 쓸 수 없으면 이번 방문 동안만 기억한다. */
      }
    }

    return {
      markRead(articleId) {
        if (state.read.includes(articleId)) return;
        state.read.push(articleId);
        save();
      },
      hasRead: (articleId) => state.read.includes(articleId),
      readCount: (articleIds) => articleIds.filter((id) => state.read.includes(id)).length,

      toggleScrap(articleId) {
        const scrapped = state.scraps.includes(articleId);
        state.scraps = scrapped
          ? state.scraps.filter((id) => id !== articleId)
          : [...state.scraps, articleId];
        save();
        return !scrapped;
      },
      isScrapped: (articleId) => state.scraps.includes(articleId),
      scraps: () => state.scraps.slice(),

      fontStep: () => clampStep(state.fontStep),
      changeFontStep(delta) {
        state.fontStep = clampStep(clampStep(state.fontStep) + delta);
        save();
        return state.fontStep;
      },

      /* 미리 칠한 핵심 대목 형광펜을 보일지. 기사마다가 아니라 독자의 설정이다. */
      highlighterOn: () => state.highlighter !== false,
      toggleHighlighter() {
        state.highlighter = state.highlighter === false;
        save();
        return state.highlighter;
      },

      highlights: (articleId) => (state.highlights[articleId] || []).map((range) => ({ ...range })),
      addHighlight(articleId, range) {
        state.highlights[articleId] = mergeRanges([...(state.highlights[articleId] || []), range]);
        save();
      },
      removeHighlight(articleId, { paragraph, offset }) {
        state.highlights[articleId] = (state.highlights[articleId] || []).filter(
          (range) => !(range.paragraph === paragraph && offset >= range.start && offset < range.end)
        );
        save();
      },
    };
  }

  return { createReaderState, FONT_STEPS, STORAGE_KEY };
});
