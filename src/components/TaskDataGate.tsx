import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useTaskStore } from "../store/taskStore";
import EmptyState from "./EmptyState";
import TaskPageSkeleton from "./TaskPageSkeleton";

// Sits in front of every task page. Shows a skeleton while loading, a retry
// screen if loading failed, and the real page (via <Outlet />) otherwise.
export default function TaskDataGate() {
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const hasAttemptedLoad = useTaskStore((state) => state.hasAttemptedLoad);
  const loadTasks = useTaskStore((state) => state.loadTasks);

  useEffect(() => {
    if (!hasAttemptedLoad) void loadTasks();
  }, [hasAttemptedLoad, loadTasks]);

  if (isLoading) return <TaskPageSkeleton />;

  if (error) {
    return (
      <div role="alert">
        <EmptyState
          title="We couldn't load your tasks"
          message={error ?? "Something went wrong."}
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void loadTasks()}
            >
              Try again
            </button>
          }
        />
      </div>
    );
  }

  return (
    <>
      <p className="alert alert-info">
        Demo data: changes are kept in memory only and reset when you refresh
        the page.
      </p>
      <Outlet />
    </>
  );
}
