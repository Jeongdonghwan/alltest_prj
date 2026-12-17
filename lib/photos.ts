// 사진 — 자유 이용 사진(public/img/CREDITS.json: 원본 주소·저작자·라이선스). 업체가 찍은 사진이 아니라 "작업 예시 사진"으로만 쓴다.
// CREDITS.json 이 없거나 비어 있으면 사진 자리는 전부 렌더되지 않는다.
import fs from 'fs';
import path from 'path';
import { S } from './site';

export interface Photo { id: string; file: string; alt: string; tags: string[]; w: number; h: number; title: string; source: string; author: string; license: string; licenseUrl: string; changes: string; og: boolean }
const F = path.join(process.cwd(), 'public', 'img', 'CREDITS.json');
// 사진 묶음: 설정의 photoGroup(없으면 'pipe')과 같은 group 의 사진만 그 사이트에 쓴다(배관 사이트에 커튼 사진이 나오지 않게)
const GROUP = (S as { photoGroup?: string }).photoGroup || 'pipe';
export const PHOTOS: Photo[] = (fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) as (Photo & { group?: string })[] : []).filter((x) => (x.group || 'pipe') === GROUP);
export const photosByTag = (tag: string, n = 99) => PHOTOS.filter((x) => x.tags.includes(tag)).slice(0, n);

// 페이지 머리 사진 — 주제(tag)가 맞는 사진 가운데 씨앗 해시로 고른다. 사진이 한 장도 없으면 undefined
export const pickPhoto = (seed: string, tag?: string, skip = 0): Photo | undefined => {
  const fit = tag ? photosByTag(tag) : [];
  const top = photosByTag('top');
  const pool = fit.length ? fit : top.length ? top : PHOTOS;
  if (!pool.length) return undefined;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return pool[(h + skip) % pool.length];
};
