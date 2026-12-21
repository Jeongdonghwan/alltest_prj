import Link from '@/lib/link';
import { Actions, PhotoTop } from '../components/Common';
import { pickPhoto } from '../lib/photos';

export default function NotFound() {
  return (
    <main>
      <PhotoTop photo={pickPhoto('404')} className="page-hero">
        <h1 className="page-title">페이지를 찾을 수 없습니다</h1>
        <h2 className="page-sub">주소가 바뀌었거나 아직 열리지 않은 페이지입니다</h2>
        <p className="page-lead"><Link prefetch={false} href="/area/">작업 지역</Link>이나 <Link prefetch={false} href="/service/">작업 안내</Link>에서 찾아보실 수 있습니다.</p>
        <Actions />
      </PhotoTop>
    </main>
  );
}
