import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import Breadcrumb from '../components/Breadcrumb';
import NewsletterSection from '../components/NewsletterSection';
import SEO from '../components/SEO';
import { EmptyState, LoadingState } from '../components/StateBlocks';
import { CATEGORIES, getCategoryBySlug, mergeWithDbCategories } from '../data/categories';
import { fetchPublicCategories, fetchPublishedArticles } from '../services/api';

export default function CategoryPage({ forcedSlug }) {
  const params = useParams();
  const slug = forcedSlug || params.slug;

  const [categories, setCategories] = useState(CATEGORIES);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [catRes, artRes] = await Promise.all([
          fetchPublicCategories().catch(() => ({ categories: [] })),
          fetchPublishedArticles({ category: slug, limit: 24 }),
        ]);
        if (active) {
          setCategories(mergeWithDbCategories(catRes.categories || []));
          setArticles(artRes.articles || []);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load category articles.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const category = getCategoryBySlug(slug, categories);

  if (!loading && !category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <SEO title="Category Not Found" />
        <EmptyState
          title="Category not found"
          description="Explore our full journal to discover beauty, style, and wellness stories."
          action={
            <Link
              to="/blog"
              className="inline-block rounded-full bg-[#A66B83] px-6 py-2.5 text-xs font-semibold text-white"
            >
              Browse All Articles
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <>
      <SEO
        title={category?.name || 'Category'}
        description={category?.description}
        image={category?.image}
      />

      <section className="bg-gradient-to-b from-[#F8EDEF]/70 to-[#FFF9F5] py-12 sm:py-16 border-b border-[#A66B83]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Blog', to: '/blog' },
              { label: category?.name || slug },
            ]}
          />
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
              Category Edit
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#292329] mt-1">
              {category?.name || slug}
            </h1>
            {category?.description && (
              <p className="mt-3 text-base text-[#6B5E68] leading-relaxed">
                {category.description}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <LoadingState count={3} />
        ) : error ? (
          <EmptyState title="Unable to load articles" description={error} />
        ) : articles.length === 0 ? (
          <EmptyState
            title="No articles published yet"
            description={`No verified articles have been published in ${category?.name || slug} yet.`}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>

      <NewsletterSection />
    </>
  );
}
