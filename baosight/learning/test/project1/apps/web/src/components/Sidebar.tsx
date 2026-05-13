import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Ticket,
  UserPlus,
  Users,
  Settings,
  Circle,
} from 'lucide-react'
import { useAuthStore } from '../stores/auth'
import Avatar from './Avatar'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/tickets', icon: Ticket, label: '工单' },
  { to: '/tickets/new', icon: UserPlus, label: '分配' },
  { to: '/admin/users', icon: Users, label: '团队', roles: ['ADMIN'] },
  { to: '/settings', icon: Settings, label: '设置' },
]

export default function Sidebar() {
  const user = useAuthStore((s) => s.user)

  return (
    <aside className="glass-sidebar w-60 h-screen flex flex-col p-4">
      <div className="flex items-center gap-3 mb-8 px-2">
        <Circle size={28} className="text-indigo-400" />
        <div>
          <div className="font-semibold text-white text-sm">FlowDesk</div>
          <div className="text-xs text-gray-500">工单管理系统</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          if (item.roles && !item.roles.includes(user?.role || '')) return null
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? 'bg-white/8 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/4'
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-white/6">
        <div className="flex items-center gap-3 px-2">
          <Avatar name={user?.username} src={user?.avatar} />
          <div>
            <div className="text-sm text-white">{user?.username}</div>
            <div className="text-xs text-gray-500">
              {user?.role === 'ADMIN'
                ? '系统管理员'
                : user?.role === 'AGENT'
                  ? '处理人'
                  : '用户'}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
