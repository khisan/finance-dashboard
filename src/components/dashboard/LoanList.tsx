import {
  formatRupiah,
  getStatusBadge,
  type DashboardLoan,
} from "@/lib/dashboard"

interface LoanListProps {
  loans: DashboardLoan[]
  selectedId: string
  loading?: boolean
  onSelect: (loan: DashboardLoan) => void
  onViewDetail: (loan: DashboardLoan) => void
}

export function LoanList({
  loans,
  selectedId,
  loading,
  onSelect,
  onViewDetail,
}: LoanListProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-2">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Loan List</h2>
        <span className="text-xs font-medium text-slate-400">
          Total: {loans.length} Loans
        </span>
      </div>

      {/* Mobile: stacked loan cards (table below is for md screens up) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
            Memuat data pinjaman...
          </p>
        ) : loans.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
            Belum ada data pinjaman.
          </p>
        ) : (
          loans.map((loan) => (
            <div
              key={loan.id}
              onClick={() => onSelect(loan)}
              className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                selectedId === loan.id
                  ? "border-blue-300 bg-blue-50/70"
                  : "border-slate-200 bg-slate-50/60"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold break-all text-slate-900">{loan.id}</p>
                  <p className="text-xs break-words text-slate-500">{loan.borrowerName}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(loan.status)}`}
                >
                  {loan.status}
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{formatRupiah(loan.loanAmount)}</p>
                  <p className="text-xs text-slate-500">
                    {loan.tenorMonths} bulan · Bunga {loan.interestRate}%
                  </p>
                </div>
                <button
                  type="button"
                  data-action="view-detail"
                  onClick={(e) => {
                    e.stopPropagation()
                    onViewDetail(loan)
                  }}
                  className="min-h-11 shrink-0 cursor-pointer rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  Detail →
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[560px] text-center text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase">
              <th className="pb-3 font-semibold">No. Pinjaman & Nasabah</th>
              <th className="pb-3 font-semibold">Amount & Tenor</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="py-8 text-sm text-slate-400">Memuat data pinjaman...</td>
              </tr>
            ) : loans.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-sm text-slate-400">Belum ada data pinjaman.</td>
              </tr>
            ) : (
              loans.map((loan) => (
                <tr
                  key={loan.id}
                  onClick={() => onSelect(loan)}
                  className={`cursor-pointer transition-colors ${selectedId === loan.id ? "bg-blue-50/80" : "hover:bg-slate-50"}`}
                >
                  <td className="py-4">
                    <p className="font-semibold text-slate-900">{loan.id}</p>
                    <p className="text-xs text-slate-500">{loan.borrowerName}</p>
                  </td>
                  <td className="py-4">
                    <p className="font-medium text-slate-900">
                      {formatRupiah(loan.loanAmount)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {loan.tenorMonths} Bunga: {loan.interestRate}%
                    </p>
                  </td>
                  <td className="py-4">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(loan.status)}`}
                    >
                      {loan.status}
                    </span>
                  </td>
                  <td className="py-4">
                    <button
                      type="button"
                      data-action="view-detail"
                      onClick={(e) => {
                        e.stopPropagation()
                        onViewDetail(loan)
                      }}
                      className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View Detail →
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
