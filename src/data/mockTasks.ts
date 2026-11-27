import type { Task } from "../types/task";

export const mockTasks: Task[] = [
  {
    id: "1",
    title: "Finish Terraform module",
    description: "Refactor the VPC module and add outputs.",
    status: "in-progress",
    priority: "high",
    dueDate: "2026-12-02",
    createdAt: "2026-11-20",
    tags: ["devops", "aws"],
  },
  {
    id: "2",
    title: "Revise React hooks",
    status: "todo",
    priority: "medium",
    dueDate: "2026-12-10",
    createdAt: "2026-11-21",
    tags: ["study"],
  },
  {
    id: "3",
    title: "Submit Applied AI plan",
    status: "done",
    priority: "low",
    dueDate: "2026-11-25",
    createdAt: "2026-11-18",
    tags: [],
  },
];
