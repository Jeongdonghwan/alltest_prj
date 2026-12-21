// 키워드 페이지 글 — 조합기를 쓰지 않는다. 쪽마다 새로 쓴 글(content/<SITE>/pages/<slug>.json, composer-patterns §5-7)을 읽어
//   레이 구조(분류 줄 → h1(키워드+수식어) → 설명 → 핵심 요약 + 정보 칸 4 → 번호 절 7~8 → FAQ 5 → 관련 링크)에 싣고 title·description 만 조립한다.
// 글 파일이 없는 쪽은 열지 않으므로(lib/data.ts OPEN_PAGES) 여기까지 오지 않는다.
import fs from 'fs';
import path from 'path';
import { Page } from './data';
import { CONTACT, kwTitle, SITE } from './site';
import { SVC } from './svc';
import { composed } from './combo';

export { SVC, SVC_ORDER } from './svc';

interface Written { h1sub: string; lead: string; summary: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter(Boolean);
const UNIT: Record<string, string> = { '시·도': '시·도', '시·군': '시·군', 구: '구', 생활권: '생활권', '읍·면·동': '읍·면·동' };

// h1 수식어 앞의 지역 이름은 뗀다 — 키워드에 이미 있다(§5-1)
const subOf = (p: Page, s: string) => {
  const names = new Set([...p.kw.split(' '), ...p.place.split(' '), p.city, p.label]);
  const a = s.split(' ');
  while (a.length > 1 && names.has(a[0])) a.shift();
  return a.join(' ');
};

// description 45~80자(§5-3): 키워드 → 같은 작업 묶음의 다른 검색어 1~3개 → 이 쪽 사실(h1 수식어) → 전화(있을 때)
function describe(p: Page, sub: string): string {
  const skip = (x: string) => p.kw.includes(x) || p.word.includes(x) || x.includes(p.word);
  const rels = SVC[p.service].words.filter((x) => !skip(x));
  const tail = CONTACT.phone ? ` 전화 ${CONTACT.phone}` : '';
  const dot = /[?]$/.test(sub) ? '' : '.';   // 질문형(kind q)은 수식어가 물음표로 끝난다
  let best = `${p.kw} — ${sub}${dot}${tail}`;
  for (let k = 1; k <= Math.min(3, rels.length); k++) {
    const d = `${p.kw} — ${rels.slice(0, k).join('·')} 작업. ${sub}${dot}${tail}`;
    if (d.length <= 80 && d.length > best.length) best = d;
  }
  // 50자에 못 미치면(작업 묶음의 다른 검색어가 키워드와 겹쳐 빠진 쪽) 이 사이트의 다른 작업 종류를 덧붙인다
  const others = Object.keys(SVC).filter((k) => k !== p.service).map((k) => SVC[k].short);
  for (let k = others.length; k >= 1 && best.length < 50; k--) {
    const d = `${best.slice(0, best.length - tail.length)} ${others.slice(0, k).join('·')}도 함께 봅니다.${tail}`;
    if (d.length <= 80) best = d;
  }
  return best;
}

const cache = new Map<string, ReturnType<typeof build>>();
function build(p: Page) {
  const w: Written = p.mode === 'compose' ? composed(p) : JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', SITE, 'pages', `${p.slug}.json`), 'utf8'));
  const svc = SVC[p.service];
  const facts: [string, string][] = [
    ['작업', svc.one],
    ['지역', p.sido === p.place ? p.place : `${p.sido} ${p.place.startsWith(p.sido) ? p.place.slice(p.sido.length + 1) : p.place}`],
    ['장비', svc.gear],
    CONTACT.phone ? ['문의', `전화 ${CONTACT.phone}`] : ['비용을 가르는 것', svc.cost],
  ];
  const h1sub = subOf(p, w.h1sub);
  return { ...w, h1sub, title: kwTitle(p.kw, h1sub), cat: `${p.sido} · ${UNIT[p.unit]} · ${svc.short}`, facts, svc, description: describe(p, h1sub) };
}
export function ray(p: Page) {
  let r = cache.get(p.slug);
  if (!r) cache.set(p.slug, (r = build(p)));
  return r;
}
