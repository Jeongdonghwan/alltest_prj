"""페이지별 og 이미지(1200x630 JPEG) → .og/<SITE>/<key>.jpg 에 만들고 public/og 로 통째로 옮긴다(사이트마다 public/og 가 섞이지 않게).
   SITE=a python -I scripts/make_og.py           # 없는 것만 생성
   SITE=a python -I scripts/make_og.py --force   # 전부 다시
문구·상호·색은 sites/<SITE>.json. 배경 = 자유 이용 사진 가운데 og:true 인 것(public/img, 출처 CREDITS.json) 어둡게, 사진이 없으면 단색.
키워드 페이지는 열린 묶음(OPEN_WAVE, 없으면 drip.launch 로 계산)이고 조합기 쪽이거나 글(content/<SITE>/pages/<슬러그>.json)이 있는 것만.
네이버는 og 이미지를 가운데 정사각형으로 잘라 보여 주므로 글자는 가운데 630px 안쪽에 둔다.
"""
import datetime, json, os, re, shutil, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
SITE = os.environ.get('SITE') or 'a'
S = json.loads((ROOT / 'sites' / f'{SITE}.json').read_text(encoding='utf-8'))
OUT = ROOT / '.og' / SITE
W, H = 1200, 630
SAFE_L, SAFE_W = 300, 600  # 가운데 정사각형(285~915) 안쪽
BRAND, PHONE = S['brand'], S.get('phone') or ''
rgb = lambda h: tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
NAVY, ACCENT = rgb(S['tone']['ink']), rgb(S['tone']['a1'])
# 윈도우는 맑은 고딕, 리눅스(예약 작업)는 Noto CJK — fonts-noto-cjk 패키지
_FONTS = [(r'C:\Windows\Fonts\malgunbd.ttf', r'C:\Windows\Fonts\malgun.ttf'),
          ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'),
          ('/usr/share/fonts/google-noto-cjk/NotoSansCJK-Bold.ttc', '/usr/share/fonts/google-noto-cjk/NotoSansCJK-Regular.ttc')]
BOLD, REG = next((f for f in _FONTS if Path(f[0]).exists()), _FONTS[0])


def fnv(s):  # lib/data.ts hash 와 같은 FNV-1a
    h = 2166136261
    for ch in s:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h


def base(path):
    im = Image.open(path).convert('RGB')
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    im = ImageEnhance.Brightness(im.crop((l, t, l + W, t + H))).enhance(0.38)
    return Image.blend(im, Image.new('RGB', (W, H), NAVY), 0.35)


def wrap(d, text, font, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def render(bases, key, title, sub):
    im = bases[fnv(key) % len(bases)].copy()
    d = ImageDraw.Draw(im)
    size = 76
    while True:
        f = ImageFont.truetype(BOLD, size)
        lines = wrap(d, title, f, SAFE_W)
        if (len(lines) <= 3 and all(d.textlength(x, font=f) <= SAFE_W for x in lines)) or size <= 40:
            break
        size -= 4
    y = 300 - len(lines) * size * 0.62
    d.rectangle((SAFE_L, y - 34, SAFE_L + 70, y - 26), fill=ACCENT)
    for ln in lines:
        d.text((SAFE_L, y), ln, font=f, fill='white'); y += size * 1.2
    d.text((SAFE_L, y + 14), sub, font=ImageFont.truetype(REG, 28), fill=(214, 226, 236))
    d.text((SAFE_L, 540), f'{BRAND}  ·  {PHONE}' if PHONE else BRAND, font=ImageFont.truetype(BOLD, 28), fill=ACCENT)
    im.save(OUT / f'{key}.jpg', 'JPEG', quality=72, optimize=True, progressive=True)


def blog_posts(folder='blog', key='title'):  # content/<folder>/*.md ('_' 시작 = 비공개, 공개일이 빌드일보다 미래면 제외 — lib/blog.ts 와 같은 규칙) → [(slug, title)]
    today = os.environ.get('BUILD_DATE') or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')
    out = []
    for f in sorted((ROOT / 'content' / SITE / folder).glob('[!_]*.md')):
        head = f.read_text(encoding='utf-8').split('\n---', 1)[0]  # 첫 '---' ~ 닫는 '---' 앞
        meta = dict(re.findall(r'^(\w+):\s*(.*?)\s*$', head, re.M))
        date = meta.get('date') or meta.get('publishedAt') or ''
        if meta.get('slug') and meta.get(key) and re.fullmatch(r'\d{4}-\d{2}-\d{2}', date) and date <= today:
            out.append((meta['slug'], meta[key].strip('\'"')))
    return out


def main():
    force = '--force' in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    pf = ROOT / 'sites' / f'{SITE}.pages.json'
    data = json.loads(pf.read_text(encoding='utf-8')) if pf.exists() else {'pages': []}
    today = os.environ.get('BUILD_DATE') or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')
    launch = (S.get('drip') or {}).get('launch') or ''
    maxw = max([p.get('wave', 1) for p in data['pages']] or [1])
    days = (datetime.date.fromisoformat(today) - datetime.date.fromisoformat(launch)).days if launch else 0
    wave = int(os.environ.get('OPEN_WAVE') or 0) or max(1, min(maxw, days + 1))   # lib/site.ts waveOn 과 같은 계산
    written = {f.stem for f in (ROOT / 'content' / SITE / 'pages').glob('*.json')}
    pages = [p for p in data['pages'] if p['wave'] <= wave and (p.get('mode') == 'compose' or p['slug'] in written)]  # lib/data.ts OPEN_PAGES 와 같은 조건
    cities = sorted({p['city'] for p in pages})
    P, svc = S['pages'], S['svc']
    sub = f"{S['regions'].replace('·', ' · ')} {S['tagline']}"
    shorts = ' · '.join(svc[k]['short'] for k in S['svcOrder'])
    jobs = [('home', S['home']['h1'], sub),
            ('area', f"{S['regions']} 작업 지역", '시·군 · 구 · 동네별'),
            ('service', P['service']['h1'], shorts),
            ('qna', '자주 묻는 질문', shorts),
            ('blog', P['blog']['h1'], sub)] + \
           [(f"area-{c.replace(' ', '-')}", P['area']['cityH1'].replace('{c}', c), '구 · 생활권 · 동네별') for c in cities] + \
           [(f'service-{k}', svc[k]['name'], sub) for k in S['svcOrder']] + \
           [(p['slug'], p['kw'], sub) for p in pages] + \
           [(f'blog-{s}', t, P['blog']['h1']) for s, t in blog_posts()] + \
           [(f"qna-{x['slug']}", x['q'], '자주 묻는 질문') for x in S.get('qna', []) if x['date'] <= today] + \
           [(f'qna-{s}', t, '자주 묻는 질문') for s, t in blog_posts('qna', 'q')]
    lf = ROOT / 'sites' / f'{SITE}.legacy.json'   # 옛 주소 그대로 살린 쪽(lib/legacy.ts)
    jobs += [(x['og'], x['h1'], sub) for x in (json.loads(lf.read_text(encoding='utf-8')) if lf.exists() else [])]
    keep = {j[0] for j in jobs}
    for f in OUT.glob('*.jpg'):   # 닫힌 쪽·지워진 쪽 이미지는 남기지 않는다
        if f.stem not in keep: f.unlink()
    jobs = [j for j in jobs if force or not (OUT / f'{j[0]}.jpg').exists()]
    cf = ROOT / 'public' / 'img' / 'CREDITS.json'
    free = [ROOT / 'public' / 'img' / c['file'] for c in (json.loads(cf.read_text(encoding='utf-8')) if cf.exists() else []) if c.get('og') and c.get('group', 'pipe') == S.get('photoGroup', 'pipe')]
    free = [p.with_suffix('.jpg') for p in free if p.with_suffix('.jpg').exists()]
    bases = ([base(p) for p in free] or [Image.new('RGB', (W, H), NAVY)]) if jobs else []
    for i, (key, title, sub) in enumerate(jobs, 1):
        render(bases, key, title, sub)
        if i % 200 == 0:
            print(i, '/', len(jobs))
    pub = ROOT / 'public' / 'og'
    shutil.rmtree(pub, ignore_errors=True)
    shutil.copytree(OUT, pub)
    print('생성', len(jobs), '· public/og', len(list(pub.glob('*.jpg'))), f'({SITE})')


if __name__ == '__main__':
    assert fnv('a') == 0xE40C292C  # FNV-1a 기준값
    main()
