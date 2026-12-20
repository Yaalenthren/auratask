import { useMemo } from "react";
import { useAuthStore } from "../store/authStore";
import { useTaskStore } from "../store/taskStore";
import StatCard from "../components/StatCard";
import TaskPanel from "../components/TaskPanel";
import { STATUS_LABELS } from "../types/task";
import { todayISO } from "../utils/dates";
import {
  getOverdueTasks,
  getTaskStats,
  getUpcomingTasks,
} from "../utils/taskStats";

export default function DashboardPage() {
  const tasks = useTaskStore((state) => state.tasks);
  const firstName = useAuthStore((s) => s.user?.name.split(" ")[0]);
  const today = todayISO();

  const stats = useMemo(() => getTaskStats(tasks, today), [tasks, today]);
  const overdueTasks = useMemo(
    () => getOverdueTasks(tasks, today),
    [tasks, today],
  );
  const upcomingTasks = useMemo(
    () => getUpcomingTasks(tasks, today),
    [tasks, today],
  );

  return (
    <section>
      <div className="dashboard-header">
        <h1 className="dashboard-title">
          Welcome back{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="dashboard-subtitle">
          Here's where your tasks stand today.
        </p>
      </div>

      <div className="stats-grid">
        <StatCard label="Total tasks" value={stats.total} variant="total" />
        <StatCard
          label={STATUS_LABELS["in-progress"]}
          value={stats.inProgress}
          variant="in-progress"
        />
        <StatCard
          label={STATUS_LABELS.done}
          value={stats.done}
          variant="done"
        />
        <StatCard label="Overdue" value={stats.overdue} variant="overdue" />
      </div>

      <div className="progress-banner">
        <div className="progress-header">
          <strong>Overall progress</strong>
          <span>
            {stats.completionPercent}% complete ({stats.done} of {stats.total})
          </span>
        </div>
        <div
          className="progress-bar-track"
          role="progressbar"
          aria-label="Tasks completed"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={stats.completionPercent}
        >
          <div
            className="progress-bar-fill"
            style={{ width: `${stats.completionPercent}%` }}
          />
        </div>
      </div>

      <div className="dashboard-split">
        <TaskPanel
          title="Overdue"
          tasks={overdueTasks}
          emptyMessage="You have no overdue tasks."
        />
        <TaskPanel
          title="Upcoming"
          tasks={upcomingTasks}
          emptyMessage="No upcoming tasks. Create one to get started."
        />
      </div>
    </section>
  );
}
