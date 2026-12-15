import { useState } from "react"
import { Outlet, useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { isDemoAccountEmail } from "@/lib/demoAccounts"
import { clearAuthStorage } from "@/lib/authStorage"
import Sidebar from "./Sidebar"
import {
  MenuIcon,
  SearchIcon,
  RefreshIcon,
  LogoutIcon,
  PersonIcon,
  ChevronRightIcon,
} from "./icons"

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/loans": "Pinjaman",
  "/customers": "Nasabah",
  "/collaterals": "Agunan",
  "/guarantors": "Penjamin",
  "/invoices": "Faktur",
  "/disbursements": "Pencairan",
  "/users": "Pengguna",
  "/approvals": "Persetujuan",
  "/audit-trail": "Audit Trail",
  "/settings": "Pengaturan",
}

const pageSubtitles: Record<string, string> = {
  "/dashboard": "Ringkasan aktivitas kredit & keuangan",
  "/loans": "Data peminjaman nasabah",
  "/customers": "Data nasabah / borrower",
  "/collaterals": "Data agunan (collateral)",
  "/guarantors": "Data penjamin (guarantor)",
  "/invoices": "Data faktur tagihan",
  "/disbursements": "Data pencairan pinjaman",
  "/users": "Data pengguna aplikasi",
  "/approvals": "Proposal perubahan yang menunggu keputusan",
  "/audit-trail": "Riwayat pembuat, pengubah, dan penyetuju data",
  "/settings": "Pengaturan aplikasi",
}

export default function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-stone-100">
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`top-0 flex-col border-r border-stone-200 bg-white ${
          mobileOpen
            ? "fixed inset-y-0 left-0 z-50 flex h-full w-72 max-w-[85vw] shadow-2xl"
            : "hidden md:sticky md:flex md:h-dvh md:w-60"
        }`}
      >
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-stone-200 bg-white/80 px-4 sm:px-6 backdrop-blur-md">
          <button
            className="cursor-pointer rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-700 md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Buka menu"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div className="flex-1"></div>

          <div className="flex items-center gap-2">
            <button
              className="cursor-pointer flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-50"
              onClick={() => window.location.reload()}
            >
              <RefreshIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button className="cursor-pointer flex items-center gap-2 rounded-lg p-1.5 text-stone-500 hover:bg-stone-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <PersonIcon className="h-4 w-4" />
              </div>
              <span className="hidden text-sm text-stone-700 sm:inline">
                {user?.name ?? user?.email ?? "Pengguna"}
              </span>
            </button>

            <button
              className="cursor-pointer flex items-center gap-2 rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              onClick={() => {
                clearAuthStorage()
                navigate("/login")
              }}
            >
              <LogoutIcon className="h-4 w-4" />
            </button>
          </div>
        </header>

        {isDemoAccountEmail(user?.email) ? (
          <div
            role="status"
            className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 sm:px-6"
          >
            <p className="text-xs font-medium text-amber-800">
              Mode demo — kamu login sebagai akun demo. Data di sini bisa diubah
              pengunjung dan akan direset secara berkala. Jangan masukkan data asli.
            </p>
          </div>
        ) : null}

        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
