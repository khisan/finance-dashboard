export interface User {
  id?: string
  name: string
  email: string
  role: "user" | "admin" | "staff" | "finance" | "superadmin"
  createdAt?: string
  updatedAt?: string
}
