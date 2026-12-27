import type { ReactNode } from "react"
import { Navigate, Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/layout/AppShell"
import { AssetsPage } from "@/pages/AssetsPage"
import { BorrowsPage } from "@/pages/BorrowsPage"
import { ConsumablesPage } from "@/pages/ConsumablesPage"
import { DashboardPage } from "@/pages/DashboardPage"
import { EquipmentPage } from "@/pages/EquipmentPage"
import { LabsPage } from "@/pages/LabsPage"
import { LoginPage } from "@/pages/LoginPage"
import { SettingsPage } from "@/pages/SettingsPage"
import { useStore } from "@/store"
import type { RoleCode } from "@/data/types"

function Guard({ roles, children }: { roles: RoleCode[]; children: ReactNode }) {
  const { session } = useStore()
  if (!session) return <Navigate to="/login" replace />
  if (!roles.includes(session.role)) return <Navigate to="/dashboard" replace />
  return children
}

export function App() {
  const { session } = useStore()
  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route
        element={
          session ? <AppShell /> : <Navigate to="/login" replace />
        }
      >
        <Route path="/dashboard" element={<Guard roles={["SYS_ADMIN", "LAB_ADMIN", "TEACHER"]}><DashboardPage /></Guard>} />
        <Route path="/labs" element={<Guard roles={["LAB_ADMIN", "TEACHER"]}><LabsPage /></Guard>} />
        <Route path="/equipment" element={<Guard roles={["LAB_ADMIN", "TEACHER"]}><EquipmentPage /></Guard>} />
        <Route path="/borrows" element={<Guard roles={["LAB_ADMIN", "TEACHER"]}><BorrowsPage /></Guard>} />
        <Route path="/assets" element={<Guard roles={["LAB_ADMIN"]}><AssetsPage /></Guard>} />
        <Route path="/consumables" element={<Guard roles={["LAB_ADMIN", "TEACHER"]}><ConsumablesPage /></Guard>} />
        <Route path="/settings" element={<Guard roles={["SYS_ADMIN"]}><SettingsPage /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to={session ? "/dashboard" : "/login"} replace />} />
    </Routes>
  )
}

export default App
