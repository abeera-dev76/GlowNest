import { Calendar, Clock, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdPlaceholder from '../components/AdPlaceholder';
import ArticleCard, { formatDate } from '../components/ArticleCard';
import Breadcrumb from '../components/Breadcrumb';
import EditorialImage from '../components/EditorialImage';
import NewsletterSection from '../components/NewsletterSection';
import SEO from '../components/SEO';
import SocialShare from '../components/SocialShare';
import { EmptyState, LoadingState } from '../components/StateBlocks';
import { fetchPublishedArticleBySlug, fetchPublishedArticles } from '../services/api';

export default function ArticlePage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchPublishedArticleBySlug(slug);
        if (!active) return;
        const loaded = res.article;
        setArticle(loaded);

        const relRes = await fetchPublishedArticles({
          category: loaded.category,
          limit: 4,
        });
        if (active) {
          setRelated((relRes.articles || []).filter((a) => a.id !== loaded.id).slice(0, 3));
        }
      } catch (err) {
        if (active) {
          setArticle(null);
          setError(err.message || 'Article not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-14">
        <LoadingState count={3} />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <SEO title="Article Not Found" />
        <EmptyState
          title="Article not found"
          description={error || 'The story you are looking for is unavailable.'}
          action={
            <Link
              to="/blog"
              className="inline-block rounded-full bg-[#A66B83] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#8C556B] transition-colors"
            >
              Return to Journal
            </Link>
          }
        />
      </div>
    );
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    image: article.image,
    datePublished: article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author?.name || 'GlowNest Editorial',
    },
    publisher: {
      '@type': 'Organization',
      name: 'GlowNest',
    },
  };

  return (
    <>
      <SEO
        title={article.seoTitle || article.title}
        description={article.seoDescription || article.excerpt}
        image={article.image}
        type="article"
        structuredData={structuredData}
      />

      <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb
          items={[
            { label: 'Blog', to: '/blog' },
            { label: article.categoryName, to: `/category/${article.category}` },
            { label: article.title },
          ]}
        />

        <header className="max-w-3xl mx-auto text-center mb-10">
          <Link
            to={`/category/${article.category}`}
            className="inline-block rounded-full bg-[#F8EDEF] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#A66B83] hover:bg-[#A66B83] hover:text-white transition-colors"
          >
            {article.categoryName}
          </Link>

          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#292329] mt-4 leading-tight">
            {article.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#6B5E68] leading-relaxed">
            {article.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-[#6B5E68]">
            <div className="flex items-center gap-2">
              <EditorialImage
                src={article.author?.avatar}
                alt={article.author?.name || 'Author'}
                variant="avatar"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover"
              />
              <span className="font-semibold text-[#292329]">
                {article.author?.name || 'GlowNest Editorial'}
              </span>
            </div>
            {article.publishedAt && (
              <>
                <span>&middot;</span>
                <time dateTime={article.publishedAt} className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#A66B83]" aria-hidden="true" />
                  {formatDate(article.publishedAt)}
                </time>
              </>
            )}
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#A66B83]" aria-hidden="true" />
              {article.readingTime}
            </span>
          </div>
        </header>

        <div className="max-w-4xl mx-auto mb-12 overflow-hidden rounded-[2rem] border border-[#A66B83]/15 bg-[#F8EDEF] aspect-[16/9] shadow-sm">
          <EditorialImage
            src={article.image}
            alt={article.imageAlt}
            priority={true}
            width={1200}
            height={675}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
          <div className="lg:col-span-8 space-y-6 text-base sm:text-[17px] leading-[1.85] text-[#292329]/90">
            {article.content.map((block, index) => {
              if (block.type === 'heading') {
                return (
                  <h2
                    key={index}
                    className="font-editorial text-2xl sm:text-3xl font-semibold text-[#292329] pt-4"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === 'quote') {
                return (
                  <blockquote
                    key={index}
                    className="my-6 rounded-2xl bg-[#F8EDEF]/70 border-l-4 border-[#A66B83] px-6 py-5 font-editorial text-xl sm:text-2xl italic text-[#292329]"
                  >
                    &ldquo;{block.text}&rdquo;
                  </blockquote>
                );
              }
              return <p key={index}>{block.text}</p>;
            })}

            <AdPlaceholder slot="in-article" />

            <div className="pt-8 mt-8 border-t border-[#A66B83]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="w-4 h-4 text-[#A66B83]" aria-hidden="true" />
                {(article.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#F8EDEF] px-3 py-1 text-xs font-medium text-[#292329]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <SocialShare title={article.title} />
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-8">
            <AdPlaceholder slot="sidebar" />
            <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-6 sticky top-24">
              <h2 className="font-editorial text-2xl font-semibold text-[#292329] mb-4">
                Related Stories
              </h2>
              {related.length === 0 ? (
                <p className="text-sm text-[#6B5E68]">No related articles yet.</p>
              ) : (
                <div className="space-y-4">
                  {related.map((item) => (
                    <ArticleCard key={item.id} article={item} variant="compact" />
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>

      <NewsletterSection />
    </>
  );
}
