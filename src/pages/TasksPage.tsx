import { useState } from "react";
import { Link } from "react-router-dom";
import type { Task } from "../types/task";
import { mockTasks } from "../data/mockTasks";
import TaskCard from "../components/TaskCard";
import EmptyState from "../components/EmptyState";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);

  const handleToggleDone = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "done" ? "todo" : "done" }
          : t,
      ),
    );
  };

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks yet"
        message="Create your first task to get started."
        action={<Link to="/tasks/new">New task</Link>}
      />
    );
  }

  return (
    <section>
      <h1>Tasks</h1>
      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onToggleDone={handleToggleDone} />
        ))}
      </div>
    </section>
  );
}
