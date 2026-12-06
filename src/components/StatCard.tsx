interface StatCardProps {
  label: string;
  value: number;
  variant: "total" | "in-progress" | "done" | "overdue";
}

export default function StatCard({ label, value, variant }: StatCardProps) {
  return (
    <div className={`stat-card ${variant}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}
