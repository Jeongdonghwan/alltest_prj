// 메인 — 짙은 히어로(사진 오른쪽) · 다섯 가지(자리·종류) · 작업 종류 · 부르기 전에 확인할 것(강조 띠) · 작업 예시 사진 · 작업 지역 · 자주 묻는 질문 · 지역별 링크 묶음
// 문구는 전부 sites/<SITE>.json. 가격·대수·출발지·도착 시간·후기·사례 없음. 사진은 자유 이용 사진(작업 예시).
import type { Metadata } from 'next';
import Link from '@/lib/link';
import { OPEN_PAGES, HOME_LINKS, SIDO, cityPath, openCities, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER, KINDS, PREP } from '../lib/svc';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, CONTACT, REGIONS, S, shareMeta, tel, withTel } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { photosByTag } from '../lib/photos';
import { Main, IconArrow, JsonLd, SectionHead, Shot } from './Common';

const H = S.home;
const HOME_DESC = withTel(H.desc);
export const homeMetadata: Metadata = {
  title: H.title,
  description: HOME_DESC,
  keywords: (S.keywords as string[]).join(', '),
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('home', `${BRAND} ${REGIONS} ${H.h1}`, { title: H.title, description: HOME_DESC, url: '/' }),
};

const FAQ: { q: string; a: string }[] = H.faq;
const no2 = (i: number) => String(i + 1).padStart(2, '0');

export function Home() {
  const qnas = getQnas().slice(0, 6);
  const top = OPEN_PAGES.slice(0, 30);
  const tops = photosByTag('top');
  const mosaic = [...tops.slice(2), ...photosByTag('tool'), ...photosByTag('pipe')].filter((p, i, a) => a.indexOf(p) === i).slice(0, 5);
  const bySido = SIDO.map((s) => ({ s, ps: HOME_LINKS.filter((p) => p.sido === s) })).filter((g) => g.ps.length);
  let n = 0;
  const no = () => no2(n++);

  return (
    <main className="home">
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(top.length ? top.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })) : SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` })))]} />

      <section className="hm-hero">
        {tops[0] && <figure className="hm-hero-ph"><Shot p={tops[0]} lazy={false} /></figure>}
        <div className="wrap hm-hero-in">
          <p className="eye">{REGIONS.replace(/·/g, ' · ')}</p>
          <h1><span>{H.h1}</span>{' '}<span className="hero-sub">{H.h1sub}</span></h1>
          <p className="hm-lead">{H.lead}</p>
          <div className="actions"><Main />{CONTACT.phone && <Link className="btn-text" href="/service/" prefetch={false}>작업 종류 보기<IconArrow /></Link>}</div>
          <dl className="hero-specs">
            <div><dt>지역</dt><dd>{REGIONS}</dd></div>
            {(H.specs as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no={no()} title={H.kindsTitle} sub={H.kindsSub} />
          <div className="fleet">
            <ol className="fleet-list">
              {KINDS.items.map((e) => (
                <li key={e.code} data-reveal>
                  <b className="fleet-code">{e.code}</b>
                  <div>
                    <h3>{e.kind}</h3>
                    <dl>
                      <div><dt>{KINDS.labelFit}</dt><dd>{e.fit}</dd></div>
                      <div><dt>{KINDS.labelJob}</dt><dd>{e.job}</dd></div>
                    </dl>
                  </div>
                </li>
              ))}
            </ol>
            {tops[1] && <figure className="fleet-ph mask" data-reveal><Shot p={tops[1]} /><figcaption>작업 예시 사진 · {tops[1].alt}</figcaption></figure>}
          </div>
        </div>
      </section>

      <section className="sec sec-gray">
        <div className="wrap">
          <SectionHead no={no()} title={H.svcTitle} />
          <ol className="jobs">
            {SVC_ORDER.map((k, i) => (
              <li key={k} data-reveal>
                <Link href={`/service/${k}/`} prefetch={false}>
                  <span className="jobs-no">{no2(i)}</span>
                  <span className="jobs-tx"><b>{SVC[k].name}</b><span>{SVC[k].one}</span><small>{SVC[k].gear}</small></span>
                  <IconArrow />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="prep" id="prep">
        <div className="wrap prep-in">
          <div data-reveal>
            <h2>{H.prepTitle}</h2>
            <p>{H.prepLead}</p>
            {CONTACT.phone && <a className="prep-tel" href={tel}>{CONTACT.phone}</a>}
          </div>
          <ol className="prep-list reveal-group">
            {PREP.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ol>
        </div>
      </section>

      {mosaic.length >= 3 && <section className="sec">
        <div className="wrap">
          <SectionHead no={no()} title={H.photoTitle} sub={H.photoSub} />
          <div className="mosaic">
            {mosaic.map((p) => <figure key={p.id} className="mask" data-reveal><Shot p={p} /></figure>)}
          </div>
          <p className="note">작업 예시 사진입니다. <Link href="/about/#credits" prefetch={false}>사진 출처</Link></p>
        </div>
      </section>}

      {openCities().length > 0 && <section className="sec sec-navy">
        <div className="wrap">
          <SectionHead no={no()} title={`${REGIONS} 작업 지역`} sub={H.areaSub} />
          <div className="regions">
            {SIDO.map((s) => { const cs = openCities(s); return cs.length > 0 && (
              <div key={s} data-reveal>
                <h3>{cs.includes(s) ? <Link href={cityPath(s)} prefetch={false}>{s}</Link> : s}</h3>
                <ul>{cs.filter((c) => c !== s).map((c) => <li key={c}><Link href={cityPath(c)} prefetch={false}>{c}</Link></li>)}</ul>
              </div>
            ); })}
          </div>
          <p><Link className="btn-text" href="/area/" prefetch={false}>작업 지역 전체<IconArrow /></Link></p>
        </div>
      </section>}

      <section className="sec" id="faq">
        <div className="wrap">
          <SectionHead no={no()} title="자주 묻는 질문" />
          <div className="faq">
            {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
          <div className="more-cols" data-reveal>
            {top.length > 0 && <div>
              <h3>지역별 페이지</h3>
              <ul>{top.slice(0, 12).map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
            </div>}
            {qnas.length > 0 && <div>
              <h3>질문별 자세한 답</h3>
              <ul>{qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}</Link></li>)}</ul>
              <Link className="btn-text" href="/qna/" prefetch={false}>질문 전체<IconArrow /></Link>
            </div>}
          </div>
        </div>
      </section>

      {bySido.length > 0 && <section className="sec sec-gray" id="local">
        <div className="wrap">
          <SectionHead no={no()} title="지역별 페이지" sub="시·도를 누르면 그 지역 페이지 목록이 펼쳐집니다." />
          <div className="faq home-links">
            {bySido.map((g) => (
              <details key={g.s}>
                <summary>{g.s} <small>{g.ps.length}</small><i /></summary>
                <ul className="area-list">{g.ps.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
              </details>
            ))}
          </div>
        </div>
      </section>}

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{H.closingTitle}</h2>
          <p>{H.closingLead}</p>
          <div className="actions"><Main /></div>
        </div>
      </section>
    </main>
  );
}
