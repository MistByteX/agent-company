import { Minus, X, Maximize2, Plus, List } from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';

interface HeaderProps {
  onNewTask: () => void;
  showHistory: boolean;
  onToggleHistory: () => void;
  taskCount: number;
  completedCount: number;
}

export function Header({ onNewTask, showHistory, onToggleHistory, taskCount, completedCount }: HeaderProps) {
  const appWindow = getCurrentWindow();

  const handleMinimize = () => appWindow.minimize();
  const handleMaximize = () => appWindow.toggleMaximize();
  const handleClose = () => appWindow.close();

  return (
    <header className="h-16 bg-primary flex items-center justify-between px-4 select-none" data-tauri-drag-region>
      <div className="flex items-center gap-3" data-tauri-drag-region>
        <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
          <span className="text-xl">🏢</span>
        </div>
        <h1 className="text-white font-semibold text-lg" data-tauri-drag-region>Agent Company</h1>
        <div className="ml-6 flex items-center gap-4 text-white/80 text-sm">
          <span>总任务: {taskCount}</span>
          <span>已完成: {completedCount}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleHistory}
          className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-colors ${
            showHistory ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
        >
          <List size={16} />
          {showHistory ? '隐藏历史' : '历史任务'}
        </button>
        <button
          onClick={onNewTask}
          className="px-4 py-1.5 bg-accent hover:bg-accent/90 text-white text-sm font-medium rounded-md transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          新建任务
        </button>
        <div className="w-px h-6 bg-white/20 mx-2" />
        <button
          onClick={handleMinimize}
          className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"
        >
          <Minus size={16} />
        </button>
        <button
          onClick={handleMaximize}
          className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"
        >
          <Maximize2 size={14} />
        </button>
        <button
          onClick={handleClose}
          className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white hover:bg-error rounded transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </header>
  );
}
