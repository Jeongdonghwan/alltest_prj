import type { Metadata } from 'next';
import Link from '@/lib/link';
import { isLive } from '../../../lib/links';
import { notFound } from 'next/navigation';
import { LEGACY, legacyFile } from '../../../lib/legacy';
import { SVC } from '../../../lib/svc';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { getPage, pagePath, pageEncodedPath, cityPath, Page } from '../../../lib/data';
import { ray } from '../../../lib/compose';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../../components/Common';
import { pickPhoto } from '../../../lib/photos';
import { BRAND, brandTitle, SITE_URL, S, shareMeta } from '../../../lib/site';

// 옛 주소(/en/<이름>.php)를 그대로 쓰는 쪽 — lib/legacy.ts. 틀은 Q&A 쪽과 같다.
export const dynamicParams = false;
export function generateStaticParams() {
  return LEGACY.length ? LEGACY.map((x) => ({ old: legacyFile(x) })) : [{ old: '_none' }];
}
const find = (old: string) => LEGACY.find((x) => legacyFile(x) === decodeURIComponent(old));

export function generateMetadata({ params }: { params: { old: string } }): Metadata {
  const x = find(params.old);
  if (!x) return {};
  const title = brandTitle(x.title);
  return { title, description: x.description, alternates: { canonical: x.path },
    ...shareMeta(x.og, `${x.h1} - ${BRAND}`, { title, description: x.description, url: x.path }) };
}

const Inline = ({ text }: { text: string }) => (
  <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((t, i) => {
    const m = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return t;
    return m[2].startsWith('/') && isLive(m[2]) ? <Link key={i} href={m[2]} prefetch={false}>{m[1]}</Link> : m[1];
  })}</>
);

export default function LegacyPage({ params }: { params: { old: string } }) {
  const x = find(params.old);
  if (!x) notFound();
  const svc = SVC[x.service];
  const others = LEGACY.filter((y) => y.path !== x.path);
  const items = (x.list || []).map((s) => getPage(s)).filter((p): p is Page => !!p);   // 열린 쪽만
  const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: S.pages.service.h1, path: '/service/' }, { name: x.crumb, path: x.path }]),
        faqJsonLd([{ q: x.h1, a: plain(x.answer) }]),
        ...(items.length ? [itemListJsonLd(items.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))] : []),
        { '@context': 'https://schema.org', '@type': 'WebPage', name: x.title, url: `${SITE_URL}${x.path}`, datePublished: x.date, inLanguage: 'ko', publisher: { '@id': `${SITE_URL}/#business` } },
      ]} />
      <PhotoTop photo={pickPhoto(x.og, svc?.photoTag)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link prefetch={false} href="/">홈</Link><span>/</span><Link prefetch={false} href="/service/">{S.pages.service.h1}</Link><span>/</span><span>{x.crumb}</span></nav>
        <h1 className="page-title">{x.h1}</h1>
        <p className="page-lead">{BRAND} · {x.date.replace(/-/g, '.')}</p>
      </PhotoTop>
      <div className="wrap content">
        <article className="prose post">
          <p className="qna-answer first"><Inline text={x.answer} /></p>
          {items.length > 0 && (
            <section>
              <h2>{x.listTitle || '지역별 글'}</h2>
              <ul>
                {items.map((p) => { const r = ray(p); return (
                  <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw} {r.h1sub}</Link> — {r.lead.split(/(?<=[.?!])\s+/)[0]} <Link href={cityPath(p.city)} prefetch={false}>{p.city} 지역 글 모음</Link></li>
                ); })}
              </ul>
            </section>
          )}
          {x.sections.map((s) => (
            <section key={s.h} data-reveal>
              <h2>{s.h}</h2>
              {s.blocks.map((b, j) => {
                if (typeof b === 'string') return <p key={j}><Inline text={b} /></p>;
                const Tag = b.ol ? 'ol' : 'ul';
                return <Tag key={j}>{b.items.map((t, k) => <li key={k}><Inline text={t} /></li>)}</Tag>;
              })}
            </section>
          ))}
        </article>
        <section className="sec">
          <h2 className="area-h">{S.home.closingTitle}</h2>
          <p className="prose-p">{S.home.closingLead}</p>
          <Actions>{svc && <Link className="btn-text" href={`/service/${x.service}/`} prefetch={false}>{svc.name}<IconArrow /></Link>}</Actions>
        </section>
        {others.length > 0 && (
          <section className="sec">
            <div className="related">
              <div><h3>함께 보는 글</h3><ul>{others.map((y) => <li key={y.path}><a href={y.path}>{y.crumb}<IconArrow /></a></li>)}</ul></div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
