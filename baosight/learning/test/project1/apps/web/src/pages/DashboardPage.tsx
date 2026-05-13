import { useState } from 'react'
import { trpc } from '../api/trpc'
import StatCard from '../components/StatCard'
import FilterBar from '../components/FilterBar'
import TicketTable from '../components/TicketTable'
import GlassPanel from '../components/GlassPanel'

export default function DashboardPage() {
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' })
  const [page, setPage] = useState(1)

  const { data: stats, isLoading: statsLoading } = trpc.ticket.stats.useQuery()
  const { data: list, isLoading: listLoading } = trpc.ticket.list.useQuery({
    status: (filters.status || undefined) as
      | 'PENDING'
      | 'IN_PROGRESS'
      | 'RESOLVED'
      | 'CLOSED'
      | undefined,
    priority: (filters.priority || undefined) as
      | 'LOW'
      | 'MEDIUM'
      | 'HIGH'
      | 'CRITICAL'
      | undefined,
    search: filters.search || undefined,
    page,
    pageSize: 20,
  })

  const totalPages = list ? Math.ceil(list.total / 20) : 0

  return (
    <div>
      {/* 统计卡片 */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        {statsLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="stat-card"
                style={{ minHeight: 120 }}
              >
                <div
                  className="skeleton"
                  style={{ width: 24, height: 24, marginBottom: 8 }}
                />
                <div
                  className="skeleton"
                  style={{ width: 80, height: 28, marginBottom: 4 }}
                />
                <div
                  className="skeleton"
                  style={{ width: 60, height: 14 }}
                />
              </div>
            ))}
          </>
        ) : (
          <>
            <StatCard
              icon="📋"
              label="今日新增"
              value={stats?.todayNew || 0}
              change="较昨日 +12%"
              up
            />
            <StatCard
              icon="⏳"
              label="待处理"
              value={stats?.pending || 0}
              change="较昨日 +8%"
              up
            />
            <StatCard
              icon="🔄"
              label="处理中"
              value={stats?.inProgress || 0}
              change="较昨日 -5%"
            />
            <StatCard
              icon="✅"
              label="已关闭"
              value={stats?.closed || 0}
              change="较昨日 +15%"
              up
            />
          </>
        )}
      </div>

      {/* 表格面板 */}
      <GlassPanel>
        <FilterBar filters={filters} onChange={setFilters} />
        {listLoading ? (
          <div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="skeleton"
                style={{ height: 48, marginBottom: 8 }}
              />
            ))}
          </div>
        ) : (
          <>
            <TicketTable tickets={list?.items || []} />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 16,
              }}
            >
              <span style={{ fontSize: 13, color: '#8b93a5' }}>
                共 {list?.total || 0} 条
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  上一页
                </button>
                <span
                  style={{
                    fontSize: 13,
                    color: '#8b93a5',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 8px',
                  }}
                >
                  第 {page} / {totalPages || 1} 页
                </span>
                <button
                  className="btn-secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  下一页
                </button>
              </div>
            </div>
          </>
        )}
      </GlassPanel>
    </div>
  )
}
