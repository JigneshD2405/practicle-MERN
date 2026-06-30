import { Task, Activity, TaskStats, TaskStatus } from "../types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || "Request failed");
  }
  return res.json() as Promise<T>;
}

export function getTasks(): Promise<Task[]> {
  return fetch(`${API_URL}/api/tasks`).then((res) => handle<Task[]>(res));
}

export function createTask(task: Partial<Task>): Promise<Task> {
  return fetch(`${API_URL}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  }).then((res) => handle<Task>(res));
}

export function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  return fetch(`${API_URL}/api/tasks/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  }).then((res) => handle<Task>(res));
}

export function getActivities(): Promise<Activity[]> {
  return fetch(`${API_URL}/api/activities?limit=15`).then((res) => handle<Activity[]>(res));
}

export function getStats(): Promise<TaskStats> {
  return fetch(`${API_URL}/api/stats`).then((res) => handle<TaskStats>(res));
}
