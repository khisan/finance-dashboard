import { apiGet, apiGetBlob, apiPost, apiPut } from "./http"
import type { Invoice, InvoiceListItem } from "@/types/invoice"
import type { ApprovalRequest } from "@/types/approval"

export type InvoiceCreateInput = Pick<
  Invoice,
  | "loanId"
  | "installmentNumber"
  | "principalAmount"
  | "interestAmount"
  | "dueDate"
> &
  Partial<Pick<Invoice, "penaltyAmount" | "paidAt" | "status">>

export async function getInvoices(): Promise<InvoiceListItem[]> {
  return apiGet<InvoiceListItem[]>("/invoices")
}

export async function getInvoicesByLoanId(loanId: string): Promise<InvoiceListItem[]> {
  return apiGet<InvoiceListItem[]>(`/invoices/loan/${loanId}`)
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  const result = await apiGet<Invoice>(`/invoices/${encodeURIComponent(id)}`)
  return result ?? null
}

export async function createInvoice(body: InvoiceCreateInput): Promise<ApprovalRequest> {
  return apiPost<ApprovalRequest>("/invoices", body)
}

export async function updateInvoice(id: string, body: InvoiceCreateInput): Promise<ApprovalRequest> {
  return apiPut<ApprovalRequest>(`/invoices/${encodeURIComponent(id)}`, body)
}

export async function downloadInvoicePdf(id: string): Promise<Blob> {
  return apiGetBlob(`/invoices/${encodeURIComponent(id)}/pdf`)
}

export function saveInvoicePdf(blob: Blob, invoiceNumber?: string): void {
  const safeName = (invoiceNumber ?? "invoice").trim().replace(/[^A-Za-z0-9._-]/g, "_") || "invoice"
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = `${safeName}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
