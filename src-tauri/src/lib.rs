use rand::Rng;
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Task {
    pub id: String,
    pub title: String,
    pub description: String,
    pub priority: String,
    pub status: String,
    pub subtasks: Vec<Subtask>,
    pub created_at: String,
    pub completed_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Subtask {
    pub id: String,
    pub task_id: String,
    pub title: String,
    pub description: String,
    pub assigned_to: String,
    pub status: String,
    pub issue: Option<String>,
    pub result: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Agent {
    pub id: String,
    pub name: String,
    pub role: String,
    pub specialty: String,
    pub avatar: String,
    pub status: String,
    pub current_task: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Message {
    pub id: String,
    pub from: String,
    pub from_name: String,
    pub to: String,
    pub msg_type: String,
    pub content: String,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LogEntry {
    pub id: String,
    pub timestamp: String,
    pub level: String,
    pub agent: String,
    pub content: String,
}

pub struct AppState {
    pub tasks: Mutex<Vec<Task>>,
    pub agents: Mutex<Vec<Agent>>,
    pub messages: Mutex<Vec<Message>>,
    pub logs: Mutex<Vec<LogEntry>>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            tasks: Mutex::new(Vec::new()),
            agents: Mutex::new(vec![
                Agent {
                    id: "ceo-1".to_string(),
                    name: "Alex (CEO)".to_string(),
                    role: "CEO".to_string(),
                    specialty: "战略规划、任务分解".to_string(),
                    avatar: "👔".to_string(),
                    status: "idle".to_string(),
                    current_task: None,
                },
                Agent {
                    id: "emp-1".to_string(),
                    name: "Bob".to_string(),
                    role: "Employee".to_string(),
                    specialty: "后端开发".to_string(),
                    avatar: "👨‍💻".to_string(),
                    status: "idle".to_string(),
                    current_task: None,
                },
                Agent {
                    id: "emp-2".to_string(),
                    name: "Carol".to_string(),
                    role: "Employee".to_string(),
                    specialty: "前端开发".to_string(),
                    avatar: "👩‍🎨".to_string(),
                    status: "idle".to_string(),
                    current_task: None,
                },
                Agent {
                    id: "emp-3".to_string(),
                    name: "David".to_string(),
                    role: "Employee".to_string(),
                    specialty: "数据分析".to_string(),
                    avatar: "📊".to_string(),
                    status: "idle".to_string(),
                    current_task: None,
                },
            ]),
            messages: Mutex::new(Vec::new()),
            logs: Mutex::new(Vec::new()),
        }
    }
}

fn get_timestamp() -> String {
    use std::time::SystemTime;
    let now = SystemTime::now()
        .duration_since(SystemTime::UNIX_EPOCH)
        .unwrap()
        .as_secs();
    format!("{}", now)
}

fn add_log(logs: &Mutex<Vec<LogEntry>>, agent: &str, content: &str, level: &str) {
    let entry = LogEntry {
        id: Uuid::new_v4().to_string(),
        timestamp: get_timestamp(),
        level: level.to_string(),
        agent: agent.to_string(),
        content: content.to_string(),
    };
    logs.lock().unwrap().push(entry);
}

#[tauri::command]
fn get_agents(state: State<AppState>) -> Vec<Agent> {
    state.agents.lock().unwrap().clone()
}

#[tauri::command]
fn get_tasks(state: State<AppState>) -> Vec<Task> {
    state.tasks.lock().unwrap().clone()
}

#[tauri::command]
fn get_messages(state: State<AppState>) -> Vec<Message> {
    state.messages.lock().unwrap().clone()
}

#[tauri::command]
fn get_logs(state: State<AppState>) -> Vec<LogEntry> {
    state.logs.lock().unwrap().clone()
}

#[tauri::command]
fn create_task(
    state: State<AppState>,
    title: String,
    description: String,
    priority: String,
) -> Task {
    let task = Task {
        id: Uuid::new_v4().to_string(),
        title,
        description,
        priority,
        status: "pending".to_string(),
        subtasks: Vec::new(),
        created_at: get_timestamp(),
        completed_at: None,
    };
    state.tasks.lock().unwrap().push(task.clone());
    add_log(
        &state.logs,
        "System",
        &format!("New task created: {}", task.title),
        "info",
    );
    task
}

#[tauri::command]
fn analyze_and_decompose(state: State<AppState>, task_id: String) -> Task {
    let mut tasks = state.tasks.lock().unwrap();
    let task = tasks.iter_mut().find(|t| t.id == task_id).unwrap();

    task.status = "analyzing".to_string();
    let task_clone = task.clone();
    drop(tasks);

    add_log(
        &state.logs,
        "Alex (CEO)",
        "Analyzing task requirements...",
        "info",
    );

    let mut rng = rand::thread_rng();
    let subtask_count = rng.gen_range(2..=4);

    let specialties = ["前端开发", "后端开发", "数据分析", "测试"];
    let mut subtasks = Vec::new();

    for i in 0..subtask_count {
        let specialty = specialties[i % specialties.len()];
        let subtask = Subtask {
            id: Uuid::new_v4().to_string(),
            task_id: task_id.clone(),
            title: format!("子任务 {}: {}", i + 1, specialty),
            description: format!("完成与 {} 相关的具体工作", specialty),
            assigned_to: format!("emp-{}", (i % 3) + 1),
            status: "assigned".to_string(),
            issue: None,
            result: None,
        };
        subtasks.push(subtask);
    }

    let mut tasks = state.tasks.lock().unwrap();
    let task = tasks.iter_mut().find(|t| t.id == task_id).unwrap();
    task.subtasks = subtasks.clone();
    task.status = "executing".to_string();

    add_log(
        &state.logs,
        "Alex (CEO)",
        &format!("Decomposed into {} subtasks", subtask_count),
        "info",
    );

    for subtask in &subtasks {
        let msg = Message {
            id: Uuid::new_v4().to_string(),
            from: "ceo-1".to_string(),
            from_name: "Alex (CEO)".to_string(),
            to: subtask.assigned_to.clone(),
            msg_type: "task_assignment".to_string(),
            content: format!("新任务: {}", subtask.title),
            timestamp: get_timestamp(),
        };
        state.messages.lock().unwrap().push(msg);
    }

    task.clone()
}

#[tauri::command]
fn execute_subtask(state: State<AppState>, subtask_id: String, task_id: String) -> Subtask {
    let mut tasks = state.tasks.lock().unwrap();
    let task = tasks.iter_mut().find(|t| t.id == task_id).unwrap();
    let subtask = task
        .subtasks
        .iter_mut()
        .find(|s| s.id == subtask_id)
        .unwrap();

    let assigned_to = subtask.assigned_to.clone();
    let subtask_title = subtask.title.clone();
    subtask.status = "in_progress".to_string();
    let subtask_clone = subtask.clone();
    drop(tasks);

    let mut agents = state.agents.lock().unwrap();
    let agent = agents.iter_mut().find(|a| a.id == assigned_to).unwrap();
    agent.status = "working".to_string();
    agent.current_task = Some(subtask_id.clone());
    let agent_name = agent.name.clone();
    drop(agents);

    add_log(
        &state.logs,
        &agent_name,
        &format!("Executing: {}", subtask_title),
        "info",
    );

    let mut rng = rand::thread_rng();
    let has_issue = rng.gen_bool(0.3);

    let mut tasks = state.tasks.lock().unwrap();
    let task = tasks.iter_mut().find(|t| t.id == task_id).unwrap();
    let subtask = task
        .subtasks
        .iter_mut()
        .find(|s| s.id == subtask_id)
        .unwrap();

    if has_issue {
        let issues = [
            "需要额外的资源支持",
            "遇到技术难题，需要帮助",
            "依赖的其他任务尚未完成",
            "需求不够清晰",
        ];
        let issue = issues[rng.gen_range(0..issues.len())].to_string();
        subtask.status = "blocked".to_string();
        subtask.issue = Some(issue.clone());

        let msg = Message {
            id: Uuid::new_v4().to_string(),
            from: assigned_to.clone(),
            from_name: agent_name.clone(),
            to: "ceo-1".to_string(),
            msg_type: "issue_report".to_string(),
            content: format!("问题报告: {}", issue),
            timestamp: get_timestamp(),
        };
        state.messages.lock().unwrap().push(msg);
        add_log(
            &state.logs,
            &agent_name,
            &format!("Issue reported: {}", issue),
            "warning",
        );
    } else {
        let results = [
            "已完成代码实现",
            "已完成测试用例",
            "已完成文档编写",
            "已完成数据清洗",
        ];
        let result = results[rng.gen_range(0..results.len())].to_string();
        subtask.status = "completed".to_string();
        subtask.result = Some(result.clone());
        add_log(
            &state.logs,
            &agent_name,
            &format!("Completed: {}", result),
            "success",
        );

        let msg = Message {
            id: Uuid::new_v4().to_string(),
            from: assigned_to.clone(),
            from_name: agent_name.clone(),
            to: "ceo-1".to_string(),
            msg_type: "progress_report".to_string(),
            content: format!("任务完成: {}", result),
            timestamp: get_timestamp(),
        };
        state.messages.lock().unwrap().push(msg);
    }

    let mut agents = state.agents.lock().unwrap();
    let agent = agents.iter_mut().find(|a| a.id == assigned_to).unwrap();
    agent.status = "idle".to_string();
    agent.current_task = None;

    subtask_clone
}

#[tauri::command]
fn handle_issue(
    state: State<AppState>,
    subtask_id: String,
    task_id: String,
    decision: String,
) -> Subtask {
    let mut tasks = state.tasks.lock().unwrap();
    let task = tasks.iter_mut().find(|t| t.id == task_id).unwrap();
    let subtask = task
        .subtasks
        .iter_mut()
        .find(|s| s.id == subtask_id)
        .unwrap();

    let assigned_to = subtask.assigned_to.clone();
    let issue = subtask.issue.clone().unwrap_or_default();
    subtask.issue = None;
    subtask.status = "in_progress".to_string();
    let subtask_clone = subtask.clone();
    drop(tasks);

    add_log(
        &state.logs,
        "Alex (CEO)",
        &format!("Decision: {} - {}", decision, issue),
        "info",
    );

    let msg = Message {
        id: Uuid::new_v4().to_string(),
        from: "ceo-1".to_string(),
        from_name: "Alex (CEO)".to_string(),
        to: assigned_to.clone(),
        msg_type: "decision".to_string(),
        content: format!("决策: {}", decision),
        timestamp: get_timestamp(),
    };
    state.messages.lock().unwrap().push(msg);

    subtask_clone
}

#[tauri::command]
fn check_task_completion(state: State<AppState>, task_id: String) -> Task {
    let mut tasks = state.tasks.lock().unwrap();
    let task = tasks.iter_mut().find(|t| t.id == task_id).unwrap();

    let all_completed = task.subtasks.iter().all(|s| s.status == "completed");

    if all_completed {
        task.status = "completed".to_string();
        task.completed_at = Some(get_timestamp());
        add_log(
            &state.logs,
            "Alex (CEO)",
            &format!("Task completed: {}", task.title),
            "success",
        );
    }

    task.clone()
}

#[tauri::command]
fn clear_logs(state: State<AppState>) {
    state.logs.lock().unwrap().clear();
}

#[tauri::command]
fn clear_messages(state: State<AppState>) {
    state.messages.lock().unwrap().clear();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            get_agents,
            get_tasks,
            get_messages,
            get_logs,
            create_task,
            analyze_and_decompose,
            execute_subtask,
            handle_issue,
            check_task_completion,
            clear_logs,
            clear_messages,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
