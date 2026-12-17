// 사이트 설정 — sites/<SITE>.json 한 파일이 사이트 하나(필드 설명: sites/SCHEMA.md). 빌드: SITE=<key> next build. 서버 컴포넌트·빌드 전용.
import fs from 'fs';
import path from 'path';

export const SITE = process.env.SITE || 'a';
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sites', f), 'utf8'));
export const S = read(`${SITE}.json`);
export const PAGES_DATA: { pages: any[]; sido: string[]; cities: Record<string, string[]> } =
  fs.existsSync(path.join(process.cwd(), 'sites', `${SITE}.pages.json`)) ? read(`${SITE}.pages.json`) : { pages: [], sido: [], cities: {} };

export const SITE_URL: string = process.env.SITE_URL || S.url;
export const BRAND: string = S.brand;
export const SITE_NAME: string = S.home.title;
export const REGIONS: string = S.regions;
export const CONTACT: { phone: string } = { phone: S.phone || '' };   // 빈 문자열이면 전화 버튼·번호가 어디에도 나오지 않는다
export const tel = CONTACT.phone ? `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}` : '';
export const withTel = (d: string) => (CONTACT.phone && `${d} ${CONTACT.phone}`.length <= 80 ? `${d} ${CONTACT.phone}` : d);
export const fill = (t: string, c: string) => t.replace(/\{c\}/g, c);

// 순차 오픈: 묶음 1 = 오픈일(drip.firstOpen 쪽), 그 뒤 하루에 묶음 하나(drip.perDay 쪽). launch 가 비면 묶음 1만.
const kstToday = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
const maxWave = PAGES_DATA.pages.reduce((m, p) => Math.max(m, p.wave || 1), 1);
export const waveOn = (today: string, launch: string, max: number) =>
  launch ? Math.max(1, Math.min(max, Math.floor((Date.parse(today) - Date.parse(launch)) / 864e5) + 1)) : 1;
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) || waveOn(kstToday, S.drip?.launch || '', maxWave);

export const UPDATED = '2026-12-17'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified, scripts/postbuild.py 가 이 줄을 읽는다)

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
// title 끝은 상호가 아니라 업종 낱말(sites/<key>.json tail) — 2026-12-17 사용자 결정
export const TAIL: string = S.tail || BRAND;
export const brandTitle = (t: string) => (!t.includes(TAIL) && `${t} | ${TAIL}`.length <= 40 ? `${t} | ${TAIL}` : t);
export const kwTitle = (kw: string, sub: string) => brandTitle(sub && `${kw} ${sub}`.length <= 40 ? `${kw} ${sub}` : kw);

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만
export const NAVER_VERIFY: string = S.naverVerify || '';
export const GOOGLE_VERIFY: string = S.googleVerify || '';
