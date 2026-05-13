const labels: Record<string, string> = {
  PENDING: '待处理',
  IN_PROGRESS: '处理中',
  RESOLVED: '已解决',
  CLOSED: '已关闭',
}

const statusClass: Record<string, string> = {
  PENDING: 'status-pending',
  IN_PROGRESS: 'status-in_progress',
  RESOLVED: 'status-resolved',
  CLOSED: 'status-closed',
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`status-badge ${statusClass[status] || 'status-pending'}`}>
      {labels[status] || status}
    </span>
  )
}
