import Badge from "./Badge";
import { PRIORITY_LABELS, type TaskPriority } from "../types/task";

export default function PriorityBadge({
  priority,
}: {
  priority: TaskPriority;
}) {
  return (
    <Badge className={`priority-${priority}`} dot>
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}
