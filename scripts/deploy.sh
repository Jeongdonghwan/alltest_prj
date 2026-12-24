#!/usr/bin/env bash
# 사이트 하나의 빌드 결과(out/)만 deploy-<key> 브랜치로 올린다. GitHub Actions(.github/workflows/deploy.yml)가 main 푸시마다 + 매일 06:00 KST, 사이트 다섯 개를 따로 실행.
#   bash scripts/deploy.sh <key>          (key = sites/<key>.json, 주소는 그 파일의 url)
# 열 묶음은 날짜로 정한다(sites/<key>.json drip.launch — lib/site.ts OPEN_WAVE·make_og.py 가 같은 계산). 점검용 전체 빌드는 OPEN_WAVE=<큰 수> 를 앞에.
# 서버 갱신: cd /var/www/<폴더> && git fetch -q --depth 1 origin deploy-<key> && git reset -q --hard origin/deploy-<key>
set -euo pipefail
KEY=${1:?사이트 키(a~k)}
cd "$(dirname "$0")/.."
PY=$(command -v python3 || command -v python)
URL=$($PY -I -c "import json,sys;print(json.load(open(f'sites/{sys.argv[1]}.json',encoding='utf-8'))['url'])" "$KEY")
case "$URL" in *.invalid*) echo "sites/$KEY.json 의 url 이 아직 정해지지 않음($URL)"; exit 1;; esac
export SITE=$KEY
$PY -I scripts/make_og.py   # og 이미지(.og/<key> → public/og): 열린 묶음까지 없는 것만
rm -rf out
SITE_URL=$URL npx next build
rm -rf out/_none out/_none.txt out/area/_none out/area/_none.txt out/blog/_none out/blog/_none.txt out/qna/_none out/qna/_none.txt out/en/_none out/en/_none.txt  # 목록이 비었을 때 빌드용 자리표시
# slim 사이트: 쪽마다 생기는 index.txt(본문 사본, 링크를 일반 <a> 로 바꿔 쓰이지 않음 — next.config.js)를 뺀다. robots.txt·llms.txt 등은 이름이 달라 남는다
$PY -I -c "import json,sys;sys.exit(0 if json.load(open(f'sites/{sys.argv[1]}.json',encoding='utf-8')).get('slim') else 1)" "$KEY" && find out -name index.txt -type f -delete
grep -q "$URL" out/sitemap.xml || { echo "sitemap에 도메인이 없음"; exit 1; }
$PY -I scripts/postbuild.py out   # sitemap 나누기·llms.txt
$PY -I scripts/rss_posts.py out   # RSS = 블로그 글 최신 50편·본문 전체 (네이버 RSS 가이드, 2026-12-03)
REMOTE=$(git remote get-url origin)
BR=deploy-$KEY
# 바뀐 파일만 올린다 — 배포 브랜치 최신 커밋 위에 덧붙인다(og 이미지까지 매번 통째로 올리지 않게)
GD="$PWD/.deploy.git"
rm -rf "$GD"; git --git-dir="$GD" init -q -b "$BR"
git --git-dir="$GD" fetch -q --depth 1 "$REMOTE" "$BR" 2>/dev/null && git --git-dir="$GD" reset -q --soft FETCH_HEAD || true
git --git-dir="$GD" --work-tree=out add -A
git --git-dir="$GD" --work-tree=out -c user.name="$(git config user.name)" -c user.email="$(git config user.email)" \
  commit -q -m "deploy $KEY: $(date +%F)" || echo "바뀐 파일 없음"
git --git-dir="$GD" push -q "$REMOTE" "$BR"
rm -rf "$GD"
echo "$BR 갱신 완료: $(find out -name '*.html' | wc -l) html"
