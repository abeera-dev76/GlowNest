import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb';
import SEO from '../components/SEO';
import { CATEGORIES, mergeWithDbCategories } from '../data/categories';
import { fetchPublicCategories, fetchPublishedArticles } from '../services/api';

export default function SitemapPage() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublishedArticles({ limit: 50 }).catch(() => ({ articles: [] })),
      fetchPublicCategories().catch(() => ({ categories: [] })),
    ]).then(([artRes, catRes]) => {
      if (active) {
        setArticles(artRes.articles || []);
        setCategories(mergeWithDbCategories(catRes.categories || []));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <SEO
        title="Sitemap"
        description="Complete directory of GlowNest pages, beauty categories, and editorial articles."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb items={[{ label: 'Sitemap' }]} />

        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
            Directory
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#292329] mt-1">
            GlowNest Sitemap
          </h1>
          <p className="mt-2 text-sm text-[#6B5E68]">
            Browse every page, category, and story on GlowNest, or view our{' '}
            <a href="/sitemap.xml" className="text-[#A66B83] underline">
              XML Sitemap
            </a>
            .
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#292329] mb-4">
              Main Pages
            </h2>
            <ul className="space-y-2.5 text-sm text-[#6B5E68]">
              <li><Link to="/" className="hover:text-[#A66B83]">Home</Link></li>
              <li><Link to="/blog" className="hover:text-[#A66B83]">Blog</Link></li>
              <li><Link to="/about" className="hover:text-[#A66B83]">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#A66B83]">Contact Us</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#A66B83]">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-[#A66B83]">Terms &amp; Conditions</Link></li>
              <li><Link to="/disclaimer" className="hover:text-[#A66B83]">Disclaimer</Link></li>
            </ul>
          </div>

          <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#292329] mb-4">
              Categories
            </h2>
            <ul className="space-y-2.5 text-sm text-[#6B5E68]">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link to={cat.path} className="hover:text-[#A66B83]">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-white border border-[#A66B83]/12 p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#292329] mb-4">
              Articles
            </h2>
            <ul className="space-y-2.5 text-sm text-[#6B5E68]">
              {articles.length === 0 ? (
                <li>No articles published yet.</li>
              ) : (
                articles.map((article) => (
                  <li key={article.id}>
                    <Link to={`/blog/${article.slug}`} className="hover:text-[#A66B83]">
                      {article.title}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
