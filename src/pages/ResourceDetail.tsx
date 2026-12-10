import { useCallback, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui"
import { AuditTrailCard } from "@/components/AuditTrailCard"
import { CreateModal, type FormField } from "@/components/CreateModal"
import {
  DetailView,
  type DetailField,
  type DetailSection,
} from "@/components/DetailView"
import { useAsync } from "@/hooks/useApi"
import { useCanManageMasterData, useCanCrudCreditFinance, useCanManageUsers } from "@/hooks/useAuth"
import { date, f, money, str, TYPE_LABEL } from "@/lib/detailFields"
import { loanLabel } from "@/lib/format"
import { toFormValues } from "@/lib/formValues"
import {
  customerCreateFields,
  collateralCreateFields,
  guarantorCreateFields,
  invoiceCreateFields,
  disbursementCreateFields,
  userEditFields,
} from "@/forms/createFields"
import { getCustomerById, updateCustomer } from "@/services/customerService"
import {
  getCollateralById,
  updateCollateral,
} from "@/services/collateralService"
import { getGuarantorById, updateGuarantor } from "@/services/guarantorService"
import {
  downloadInvoicePdf,
  getInvoiceById,
  saveInvoicePdf,
  updateInvoice,
} from "@/services/invoiceService"
import {
  getDisbursementById,
  updateDisbursement,
} from "@/services/disbursementService"
import { getUserByEmail } from "@/services/userService"
import { getErrorMessage } from "@/services/http"
import type { CollateralType } from "@/types/enums"
import type { ApprovalEntityType } from "@/types/approval"

type DetailRecord = Record<string, unknown>
type EditPayload = Record<string, unknown>

interface ResourceConfig {
  label: string
  listPath: string
  auditEntity?: ApprovalEntityType
  canEdit: boolean
  editFields: FormField[]
  getDetail: (id: string) => Promise<DetailRecord | null>
  update: (id: string, body: EditPayload) => Promise<unknown>
  recordLabel: (record: DetailRecord) => string
  fields: (record: DetailRecord) => DetailField[]
  sections?: (record: DetailRecord) => DetailSection[]
}

const configs: Record<string, ResourceConfig> = {
  customers: {
    label: "Nasabah",
    listPath: "/customers",
    auditEntity: "CUSTOMER",
    canEdit: true,
    editFields: customerCreateFields,
    getDetail: async (id) =>
      (await getCustomerById(id)) as unknown as DetailRecord | null,
    update: (id, body) =>
      updateCustomer(
        id,
        body as unknown as Parameters<typeof updateCustomer>[1],
      ),
    recordLabel: (r) => str(r.fullName),
    fields: (r) => [
      f("ID", str(r.id)),
      f("Nama Lengkap", str(r.fullName)),
      f("Nomor Identitas", str(r.identityNumber)),
      f("Email", str(r.email)),
      f("Telepon", str(r.phoneNumber)),
      f("Alamat", str(r.address)),
      f("Dibuat", date(r.createdAt)),
      f("Diupdate", date(r.updatedAt)),
    ],
  },
  collaterals: {
    label: "Agunan",
    listPath: "/collaterals",
    auditEntity: "COLLATERAL",
    canEdit: true,
    editFields: collateralCreateFields,
    getDetail: async (id) =>
      (await getCollateralById(id)) as unknown as DetailRecord | null,
    update: (id, body) =>
      updateCollateral(
        id,
        body as unknown as Parameters<typeof updateCollateral>[1],
      ),
    recordLabel: (r) => str(r.documentNumber),
    fields: (r) => [
      f("ID", str(r.id)),
      f(
        "Pinjaman",
        <span>
          {loanLabel(r)}
          {r.loanId ? (
            <span className="mt-0.5 block font-mono text-xs text-stone-400">
              {str(r.loanId)}
            </span>
          ) : null}
        </span>,
        true,
      ),
      f("Tipe", TYPE_LABEL[r.type as CollateralType] ?? str(r.type)),
      f("No. Dokumen", str(r.documentNumber)),
      f("Nilai Estimasi", money(r.marketValue)),
      f("Nilai Jaminan", money(r.pledgedValue)),
      f("Deskripsi", str(r.description)),
      f("Dibuat", date(r.createdAt)),
      f("Diupdate", date(r.updatedAt)),
    ],
  },
  guarantors: {
    label: "Penjamin",
    listPath: "/guarantors",
    auditEntity: "GUARANTOR",
    canEdit: true,
    editFields: guarantorCreateFields,
    getDetail: async (id) =>
      (await getGuarantorById(id)) as unknown as DetailRecord | null,
    update: (id, body) =>
      updateGuarantor(
        id,
        body as unknown as Parameters<typeof updateGuarantor>[1],
      ),
    recordLabel: (r) => str(r.fullName),
    fields: (r) => [
      f("ID", str(r.id)),
      f(
        "Pinjaman",
        <span>
          {loanLabel(r)}
          {r.loanId ? (
            <span className="mt-0.5 block font-mono text-xs text-stone-400">
              {str(r.loanId)}
            </span>
          ) : null}
        </span>,
        true,
      ),
      f("Nama Lengkap", str(r.fullName)),
      f("Nomor Identitas", str(r.identityNumber)),
      f("Email", str(r.email)),
      f("Telepon", str(r.phoneNumber)),
      f("Hubungan", str(r.relationship)),
      f("Alamat", str(r.address)),
      f("Dibuat", date(r.createdAt)),
    ],
  },
  invoices: {
    label: "Faktur",
    listPath: "/invoices",
    auditEntity: "INVOICE",
    canEdit: true,
    editFields: invoiceCreateFields,
    getDetail: async (id) =>
      (await getInvoiceById(id)) as unknown as DetailRecord | null,
    update: (id, body) =>
      updateInvoice(id, body as unknown as Parameters<typeof updateInvoice>[1]),
    recordLabel: (r) => str(r.invoiceNumber),
    fields: (r) => [
      f("ID", str(r.id)),
      f(
        "Pinjaman",
        <span>
          {loanLabel(r)}
          {r.loanId ? (
            <span className="mt-0.5 block font-mono text-xs text-stone-400">
              {str(r.loanId)}
            </span>
          ) : null}
        </span>,
        true,
      ),
      f("No. Faktur", str(r.invoiceNumber)),
      f("Angsuran Ke-", str(r.installmentNumber)),
      f("Pokok", money(r.principalAmount)),
      f("Bunga", money(r.interestAmount)),
      f("Denda", money(r.penaltyAmount)),
      f("Total", money(r.totalAmount)),
      f("Jatuh Tempo", date(r.dueDate)),
      f("Dibayar", date(r.paidAt)),
      f("Status", str(r.status)),
      f("Dibuat", date(r.createdAt)),
    ],
  },
  disbursements: {
    label: "Pencairan",
    listPath: "/disbursements",
    auditEntity: "DISBURSEMENT",
    canEdit: true,
    editFields: disbursementCreateFields,
    getDetail: async (id) =>
      (await getDisbursementById(id)) as unknown as DetailRecord | null,
    update: (id, body) =>
      updateDisbursement(
        id,
        body as unknown as Parameters<typeof updateDisbursement>[1],
      ),
    recordLabel: (r) => str(r.disbursementNumber),
    fields: (r) => [
      f("ID", str(r.id)),
      f(
        "Pinjaman",
        <span>
          {loanLabel(r)}
          {r.loanId ? (
            <span className="mt-0.5 block font-mono text-xs text-stone-400">
              {str(r.loanId)}
            </span>
          ) : null}
        </span>,
        true,
      ),
      f("No. Pencairan", str(r.disbursementNumber)),
      f("Nominal", money(r.amount)),
      f("Bank", str(r.bankName)),
      f("No. Rekening", str(r.bankAccountNumber)),
      f("Atas Nama", str(r.bankAccountName)),
      f("Status", str(r.status)),
      f("Tanggal Pencairan", date(r.disbursedAt)),
      f("Dibuat", date(r.createdAt)),
    ],
  },
  users: {
    label: "Pengguna",
    listPath: "/users",
    // Detail diakses via /users/:email, sedangkan PUT backend memakai UUID.
    // Edit tersedia dari halaman daftar pengguna (sudah punya UUID).
    canEdit: false,
    editFields: userEditFields,
    getDetail: async (email) =>
      (await getUserByEmail(email)) as unknown as DetailRecord,
    update: async () => {
      throw new Error("Gunakan tombol Edit di halaman daftar pengguna.")
    },
    recordLabel: (r) => str(r.name),
    fields: (r) => [
      f("Nama", str(r.name)),
      f("Email", str(r.email)),
      f("Role", str(r.role)),
    ],
  },
}

/** Full-page view detail for every resource except Settings. */
export default function ResourceDetail({ resource }: { resource: string }) {
  const { id = "" } = useParams()
  const navigate = useNavigate()
  const canManageMasterData = useCanManageMasterData()
  const canCrudCreditFinance = useCanCrudCreditFinance()
  const canManageUsers = useCanManageUsers()
  const [editing, setEditing] = useState(false)
  const [downloadingPdf, setDownloadingPdf] = useState(false)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const config = configs[resource]
  const canWrite =
    resource === "customers" ? canManageMasterData
    : resource === "users" ? canManageUsers
    : canCrudCreditFinance

  const fetchDetail = useCallback(() => {
    if (!config) return Promise.resolve(null)
    return config.getDetail(id)
  }, [config, id])

  const { data, loading, error, refetch } = useAsync<DetailRecord | null>(
    `detail-${resource}-${id}`,
    fetchDetail,
  )

  const downloadInvoice = async (record: DetailRecord) => {
    setPdfError(null)
    setDownloadingPdf(true)
    try {
      const blob = await downloadInvoicePdf(id)
      saveInvoicePdf(
        blob,
        typeof record.invoiceNumber === "string"
          ? record.invoiceNumber
          : undefined,
      )
    } catch (err) {
      setPdfError(getErrorMessage(err))
    } finally {
      setDownloadingPdf(false)
    }
  }

  if (!config) {
    return (
      <DetailView
        title="Halaman tidak ditemukan"
        subtitle={resource}
        fields={[]}
      />
    )
  }

  const record = data ?? undefined
  const detailError = error ?? (data === null ? "Data tidak ditemukan." : null)

  return (
    <>
      {pdfError ? (
        <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {pdfError}
        </p>
      ) : null}
      <DetailView
        title={`Detail ${config.label}`}
        subtitle={record ? config.recordLabel(record) : id}
        fields={record ? config.fields(record) : []}
        sections={record ? config.sections?.(record) : undefined}
        loading={loading}
        error={detailError}
        onRetry={refetch}
        footer={
          config.auditEntity && record ? (
            <AuditTrailCard entityId={id} entityType={config.auditEntity} />
          ) : undefined
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate(config.listPath)}
              className="rounded-lg border border-stone-200 px-3.5 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Kembali
            </button>
            {resource === "invoices" && record ? (
              <Button
                type="button"
                className="cursor-pointer rounded-lg border-0 bg-green-600 p-1.5 text-white hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => void downloadInvoice(record)}
                disabled={downloadingPdf}
              >
                {downloadingPdf ? "Menyiapkan PDF..." : "Download PDF"}
              </Button>
            ) : null}
            {canWrite && config.canEdit && record ? (
              <Button type="button" onClick={() => setEditing(true)}>
                Edit
              </Button>
            ) : null}
          </>
        }
      />

      {canWrite && editing && record ? (
        <CreateModal
          title={`Edit ${config.label}`}
          subtitle="Perubahan menjadi proposal; diterapkan setelah disetujui finance/admin."
          fields={config.editFields}
          initialValues={toFormValues(config.editFields, record)}
          submitLabel="Simpan Perubahan"
          onSubmit={(payload: EditPayload) => config.update(id, payload)}
          onSuccess={() => void refetch()}
          onClose={() => setEditing(false)}
        />
      ) : null}
    </>
  )
}
