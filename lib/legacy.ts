// 옛 주인 때 색인된 주소를 그대로 살린 쪽 — sites/<SITE>.legacy.json (없으면 빈 목록). 주소는 path 그대로(.php, 끝 '/' 없음).
// 서버 nginx 에 그 주소를 html 로 내보내는 줄이 따로 있어야 한다(SITE 별 conf).
import fs from 'node:fs';
import path from 'node:path';
import { SITE } from './site';
import type { Section } from './blog';

export interface Legacy { path: string; og: string; crumb: string; service: string; date: string; title: string; description: string; h1: string; answer: string; sections: Section[]; list?: string[]; listTitle?: string }   // list = 이 쪽이 목록으로 거는 키워드 페이지 slug
const F = path.join(process.cwd(), 'sites', `${SITE}.legacy.json`);
export const LEGACY: Legacy[] = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : [];
export const legacyFile = (x: Legacy) => x.path.split('/').pop() as string;
