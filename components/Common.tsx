// 공통 UI — 이모지 없이 선 아이콘, 각진 버튼. 사진은 public/img 의 작업 예시 사진(출처 CREDITS.json)만 쓴다. 문구는 sites/<SITE>.json.
import Link from '@/lib/link';
import { BRAND, CONTACT, REGIONS, UPDATED, S, tel } from '../lib/site';
import { SVC, SVC_ORDER } from '../lib/svc';
import { Photo, PHOTOS } from '../lib/photos';
import { getPosts } from '../lib/blog';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '<') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;

// 주 행동 하나: 전화(번호를 버튼 글자로). 전화번호가 없으면 아무것도 그리지 않는다
export const Call = ({ label = '전화 문의' }: { label?: string }) => (
  CONTACT.phone ? <a className="btn-call" href={tel}><IconPhone /><span><small>{label}</small><b>{CONTACT.phone}</b></span></a> : null
);
// 전화가 없을 때 히어로·마무리의 주 버튼 — 같은 각진 버튼으로 작업 종류에 보낸다
export const Main = () => (
  CONTACT.phone ? <Call /> : <Link className="btn-call btn-go" href="/service/" prefetch={false}><span><small>{REGIONS}</small><b>작업 종류 보기</b></span><IconArrow /></Link>
);
export const Actions = ({ children }: { children?: React.ReactNode }) => (
  CONTACT.phone || children ? <div className="actions"><Call />{children}</div> : null
);

// 사진 — alt 에 "작업 예시 사진"을 붙여 업체의 시공 사진처럼 읽히지 않게 한다
export const Shot = ({ p, lazy = true, kw }: { p?: Photo; lazy?: boolean; kw?: string }) => (
  p ? <img src={`/img/${p.file}`} alt={`${kw ? `${kw} ` : ''}작업 예시 사진 - ${p.alt}`} width={p.w} height={p.h} loading={lazy ? 'lazy' : undefined} /> : null
);
export const PhotoTop = ({ photo, children, className = '' }: { photo?: Photo; children: React.ReactNode; className?: string }) => (
  <section className={`ptop ${className}`}>
    {photo && <div className="ptop-bg"><Shot p={photo} lazy={false} /></div>}
    <div className="wrap ptop-in">{children}</div>
  </section>
);
export const HAS_PHOTOS = PHOTOS.length > 0;

// 섹션 머리: 번호 + 제목, 위쪽 선이 그려지며 등장
export const SectionHead = ({ no, title, sub }: { no: string; title: React.ReactNode; sub?: string }) => (
  <header className="sh" data-reveal>
    <span className="sh-no">{no}</span>
    <h2>{title}</h2>
    {sub && <p>{sub}</p>}
  </header>
);

// 로고 표식: 강조색 바탕에 ㄱ자 배관
export const LogoMark = () => (
  <svg className="logo-img" width="38" height="38" viewBox="0 0 38 38" role="img" aria-label={`${BRAND} 로고`}>
    <rect width="38" height="38" fill="var(--yellow)" />
    <path d="M7 11h15a6 6 0 0 1 6 6v14h-8V19H7z" fill="var(--ink)" />
    <path d="M5 9h4v12H5zM18 29h12v4H18z" fill="var(--ink)" />
  </svg>
);

// 상단 메뉴는 사이트마다 다르다 — sites/<key>.json nav (TEST13.md)
type Nav = { t: string; h: string; sub?: [string, string][] };
const NAV: Nav[] = S.nav;

export const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/" className="logo" aria-label={`${BRAND} 홈`} prefetch={false}>
        <LogoMark />
        <span className="logo-text"><b>{BRAND}</b><small>{S.tagline}</small></span>
      </Link>
      <nav className="nav" aria-label="주 메뉴">
        {NAV.map((n) => !n.sub ? <Link key={n.h} href={n.h} className="hide-m" prefetch={false}>{n.t}</Link> : (
          <div key={n.h} className="nav-dd hide-m">
            <Link href={n.h} prefetch={false}>{n.t}</Link>
            <div className="nav-sub">
              {n.sub.map(([t, h]) => <Link key={h} href={h} prefetch={false}>{t}</Link>)}
            </div>
          </div>
        ))}
        {CONTACT.phone && <a href={tel} className="nav-call" aria-label={`전화 ${CONTACT.phone}`}><IconPhone /><span>{CONTACT.phone}</span></a>}
      </nav>
    </div>
    <nav className="wrap nav-m" aria-label="모바일 메뉴">
      {NAV.map((n) => <Link key={n.h} href={n.h} prefetch={false}>{n.t}</Link>)}
    </nav>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="wrap foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>{S.footer}</p>
      </div>
      <dl className="foot-info">
        {CONTACT.phone && <div><dt>전화</dt><dd><a href={tel}>{CONTACT.phone}</a></dd></div>}
        <div><dt>지역</dt><dd>{REGIONS}</dd></div>
        <div><dt>메뉴</dt><dd><Link href="/about/" prefetch={false}>소개</Link> · <Link href="/service/" prefetch={false}>작업 안내</Link> · <Link href="/area/" prefetch={false}>작업 지역</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link>{getPosts().length > 0 && <> · <Link href="/blog/" prefetch={false}>글</Link></>} · <a href="/rss.xml">RSS</a></dd></div>
      </dl>
    </div>
    <div className="wrap foot-bottom">© {new Date().getFullYear()} {BRAND} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time>{HAS_PHOTOS && <> · 사진은 작업 예시이며 출처는 <Link href="/about/#credits" prefetch={false}>소개</Link>에 있습니다.</>}</div>
  </footer>
);

// 하단 고정 바 — 전화 버튼 하나(전화가 없으면 없음)
export const StickyBar = () => (
  CONTACT.phone ? <div className="sticky-bar"><Call label={`${REGIONS} ${S.tagline}`} /></div> : null
);
