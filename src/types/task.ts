export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description?: string; // optional
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // ISO date string, e.g. "2026-12-05"
  createdAt: string;
  tags: string[];
}

// Derived types: a new task has no id/createdAt yet (we generate them)
export type NewTaskInput = Omit<Task, "id" | "createdAt">;
// An edit may change any subset of fields
export type TaskUpdate = Partial<NewTaskInput>;

// Record<...> forces you to cover EVERY key. Add a new status later
// and TypeScript errors until you add its label here.
export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
