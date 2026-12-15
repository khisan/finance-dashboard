import api from "../api"
import { DemoAccountSummary, LoginRequest, RegisterRequest } from "../../types/auth"
import { ApiResponse } from "@/types/api"
import { User } from "@/types/user"

const AUTH_ENDPOINTS = {
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  DEMO_ACCOUNTS: "/auth/demo-accounts",
  REFRESH_TOKEN: "/auth/refresh-token",
  LOGOUT: "/auth/logout",
} as const

export const authServices = {
  login: async (credentials: LoginRequest): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      AUTH_ENDPOINTS.LOGIN,
      credentials,
    )
    return response.data.data
  },

  register: async (userData: RegisterRequest): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      AUTH_ENDPOINTS.REGISTER,
      userData,
    )
    return response.data.data
  },

  /** Demo accounts that actually exist in the backend DB (empty unless backend demo mode is on). */
  getDemoAccounts: async (): Promise<DemoAccountSummary[]> => {
    const response = await api.get<ApiResponse<DemoAccountSummary[]>>(
      AUTH_ENDPOINTS.DEMO_ACCOUNTS,
    )
    return response.data.data ?? []
  },

  /** Backend always answers generically so emails cannot be enumerated. */
  forgotPassword: async (email: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      AUTH_ENDPOINTS.FORGOT_PASSWORD,
      { email },
    )
    return response.data.data
  },

  resetPassword: async (token: string, newPassword: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      AUTH_ENDPOINTS.RESET_PASSWORD,
      { token, newPassword },
    )
    return response.data.data
  },

  refreshToken: async (refreshToken: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      AUTH_ENDPOINTS.REFRESH_TOKEN,
      { refreshToken },
    )
    return response.data.data
  },

  logout: async (): Promise<void> => {
    await api.post(AUTH_ENDPOINTS.LOGOUT)
  },

  getUser: async (email: string): Promise<User> => {
    const safeEmail = encodeURIComponent(email)
    const response = await api.get<ApiResponse<User>>(`/users/email/${safeEmail}`)
    console.log("response get user: ", response.data.data)
    return response.data.data
  },
}
