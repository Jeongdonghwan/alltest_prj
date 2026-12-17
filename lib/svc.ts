// 작업 종류·자리(또는 종류) 다섯 가지·부르기 전 확인할 것 — 전부 sites/<SITE>.json 에서 온다. 키 = /service/<키>/ = pages 의 service
import { S } from './site';

export interface Svc {
  name: string; short: string; title: string; desc: string; one: string; gear: string; words: string[]; cost: string;
  photoTag: string; body: { h: string; p: string }[]; qa: { q: string; a: string }[];
}
export const SVC: Record<string, Svc> = S.svc;
export const SVC_ORDER: string[] = S.svcOrder;
export const KINDS: { labelFit: string; labelJob: string; items: { code: string; kind: string; fit: string; job: string }[] } = S.kinds;
export const PREP: [string, string][] = S.prep;
