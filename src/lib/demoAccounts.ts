/**
 * Seeded demo accounts shared by the login quick-fill panel and the
 * in-app demo banner. Superadmin is intentionally excluded: there must
 * never be a public/demo credential for the highest-privilege role.
 * Accounts exist only where the backend DataSeeder runs (non-production);
 * on the live deployment they are created manually as superadmin.
 */
export interface DemoAccount {
  label: string
  email: string
  password: string
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  { label: "Admin", email: "admin@yopmail.com", password: "admin123" },
  { label: "Staff", email: "staff@yopmail.com", password: "staff123" },
  { label: "Finance", email: "finance@yopmail.com", password: "finance123" },
  { label: "User", email: "user@yopmail.com", password: "user123" },
]

export function isDemoAccountEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const normalized = email.trim().toLowerCase()
  return DEMO_ACCOUNTS.some((account) => account.email === normalized)
}
