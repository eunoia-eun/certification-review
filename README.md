# 학교 건강확인서 상담 보조 (내부용)

해외 주재원 자녀의 학교 입학용 건강확인서 발급 상담을 돕는 **내부 직원 전용** 웹 도구.
학교(양식)를 선택하면 요구 검사 ↔ 당원 제공 검사를 매칭해 **가능 / 조건부 / 불가** 와
사유·본인부담·준비사항을 한 화면에 보여준다.

본 도구는 **의학적 진단이나 법적 효력을 갖지 않는다.** 최종 발급은 담당의 판단을 따른다.

## 빠른 시작

```bash
npm install
npm run dev          # http://localhost:5173
```

다른 npm 스크립트:

```bash
npm run data:validate              # data/ JSON 스키마·매핑 검증
npm run school:match -- XLIS       # XLIS 학교 매칭 결과를 콘솔에 출력
npm run school:match -- SEISEN     # SEISEN 학교 매칭 결과
npm run test:detect                # detectFromText 단위 테스트
npm run build                      # 정적 빌드 (배포는 본 MVP 범위 밖)
```

CLI와 웹은 `src/core/` 의 동일한 매칭 모듈을 사용하므로 결과가 항상 일치한다.

## 화면 구성 (탭 3개)

1. **등록 학교** — 학교 검색·선택 → 요약 + 상세 매칭 표 (기존 흐름)
2. **PDF 분석** — 영문 텍스트 PDF 업로드, 추출된 키워드 자동 감지, 직원이
   체크/수정 후 매칭 (Phase 1)
3. **당원 검사** — `data/tests.json` 전체 카탈로그를 구분/상태/검색으로 필터링

## 데이터 (JSON, 직원이 직접 편집)

진실의 원천은 `data/` 아래 3개 파일이다. 관리자 UI 는 두지 않는다.

### `data/tests.json` — 당원 제공 검사 카탈로그

| 필드        | 설명                                                                |
| ----------- | ------------------------------------------------------------------- |
| `code`      | 검사 고유 코드 (영문 대문자·언더스코어). 매핑에서 참조             |
| `nameKo`    | 한국어 검사명                                                       |
| `category`  | `기본` 또는 `추가`                                                  |
| `status`    | `가능` / `조건부` / `불가` — 평소 우리가 그 항목을 수행 가능한지   |
| `note`      | 안내·주의 메모                                                      |
| `copayNote` | 본인부담 안내                                                       |
| `prepNote`  | 사전 준비사항(선택)                                                 |

### `data/schools.json` — 학교(양식) 카탈로그

| 필드                | 설명                                          |
| ------------------- | --------------------------------------------- |
| `id`                | 학교 고유 ID (예: `XLIS`, `SEISEN`)           |
| `name`              | 학교 공식 명칭                                |
| `country`           | 국가/지역                                     |
| `requiredTestCodes` | 학교가 요구하는 검사 코드 배열                |
| `schoolNotes`       | 학교 양식 특이사항 (선택)                     |

요구 코드(`requiredTestCodes`)는 **학교 양식 그대로의 항목**을 표현한다. 우리 검사
카탈로그(`tests.json`)와 동일한 코드를 써도 되고, 학교 측 고유 항목 코드를 따로 정의해도
된다(예: `COLOR_VISION`, `SCOLIOSIS_CHECK`). 매핑은 `mappings.json` 에서 정의한다.

### `data/aliases-en.json` — 영문 표현 → 검사 코드 매핑 (Phase 1)

PDF 분석 탭에서 사용한다. `tests.json` 의 모든 `code` 와 학교 양식 전용 코드
(`COLOR_VISION`, `SCOLIOSIS_CHECK` 등)에 대해 영문 별칭(`patterns[]`)을 둔다.

| 필드       | 설명                                                            |
| ---------- | --------------------------------------------------------------- |
| `code`     | `tests.json` 또는 학교 요구 코드                                |
| `patterns` | 영문 표현 배열. 단어 경계 + 대소문자 무시 매칭                  |

직원이 수동으로 유지한다. 새 학교 양식에서 자주 보이는 표현을 발견하면 해당
`code` 의 `patterns` 에 한두 개 추가한다. `npm run test:detect` 가 회귀를 잡는다.

### `data/mappings.json` — 학교 요구 ↔ 우리 검사 매핑

| 필드            | 설명                                                                          |
| --------------- | ----------------------------------------------------------------------------- |
| `schoolId`      | `schools.json` 의 `id`                                                        |
| `requiredCode`  | 학교 양식의 요구 코드                                                         |
| `ourTestCode`   | 매핑되는 우리 `tests.json` 코드 (없으면 `null`)                              |
| `gapType`       | `커버됨` / `우리불가` / `대체필요`                                            |
| `message`       | 상담사가 학부모에게 안내할 한 줄 (대체 검사, 외부 의뢰 등)                    |

표시 상태(`가능 / 조건부 / 불가`)는 다음 규칙으로 자동 도출된다:

- `gapType = 커버됨` → 우리 검사의 `status` 를 그대로 표시
- `gapType = 우리불가` → **불가**
- `gapType = 대체필요` → **조건부** (메시지에 대체안 명시)

## 새 학교 추가 예시 — XLIS / SEISEN 패턴

1. `data/tests.json` 에 부족한 검사가 있으면 먼저 추가.
2. `data/schools.json` 에 학교 항목 추가:

   ```json
   {
     "id": "ABC",
     "name": "ABC International School",
     "country": "싱가포르",
     "requiredTestCodes": ["HEIGHT_WEIGHT", "VISION", "TB_IGRA", "DENTAL"],
     "schoolNotes": "결핵 검사는 IGRA 가능, 치과는 별도 양식."
   }
   ```

3. `data/mappings.json` 에 학교의 **모든** `requiredCode` 매핑 추가. 누락이 있으면
   `npm run data:validate` 가 오류로 잡는다.

   ```json
   { "schoolId": "ABC", "requiredCode": "HEIGHT_WEIGHT", "ourTestCode": "HEIGHT_WEIGHT", "gapType": "커버됨", "message": "기본 신체계측으로 커버." }
   { "schoolId": "ABC", "requiredCode": "DENTAL", "ourTestCode": "DENTAL", "gapType": "커버됨", "message": "당원 치과 미운영, 외부 치과 의뢰 안내." }
   ```

4. `npm run data:validate` → 통과 확인.
5. `npm run school:match -- ABC` → 결과 확인 후, 웹에서도 동일하게 보이는지 확인.

## 폴더 구조

```
data/
  tests.json        # 우리 제공 검사 카탈로그
  schools.json      # 학교(양식) 카탈로그
  mappings.json     # 학교 요구 ↔ 우리 검사 매핑
src/
  core/             # 웹·CLI 공용 매칭/검증 로직 (loadData, match, validate, types)
  cli/              # validate / match 명령 진입점
  components/       # SchoolPicker, SummaryCard, AttentionList, DetailTable
  App.tsx, main.tsx, styles.css
AGENTS.md           # 코드 작업 시 지켜야 할 안전 가이드
```

## PDF 분석 탭 사용법 (Phase 1)

1. **PDF 분석** 탭에서 영문 텍스트 PDF 를 업로드한다(스캔 PDF 미지원).
2. `data/aliases-en.json` 을 기준으로 검사 항목 후보가 자동 감지된다.
   각 항목 옆에 매칭된 영문 표현과 신뢰도(high/low)가 표시된다.
3. 직원이 체크박스로 항목을 켜고 끄거나, 수동으로 코드를 추가한다.
4. **매칭 실행** → `tests.json` 와 비교한 요약·상세 표가 생성된다.

업로드한 PDF 와 추출된 텍스트는 **브라우저 메모리에만 존재**하며 새로고침 시
사라진다. 서버에 업로드되지 않고 어디에도 저장되지 않는다. PDF 가 없을 때를
위해 영문 텍스트를 직접 붙여넣는 입력도 같은 탭에 있다.

## 완료 기준 (MVP)

- [x] `npm run data:validate` 통과
- [x] `npm run school:match -- XLIS` / `-- SEISEN` 결과가 웹 결과와 동일
- [x] `npm run test:detect` 통과
- [x] `npm run build` 통과
- [x] 샘플 데이터(XLIS·SEISEN) + README + 동작하는 웹 화면 (탭 3개)

## MVP에 의도적으로 포함하지 않은 것

예약·결제·EMR 연동, 개인정보(이름·주민번호 등) 입력/저장, 학부모 로그인·공개 URL,
PDF 업로드·자동 번역·LLM 자동 매핑, 모바일 앱/앱스토어. — `AGENTS.md` 참고.
