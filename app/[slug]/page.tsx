import type { Metadata } from 'next';
import Link from '@/lib/link';
import { notFound } from 'next/navigation';
import { OPEN_PAGES, getPage, pagePath, pageEncodedPath, cityPath, cityEncodedPath, related } from '../../lib/data';
import { ray, SVC, SVC_ORDER } from '../../lib/compose';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../../lib/jsonld';
import { BRAND, UPDATED, S, fill, shareMeta } from '../../lib/site';
import { pickPhoto } from '../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop, Shot } from '../../components/Common';

export const dynamicParams = false;

// 순차 오픈: OPEN_WAVE 이하이고 글 파일이 있는 페이지만 생성. 0쪽이면 정적 export 가 빈 목록을 거부하므로 자리표시 1개 → notFound
export function generateStaticParams() {
  return OPEN_PAGES.length ? OPEN_PAGES.map((p) => ({ slug: p.slug })) : [{ slug: '_none' }];
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPage(params.slug);
  if (!p) return {};
  const r = ray(p);
  const url = pageEncodedPath(p);
  return {
    title: r.title,
    description: r.description,
    keywords: [BRAND, p.kw, ...new Set([p.word, r.svc.short, ...r.svc.words.slice(0, 3), p.sido, p.city, p.label])].filter((x, i, a) => a.indexOf(x) === i).join(', '),
    alternates: { canonical: url },
    ...shareMeta(p.slug, `${p.kw} - ${BRAND}`, { title: r.title, description: r.description, url }),
  };
}

// 레이 구조(composer-patterns §5-4·§5-7): 분류 줄 → h1(키워드+수식어) → 설명 → 핵심 요약 → 번호 절 7~8개(한 문단) → 예시 사진 → FAQ → 관련 링크 → 최종 수정
export default function KeywordPage({ params }: { params: { slug: string } }) {
  const p = getPage(params.slug);
  if (!p) notFound();
  const r = ray(p);
  const rel = related(p);
  const path = pageEncodedPath(p);
  const shot = pickPhoto(p.slug, r.svc.photoTag, 1);
  const groups = [
    { h: `${p.label} 다른 작업`, items: rel.samePlace.slice(0, 5) },
    { h: '이웃 지역', items: rel.sameCity.slice(0, 5) },
    { h: '넓은 지역에서 보기', items: rel.otherCities.slice(0, 4) },
  ].filter((g) => g.items.length);
  const relList = groups.flatMap((g) => g.items).map((x) => ({ name: x.kw, path: pageEncodedPath(x) }));

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: '홈', path: '/' },
            { name: r.svc.name, path: `/service/${encodeURIComponent(p.service)}/` },
            { name: fill(S.pages.area.cityCrumb, p.city), path: cityEncodedPath(p.city) },
            { name: p.kw, path },
          ]),
          webPageJsonLd({ name: r.title, description: r.description, path }),
          serviceJsonLd({ name: p.kw, type: r.svc.name, description: r.description, path, area: p.label }),
          faqJsonLd(r.faq),
          itemListJsonLd(relList.length ? relList : SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
        ]}
      />

      <PhotoTop photo={pickPhoto(p.slug, r.svc.photoTag)} className="hero">
        <nav className="crumbs" aria-label="경로">
          <Link href="/" prefetch={false}>홈</Link><span>/</span><Link href={`/service/${p.service}/`} prefetch={false}>{r.svc.name}</Link><span>/</span><Link href={cityPath(p.city)} prefetch={false}>{p.city}</Link>
        </nav>
        <p className="eye">{r.cat}</p>
        <h1 className="ray-h1"><span>{p.kw}</span>{r.h1sub && <>{' '}<span className="hero-sub">{r.h1sub}</span></>}</h1>
        <p className="hero-lead">{r.lead}</p>
        <Actions />
      </PhotoTop>

      <div className="wrap">
        <section className="answer" data-reveal>
          <h2>{p.kw} 핵심 요약</h2>
          <p>{r.summary}</p>
          <dl>{r.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </div>

      <div className="wrap ray">
        <article className="ray-article">
          {r.sections.map((x) => (
            <section key={x.h} data-reveal>
              <h2>{x.h}</h2>
              <p>{x.p}</p>
            </section>
          ))}
        </article>

        {shot && <figure className="ray-shot mask" data-reveal>
          <Shot p={shot} kw={p.kw} />
          <figcaption>작업 예시 사진 · {shot.alt}</figcaption>
        </figure>}

        <section className="ray-faq" id="faq">
          <h2>{p.kw} 자주 묻는 질문</h2>
          <div className="faq">
            {r.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
        </section>

        <section className="ray-rel">
          <h2>{p.kw} 관련 안내</h2>
          <div className="related">
            {groups.map((g) => <div key={g.h}><h3>{g.h}</h3><ul>{g.items.map((x) => <li key={x.slug}><Link href={pagePath(x)} prefetch={false}>{x.kw}<IconArrow /></Link></li>)}</ul></div>)}
            <div><h3>작업 종류</h3><ul>
              {SVC_ORDER.map((k) => <li key={k}><Link href={`/service/${k}/`} prefetch={false}>{SVC[k].name}<IconArrow /></Link></li>)}
            </ul></div>
            <div><h3>함께 보기</h3><ul>
              <li><Link href={cityPath(p.city)} prefetch={false}>{p.city} 지역 페이지 전체<IconArrow /></Link></li>
              <li><Link href="/qna/" prefetch={false}>자주 묻는 질문<IconArrow /></Link></li>
              <li><Link href="/about/" prefetch={false}>{BRAND} 소개<IconArrow /></Link></li>
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{p.label} {S.home.closingTitle}</h2>
          <p>{S.home.closingLead}</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
