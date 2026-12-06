import type { Task } from "../types/task";

export interface TaskStats {
  total: number;
  inProgress: number;
  done: number;
  overdue: number;
  completionPercent: number;
}

// Overdue = not done and due before today. Dates are "YYYY-MM-DD" strings,
// which sort in date order, so < compares them correctly.
export function isOverdue(task: Task, today: string): boolean {
  return task.status !== "done" && task.dueDate < today;
}

export function getTaskStats(tasks: Task[], today: string): TaskStats {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;

  return {
    total,
    done,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    overdue: tasks.filter((t) => isOverdue(t, today)).length,
    // Guard: with no tasks, avoid dividing by zero (NaN%).
    completionPercent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

// Oldest due date first: the most overdue task leads.
export function getOverdueTasks(tasks: Task[], today: string): Task[] {
  return tasks
    .filter((t) => isOverdue(t, today))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

// Not done and due today or later, soonest first.
export function getUpcomingTasks(tasks: Task[], today: string): Task[] {
  return tasks
    .filter((t) => t.status !== "done" && t.dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
