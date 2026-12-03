import { Download, Eye, Search, Users, X } from 'lucide-react';
import { useState } from 'react';
import Pagination from '../Pagination';

export default function NewsletterPanel({
  subscribers,
  loading,
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  page,
  totalPages,
  onPageChange,
  onExportCsv,
  onUpdateStatus,
  canEditStatus,
}) {
  const [selectedSub, setSelectedSub] = useState(null);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329]">
            Newsletter
          </h1>
          <p className="text-xs text-[#6B5E68] mt-1">
            Verified subscriber records with explicit consent tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-[#A66B83]/25 bg-white px-5 py-2.5 text-xs font-semibold text-[#292329] hover:bg-[#F8EDEF] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#A66B83]" />
          Export CSV
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#6B5E68] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search by email..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="w-full rounded-full bg-white border border-[#A66B83]/20 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#A66B83]/30"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          aria-label="Filter subscribers by status"
          className="rounded-full bg-white border border-[#A66B83]/20 px-4 py-2 text-xs font-semibold text-[#292329]"
        >
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
      </div>

      {/* Subscribers Table */}
      <div className="rounded-3xl bg-white border border-[#A66B83]/15 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#6B5E68]">Loading subscribers...</div>
        ) : subscribers.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Users className="w-8 h-8 text-[#A66B83]/60 mx-auto" />
            <p className="font-editorial text-2xl font-semibold text-[#292329]">
              No newsletter subscribers yet
            </p>
            <p className="text-xs text-[#6B5E68]">
              Subscribers who opt in with explicit consent will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F8EDEF] bg-[#FFF9F5]/70 text-[11px] font-semibold uppercase tracking-wider text-[#6B5E68]">
                  <th className="py-3.5 px-5">Email</th>
                  <th className="py-3.5 px-4">Subscription Date</th>
                  <th className="py-3.5 px-4">Consent</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8EDEF] text-sm">
                {subscribers.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedSub(s)}
                    className="hover:bg-[#FFF9F5] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-medium text-[#292329] whitespace-nowrap">
                      {s.email}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B5E68] whitespace-nowrap">
                      {new Date(s.subscribedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#292329] whitespace-nowrap">
                      {s.consent ? 'Confirmed' : 'Not Confirmed'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          s.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-stone-100 text-stone-600 border-stone-200'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td
                      className="py-3.5 px-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSub(s)}
                          aria-label={`View subscriber ${s.email}`}
                          className="p-1.5 rounded-full text-[#292329] hover:bg-[#F8EDEF] hover:text-[#A66B83] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canEditStatus && (
                          <select
                            value={s.status}
                            onChange={(e) => onUpdateStatus(s.id, e.target.value)}
                            aria-label={`Change status for ${s.email}`}
                            className="rounded-full border border-[#A66B83]/20 px-3 py-1 text-xs"
                          >
                            <option value="active">Active</option>
                            <option value="unsubscribed">Unsubscribed</option>
                          </select>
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

      {/* Subscriber Detail Modal */}
      {selectedSub && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292329]/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Subscriber details"
          onClick={() => setSelectedSub(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#A66B83]">
                  Subscriber Record
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#292329] mt-0.5 break-all">
                  {selectedSub.email}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                aria-label="Close subscriber modal"
                className="p-2 rounded-full hover:bg-[#F8EDEF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF9F5] border border-[#A66B83]/15 p-4 space-y-2 text-xs">
              <p>
                <span className="font-semibold text-[#6B5E68]">Status:</span>{' '}
                <span className="capitalize font-medium text-[#292329]">{selectedSub.status}</span>
              </p>
              <p>
                <span className="font-semibold text-[#6B5E68]">Explicit Consent:</span>{' '}
                <span className="text-[#292329]">{selectedSub.consent ? 'Yes' : 'No'}</span>
              </p>
              <p>
                <span className="font-semibold text-[#6B5E68]">Subscribed At:</span>{' '}
                <span className="text-[#292329]">
                  {new Date(selectedSub.subscribedAt).toLocaleString()}
                </span>
              </p>
            </div>

            {canEditStatus && (
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const next = selectedSub.status === 'active' ? 'unsubscribed' : 'active';
                    await onUpdateStatus(selectedSub.id, next);
                    setSelectedSub((prev) => (prev ? { ...prev, status: next } : null));
                  }}
                  className="rounded-full bg-[#A66B83] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8C556B] cursor-pointer"
                >
                  {selectedSub.status === 'active' ? 'Mark Unsubscribed' : 'Reactivate'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
