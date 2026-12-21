import type { Metadata } from 'next';
import Link from '@/lib/link';
import { getQnas, qnaPath, qnaEncodedPath } from '../../lib/qna';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../components/Common';
import { BRAND, S, brandTitle, shareMeta } from '../../lib/site';
import { pickPhoto } from '../../lib/photos';

const P = S.pages.qna;
const T = brandTitle(P.title);
const D: string = P.desc;
export const metadata: Metadata = {
  title: T, description: D, alternates: { canonical: '/qna/' },
  ...shareMeta('qna', `${BRAND} 자주 묻는 질문`, { title: T, description: D, url: '/qna/' }),
};

export default function QnaHub() {
  const xs = getQnas();
  const groups = SVC_ORDER.map((k) => ({ k, items: xs.filter((x) => x.service === k) })).filter((g) => g.items.length);
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: '/qna/' }]),
        itemListJsonLd(xs.map((x) => ({ name: x.q, path: qnaEncodedPath(x) }))),
        faqJsonLd(xs.slice(0, 10).map((x) => ({ q: x.q, a: x.answer.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') }))),
      ]} />
      <PhotoTop photo={pickPhoto('qna')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link prefetch={false} href="/">홈</Link><span>/</span><span>자주 묻는 질문</span></nav>
        <h1 className="page-title">자주 묻는 질문</h1>
        <p className="page-lead">{P.lead}</p>
      </PhotoTop>
      <div className="wrap content qna-groups">
        {groups.map((g) => (
          <section key={g.k} id={g.k}>
            <h2>{SVC[g.k].name}</h2>
            <ul className="qna-list">{g.items.map((x) => <li key={x.slug}><Link prefetch={false} href={qnaPath(x)}><span>{x.q}<small>{x.description}</small></span><IconArrow /></Link></li>)}</ul>
          </section>
        ))}
        <section className="sec">
          <h2 className="area-h">{S.home.closingTitle}</h2>
          <p className="prose-p">{S.home.closingLead}</p>
          <Actions><Link className="btn-text" href="/service/" prefetch={false}>작업 종류 보기<IconArrow /></Link></Actions>
        </section>
      </div>
    </main>
  );
}
