import { useMemo, useState } from "react"
import type { ReactNode } from "react"
import {
  Card,
  Skeleton,
  EmptyState,
  ErrorState,
  SearchInput,
} from "@/components/ui"

export interface Column<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
  className?: string
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  loading: boolean
  error?: string | null
  onRetry?: () => void
  searchKeys?: (keyof T)[]
  pageSize?: number
  emptyMessage?: string
  title?: string
  subtitle?: string
  /** Header action, e.g. a "Tambah" button for create flows. */
  action?: ReactNode
  /** Per-row buttons, typically "Detail" and "Edit". */
  rowActions?: (row: T) => ReactNode
}

/**
 * Generic reusable table for read-only resource pages.
 * Owns search input, client-side pagination, loading skeleton,
 * error + retry, and empty state. Pages own only fetch + columns.
 */
export function DataTable<T extends object>({
  columns,
  rows,
  loading,
  error,
  onRetry,
  searchKeys,
  pageSize = 8,
  emptyMessage = "Belum ada data.",
  title,
  subtitle,
  action,
  rowActions,
}: DataTableProps<T>) {
  const [q, setQ] = useState("")
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const keys = searchKeys ?? (Object.keys(rows[0] ?? {}) as (keyof T)[])
    const ql = q.trim().toLowerCase()
    if (!ql) return rows
    return rows.filter((r) =>
      keys.some((k) =>
        String((r as Record<string, unknown>)[k as string])
          .toLowerCase()
          .includes(ql),
      ),
    )
  }, [rows, q, searchKeys])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const header =
    title || subtitle || action ? (
      <div className="px-4 py-3 border-b border-stone-200">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {title && (
              <h1 className="text-lg font-semibold text-stone-900">{title}</h1>
            )}
            {subtitle && (
              <p className="text-sm text-stone-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {action ? <div className="w-full shrink-0 sm:w-auto [&_button]:w-full sm:[&_button]:w-auto">{action}</div> : null}
        </div>
      </div>
    ) : null

  if (loading) {
    return (
      <Card>
        {header}
        <div className="space-y-3 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </Card>
    )
  }

  if (error && onRetry) {
    return (
      <Card>
        {header}
        <ErrorState
          title={title ?? "Gagal memuat data"}
          description={error}
          onRetry={onRetry}
        />
      </Card>
    )
  }

  if (!rows || rows.length === 0) {
    return (
      <Card>
        {header}
        <EmptyState
          title={title ?? "Tidak ada data"}
          description={emptyMessage}
        />
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      {header}
      <div className="flex-1 space-y-3 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            placeholder="Cari..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
        </div>
        {/* Mobile: stacked cards instead of a squeezed/horizontally-scrolling table */}
        {paged.length === 0 ? (
          <p className="rounded-xl border border-stone-200 bg-white px-4 py-6 text-center text-sm text-stone-400 md:hidden">
            Tidak ada hasil untuk pencarian ini.
          </p>
        ) : (
          <div className="grid gap-3 md:hidden">
            {paged.map((row, i) => (
              <div
                key={i}
                className="space-y-2 rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                {columns.map((c, ci) => (
                  <div
                    key={c.key}
                    className={`flex items-start justify-between gap-3 ${
                      ci === 0 ? "border-b border-stone-100 pb-2" : "text-sm"
                    }`}
                  >
                    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                      {c.header}
                    </span>
                    <span
                      className={`min-w-0 text-right break-words [&_*]:whitespace-normal ${
                        ci === 0 ? "font-semibold text-stone-900" : "text-stone-700"
                      }`}
                    >
                      {c.render
                        ? c.render(row)
                        : String((row as Record<string, unknown>)[c.key] ?? "—")}
                    </span>
                  </div>
                ))}
                {rowActions ? (
                  <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-3">
                    {rowActions(row)}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="bg-stone-50 text-center text-xs font-semibold text-stone-500 uppercase tracking-wide">
                {columns.map((c) => (
                  <th
                    key={c.key}
                    className={`px-4 py-3 font-medium whitespace-nowrap ${c.className ?? ""}`}
                  >
                    {c.header}
                  </th>
                ))}
                {rowActions ? (
                  <th className="px-4 py-3 font-medium">Aksi</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (rowActions ? 1 : 0)}
                    className="px-4 py-6 text-center text-sm text-stone-400"
                  >
                    Tidak ada hasil untuk pencarian ini.
                  </td>
                </tr>
              ) : paged.map((row, i) => (
                <tr key={i} className="hover:bg-stone-50/70 text-center">
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className="px-4 py-3 text-stone-600 whitespace-nowrap"
                    >
                      {c.render
                        ? c.render(row)
                        : String(
                            (row as Record<string, unknown>)[c.key] ?? "—",
                          )}
                    </td>
                  ))}
                  {rowActions ? (
                    <td className="px-4 py-3">
                      <div className="flex justify-center items-center gap-2 text-center">
                        {rowActions(row)}
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-4 py-3 text-xs text-stone-400">
          <span>
            Menampilkan {paged.length} dari {filtered.length} data
          </span>
          <span>
            Halaman {page} dari {totalPages}
          </span>
        </div>
      </div>
    </Card>
  )
}
