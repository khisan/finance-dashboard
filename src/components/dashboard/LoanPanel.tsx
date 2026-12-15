import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { formatRupiah, type DashboardLoan } from "@/lib/dashboard"
import { adminUpdateLoanStatus } from "@/services/loanService"

export function LoanPanel({
  loan,
  onNotice,
  onActionDone,
  onDisburse,
}: {
  loan: DashboardLoan
  onNotice?: (msg: string) => void
  onActionDone?: () => void
  onDisburse?: (loan: DashboardLoan) => void
}) {
  const { user } = useAuth()
  // Dashboard actions:
  // - Approve/Reject: admin & finance (langsung ubah status loan).
  // - Disburse/Settle: admin, finance, staff (operasional).
  // - Staff/user tidak dapat approve/reject.
  const canDecide = user?.role === "superadmin" || user?.role === "admin" || user?.role === "finance"
  const canProcess = user?.role === "superadmin" || user?.role === "admin" || user?.role === "staff" || user?.role === "finance"
  const [busy, setBusy] = useState<string | null>(null)

  const canSettle = loan.status === "ACTIVE" || loan.status === "DISBURSED"

  const runStatus = async (
    action: "approve" | "reject",
    status: "APPROVED" | "REJECTED",
    successMsg: string,
  ) => {
    if (!loan.backendId) {
      onNotice?.("Data demo tidak bisa diproses. Gunakan menu Pinjaman untuk data real.")
      return
    }
    setBusy(action)
    try {
      await adminUpdateLoanStatus(loan.backendId, status)
      onNotice?.(successMsg)
      onActionDone?.()
    } catch (e) {
      onNotice?.(e instanceof Error ? e.message : "Gagal mengubah status pinjaman.")
    } finally {
      setBusy(null)
    }
  }

  const handleApprove = () =>
    runStatus("approve", "APPROVED", `Pinjaman ${loan.id} berhasil di-approve.`)
  const handleReject = () =>
    runStatus("reject", "REJECTED", `Pinjaman ${loan.id} berhasil di-reject.`)
  const handleSettle = async () => {
    if (!loan.backendId) {
      onNotice?.("Data demo tidak bisa diproses. Gunakan menu Pinjaman untuk data real.")
      return
    }
    setBusy("settle")
    try {
      // superadmin/admin/finance can settle directly; staff uses proposal flow
      if (user?.role === "superadmin" || user?.role === "admin" || user?.role === "finance") {
        await adminUpdateLoanStatus(loan.backendId, "PAID")
        onNotice?.(`Pinjaman ${loan.id} berhasil ditandai lunas.`)
      } else {
        const { settleLoan } = await import("@/services/loanService")
        const res = await settleLoan(loan.backendId)
        onNotice?.(`Proposal pelunasan ${res.businessNumber ?? res.id} dikirim. Status berubah setelah disetujui finance/admin.`)
      }
      onActionDone?.()
    } catch (e) {
      onNotice?.(e instanceof Error ? e.message : "Gagal memproses pelunasan.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h3 className="border-b border-slate-100 pb-3 text-base font-bold break-words text-slate-900 sm:text-lg">
        No. Pinjaman: <span className="text-blue-600">{loan.id}</span>
      </h3>

      <div className="mt-4 space-y-3 text-sm">
        <div className="flex items-start justify-between gap-3">
          <span className="text-slate-500">Borrower:</span>
          <span className="min-w-0 text-right font-semibold break-words text-slate-900">
            {loan.borrowerName}
          </span>
        </div>
        <div className="flex items-start justify-between gap-3">
          <span className="text-slate-500">Loan Amount:</span>
          <span className="min-w-0 text-right font-semibold break-words text-slate-900">
            {formatRupiah(loan.loanAmount)}
          </span>
        </div>
        <div className="flex items-start justify-between gap-3">
          <span className="text-slate-500">Tenor & Rate:</span>
          <span className="min-w-0 text-right font-medium break-words text-slate-900">
            {loan.tenorMonths} Bulan ({loan.interestRate}%)
          </span>
        </div>
      </div>

      {/* Collateral Section */}
      <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-100">
        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          Collateral Info
        </p>
        <p className="mt-2 font-semibold text-slate-900">
          {loan.collateral.type}
        </p>
        <p className="text-xs text-slate-500">
          Doc No: {loan.collateral.documentNo}
        </p>
        <div className="mt-2 flex justify-between text-sm border-t border-slate-200 pt-2">
          <span className="text-slate-500">Est. Value:</span>
          <span className="font-bold text-emerald-600">
            {formatRupiah(loan.collateral.estimatedValue)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 space-y-2">
        {canDecide && loan.status === "PENDING" ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleApprove}
              className="cursor-pointer rounded-xl bg-blue-600 min-h-11 py-3 text-sm font-bold sm:text-xs text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {busy === "approve" ? "Mengajukan..." : "Approve"}
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleReject}
              className="cursor-pointer rounded-xl border border-red-200 bg-red-50 min-h-11 py-3 text-sm font-bold sm:text-xs text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50"
            >
              {busy === "reject" ? "Mengajukan..." : "Reject"}
            </button>
          </div>
        ) : null}

        {canProcess && loan.status === "APPROVED" ? (
          <button
            type="button"
            disabled={busy !== null || !loan.backendId}
            onClick={() => onDisburse?.(loan)}
            className="cursor-pointer w-full rounded-xl bg-blue-600 min-h-11 py-3 text-sm font-bold sm:text-xs text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            Process Disbursement
          </button>
        ) : null}

        {canProcess && canSettle ? (
          <button
            type="button"
            disabled={busy !== null}
            onClick={handleSettle}
            className="cursor-pointer w-full rounded-xl bg-purple-600 min-h-11 py-3 text-sm font-bold sm:text-xs text-white hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            {busy === "settle" ? "Mengajukan..." : "Process Settlement (Pelunasan)"}
          </button>
        ) : null}

        {(loan.status === "SETTLED" || loan.status === "PAID") && (
          <div className="rounded-xl bg-purple-50 p-3 text-center text-xs font-medium text-purple-700 border border-purple-100">
            Loan ini telah LUNAS{loan.settlementDate ? ` pada ${loan.settlementDate}` : ""}
          </div>
        )}
      </div>
    </div>
  )
}
