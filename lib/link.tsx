// 모든 링크는 여기서 가져온다. slim 사이트(sites/<key>.json "slim": true)는 일반 <a> — 쪽마다 생기는 index.txt(같은 본문의 사본)를
// 배포에서 빼도(scripts/deploy.sh) 실패 요청이 안 나게 한다. 나머지 사이트는 next/link 그대로.
import NextLink from 'next/link';

function Plain({ prefetch, replace, scroll, shallow, passHref, legacyBehavior, locale, ...p }: any) {
  return <a {...p} />;
}
export default (process.env.SLIM ? Plain : NextLink) as typeof NextLink;
