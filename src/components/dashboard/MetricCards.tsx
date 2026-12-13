import { formatRupiah, type DashboardLoan } from "@/lib/dashboard"

function sum(loans: DashboardLoan[], predicate: (l: DashboardLoan) => boolean) {
  return loans.filter(predicate).reduce((acc, l) => acc + (Number(l.loanAmount) || 0), 0)
}

export function MetricCards({ loans }: { loans: DashboardLoan[] }) {
  const metrics = [
    {
      label: "Total Active Exposure",
      value: sum(loans, (l) => l.status === "DISBURSED" || l.status === "ACTIVE"),
      accent: "text-slate-900",
    },
    {
      label: "Ready for Disbursement",
      value: sum(loans, (l) => l.status === "APPROVED"),
      accent: "text-blue-600",
    },
    {
      label: "Pending Proposals / New",
      value: sum(loans, (l) => l.status === "PENDING"),
      accent: "text-amber-600",
    },
    {
      label: "Settled (PAID)",
      value: sum(loans, (l) => l.status === "PAID" || l.status === "SETTLED"),
      accent: "text-purple-600",
    },
  ]

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4 lg:mb-8">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <p className="text-xs font-medium text-slate-500 uppercase">
            {metric.label}
          </p>
          <p className={`mt-2 text-base leading-snug font-bold break-words sm:text-2xl ${metric.accent}`}>
            {formatRupiah(metric.value)}
          </p>
        </div>
      ))}
    </div>
  )
}
