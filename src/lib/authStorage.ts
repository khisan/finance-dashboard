const TOKEN_KEY = "authToken"
const USER_KEY = "user"
const REMEMBER_FLAG_KEY = "authRemember"
const REMEMBERED_EMAIL_KEY = "rememberedEmail"

/** Email saved by "Ingat saya" for autofill. Password is never stored. */
export function getRememberedEmail(): string | null {
  return localStorage.getItem(REMEMBERED_EMAIL_KEY)
}

export function setRememberedEmail(email: string | null): void {
  if (email) {
    localStorage.setItem(REMEMBERED_EMAIL_KEY, email)
  } else {
    localStorage.removeItem(REMEMBERED_EMAIL_KEY)
  }
}

/** Remove the session from both storages. The remembered email is kept. */
export function clearAuthStorage(): void {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(TOKEN_KEY)
    storage.removeItem(USER_KEY)
    storage.removeItem(REMEMBER_FLAG_KEY)
  }
}

export function readAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)
}

export function readAuthUserRaw(): string | null {
  return localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY)
}

/**
 * Persist a fresh session. Remembered sessions go to localStorage (survive
 * browser close); unremembered ones go to sessionStorage (tab-scoped only).
 * The other storage is always cleared so exactly one copy exists.
 */
export function persistAuthSession(token: string, remember: boolean): void {
  clearAuthStorage()
  const target = remember ? localStorage : sessionStorage
  target.setItem(REMEMBER_FLAG_KEY, remember ? "1" : "0")
  target.setItem(TOKEN_KEY, token)
}

/** Save the user profile into whichever storage currently holds the token. */
export function persistAuthUser(userJson: string): void {
  const target = sessionStorage.getItem(TOKEN_KEY)
    ? sessionStorage
    : localStorage.getItem(TOKEN_KEY)
      ? localStorage
      : localStorage
  target.setItem(USER_KEY, userJson)
  const other = target === localStorage ? sessionStorage : localStorage
  other.removeItem(USER_KEY)
}
