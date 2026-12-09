import type { Metadata } from 'next';
import Link from 'next/link';
import { serviceAreas } from '@/lib/service-areas';
export const metadata: Metadata = {
  title: '간판 제작·시공 가능 지역 | 마포·영등포·서대문·종로·은평',
  description: '아이젠컴즈 간판 제작·시공 상담 가능 지역: 서울 마포구, 영등포구, 서대문구, 종로구, 은평구. 지역별 주요 상권과 제작 분야를 확인하세요.',
  alternates: { canonical: '/areas' },
};
export default function AreasPage() {
  return <main className="area-page">
    <section className="area-hero"><div className="wrap"><p className="home-section-index">AIGEN COMMS / SERVICE AREA</p><h1>간판 제작·시공 가능 지역<span className="home-orange">.</span></h1><p>아이젠컴즈는 서울 마포구·영등포구·서대문구·종로구·은평구에서 간판 제작·시공 상담을 진행합니다.</p></div></section>
    <section className="area-section"><div className="wrap"><h2>지역별 간판 제작 안내</h2><div className="area-projects">{serviceAreas.map(area=><Link key={area.slug} href={`/areas/${area.slug}`}><strong>{area.district} 간판 제작·시공</strong><small>{area.neighborhoods.join(' · ')}</small></Link>)}</div><p>지역 안내는 상담 가능 지역을 뜻하며, 해당 지역에서 수행한 프로젝트만 실제 시공 사례로 별도 표시합니다.</p></div></section>
  </main>;
}
