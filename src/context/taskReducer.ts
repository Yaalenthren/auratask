import type { Task, TaskUpdate } from "../types/task";

export type TaskAction =
  | { type: "SET_TASKS"; payload: Task[] }
  | { type: "ADD_TASK"; payload: Task }
  | { type: "EDIT_TASK"; payload: { id: string; changes: TaskUpdate } }
  | { type: "DELETE_TASK"; payload: { id: string } }
  | { type: "TOGGLE_COMPLETE"; payload: { id: string } };

export function taskReducer(state: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case "SET_TASKS":
      return action.payload;

    case "ADD_TASK":
      return [action.payload, ...state];

    case "EDIT_TASK":
      return state.map((t) =>
        t.id === action.payload.id ? { ...t, ...action.payload.changes } : t,
      );

    case "DELETE_TASK":
      return state.filter((t) => t.id !== action.payload.id);

    case "TOGGLE_COMPLETE":
      return state.map((t) =>
        t.id === action.payload.id
          ? { ...t, status: t.status === "done" ? "todo" : "done" }
          : t,
      );
  }
}
