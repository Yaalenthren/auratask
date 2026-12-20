import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTaskStore } from "../store/taskStore";
import ErrorBanner from "../components/ErrorBanner";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "../types/task";
import {
  DEFAULT_FILTERS,
  SORT_LABELS,
  applyTaskFilters,
  getAllTags,
  type PriorityFilter,
  type SortKey,
  type StatusFilter,
  type TaskFilters,
} from "../utils/taskFilters";
import TaskCard from "../components/TaskCard";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";

export default function TasksPage() {
  const tasks = useTaskStore((state) => state.tasks);
  const toggleComplete = useTaskStore((state) => state.toggleComplete);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [actionError, setActionError] = useState<string | null>(null);

  // Hooks must stay above the early return below.
  const visibleTasks = useMemo(
    () => applyTaskFilters(tasks, filters),
    [tasks, filters],
  );
  const allTags = useMemo(() => getAllTags(tasks), [tasks]);

  const hasActiveFilters =
    filters.query.trim() !== "" ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.tag !== "all";

  function update<K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    // reset the filters but keep the user's chosen sort order
    setFilters((prev) => ({ ...DEFAULT_FILTERS, sort: prev.sort }));
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks yet"
        message="Create your first task to get started."
        action={
          <Link to="/tasks/new" className="btn btn-primary">
            New task
          </Link>
        }
      />
    );
  }

  async function handleToggle(id: string) {
    setActionError(null);
    try {
      await toggleComplete(id);
    } catch {
      setActionError("Couldn't update the task. Please try again.");
    }
  }

  async function confirmDelete() {
    if (!taskToDelete) return;
    const target = taskToDelete;
    setTaskToDelete(null);
    setActionError(null);
    try {
      await deleteTask(target.id);
    } catch {
      setActionError(`Couldn't delete "${target.title}". Please try again.`);
    }
  }
  return (
    <section>
      <div className="dashboard-header">
        <h1 className="dashboard-title">Tasks</h1>
        <Link to="/tasks/new" className="btn btn-primary">
          New task
        </Link>
      </div>

      {actionError && (
        <ErrorBanner
          message={actionError}
          onDismiss={() => setActionError(null)}
        />
      )}

      <div className="task-controls">
        <div className="search-input-wrap">
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <input
            id="task-search"
            type="search"
            name="search"
            className="form-input"
            placeholder="Search by title, description or tag…"
            value={filters.query}
            onChange={(e) => update("query", e.target.value)}
          />
        </div>

        <div className="filter-row">
          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            name="status"
            className="form-select"
            value={filters.status}
            onChange={(e) => update("status", e.target.value as StatusFilter)}
          >
            <option value="all">All statuses</option>
            {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>

          <label htmlFor="filter-priority" className="sr-only">
            Filter by priority
          </label>
          <select
            id="filter-priority"
            name="priority"
            className="form-select"
            value={filters.priority}
            onChange={(e) =>
              update("priority", e.target.value as PriorityFilter)
            }
          >
            <option value="all">All priorities</option>
            {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>

          <label htmlFor="filter-tag" className="sr-only">
            Filter by tag
          </label>
          <select
            id="filter-tag"
            name="tag"
            className="form-select"
            value={filters.tag}
            onChange={(e) => update("tag", e.target.value)}
          >
            <option value="all">All tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <label htmlFor="sort-tasks" className="sr-only">
            Sort tasks
          </label>
          <select
            id="sort-tasks"
            name="sort"
            className="form-select"
            value={filters.sort}
            onChange={(e) => update("sort", e.target.value as SortKey)}
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                Sort: {SORT_LABELS[key]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="results-count" aria-live="polite">
        Showing {visibleTasks.length} of {tasks.length} tasks
        {hasActiveFilters && (
          <>
            {" · "}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </>
        )}
      </p>

      {visibleTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          message="Try a different search or clear the filters."
          action={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="task-list">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleDone={handleToggle}
              onDelete={setTaskToDelete}
            />
          ))}
        </div>
      )}

      {taskToDelete && (
        <ConfirmDialog
          title="Delete this task?"
          message={`"${taskToDelete.title}" will be permanently removed. This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </section>
  );
}
