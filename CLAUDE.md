# pipe5 — 배관·하수구·누수 사이트 열여섯 개(배관 9·커튼 5·청소 2)를 한 코드로 (시험용, 업체 미정)

Next.js 14 정적 빌드. **사이트 하나 = `sites/<key>.json` 한 파일**(a~p, 필드 설명 `sites/SCHEMA.md`). 코드에는 업종 문구를 적지 않는다.

## 조건
- 업체가 아직 없다. 상호는 임시, **전화번호 없음**(`phone: ""` 이면 전화 버튼·번호가 어디에도 안 나온다. 넣으면 전부 되살아난다).
- 쓰지 않는 것: 사업자 정보·주소, 경력·자격·보유 장비 대수·출발지, 가격 숫자, 도착 시간, 24시·당일·무료 점검·보증, 후기·사례.
- 사진은 자유 이용 사진이고 **작업 예시 사진**으로만 쓴다. 출처는 `public/img/CREDITS.json`, `/about/#credits`. 없으면 사진 자리는 렌더되지 않는다.
- 사이트끼리 서로 링크하지 않는다.

## 구조
- `lib/site.ts` 가 `SITE` 환경변수(기본 a)로 설정을 읽는다. `lib/svc.ts`·`components/*`·`app/*` 는 설정만 쓴다.
- 키워드 페이지(다음 단계): `sites/<key>.pages.json`(`{pages, sido, cities}`), 새로 쓴 글 `content/<key>/pages/<슬러그>.json`, 조합기 `lib/combo.ts`(지금은 자리표시). Q&A 는 설정의 `qna[]` + `content/<key>/qna/*.md`, 글은 `content/<key>/blog/*.md`.
- 나눠 열기: 설정 `drip.launch`(오픈일). 묶음 1 = 오픈일, 그 뒤 하루에 묶음 하나. 비어 있으면 묶음 1만.
- 홈 링크 묶음: pages 의 `homeLink: true` 인 열린 쪽을 설정 `homeLinks` 개까지 홈 아래에 시·도별로 접어 건다.
- 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.

## 명령
```bash
python -I scripts/check_site.py a            # 설정 글자 수·개수·금지 표현
SITE=a python -I scripts/make_og.py          # og 이미지(.og/a → public/og)
SITE=a npx next build
rm -rf out/_none out/area/_none out/blog/_none out/qna/_none && python -I scripts/postbuild.py out
python -I C:/Users/jdhwa/.claude/skills/site-launch/scripts/check_all.py .
bash scripts/deploy.sh a                     # deploy-a 브랜치로 (url 이 .invalid 면 멈춘다)
```
GitHub Actions(`.github/workflows/deploy.yml`)가 a~p 를 따로 빌드한다. `scripts/postbuild.py`·`rss_posts.py`·`scripts/drip/` 는 다른 사이트와 같은 공용본이라 고치지 않았다(`.ops.json` 의 전체 쪽 수·일정은 `data/` 가 없어 비어 나온다).

## 시험 규칙
질문형 글 30%·사이트별 상단 메뉴는 이 저장소 사이트(a~p) 전용 규칙이다 — `TEST13.md` 를 먼저 읽는다. 다른 사이트·스킬에는 적용하지 않는다.
