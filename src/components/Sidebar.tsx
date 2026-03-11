import { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { useStore } from '../store';

interface SidebarProps {
  onNewTask: () => void;
}

const priorityColors = {
  low: 'bg-blue-100 text-blue-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-red-100 text-red-700',
};

const statusLabels = {
  pending: '待处理',
  analyzing: '分析中',
  executing: '执行中',
  reviewing: '审核中',
  completed: '已完成',
  blocked: '已阻塞',
};

const statusColors = {
  pending: 'bg-gray-100 text-gray-600',
  analyzing: 'bg-blue-100 text-blue-700',
  executing: 'bg-green-100 text-green-700',
  reviewing: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  blocked: 'bg-red-100 text-red-700',
};

export function Sidebar({ onNewTask }: SidebarProps) {
  const { tasks, selectedTaskId, selectTask } = useStore();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredTasks = tasks.filter(task => {
    if (filter !== 'all' && task.status !== filter) return false;
    if (search && !task.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <aside className="w-60 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-100">
        <button
          onClick={onNewTask}
          className="w-full py-2.5 bg-primary hover:bg-primary-light text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Plus size={18} />
          新建任务
        </button>
      </div>

      <div className="p-3 border-b border-gray-100">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="搜索任务..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>
      </div>

      <div className="px-3 py-2 border-b border-gray-100">
        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
          <Filter size={12} />
          状态筛选
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:border-primary"
        >
          <option value="all">全部</option>
          <option value="pending">待处理</option>
          <option value="analyzing">分析中</option>
          <option value="executing">执行中</option>
          <option value="completed">已完成</option>
          <option value="blocked">已阻塞</option>
        </select>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            暂无任务
          </div>
        ) : (
          <div className="space-y-1">
            {filteredTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => selectTask(task.id)}
                className={`w-full p-3 rounded-lg text-left transition-all ${
                  selectedTaskId === task.id
                    ? 'bg-primary/10 border border-primary/30'
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-medium text-sm text-gray-800 line-clamp-2">
                    {task.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${statusColors[task.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-600'}`}>
                    {statusLabels[task.status as keyof typeof statusLabels] || task.status}
                  </span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${priorityColors[task.priority as keyof typeof priorityColors] || 'bg-gray-100 text-gray-600'}`}>
                    {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                  </span>
                </div>
                {task.subtasks.length > 0 && (
                  <div className="mt-2 text-xs text-gray-400">
                    {task.subtasks.filter(s => s.status === 'completed').length}/{task.subtasks.length} 子任务
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
