import { useCallback, useEffect, useState } from 'react';
import SEO from '../../components/SEO';
import ContactInboxPanel from '../../components/admin/ContactInboxPanel';
import { useAdminAuth } from '../../components/admin/ProtectedAdminRoute';
import {
  deleteContactMessageApi,
  getContactMessages,
  updateContactStatus,
} from '../../services/api';

export default function AdminMessagesPage() {
  const { admin } = useAdminAuth();
  const [contacts, setContacts] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getContactMessages({
        q: query,
        status: statusFilter,
        page,
        limit: pageSize,
      });
      setContacts(res.messages || []);
      setTotalPages(res.pagination?.totalPages || 0);
    } catch (err) {
      setError(err.message || 'Unable to load contact messages.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, page, pageSize]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  async function handleUpdateStatus(id, status) {
    setError('');
    try {
      const res = await updateContactStatus(id, status);
      if (selectedContact?.id === id) {
        setSelectedContact(res.message);
      }
      await loadContacts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this contact message permanently?')) return;
    setError('');
    try {
      await deleteContactMessageApi(id);
      if (selectedContact?.id === id) setSelectedContact(null);
      await loadContacts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <SEO title="Messages" />
      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800" role="alert">
          {error}
        </div>
      )}
      <ContactInboxPanel
        contacts={contacts}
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
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        selectedContact={selectedContact}
        onSelectContact={setSelectedContact}
        onUpdateStatus={handleUpdateStatus}
        onDelete={handleDelete}
        canDelete={admin?.role === 'admin'}
      />
    </div>
  );
}
