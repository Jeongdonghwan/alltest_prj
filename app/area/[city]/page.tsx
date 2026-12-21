import type { Metadata } from 'next';
import Link from '@/lib/link';
import { notFound } from 'next/navigation';
import { SIDO, openCities, cityOf, cityPages, cityPath, cityEncodedPath, citySlug, pagePath, pageEncodedPath } from '../../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, S, brandTitle, fill, shareMeta, withTel } from '../../../lib/site';
import { pickPhoto } from '../../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => { const cs = openCities(); return cs.length ? cs.map((c) => ({ city: citySlug(c) })) : [{ city: '_none' }]; };

const P = S.pages.area;
const meta = (c: string) => ({ title: brandTitle(fill(P.cityTitle, c)), description: withTel(fill(P.cityDesc, c)) });

export function generateMetadata({ params }: { params: { city: string } }): Metadata {
  const c = cityOf(params.city);
  if (!c) return {};
  const url = cityEncodedPath(c);
  return { ...meta(c), alternates: { canonical: url }, ...shareMeta(`area-${citySlug(c)}`, `${fill(P.cityCrumb, c)} - ${BRAND}`, { ...meta(c), url }) };
}

// 지역 허브 — 열린 페이지 전부로 가는 링크(로봇이 3클릭 안에 닿게). 시·도 허브는 그 아래 시·군 허브도 잇는다
export default function CityPage({ params }: { params: { city: string } }) {
  const c = cityOf(params.city);
  if (!c) notFound();
  const pages = cityPages(c);
  const top = pages.filter((p) => p.place === c);
  const groups = new Map<string, typeof pages>();
  for (const p of pages) if (p.place !== c) (groups.get(p.place) || groups.set(p.place, []).get(p.place)!).push(p);
  const sido = pages[0].sido;
  const below = SIDO.includes(c) ? openCities(c).filter((x) => x !== c) : [];
  const url = cityEncodedPath(c);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 지역', path: '/area/' }, { name: fill(P.cityCrumb, c), path: url }]),
        itemListJsonLd(pages.slice(0, 60).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <PhotoTop photo={pickPhoto(`area-${c}`)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/area/" prefetch={false}>작업 지역</Link>{sido !== c && <><span>/</span><span>{sido}</span></>}</nav>
        <h1 className="page-title">{fill(P.cityH1, c)}</h1>
        <p className="page-lead">{fill(P.cityLead, c)}</p>
        <Actions />
      </PhotoTop>

      <section className="sec">
        <div className="wrap">
          {top.length > 0 && <div className="area-block">
            <h2 className="area-h">{c} 전체</h2>
            <ul className="area-list">{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
          </div>}
          {groups.size > 0 && <div className="area-block">
            <h2 className="area-h">구·생활권·동네별</h2>
            {[...groups.entries()].map(([k, ps]) => (
              <div className="area-sub" key={k}>
                <h3>{k}</h3>
                <ul className="area-list">{ps.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
              </div>
            ))}
          </div>}
          {below.length > 0 && <div className="area-block">
            <h2 className="area-h">{c} 시·군</h2>
            <ul className="area-list">{below.map((x) => <li key={x}><Link href={cityPath(x)} prefetch={false}>{x}</Link></li>)}</ul>
          </div>}
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <p><Link className="btn-text" href="/service/" prefetch={false}>작업 종류 보기<IconArrow /></Link></p>
        </div>
      </section>
    </main>
  );
}
