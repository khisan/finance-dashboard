import { useContext } from "react"
import { AuthContext } from "@/context/AuthContext"

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}

/** Only admin can create/update/delete business data. Staff/user are view-only; finance approves via Approvals page. */
export const useCanWrite = (): boolean => {
  const { user } = useAuth()
  return user?.role === "admin"
}

/** Admin manages users. */
export const useCanManageUsers = (): boolean => {
  const { user } = useAuth()
  return user?.role === "admin"
}

/** Credit/finance menus: admin and staff can CRUD; user is view-only. */
export const useCanCrudCreditFinance = (): boolean => {
  const { user } = useAuth()
  return user?.role === "admin" || user?.role === "staff"
}

/** Master data (customers) writable by admin/staff; user view-only. */
export const useCanManageMasterData = (): boolean => {
  const { user } = useAuth()
  return user?.role === "admin" || user?.role === "staff"
}
