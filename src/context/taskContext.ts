import { createContext } from "react";
import type { Task, NewTaskInput, TaskUpdate } from "../types/task";

export interface TaskContextValue {
  tasks: Task[];
  addTask: (input: NewTaskInput) => void;
  editTask: (id: string, changes: TaskUpdate) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  getTaskById: (id: string) => Task | undefined;
}

export const TaskContext = createContext<TaskContextValue | null>(null);
