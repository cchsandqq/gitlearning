interface StatCardProps {
  icon: string
  label: string
  value: number
  change: string
  up?: boolean
}

export default function StatCard({ icon, label, value, change, up }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`stat-change ${up ? 'stat-up' : 'stat-down'}`}>{change}</div>
    </div>
  )
}
