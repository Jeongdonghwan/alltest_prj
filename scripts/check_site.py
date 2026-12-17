"""sites/<key>.json 형식 점검 — 글자 수·개수·금지 표현(sites/SCHEMA.md).  python -I scripts/check_site.py a [b c ...]   (인자 없으면 sites/*.json 전부)"""
import glob, json, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sites')
TAGS = {'drain', 'toilet', 'sink', 'leak', 'pipe', 'tool', 'top', 'curtain', 'blind', 'window', 'clean', 'floor', 'bath', 'kitchen'}
BAN = re.compile(r'하신가요|지금 바로|믿을 수 있는|24시|당일|무료 ?점검|보증|후기|만족도|[0-9][0-9,]*\s?(원|만원|분 ?(안|내|이내)|년 ?(경력|차|간))|이 글에서는|아래에서 살펴|안내드립니다|[\U0001F300-\U0001FAFF☀-➿]')
META_BAN = re.compile(r'블로그|안내|정리|가이드')


def check(key):
    S = json.load(open(os.path.join(ROOT, f'{key}.json'), encoding='utf-8'))
    bad = []
    def rng(name, s, lo, hi):
        if not lo <= len(s) <= hi: bad.append(f'{name}: {len(s)}자 (기준 {lo}~{hi}) — {s[:30]}')
    def meta(name, t, d, dlo=45):
        rng(f'{name} title', t, 10, 40); rng(f'{name} desc', d, dlo, 80)
        for x in (t, d):
            if META_BAN.search(x): bad.append(f'{name}: title·description 금지어 — {META_BAN.search(x).group()}')
    assert S['key'] == key, 'key 가 파일 이름과 다름'
    H, P = S['home'], S['pages']
    meta('home', H['title'], H['desc'], 72)
    for k in ('service', 'area', 'qna', 'blog', 'about'): meta(k, P[k]['title'], P[k]['desc'])
    longest = '경기 광주'   # ponytail: 시·군 이름 5자로 어림 — 실제 지역 목록이 생기면 x_check 가 쪽마다 잰다
    meta('area city', P['area']['cityTitle'].replace('{c}', longest), P['area']['cityDesc'].replace('{c}', longest))
    if set(S['svcOrder']) != set(S['svc']): bad.append('svcOrder 와 svc 키가 다름')
    for k, v in S['svc'].items():
        meta(f'svc {k}', v['title'], v['desc'])
        if v['photoTag'] not in TAGS: bad.append(f'svc {k}: photoTag {v["photoTag"]}')
        if len(v['body']) != 3 or len(v['qa']) != 4: bad.append(f'svc {k}: body {len(v["body"])}(3) · qa {len(v["qa"])}(4)')
        for b in v['body']: rng(f'svc {k} body "{b["h"]}"', b['p'], 250, 400)
    for name, n, lo, hi in (('kinds', len(S['kinds']['items']), 5, 5), ('prep', len(S['prep']), 6, 6), ('home.faq', len(H['faq']), 6, 6), ('qna', len(S['qna']), 6, 10)):
        if not lo <= n <= hi: bad.append(f'{name}: {n}개 (기준 {lo}~{hi})')
    for x in S['qna']:
        if x['service'] not in S['svc']: bad.append(f'qna {x["slug"]}: service {x["service"]}')
        rng(f'qna {x["slug"]} desc', x['description'], 45, 80)
        if ' ' in x['slug']: bad.append(f'qna slug 에 공백: {x["slug"]}')
    if len({x['slug'] for x in S['qna']}) != len(S['qna']): bad.append('qna slug 중복')
    for k in ('ink', 'ink2', 'a1', 'a2'):
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', S['tone'][k]): bad.append(f'tone.{k}')
    def walk(o, path=''):
        if isinstance(o, str):
            m = BAN.search(o)
            if m and not path.startswith('/url'): bad.append(f'금지 표현 "{m.group()}" {path}: {o[:40]}')
        elif isinstance(o, dict): [walk(v, f'{path}/{k}') for k, v in o.items()]
        elif isinstance(o, list): [walk(v, f'{path}[{i}]') for i, v in enumerate(o)]
    walk(S)
    print(f'{key}: {"통과" if not bad else f"미달 {len(bad)}"}')
    for b in bad: print('  -', b)
    return not bad


if __name__ == '__main__':
    assert BAN.search('30분 안에 도착') and BAN.search('5만원') and not BAN.search('관통기로 뚫습니다')
    keys = sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(ROOT, '?.json')))
    sys.exit(0 if all([check(k) for k in keys]) else 1)
