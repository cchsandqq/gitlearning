import { useState } from 'react'
import { trpc } from '../api/trpc'
import Avatar from './Avatar'

interface CommentSectionProps {
  ticketId: string
}

export default function CommentSection({ ticketId }: CommentSectionProps) {
  const [content, setContent] = useState('')
  const utils = trpc.useUtils()
  const { data: comments, isLoading } = trpc.comment.list.useQuery({ ticketId })
  const createMutation = trpc.comment.create.useMutation({
    onSuccess: () => {
      setContent('')
      utils.comment.list.invalidate({ ticketId })
    },
  })

  const handleSend = () => {
    if (!content.trim()) return
    createMutation.mutate({ ticketId, content: content.trim() })
  }

  return (
    <div style={{ marginTop: 24 }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>评论</h3>

      <div className="glass-panel" style={{ padding: 16, marginBottom: 16 }}>
        <textarea
          className="glass-input"
          style={{ width: '100%', minHeight: 60, resize: 'none' }}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="添加评论（按 Enter 发送，Shift + Enter 换行）"
        />
        <div style={{ textAlign: 'right', marginTop: 8 }}>
          <button
            className="btn-primary"
            onClick={handleSend}
            disabled={createMutation.isPending || !content.trim()}
          >
            {createMutation.isPending ? '发送中...' : '发送'}
          </button>
          {createMutation.error && (
            <p style={{ color: '#ef4444', fontSize: 12, marginTop: 8 }}>
              {createMutation.error.message}
            </p>
          )}
        </div>
      </div>

      {isLoading ? (
        <div>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 60, marginBottom: 12 }}
            />
          ))}
        </div>
      ) : comments && comments.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {comments.map((c) => (
            <div key={c.id} className="glass-panel" style={{ padding: 16 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 8,
                }}
              >
                <Avatar
                  name={c.author.username}
                  src={c.author.avatar}
                  size={28}
                />
                <span
                  style={{ fontSize: 14, fontWeight: 500, color: '#e4e7ee' }}
                >
                  {c.author.username}
                </span>
                <span style={{ fontSize: 12, color: '#8b93a5' }}>
                  {new Date(c.createdAt).toLocaleString('zh-CN')}
                </span>
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: '#c4cad4',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {c.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: 20,
            color: '#8b93a5',
            fontSize: 13,
          }}
        >
          暂无评论
        </div>
      )}
    </div>
  )
}
