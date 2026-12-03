import { SearchX } from 'lucide-react';

export function LoadingState({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-3xl bg-white border border-[#A66B83]/10 overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] bg-[#F8EDEF]" />
          <div className="p-6 space-y-3">
            <div className="h-3 w-28 rounded bg-[#F8EDEF]" />
            <div className="h-6 w-4/5 rounded bg-[#F8EDEF]" />
            <div className="h-4 w-full rounded bg-[#F8EDEF]" />
            <div className="h-4 w-2/3 rounded bg-[#F8EDEF]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title = 'No articles found',
  description = 'Try adjusting your search or browsing another category.',
  action,
}) {
  return (
    <div className="rounded-3xl bg-white border border-[#A66B83]/15 px-6 py-14 text-center max-w-lg mx-auto my-8">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8EDEF] text-[#A66B83] mb-4">
        <SearchX className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-editorial text-2xl font-semibold text-[#292329]">{title}</h3>
      <p className="mt-2 text-sm text-[#6B5E68]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
