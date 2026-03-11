import { useStore } from '../store';
import { Users } from 'lucide-react';

export function EmployeesPanel() {
  const { agents, tasks } = useStore();
  
  const employees = agents.filter(a => a.role === 'Employee');

  const getEmployeeTaskCount = (agentId: string) => {
    return tasks.filter(t => 
      t.subtasks.some(s => s.assigned_to === agentId && s.status === 'in_progress')
    ).length;
  };

  const getEmployeeStatus = (agent: typeof employees[0]) => {
    if (agent.status === 'working') return '工作中';
    if (agent.status === 'thinking') return '思考中';
    return '空闲';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working':
        return 'bg-blue-500';
      case 'thinking':
        return 'bg-purple-500 animate-pulse-dot';
      default:
        return 'bg-green-500';
    }
  };

  return (
    <aside className="w-64 bg-white border-l border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
          <Users size={18} className="text-primary" />
          员工团队
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {employees.map((emp) => (
          <div 
            key={emp.id} 
            className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <span className="text-2xl">{emp.avatar}</span>
                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(emp.status)}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-800">{emp.name}</div>
                <div className="text-xs text-gray-500 truncate">{emp.specialty}</div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-gray-500">
                {getEmployeeStatus(emp)}
              </span>
              {getEmployeeTaskCount(emp.id) > 0 && (
                <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded">
                  {getEmployeeTaskCount(emp.id)} 任务
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <div className="text-xs text-gray-500 text-center">
          共 {employees.length} 名员工 • {employees.filter(e => e.status === 'idle').length} 空闲
        </div>
      </div>
    </aside>
  );
}
