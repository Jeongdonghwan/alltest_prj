// 조합기 글 — 자리표시. 키워드 페이지 단계에서 새로 쓴다(이 뼈대에는 mode='compose' 쪽이 없다).
import { Page } from './data';

export function composed(p: Page): { h1sub: string; lead: string; summary: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] } {
  throw new Error(`조합기 글이 아직 없습니다: ${p.slug}`);
}
