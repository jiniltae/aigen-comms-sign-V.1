import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import ProjectGallery from './ProjectGallery';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await db.project.findFirst({ where: { slug, published: true }, include: { images: { orderBy: { sort: 'asc' }, take: 1 } } });
    if (!project) return { title: '시공 사례를 찾을 수 없습니다', robots: { index: false, follow: false } };
    const description = (project.description?.trim() || `${project.category} 간판 디자인·제작·시공 사례${project.region ? ` · ${project.region}` : ''}`).slice(0, 160);
    return { title: `${project.title} | ${project.region ? project.region + ' ' : ''}${project.category} 시공 사례`, description, alternates: { canonical: `/projects/${encodeURIComponent(slug)}` },
      openGraph: { type: 'article', title: project.title, description, images: project.images[0]?.url ? [{ url: project.images[0].url, alt: project.title }] : [] } };
  } catch { return { title: '간판 시공 사례' }; }
}


export default async function Detail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let project;

  try {
    project = await db.project.findUnique({
      where: {
        slug,
        published: true,
      },
      include: {
        images: {
          orderBy: {
            sort: 'asc',
          },
        },
      },
    });
  } catch (error) {
    console.error('Failed to load project:', error);
  }

  if (!project) {
    notFound();
  }

  const pageUrl = absoluteUrl('/projects/' + encodeURIComponent(project.slug));
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.title,
      headline: project.title,
      description: project.description?.trim() || `${project.category} 간판 디자인·제작·시공 사례`,
      url: pageUrl,
      inLanguage: 'ko-KR',
      creator: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
      genre: [project.category, ...project.secondaryCategories],
      ...(project.region ? { spatialCoverage: { '@type': 'Place', name: project.region } } : {}),
      ...(project.images.length ? { image: project.images.map(image => image.url) } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: '시공 사례', item: absoluteUrl('/projects') },
        { '@type': 'ListItem', position: 3, name: project.title, item: pageUrl },
      ],
    },
  ];

  return (
    <main className="detail-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />

      {/* PROJECT HEADER */}
      <section className="detail-header">
        <div className="wrap">
          <div className="home-section-index">
            <span className="home-orange-dot" />
            AIGEN COMMS / PROJECT DETAIL
          </div>

          <div className="detail-header-main">
            <div>
              <p className="detail-category">
                {[project.category, ...project.secondaryCategories].join(' · ')}
                {project.region ? ` / ${project.region}` : ''}
              </p>

              <h1>{project.title}</h1>
            </div>

            <Link
              href="/projects"
              className="detail-back-link"
            >
              전체 프로젝트 보기 ↗
            </Link>
          </div>

          <div className="detail-info-grid">
            <div>
              <span>CATEGORY</span>
              <strong>{[project.category, ...project.secondaryCategories].join(' · ')}</strong>
            </div>

            <div>
              <span>LOCATION</span>
              <strong>{project.region || '미등록'}</strong>
            </div>

            <div>
              <span>PROJECT</span>
              <strong>AIGEN COMMS</strong>
            </div>

            <div>
              <span>IMAGES</span>
              <strong>
                {String(project.images.length).padStart(2, '0')}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECT DESCRIPTION */}
      {project.description && (
        <section className="detail-description">
          <div className="wrap detail-description-grid">
            <div className="home-section-index">
              <span className="home-orange-dot" />
              PROJECT OVERVIEW
            </div>

            <div>
              <h2>
                PROJECT STORY
                <span>.</span>
              </h2>

              <p>{project.description}</p>
            </div>
          </div>
        </section>
      )}

      {/* PROJECT GALLERY */}
      <section className="detail-gallery">
        <div className="wrap">
          {project.images.length > 0 ? (
            <ProjectGallery title={project.title} images={project.images.map(image => ({ id: image.id, url: image.url, alt: image.alt }))} />
          ) : (
            <div className="detail-no-images">
              <strong>AIGEN COMMS</strong>
              <p>
                등록된 프로젝트 이미지가 없습니다.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* BOTTOM NAVIGATION */}
      <section className="detail-bottom">
        <div className="wrap">
          <div className="home-section-index">
            NEXT STEP / AIGEN COMMS
          </div>

          <h2>
            LET&apos;S BUILD
            <br />
            SOMETHING<span>.</span>
          </h2>

          <div className="detail-bottom-actions">
            <Link
              href="/projects"
              className="detail-list-button"
            >
              ← 시공 사례 목록
            </Link>

            <Link
              href="/quote"
              className="detail-quote-button"
            >
              견적 문의하기 ↗
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
