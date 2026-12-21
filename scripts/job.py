"""쓸 쪽 목록 — python -I scripts/job.py <key> <시작 번호 n> <개수>  (이미 글 파일이 있는 쪽은 뺀다)"""
import json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
key, a, c = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
for p in json.load(open(ROOT / f'sites/{key}.pages.json', encoding='utf-8'))['pages']:
    if a <= p['n'] < a + c and not (ROOT / f"content/{key}/pages/{p['slug']}.json").exists():
        print(json.dumps({k: p[k] for k in ('n', 'kind', 'kw', 'slug', 'place', 'parent', 'unit', 'word', 'service', 'h1max', 'angle')}, ensure_ascii=False))
