import type { Task } from "../types/task";

export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "1",
    title: "Write report",
    description: "Draft the introduction",
    status: "todo",
    priority: "medium",
    dueDate: "2027-01-10",
    createdAt: "2026-12-01",
    tags: ["uni"],
    ...overrides,
  };
}
