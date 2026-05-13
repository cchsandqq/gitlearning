import { trpc } from '../api/trpc'
import GlassPanel from '../components/GlassPanel'
import Avatar from '../components/Avatar'

const ROLE_MAP: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  ADMIN: {
    label: '管理员',
    bg: 'rgba(107,109,252,0.15)',
    color: '#6b6dfc',
  },
  AGENT: {
    label: '处理人',
    bg: 'rgba(34,197,94,0.15)',
    color: '#22c55e',
  },
  USER: {
    label: '用户',
    bg: 'rgba(139,150,170,0.15)',
    color: '#8b96aa',
  },
}

export default function AdminUsersPage() {
  const utils = trpc.useUtils()
  const { data: users, isLoading, error } = trpc.user.list.useQuery()
  const updateRole = trpc.user.updateRole.useMutation({
    onSuccess: () => utils.user.list.invalidate(),
  })

  return (
    <GlassPanel style={{ padding: 24 }}>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>
        用户管理
      </h2>

      {error ? (
        <div
          style={{
            textAlign: 'center',
            padding: 40,
            color: '#ef4444',
            fontSize: 14,
          }}
        >
          加载失败：{error.message}
        </div>
      ) : isLoading ? (
        <div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 48, marginBottom: 8 }}
            />
          ))}
        </div>
      ) : users && users.length > 0 ? (
        <table className="glass-table">
          <thead>
            <tr>
              <th>用户</th>
              <th>邮箱</th>
              <th>角色</th>
              <th>岗位/部门</th>
              <th>注册时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const roleInfo = ROLE_MAP[u.role] || ROLE_MAP.USER
              return (
                <tr key={u.id}>
                  <td>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <Avatar name={u.username} src={u.avatar} size={28} />
                      <span>{u.username}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{u.email}</td>
                  <td>
                    <span
                      style={{
                        fontSize: 12,
                        padding: '3px 10px',
                        borderRadius: 999,
                        fontWeight: 500,
                        background: roleInfo.bg,
                        color: roleInfo.color,
                      }}
                    >
                      {roleInfo.label}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, color: '#8b93a5' }}>
                    {u.position || '-'} / {u.department || '-'}
                  </td>
                  <td style={{ fontSize: 13, color: '#8b93a5' }}>
                    {new Date(u.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td>
                    <select
                      className="glass-input"
                      value={u.role}
                      onChange={(e) =>
                        updateRole.mutate({
                          userId: u.id,
                          role: e.target.value as 'ADMIN' | 'AGENT' | 'USER',
                        })
                      }
                      disabled={updateRole.isPending}
                      style={{ fontSize: 12, padding: '4px 8px' }}
                    >
                      <option value="USER">用户</option>
                      <option value="AGENT">处理人</option>
                      <option value="ADMIN">管理员</option>
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: 40,
            color: '#8b93a5',
            fontSize: 14,
          }}
        >
          暂无用户数据
        </div>
      )}

      {updateRole.error && (
        <p
          style={{
            color: '#ef4444',
            fontSize: 13,
            marginTop: 12,
          }}
        >
          操作失败：{updateRole.error.message}
        </p>
      )}
    </GlassPanel>
  )
}
