import { Search, Bell, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Header() {
  const nav = useNavigate()

  return (
    <header className="h-16 flex items-center gap-4 px-6">
      <div className="relative flex-1 max-w-md">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
        <input
          className="glass-input w-full pl-10"
          placeholder="搜索工单编号、标题、请求人..."
        />
      </div>
      <button className="p-2 rounded-lg hover:bg-white/5 text-gray-400">
        <Bell size={20} />
      </button>
      <button
        onClick={() => nav('/tickets/new')}
        className="btn-primary flex items-center gap-2"
      >
        <Plus size={16} />
        <span>创建工单</span>
      </button>
    </header>
  )
}
