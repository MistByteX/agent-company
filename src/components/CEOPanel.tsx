import { useStore } from '../store';
import { Crown, MessageSquare } from 'lucide-react';

export function CEOPanel() {
  const { agents, messages, tasks } = useStore();
  
  const ceo = agents.find(a => a.role === 'CEO');
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const executingTasks = tasks.filter(t => t.status === 'executing').length;
  const blockedTasks = tasks.filter(t => t.status === 'blocked').length;

  if (!ceo) return null;

  const recentMessages = messages.slice(-5).reverse();

  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
          <Crown size={18} className="text-yellow-500" />
          CEO
        </h2>
      </div>

      <div className="p-4">
        <div className="p-4 bg-gradient-to-br from-primary to-primary-light rounded-xl text-white">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">{ceo.avatar}</span>
            <div>
              <div className="font-semibold">{ceo.name}</div>
              <div className="text-xs text-white/70">{ceo.role}</div>
            </div>
          </div>
          <div className="text-xs text-white/80">
            专长: {ceo.specialty}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${ceo.status === 'idle' ? 'bg-green-400' : 'bg-blue-400 animate-pulse-dot'}`} />
            <span className="text-xs">
              {ceo.status === 'idle' ? '空闲' : '工作中'}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <h3 className="text-sm font-medium text-gray-600 mb-2">任务概览</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">待处理</span>
            <span className="font-medium text-gray-700">{pendingTasks}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">执行中</span>
            <span className="font-medium text-blue-600">{executingTasks}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">已阻塞</span>
            <span className="font-medium text-red-600">{blockedTasks}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden border-t border-gray-100">
        <div className="p-4 pb-2">
          <h3 className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <MessageSquare size={14} />
            最近消息
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
          {recentMessages.length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-xs">
              暂无消息
            </div>
          ) : (
            recentMessages.map((msg) => (
              <div key={msg.id} className="p-2 bg-gray-50 rounded-lg text-xs">
                <div className="font-medium text-gray-700">{msg.from_name}</div>
                <div className="text-gray-500 mt-1 truncate">{msg.content}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
