import type { Metadata } from 'next';
import Link from '@/lib/link';
import { SVC, SVC_ORDER, KINDS } from '../../lib/svc';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, S, brandTitle, shareMeta, withTel } from '../../lib/site';
import { pickPhoto } from '../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../components/Common';

const P = S.pages.service;
const TITLE = brandTitle(P.title);
const DESC = withTel(P.desc);
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/service/' },
  ...shareMeta('service', `${BRAND} 작업 종류`, { title: TITLE, description: DESC, url: '/service/' }),
};

export default function ServiceIndex() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 안내', path: '/service/' }]),
        itemListJsonLd(SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={pickPhoto('service')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>작업 안내</span></nav>
        <h1 className="page-title">{P.h1}</h1>
        <p className="page-lead">{P.lead}</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          <h2 className="area-h">{S.home.svcTitle}</h2>
          <ol className="jobs">
            {SVC_ORDER.map((k, i) => (
              <li key={k}><Link href={`/service/${k}/`} prefetch={false}>
                <span className="jobs-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="jobs-tx"><b>{SVC[k].name}</b><span>{SVC[k].one}</span><small>{SVC[k].gear}</small></span>
                <IconArrow />
              </Link></li>
            ))}
          </ol>
          <h2 className="area-h">{S.home.kindsTitle}</h2>
          <dl className="info">
            {KINDS.items.map((e) => <div key={e.code}><dt>{e.kind}</dt><dd>{KINDS.labelFit}: {e.fit}. {KINDS.labelJob}: {e.job}.</dd></div>)}
          </dl>
          <Actions />
        </div>
      </section>
    </main>
  );
}
