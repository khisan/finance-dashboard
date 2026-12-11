import { useState } from "react"
import { Link } from "react-router-dom"
import { Lock, Mail, ArrowRight, CheckCircle2 } from "lucide-react"
import { authServices } from "@/services/auth/authService"
import { getErrorMessage } from "@/services/http"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    if (!email.trim()) {
      setError("Email wajib diisi!")
      return
    }
    setBusy(true)
    try {
      await authServices.forgotPassword(email.trim())
      setSubmitted(true)
    } catch (err) {
      // Backend menjawab generik untuk email tak terdaftar; error di sini
      // berarti masalah jaringan/server, bukan status akun.
      setError(getErrorMessage(err) || "Gagal mengirim tautan reset. Coba lagi nanti.")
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
            Lupa Password
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Masukkan email akunmu, kami kirim tautan reset
          </p>
        </div>

        {submitted ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-300 leading-relaxed">
                Jika email terdaftar, tautan reset password telah dikirim.
                Periksa inbox (dan folder spam) — tautan hanya berlaku 30 menit dan sekali pakai.
              </p>
            </div>
            <Link
              to="/login"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
            >
              Kembali ke Login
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
                  Email
                </label>
                <div className="relative flex items-center mt-2">
                  <Mail className="w-5 h-5 absolute left-3.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    className="w-full bg-slate-900/60 text-white pl-11 pr-4 py-3 rounded-xl border border-slate-700 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-900 text-white font-medium py-3 rounded-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <span>{busy ? "Mengirim..." : "Kirim Tautan Reset"}</span>
              </button>
              <p className="text-center text-xs text-slate-400">
                Ingat passwordnya?{" "}
                <Link to="/login" className="text-blue-400 hover:underline">
                  Kembali ke Login
                </Link>
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
