import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import type { NewTaskInput, TaskUpdate } from "../types/task";
import * as taskService from "../services/taskService";
import { taskReducer } from "./taskReducer";
import {
  TaskContext,
  type LoadStatus,
  type TaskContextValue,
} from "./taskContext";

export default function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, dispatch] = useReducer(taskReducer, []);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;

    taskService
      .fetchTasks()
      .then((loaded) => {
        if (ignore) return;
        dispatch({ type: "SET_TASKS", payload: loaded });
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (ignore) return;
        setError(err instanceof Error ? err.message : "Something went wrong.");
        setStatus("error");
      });

    return () => {
      ignore = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setError(null);
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  // Each mutation waits for the (simulated) server, then updates state.
  // If the service throws, the error reaches the caller and state is unchanged.
  const addTask = useCallback(async (input: NewTaskInput) => {
    const created = await taskService.createTask(input);
    dispatch({ type: "ADD_TASK", payload: created });
  }, []);

  const editTask = useCallback(async (id: string, changes: TaskUpdate) => {
    const confirmed = await taskService.updateTask(id, changes);
    dispatch({ type: "EDIT_TASK", payload: confirmed });
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    const removedId = await taskService.removeTask(id);
    dispatch({ type: "DELETE_TASK", payload: { id: removedId } });
  }, []);

  const toggleComplete = useCallback(async (id: string) => {
    const toggledId = await taskService.toggleTaskStatus(id);
    dispatch({ type: "TOGGLE_COMPLETE", payload: { id: toggledId } });
  }, []);

  const getTaskById = useCallback(
    (id: string) => tasks.find((t) => t.id === id),
    [tasks],
  );

  const value: TaskContextValue = useMemo(
    () => ({
      tasks,
      status,
      error,
      reload,
      addTask,
      editTask,
      deleteTask,
      toggleComplete,
      getTaskById,
    }),
    [
      tasks,
      status,
      error,
      reload,
      addTask,
      editTask,
      deleteTask,
      toggleComplete,
      getTaskById,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
