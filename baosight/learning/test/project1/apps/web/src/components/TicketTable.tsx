import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import PriorityDot from './PriorityDot'
import Avatar from './Avatar'

interface Ticket {
  id: string
  title: string
  status: string
  priority: string
  creator?: { username: string; avatar?: string | null } | null
  assignee?: { username: string; avatar?: string | null } | null
  createdAt: string
}

interface TicketTableProps {
  tickets: Ticket[]
}

export default function TicketTable({ tickets }: TicketTableProps) {
  const nav = useNavigate()

  if (tickets.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#8b93a5',
          fontSize: 14,
        }}
      >
        暂无工单
      </div>
    )
  }

  return (
    <table className="glass-table">
      <thead>
        <tr>
          <th>工单编号</th>
          <th>标题</th>
          <th>状态</th>
          <th>优先级</th>
          <th>请求人</th>
          <th>分配人</th>
          <th>创建时间</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map((t) => (
          <tr
            key={t.id}
            onClick={() => nav(`/tickets/${t.id}`)}
            style={{ cursor: 'pointer' }}
          >
            <td
              style={{
                fontFamily: 'monospace',
                fontSize: 13,
                color: '#6b6dfc',
              }}
            >
              WO-{t.id.slice(-4)}
            </td>
            <td>{t.title}</td>
            <td>
              <StatusBadge status={t.status} />
            </td>
            <td>
              <PriorityDot priority={t.priority} />
            </td>
            <td>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar
                  name={t.creator?.username}
                  src={t.creator?.avatar}
                  size={24}
                />
                <span>{t.creator?.username || '未知'}</span>
              </div>
            </td>
            <td>
              {t.assignee ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar
                    name={t.assignee.username}
                    src={t.assignee.avatar}
                    size={24}
                  />
                  <span>{t.assignee.username}</span>
                </div>
              ) : (
                <span style={{ color: '#8b93a5' }}>未分配</span>
              )}
            </td>
            <td style={{ fontSize: 13, color: '#8b93a5' }}>
              {new Date(t.createdAt).toLocaleDateString('zh-CN')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
