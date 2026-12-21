import type { Metadata } from 'next';
import Link from '@/lib/link';
import { notFound } from 'next/navigation';
import { SVC, SVC_ORDER } from '../../../lib/svc';
import { OPEN_PAGES, pagePath, pageEncodedPath } from '../../../lib/data';
import { getQnas, qnaPath } from '../../../lib/qna';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd } from '../../../lib/jsonld';
import { BRAND, REGIONS, UPDATED, S, brandTitle, shareMeta, withTel } from '../../../lib/site';
import { photosByTag, pickPhoto } from '../../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop, Shot } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => SVC_ORDER.map((svc) => ({ svc }));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };

export function generateMetadata({ params }: { params: { svc: string } }): Metadata {
  const k = key(params.svc); const s = SVC[k];
  if (!s) return {};
  const title = brandTitle(s.title);
  const desc = withTel(s.desc);
  const url = `/service/${encodeURIComponent(k)}/`;
  return { title, description: desc, keywords: [...new Set([BRAND, ...s.words, ...REGIONS.split('·')])].join(', '), alternates: { canonical: url }, ...shareMeta(`service-${k}`, `${s.name} - ${BRAND}`, { title, description: desc, url }) };
}

export default function ServicePage({ params }: { params: { svc: string } }) {
  const k = key(params.svc); const s = SVC[k];
  if (!s) notFound();
  const pages = OPEN_PAGES.filter((p) => p.service === k);
  const top = pages.filter((p) => p.unit === '시·도' || p.unit === '시·군').slice(0, 24);
  const local = pages.filter((p) => p.unit !== '시·도' && p.unit !== '시·군').slice(0, 36);
  const qnas = getQnas().filter((x) => x.service === k).slice(0, 6);
  const shots = photosByTag(s.photoTag, 3);
  const url = `/service/${encodeURIComponent(k)}/`;
  const others = SVC_ORDER.filter((x) => x !== k);
  const list = (top.length ? top : pages.slice(0, 20)).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }));

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 안내', path: '/service/' }, { name: s.name, path: url }]),
        serviceJsonLd({ name: s.name, type: s.short, description: s.desc, path: url, area: REGIONS }),
        faqJsonLd(s.qa),
        itemListJsonLd(list.length ? list : others.map((x) => ({ name: SVC[x].name, path: `/service/${encodeURIComponent(x)}/` }))),
      ]} />
      <PhotoTop photo={pickPhoto(`svc-${k}`, s.photoTag)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/service/" prefetch={false}>작업 안내</Link><span>/</span><span>{s.short}</span></nav>
        <p className="eye">{REGIONS.replace(/·/g, ' · ')}</p>
        <h1 className="page-title">{s.name}</h1>
        <p className="page-lead">{s.one}입니다.</p>
        <Actions />
      </PhotoTop>

      <div className="wrap">
        <section className="answer" data-reveal>
          <h2>{s.name} 한눈에</h2>
          <dl>
            <div><dt>하는 일</dt><dd>{s.one}</dd></div>
            <div><dt>{S.gearLabel}</dt><dd>{s.gear}</dd></div>
            <div><dt>지역</dt><dd>{REGIONS}</dd></div>
            <div><dt>비용을 가르는 것</dt><dd>{s.cost}</dd></div>
          </dl>
        </section>
      </div>

      <div className="wrap ray">
        <article className="ray-article">
          {s.body.map((x) => <section key={x.h} data-reveal><h2>{x.h}</h2><p>{x.p}</p></section>)}
        </article>

        {shots.length > 0 && <div className="shots">
          {shots.map((c) => <figure key={c.id} className="mask" data-reveal><Shot p={c} kw={s.short} /><figcaption>작업 예시 사진 · {c.alt}</figcaption></figure>)}
        </div>}

        <section className="ray-faq" id="faq">
          <h2>{s.name} 자주 묻는 질문</h2>
          <div className="faq">{s.qa.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>

        <section className="ray-rel">
          <h2>{s.short} 지역별 페이지</h2>
          <div className="related">
            {top.length > 0 && <div><h3>시·도와 시·군</h3><ul>{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            {local.length > 0 && <div><h3>구·생활권·동네</h3><ul>{local.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            <div><h3>함께 보기</h3><ul>
              {qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}
              {others.map((x) => <li key={x}><Link href={`/service/${x}/`} prefetch={false}>{SVC[x].name}<IconArrow /></Link></li>)}
              <li><Link href="/area/" prefetch={false}>작업 지역 전체<IconArrow /></Link></li>
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>
    </main>
  );
}
