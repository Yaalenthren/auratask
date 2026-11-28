import { useState } from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/useTasks";
import type { Task } from "../types/task";
import TaskCard from "../components/TaskCard";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";

export default function TasksPage() {
  const { tasks, toggleComplete, deleteTask } = useTasks();
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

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

  function confirmDelete() {
    if (taskToDelete) deleteTask(taskToDelete.id);
    setTaskToDelete(null);
  }

  return (
    <section>
      <div className="dashboard-header">
        <h1 className="dashboard-title">Tasks</h1>
        <Link to="/tasks/new" className="btn btn-primary">
          New task
        </Link>
      </div>

      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggleDone={toggleComplete}
            onDelete={setTaskToDelete}
          />
        ))}
      </div>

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
