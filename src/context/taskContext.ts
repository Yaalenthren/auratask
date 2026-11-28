import { createContext } from "react";
import type { Task, NewTaskInput, TaskUpdate } from "../types/task";

export type LoadStatus = "loading" | "ready" | "error";

export interface TaskContextValue {
  tasks: Task[];
  status: LoadStatus;
  error: string | null;
  reload: () => void;
  addTask: (input: NewTaskInput) => Promise<void>;
  editTask: (id: string, changes: TaskUpdate) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  getTaskById: (id: string) => Task | undefined;
}

export const TaskContext = createContext<TaskContextValue | null>(null);
