import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTasks } from "../context/useTasks";
import PriorityBadge from "../components/PriorityBadge";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";

export default function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTaskById, deleteTask, toggleComplete } = useTasks();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const task = id ? getTaskById(id) : undefined;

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

  function handleDelete() {
    deleteTask(task!.id);
    navigate("/tasks");
  }

  return (
    <div className="details-page">
      <Link to="/tasks" className="back-link">
        ← Back to all tasks
      </Link>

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
            onClick={() => toggleComplete(task.id)}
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
