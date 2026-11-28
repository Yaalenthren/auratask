import type { Task, TaskPriority, TaskStatus } from "../types/task";

export type StatusFilter = TaskStatus | "all";
export type PriorityFilter = TaskPriority | "all";
export type SortKey = "due-asc" | "due-desc" | "priority" | "newest" | "title";

export interface TaskFilters {
  query: string;
  status: StatusFilter;
  priority: PriorityFilter;
  tag: string; // "all" or one tag
  sort: SortKey;
}

export const DEFAULT_FILTERS: TaskFilters = {
  query: "",
  status: "all",
  priority: "all",
  tag: "all",
  sort: "due-asc",
};

export const SORT_LABELS: Record<SortKey, string> = {
  "due-asc": "Due date (soonest)",
  "due-desc": "Due date (latest)",
  priority: "Priority (high first)",
  newest: "Newest first",
  title: "Title (A–Z)",
};

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function getAllTags(tasks: Task[]): string[] {
  return [...new Set(tasks.flatMap((t) => t.tags))].sort((a, b) =>
    a.localeCompare(b),
  );
}

function matchesQuery(task: Task, query: string): boolean {
  if (!query) return true;
  const haystack = [task.title, task.description ?? "", ...task.tags]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

function compareTasks(a: Task, b: Task, sort: SortKey): number {
  switch (sort) {
    case "due-asc":
      return a.dueDate.localeCompare(b.dueDate);
    case "due-desc":
      return b.dueDate.localeCompare(a.dueDate);
    case "priority":
      return (
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        a.dueDate.localeCompare(b.dueDate)
      );
    case "newest":
      return b.createdAt.localeCompare(a.createdAt);
    case "title":
      return a.title.localeCompare(b.title);
  }
}

export function applyTaskFilters(tasks: Task[], filters: TaskFilters): Task[] {
  const query = filters.query.trim().toLowerCase();

  return tasks
    .filter((t) => matchesQuery(t, query))
    .filter((t) => filters.status === "all" || t.status === filters.status)
    .filter(
      (t) => filters.priority === "all" || t.priority === filters.priority,
    )
    .filter((t) => filters.tag === "all" || t.tags.includes(filters.tag))
    .sort((a, b) => compareTasks(a, b, filters.sort));
}
