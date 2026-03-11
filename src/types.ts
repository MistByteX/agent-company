export interface Task {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  subtasks: Subtask[];
  created_at: string;
  completed_at?: string;
}

export interface Subtask {
  id: string;
  task_id: string;
  title: string;
  description: string;
  assigned_to: string;
  status: string;
  issue?: string;
  result?: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  specialty: string;
  avatar: string;
  status: string;
  current_task?: string;
}

export interface Message {
  id: string;
  from: string;
  from_name: string;
  to: string;
  msg_type: string;
  content: string;
  timestamp: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: string;
  agent: string;
  content: string;
}
