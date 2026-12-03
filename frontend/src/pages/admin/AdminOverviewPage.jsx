import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../../components/SEO';
import { fetchAdminStats } from '../../services/api';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState({ articles: [], contacts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchAdminStats();
        if (active) {
          setStats(res.stats);
          setRecentActivity(res.recentActivity || { articles: [], contacts: [] });
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard overview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="space-y-6">
      <SEO title="Dashboard Overview" />

      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329]">
          Overview
        </h1>
        <p className="text-xs text-[#6B5E68] mt-1">
          Real-time counts from your MongoDB Atlas database.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800" role="alert">
          {error}
        </div>
      )}

      {loading || !stats ? (
        <div className="rounded-3xl bg-white border border-[#A66B83]/15 p-8 text-sm text-[#6B5E68]">
          Loading database overview...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Published Articles', value: stats.publishedArticles, to: '/admin/dashboard/articles' },
              { label: 'Draft Articles', value: stats.draftArticles, to: '/admin/dashboard/articles' },
              { label: 'Total Messages', value: stats.totalContacts, to: '/admin/dashboard/messages' },
              { label: 'New Messages', value: stats.unreadContacts, to: '/admin/dashboard/messages' },
              { label: 'Newsletter', value: stats.activeSubscribers, to: '/admin/dashboard/newsletters' },
              { label: 'Categories', value: stats.totalCategories, to: '/admin/dashboard/categories' },
            ].map((card) => (
              <Link
                key={card.label}
                to={card.to}
                className="block rounded-3xl bg-white border border-[#A66B83]/15 p-6 hover:border-[#A66B83]/35 hover:shadow-xs transition-all"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B5E68]">
                  {card.label}
                </p>
                <p className="font-editorial text-4xl font-semibold text-[#292329] mt-2">
                  {card.value}
                </p>
              </Link>
            ))}
          </div>

          <div className="rounded-3xl bg-white border border-[#A66B83]/15 p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#292329]">
              Recent Activity
            </h2>
            {recentActivity.articles.length === 0 && recentActivity.contacts.length === 0 ? (
              <p className="text-sm text-[#6B5E68]">
                No recent activity yet. Records will appear here once articles or contact
                messages are saved in MongoDB.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A66B83] mb-2">
                    Latest Articles
                  </p>
                  {recentActivity.articles.length === 0 ? (
                    <p className="text-xs text-[#6B5E68]">No articles yet.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {recentActivity.articles.map((a) => (
                        <li key={a.id} className="flex justify-between gap-2 border-b border-[#F8EDEF] pb-1.5">
                          <span className="font-medium text-[#292329] truncate">{a.title}</span>
                          <span className="text-[#6B5E68] capitalize shrink-0">{a.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A66B83] mb-2">
                    Latest Messages
                  </p>
                  {recentActivity.contacts.length === 0 ? (
                    <p className="text-xs text-[#6B5E68]">No messages yet.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {recentActivity.contacts.map((c) => (
                        <li key={c.id} className="flex justify-between gap-2 border-b border-[#F8EDEF] pb-1.5">
                          <span className="font-medium text-[#292329] truncate">
                            {c.name} — {c.subject || 'No subject'}
                          </span>
                          <span className="text-[#6B5E68] capitalize shrink-0">{c.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
