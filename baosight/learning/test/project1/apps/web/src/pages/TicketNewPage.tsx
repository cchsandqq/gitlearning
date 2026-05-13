import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { trpc } from '../api/trpc'
import GlassPanel from '../components/GlassPanel'
import AttachmentDropzone from '../components/AttachmentDropzone'
import Avatar from '../components/Avatar'

const CATEGORIES = ['设备故障', '网络问题', '软件问题', '账号权限', '其他']

export default function TicketNewPage() {
  const nav = useNavigate()
  const utils = trpc.useUtils()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [dueDate, setDueDate] = useState('')
  const [files, setFiles] = useState<File[]>([])

  const { data: assignees, isLoading: assigneesLoading } =
    trpc.ticket.suggestAssignees.useQuery()

  const createMutation = trpc.ticket.create.useMutation({
    onSuccess: (ticket) => {
      utils.ticket.list.invalidate()
      nav(`/tickets/${ticket.id}`)
    },
  })

  const handleSubmit = () => {
    if (!title.trim() || !description.trim()) return
    createMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      category: category || undefined,
      priority: priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
      dueDate: dueDate || undefined,
    })
  }

  return (
    <div>
      <h1
        style={{
          fontSize: 22,
          fontWeight: 700,
          marginBottom: 4,
          color: '#e4e7ee',
        }}
      >
        创建工单
      </h1>
      <p style={{ color: '#8b93a5', fontSize: 14, marginBottom: 24 }}>
        请填写工单信息，提交后将自动分配处理人员
      </p>

      <div style={{ display: 'flex', gap: 24 }}>
        {/* 主表单 */}
        <div style={{ flex: 2 }}>
          <GlassPanel style={{ padding: 32 }}>
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  fontSize: 13,
                  color: '#8b93a5',
                  display: 'block',
                  marginBottom: 6,
                }}
              >
                标题 <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                className="glass-input"
                style={{ width: '100%' }}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="请输入工单标题"
                maxLength={200}
              />
            </div>

            <div
              style={{ display: 'flex', gap: 16, marginBottom: 16 }}
            >
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    fontSize: 13,
                    color: '#8b93a5',
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  分类
                </label>
                <select
                  className="glass-input"
                  style={{ width: '100%' }}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">选择分类</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    fontSize: 13,
                    color: '#8b93a5',
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  优先级
                </label>
                <select
                  className="glass-input"
                  style={{ width: '100%' }}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="LOW">低</option>
                  <option value="MEDIUM">中</option>
                  <option value="HIGH">高</option>
                  <option value="CRITICAL">紧急</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    fontSize: 13,
                    color: '#8b93a5',
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  截止时间
                </label>
                <input
                  type="date"
                  className="glass-input"
                  style={{ width: '100%' }}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label
                style={{
                  fontSize: 13,
                  color: '#8b93a5',
                  display: 'block',
                  marginBottom: 6,
                }}
              >
                描述 <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <textarea
                className="glass-input"
                style={{
                  width: '100%',
                  minHeight: 160,
                  resize: 'vertical',
                }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
                placeholder="请描述问题详情..."
              />
              <div
                style={{
                  textAlign: 'right',
                  fontSize: 12,
                  color: '#8b93a5',
                  marginTop: 4,
                }}
              >
                {description.length} / 2000
              </div>
            </div>

            <AttachmentDropzone onFiles={setFiles} />
            {files.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {files.map((f, i) => (
                  <div
                    key={i}
                    style={{ fontSize: 13, color: '#c4cad4', marginBottom: 4 }}
                  >
                    {'📎'} {f.name} ({(f.size / 1024).toFixed(1)}KB)
                  </div>
                ))}
              </div>
            )}
          </GlassPanel>

          {createMutation.error && (
            <div
              className="glass-panel"
              style={{
                marginTop: 16,
                padding: '12px 20px',
                color: '#ef4444',
                fontSize: 13,
              }}
            >
              {createMutation.error.message}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              gap: 12,
              marginTop: 20,
              justifyContent: 'flex-end',
            }}
          >
            <button className="btn-secondary" onClick={() => nav(-1)}>
              取消
            </button>
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={
                createMutation.isPending || !title.trim() || !description.trim()
              }
            >
              {createMutation.isPending ? '提交中...' : '提交工单'}
            </button>
          </div>
        </div>

        {/* 右侧分配建议面板 */}
        <div style={{ flex: 1 }}>
          <GlassPanel style={{ padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>
              推荐分配
            </h3>
            {assigneesLoading ? (
              <div>
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="skeleton"
                    style={{
                      height: 48,
                      marginBottom: 12,
                      borderRadius: 10,
                    }}
                  />
                ))}
              </div>
            ) : (
              <>
                {assignees?.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 12,
                      padding: 10,
                      borderRadius: 10,
                      background: 'rgba(255,255,255,0.02)',
                    }}
                  >
                    <Avatar name={a.username} src={a.avatar} size={36} />
                    <div>
                      <div style={{ fontSize: 14, color: '#e4e7ee' }}>
                        {a.username}
                      </div>
                      <div style={{ fontSize: 12, color: '#8b93a5' }}>
                        {a.position || '工程师'} · {a.department || '技术部'}
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}

            <div
              style={{
                marginTop: 20,
                padding: 16,
                borderRadius: 10,
                background: 'rgba(255,255,255,0.02)',
              }}
            >
              <h4
                style={{
                  fontSize: 13,
                  color: '#8b93a5',
                  marginBottom: 8,
                  fontWeight: 500,
                }}
              >
                SLA 信息
              </h4>
              <div
                style={{
                  fontSize: 13,
                  color: '#c4cad4',
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                }}
              >
                <span>响应时间</span>{' '}
                <span style={{ color: '#e4e7ee' }}>2 小时内</span>
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: '#c4cad4',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>解决时间</span>{' '}
                <span style={{ color: '#e4e7ee' }}>8 小时内</span>
              </div>
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  )
}
