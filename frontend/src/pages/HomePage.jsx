import { ArrowRight, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ArticleCard, { formatDate } from '../components/ArticleCard';
import CategoryCard from '../components/CategoryCard';
import EditorialImage from '../components/EditorialImage';
import HeroVisual from '../components/HeroVisual';
import NewsletterSection from '../components/NewsletterSection';
import SEO from '../components/SEO';
import { EmptyState, LoadingState } from '../components/StateBlocks';
import { CATEGORIES, mergeWithDbCategories } from '../data/categories';
import { fetchPublicCategories, fetchPublishedArticles } from '../services/api';

export default function HomePage() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [artRes, catRes] = await Promise.all([
          fetchPublishedArticles({ limit: 15, sort: 'newest' }),
          fetchPublicCategories().catch(() => ({ categories: [] })),
        ]);
        if (active) {
          setArticles(artRes.articles || []);
          setCategories(mergeWithDbCategories(catRes.categories || []));
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load published articles.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const featuredArticle = articles[0] || null;
  const trendingArticles = articles.slice(1, 5);
  const latestArticles = articles.slice(5, 11);
  const popularArticles = articles.slice(11, 15);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const homeStructuredData = origin
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'GlowNest',
          url: origin,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'GlowNest',
          url: origin,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${origin}/blog?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
      ]
    : null;

  return (
    <>
      <SEO
        description="GlowNest — Your Daily Dose of Beauty & Inspiration. Discover barrier-first skincare, haircare rituals, makeup artistry, capsule fashion, and mindful self-care."
        structuredData={homeStructuredData}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F8EDEF]/70 to-[#FFF9F5] pt-10 pb-14 sm:pt-14 sm:pb-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83] border border-[#A66B83]/20">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                BEAUTY &amp; LIFESTYLE
              </span>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-[#292329]">
                Discover Your{' '}
                <span className="italic text-[#A66B83]">Natural Glow</span>
              </h1>

              <p className="text-base sm:text-lg text-[#6B5E68] leading-relaxed max-w-xl">
                Thoughtful inspiration for beauty, self-care and everyday living.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 rounded-full bg-[#A66B83] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#8C556B] transition-colors shadow-sm"
                >
                  Explore Articles
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#featured-heading"
                  className="inline-flex items-center gap-2 rounded-full bg-white border border-[#A66B83]/25 px-7 py-3.5 text-sm font-semibold text-[#292329] hover:bg-[#F8EDEF] transition-colors"
                >
                  Discover More
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroVisual />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Article Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-labelledby="featured-heading">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
              Cover Story
            </p>
            <h2 id="featured-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329] mt-1">
              Featured Article
            </h2>
          </div>
          <Link to="/blog" className="text-sm font-semibold text-[#A66B83] hover:underline">
            View all stories &rarr;
          </Link>
        </div>

        {loading ? (
          <LoadingState count={1} />
        ) : error ? (
          <EmptyState title="Unable to load articles" description={error} />
        ) : featuredArticle ? (
          <article className="group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[2rem] bg-white border border-[#A66B83]/15 shadow-sm hover:shadow-md transition-shadow">
            <Link
              to={`/blog/${featuredArticle.slug}`}
              className="lg:col-span-7 aspect-[16/10] lg:aspect-auto overflow-hidden bg-[#F8EDEF]"
            >
              <EditorialImage
                src={featuredArticle.image}
                alt={featuredArticle.imageAlt}
                priority={true}
                width={1200}
                height={750}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </Link>
            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center">
              <div className="flex items-center gap-2.5 text-xs text-[#6B5E68]">
                <Link
                  to={`/category/${featuredArticle.category}`}
                  className="rounded-full bg-[#F8EDEF] px-3 py-1 font-semibold uppercase tracking-wider text-[#A66B83]"
                >
                  {featuredArticle.categoryName}
                </Link>
                <span>&middot;</span>
                <span>{featuredArticle.readingTime}</span>
              </div>

              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329] mt-4 leading-tight group-hover:text-[#A66B83] transition-colors">
                <Link to={`/blog/${featuredArticle.slug}`}>{featuredArticle.title}</Link>
              </h3>

              <p className="mt-4 text-sm sm:text-base text-[#6B5E68] leading-relaxed">
                {featuredArticle.excerpt}
              </p>

              <div className="mt-7 pt-5 border-t border-[#F8EDEF] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <EditorialImage
                    src={featuredArticle.author?.avatar}
                    alt={featuredArticle.author?.name || 'Author'}
                    variant="avatar"
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#292329]">
                      {featuredArticle.author?.name || 'GlowNest Editorial'}
                    </p>
                    {featuredArticle.publishedAt && (
                      <time dateTime={featuredArticle.publishedAt} className="text-[11px] text-[#6B5E68]">
                        {formatDate(featuredArticle.publishedAt)}
                      </time>
                    )}
                  </div>
                </div>
                <Link
                  to={`/blog/${featuredArticle.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#A66B83] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8C556B] transition-colors"
                >
                  Read Story
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ) : (
          <EmptyState
            title="No articles published yet"
            description="Original editorial stories will appear here once published."
          />
        )}
      </section>

      {/* Browse Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-labelledby="categories-heading">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
            Curated Topics
          </p>
          <h2 id="categories-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329] mt-1">
            Browse Categories
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#6B5E68]">
            Explore our six signature pillars of beauty, personal style, and restorative living.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* Trending Articles */}
      <section className="bg-white/70 border-y border-[#A66B83]/10 py-14 my-4" aria-labelledby="trending-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8EDEF] text-[#A66B83]">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
                  Editorial Highlights
                </p>
                <h2 id="trending-heading" className="font-editorial text-3xl font-semibold text-[#292329]">
                  Trending Now
                </h2>
              </div>
            </div>
            <Link to="/blog" className="text-sm font-semibold text-[#A66B83] hover:underline">
              See all &rarr;
            </Link>
          </div>

          {trendingArticles.length === 0 ? (
            <EmptyState
              title="No trending articles yet"
              description="Trending highlights will appear once editorial articles are published."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {trendingArticles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="compact" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Blog Posts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-labelledby="latest-heading">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
              Fresh From the Studio
            </p>
            <h2 id="latest-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329] mt-1">
              Latest Blog Posts
            </h2>
          </div>
          <Link to="/blog" className="text-sm font-semibold text-[#A66B83] hover:underline">
            Browse Archive &rarr;
          </Link>
        </div>

        {latestArticles.length === 0 ? (
          <EmptyState
            title="No articles published yet"
            description="Check back soon for new beauty, skincare, and lifestyle guides."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {latestArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>

      {/* Newsletter Subscription */}
      <NewsletterSection />

      {/* Popular Articles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" aria-labelledby="popular-heading">
        <div className="flex items-center gap-2.5 mb-8">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8EDEF] text-[#A66B83]">
            <Flame className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
              Editor&apos;s Picks
            </p>
            <h2 id="popular-heading" className="font-editorial text-3xl font-semibold text-[#292329]">
              Popular Articles
            </h2>
          </div>
        </div>

        {popularArticles.length === 0 ? (
          <EmptyState
            title="No popular articles yet"
            description="Reader favorites will be featured here once articles are published."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
