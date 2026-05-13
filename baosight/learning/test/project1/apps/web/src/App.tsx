import { useEffect } from 'react'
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

function SessionRestore({ children }: { children: React.ReactNode }) {
  const { user, accessToken, login, logout } = useAuthStore()
  const meQuery = trpc.auth.me.useQuery(undefined, {
    enabled: !!accessToken && !user,
    retry: false,
  })

  useEffect(() => {
    if (meQuery.data) {
      login(meQuery.data as any, accessToken!, useAuthStore.getState().refreshToken!)
    }
  }, [meQuery.data])

  useEffect(() => {
    if (meQuery.error) {
      logout()
    }
  }, [meQuery.error])

  if (accessToken && !user && meQuery.isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0e17' }}>
        <div className="skeleton" style={{ width: 200, height: 40 }} />
      </div>
    )
  }

  return <>{children}</>
}

export default function App() {
  const user = useAuthStore((s) => s.user)
  const accessToken = useAuthStore((s) => s.accessToken)

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <SessionRestore>
        {!user ? (
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tickets/new" element={<TicketNewPage />} />
              <Route path="/tickets/:id" element={<TicketDetailPage />} />
              {user.role === 'ADMIN' && <Route path="/admin/users" element={<AdminUsersPage />} />}
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        )}
      </SessionRestore>
    </trpc.Provider>
  )
}
