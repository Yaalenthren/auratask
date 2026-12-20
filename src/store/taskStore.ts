import { create } from "zustand";
import * as taskService from "../services/taskService";
import type { NewTaskInput, Task, TaskUpdate } from "../types/task";

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  hasAttemptedLoad: boolean;
  setTasks: (tasks: Task[]) => void;
  addTask: (input: NewTaskInput) => Promise<void>;
  updateTask: (id: string, changes: TaskUpdate) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  loadTasks: () => Promise<void>;
  clearError: () => void;
}

let loadRequestId = 0;

export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],
  isLoading: true,
  error: null,
  hasAttemptedLoad: false,

  setTasks: (tasks) => set({ tasks }),

  addTask: async (input) => {
    const created = await taskService.createTask(input);
    set((state) => ({ tasks: [created, ...state.tasks] }));
  },

  updateTask: async (id, changes) => {
    const confirmed = await taskService.updateTask(id, changes);
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === confirmed.id ? { ...task, ...confirmed.changes } : task,
      ),
    }));
  },

  deleteTask: async (id) => {
    const removedId = await taskService.removeTask(id);
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== removedId),
    }));
  },

  toggleComplete: async (id) => {
    const toggledId = await taskService.toggleTaskStatus(id);
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === toggledId
          ? { ...task, status: task.status === "done" ? "todo" : "done" }
          : task,
      ),
    }));
  },

  loadTasks: async () => {
    const requestId = ++loadRequestId;
    get().clearError();
    set({ isLoading: true, hasAttemptedLoad: true });

    try {
      const tasks = await taskService.fetchTasks();
      if (requestId !== loadRequestId) return;
      set({ tasks, isLoading: false });
    } catch (err: unknown) {
      if (requestId !== loadRequestId) return;
      set({
        error: err instanceof Error ? err.message : "Something went wrong.",
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
