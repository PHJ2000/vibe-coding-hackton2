# 바다약속 · 부산 해변 여행 수첩

하루에 들를 부산 해변을 고르고, 만날 장소와 시간표를 정한 다음 동행자에게 보낼 초대장을 만듭니다. 서버 가입, 결제, 외부 지도 키 없이 사용할 수 있습니다. 직접 그린 해변 그림을 포함해 실행에 필요한 파일은 모두 저장소에 있습니다.

**[설치 없이 바다약속 열기 · BadaBusan.html](portable/BadaBusan.html)** · 85 KiB

GitHub 파일 화면에서 **Download raw file**을 눌러 저장하고 브라우저로 여세요. 기기 저장소를 지우거나 파일을 옮기기 전에는 개인 백업을 따로 받으세요. [SHA-256](portable/SHA256SUMS.txt)으로 파일을 확인할 수 있습니다.

## 첫 여행 만들기

- `index.html`을 최신 브라우저로 열거나 아래 명령으로 만든 `dist/BadaBusan.html` 한 파일을 엽니다. 오프라인에서도 검색, 일정 작성, 파일 저장과 인쇄가 됩니다. 외부 안내와 링크 공유에는 연결이 필요합니다.
- 해변을 누르면 교통 안내와 활동이 나옵니다. 지역·테마로 걸러 보거나 하트를 눌러 찜하세요. 기존 `favorite-beaches` 값 중 알려진 해변 ID는 같은 사이트에서 처음 열 때 가져옵니다.
- **내 일정**에서 여행 이름, 날짜와 만날 곳을 정하고 각 장소의 시작 시각, 체류 시간과 비용을 채웁니다. **추천 코스**는 새 수첩에 담깁니다. 일정은 시각순으로 정렬되며 겹치는 시간은 저장 전에 알립니다. 이동 시간을 직접 확보하세요.
- **확정 인원**을 누르고 동행자의 별명과 직접 받은 참석 답변을 기록합니다. 예상 경비를 본인과 참석 확정자 수로 나눈 금액과 나머지를 따로 표시합니다. 금전 거래는 지원하지 않습니다.
- 일정 항목을 눌러 수정하거나 삭제합니다. 되돌리기는 직전 변경 한 번에 적용되며 다른 수첩으로 전환하거나 페이지를 닫으면 끝납니다.
- **날짜별 행사**에서 날짜를 바꾸면 현재 여행 날짜가 함께 바뀝니다. 기존 행사 일정이 기간 밖으로 이동했거나 공지된 시작 시각과 다른 경우 일정에 표시합니다.

한국 표준시로 당일에 시작하는 일정 18개, 수첩 24권, 여행당 동행자 30명까지 저장합니다. 체류 시간은 5~480분이고 다음 날로 넘어갈 수 있습니다. 시각은 제안값이며 예약이나 공연 소요 시간을 보장하지 않습니다.

## 공유 범위와 복구

| 항목 | 공개 일정 | 비용·개인 메모·답변·별명 | 다른 기기에서 편집 |
| --- | --- | --- | --- |
| 초대 문구, 인쇄, 달력 | 포함 | 제외 | 달력 앱에서 개별 편집 |
| 초대장 파일 또는 링크 | 포함 | 제외 | 새 여행으로 복사 |
| 현재 여행 개인 백업 | 포함 | 포함 | 새 여행으로 복원 |

공개 일정에는 날짜와 여행 이름, 만날 곳, 일정 이름과 장소, 시각이 포함됩니다. 해당 입력란에는 연락처나 민감한 내용을 적지 마세요. 초대 메시지는 자동 전송되지 않습니다. 초대장 파일과 링크는 가진 사람이 누구나 읽고 수정할 수 있으며 진위를 확인하지 않습니다. 웹 주소에서만 길이 제한 이내의 초대 링크를 만들 수 있습니다. 데이터는 주소의 `#invite=` 뒤에 넣습니다. 로컬 주소는 상대방 기기에서 열리지 않으니 파일이나 문구를 사용하세요.

`.invite.bada.json`과 `.private.bada.json`은 **저장·열기**에서 미리 확인한 다음 새 여행으로 추가합니다. 파일 한도는 200,000바이트입니다. 개인 백업은 평문이며 현재 한 여행만 포함합니다. 기기를 바꾸기 전에 각 여행을 따로 보관하세요. 달력은 [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545)에 맞춰 UTC 시각과 UTF-8 줄 접기를 사용합니다. 달력 앱은 기기 시간대에 따라 시각을 바꿔 표시할 수 있습니다.

여행 기록은 현재 브라우저의 사이트 저장소에 보관합니다. 사생활 보호 모드, 파일 이동, 브라우저 청소와 기기 변경으로 사라질 수 있습니다. 저장 실패나 다른 탭의 변경을 감지하면 덮어쓰기를 멈춥니다. 수정 중인 여행을 백업하고 새로 고친 뒤 복원하세요. 같은 여행은 한 탭에서만 편집하세요. 전체 삭제는 사이트 데이터와 따로 내려받은 파일 양쪽에서 진행합니다.

## 개발 및 배포

실행에는 정적 파일만 필요합니다. 개발과 검증에는 Node.js 22와 npm, Playwright을 사용합니다.

```sh
npm ci
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:browser
ENGINE=firefox npm run test:browser
ENGINE=webkit npm run test:browser
BADA_BUNDLE=1 npm run test:browser
BADA_BUNDLE=1 ENGINE=firefox npm run test:browser
BADA_BUNDLE=1 ENGINE=webkit npm run test:browser
```

설치된 Chrome은 `PLAYWRIGHT_CHANNEL=chrome`으로 선택할 수 있습니다. 브라우저 검사는 로컬 임시 서버, 격리된 브라우저 저장소와 모의 클립보드를 사용합니다. 배포할 때는 별도 HTTPS 출처에 `dist/BadaBusan.html`을 `index.html`로 올리거나 원본 `index.html`, `styles.css`, `data/`와 `scripts/`를 함께 올리세요. 외부 분석 스크립트를 추가하지 마세요. 같은 출처의 스크립트는 수첩 데이터에 접근할 수 있습니다.

## 정보와 갱신

- 해변 8곳은 [부산시 해수욕장 현황](https://www.data.go.kr/data/15043252/fileData.do)을 기준으로 정리했습니다. 다대포 동측과 서측을 구분합니다. 교통과 주변 안내는 [비짓부산](https://www.visitbusan.net/index.do?lang_cd=ko&menuCd=DOM_000000201001001000&uc_seq=373), [기장군 문화관광](https://www.gijang.go.kr/tour/index.gijang?menuCd=DOM_000000301002002002) 등 각 장소에 연결된 원문을 참고했습니다.
- 2026년 12월 12일에 [해운대와 민락 일대 빛 행사](https://www.busan.go.kr/news/snsbusan05/view?curPage=1&dataNo=73640), [광안리 공연](https://www.visitbusan.net/schedule/view.do?boardId=BBS_0000009&dataSid=6521&menuCd=DOM_000000204012000000), [수영구 일정](https://www.suyeong.go.kr/board/view.suyeong?boardId=BBS_0000287&categoryCode1=suyeong&dataSid=209249&menuCd=DOM_000000103001011000&startPage=1&type=calendar), [부산 카운트다운](https://www.busan.go.kr/eng/bsevents/1766345)을 확인했습니다. 일부 일정만 수록하며 변경과 취소는 자동 반영되지 않습니다. 방문 전 주최 측 공지를 확인하세요.
- [기상청 해상 예보](https://www.weather.go.kr/w/forecast/ocean.do)와 [국민안전24 물놀이 행동요령](https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=summerWaterPlay&menuSn=4)을 확인하고 해변의 현장 통제와 안내에 따르세요. 이 서비스는 입수 가능 여부를 판단하지 않습니다.
- 행사 추가 시 `data/beachData.js`에서 기존 ID와 기록은 유지하고 새 ID, 적용 일자, 필요 시 요일과 공연 시작 시각, 출처 링크를 입력합니다. 위 검사를 다시 실행하고 HTML을 다시 빌드하세요.

## 단일 파일 확인

`portable` 폴더에서 `sha256sum -c SHA256SUMS.txt`를 실행합니다. macOS에서는 `shasum -a 256 -c SHA256SUMS.txt`를 사용할 수 있습니다. Windows PowerShell에서는 `Get-FileHash .\BadaBusan.html -Algorithm SHA256`의 결과를 대조하세요.

소스를 바꿨다면 위의 개발 환경을 준비한 뒤 저장소 루트에서 `npm run build`로 다시 만드세요. 새 `dist/BadaBusan.html`을 점검한 다음 배포용 파일과 체크섬을 함께 갱신합니다.
