import { apiGet, apiPatch, apiPost, apiPut } from "./http"
import { getCustomerById } from "./customerService"
import { getCollateralsByLoanId } from "./collateralService"
import { getGuarantorsByLoanId } from "./guarantorService"
import { getInvoicesByLoanId } from "./invoiceService"
import { getDisbursementsByLoanId } from "./disbursementService"
import type { Loan, LoanListItem, LoanDetail } from "@/types/loan"
import type { ApprovalRequest } from "@/types/approval"

export interface LoanCreateInput {
  customerId: string
  amount: number
  interestRate: number
  tenorMonths: number
}

/**
 * LoanResponse sudah mengirim loanNumber + customerName dari backend,
 * jadi tidak perlu enrichment client-side lagi.
 */
export async function getLoans(): Promise<LoanListItem[]> {
  return apiGet<LoanListItem[]>("/loans")
}

export async function getLoansByCustomerId(customerId: string): Promise<LoanListItem[]> {
  return apiGet<LoanListItem[]>(`/loans/customer/${customerId}`)
}

export async function getLoanById(id: string): Promise<LoanListItem | null> {
  const loan = await apiGet<Loan>(`/loans/${encodeURIComponent(id)}`)
  return loan ?? null
}

/**
 * Backend tidak punya endpoint detail gabungan. Susun dari GET /loans/{id}
 * + customer + 4 endpoint turunan, semua dipanggil paralel.
 */
export async function getLoanDetail(id: string): Promise<LoanDetail | null> {
  const loan = await getLoanById(id)
  if (!loan) return null

  const [customer, collaterals, guarantors, invoices, disbursements] = await Promise.all([
    getCustomerById(loan.customerId),
    getCollateralsByLoanId(id),
    getGuarantorsByLoanId(id),
    getInvoicesByLoanId(id),
    getDisbursementsByLoanId(id),
  ])

  return {
    ...loan,
    borrowerName: customer?.fullName ?? loan.customerName,
    customerEmail: customer?.email ?? "",
    customerAddress: customer?.address ?? "",
    collateral: collaterals.length > 0 ? collaterals[0] : null,
    guarantors,
    invoices,
    disbursements,
  }
}

export async function createLoan(body: LoanCreateInput): Promise<ApprovalRequest> {
  return apiPost<ApprovalRequest>("/loans", body)
}

/** PUT /api/loans/{id} — status tidak boleh dikirim, diatur lewat PATCH. */
export async function updateLoan(id: string, body: LoanCreateInput): Promise<ApprovalRequest> {
  return apiPut<ApprovalRequest>(`/loans/${encodeURIComponent(id)}`, body)
}

/** Status changes go through approval (finance/admin decides). */
export async function approveLoan(id: string): Promise<ApprovalRequest> {
  return apiPatch<ApprovalRequest>(`/loans/${encodeURIComponent(id)}/approve`, {})
}

export async function rejectLoan(id: string): Promise<ApprovalRequest> {
  return apiPatch<ApprovalRequest>(`/loans/${encodeURIComponent(id)}/reject`, {})
}

export async function disburseLoan(id: string): Promise<ApprovalRequest> {
  return apiPatch<ApprovalRequest>(`/loans/${encodeURIComponent(id)}/disburse`, {})
}

export async function settleLoan(id: string): Promise<ApprovalRequest> {
  return apiPatch<ApprovalRequest>(`/loans/${encodeURIComponent(id)}/settle`, {})
}

/** Admin-only: direct status override (no approval flow). */
export async function adminUpdateLoanStatus(
  id: string,
  status: Loan["status"],
): Promise<Loan> {
  return apiPatch<Loan>(`/loans/${encodeURIComponent(id)}/status`, { status })
}
