"use strict";
(() => {
  const beaches = [
    {
      id: "haeundae",
      name: "해운대 해수욕장",
      district: "해운대구",
      address: "해운대해변로 264",
      transit: "2호선 해운대역 5번 출구에서 도보 약 15분",
      parking: "해운대해수욕장 공영주차장",
      intro:
        "백사장에서 동백섬 쪽으로 걷거나 구남로와 해운대 전통시장을 함께 둘러보기 좋아요.",
      url: "https://www.visitbusan.net/index.do?lang_cd=ko&menuCd=DOM_000000201001001000&uc_seq=373",
      source: "비짓부산",
      tags: ["산책", "도심", "야경"],
    },
    {
      id: "gwangalli",
      name: "광안리 해수욕장",
      district: "수영구",
      address: "광안해변로 219",
      transit: "2호선 광안역 5번 출구에서 도보 약 13분",
      parking: "해변 인근 공영주차장",
      intro:
        "광안대교가 보이는 해변이에요. 해안가 카페에 들렀다가 저녁 풍경을 즐겨 보세요.",
      url: "https://www.visitbusan.net/index.do?lang_cd=ko&menuCd=DOM_000000201001001000&uc_seq=377",
      source: "비짓부산",
      tags: ["도심", "야경", "해양 스포츠"],
    },
    {
      id: "songjeong",
      name: "송정 해수욕장",
      district: "해운대구",
      address: "송정해변로 62",
      transit: "송정해수욕장입구 정류장에서 도보 약 10분",
      parking: "송정해수욕장 노상공영주차장",
      intro:
        "서핑으로 알려진 동부산 해변이에요. 모래사장과 바다를 거닐며 보드를 타는 풍경을 감상해 보세요.",
      url: "https://www.visitbusan.net/index.do?lang_cd=ko&menuCd=DOM_000000201001001000&uc_seq=1356",
      source: "비짓부산",
      tags: ["해양 스포츠", "산책"],
    },
    {
      id: "songdo",
      name: "송도 해수욕장",
      district: "서구",
      address: "송도해변로 100",
      transit: "송도해수욕장 정류장에서 도보 약 3분",
      parking: "송도해수욕장 공영주차장",
      intro:
        "해변 위를 지나는 케이블카와 바다 쪽으로 뻗은 산책로가 한눈에 들어오는 서구의 해변이에요.",
      url: "https://www.visitbusan.net/index.do?lang_cd=ko&menuCd=DOM_000000201001001000&uc_seq=286",
      source: "비짓부산",
      tags: ["산책", "도심"],
    },
    {
      id: "dadaepo-west",
      name: "다대포 서측 해수욕장",
      district: "사하구",
      address: "몰운대1길 14 일대 · 몰운대 방향 오른쪽",
      transit: "1호선 다대포해수욕장역 2번 출구에서 도보 약 8분",
      parking: "다대포해수욕장 공영주차장",
      intro:
        "낙동강 하구의 너른 모래밭과 해 질 무렵 물빛이 인상적이에요. 동측과 만나는 장소를 구분해 주세요.",
      url: "https://www.visitbusan.net/index.do?lang_cd=ko&menuCd=DOM_000000201001001000&uc_seq=366",
      source: "비짓부산",
      tags: ["산책", "노을", "자연"],
    },
    {
      id: "dadaepo-east",
      name: "다대포 동측 해수욕장",
      district: "사하구",
      address: "몰운대 방향 왼쪽 · 횟집 골목 뒤 동측해변",
      transit: "1호선 다대포해수욕장역에서 몰운대 쪽으로 이동",
      parking: null,
      intro:
        "바다를 향한 계단과 벤치가 있는 산책로를 따라 걸어 보세요. 약속할 땐 동측이라고 알려 주세요.",
      url: "https://www.busan.go.kr/news/storyreport/view?dataNo=71601&gugun=Next",
      source: "부산시보",
      tags: ["산책", "자연"],
    },
    {
      id: "ilgwang",
      name: "일광 해수욕장",
      district: "기장군",
      address: "일광읍 삼성리 116-9",
      transit: "기장군 갈맷길 1코스 안내 참고 · 일광해수욕장 재난전광판 부근",
      parking: null,
      intro:
        "기장군 일광읍에 자리한 해변이에요. 금빛 모래와 완만히 휜 해안선을 따라 산책을 계획해 보세요.",
      url: "https://www.gijang.go.kr/tour/index.gijang?menuCd=DOM_000000309002000000",
      source: "기장군 문화관광",
      tags: ["산책", "자연"],
    },
    {
      id: "imrang",
      name: "임랑 해수욕장",
      district: "기장군",
      address: "장안읍 임랑해안길 51",
      transit: "기장군 갈맷길 1코스 출발 지점 · 임랑해수욕장 입구",
      parking: null,
      intro:
        "부산과 울산 경계 가까이, 해송과 모래사장이 나란히 이어지는 곳이에요. 임랑해맞이마을도 가까워요.",
      url: "https://www.gijang.go.kr/tour/index.gijang?menuCd=DOM_000000309002002000",
      source: "기장군 문화관광",
      tags: ["산책", "자연"],
    },
  ];
  const lights =
    "https://www.busan.go.kr/news/snsbusan05/view?curPage=1&dataNo=73640";
  const events = [
    {
      id: "haeundae-light-26",
      beach: "haeundae",
      name: "제13회 해운대 빛축제",
      place: "해운대해수욕장과 구남로",
      from: "2026-11-28",
      until: "2027-01-10",
      info: "야간 조명 관람 · 점등 시간은 공지 확인",
      url: lights,
    },
    {
      id: "millac-26",
      beach: "gwangalli",
      name: "제3회 밀락 루체 페스타",
      place: "광안리 인근 민락수변공원",
      from: "2026-11-14",
      until: "2027-01-10",
      info: "민락수변공원 일대의 빛 전시 · 운영 시간 확인",
      url: lights,
    },
    {
      id: "gwangalli-drone-26",
      beach: "gwangalli",
      name: "광안리 드론 공연",
      place: "광안리 해변",
      from: "2026-12-01",
      until: "2026-12-31",
      weekday: 6,
      times: [1140, 1260],
      info: "토요일 19시·21시 예정 · 날씨와 통신 상황에 따라 변경 가능",
      url: "https://www.visitbusan.net/schedule/view.do?boardId=BBS_0000009&dataSid=6521&menuCd=DOM_000000204012000000",
    },
    {
      id: "countdown-27",
      beach: "gwangalli",
      name: "2027 카운트다운 부산",
      place: "광안리 해변",
      from: "2026-12-31",
      until: "2026-12-31",
      times: [1320],
      length: 130,
      info: "12월 31일 22시부터 다음 날 0시 10분까지 예정",
      url: "https://www.busan.go.kr/eng/bsevents/1766345",
    },
  ];
  const activities = {
    haeundae: [
      "구남로에서 만나기",
      "해변 산책",
      "전통시장 둘러보기",
      "동백섬 쪽으로 걷기",
    ],
    gwangalli: [
      "광안대교 사진 남기기",
      "바다 앞 카페",
      "해양 스포츠 운영 문의",
      "저녁 바다 산책",
    ],
    songjeong: ["해변 따라 걷기", "서핑 강습 일정 문의", "서핑 풍경 감상"],
    songdo: [
      "바다 산책로 걷기",
      "해상 케이블카 운영 확인",
      "해변에서 사진 찍기",
    ],
    "dadaepo-west": ["모래밭 산책", "낙동강 하구 바라보기", "노을 사진 남기기"],
    "dadaepo-east": ["동측 조형물 찾기", "해안 산책로 걷기", "벤치에서 쉬기"],
    ilgwang: ["해변 산책", "갈맷길 구간 확인", "바다 앞 휴식"],
    imrang: ["해맞이마을 들르기", "해송과 모래밭 산책", "갈맷길 시작점 찾기"],
  };
  const ideas = [
    {
      title: "광안리 저녁 산책",
      label: "저녁 바다",
      id: "gwangalli",
      steps: [
        [1010, 50, "바다 앞 카페"],
        [1080, 50, "해변 따라 걷기"],
        [1160, 25, "광안대교 야경 사진"],
      ],
    },
    {
      title: "다대포 두 해변 산책",
      label: "한적한 오후",
      id: "dadaepo-east",
      steps: [
        [820, 60, "동측 해안 산책로"],
        [920, 45, "휴식과 간식"],
        [1005, 60, "서측 모래밭 걷기", "dadaepo-west"],
      ],
    },
    {
      title: "해운대와 송정의 하루",
      label: "동부산 하루",
      id: "haeundae",
      steps: [
        [625, 70, "구남로와 해변 걷기"],
        [720, 70, "전통시장 점심"],
        [875, 90, "송정 바다 구경", "songjeong"],
      ],
    },
  ];
  const links = {
    festival: "https://www.busan.go.kr/eng/bsevents",
    city: "https://www.data.go.kr/data/15043252/fileData.do",
    trails:
      "https://www.gijang.go.kr/tour/index.gijang?menuCd=DOM_000000301002002002",
    safety:
      "https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=summerWaterPlay&menuSn=4",
    sea: "https://www.weather.go.kr/w/forecast/ocean.do",
    warning: "https://www.weather.go.kr/w/weather/warning/status.do",
    rip: "https://www.weather.go.kr/w/forecast/ocean/ripcurrent.do",
    drone: "https://www.gwangallimdrone.co.kr/",
  };
  globalThis.Bada = { beaches, events, activities, ideas, links };
})();
