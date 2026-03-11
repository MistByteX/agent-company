import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';
import type { Task, Agent, Message, LogEntry } from './types';

interface AppState {
  tasks: Task[];
  agents: Agent[];
  messages: Message[];
  logs: LogEntry[];
  selectedTaskId: string | null;
  isProcessing: boolean;
  
  loadAgents: () => Promise<void>;
  loadTasks: () => Promise<void>;
  loadMessages: () => Promise<void>;
  loadLogs: () => Promise<void>;
  createTask: (title: string, description: string, priority: string) => Promise<Task>;
  analyzeTask: (taskId: string) => Promise<Task>;
  executeSubtask: (subtaskId: string, taskId: string) => Promise<void>;
  handleIssue: (subtaskId: string, taskId: string, decision: string) => Promise<void>;
  checkCompletion: (taskId: string) => Promise<Task>;
  selectTask: (taskId: string | null) => void;
  setProcessing: (processing: boolean) => void;
  clearLogs: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  tasks: [],
  agents: [],
  messages: [],
  logs: [],
  selectedTaskId: null,
  isProcessing: false,

  loadAgents: async () => {
    const agents = await invoke<Agent[]>('get_agents');
    set({ agents });
  },

  loadTasks: async () => {
    const tasks = await invoke<Task[]>('get_tasks');
    set({ tasks });
  },

  loadMessages: async () => {
    const messages = await invoke<Message[]>('get_messages');
    set({ messages });
  },

  loadLogs: async () => {
    const logs = await invoke<LogEntry[]>('get_logs');
    set({ logs });
  },

  createTask: async (title: string, description: string, priority: string) => {
    const task = await invoke<Task>('create_task', { title, description, priority });
    await get().loadTasks();
    await get().loadLogs();
    return task;
  },

  analyzeTask: async (taskId) => {
    set({ isProcessing: true });
    const task = await invoke<Task>('analyze_and_decompose', { taskId });
    await get().loadTasks();
    await get().loadMessages();
    await get().loadLogs();
    set({ isProcessing: false });
    return task;
  },

  executeSubtask: async (subtaskId, taskId) => {
    set({ isProcessing: true });
    await invoke('execute_subtask', { subtaskId, taskId });
    await get().loadTasks();
    await get().loadMessages();
    await get().loadLogs();
    set({ isProcessing: false });
  },

  handleIssue: async (subtaskId, taskId, decision) => {
    set({ isProcessing: true });
    await invoke('handle_issue', { subtaskId, taskId, decision });
    await get().loadTasks();
    await get().loadMessages();
    await get().loadLogs();
    set({ isProcessing: false });
  },

  checkCompletion: async (taskId) => {
    const task = await invoke<Task>('check_task_completion', { taskId });
    await get().loadTasks();
    await get().loadLogs();
    return task;
  },

  selectTask: (taskId) => {
    set({ selectedTaskId: taskId });
  },

  setProcessing: (processing) => {
    set({ isProcessing: processing });
  },

  clearLogs: async () => {
    await invoke('clear_logs');
    await invoke('clear_messages');
    set({ logs: [], messages: [] });
  },
}));
