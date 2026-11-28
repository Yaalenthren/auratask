export default function TaskPageSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading tasks…</span>
      <div className="skeleton skeleton-title" aria-hidden="true" />
      <div className="task-list" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <div key={n} className="skeleton skeleton-card" />
        ))}
      </div>
    </div>
  );
}
