import { Archive, CheckCircle2, Eye, Mail, Search, Trash2, X } from 'lucide-react';
import Pagination from '../Pagination';

const STATUS_BADGE = {
  new: 'bg-[#F8EDEF] text-[#A66B83] border-[#A66B83]/25',
  read: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  archived: 'bg-stone-100 text-stone-600 border-stone-200',
};

const STATUS_LABEL = {
  new: 'New',
  read: 'Read',
  archived: 'Archived',
};

export default function ContactInboxPanel({
  contacts,
  loading,
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  pageSize,
  onPageSizeChange,
  page,
  totalPages,
  onPageChange,
  selectedContact,
  onSelectContact,
  onUpdateStatus,
  onDelete,
  canDelete,
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329]">
            Messages
          </h1>
          <p className="text-xs text-[#6B5E68] mt-1">
            Inbox of messages submitted through the public contact form.
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#6B5E68] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search by sender, email, or subject..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="w-full rounded-full bg-white border border-[#A66B83]/20 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A66B83]/30"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          aria-label="Filter contact messages by status"
          className="rounded-full bg-white border border-[#A66B83]/20 px-4 py-2 text-xs font-semibold text-[#292329]"
        >
          <option value="">All</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>

        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Messages per page"
          className="rounded-full bg-white border border-[#A66B83]/20 px-4 py-2 text-xs font-semibold text-[#292329]"
        >
          <option value={10}>10 / page</option>
          <option value={20}>20 / page</option>
          <option value={50}>50 / page</option>
        </select>
      </div>

      {/* Inbox Table */}
      <div className="rounded-3xl bg-white border border-[#A66B83]/15 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#6B5E68]">Loading messages...</div>
        ) : contacts.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Mail className="w-8 h-8 text-[#A66B83]/60 mx-auto" />
            <p className="font-editorial text-2xl font-semibold text-[#292329]">
              No contact messages
            </p>
            <p className="text-xs text-[#6B5E68]">
              Messages submitted by visitors will appear in this inbox.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F8EDEF] bg-[#FFF9F5]/70 text-[11px] font-semibold uppercase tracking-wider text-[#6B5E68]">
                  <th className="py-3.5 px-5">Sender Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Subject</th>
                  <th className="py-3.5 px-4">Received Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8EDEF] text-sm">
                {contacts.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => onSelectContact(m)}
                    className="hover:bg-[#FFF9F5] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-medium text-[#292329] whitespace-nowrap">
                      {m.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B5E68] whitespace-nowrap">
                      {m.email}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#292329] max-w-[220px] truncate">
                      {m.subject || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B5E68] whitespace-nowrap">
                      {new Date(m.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[m.status] || STATUS_BADGE.new
                        }`}
                      >
                        {STATUS_LABEL[m.status] || m.status}
                      </span>
                    </td>
                    <td
                      className="py-3.5 px-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectContact(m)}
                          title="View message"
                          aria-label={`View message from ${m.name}`}
                          className="p-1.5 rounded-full text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(m.id)}
                            title="Delete message"
                            aria-label={`Delete message from ${m.name}`}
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

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />

      {/* Slide-Over Detail Drawer */}
      {selectedContact && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#292329]/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Contact message details"
          onClick={() => onSelectContact(null)}
        >
          <div
            className="w-full max-w-lg bg-white h-full shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F8EDEF]">
                <div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold mb-2 ${
                      STATUS_BADGE[selectedContact.status] || STATUS_BADGE.new
                    }`}
                  >
                    {STATUS_LABEL[selectedContact.status] || selectedContact.status}
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#292329]">
                    {selectedContact.subject || 'No Subject'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectContact(null)}
                  aria-label="Close message drawer"
                  className="p-2 rounded-full hover:bg-[#F8EDEF] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#FFF9F5] border border-[#A66B83]/15 p-4 space-y-1.5 text-xs">
                <p>
                  <span className="font-semibold text-[#6B5E68]">Sender:</span>{' '}
                  <span className="text-[#292329] font-medium">{selectedContact.name}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#6B5E68]">Email:</span>{' '}
                  <span className="text-[#292329]">{selectedContact.email}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#6B5E68]">Received:</span>{' '}
                  <span className="text-[#292329]">
                    {new Date(selectedContact.createdAt).toLocaleString()}
                  </span>
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5E68] mb-2">
                  Message Content
                </p>
                <div className="rounded-2xl border border-[#F8EDEF] bg-white p-5 text-sm text-[#292329] leading-relaxed whitespace-pre-wrap">
                  {selectedContact.message}
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#F8EDEF] flex flex-wrap items-center gap-2.5">
              {selectedContact.status !== 'read' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(selectedContact.id, 'read')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#A66B83] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8C556B] cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark as Read
                </button>
              )}
              {selectedContact.status !== 'new' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(selectedContact.id, 'new')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A66B83]/25 px-4 py-2 text-xs font-semibold text-[#292329] hover:bg-[#F8EDEF] cursor-pointer"
                >
                  Mark as Unread
                </button>
              )}
              {selectedContact.status !== 'archived' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(selectedContact.id, 'archived')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A66B83]/25 px-4 py-2 text-xs font-semibold text-[#292329] hover:bg-[#F8EDEF] cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  Archive
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(selectedContact.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 ml-auto cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
