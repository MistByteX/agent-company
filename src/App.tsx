import { useEffect, useState } from 'react';
import { useStore } from './store';
import { Header } from './components/Header';
import { CEOPanel } from './components/CEOPanel';
import { EmployeesPanel } from './components/EmployeesPanel';
import { TaskPanel } from './components/TaskPanel';
import { LogPanel } from './components/LogPanel';
import { TaskModal } from './components/TaskModal';

function App() {
  const { loadAgents, loadTasks, loadLogs, tasks } = useStore();
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadAgents();
    loadTasks();
    loadLogs();
    
    const interval = setInterval(() => {
      loadLogs();
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

  const completedCount = tasks.filter(t => t.status === 'completed').length;

  return (
    <div className="h-full flex flex-col bg-bg">
      <Header 
        onNewTask={() => setShowTaskModal(true)} 
        showHistory={showHistory}
        onToggleHistory={() => setShowHistory(!showHistory)}
        taskCount={tasks.length}
        completedCount={completedCount}
      />
      <div className="flex-1 flex overflow-hidden">
        <CEOPanel />
        <TaskPanel />
        <EmployeesPanel />
      </div>
      <LogPanel />
      {showTaskModal && (
        <TaskModal onClose={() => setShowTaskModal(false)} />
      )}
    </div>
  );
}

export default App;
