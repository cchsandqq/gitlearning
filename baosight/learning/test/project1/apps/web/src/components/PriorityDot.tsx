const labels: Record<string, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
  CRITICAL: '紧急',
}

const dotClass: Record<string, string> = {
  LOW: 'priority-low',
  MEDIUM: 'priority-medium',
  HIGH: 'priority-high',
  CRITICAL: 'priority-critical',
}

export default function PriorityDot({ priority }: { priority: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span className={`priority-dot ${dotClass[priority] || 'priority-medium'}`} />
      <span style={{ fontSize: 13, color: '#c4cad4' }}>{labels[priority] || priority}</span>
    </span>
  )
}
