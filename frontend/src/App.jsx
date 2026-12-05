import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import CustomerPage from './pages/CustomerPage'
import { AdminOverview, AdminUsers, AdminUserDetail, AdminStores, CreateUserPage, CreateStorePage } from './pages/AdminPages'
import OwnerPage from './pages/OwnerPage'
import ProfilePage from './pages/ProfilePage'
import { ProtectedRoute } from './components/RouteGuards'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/discover" element={<ProtectedRoute roles={['normal_user']}><CustomerPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute roles={['normal_user']}><ProfilePage /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminOverview /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/users/new" element={<ProtectedRoute roles={['admin']}><CreateUserPage /></ProtectedRoute>} />
      <Route path="/admin/users/:id" element={<ProtectedRoute roles={['admin']}><AdminUserDetail /></ProtectedRoute>} />
      <Route path="/admin/stores" element={<ProtectedRoute roles={['admin']}><AdminStores /></ProtectedRoute>} />
      <Route path="/admin/stores/new" element={<ProtectedRoute roles={['admin']}><CreateStorePage /></ProtectedRoute>} />
      <Route path="/owner" element={<ProtectedRoute roles={['store_owner']}><OwnerPage /></ProtectedRoute>} />
      <Route path="/" element={<Navigate to="/discover" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
