import { Outlet } from "react-router-dom";
import { useTasks } from "../context/useTasks";
import EmptyState from "./EmptyState";
import TaskPageSkeleton from "./TaskPageSkeleton";

// Sits in front of every task page. Shows a skeleton while loading, a retry
// screen if loading failed, and the real page (via <Outlet />) otherwise.
export default function TaskDataGate() {
  const { status, error, reload } = useTasks();

  if (status === "loading") return <TaskPageSkeleton />;

  if (status === "error") {
    return (
      <div role="alert">
        <EmptyState
          title="We couldn't load your tasks"
          message={error ?? "Something went wrong."}
          action={
            <button type="button" className="btn btn-primary" onClick={reload}>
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
