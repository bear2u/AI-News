# 여백일보

하루 한 부, 여백을 두고 읽는 신문. IT, 개발, AI 소식을 종이 신문처럼 읽는 웹 신문 시제품입니다.

**바로 보기: https://bear2u.github.io/AI-News/**

![여백일보 1면](screenshots/front-desktop.png)

## 무엇인가

- 미색 종이, 명조체 제목, 가는 괘선, 자주색 한 가지로 만든 읽기용 화면입니다.
- 기사는 AI 에이전트가 원문을 읽고 자기 말로 요약해 썼습니다. 사람이 검토하지 않았습니다.
- 방향을 보기 위한 시제품이며 실제로 발행하는 신문이 아닙니다.
- 기사마다 출처를 적고 원문으로 가는 링크를 달았습니다.

## 지금 올라온 호

창간 준비호 (2026년 12월 17일 목요일), 기사 13건.

| 분야 | 기사 수 | 바로 가기 |
|---|---|---|
| AI | 3 | [AI 면](https://bear2u.github.io/AI-News/index.html?section=ai) |
| 개발 | 3 | [개발 면](https://bear2u.github.io/AI-News/index.html?section=dev) |
| 산업 | 2 | [산업 면](https://bear2u.github.io/AI-News/index.html?section=industry) |
| 보안 | 2 | [보안 면](https://bear2u.github.io/AI-News/index.html?section=security) |
| 풀이 | 3 | [풀이 면](https://bear2u.github.io/AI-News/index.html?section=explain) |

## 화면

| 화면 | 주소 |
|---|---|
| 1면 | https://bear2u.github.io/AI-News/ |
| 기사 읽기 | https://bear2u.github.io/AI-News/article.html?id=modu |
| 퍼즐 | https://bear2u.github.io/AI-News/puzzles.html |
| 지난 호 | https://bear2u.github.io/AI-News/archive.html |

### 기사 읽기

핵심 대목에 형광펜이 미리 칠해져 있고, 단추로 끄고 켤 수 있습니다.

![기사 읽기 화면](screenshots/article-desktop.png)

### 휴대전화

<p>
  <img src="screenshots/front-mobile.png" alt="휴대전화에서 본 1면" width="260">
  <img src="screenshots/article-mobile.png" alt="휴대전화에서 본 기사" width="260">
  <img src="screenshots/puzzles-mobile.png" alt="휴대전화에서 본 퍼즐" width="260">
</p>

## 할 수 있는 것

- **형광펜:** 제목, 설명, 본문의 핵심 대목에 미리 칠해져 있습니다. 단추 하나로 끄고 켭니다.
- **밑줄:** 본문에서 글을 골라 직접 밑줄을 긋습니다.
- **글자 크기:** 기사 화면에서 키우고 줄입니다.
- **스크랩과 공유:** 기사를 모아 두거나 주소를 건넵니다.
- **읽은 기사 수:** 이번 호 13건 가운데 몇 건을 읽었는지 보여 줍니다.
- **오늘의 숫자:** 그날 호에서 눈여겨볼 숫자 하나를 1면에 둡니다.
- **퍼즐:** 스도쿠, 가로세로 낱말, 뉴스 퀴즈 10문제. 낱말과 퀴즈의 답은 그 호 기사 안에 있습니다.

밑줄, 스크랩, 읽은 기사 기록은 읽는 사람의 브라우저에만 저장되고 어디로도 보내지 않습니다.

## 이 저장소에 있는 것

빌드된 정적 파일만 있습니다. HTML 네 개, CSS, 화면을 그리는 자바스크립트, 그 호의 기사와 퍼즐 자료입니다. 서버나 설치 없이 GitHub Pages가 그대로 보여 줍니다.

글꼴은 Google Fonts의 Noto Serif KR을 불러 씁니다.
