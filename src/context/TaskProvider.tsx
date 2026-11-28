import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { mockTasks } from "../data/mockTasks";
import type { NewTaskInput, TaskUpdate } from "../types/task";
import { loadTasks, saveTasks } from "../utils/taskStorage";
import { taskReducer } from "./taskReducer";
import { TaskContext, type TaskContextValue } from "./taskContext";

export default function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, dispatch] = useReducer(taskReducer, mockTasks, loadTasks);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const addTask = useCallback((input: NewTaskInput) => {
    dispatch({
      type: "ADD_TASK",
      payload: {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString().slice(0, 10),
      },
    });
  }, []);

  const editTask = useCallback((id: string, changes: TaskUpdate) => {
    dispatch({ type: "EDIT_TASK", payload: { id, changes } });
  }, []);

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: "DELETE_TASK", payload: { id } });
  }, []);

  const toggleComplete = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_COMPLETE", payload: { id } });
  }, []);

  const getTaskById = useCallback(
    (id: string) => tasks.find((t) => t.id === id),
    [tasks],
  );

  const value: TaskContextValue = useMemo(
    () => ({
      tasks,
      addTask,
      editTask,
      deleteTask,
      toggleComplete,
      getTaskById,
    }),
    [tasks, addTask, editTask, deleteTask, toggleComplete, getTaskById],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
