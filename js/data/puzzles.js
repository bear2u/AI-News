/* 여백일보 창간 준비호(2026-12-17) 퍼즐. desk/editions/2026-12-17/puzzles.json에서 만든 파일이다. 손으로 고치지 않는다.
 * 브라우저에서는 PDT.puzzles, Node에서는 require로 쓴다. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PDT = root.PDT || {}).puzzles = api;
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    "sudoku": {
      "level": "보통",
      "givens": "000800001741506008020040600256000000009000200000000489002090070100305862500008000"
    },
    "crossword": {
      "entries": [
        {
          "answer": "결제",
          "row": 0,
          "col": 1,
          "direction": "across",
          "clue": "돈을 치르는 일. 듀엣이 삭제와 함께 여전히 사람의 승인을 받는 작업이다"
        },
        {
          "answer": "제미나이",
          "row": 0,
          "col": 2,
          "direction": "down",
          "clue": "AI 안경 ‘인텔리전트 아이웨어’에 들어 있는 구글의 생성형 AI"
        },
        {
          "answer": "미리보기",
          "row": 1,
          "col": 2,
          "direction": "across",
          "clue": "정식 출시 전에 먼저 써 보게 하는 공개. 듀엣은 10월에 연구용으로 처음 나왔다"
        },
        {
          "answer": "기여",
          "row": 1,
          "col": 5,
          "direction": "down",
          "clue": "오픈소스에 의견이나 코드를 보태는 일. 표준프레임워크 대회에 개발자 79명이 참여했다"
        },
        {
          "answer": "게이지",
          "row": 3,
          "col": 1,
          "direction": "across",
          "clue": "오픈AI 모델이 매듭 이론과 함께 썼다는 또 하나의 이론 이름"
        },
        {
          "answer": "지하보도",
          "row": 3,
          "col": 3,
          "direction": "down",
          "clue": "티맵 도보 안내가 횡단보도, 계단, 육교와 함께 알려 주는 땅 밑 길"
        },
        {
          "answer": "아스트라",
          "row": 3,
          "col": 6,
          "direction": "down",
          "clue": "오픈AI가 12일 공개한 GPT-6.3 모델에 붙은 이름"
        },
        {
          "answer": "터치패드",
          "row": 3,
          "col": 8,
          "direction": "down",
          "clue": "AI 안경의 다리에 있는 부분. 여기를 눌러 걸려 온 전화를 받는다"
        },
        {
          "answer": "하이닉스",
          "row": 4,
          "col": 3,
          "direction": "across",
          "clue": "미국에 HBM 후공정 공장을 짓고 있는 메모리 회사. SK 뒤에 붙는 네 글자"
        },
        {
          "answer": "개인정보",
          "row": 5,
          "col": 0,
          "direction": "across",
          "clue": "이름, 주소, 전화번호 따위. 올해 해킹으로 4895만 건이 새 나갔다"
        },
        {
          "answer": "인디애나",
          "row": 5,
          "col": 1,
          "direction": "down",
          "clue": "HBM 후공정 공장이 들어서는 미국의 주(州)"
        },
        {
          "answer": "클라우드",
          "row": 6,
          "col": 5,
          "direction": "across",
          "clue": "인터넷 너머의 서버를 빌려 쓰는 방식. 듀엣은 여기에 자체 컴퓨터를 두고 일한다"
        },
        {
          "answer": "클로드",
          "row": 6,
          "col": 5,
          "direction": "down",
          "clue": "앤트로픽의 AI 이름. 업무 에이전트 ‘듀엣’ 앞에 붙는다"
        },
        {
          "answer": "통로",
          "row": 7,
          "col": 4,
          "direction": "across",
          "clue": "지나다니는 길. ‘모두의 AI’ 세 서비스는 이용자가 AI를 만나는 이것이 서로 다르다"
        },
        {
          "answer": "소나큐브",
          "row": 8,
          "col": 0,
          "direction": "across",
          "clue": "표준프레임워크 5.1에 들어간 정적 코드 분석 도구. 영어로 SonarQube"
        }
      ]
    },
    "quiz": {
      "questions": [
        {
          "id": "q1",
          "prompt": "SK텔레콤 ‘에이닷올’을 앱 없이 쓰는 방법은.",
          "choices": [
            "특별번호로 전화를 걸거나 문자를 보낸다",
            "지니 TV 리모컨에 말로 묻는다",
            "카카오톡 대화창에 입력한다"
          ],
          "answer": 0,
          "explanation": "에이닷올은 특별번호 1532-1000으로 전화를 걸거나 문자를 보내면 앱 없이 쓸 수 있다. TV 리모컨은 KT 이음큐브, 카카오톡 대화창은 카카오 톡톡박사의 통로다.",
          "relatedId": "modu"
        },
        {
          "id": "q2",
          "prompt": "GPT-6.3 아스트라의 ‘퍼시스턴트 모드’는 무엇인가.",
          "choices": [
            "요청 하나에 오래 매달려 결과를 고쳐 나가는 기능",
            "영상을 3차원으로 바꾸는 기능",
            "토큰 가격을 낮추는 요금제"
          ],
          "answer": 0,
          "explanation": "요청 하나를 받아 여러 해결책을 시도하고 가정을 다시 따져 보며 결과물을 고쳐 나간다. 과제에 따라 작업이 하루를 넘길 수도 있다. 표준 토큰 가격은 전작과 같다.",
          "relatedId": "astra"
        },
        {
          "id": "q3",
          "prompt": "클로드 듀엣이 여전히 이용자 승인을 받는 작업은.",
          "choices": [
            "아침 브리핑 보내기",
            "결제나 삭제",
            "일정이 겹친다고 알리기"
          ],
          "answer": 1,
          "explanation": "승인을 구하는 빈도는 미리보기 때보다 줄였지만, 결제나 삭제처럼 위험이 큰 작업은 여전히 이용자 승인을 거친다.",
          "relatedId": "duet"
        },
        {
          "id": "q4",
          "prompt": "AI 안경으로 페이스톡을 받으면 카메라는 어떤 상태로 시작하나.",
          "choices": [
            "꺼진 채 시작한다",
            "켜진 채 시작한다",
            "상대방이 정한다"
          ],
          "answer": 0,
          "explanation": "페이스톡은 카메라가 꺼진 채 시작한다. 통화하다가 휴대전화 화면에서 안경 카메라를 고르면 착용자가 보는 장면을 상대에게 보여 줄 수 있다.",
          "relatedId": "glasses"
        },
        {
          "id": "q5",
          "prompt": "미국의 수출통제가 HBM 공급망으로 번진다는 이야기는 지금 어느 단계인가.",
          "choices": [
            "미국 정부가 부품 규제를 발표했다",
            "업계에서 나오는 관측이다",
            "국내 업체의 납품이 중단됐다"
          ],
          "answer": 1,
          "explanation": "완제품에 걸리던 규제가 부품으로 넓어질 수 있다는 업계의 관측이다. 국내 메모리 업체의 당장 실적이 크게 흔들리지는 않으리라는 분석이 함께 나왔다.",
          "relatedId": "hbm"
        },
        {
          "id": "q6",
          "prompt": "슬랙과 깃허브에서 쓰던 ‘@Cursor’ 호출은 12월 7일부터 무엇으로 바뀌었나.",
          "choices": [
            "@Grok",
            "@Build",
            "@Agent"
          ],
          "answer": 1,
          "explanation": "커서가 ‘그록 빌드’로 통합되면서 호출어가 ‘@Build’로 바뀌었다. 다른 회사의 AI 모델을 고르는 기능은 그대로 남았다.",
          "relatedId": "grok"
        },
        {
          "id": "q7",
          "prompt": "kernel.org 16일 기준 리눅스 커널의 최신 안정판은.",
          "choices": [
            "7.3.9",
            "7.4",
            "6.18.68"
          ],
          "answer": 0,
          "explanation": "최신 안정판은 12월 14일에 나온 7.3.9다. 7.4는 일곱 번째 시험판(7.4-rc7)까지 나온 다음 판이고, 6.18.68은 장기 지원판이다.",
          "relatedId": "kernel"
        },
        {
          "id": "q8",
          "prompt": "올해 1~11월 해킹 유출에 매긴 과징금 5489억 원 가운데 한 건에서 나온 금액은 얼마쯤인가.",
          "choices": [
            "약 539억 원",
            "약 1439억 원",
            "약 4235억 원"
          ],
          "answer": 2,
          "explanation": "지난해 말 일어난 쿠팡의 유출이 올해 제재에 들어가 약 4235억 원이 한 건에서 나왔다. 539억여 원은 KT의 과징금, 1439억여 원은 지난해 전체 과징금이다.",
          "relatedId": "leaks"
        },
        {
          "id": "q9",
          "prompt": "개인정보보호위원회가 설명하는 과징금의 성격은.",
          "choices": [
            "피해자에게 주는 배상",
            "해킹을 당한 사실에 대한 벌",
            "안전조치 의무를 지키지 않은 데 대한 제재"
          ],
          "answer": 2,
          "explanation": "과징금은 배상이 아니라 행정 제재다. 개인정보위는 해킹을 당했다는 사실이 아니라 법이 정한 안전조치 의무를 지키지 않은 데 대한 제재라고 설명한다.",
          "relatedId": "fine"
        },
        {
          "id": "q10",
          "prompt": "오픈AI의 ‘4차원 매끄러운 푸앵카레 추측’ 발표를 지금 가장 정확하게 옮긴 말은.",
          "choices": [
            "난제를 최종 해결했다",
            "반증을 제시했고 학계 검증이 시작됐다",
            "학계가 오류를 확인했다"
          ],
          "answer": 1,
          "explanation": "오픈AI는 반례를 내놓았다고 주장하며 논문 6편을 공개했다. 컴퓨터 검사는 핵심 명제에 맞춘 것이고 학계의 독립 검증은 이제 시작됐다.",
          "relatedId": "poincare"
        }
      ]
    }
  };
});
