import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import SEO from '../../components/SEO';
import { useAdminAuth } from '../../components/admin/ProtectedAdminRoute';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from '../../services/api';

const EMPTY_FORM = {
  id: null,
  name: '',
  slug: '',
  description: '',
  image: '',
  isActive: true,
};

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function AdminCategoriesPage() {
  const { admin } = useAdminAuth();
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminCategories();
      setCategories(res.categories || []);
    } catch (err) {
      setError(err.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    const payload = {
      name: form.name.trim(),
      slug: (form.slug || slugify(form.name)).trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      isActive: form.isActive,
    };
    try {
      if (form.id) {
        await updateAdminCategory(form.id, payload);
      } else {
        await createAdminCategory(payload);
      }
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    setError('');
    try {
      await deleteAdminCategory(id);
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = categories.filter((c) => {
    const q = query.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q);
  });

  return (
    <section className="space-y-6">
      <SEO title="Manage Categories" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329]">
            Categories
          </h1>
          <p className="text-xs text-[#6B5E68] mt-1">
            Manage editorial categories stored in MongoDB.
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
          {showForm ? 'Close Form' : 'New Category'}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Category Name *"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name,
                  slug: prev.id ? prev.slug : slugify(name),
                }));
              }}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Slug (lowercase-with-hyphens) *"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-[#A66B83]/20 px-4 py-2.5 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#292329] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-[#A66B83]/40 text-[#A66B83]"
            />
            <span>Active (visible in public Blog dropdown)</span>
          </label>
          <div className="block">
            <button
              type="submit"
              className="rounded-full bg-[#A66B83] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#8C556B] cursor-pointer"
            >
              {form.id ? 'Update Category' : 'Save Category'}
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#6B5E68] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          placeholder="Search categories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-full bg-white border border-[#A66B83]/20 pl-10 pr-4 py-2 text-sm"
        />
      </div>

      <div className="rounded-3xl bg-white border border-[#A66B83]/15 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#6B5E68]">Loading categories...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B5E68]">
            No database categories found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F8EDEF] bg-[#FFF9F5]/70 text-[11px] font-semibold uppercase tracking-wider text-[#6B5E68]">
                  <th className="py-3.5 px-5">Name</th>
                  <th className="py-3.5 px-4">Slug</th>
                  <th className="py-3.5 px-4">Articles</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8EDEF] text-sm">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FFF9F5]">
                    <td className="py-3.5 px-5 font-medium text-[#292329]">{c.name}</td>
                    <td className="py-3.5 px-4 text-xs text-[#6B5E68]">/{c.slug}</td>
                    <td className="py-3.5 px-4 text-xs text-[#6B5E68]">
                      {c.publishedArticles} published / {c.totalArticles} total
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={async () => {
                          setError('');
                          try {
                            await updateAdminCategory(c.id, { isActive: c.isActive === false });
                            await loadCategories();
                          } catch (err) {
                            setError(err.message);
                          }
                        }}
                        className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold cursor-pointer ${
                          c.isActive !== false
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-stone-100 text-stone-600 border-stone-200'
                        }`}
                      >
                        {c.isActive !== false ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: c.id,
                              name: c.name,
                              slug: c.slug,
                              description: c.description || '',
                              image: c.image || '',
                              isActive: c.isActive !== false,
                            });
                            setShowForm(true);
                          }}
                          aria-label={`Edit ${c.name}`}
                          className="p-1.5 rounded-full hover:bg-[#F8EDEF] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {admin?.role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id, c.name)}
                            aria-label={`Delete ${c.name}`}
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
    </section>
  );
}
