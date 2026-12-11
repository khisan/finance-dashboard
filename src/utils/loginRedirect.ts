import { clearAuthStorage as clearStoredAuth } from "../lib/authStorage"

/** Hapus sesi lokal (localStorage + sessionStorage) agar state login tidak kembali aktif setelah redirect. */
export function clearAuthStorage() {
  clearStoredAuth()
}

/** Lempar user ke halaman login ketika sesi tidak lagi valid. */
export function redirectToLogin() {
  clearAuthStorage()

  // Sudah di halaman login (mis. request gagal saat submit) — tidak perlu reload.
  if (window.location.pathname === "/login") return

  window.location.replace("/login")
}
