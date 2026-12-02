import React from 'react';
import { Loader2 } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  width?: string;
  align?: 'right' | 'center' | 'left';
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function Table<T extends { id?: string | number }>({
  columns,
  data,
  loading = false,
  emptyMessage = 'لا توجد بيانات متاحة حالياً',
  onRowClick,
  className = '',
}: TableProps<T>) {
  return (
    <div
      className={`w-full overflow-hidden rounded-panel bg-[var(--surface)] border border-[var(--line)] shadow-xs ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm" aria-busy={loading || undefined}>
          <thead className="bg-[var(--bg-alt)] border-b border-[var(--line)] text-xs text-[var(--ink-muted)] font-semibold uppercase tracking-wider">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  style={{ width: col.width }}
                  className={`py-3.5 px-6 ${
                    col.align === 'center'
                      ? 'text-center'
                      : col.align === 'left'
                        ? 'text-end'
                        : 'text-start'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-16 text-center text-[var(--ink-muted)]">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[var(--primary)]" />
                  <p className="text-xs">جاري تحميل البيانات...</p>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-16 text-center text-[var(--ink-muted)] text-sm"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, index) => {
                const rowKey = row.id ?? index;
                const handleRowKeyDown: React.KeyboardEventHandler<HTMLTableRowElement> = (
                  event,
                ) => {
                  if (!onRowClick) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onRowClick(row);
                  }
                };
                return (
                  <tr
                    key={rowKey}
                    onClick={() => onRowClick && onRowClick(row)}
                    onKeyDown={onRowClick ? handleRowKeyDown : undefined}
                    role={onRowClick ? 'button' : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    className={`h-14 transition-colors ${
                      onRowClick
                        ? 'hover:bg-[var(--bg-alt)]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset'
                        : 'hover:bg-[var(--bg-alt)]/30'
                    }`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`py-3.5 px-6 text-[var(--ink)] ${
                          col.align === 'center'
                            ? 'text-center'
                            : col.align === 'left'
                              ? 'text-end'
                              : 'text-start'
                        }`}
                      >
                        {col.render
                          ? col.render(row)
                          : ((row as Record<string, unknown>)[col.key] as React.ReactNode)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;
