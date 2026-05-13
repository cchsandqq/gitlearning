import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MoreVertical, Download } from 'lucide-react'
import { trpc } from '../api/trpc'
import { useAuthStore } from '../stores/auth'
import GlassPanel from '../components/GlassPanel'
import StatusBadge from '../components/StatusBadge'
import PriorityDot from '../components/PriorityDot'
import StatusProgress from '../components/StatusProgress'
import Avatar from '../components/Avatar'
import CommentSection from '../components/CommentSection'

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const user = useAuthStore((s) => s.user)
  const utils = trpc.useUtils()

  const { data: ticket, isLoading } = trpc.ticket.byId.useQuery({ id: id! })

  const updateMutation = trpc.ticket.update.useMutation({
    onSuccess: () => utils.ticket.byId.invalidate({ id: id! }),
  })

  if (isLoading) {
    return (
      <div className="glass-panel" style={{ padding: 40 }}>
        <div className="skeleton" style={{ height: 24, width: 300, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 200, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 100 }} />
      </div>
    )
  }

  if (!ticket) {
    return (
      <div
        className="glass-panel"
        style={{ padding: 40, textAlign: 'center', color: '#8b93a5' }}
      >
        工单不存在
      </div>
    )
  }

  const isAdmin = user?.role === 'ADMIN'
  const isAssignee = ticket.assigneeId === user?.id
  const isCreator = ticket.creatorId === user?.id
  const canManage = isAdmin || isAssignee
  const canClose = ticket.status === 'RESOLVED' && (isAdmin || isCreator)

  const getNextStatus = (): string | undefined => {
    const transitions: Record<string, string> = {
      PENDING: 'IN_PROGRESS',
      IN_PROGRESS: 'RESOLVED',
      RESOLVED: 'CLOSED',
    }
    return transitions[ticket.status]
  }

  return (
    <div style={{ display: 'flex', gap: 24 }}>
      {/* 主内容区 */}
      <div style={{ flex: 2, minWidth: 0 }}>
        {/* 顶部导航 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <button
            onClick={() => nav(-1)}
            style={{
              background: 'none',
              border: 'none',
              color: '#8b93a5',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <h1
            style={{
              fontSize: 18,
              fontWeight: 600,
              flex: 1,
              display: 'flex',
              alignItems: 'baseline',
              gap: 8,
            }}
          >
            <span
              style={{
                fontFamily: 'monospace',
                color: '#6b6dfc',
                fontSize: 14,
              }}
            >
              WO-{ticket.id.slice(-4)}
            </span>
            <span>{ticket.title}</span>
          </h1>
          <StatusBadge status={ticket.status} />
          <button
            style={{
              background: 'none',
              border: 'none',
              color: '#8b93a5',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <MoreVertical size={18} />
          </button>
        </div>

        {/* 元信息 */}
        <div
          style={{
            display: 'flex',
            gap: 24,
            fontSize: 13,
            color: '#8b93a5',
            marginBottom: 12,
            flexWrap: 'wrap',
          }}
        >
          <span>创建人：{ticket.creator?.username || '未知'}</span>
          <span>
            创建时间：
            {new Date(ticket.createdAt).toLocaleString('zh-CN')}
          </span>
          <span>分类：{ticket.category}</span>
          <span>
            优先级：
            <PriorityDot priority={ticket.priority} />
          </span>
        </div>

        {/* 状态步骤条 */}
        <StatusProgress current={ticket.status} />

        {/* 问题描述 */}
        <GlassPanel style={{ padding: 20, marginBottom: 16 }}>
          <h3
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#8b93a5',
              marginBottom: 8,
            }}
          >
            问题描述
          </h3>
          <p
            style={{
              fontSize: 14,
              color: '#c4cad4',
              lineHeight: 1.7,
              whiteSpace: 'pre-wrap',
            }}
          >
            {ticket.description}
          </p>
        </GlassPanel>

        {/* 附件 */}
        {ticket.attachments && ticket.attachments.length > 0 && (
          <GlassPanel style={{ padding: 20, marginBottom: 16 }}>
            <h3
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: '#8b93a5',
                marginBottom: 12,
              }}
            >
              附件 ({ticket.attachments.length})
            </h3>
            {ticket.attachments.map((a) => (
              <div
                key={a.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                <span style={{ fontSize: 20 }}>
                  {a.mimetype.startsWith('image') ? '🖼' : '📄'}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      color: '#c4cad4',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {a.filename}
                  </div>
                  <div style={{ fontSize: 12, color: '#8b93a5' }}>
                    {(a.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <a
                  href={a.path}
                  download
                  style={{ color: '#6b6dfc', textDecoration: 'none' }}
                >
                  <Download size={16} />
                </a>
              </div>
            ))}
          </GlassPanel>
        )}

        {/* 评论 */}
        <CommentSection ticketId={ticket.id} />
      </div>

      {/* 右侧信息栏 */}
      <div style={{ flex: 1, minWidth: 280 }}>
        <GlassPanel style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>
            工单信息
          </h3>

          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: 12,
                color: '#8b93a5',
                marginBottom: 4,
              }}
            >
              分配人
            </div>
            {ticket.assignee ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar
                  name={ticket.assignee.username}
                  src={ticket.assignee.avatar}
                  size={28}
                />
                <span style={{ fontSize: 14, color: '#e4e7ee' }}>
                  {ticket.assignee.username}
                </span>
              </div>
            ) : (
              <span style={{ fontSize: 14, color: '#8b93a5' }}>未分配</span>
            )}
          </div>

          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: 12,
                color: '#8b93a5',
                marginBottom: 4,
              }}
            >
              截止时间
            </div>
            <div style={{ fontSize: 14, color: '#e4e7ee' }}>
              {ticket.dueDate
                ? new Date(ticket.dueDate).toLocaleDateString('zh-CN')
                : '未设定'}
            </div>
          </div>

          <div
            style={{
              marginBottom: 16,
              padding: 12,
              borderRadius: 10,
              background: 'rgba(255,255,255,0.02)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                marginBottom: 4,
              }}
            >
              <span style={{ color: '#8b93a5' }}>响应 SLA</span>
              <span style={{ color: '#e4e7ee' }}>2 小时</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
              }}
            >
              <span style={{ color: '#8b93a5' }}>解决 SLA</span>
              <span style={{ color: '#e4e7ee' }}>8 小时</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {canManage && getNextStatus() && (
              <button
                className="btn-primary"
                style={{ width: '100%' }}
                disabled={updateMutation.isPending}
                onClick={() =>
                  updateMutation.mutate({
                    id: ticket.id,
                    status: getNextStatus() as
                      | 'PENDING'
                      | 'IN_PROGRESS'
                      | 'RESOLVED'
                      | 'CLOSED',
                  })
                }
              >
                {updateMutation.isPending
                  ? '处理中...'
                  : ticket.status === 'PENDING'
                    ? '开始处理'
                    : ticket.status === 'IN_PROGRESS'
                      ? '标记已解决'
                      : '关闭工单'}
              </button>
            )}
            {isAdmin && (
              <button
                className="btn-secondary"
                style={{ width: '100%' }}
                disabled={updateMutation.isPending}
              >
                指派工单
              </button>
            )}
            {canClose && (
              <button
                className="btn-danger"
                style={{ width: '100%' }}
                disabled={updateMutation.isPending}
                onClick={() =>
                  updateMutation.mutate({ id: ticket.id, status: 'CLOSED' })
                }
              >
                关闭工单
              </button>
            )}
          </div>

          {updateMutation.error && (
            <p
              style={{
                color: '#ef4444',
                fontSize: 12,
                marginTop: 12,
              }}
            >
              {updateMutation.error.message}
            </p>
          )}
        </GlassPanel>
      </div>
    </div>
  )
}
