"""사이트 하나의 첫 묶음 키워드 페이지 목록 → sites/<key>.pages.json (TEST13.md)
  python -I scripts/build_pages.py <key> [--n 1000]
일반형(kind k) 70% = 지역 × 검색어(설정 svc.words), 질문형(kind q) 30% = 지역 × 질문 검색어(아래 Q, 네이버 월 검색수 2026-12-18 조회, n·o·p 는 12-21).
지역: 행정안전부 행정동별 세대수 2026.09.30 — 시·도, 그 아래 시·군·구(세대 많은 순). 특별·광역시의 구는 '서울 강남구' 꼴.
"""
import csv, json, math, re, sys
from collections import Counter, defaultdict
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SHORT = {'서울특별시': '서울', '부산광역시': '부산', '대구광역시': '대구', '인천광역시': '인천', '대전광역시': '대전', '울산광역시': '울산',
         '세종특별자치시': '세종', '경기도': '경기', '강원특별자치도': '강원', '충청북도': '충북', '충청남도': '충남', '전북특별자치도': '전북',
         '경상북도': '경북', '경상남도': '경남', '제주특별자치도': '제주'}
METRO = {'서울', '부산', '대구', '인천', '광주', '대전', '울산'}
# 질문형 검색어: (화면 표기, 작업 종류 키, 월 검색수)
Q = {
 'a': [('변기 막혔을때', '변기막힘', 28630), ('변기 뚫는법', '변기막힘', 28410), ('싱크대 막혔을때', '싱크대막힘', 3670), ('변기막힘 원인', '변기막힘', 170), ('막힌 하수구 뚫는법', '하수구막힘', 35)],
 'b': [('누수탐지 방법', '누수탐지', 270), ('천장누수 원인', '아파트누수', 220), ('누수 원인', '누수탐지', 130), ('누수 확인', '배관누수', 90), ('아파트 누수 원인', '아파트누수', 50)],
 'c': [('보일러 배관청소 방법', '배관청소', 180), ('녹물 제거 방법', '배관청소', 90), ('누수 확인', '누수공사', 90), ('배관청소 방법', '배관청소', 15), ('배관 막혔을때', '배관청소', 15)],
 'd': [('막힌 변기 뚫는법', '변기막힘', 4360), ('변기가 막혔을때', '변기막힘', 2060), ('변기 물 안내려감', '변기막힘', 640), ('화장실 변기 막혔을때', '변기막힘', 630), ('막힌 싱크대 뚫는법', '싱크대막힘', 360)],
 'e': [('옥상방수 방법', '옥상방수누수', 450), ('누수탐지 방법', '누수탐지', 270), ('천장누수 원인', '누수탐지', 220), ('수도 누수 확인방법', '수도누수', 130), ('바닥누수 원인', '보일러배관누수', 15)],
 'f': [('커튼 종류', '거실커튼', 760), ('거실커튼 추천', '거실커튼', 530), ('암막커튼 추천', '암막커튼', 450), ('커튼 설치방법', '커튼설치', 210), ('방한커튼 추천', '방한커튼', 60)],
 'g': [('블라인드 설치방법', '콤비블라인드', 3310), ('블라인드 종류', '우드블라인드', 880), ('블라인드 추천', '롤스크린', 290), ('콤비블라인드 설치방법', '콤비블라인드', 60), ('블라인드 실측방법', '허니콤블라인드', 35)],
 'h': [('전동커튼 셀프설치', '전동커튼', 100), ('전동스크린 설치방법', '전동블라인드', 50), ('커튼레일 종류', '입주커튼블라인드', 50), ('커튼 브랜드 추천', '입주커튼블라인드', 50), ('베란다 블라인드 추천', '사무실블라인드', 30)],
 'i': [('싱크대수전 셀프교체', '수전교체', 5290), ('세면대수전 셀프교체', '세면대교체', 650), ('싱크대수전 교체방법', '수전교체', 470), ('변기 교체하는법', '변기교체', 250), ('수도꼭지 교체방법', '수전교체', 120)],
 'j': [('보일러 배관청소 방법', '난방배관청소', 180), ('하수구냄새 제거방법', '하수구냄새제거', 120), ('녹물 제거방법', '수도배관청소', 90), ('하수구 냄새 원인', '하수구냄새제거', 40), ('배관청소 방법', '배관청소', 15)],
 'k': [('커튼레일 종류', '가림막커튼', 50), ('방음커튼 추천', '방음커튼', 70), ('방한커튼 추천', '방풍비닐커튼', 60), ('커튼 종류', '공간분리커튼', 760), ('커튼 셀프설치', '가림막커튼', 480)],
 'l': [('셀프 입주청소', '아파트입주청소', 1590), ('입주청소 방법', '아파트입주청소', 1130), ('셀프 입주청소 준비물', '아파트입주청소', 580), ('입주청소 시기', '아파트입주청소', 210), ('셀프 이사청소', '이사청소', 130), ('원룸 청소방법', '원룸오피스텔입주청소', 35)],
 'm': [('화장실 바닥 청소방법', '부분청소', 220), ('물때 청소', '부분청소', 120), ('화장실 찌든때 청소', '부분청소', 100), ('세면대 물때 청소', '부분청소', 90), ('계단 청소방법', '사무실청소', 35), ('욕실 찌든때 청소', '부분청소', 25)],
 'n': [('커튼 추천', '쉬폰커튼', 360), ('커튼 길이', '커튼제작', 250), ('커튼 다는법', '나비주름커튼', 190), ('커튼 사이즈', '커튼제작', 120), ('커튼 주름 종류', '나비주름커튼', 90), ('커튼 세탁방법', '린넨커튼', 90)],
 'o': [('수도계량기 보는법', '누수공사', 1220), ('수도계량기 잠그기', '누수공사', 180), ('수도 얼었을때', '수도동파', 130), ('누수 원인', '누수공사', 130), ('동파 예방', '수도동파', 310)],
 'p': [('세면대 뚫는법', '세면대막힘', 1580), ('화장실 막혔을때', '화장실하수구막힘', 940), ('하수구 막혔을때', '하수구뚫음', 360), ('세면대 막혔을때', '세면대막힘', 260), ('욕조 막혔을때', '화장실하수구막힘', 220)],
}
ANGLE_K = ['증상과 원인을 먼저 짚는다', '맡기기 전에 확인할 것을 먼저 짚는다', '작업 순서를 줄기로 삼는다', '비용이 갈리는 점을 줄기로 삼는다(숫자 없이)',
           '건물 종류(아파트·빌라·단독주택·상가)에 따른 차이를 줄기로 삼는다', '직접 해 볼 수 있는 것과 맡길 일의 경계를 줄기로 삼는다']

key = sys.argv[1]
N = int(sys.argv[sys.argv.index('--n') + 1]) if '--n' in sys.argv else 1000
S = json.load(open(ROOT / f'sites/{key}.json', encoding='utf-8'))
ALL = ['서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주']
want = ALL if S['regions'] == '전국' else S['regions'].split('·')

# 지역: 시·도 → 시·군·구(세대 많은 순)
hh = defaultdict(int)
for r in csv.DictReader(open(ROOT / 'keywords/raw/mois_households_20260930.csv', encoding='cp949')):
    # 자료의 '전남광주통합특별시'(2026 통합)는 검색에서 쓰는 이름대로 광주(구)·전남(시·군)으로 나눈다
    sd = ('광주' if r['시군구명'].endswith('구') else '전남') if r['시도명'] == '전남광주통합특별시' else SHORT[r['시도명']]
    if sd in want and r['시군구명'] and r['읍면동명']:
        hh[(sd, r['시군구명'].split(' ')[0])] += int(r['전체세대수'].replace(',', '') or 0)
short = lambda s: re.sub(r'(시|군)$', '', s) if len(s) > 2 else s
names = Counter(short(g) for (sd, g) in hh if sd not in METRO)
places = [dict(place=sd, unit='시·도', parent='', city=sd, sido=sd) for sd in want]
for (sd, g), _ in sorted(hh.items(), key=lambda x: -x[1]):
    if sd in METRO: places.append(dict(place=f'{sd} {g}', unit='구', parent=sd, city=sd, sido=sd))
    else:
        nm = short(g)
        if names[nm] > 1 or nm in ALL: nm = f'{sd} {nm}'
        places.append(dict(place=nm, unit='시·군', parent=sd, city=nm, sido=sd))

# 일반형 검색어: 작업 종류를 돌아가며 한 낱말씩
svc_of, words = {}, []
for i in range(5):
    for k in S['svcOrder']:
        ws = S['svc'][k]['words']
        if i < len(ws) and ws[i] not in svc_of: svc_of[ws[i]] = k; words.append(ws[i])
NQ = round(N * 0.3); NK = N - NQ
W = min(len(words), math.ceil(NK / len(places)) + 1)
pages, seen, cnt = [], set(), Counter()
for pl in places:
    for kind, items, cap in (('k', [(w, svc_of[w]) for w in words[:W]], NK), ('q', [(q, s) for q, s, _ in Q[key]], NQ)):
        for w, svc in items:
            if cnt[kind] >= cap: break
            kw = f"{pl['place']} {w}"; slug = kw.replace(' ', '-')
            assert slug not in seen, slug
            seen.add(slug); cnt[kind] += 1; n = len(pages) + 1
            pages.append(dict(n=n, no=n, kw=kw, slug=slug, label=pl['place'], place=pl['place'], city=pl['city'], word=w, service=svc, mod='', unit=pl['unit'],
                              prio=1, wave=1, parent=pl['parent'], sido=pl['sido'], kind=kind, homeLink=True,
                              h1max=40 - len(kw) - 1, angle=ANGLE_K[n % len(ANGLE_K)] if kind == 'k' else ''))
assert len(pages) == N, (len(pages), cnt)
assert all(p['service'] in S['svc'] for p in pages) and min(p['h1max'] for p in pages) >= 12, min(pages, key=lambda p: p['h1max'])
sido = [s for s in want if any(p['sido'] == s for p in pages)]
cities = {s: [s] + list(dict.fromkeys(p['city'] for p in pages if p['sido'] == s and p['city'] != s)) for s in sido}
json.dump({'pages': pages, 'sido': sido, 'cities': cities}, open(ROOT / f'sites/{key}.pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(key, '페이지', len(pages), dict(cnt), '지역', len({p['place'] for p in pages}), '/', len(places), '낱말', W, '허브', sum(len(v) for v in cities.values()),
      '| 가장 긴', max(pages, key=lambda p: len(p['kw']))['kw'], '| 예', pages[0]['kw'], '·', [p['kw'] for p in pages if p['kind'] == 'q'][0])
