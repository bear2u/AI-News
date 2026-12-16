/* 뉴스 퀴즈 채점. 브라우저에서는 PDT.quiz. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).quiz = api;
})(typeof self !== 'undefined' ? self : this, function () {
  function grade(questions, answers) {
    const results = questions.map((question) => {
      const chosen = Number.isInteger(answers[question.id]) ? answers[question.id] : null;
      return {
        id: question.id,
        chosen,
        answer: question.answer,
        correct: chosen === question.answer,
        explanation: question.explanation,
        relatedId: question.relatedId,
      };
    });
    return {
      results,
      total: questions.length,
      answered: results.filter((result) => result.chosen !== null).length,
      score: results.filter((result) => result.correct).length,
    };
  }

  /* 문제 자료가 온전한지 살펴 잘못된 점을 문장으로 돌려준다. */
  function problems(questions, articleIds) {
    const found = [];
    questions.forEach((question) => {
      if (!articleIds.includes(question.relatedId)) {
        found.push(`${question.id}: 관련 기사 ${question.relatedId}가 없습니다`);
      }
      if (!(question.answer >= 0 && question.answer < question.choices.length)) {
        found.push(`${question.id}: 정답 번호가 보기 범위를 벗어났습니다`);
      }
      if (!question.explanation) found.push(`${question.id}: 해설이 없습니다`);
    });
    return found;
  }

  return { grade, problems };
});
