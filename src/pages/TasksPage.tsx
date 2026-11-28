import { Link } from "react-router-dom";
import { useTasks } from "../context/useTasks";
import TaskCard from "../components/TaskCard";
import EmptyState from "../components/EmptyState";

export default function TasksPage() {
  const { tasks, toggleComplete } = useTasks();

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
          <TaskCard key={task.id} task={task} onToggleDone={toggleComplete} />
        ))}
      </div>
    </section>
  );
}
