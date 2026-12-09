import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { absoluteUrl } from '@/lib/site';
import { findServiceArea, serviceAreas } from '@/lib/service-areas';

export const dynamic = 'force-dynamic';
export function generateStaticParams() { return serviceAreas.map(area => ({ slug: area.slug })); }
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const area = findServiceArea((await params).slug);
  if (!area) return { robots: { index: false, follow: false } };
  const title = `${area.district} 간판 제작·시공 | ${area.neighborhoods.slice(0,3).join('·')} | 아이젠컴즈`;
  const description = `서울 ${area.district} 간판 제작·시공 상담. ${area.neighborhoods.join(', ')} 지역의 채널간판·스카시간판·돌출간판 등 제작 분야와 실제 시공 사례를 확인하세요.`;
  return { title, description, alternates: { canonical: `/areas/${area.slug}` }, openGraph: { title, description, url: absoluteUrl(`/areas/${area.slug}`) } };
}

export default async function AreaPage({ params }: Props) {
  const area = findServiceArea((await params).slug);
  if (!area) notFound();
  const types = ['채널간판', '스카시간판', '돌출간판', '갈바간판', '플렉스간판', '창문시트'];
  let projects: { slug: string; title: string; category: string; region: string | null }[] = [];
  try {
    const rows = await db.project.findMany({
      where: { published: true, region: { contains: area.district } },
      orderBy: { createdAt: 'desc' }, take: 12,
      select: { slug: true, title: true, category: true, region: true },
    });
    projects = rows;
  } catch (error) { console.error('Area projects load failed', error); }
  const url = absoluteUrl(`/areas/${area.slug}`);
  const jsonLd = [
    { '@context':'https://schema.org', '@type':'Service', name:`${area.district} 간판 제작·시공`, description:area.description, serviceType:types, areaServed:{ '@type':'AdministrativeArea', name:`서울특별시 ${area.district}` }, provider:{ '@type':'Organization', name:'아이젠컴즈 (AIGEN COMMS)', url:absoluteUrl('/') }, url },
    { '@context':'https://schema.org', '@type':'BreadcrumbList', itemListElement:[{ '@type':'ListItem',position:1,name:'홈',item:absoluteUrl('/') },{ '@type':'ListItem',position:2,name:'시공 지역',item:absoluteUrl('/areas') },{ '@type':'ListItem',position:3,name:area.district,item:url }] },
  ];
  return <main className="area-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <section className="area-hero"><div className="wrap">
      <p className="home-section-index">AIGEN COMMS / SERVICE AREA</p>
      <h1>{area.district} 간판 제작·시공<span className="home-orange">.</span></h1>
      <p>{area.description}. 아이젠컴즈는 간판 디자인, 재질과 조명 방식 검토, 제작 및 설치 상담을 진행합니다.</p>
      <Link className="home-outline-button" href="/quote">시공 견적 문의 ↗</Link>
    </div></section>
    <section className="area-section"><div className="wrap">
      <h2>{area.district} 주요 상담 지역</h2>
      <p>아래 동네와 상권은 간판 제작·시공 상담 가능 지역입니다. 특정 지역의 시공 실적을 의미하지는 않습니다.</p>
      <div className="area-chips">{area.neighborhoods.map(n=><span key={n}>{n} 간판</span>)}</div>
      <h2>간판 제작 분야</h2>
      <p>업종과 설치 환경에 따라 소재, 조명, 크기 및 설치 방식을 검토합니다.</p>
      <div className="area-chips">{types.map(type=><Link key={type} href={`/projects?category=${encodeURIComponent(type)}`}>{type} 시공 사례 ↗</Link>)}</div>
      <h2>{area.district} 실제 시공 사례</h2>
      {projects.length ? <div className="area-projects">{projects.map(p=><Link key={p.slug} href={`/projects/${p.slug}`}><strong>{p.title}</strong><small>{p.region} · {p.category}</small></Link>)}</div> : <p>현재 등록된 사례 중 시공 지역이 {area.district}로 확인되는 프로젝트가 없습니다. 다른 지역의 사례는 <Link href="/projects">전체 시공 사례</Link>에서 확인할 수 있습니다.</p>}
      <h2>간판 제작·시공 상담 안내</h2>
      <p>간판 종류와 설치 장소, 대략적인 크기, 현장 사진을 알려주시면 요청 내용을 검토해 상담을 진행합니다. 제작 기간과 비용은 규격·재질·조명·설치 조건에 따라 달라집니다.</p>
      <Link className="home-outline-button" href="/quote">견적 문의하기 ↗</Link>
    </div></section>
    <section className="area-section area-other"><div className="wrap"><h2>다른 시공 가능 지역</h2><div className="area-chips">{serviceAreas.filter(a=>a.slug!==area.slug).map(a=><Link key={a.slug} href={`/areas/${a.slug}`}>{a.district} 간판 ↗</Link>)}</div></div></section>
  </main>;
}
