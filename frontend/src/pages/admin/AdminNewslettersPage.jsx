import { useCallback, useEffect, useState } from 'react';
import SEO from '../../components/SEO';
import NewsletterPanel from '../../components/admin/NewsletterPanel';
import { useAdminAuth } from '../../components/admin/ProtectedAdminRoute';
import {
  downloadSubscribersCsv,
  getNewsletterSubscribers,
  updateSubscriberStatusApi,
} from '../../services/api';

export default function AdminNewslettersPage() {
  const { admin } = useAdminAuth();
  const [subscribers, setSubscribers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getNewsletterSubscribers({
        q: query,
        status: statusFilter,
        page,
        limit: 12,
      });
      setSubscribers(res.subscribers || []);
      setTotalPages(res.pagination?.totalPages || 0);
    } catch (err) {
      setError(err.message || 'Unable to load newsletter subscribers.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, page]);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  return (
    <div className="space-y-4">
      <SEO title="Newsletter" />
      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800" role="alert">
          {error}
        </div>
      )}
      <NewsletterPanel
        subscribers={subscribers}
        loading={loading}
        query={query}
        onQueryChange={(val) => {
          setQuery(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onExportCsv={() => downloadSubscribersCsv().catch((e) => setError(e.message))}
        onUpdateStatus={async (id, status) => {
          setError('');
          try {
            await updateSubscriberStatusApi(id, status);
            await loadSubscribers();
          } catch (e) {
            setError(e.message);
          }
        }}
        canEditStatus={admin?.role === 'admin'}
      />
    </div>
  );
}
