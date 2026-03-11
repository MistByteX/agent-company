import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, CheckCircle, AlertTriangle, Users, ArrowRight, Clock, FileText, ChevronRight } from 'lucide-react';
import { useStore } from '../store';
import type { Task } from '../types';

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
  analyzing: 'bg-purple-100 text-purple-700',
  executing: 'bg-blue-100 text-blue-700',
  reviewing: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  blocked: 'bg-red-100 text-red-700',
};

export function TaskPanel() {
  const {
    tasks,
    agents,
    selectedTaskId,
    isProcessing,
    analyzeTask,
    executeSubtask,
    handleIssue,
    checkCompletion,
    selectTask,
    loadTasks,
  } = useStore();

  const [autoPlay, setAutoPlay] = useState(false);

  const filteredTasks = tasks.filter(t => t.status !== 'completed');

  const task = tasks.find(t => t.id === selectedTaskId);
  const selectedTaskFromList = filteredTasks.find(t => t.id === selectedTaskId);

  const getAgentById = (id: string) => agents.find(a => a.id === id);

  const processTask = useCallback(async (currentTask: Task) => {
    if (!currentTask || isProcessing) return;

    if (currentTask.status === 'pending') {
      await analyzeTask(currentTask.id);
      return;
    }

    if (currentTask.status === 'executing') {
      const pendingSubtasks = currentTask.subtasks.filter(s => 
        s.status === 'assigned' || s.status === 'in_progress'
      );

      for (const subtask of pendingSubtasks) {
        if (subtask.status === 'assigned') {
          await executeSubtask(subtask.id, currentTask.id);
          await loadTasks();
          
          const updatedTask = tasks.find(t => t.id === currentTask.id);
          const updatedSubtask = updatedTask?.subtasks.find(s => s.id === subtask.id);
          
          if (updatedSubtask?.status === 'blocked' && updatedSubtask.issue) {
            if (autoPlay) {
              await handleIssue(subtask.id, currentTask.id, '直接解决问题后继续执行');
              await loadTasks();
            }
            return;
          }
        }
      }

      await checkCompletion(currentTask.id);
    }
  }, [isProcessing, autoPlay, analyzeTask, executeSubtask, handleIssue, checkCompletion, loadTasks, tasks]);

  useEffect(() => {
    if (autoPlay && task && !isProcessing) {
      const timer = setTimeout(() => {
        processTask(task);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [autoPlay, isProcessing, processTask, task]);

  useEffect(() => {
    if (!selectedTaskId && filteredTasks.length > 0) {
      selectTask(filteredTasks[0].id);
    }
  }, [filteredTasks, selectedTaskId, selectTask]);

  const displayTask = selectedTaskFromList || task;

  return (
    <div className="flex-1 flex flex-col bg-bg overflow-hidden">
      <div className="flex-1 flex overflow-hidden">
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <FileText size={16} />
              任务列表
            </h3>
            <div className="text-xs text-gray-500 mt-1">
              {filteredTasks.length} 个任务
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                暂无任务
              </div>
            ) : (
              <div className="space-y-1">
                {filteredTasks.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => selectTask(t.id)}
                    className={`w-full p-3 rounded-lg text-left transition-all ${
                      selectedTaskId === t.id
                        ? 'bg-primary/10 border border-primary/30'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-medium text-sm text-gray-800 line-clamp-2 flex-1">
                        {t.title}
                      </h4>
                      <ChevronRight size={14} className="text-gray-400 flex-shrink-0 mt-0.5" />
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${statusColors[t.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-600'}`}>
                        {statusLabels[t.status as keyof typeof statusLabels] || t.status}
                      </span>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${priorityColors[t.priority as keyof typeof priorityColors] || 'bg-gray-100 text-gray-600'}`}>
                        {t.priority === 'high' ? '高' : t.priority === 'medium' ? '中' : '低'}
                      </span>
                    </div>
                    {t.subtasks.length > 0 && (
                      <div className="mt-2 text-xs text-gray-400 flex items-center gap-1">
                        <Users size={12} />
                        {t.subtasks.filter(s => s.status === 'completed').length}/{t.subtasks.length} 子任务
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!displayTask ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText size={40} className="text-gray-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-600 mb-2">选择任务</h2>
                <p className="text-gray-400">从左侧选择一个任务查看详情</p>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">{displayTask.title}</h2>
                    <p className="text-gray-500 text-sm">{displayTask.description || '暂无描述'}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => setAutoPlay(!autoPlay)}
                      disabled={displayTask.status === 'completed' || isProcessing}
                      className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-2 transition-colors text-sm ${
                        autoPlay 
                          ? 'bg-warning text-white' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {autoPlay ? <Pause size={14} /> : <Play size={14} />}
                      {autoPlay ? '暂停' : '自动'}
                    </button>
                    {!autoPlay && displayTask.status !== 'completed' && (
                      <button
                        onClick={() => processTask(displayTask)}
                        disabled={isProcessing}
                        className="px-4 py-1.5 bg-primary text-white rounded-lg font-medium flex items-center gap-2 hover:bg-primary-light transition-colors disabled:opacity-50 text-sm"
                      >
                        <ArrowRight size={14} />
                        {displayTask.status === 'pending' ? '开始分析' : '执行下一步'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <span className={`px-2 py-1 rounded ${
                    displayTask.status === 'completed' ? 'bg-green-100 text-green-700' :
                    displayTask.status === 'executing' ? 'bg-blue-100 text-blue-700' :
                    displayTask.status === 'analyzing' ? 'bg-purple-100 text-purple-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {statusLabels[displayTask.status as keyof typeof statusLabels] || displayTask.status}
                  </span>
                  <span className="text-gray-400">
                    优先级: {displayTask.priority === 'high' ? '高' : displayTask.priority === 'medium' ? '中' : '低'}
                  </span>
                  <span className="text-gray-400 flex items-center gap-1">
                    <Clock size={14} />
                    {new Date(parseInt(displayTask.created_at) * 1000).toLocaleString('zh-CN')}
                  </span>
                </div>
              </div>

              {displayTask.subtasks.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Users size={18} />
                    子任务 ({displayTask.subtasks.filter(s => s.status === 'completed').length}/{displayTask.subtasks.length})
                  </h3>
                  
                  <div className="space-y-3">
                    {displayTask.subtasks.map((subtask) => {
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
                              {subtask.status === 'completed' ? (
                                <CheckCircle size={16} className="text-green-500 mt-0.5" />
                              ) : subtask.status === 'blocked' ? (
                                <AlertTriangle size={16} className="text-red-500 mt-0.5" />
                              ) : subtask.status === 'in_progress' ? (
                                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mt-0.5" />
                              ) : (
                                <div className="w-4 h-4 border-2 border-gray-300 rounded-full mt-0.5" />
                              )}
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
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
