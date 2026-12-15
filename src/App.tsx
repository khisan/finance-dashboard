import { Outlet, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import ProtectedRoute from "./components/ProtectedRoute"
import { useAuth } from "@/hooks/useAuth"
import LoginPage from "./pages/Login"
import ForgotPasswordPage from "./pages/ForgotPassword"
import ResetPasswordPage from "./pages/ResetPassword"
import DashboardLayout from "./components/DashboardLayout"
import { Dashboard } from "./pages/Dashboard"
import Customers from "./pages/Customers"
import Loans from "./pages/Loans"
import Collaterals from "./pages/Collaterals"
import Guarantors from "./pages/Guarantors"
import Invoices from "./pages/Invoices"
import Disbursements from "./pages/Disbursements"
import Users from "./pages/Users"
import Settings from "./pages/Settings"
import ApprovalsPage from "./pages/Approvals"
import AuditTrailPage from "./pages/AuditTrail"
import ResourceDetail from "./pages/ResourceDetail"
import LoanDetail from "./pages/LoanDetail"

/** User management is superadmin-only: other roles never reach the Users pages. */
function SuperAdminRoute() {
  const { user } = useAuth()
  return user?.role === "superadmin" ? <Outlet /> : <Navigate to="/dashboard" replace />
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="customers" element={<Customers />} />
            <Route path="loans" element={<Loans />} />
            <Route path="collaterals" element={<Collaterals />} />
            <Route path="guarantors" element={<Guarantors />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="disbursements" element={<Disbursements />} />
            <Route element={<SuperAdminRoute />}>
              <Route path="users" element={<Users />} />
              <Route path="users/:id" element={<ResourceDetail resource="users" />} />
            </Route>
            <Route path="approvals" element={<ApprovalsPage />} />
            <Route path="audit-trail" element={<AuditTrailPage />} />
            <Route path="settings" element={<Settings />} />
            <Route path="customers/:id" element={<ResourceDetail resource="customers" />} />
            <Route path="loans/:id" element={<LoanDetail />} />
            <Route path="collaterals/:id" element={<ResourceDetail resource="collaterals" />} />
            <Route path="guarantors/:id" element={<ResourceDetail resource="guarantors" />} />
            <Route path="invoices/:id" element={<ResourceDetail resource="invoices" />} />
            <Route path="disbursements/:id" element={<ResourceDetail resource="disbursements" />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
