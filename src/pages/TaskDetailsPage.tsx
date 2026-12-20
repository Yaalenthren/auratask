import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTaskStore } from "../store/taskStore";
import PriorityBadge from "../components/PriorityBadge";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";
import ErrorBanner from "../components/ErrorBanner";

export default function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const task = useTaskStore((state) =>
    id ? state.tasks.find((item) => item.id === id) : undefined,
  );
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const toggleComplete = useTaskStore((state) => state.toggleComplete);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!task) {
    return (
      <EmptyState
        title="Task not found"
        message="This task may have been deleted."
        action={
          <Link to="/tasks" className="btn btn-primary">
            Back to all tasks
          </Link>
        }
      />
    );
  }

  const isDone = task.status === "done";

  async function handleDelete() {
    setShowDeleteDialog(false);
    setActionError(null);
    try {
      await deleteTask(task!.id);
      navigate("/tasks");
    } catch {
      setActionError("Couldn't delete this task. Please try again.");
    }
  }

  async function handleToggle() {
    setActionError(null);
    try {
      await toggleComplete(task!.id);
    } catch {
      setActionError("Couldn't update this task. Please try again.");
    }
  }

  return (
    <div className="details-page">
      <Link to="/tasks" className="back-link">
        ← Back to all tasks
      </Link>

      {actionError && (
        <ErrorBanner
          message={actionError}
          onDismiss={() => setActionError(null)}
        />
      )}

      <article className="panel details-card">
        <div className="details-header">
          <h1 className="details-title">{task.title}</h1>
          <div className="details-actions">
            <Link
              to={`/tasks/${task.id}/edit`}
              className="btn btn-secondary btn-sm"
            >
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setShowDeleteDialog(true)}
            >
              Delete
            </button>
          </div>
        </div>

        <div className="details-meta">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {task.tags.map((tag) => (
            <span key={tag} className="category-pill">
              {tag}
            </span>
          ))}
          <span>
            Due: <strong>{task.dueDate}</strong>
          </span>
        </div>

        <section className="details-section">
          <h2 className="details-section-title">Description</h2>
          {task.description ? (
            <p>{task.description}</p>
          ) : (
            <p className="details-muted">No description provided.</p>
          )}
        </section>

        <section className="details-section details-footer">
          <span className="details-muted">Status quick toggle:</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleToggle}
          >
            {isDone ? "Mark as unfinished" : "Mark as finished"}
          </button>
        </section>
      </article>

      {showDeleteDialog && (
        <ConfirmDialog
          title="Delete this task?"
          message={`"${task.title}" will be permanently removed. This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteDialog(false)}
        />
      )}
    </div>
  );
}
