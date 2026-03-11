import { useEffect, useState, useCallback } from 'react';
import { Play, Pause, CheckCircle, AlertTriangle, MessageSquare, Users, ArrowRight } from 'lucide-react';
import { useStore } from '../store';

export function MainPanel() {
  const {
    tasks,
    agents,
    messages,
    selectedTaskId,
    isProcessing,
    analyzeTask,
    executeSubtask,
    handleIssue,
    checkCompletion,
    loadTasks,
  } = useStore();

  const task = tasks.find(t => t.id === selectedTaskId);
  const [autoPlay, setAutoPlay] = useState(false);

  const getAgentById = (id: string) => agents.find(a => a.id === id);

  const processTask = useCallback(async () => {
    if (!task || isProcessing) return;

    if (task.status === 'pending') {
      await analyzeTask(task.id);
      return;
    }

    if (task.status === 'executing') {
      const pendingSubtasks = task.subtasks.filter(s => 
        s.status === 'assigned' || s.status === 'in_progress'
      );

      for (const subtask of pendingSubtasks) {
        if (subtask.status === 'assigned') {
          await executeSubtask(subtask.id, task.id);
          await loadTasks();
          
          const updatedTask = tasks.find(t => t.id === task.id);
          const updatedSubtask = updatedTask?.subtasks.find(s => s.id === subtask.id);
          
          if (updatedSubtask?.status === 'blocked' && updatedSubtask.issue) {
            if (autoPlay) {
              await handleIssue(subtask.id, task.id, '直接解决问题后继续执行');
              await loadTasks();
            }
            return;
          }
        }
      }

      await checkCompletion(task.id);
    }
  }, [task, isProcessing, autoPlay, analyzeTask, executeSubtask, handleIssue, checkCompletion, loadTasks, tasks]);

  useEffect(() => {
    if (autoPlay && task && !isProcessing) {
      const timer = setTimeout(() => {
        processTask();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [autoPlay, isProcessing, processTask, task]);

  if (!task) {
    return (
      <main className="flex-1 bg-bg p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users size={40} className="text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-600 mb-2">欢迎使用 Agent Company</h2>
          <p className="text-gray-400 max-w-md">
            在左侧创建新任务，CEO Agent 将分析并拆分子任务，然后分配给员工执行
          </p>
        </div>
      </main>
    );
  }

  const getSubtaskStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={16} className="text-green-500" />;
      case 'blocked':
        return <AlertTriangle size={16} className="text-red-500" />;
      case 'in_progress':
        return <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />;
      default:
        return <div className="w-4 h-4 border-2 border-gray-300 rounded-full" />;
    }
  };

  return (
    <main className="flex-1 bg-bg p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1">{task.title}</h2>
              <p className="text-gray-500 text-sm">{task.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAutoPlay(!autoPlay)}
                disabled={task.status === 'completed' || isProcessing}
                className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors ${
                  autoPlay 
                    ? 'bg-warning text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {autoPlay ? <Pause size={16} /> : <Play size={16} />}
                {autoPlay ? '暂停' : '自动执行'}
              </button>
              {!autoPlay && task.status !== 'completed' && (
                <button
                  onClick={processTask}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-primary text-white rounded-lg font-medium flex items-center gap-2 hover:bg-primary-light transition-colors disabled:opacity-50"
                >
                  <ArrowRight size={16} />
                  {task.status === 'pending' ? '开始分析' : '执行下一步'}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className={`px-2 py-1 rounded ${
              task.status === 'completed' ? 'bg-green-100 text-green-700' :
              task.status === 'executing' ? 'bg-blue-100 text-blue-700' :
              task.status === 'analyzing' ? 'bg-purple-100 text-purple-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {task.status === 'pending' ? '待处理' :
               task.status === 'analyzing' ? '分析中' :
               task.status === 'executing' ? '执行中' :
               task.status === 'completed' ? '已完成' : task.status}
            </span>
            <span className="text-gray-400">
              优先级: {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
            </span>
          </div>
        </div>

        {task.subtasks.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Users size={18} />
              子任务 ({task.subtasks.filter(s => s.status === 'completed').length}/{task.subtasks.length})
            </h3>
            
            <div className="space-y-3">
              {task.subtasks.map((subtask) => {
                const agent = getAgentById(subtask.assigned_to);
                return (
                  <div
                    key={subtask.id}
                    className={`p-4 rounded-lg border transition-all ${
                      subtask.status === 'completed' ? 'bg-green-50 border-green-200' :
                      subtask.status === 'blocked' ? 'bg-red-50 border-red-200' :
                      subtask.status === 'in_progress' ? 'bg-blue-50 border-blue-200' :
                      'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        {getSubtaskStatusIcon(subtask.status)}
                        <div>
                          <h4 className="font-medium text-gray-800">{subtask.title}</h4>
                          <p className="text-sm text-gray-500 mt-1">{subtask.description}</p>
                          {agent && (
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-lg">{agent.avatar}</span>
                              <span className="text-sm text-gray-600">{agent.name}</span>
                              <span className="text-xs text-gray-400">• {agent.specialty}</span>
                            </div>
                          )}
                          {subtask.issue && (
                            <div className="mt-2 p-2 bg-red-100 rounded text-sm text-red-700 flex items-center gap-2">
                              <AlertTriangle size={14} />
                              {subtask.issue}
                            </div>
                          )}
                          {subtask.result && (
                            <div className="mt-2 p-2 bg-green-100 rounded text-sm text-green-700 flex items-center gap-2">
                              <CheckCircle size={14} />
                              {subtask.result}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded ${
                        subtask.status === 'completed' ? 'bg-green-200 text-green-700' :
                        subtask.status === 'blocked' ? 'bg-red-200 text-red-700' :
                        subtask.status === 'in_progress' ? 'bg-blue-200 text-blue-700' :
                        'bg-gray-200 text-gray-600'
                      }`}>
                        {subtask.status === 'pending' ? '待分配' :
                         subtask.status === 'assigned' ? '已分配' :
                         subtask.status === 'in_progress' ? '执行中' :
                         subtask.status === 'completed' ? '已完成' :
                         subtask.status === 'blocked' ? '已阻塞' : subtask.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {messages.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <MessageSquare size={18} />
              消息流
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {messages.slice(-10).map((msg) => (
                <div key={msg.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="text-lg">{agents.find(a => a.id === msg.from)?.avatar || '👤'}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-800">{msg.from_name}</span>
                      <span className="text-xs text-gray-400">→ {msg.to === 'all' ? '全员' : agents.find(a => a.id === msg.to)?.name || msg.to}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
