import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle2 } from "lucide-react"
import { authServices } from "@/services/auth/authService"
import { getErrorMessage } from "@/services/http"

const inputClass =
  "w-full bg-slate-900/60 text-white pl-11 pr-11 py-3 rounded-xl border border-slate-700 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-500"

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get("token") ?? ""
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password tidak sama.")
      return
    }
    setBusy(true)
    try {
      await authServices.resetPassword(token, newPassword)
      setDone(true)
    } catch (err) {
      setError(
        getErrorMessage(err) ||
          "Token tidak valid atau sudah kedaluwarsa. Minta tautan baru.",
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl border border-slate-700/60 p-8 transition-all">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600/20 text-blue-400 rounded-xl mb-3 border border-blue-500/30">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Reset Password
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Buat password baru untuk akunmu
          </p>
        </div>

        {done ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-300 leading-relaxed">
                Password berhasil diubah. Silakan login dengan password baru.
              </p>
            </div>
            <Link
              to="/login"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
            >
              Ke Halaman Login
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : !token ? (
          <div className="space-y-5">
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs text-center font-medium">
              Tautan reset tidak lengkap. Minta tautan baru lewat halaman lupa password.
            </div>
            <Link
              to="/forgot-password"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
            >
              Minta Tautan Baru
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {error ? (
              <div className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs text-center font-medium">
                {error}
              </div>
            ) : null}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Password Baru
                </label>
                <div className="relative flex items-center mt-2">
                  <Lock className="w-5 h-5 absolute left-3.5 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    autoComplete="new-password"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="cursor-pointer absolute right-3.5 text-slate-400 hover:text-slate-200 transition-colors"
                    aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Konfirmasi Password Baru
                </label>
                <div className="relative flex items-center mt-2">
                  <Lock className="w-5 h-5 absolute left-3.5 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password baru"
                    autoComplete="new-password"
                    className={inputClass}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-900 text-white font-medium py-3 rounded-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <span>{busy ? "Menyimpan..." : "Simpan Password Baru"}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
