import { Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient } from '@tanstack/react-query'
import { trpc, trpcClient } from './api/trpc'
import { useAuthStore } from './stores/auth'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import TicketNewPage from './pages/TicketNewPage'
import TicketDetailPage from './pages/TicketDetailPage'
import AdminUsersPage from './pages/AdminUsersPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  const user = useAuthStore((s) => s.user)

  if (!user) {
    return (
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </trpc.Provider>
    )
  }

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tickets/new" element={<TicketNewPage />} />
          <Route path="/tickets/:id" element={<TicketDetailPage />} />
          {user.role === 'ADMIN' && <Route path="/admin/users" element={<AdminUsersPage />} />}
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </trpc.Provider>
  )
}
