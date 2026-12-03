import { Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import EditorialImage from './EditorialImage';

export function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ArticleCard({ article, variant = 'default' }) {
  if (variant === 'compact') {
    return (
      <article className="group flex gap-4 items-center rounded-2xl bg-white p-3.5 border border-[#A66B83]/12 hover:border-[#A66B83]/30 hover:shadow-sm transition-all">
        <Link
          to={`/blog/${article.slug}`}
          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F8EDEF]"
        >
          <EditorialImage
            src={article.image}
            alt={article.imageAlt}
            width={96}
            height={96}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            to={`/category/${article.category}`}
            className="text-[11px] font-semibold uppercase tracking-wider text-[#A66B83] hover:underline"
          >
            {article.categoryName}
          </Link>
          <h3 className="font-editorial text-lg font-semibold leading-snug text-[#292329] group-hover:text-[#A66B83] transition-colors line-clamp-2 mt-0.5">
            <Link to={`/blog/${article.slug}`}>{article.title}</Link>
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B5E68]">
            <span>{article.author?.name || 'GlowNest Editorial'}</span>
            {article.publishedAt && (
              <>
                <span>&middot;</span>
                <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              </>
            )}
            <span>&middot;</span>
            <span>{article.readingTime}</span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white border border-[#A66B83]/12 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
      <Link
        to={`/blog/${article.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F8EDEF]"
      >
        <EditorialImage
          src={article.image}
          alt={article.imageAlt}
          width={800}
          height={600}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3.5 left-3.5 rounded-full bg-white/95 backdrop-blur-xs px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#A66B83]">
          {article.categoryName}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-xs text-[#6B5E68] mb-2.5">
          {article.publishedAt && (
            <>
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              <span>&middot;</span>
            </>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#A66B83]" aria-hidden="true" />
            {article.readingTime}
          </span>
        </div>

        <h3 className="font-editorial text-2xl font-semibold leading-snug text-[#292329] group-hover:text-[#A66B83] transition-colors">
          <Link to={`/blog/${article.slug}`}>{article.title}</Link>
        </h3>

        <p className="mt-2.5 text-sm text-[#6B5E68] leading-relaxed line-clamp-2 flex-1">
          {article.excerpt}
        </p>

        <div className="mt-5 pt-4 border-t border-[#F8EDEF] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <EditorialImage
              src={article.author?.avatar}
              alt={article.author?.name || 'Author'}
              variant="avatar"
              width={28}
              height={28}
              className="h-7 w-7 rounded-full object-cover ring-1 ring-[#A66B83]/20 shrink-0"
            />
            <span className="text-xs font-medium text-[#292329] truncate">
              {article.author?.name || 'GlowNest Editorial'}
            </span>
          </div>
          <Link
            to={`/blog/${article.slug}`}
            className="text-xs font-semibold text-[#A66B83] hover:text-[#8C556B] transition-colors shrink-0"
          >
            Read More &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
