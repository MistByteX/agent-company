import { useStore } from '../store';
import { User, Activity, FileText, Clock } from 'lucide-react';

export function RightPanel() {
  const { agents, logs, tasks } = useStore();

  const ceo = agents.find(a => a.role === 'CEO');
  const employees = agents.filter(a => a.role === 'Employee');

  const formatTime = (timestamp: string) => {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'success':
        return 'text-green-600 bg-green-50';
      case 'warning':
        return 'text-orange-600 bg-orange-50';
      case 'error':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <aside className="w-80 bg-white border-l border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
          <User size={18} />
          Agent 团队
        </h2>
      </div>

      <div className="p-4 border-b border-gray-100">
        {ceo && (
          <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{ceo.avatar}</span>
              <div>
                <div className="font-medium text-gray-800">{ceo.name}</div>
                <div className="text-xs text-gray-500">{ceo.role}</div>
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500">
              专长: {ceo.specialty}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${ceo.status === 'idle' ? 'bg-green-500' : 'bg-blue-500 animate-pulse-dot'}`} />
              <span className="text-xs text-gray-500">
                {ceo.status === 'idle' ? '空闲' : '工作中'}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
          <Activity size={14} />
          员工 ({employees.filter(e => e.status === 'idle').length}/{employees.length} 空闲)
        </h3>
        <div className="space-y-2">
          {employees.map((emp) => (
            <div key={emp.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
              <span className="text-xl">{emp.avatar}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-gray-800">{emp.name}</div>
                <div className="text-xs text-gray-400 truncate">{emp.specialty}</div>
              </div>
              <span className={`w-2 h-2 rounded-full ${
                emp.status === 'idle' ? 'bg-green-500' :
                emp.status === 'working' ? 'bg-blue-500 animate-pulse-dot' :
                'bg-gray-300'
              }`} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <FileText size={16} />
            执行日志
          </h3>
          <span className="text-xs text-gray-400">{logs.length} 条</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {logs.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              暂无日志
            </div>
          ) : (
            logs.slice().reverse().slice(0, 50).map((log) => (
              <div
                key={log.id}
                className={`p-2 rounded-lg text-sm animate-fade-in ${getLogLevelColor(log.level)}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Clock size={12} className="text-gray-400" />
                  <span className="text-xs text-gray-500">{formatTime(log.timestamp)}</span>
                </div>
                <div className="font-medium text-gray-700">{log.agent}</div>
                <div className="text-gray-600 mt-1">{log.content}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <div className="text-xs text-gray-500 text-center">
          共 {tasks.length} 个任务 • {tasks.filter(t => t.status === 'completed').length} 已完成
        </div>
      </div>
    </aside>
  );
}
