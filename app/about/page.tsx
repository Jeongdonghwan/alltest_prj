import type { Metadata } from 'next';
import Link from '@/lib/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BRAND, CONTACT, REGIONS, UPDATED, S, brandTitle, shareMeta, tel, withTel } from '../../lib/site';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { PHOTOS, pickPhoto } from '../../lib/photos';
import { Actions, JsonLd, PhotoTop } from '../../components/Common';

const A = S.pages.about;
const TITLE = brandTitle(A.title);
const DESC = withTel(A.desc);
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/about/' },
  ...shareMeta('home', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/about/' }),
};

// 업체가 정해지기 전의 사이트 — 다루는 작업과 지역, 사진 출처만 적는다(회사 소개 문장 없음)
export default function About() {
  const credited = PHOTOS.filter((p) => !p.og);   // CC BY 계열 — 저작자 표시가 필요한 사진
  const free = PHOTOS.filter((p) => p.og);
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }])} />
      <PhotoTop photo={pickPhoto('about')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>소개</span></nav>
        <h1 className="page-title">{BRAND} 소개</h1>
        <p className="page-lead">{A.lead}</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap prose">
          <h2>다루는 작업</h2>
          <p className="prose-p">{A.workP}</p>
          <ul className="about-list">
            {SVC_ORDER.map((k) => <li key={k}><Link href={`/service/${k}/`} prefetch={false}>{SVC[k].name}</Link> — {SVC[k].one}</li>)}
          </ul>
          <h2>지역</h2>
          <dl className="info">
            <div><dt>이름</dt><dd>{BRAND}</dd></div>
            {CONTACT.phone && <div><dt>전화</dt><dd><a href={tel}>{CONTACT.phone}</a></dd></div>}
            <div><dt>작업 지역</dt><dd>{REGIONS} · <Link href="/area/" prefetch={false}>지역별 보기</Link></dd></div>
          </dl>
          <h2>이 사이트의 글과 사진</h2>
          <p className="prose-p">{A.noteP}</p>
          {PHOTOS.length > 0 && <>
            <h2 id="credits">사진 출처</h2>
            <ul className="credits">
              {credited.map((p) => (
                <li key={p.id}>{p.alt} — <a href={p.source} rel="nofollow noopener" target="_blank">{p.title}</a>, {p.author}, <a href={p.licenseUrl} rel="nofollow noopener" target="_blank">{p.license}</a>, {p.changes}</li>
              ))}
              {free.length > 0 && <li>그 밖의 사진 {free.length}장은 퍼블릭 도메인·CC0 사진입니다: {free.map((p, i) => <span key={p.id}>{i > 0 && ', '}<a href={p.source} rel="nofollow noopener" target="_blank">{p.author}</a></span>)}</li>}
            </ul>
          </>}
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
