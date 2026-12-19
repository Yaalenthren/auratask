import { useId } from "react";
import { Link } from "react-router-dom";
import type { Task } from "../types/task";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";

interface TaskCardProps {
  task: Task;
  onToggleDone?: (id: string) => void;
  onDelete?: (task: Task) => void;
}

export default function TaskCard({
  task,
  onToggleDone,
  onDelete,
}: TaskCardProps) {
  const isDone = task.status === "done";
  // useId gives every card its own unique id, even if two cards are on one page
  const checkboxId = useId();

  return (
    <article className="task-card">
      <div className="task-left">
        {onToggleDone && (
          <>
            <input
              id={checkboxId}
              type="checkbox"
              className="task-checkbox"
              checked={isDone}
              onChange={() => onToggleDone(task.id)}
            />
            <label htmlFor={checkboxId} className="sr-only">
              {`Mark "${task.title}" as done`}
            </label>
          </>
        )}
        <div className="task-content">
          <Link
            to={`/tasks/${task.id}`}
            className={`task-title-link ${isDone ? "is-done" : ""}`}
          >
            {task.title}
          </Link>
          <div className="task-meta">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            <span>Due {task.dueDate}</span>
            {task.tags.map((tag) => (
              <span key={tag} className="category-pill">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <Link
          to={`/tasks/${task.id}/edit`}
          className="btn btn-secondary btn-sm"
          aria-label={`Edit "${task.title}"`}
        >
          Edit
        </Link>
        {onDelete && (
          // Delete button
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-delete"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
