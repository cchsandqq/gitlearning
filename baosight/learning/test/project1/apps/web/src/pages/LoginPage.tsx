import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { trpc } from '../api/trpc'
import { useAuthStore } from '../stores/auth'

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login')

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0e17, #111827)',
      }}
    >
      {/* 左侧抽象装饰 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 30% 30%, rgba(107,109,252,0.15), transparent)',
            filter: 'blur(40px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 200,
            height: 140,
            borderRadius: 20,
            border: '2px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.02)',
            backdropFilter: 'blur(10px)',
            transform: 'rotate(-15deg)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 160,
            height: 100,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(107,109,252,0.05)',
            backdropFilter: 'blur(10px)',
            top: '30%',
            right: '20%',
          }}
        />
      </div>

      {/* 右侧登录卡片 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div className="glass-panel" style={{ width: 400, padding: 40 }}>
          <div
            style={{
              display: 'flex',
              marginBottom: 32,
              borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            {(['login', 'register'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  flex: 1,
                  padding: '12px 0',
                  background: 'none',
                  border: 'none',
                  color: tab === t ? '#e4e7ee' : '#8b93a5',
                  fontSize: 15,
                  cursor: 'pointer',
                  borderBottom:
                    tab === t ? '2px solid #6b6dfc' : '2px solid transparent',
                  transition: 'all 0.2s',
                }}
              >
                {t === 'login' ? '登录' : '注册'}
              </button>
            ))}
          </div>

          {tab === 'login' ? (
            <LoginForm onSwitchToRegister={() => setTab('register')} />
          ) : (
            <RegisterForm onSwitchToLogin={() => setTab('login')} />
          )}
        </div>
      </div>
    </div>
  )
}

function LoginForm({
  onSwitchToRegister,
}: {
  onSwitchToRegister: () => void
}) {
  const nav = useNavigate()
  const login = useAuthStore((s) => s.login)
  const mutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      login(data.user, data.accessToken, data.refreshToken)
      nav('/dashboard')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    mutation.mutate({
      email: fd.get('email') as string,
      password: fd.get('password') as string,
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            fontSize: 13,
            color: '#8b93a5',
            marginBottom: 6,
            display: 'block',
          }}
        >
          邮箱
        </label>
        <input
          name="email"
          type="email"
          className="glass-input"
          style={{ width: '100%' }}
          required
          placeholder="请输入邮箱"
        />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            fontSize: 13,
            color: '#8b93a5',
            marginBottom: 6,
            display: 'block',
          }}
        >
          密码
        </label>
        <input
          name="password"
          type="password"
          className="glass-input"
          style={{ width: '100%' }}
          required
          placeholder="请输入密码"
        />
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <label
          style={{
            fontSize: 13,
            color: '#8b93a5',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <input type="checkbox" /> 记住我
        </label>
        <a
          href="#"
          style={{ fontSize: 13, color: '#6b6dfc', textDecoration: 'none' }}
          onClick={(e) => e.preventDefault()}
        >
          忘记密码？
        </a>
      </div>
      <button
        type="submit"
        className="btn-primary"
        style={{ width: '100%' }}
        disabled={mutation.isPending}
      >
        {mutation.isPending ? '登录中...' : '登录'}
      </button>
      {mutation.error && (
        <p style={{ color: '#ef4444', fontSize: 13, marginTop: 12 }}>
          {mutation.error.message}
        </p>
      )}
      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <span style={{ fontSize: 13, color: '#8b93a5' }}>还没有账号？</span>
        <a
          href="#"
          style={{
            fontSize: 13,
            color: '#6b6dfc',
            marginLeft: 4,
            textDecoration: 'none',
          }}
          onClick={(e) => {
            e.preventDefault()
            onSwitchToRegister()
          }}
        >
          立即注册
        </a>
      </div>
    </form>
  )
}

function RegisterForm({
  onSwitchToLogin,
}: {
  onSwitchToLogin: () => void
}) {
  const nav = useNavigate()
  const storeLogin = useAuthStore((s) => s.login)
  const mutation = trpc.auth.register.useMutation({
    onSuccess: (data) => {
      storeLogin(data.user, data.accessToken, data.refreshToken)
      nav('/dashboard')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    mutation.mutate({
      email: fd.get('email') as string,
      username: fd.get('username') as string,
      password: fd.get('password') as string,
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            fontSize: 13,
            color: '#8b93a5',
            marginBottom: 6,
            display: 'block',
          }}
        >
          邮箱
        </label>
        <input
          name="email"
          type="email"
          className="glass-input"
          style={{ width: '100%' }}
          required
          placeholder="请输入邮箱"
        />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            fontSize: 13,
            color: '#8b93a5',
            marginBottom: 6,
            display: 'block',
          }}
        >
          用户名
        </label>
        <input
          name="username"
          className="glass-input"
          style={{ width: '100%' }}
          required
          minLength={2}
          placeholder="请输入用户名"
        />
      </div>
      <div style={{ marginBottom: 20 }}>
        <label
          style={{
            fontSize: 13,
            color: '#8b93a5',
            marginBottom: 6,
            display: 'block',
          }}
        >
          密码
        </label>
        <input
          name="password"
          type="password"
          className="glass-input"
          style={{ width: '100%' }}
          required
          minLength={6}
          placeholder="请输入密码（至少6位）"
        />
      </div>
      <button
        type="submit"
        className="btn-primary"
        style={{ width: '100%' }}
        disabled={mutation.isPending}
      >
        {mutation.isPending ? '注册中...' : '注册'}
      </button>
      {mutation.error && (
        <p style={{ color: '#ef4444', fontSize: 13, marginTop: 12 }}>
          {mutation.error.message}
        </p>
      )}
      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <span style={{ fontSize: 13, color: '#8b93a5' }}>已有账号？</span>
        <a
          href="#"
          style={{
            fontSize: 13,
            color: '#6b6dfc',
            marginLeft: 4,
            textDecoration: 'none',
          }}
          onClick={(e) => {
            e.preventDefault()
            onSwitchToLogin()
          }}
        >
          立即登录
        </a>
      </div>
    </form>
  )
}
