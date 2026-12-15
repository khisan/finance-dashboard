import { User } from "./user"

export interface LoginRequest {
  email: string
  password: string
  /** True: longer-lived session (7 days) + remembered email. */
  rememberMe?: boolean
}

/** Summary of a demo account as listed by the backend (never includes a password). */
export interface DemoAccountSummary {
  label: string
  email: string
  role: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

export interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
  getUser: (email: string) => void
}
