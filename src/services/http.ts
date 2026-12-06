import type { AxiosError, AxiosResponse } from "axios"
import { notifyApprovalChanged } from "@/lib/approvalEvents"
import api from "./api"

export type ApiPayload<T> = {
  success: boolean
  message: string
  data: T
}

/** Unwrap the backend envelope. Throws with the backend message on 401/403. */
export async function unwrap<T>(response: AxiosResponse<ApiPayload<T>>): Promise<T> {
  const payload = response.data as ApiPayload<T>
  if (payload.success === false) {
    const message = payload.message ?? "Request failed"
    const status = response.status ?? 0
    throw Object.assign(new Error(message), { status })
  }
  return payload.data
}

/** GET wrapper — the only data path used by the read-only dashboard. */
export async function apiGet<T>(path: string): Promise<T> {
  const response = await api.get<ApiPayload<T>>(path)
  return unwrap<T>(response)
}

/** GET binary wrapper for PDF/download endpoints. */
export async function apiGetBlob(path: string): Promise<Blob> {
  const response = await api.get<Blob>(path, {
    responseType: "blob",
    headers: { Accept: "application/pdf" },
  })
  return response.data
}

/** POST wrapper for create flows — uses the same backend envelope as GET. */
export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await api.post<ApiPayload<T>>(path, body)
  const data = unwrap<T>(response)
  notifyApprovalChanged()
  return data
}

/** PUT wrapper for edit flows — same envelope, full-body replace. */
export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const response = await api.put<ApiPayload<T>>(path, body)
  const data = unwrap<T>(response)
  notifyApprovalChanged()
  return data
}

/** PATCH wrapper for approval decisions and other partial updates. */
export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await api.patch<ApiPayload<T>>(path, body)
  const data = unwrap<T>(response)
  notifyApprovalChanged()
  return data
}

/** DELETE wrapper for cancelling a pending proposal. */
export async function apiDelete<T>(path: string): Promise<T> {
  const response = await api.delete<ApiPayload<T>>(path)
  const data = unwrap<T>(response)
  notifyApprovalChanged()
  return data
}

/** Normalize axios/network errors into a short user-facing message. */
export function getErrorMessage(error: unknown): string {
  // Axios errors contain the backend message in response.data.message —
  // check that before the generic Error.message ("Request failed with status ...").
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as AxiosError & {
      response?: { status?: number; data?: { message?: string } }
    }
    if (axiosError.response?.status === 401 || axiosError.response?.status === 403) {
      return "Session expired. Please log in again."
    }
    if (axiosError.response?.status >= 500) {
      return "Server error. Please try again later."
    }
    return axiosError.response?.data?.message ?? "Request failed"
  }
  if (error instanceof Error) return error.message
  if (error && typeof error === "object" && "request" in error) {
    return "No response from server. Check your connection."
  }
  return "Something went wrong"
}
