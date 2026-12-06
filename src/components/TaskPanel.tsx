import { useId } from "react";
import { Link } from "react-router-dom";
import type { Task } from "../types/task";
import TaskCard from "./TaskCard";

interface TaskPanelProps {
  title: string;
  tasks: Task[];
  emptyMessage: string;
  limit?: number;
}

const DEFAULT_LIMIT = 5;

export default function TaskPanel({
  title,
  tasks,
  emptyMessage,
  limit = DEFAULT_LIMIT,
}: TaskPanelProps) {
  const headingId = useId();
  const shown = tasks.slice(0, limit);
  const hiddenCount = tasks.length - shown.length;

  return (
    <section className="panel" aria-labelledby={headingId}>
      <h2 id={headingId} className="panel-title">
        {title} ({tasks.length})
      </h2>

      {shown.length === 0 ? (
        <p className="panel-note">{emptyMessage}</p>
      ) : (
        <div className="task-list">
          {shown.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}

      {hiddenCount > 0 && (
        <p className="panel-note">
          and {hiddenCount} more. <Link to="/tasks">See all tasks</Link>
        </p>
      )}
    </section>
  );
}
