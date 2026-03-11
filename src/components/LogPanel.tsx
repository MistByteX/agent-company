import { useStore } from '../store';
import { Activity, Clock, Trash2 } from 'lucide-react';

export function LogPanel() {
  const { logs, clearLogs } = useStore();

  const formatTime = (timestamp: string) => {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'success':
        return 'text-green-600 bg-green-50 border-green-100';
      case 'warning':
        return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'error':
        return 'text-red-600 bg-red-50 border-red-100';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-100';
    }
  };

  return (
    <div className="h-48 bg-white border-t border-gray-200 flex flex-col">
      <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-gray-500" />
          <span className="text-sm font-medium text-gray-700">执行日志</span>
          <span className="text-xs text-gray-400">({logs.length})</span>
        </div>
        <button
          onClick={clearLogs}
          className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
        >
          <Trash2 size={12} />
          清空
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {logs.length === 0 ? (
          <div className="text-center py-4 text-gray-400 text-xs">
            暂无日志
          </div>
        ) : (
          logs.slice().reverse().slice(0, 30).map((log) => (
            <div
              key={log.id}
              className={`px-3 py-1.5 rounded-lg text-xs border animate-fade-in ${getLogLevelColor(log.level)}`}
            >
              <div className="flex items-center gap-2">
                <Clock size={10} className="text-gray-400 flex-shrink-0" />
                <span className="text-gray-500">{formatTime(log.timestamp)}</span>
                <span className="font-medium">{log.agent}</span>
              </div>
              <div className="mt-0.5 ml-14 text-gray-700">{log.content}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
