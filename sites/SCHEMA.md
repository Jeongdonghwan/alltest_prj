# sites/<key>.json — 사이트 하나의 설정 (본: sites/a.json)

점검: `python -I scripts/check_site.py <key>` — 통과할 때까지 고친다. 코드(app·components·lib)에는 업종 문구를 적지 않는다.

## 글 규칙 (전 필드)
- 업체가 아직 없는 사이트다. **지어낸 업체 사실 금지**: 경력·자격·보유 장비 대수·출발지·도착 시간·24시간·당일·무료 점검·보증·후기·가격 숫자·사례.
- "~합니다"체 사실 문장으로 ① 작업이 어떻게 이뤄지는지 ② 부르기 전에 무엇을 확인하는지 ③ 비용이 무엇에 따라 달라지는지만. 업계에서 널리 알려진 내용만(확실하지 않은 기술 주장 금지).
- 금지: "~하신가요?", "지금 바로", "믿을 수 있는", 이모지, 메타 문구("이 글에서는"), title·description 의 "블로그·안내·정리·가이드".
- title 은 `영업 지역 + 검색되는 말`, 40자 이하. 상호를 뺀 채로 적는다 — 40자 안에 들어가면 코드가 ` | 상호`를 붙인다(home.title·about.title 만 상호를 직접 적는다).
- description 45~80자(home 은 72~80자). 전화번호를 적지 않는다(phone 이 있으면 코드가 80자 안에서 붙인다). 같은 낱말을 되풀이하지 않는다.

## 필드
| 필드 | 설명 | 제한 |
|---|---|---|
| `key` | 파일 이름과 같은 한 글자(a~p). 빌드 `SITE=<key>` | |
| `brand` | 임시 상호. 로고·JSON-LD name (title 에는 안 넣는다) | 짧게(4~6자) |
| `tail` | title 끝에 붙는 업종 낱말(` | 하수구업체`). 상호 대신 — 2026-12-17 결정 | 네이버 월 검색수 확인 |
| `tagline` | 로고 아래 작은 글씨, og 이미지 아랫줄 | 15자 안팎 |
| `regions` | 영업 지역, `·` 로 잇는다 (`서울·경기·인천` 또는 `전국`) | |
| `areaServed` | JSON-LD areaServed — 행정구역 정식 이름 배열 | |
| `url` | 도메인. 미정이면 `https://<key>.example.invalid`(배포가 건너뛴다) | |
| `phone` | 전화. 빈 문자열이면 전화 버튼·번호가 전부 안 나온다 | |
| `naverVerify` `googleVerify` | 소유확인 content 값 | |
| `homeLinks` | 홈 아래 링크 묶음에 거는 쪽 수(pages 의 `homeLink:true` 중) | 숫자 |
| `drip` | `{launch:'YYYY-MM-DD'|'', firstOpen:1000, perDay:500}` — launch 가 비면 묶음 1만 | |
| `tone` | `{ink, ink2, a1, a2}` — 짙은 바탕 둘 + 강조색 둘. 사이트마다 다르게 | `#rrggbb` |
| `gearLabel` | 서비스 쪽 요약 칸의 장비 줄 이름(예: "쓰는 장비") | |
| `keywords` | 홈 meta keywords — 서비스 말 + 주요 지역 | 8~14개 |
| `knowsAbout` | JSON-LD knowsAbout | 5~10개 |
| `footer` | 푸터 한 줄 — 다루는 작업 | 80자 이하 |
| `home.title` `home.desc` | 홈 title(상호 포함, ≤40)·description | 72~80자 |
| `home.h1` `h1sub` `lead` | 히어로 제목·부제·설명 | lead 80~140자 |
| `home.specs` | 히어로 아래 칸 `[[이름, 값], [이름, 값]]` (지역 칸은 코드가 넣는다) | 2개 |
| `home.kindsTitle` `kindsSub` | "다섯 가지" 섹션 제목·부제 | |
| `home.svcTitle` | 작업 종류 섹션 제목(예: "막힘 작업 네 가지") | |
| `home.prepTitle` `prepLead` | 부르기 전에 확인할 것 띠 | |
| `home.photoTitle` `photoSub` | 사진 섹션(사진이 3장 이상일 때만 나온다) | |
| `home.areaSub` | 작업 지역 섹션 부제 | |
| `home.closingTitle` `closingLead` | 마무리 띠·각 쪽 문의 자리 문구(전화를 전제로 쓰지 않는다) | |
| `home.faq` | `[{q, a}]` | 6개, a 는 2~3문장 |
| `kinds` | `{labelFit, labelJob, items:[{code:'01'…, kind, fit, job}]}` — 자리·종류 다섯 가지 | 5개 |
| `prep` | `[[이름, 설명]]` 부르기 전에 확인할 것 | 6개 |
| `svcOrder` | 서비스 키 순서. 키 = `/service/<키>/` 주소(공백 없는 한글) | 3~6개 |
| `svc.<키>` | `name`(h1) `short` `title`(≤40) `desc`(45~80) `one`(한 줄 정의, "~작업"으로 끝남) `gear`(` · ` 로 잇는 장비 일반명) `words[]`(검색 단어 4~6) `cost`(비용을 가르는 것, 숫자 없음) `photoTag` | |
| `svc.<키>.body` | `[{h, p}]` | 3개, p 250~400자 |
| `svc.<키>.qa` | `[{q, a}]` 마지막은 비용 질문 | 4개 |
| `svc.<키>.photoTag` | 사진 주제: `drain` `toilet` `sink` `leak` `pipe` `tool` `top` 중 하나 | |
| `pages.service` | `{title, desc, h1, lead}` | |
| `pages.area` | `{title, desc, lead, cityTitle, cityDesc, cityH1, cityLead, cityCrumb}` — city* 의 `{c}` 가 지역 이름으로 바뀐다 | cityTitle 은 5자 지역 이름을 넣어 ≤40 |
| `pages.qna` | `{title, desc, lead}` | |
| `pages.blog` | `{title, desc, h1, lead}` | |
| `pages.about` | `{title(상호 포함), desc, lead, workP, noteP}` — 회사 소개가 아니라 "이 사이트가 다루는 작업과 지역" | |
| `qna` | `[{slug(공백 없이 `-`), q, title, description(45~80), service(svc 키), date, answer(첫 문장 = 직접 답), sections:[{h, blocks:[문단…]}]}]` | 6~10개, 섹션 3개 |
| `nav` | 상단 메뉴 `[{t, h, sub?: [[글자, 주소]]}]` — 사이트 주제 낱말·질문형 이름, 있는 페이지만 (TEST13.md) | |
| `slim` | true 면 링크를 일반 `<a>` 로 만들고 배포에서 쪽별 `index.txt` 를 뺀다(서버 용량 시험, p 만) | |
