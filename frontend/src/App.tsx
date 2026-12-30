import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Loader2 } from 'lucide-react'
import { AppLayout } from '@/components/app-layout'
import { AuthProvider } from '@/components/auth-provider'
import { Toaster } from '@/components/ui/sonner'
import { useAuth } from '@/hooks/use-auth'
import { getFirstAccessiblePath } from '@/lib/menus'
import { ForbiddenPage } from '@/pages/forbidden-page'
import { LoginPage } from '@/pages/login-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { EquipmentDetailPage } from '@/pages/equipment-detail-page'
import { EquipmentsPage } from '@/pages/equipments-page'
import { BorrowsPage } from '@/pages/borrows-page'
import { AssetDetailPage } from '@/pages/asset-detail-page'
import { AssetsPage } from '@/pages/assets-page'
import { ConsumablesPage } from '@/pages/consumables-page'
import { PlaceholderPage } from '@/pages/placeholder-page'
import { RoomDetailPage } from '@/pages/room-detail-page'
import { RoomsPage } from '@/pages/rooms-page'
import { SystemPage } from '@/pages/system-page'

function MenuGuard({ menu, children }: { menu: string; children: ReactNode }) {
  const { user } = useAuth()
  if (!user || !user.menus.includes(menu)) {
    return <ForbiddenPage />
  }
  return <>{children}</>
}

function SysAdminGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (!user || !user.roles.includes('SYS_ADMIN')) {
    return <Navigate to="/403" replace />
  }
  return <>{children}</>
}

function HomeRedirect() {
  const { token, user, initializing } = useAuth()

  if (!token) {
    return <Navigate to="/login" replace />
  }
  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <Loader2 className="size-6 animate-spin text-neutral-500" />
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return <Navigate to={getFirstAccessiblePath(user.menus)} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<HomeRedirect />} />
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={
                <MenuGuard menu="dashboard">
                  <PlaceholderPage title="首页看板" />
                </MenuGuard>
              }
            />
            <Route
              path="/rooms"
              element={
                <MenuGuard menu="room">
                  <RoomsPage />
                </MenuGuard>
              }
            />
            <Route
              path="/rooms/:id"
              element={
                <MenuGuard menu="room">
                  <RoomDetailPage />
                </MenuGuard>
              }
            />
            <Route
              path="/equipments"
              element={
                <MenuGuard menu="equipment">
                  <EquipmentsPage />
                </MenuGuard>
              }
            />
            <Route
              path="/equipments/:id"
              element={
                <MenuGuard menu="equipment">
                  <EquipmentDetailPage />
                </MenuGuard>
              }
            />
            <Route
              path="/borrows"
              element={
                <MenuGuard menu="borrow">
                  <BorrowsPage />
                </MenuGuard>
              }
            />
            <Route
              path="/assets"
              element={
                <MenuGuard menu="asset">
                  <AssetsPage />
                </MenuGuard>
              }
            />
            <Route
              path="/assets/:id"
              element={
                <MenuGuard menu="asset">
                  <AssetDetailPage />
                </MenuGuard>
              }
            />
            <Route
              path="/consumables"
              element={
                <MenuGuard menu="consumable">
                  <ConsumablesPage />
                </MenuGuard>
              }
            />
            <Route
              path="/system"
              element={
                <SysAdminGuard>
                  <MenuGuard menu="system">
                    <SystemPage />
                  </MenuGuard>
                </SysAdminGuard>
              }
            />
            <Route path="/403" element={<ForbiddenPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        <Toaster position="top-center" />
      </AuthProvider>
    </BrowserRouter>
  )
}
