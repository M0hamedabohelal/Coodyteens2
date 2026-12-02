import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Button } from '@/shared/ui/forms/Button';
import { EmptyState } from '@/shared/ui/feedback/EmptyState';

export interface Column<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

export interface AdminTableProps<T> {
  title: string;
  subtitle?: string;
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  searchPlaceholder?: string;
  searchFilter?: (item: T, query: string) => boolean;
  onAdd?: () => void;
  addLabel?: string;
  filterOptions?: { label: string; value: string }[];
  onFilterChange?: (value: string) => void;
  activeFilter?: string;
  actionsRender?: (item: T) => React.ReactNode;
}

export function AdminTable<T>({
  title,
  subtitle,
  data,
  columns,
  keyExtractor,
  searchPlaceholder = 'بحث...',
  searchFilter,
  onAdd,
  addLabel = 'إضافة جديد',
  filterOptions,
  onFilterChange,
  activeFilter,
  actionsRender,
}: AdminTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter((item) => {
    if (!searchQuery.trim() || !searchFilter) return true;
    return searchFilter(item, searchQuery.trim());
  });

  return (
    <div className="bg-[var(--surface)] rounded-2xl border border-[var(--line)] shadow-soft overflow-hidden">
      {/* Table Header Bar */}
      <div className="p-5 sm:p-6 border-b border-[var(--line)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-ink dark:text-white">{title}</h3>
          {subtitle && (
            <p className="text-xs text-ink-muted dark:text-[var(--ink-muted)] mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          {searchFilter && (
            <div className="relative min-w-[220px]">
              <Search
                className="w-4 h-4 text-[var(--ink-muted)] absolute start-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full ps-10 pe-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg-alt)] text-xs focus:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-[var(--primary)] text-ink dark:text-white"
              />
            </div>
          )}

          {/* Filters */}
          {filterOptions && onFilterChange && (
            <div className="flex items-center gap-1 bg-[var(--bg-alt)] p-1 rounded-xl text-xs font-semibold">
              {filterOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onFilterChange(opt.value)}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    activeFilter === opt.value
                      ? 'bg-[var(--surface)] text-primary dark:text-primary shadow-sm'
                      : 'text-ink-muted dark:text-[var(--ink-muted)] hover:text-ink dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Add Button */}
          {onAdd && (
            <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={onAdd}>
              {addLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Table Content */}
      {filteredData.length === 0 ? (
        <EmptyState
          title="لا توجد بيانات مطابقة"
          description={
            searchQuery
              ? 'لم يتم العثور على نتائج تطابق معايير البحث الحالية.'
              : 'لا توجد سجلات مضافة حتى الآن.'
          }
          actionLabel={onAdd ? addLabel : undefined}
          onAction={onAdd}
          className="border-none m-6"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[var(--bg-alt)]/50 text-ink-muted dark:text-[var(--ink-muted)] font-bold border-b border-[var(--line)]">
                {columns.map((col, idx) => (
                  <th key={idx} className={`p-4 ${col.className || ''}`}>
                    {col.header}
                  </th>
                ))}
                {actionsRender && <th className="p-4 text-end">إجراءات</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 dark:divide-[var(--line)]">
              {filteredData.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  className="hover:bg-bg-alt/30 dark:hover:bg-[var(--bg-alt)]/50 transition-colors"
                >
                  {columns.map((col, idx) => (
                    <td key={idx} className={`p-4 ${col.className || ''}`}>
                      {col.render
                        ? col.render(item)
                        : col.accessor
                          ? String(item[col.accessor] ?? '')
                          : null}
                    </td>
                  ))}
                  {actionsRender && (
                    <td className="p-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        {actionsRender(item)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Table Footer Count */}
      <div className="p-4 bg-[var(--bg)]/60 border-t border-[var(--line)] flex items-center justify-between text-xs text-ink-muted dark:text-[var(--ink-muted)]">
        <span>إجمالي السجلات: {filteredData.length}</span>
        <span>مزامنة فورية مع الذاكرة المحلية (localStorage)</span>
      </div>
    </div>
  );
}
