import { Search, ChevronLeft, ChevronRight, Loader2, Trash2 } from 'lucide-react';

export default function DataTable({
  columns,
  rows,
  loading,
  page,
  pages,
  total,
  onPageChange,
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  filterSlot,
  selectable,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onBulkDelete,
  actions,
  emptyLabel = 'No records found',
}) {
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.includes(r._id));

  return (
    <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 border-b border-forest-700/10 dark:border-gold-300/10">
        {onSearchChange && (
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-900/35 dark:text-cream-100/35" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[13px] outline-none focus:ring-1 focus:ring-forest-700/30 dark:focus:ring-leaf-400/40"
            />
          </div>
        )}
        {filterSlot}

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 sm:ml-auto text-[12.5px]">
            <span className="text-ink-900/50 dark:text-cream-100/50">{selectedIds.length} selected</span>
            {onBulkDelete && (
              <button
                onClick={onBulkDelete}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700"
              >
                <Trash2 size={13} /> Delete
              </button>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-forest-700/10 dark:border-gold-300/10 text-left">
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" checked={allSelected} onChange={(e) => onToggleSelectAll(e.target.checked)} />
                </th>
              )}
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3 font-semibold text-ink-900/50 dark:text-cream-100/50 text-[11.5px] uppercase tracking-wide whitespace-nowrap">
                  {c.header}
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-right font-semibold text-ink-900/50 dark:text-cream-100/50 text-[11.5px] uppercase tracking-wide">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0) + (actions ? 1 : 0)} className="py-16 text-center">
                  <Loader2 className="animate-spin mx-auto text-forest-700 dark:text-leaf-400" size={22} />
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0) + (actions ? 1 : 0)} className="py-16 text-center text-ink-900/40 dark:text-cream-100/40">
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row._id} className="border-b border-forest-700/5 dark:border-gold-300/5 hover:bg-forest-900/[0.02] dark:hover:bg-cream-100/[0.03]">
                  {selectable && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row._id)}
                        onChange={() => onToggleSelect(row._id)}
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3 whitespace-nowrap">
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                  {actions && <td className="px-4 py-3 text-right whitespace-nowrap">{actions(row)}</td>}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {onPageChange && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-forest-700/10 dark:border-gold-300/10 text-[12.5px] text-ink-900/50 dark:text-cream-100/50">
          <span>{total} total</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange(Math.max(page - 1, 1))}
              disabled={page <= 1}
              className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-30 hover:bg-forest-900/5 dark:hover:bg-cream-100/10"
            >
              <ChevronLeft size={15} />
            </button>
            <span>Page {page} of {pages || 1}</span>
            <button
              onClick={() => onPageChange(Math.min(page + 1, pages || 1))}
              disabled={page >= (pages || 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-30 hover:bg-forest-900/5 dark:hover:bg-cream-100/10"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
