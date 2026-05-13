import { Search, X } from 'lucide-react'

interface Filters {
  status: string
  priority: string
  search: string
}

interface FilterBarProps {
  filters: Filters
  onChange: (f: Filters) => void
}

export default function FilterBar({ filters, onChange }: FilterBarProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        marginBottom: 20,
        flexWrap: 'wrap',
      }}
    >
      <select
        className="glass-input"
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        <option value="">状态</option>
        <option value="PENDING">待处理</option>
        <option value="IN_PROGRESS">处理中</option>
        <option value="RESOLVED">已解决</option>
        <option value="CLOSED">已关闭</option>
      </select>
      <select
        className="glass-input"
        value={filters.priority}
        onChange={(e) => onChange({ ...filters, priority: e.target.value })}
      >
        <option value="">优先级</option>
        <option value="LOW">低</option>
        <option value="MEDIUM">中</option>
        <option value="HIGH">高</option>
        <option value="CRITICAL">紧急</option>
      </select>
      <button
        className="btn-secondary"
        onClick={() => onChange({ status: '', priority: '', search: '' })}
        style={{ display: 'flex', alignItems: 'center', gap: 6 }}
      >
        <X size={14} /> 重置
      </button>
      <div
        style={{
          flex: 1,
          maxWidth: 300,
          marginLeft: 'auto',
          position: 'relative',
        }}
      >
        <Search
          size={14}
          style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#8b93a5',
          }}
        />
        <input
          className="glass-input"
          style={{ width: '100%', paddingLeft: 36 }}
          placeholder="搜索工单..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
      </div>
    </div>
  )
}
