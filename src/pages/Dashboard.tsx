import { useCallback, useEffect, useMemo, useState } from "react"
import { LoanDetailModal } from "@/components/dashboard/LoanDetailModal"
import { LoanList } from "@/components/dashboard/LoanList"
import { LoanPanel } from "@/components/dashboard/LoanPanel"
import { MetricCards } from "@/components/dashboard/MetricCards"
import { CreateModal } from "@/components/CreateModal"
import { disbursementCreateFields, loanCreateFields } from "@/forms/createFields"
import { useAsync } from "@/hooks/useApi"
import { useAuth, useCanCrudCreditFinance } from "@/hooks/useAuth"
import { toDashboardLoan, type DashboardLoan } from "@/lib/dashboard"
import { getCollaterals } from "@/services/collateralService"
import { createDisbursement } from "@/services/disbursementService"
import { createLoan, getLoans } from "@/services/loanService"
import type { CollateralListItem } from "@/types/collateral"
import type { LoanListItem } from "@/types/loan"
import type { ApprovalRequest } from "@/types/approval"

/** Operation overview: real loan data from API. */
export const Dashboard = () => {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin" || user?.role === "superadmin"
  const canWrite = useCanCrudCreditFinance()
  const [open, setOpen] = useState(false)
  const [detailLoan, setDetailLoan] = useState<DashboardLoan | null>(null)
  const [disburseLoanTarget, setDisburseLoanTarget] = useState<DashboardLoan | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const { data, loading, error, refetch } = useAsync<LoanListItem[]>(
    "dashboard-loans",
    getLoans,
  )
  const fetchCollaterals = useCallback(() => getCollaterals(), [])
  const { data: collateralData, refetch: refetchCollaterals } =
    useAsync<CollateralListItem[]>("dashboard-collaterals", fetchCollaterals)

  const collateralsByLoanId = useMemo(() => {
    const map = new Map<string, CollateralListItem[]>()
    for (const c of collateralData ?? []) {
      const list = map.get(c.loanId) ?? []
      list.push(c)
      map.set(c.loanId, list)
    }
    return map
  }, [collateralData])

  const loans = useMemo(
    () => (data ?? []).map((loan) => toDashboardLoan(loan, collateralsByLoanId.get(loan.id) ?? [])),
    [data, collateralsByLoanId],
  )

  useEffect(() => {
    if (loans.length === 0) {
      setSelectedId(null)
      return
    }
    if (!selectedId || !loans.some((l) => l.id === selectedId)) {
      setSelectedId(loans[0].id)
    }
  }, [loans, selectedId])

  const selectedLoan =
    loans.find((l) => l.id === selectedId) ?? loans[0] ?? null

  const handleCreated = (proposal: ApprovalRequest) => {
    // Data is only written after approval, so don't add it to the local list yet.
    setNotice(
      `Proposal ${proposal.businessNumber ?? proposal.id} dikirim. Pinjaman akan muncul setelah disetujui finance/admin.`,
    )
    refetch()
    refetchCollaterals()
  }

  return (
    <div className="rounded-2xl bg-slate-50 p-4 font-sans text-slate-800 sm:p-6">
      <header className="mb-5 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Loan Operation & Management
          </h1>
          <p className="text-sm text-slate-500">
            Kelola pinjaman, jaminan (collateral), pencairan, dan pelunasan
          </p>
        </div>
        {canWrite ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="cursor-pointer flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition-colors sm:w-auto"
          >
            + Create New Loan
          </button>
        ) : null}
      </header>

      {notice ? (
        <div
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="cursor-pointer font-semibold hover:underline"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>Gagal memuat data: {error}</span>
          <button
            type="button"
            onClick={refetch}
            className="cursor-pointer font-semibold hover:underline"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      <MetricCards loans={loans} />

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 lg:gap-8">
        <LoanList
          loans={loans}
          selectedId={selectedLoan?.id ?? ""}
          loading={loading}
          onSelect={(loan) => setSelectedId(loan.id)}
          onViewDetail={setDetailLoan}
        />
        <div className="space-y-6">
          {selectedLoan ? (
            <LoanPanel
              loan={selectedLoan}
              onNotice={setNotice}
              onActionDone={() => { refetch(); refetchCollaterals(); }}
              onDisburse={(loan) => setDisburseLoanTarget(loan)}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
              {loading ? "Memuat pinjaman..." : "Belum ada data pinjaman."}
            </div>
          )}
        </div>
      </div>

      {canWrite && open ? (
        <CreateModal
          title="Buat Pinjaman Baru"
          subtitle="Proposal menunggu persetujuan finance/admin; status awal PENDING setelah disetujui."
          fields={loanCreateFields}
          onSubmit={createLoan}
          onSuccess={handleCreated}
          onClose={() => setOpen(false)}
        />
      ) : null}

      {canWrite && disburseLoanTarget?.backendId ? (
        <CreateModal
          title="Proses Pencairan"
          subtitle={`Buat proposal pencairan untuk ${disburseLoanTarget.id}. Setelah disetujui finance/admin, data masuk ke tabel Pencairan dan status pinjaman menjadi DISBURSED.`}
          fields={disbursementCreateFields.map((f) =>
            f.name === "loanId"
              ? {
                  ...f,
                  type: "select" as const,
                  options: [
                    {
                      value: disburseLoanTarget.backendId!,
                      label: `${disburseLoanTarget.id} — ${disburseLoanTarget.borrowerName}`,
                    },
                  ],
                  defaultValue: disburseLoanTarget.backendId!,
                }
              : f.name === "amount"
                ? { ...f, defaultValue: disburseLoanTarget.loanAmount }
                : f,
          )}
          initialValues={{
            loanId: disburseLoanTarget.backendId,
            amount: disburseLoanTarget.loanAmount,
          }}
          onSubmit={createDisbursement}
          onSuccess={(result: any) => {
            const isProposal = !!result?.status && !!result?.operation
            const msg = isProposal
              ? `Proposal pencairan ${result?.businessNumber ?? result?.id ?? ""} dikirim. Setelah disetujui, data masuk tabel Pencairan dan loan menjadi DISBURSED.`
              : `Pencairan ${result?.disbursementNumber ?? result?.businessNumber ?? ""} berhasil dibuat. Loan menjadi DISBURSED.`
            setNotice(msg)
            setDisburseLoanTarget(null)
            refetch()
            refetchCollaterals()
          }}
          onClose={() => setDisburseLoanTarget(null)}
        />
      ) : null}

      {detailLoan ? (
        <LoanDetailModal
          loan={detailLoan}
          onClose={() => setDetailLoan(null)}
        />
      ) : null}
    </div>
  )
}
