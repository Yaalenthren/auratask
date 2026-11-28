import type { Task, TaskPriority, TaskStatus } from "../types/task";

const STORAGE_KEY = "auratask.tasks.v1";

const STATUSES: TaskStatus[] = ["todo", "in-progress", "done"];
const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    STATUSES.includes(t.status as TaskStatus) &&
    PRIORITIES.includes(t.priority as TaskPriority) &&
    typeof t.dueDate === "string" &&
    typeof t.createdAt === "string" &&
    Array.isArray(t.tags)
  );
}

export function loadTasks(fallback: Task[]): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return fallback; // first visit: seed with mock data
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isTask)) return parsed;
    return fallback; // saved data is not a valid task list
  } catch {
    return fallback; // corrupted JSON or storage unavailable
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // storage full or blocked: the app keeps working in memory
  }
}
