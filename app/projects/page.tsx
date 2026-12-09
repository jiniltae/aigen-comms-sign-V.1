import type { Metadata } from 'next';

import Link from 'next/link';
import { db } from '@/lib/db';
import { categories } from '@/lib/data';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '간판 시공 사례 | 채널간판·스카시·돌출간판 제작·시공', description: '아이젠컴즈의 채널간판, 스카시간판, 돌출간판, 플렉스간판 등 실제 제작·시공 포트폴리오를 지역과 간판 종류별로 확인하세요.' };

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ category?: string; page?: string }> }): Promise<Metadata> {
  const { category, page } = await searchParams;
  const activeCategory = category && categories.includes(category) ? category : '전체';
  const pageNumber = /^\\d+$/.test(page || '') ? Math.max(1, Number(page)) : 1;
  const params = new URLSearchParams();
  if (activeCategory !== '전체') params.set('category', activeCategory);
  if (pageNumber > 1) params.set('page', String(pageNumber));
  const canonical = '/projects' + (params.size ? '?' + params.toString() : '');
  return { title: activeCategory === '전체' ? '간판 시공 사례 | 채널간판·스카시·돌출간판 제작·시공' : `${activeCategory} 시공 사례 | 아이젠컴즈`, alternates: { canonical }, openGraph: { url: absoluteUrl(canonical), title: activeCategory === '전체' ? '간판 시공 사례 | 아이젠컴즈' : `${activeCategory} 시공 사례 | 아이젠컴즈` } };
}

type ProjectItem = {
  slug: string;
  title: string;
  category: string;
  region: string | null;
  image: string;
};

export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { category, page } = await searchParams;
  const requestedPage = /^\d+$/.test(page || '') ? Math.max(1, Number(page)) : 1;
  const PAGE_SIZE = 12;
  let total = 0;
  let currentPage = requestedPage;
  const activeCategory =
    category && categories.includes(category)
      ? category
      : '전체';

  let items: ProjectItem[] = [];
  let loadError = false;

  try {
    const where = {
      published: true,
      ...(activeCategory !== '전체' ? { OR: [{ category: activeCategory }, { secondaryCategories: { has: activeCategory } }] } : {}),
    };
    total = await db.project.count({ where });
    currentPage = Math.min(requestedPage, Math.max(1, Math.ceil(total / PAGE_SIZE)));
    const rows = await db.project.findMany({
      where,
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        images: {
          orderBy: { sort: 'asc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    items = rows.map((project) => ({
      slug: project.slug,
      title: project.title,
      category: project.category,
      region: project.region,
      image: project.images[0]?.url || '',
    }));
  } catch (error) {
    console.error('Failed to load projects:', error);
    loadError = true;
  }

  return (
    <main className="portfolio-page">
      <section className="portfolio-heading">
        <div className="wrap">
          <div className="home-section-index">
            <span className="home-orange-dot" />
            AIGEN COMMS / PORTFOLIO
          </div>

          <h1>
            SELECTED
            <br />
            PROJECTS<span className="home-orange">.</span>
          </h1>

          <div className="portfolio-heading-bottom">
            <p>
              브랜드의 가치를 공간에 구현한
              <br />
              아이젠컴즈의 시공 프로젝트를 소개합니다.
            </p>
            <span>
              {String(total).padStart(2, '0')} PROJECTS
            </span>
          </div>
        </div>
      </section>

      <section className="portfolio-content">
        <div className="wrap">
          <nav className="portfolio-filters" aria-label="시공 분야 필터">
            {categories.map((item) => (
              <Link
                key={item}
                href={
                  item === '전체'
                    ? '/projects'
                    : '/projects?category=' +
                      encodeURIComponent(item)
                }
                className={
                  'portfolio-filter ' +
                  (activeCategory === item ? 'active' : '')
                }
                aria-current={
                  activeCategory === item ? 'page' : undefined
                }
              >
                {item}
              </Link>
            ))}
          </nav>

          <div className="portfolio-result-summary" aria-live="polite">
            <span>{activeCategory === '전체' ? 'ALL PROJECTS' : activeCategory}</span>
            <strong>{String(items.length).padStart(2, '0')} RESULTS</strong>
          </div>

          {loadError ? (
            <div className="portfolio-empty">
              <h2>프로젝트를 불러오지 못했습니다.</h2>
              <p>잠시 후 다시 시도해 주세요.</p>
            </div>
          ) : items.length > 0 ? (
            <>
              <div className="portfolio-grid">
                {items.map((project, index) => (
                  <Link key={project.slug} href={'/projects/' + project.slug} className="portfolio-card">
                    <div className="portfolio-image">
                      {project.image ? <img src={project.image} alt={project.title} loading="lazy" /> : <div className="portfolio-placeholder">AIGEN COMMS</div>}
                      <span className="portfolio-image-arrow">↗</span>
                    </div>
                    <div className="portfolio-card-info"><div><small>{project.category}{project.region ? ` / ${project.region}` : ''}</small><h2>{project.title}</h2></div><span>{String((currentPage - 1) * PAGE_SIZE + index + 1).padStart(2, '0')}</span></div>
                  </Link>
                ))}
              </div>
              {total > PAGE_SIZE && (
                <nav className="portfolio-pagination" aria-label="시공 사례 페이지">
                  {Array.from({ length: Math.ceil(total / PAGE_SIZE) }, (_, i) => i + 1).map(n => (
                    <Link key={n} href={`/projects?${activeCategory !== '전체' ? `category=${encodeURIComponent(activeCategory)}&` : ''}page=${n}`} aria-current={n === currentPage ? 'page' : undefined} className={n === currentPage ? 'active' : ''}>{n}</Link>
                  ))}
                </nav>
              )}
            </>
          ) : (
            <div className="portfolio-empty">
              <h2>등록된 시공 사례가 없습니다.</h2>
              <p>다른 카테고리를 선택해 보세요.</p>
              <Link href="/projects" className="home-outline-button">
                전체 프로젝트 보기 ↗
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="portfolio-contact">
        <div className="wrap portfolio-contact-inner">
          <div>
            <span>START YOUR PROJECT</span>
            <h2>
              YOUR SPACE,
              <br />
              OUR EXPERTISE<span>.</span>
            </h2>
          </div>
          <Link href="/quote" className="portfolio-contact-button">
            견적 문의하기 ↗
          </Link>
        </div>
      </section>
    </main>
  );
}
