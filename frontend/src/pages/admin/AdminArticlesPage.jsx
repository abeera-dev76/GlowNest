import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import Pagination from '../../components/Pagination';
import SEO from '../../components/SEO';
import { useAdminAuth } from '../../components/admin/ProtectedAdminRoute';
import { CATEGORIES as DEFAULT_CATEGORIES } from '../../data/categories';
import {
  createAdminArticle,
  deleteAdminArticle,
  fetchAdminArticles,
  fetchAdminCategories,
  updateAdminArticle,
  updateAdminArticleStatus,
} from '../../services/api';

const EMPTY_FORM = {
  id: null,
  title: '',
  slug: '',
  excerpt: '',
  category: 'beauty-skincare',
  imageUrl: '',
  imageAlt: '',
  body: '',
  tags: '',
  seoTitle: '',
  seoDescription: '',
  status: 'draft',
};

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function AdminArticlesPage() {
  const { admin } = useAdminAuth();
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminArticles({
        q: query,
        category: categoryFilter,
        status: statusFilter,
        page,
        limit: 10,
      });
      setArticles(res.articles || []);
      setTotalPages(res.pagination?.totalPages || 0);
    } catch (err) {
      setError(err.message || 'Unable to load articles.');
    } finally {
      setLoading(false);
    }
  }, [query, categoryFilter, statusFilter, page]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  useEffect(() => {
    fetchAdminCategories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const availableCategories =
    categories.length > 0
      ? categories
      : DEFAULT_CATEGORIES.map((c) => ({ slug: c.slug, name: c.name }));

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    const blocks = form.body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((text) => ({ type: 'paragraph', text }));

    if (blocks.length === 0) {
      setError('Article content cannot be empty.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug: (form.slug || slugify(form.title)).trim(),
      excerpt: form.excerpt.trim(),
      category: form.category,
      featuredImage: {
        url: form.imageUrl.trim(),
        alt: (form.imageAlt || form.title).trim(),
      },
      content: blocks,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
      status: form.status,
    };

    try {
      if (form.id) {
        await updateAdminArticle(form.id, payload);
      } else {
        await createAdminArticle(payload);
      }
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadArticles();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(a) {
    setForm({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      category: a.category,
      imageUrl: a.image || '',
      imageAlt: a.imageAlt || '',
      body: (a.content || []).map((b) => b.text).join('\n\n'),
      tags: (a.tags || []).join(', '),
      seoTitle: a.seoTitle || '',
      seoDescription: a.seoDescription || '',
      status: a.status,
    });
    setShowForm(true);
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    setError('');
    try {
      await deleteAdminArticle(id);
      await loadArticles();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="space-y-6">
      <SEO title="Manage Articles" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329]">
            Articles
          </h1>
          <p className="text-xs text-[#6B5E68] mt-1">
            Create, edit, draft, review, and publish editorial stories.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_FORM);
            setShowForm((p) => !p);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#A66B83] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8C556B] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Close Editor' : 'New Article'}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl bg-white border border-[#A66B83]/15 p-6 space-y-4 shadow-xs"
        >
          <h2 className="font-editorial text-2xl font-semibold">
            {form.id ? 'Edit Article' : 'Create Article'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Title *"
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  title,
                  slug: prev.id ? prev.slug : slugify(title),
                }));
              }}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Slug *"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            >
              {availableCategories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="published">Published</option>
            </select>
            <input
              type="url"
              required
              placeholder="Featured Image URL (https://...) *"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Featured Image Alt Text *"
              value={form.imageAlt}
              onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="SEO Title (optional)"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Excerpt (10–400 characters) *"
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="w-full rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="SEO Description (optional)"
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            className="w-full rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
          />
          <textarea
            rows={5}
            required
            placeholder="Content (separate paragraphs with a blank line) *"
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            className="w-full rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              className="rounded-full bg-[#A66B83] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#8C556B] cursor-pointer"
            >
              {form.id ? 'Update Article' : 'Save Article'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-[#A66B83]/25 px-6 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#6B5E68] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search articles..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-full bg-white border border-[#A66B83]/20 pl-10 pr-4 py-2 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-full bg-white border border-[#A66B83]/20 px-4 py-2 text-xs font-semibold"
        >
          <option value="all">All Categories</option>
          {availableCategories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-full bg-white border border-[#A66B83]/20 px-4 py-2 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="review">In Review</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      <div className="rounded-3xl bg-white border border-[#A66B83]/15 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#6B5E68]">Loading articles...</div>
        ) : articles.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B5E68]">No articles found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F8EDEF] bg-[#FFF9F5]/70 text-[11px] font-semibold uppercase tracking-wider text-[#6B5E68]">
                  <th className="py-3.5 px-5">Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Updated</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8EDEF] text-sm">
                {articles.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FFF9F5]">
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#292329]">{a.title}</p>
                      <p className="text-[11px] text-[#6B5E68]">/{a.slug}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B5E68] whitespace-nowrap">
                      {a.categoryName}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B5E68] whitespace-nowrap">
                      {new Date(a.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        value={a.status}
                        onChange={async (e) => {
                          await updateAdminArticleStatus(a.id, e.target.value);
                          loadArticles();
                        }}
                        aria-label={`Status for ${a.title}`}
                        className="rounded-full border border-[#A66B83]/20 px-3 py-1 text-xs"
                      >
                        <option value="draft">Draft</option>
                        <option value="review">Review</option>
                        <option value="published">Published</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(a)}
                          aria-label={`Edit ${a.title}`}
                          className="p-1.5 rounded-full hover:bg-[#F8EDEF] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {admin?.role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleDelete(a.id, a.title)}
                            aria-label={`Delete ${a.title}`}
                            className="p-1.5 rounded-full text-rose-700 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}
