/* 삽화를 화면 폭에 맞는 판으로 고르게 하는 속성. 브라우저에서는 PDT.picture. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).picture = api;
})(typeof self !== 'undefined' ? self : this, function () {
  /*
   * 그림이 놓이는 자리의 폭. 좁은 화면에서는 양쪽 여백을 뺀 화면 폭이다.
   * wide: 면의 머리기사, reader: 읽기 화면, major: 단의 큰 기사, story: 여러 단에 놓이는 작은 기사.
   * 넓은 화면 값은 실제 자리보다 조금 넉넉하게 잡았다(흐린 판을 고르지 않게).
   */
  const NARROW = 'calc(100vw - 2rem)';
  const SIZES = {
    wide: `(min-width: 64rem) 62vw, ${NARROW}`,
    reader: `(min-width: 64rem) 42vw, ${NARROW}`,
    major: `(min-width: 64rem) 30vw, ${NARROW}`,
    story: `(min-width: 64rem) 30vw, (min-width: 40rem) 50vw, ${NARROW}`,
  };

  function srcset(image) {
    if (!image.variants || image.variants.length === 0) return null;
    return [...image.variants, { src: image.src, width: image.width }]
      .map((variant) => `${variant.src} ${variant.width}w`)
      .join(', ');
  }

  function attributes(image, slot) {
    const set = srcset(image);
    return { src: image.src, srcset: set, sizes: set ? SIZES[slot] : null };
  }

  return { SIZES, srcset, attributes };
});
