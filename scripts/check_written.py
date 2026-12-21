"""새로 쓴 글 점검 — python -I scripts/check_written.py <key> [시작 번호 개수]   (write_brief.md 형식 규칙)
미달이 있으면 종료 코드 1. 번호를 안 주면 그 사이트의 쓴 글 전부 + h1sub 중복을 본다."""
import json, re, sys
from collections import Counter
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
key = sys.argv[1]
a, c = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1, 10**9)
pages = json.load(open(ROOT / f'sites/{key}.pages.json', encoding='utf-8'))['pages']
nsp = lambda t: len(re.sub(r'\s', '', t))
sents = lambda t: [x.strip() for x in re.split(r'(?<=[.?!])\s+', t) if len(x.strip()) > 8]
BAN = re.compile(r'렌탈|최고|최저가|1위|전문가|완벽|100%|24시|(당일|야간|주말)(에도)? ?(출동|방문|작업|시공|가능)|긴급 ?출동|무료 ?(점검|견적|방문)|보증(?!금)|환불|후기|\d[\d,]*\s*(원|만원|분 ?안|년 경력)|\d{2,4}-\d{3,4}')
CONJ = re.compile(r'^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)')
bad, subs, done, missing = [], Counter(), 0, 0
for p in pages:
    f = ROOT / f"content/{key}/pages/{p['slug']}.json"
    if not f.exists():
        if a <= p['n'] < a + c: missing += 1
        continue
    try: w = json.loads(f.read_text(encoding='utf-8'))
    except Exception as e: bad.append(f"{p['n']} {p['kw']}: JSON 깨짐 {e}"); continue
    subs[w.get('h1sub', '')] += 1
    if not (a <= p['n'] < a + c): continue
    done += 1; e = []; kw = p['kw']
    try:
        sub, sec, faq = w['h1sub'], w['sections'], w['faq']
        if not 8 <= len(sub) <= p['h1max']: e.append(f"h1sub {len(sub)}자(8~{p['h1max']})")
        if any(x in sub for x in p['place'].split(' ')): e.append('h1sub 에 지역 이름')
        if len(sents(w['lead'])) != 2: e.append(f"lead {len(sents(w['lead']))}문장")
        if w['summary'].count(kw) != 1: e.append(f"summary 키워드 {w['summary'].count(kw)}번")
        if not 7 <= len(sec) <= 8: e.append(f'절 {len(sec)}개')
        hk = [i for i, x in enumerate(sec) if kw in x['h']]
        if hk != [0, len(sec) - 1]: e.append(f'키워드 든 절 제목 위치 {hk}(첫 절·마지막 절만)')
        qh = sum(x['h'].rstrip().endswith('?') for x in sec[1:-1])
        if p['kind'] == 'q':
            if not sub.endswith('?'): e.append('질문형인데 h1sub 가 물음표로 안 끝남')
            if qh < 4: e.append(f'질문형 절 제목 {qh}개(4개 이상)')
        elif not 1 <= qh <= 2: e.append(f'질문형 절 {qh}개(1~2개)')
        for x in sec:
            ss = sents(x['p'])
            if not 3 <= len(ss) <= 6: e.append(f"문단 {len(ss)}문장 | {x['h'][:14]}")
            if ss and CONJ.match(ss[0]): e.append(f"접속어로 시작 | {x['h'][:14]}")
            ends = Counter(re.sub(r'[.?!]$', '', t).split(' ')[-1] for t in ss)
            if max(ends.values(), default=0) >= 3: e.append(f"같은 끝맺음 3회 | {x['h'][:14]}")
        if len(faq) != 5 or len({x['q'] for x in faq}) != 5: e.append('FAQ 5개 아님')
        for x in faq:
            ss = re.split(r'(?<=[.?!])\s+', x['a'])
            if not 2 <= len(sents(x['a'])) <= 4: e.append(f"FAQ 답 {len(sents(x['a']))}문장 | {x['q'][:14]}")
            if len(ss[0]) < 14: e.append(f"FAQ 답 첫 문장 짧음 | {x['q'][:14]}")
        body = ' '.join([w['summary']] + [t for x in sec for t in (x['h'], x['p'])] + [t for x in faq for t in (x['q'], x['a'])])
        full = w['lead'] + ' ' + body
        if not 3 <= body.count(kw) <= 6: e.append(f'키워드 {body.count(kw)}번(3~6)')
        r = full.replace(kw, '').count(p['label']) + body.count(kw)
        if not 3 <= r <= 10: e.append(f'지역 이름 {r}번')
        if not 1600 <= nsp(full) <= 2100: e.append(f'분량 {nsp(full)}자(1,600~2,100)')
        m = BAN.search(full + sub)
        if m: e.append(f'금지 표현 "{m.group(0)}"')
        if '"' in full or '\n' in full: e.append('따옴표·줄바꿈')
        al = sents(' '.join(x['p'] for x in sec) + ' ' + ' '.join(x['a'] for x in faq))
        if len(set(al)) != len(al): e.append('같은 문장 두 번')
    except (KeyError, TypeError) as ex: e.append(f'필드 빠짐 {ex}')
    if e: bad.append(f"{p['n']} {kw}: " + ' / '.join(e))
for s, n in subs.items():
    if n > 1 and s: bad.append(f'h1sub 중복 {n}쪽: {s}')
print(f'{key} 점검 {done}쪽 · 아직 안 쓴 쪽 {missing} · 미달 {len(bad)}')
for b in bad[:60]: print(' -', b)
sys.exit(1 if bad else 0)
