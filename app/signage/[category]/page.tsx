import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getSignageCategory, signageCategories } from '@/lib/signage-categories';
import SignageOptionIllustration from './SignageOptionIllustration';
import './signage.css';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ category: string }> };

function resolveCategory(value: string) {
  try { return getSignageCategory(decodeURIComponent(value)); }
  catch { return undefined; }
}

export function generateStaticParams() {
  return signageCategories.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = resolveCategory((await params).category);
  if (!item) return { title: '제작 분야를 찾을 수 없습니다', robots: { index: false } };
  return {
    title: `${item.name} 제작·시공`,
    description: item.description,
    alternates: { canonical: `/signage/${item.slug}` },
  };
}

export default async function SignagePage({ params }: Props) {
  const item = resolveCategory((await params).category);
  if (!item) notFound();

  let projects: { slug: string; title: string; region: string | null; image: string }[] = [];
  let loadError = false;
  try {
    const rows = await db.project.findMany({
      where: { published: true, category: item.name },
      include: { images: { orderBy: { sort: 'asc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    });
    projects = rows.map((row) => ({
      slug: row.slug, title: row.title, region: row.region,
      image: row.images[0]?.url || '',
    }));
  } catch (error) {
    console.error('Failed to load signage projects:', error);
    loadError = true;
  }

  return (
    <main className="signage-page">
      <section className="signage-hero">
        <div className="wrap signage-hero-layout">
          <div className="signage-hero-copy">
            <div className="home-section-index"><span className="home-orange-dot" /> AIGEN COMMS / OUR EXPERTISE</div>
            <p className="signage-eyebrow">{item.english}</p>
            <h1>{item.name}<span className="home-orange">.</span></h1>
            <p className="signage-intro">{item.intro}</p>
            <p className="signage-description">{item.description}</p>
            <Link href="/quote" className="home-hero-button">제작 견적 문의하기 ↗</Link>
          </div>
          <div className="signage-hero-visual">
            {projects.find((project) => project.image) ? (
              <img src={projects.find((project) => project.image)?.image} alt={`${item.name} 실제 시공 사례`} />
            ) : (
              <div className="signage-visual-placeholder"><span>AIGEN COMMS</span><strong>{item.english}</strong><small>DESIGN · FABRICATION · INSTALLATION</small></div>
            )}
          </div>
        </div>
      </section>

      <section className="signage-features section">
        <div className="wrap">
          <div className="home-section-index"><span className="home-orange-dot" /> MATERIALS / OPTIONS</div>
          <h2>제작 방식과 특징<span className="home-orange">.</span></h2>
          <div className="signage-feature-grid">
            {item.features.map((feature, index) => (
              <article key={feature.title} className="signage-feature">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {item.sections?.map((section, sectionIndex) => (
        <section className="signage-detail-section section" key={section.title}>
          <div className="wrap">
            <div className="home-section-index"><span className="home-orange-dot" /> CHANNEL SIGN / {String(sectionIndex + 1).padStart(2, '0')}</div>
            <h2>{section.title}<span className="home-orange">.</span></h2>
            <p className="signage-detail-intro">{section.intro}</p>
            <div className="signage-detail-grid">
              {section.options.map((option) => (
                <article className="signage-detail-card" key={option.title}>
                  <div className="signage-option-image"><SignageOptionIllustration title={option.title} /></div>
                  <span className="signage-option-caption">제작 방식 이해를 위한 개념 이미지</span>
                  <h3>{option.title}</h3>
                  <p>{option.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="signage-projects section">
        <div className="wrap">
          <div className="home-section-index"><span className="home-orange-dot" /> REAL INSTALLATIONS</div>
          <div className="signage-projects-heading"><h2>{item.name} 시공 사례<span className="home-orange">.</span></h2><span>{String(projects.length).padStart(2, '0')} PROJECTS</span></div>
          {loadError ? <p className="signage-empty">시공 사례를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p> : projects.length ? (
            <div className="portfolio-grid">
              {projects.map((project) => (
                <Link href={`/projects/${project.slug}`} className="portfolio-card" key={project.slug}>
                  <div className="portfolio-image">{project.image ? <img src={project.image} alt={project.title} loading="lazy" /> : <div className="portfolio-placeholder">AIGEN COMMS</div>}<span className="portfolio-image-arrow">↗</span></div>
                  <div className="portfolio-card-info"><div><small>{item.name}{project.region ? ` / ${project.region}` : ''}</small><h3>{project.title}</h3></div><span>↗</span></div>
                </Link>
              ))}
            </div>
          ) : <div className="signage-empty"><p>등록된 {item.name} 시공 사례가 아직 없습니다.</p><Link href="/projects">전체 시공 사례 보기 ↗</Link></div>}
          <div className="signage-projects-footer"><Link href={`/projects?category=${encodeURIComponent(item.name)}`} className="home-outline-button">시공 사례 목록에서 보기 ↗</Link></div>
        </div>
      </section>
      <section className="portfolio-contact"><div className="wrap portfolio-contact-inner"><div><span>START YOUR PROJECT</span><h2>LET’S MAKE<br />YOUR SIGN<span>.</span></h2></div><Link href="/quote" className="portfolio-contact-button">견적 문의하기 ↗</Link></div></section>
    </main>
  );
}
