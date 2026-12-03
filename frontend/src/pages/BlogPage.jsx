import { ArrowUpDown, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdPlaceholder from '../components/AdPlaceholder';
import ArticleCard from '../components/ArticleCard';
import Breadcrumb from '../components/Breadcrumb';
import Pagination from '../components/Pagination';
import SEO from '../components/SEO';
import { EmptyState, LoadingState } from '../components/StateBlocks';
import { CATEGORIES, mergeWithDbCategories } from '../data/categories';
import { fetchPublicCategories, fetchPublishedArticles } from '../services/api';

const ITEMS_PER_PAGE = 6;

export default function BlogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPublicCategories()
      .then((res) => setCategories(mergeWithDbCategories(res.categories || [])))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
    setCurrentPage(1);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchPublishedArticles({
          q: searchTerm,
          category: selectedCategory,
          sort: sortBy,
          page: currentPage,
          limit: ITEMS_PER_PAGE,
        });
        if (active) {
          setArticles(res.articles || []);
          setTotalPages(res.pagination?.totalPages || 0);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load articles.');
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
  }, [searchTerm, selectedCategory, sortBy, currentPage]);

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
    const next = {};
    if (searchTerm.trim()) next.q = searchTerm.trim();
    if (slug !== 'all') next.category = slug;
    setSearchParams(next);
  };

  return (
    <>
      <SEO
        title="The Journal"
        description="Browse all GlowNest beauty, skincare, haircare, makeup, fashion, and wellness articles."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb items={[{ label: 'Blog' }]} />

        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
            Editorial Archive
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#292329] mt-1">
            The GlowNest Journal
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#6B5E68] leading-relaxed">
            Explore beauty guides, skincare science, effortless styling, and slow-living
            rituals.
          </p>
        </div>

        {/* Search, Sort & Filter Bar */}
        <div className="space-y-4 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="w-4 h-4 text-[#6B5E68] absolute left-4 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search articles, ingredients, or topics..."
                aria-label="Search blog articles"
                className="w-full rounded-full bg-white border border-[#A66B83]/20 pl-11 pr-4 py-2.5 text-sm text-[#292329] placeholder:text-[#6B5E68] focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40"
              />
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <ArrowUpDown className="w-4 h-4 text-[#A66B83]" aria-hidden="true" />
              <label htmlFor="blog-sort" className="text-xs font-semibold text-[#6B5E68]">
                Sort:
              </label>
              <select
                id="blog-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-full bg-white border border-[#A66B83]/20 px-4 py-2 text-xs font-semibold text-[#292329] focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Title (A–Z)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#A66B83] text-white'
                  : 'bg-white border border-[#A66B83]/20 text-[#292329] hover:bg-[#F8EDEF]'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#A66B83] text-white'
                    : 'bg-white border border-[#A66B83]/20 text-[#292329] hover:bg-[#F8EDEF]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-9">
            {loading ? (
              <LoadingState count={4} />
            ) : error ? (
              <EmptyState title="Unable to load articles" description={error} />
            ) : articles.length === 0 ? (
              <EmptyState
                title="No articles published yet"
                description={
                  searchTerm || selectedCategory !== 'all'
                    ? 'No published articles match your current filter.'
                    : 'Verified editorial articles will appear here once published.'
                }
                action={
                  searchTerm || selectedCategory !== 'all' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        setSortBy('newest');
                        handleCategoryChange('all');
                      }}
                      className="rounded-full bg-[#A66B83] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#8C556B] transition-colors cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  ) : null
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  {articles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </div>

          <aside className="lg:col-span-3 space-y-8">
            <AdPlaceholder slot="sidebar" />
            <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-6">
              <h2 className="font-editorial text-2xl font-semibold text-[#292329] mb-4">
                Recent Reads
              </h2>
              {articles.length === 0 ? (
                <p className="text-sm text-[#6B5E68]">No articles published yet.</p>
              ) : (
                <div className="space-y-4">
                  {articles.slice(0, 3).map((item) => (
                    <ArticleCard key={item.id} article={item} variant="compact" />
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
