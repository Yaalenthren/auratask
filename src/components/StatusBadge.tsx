import Badge from "./Badge";
import { STATUS_LABELS, type TaskStatus } from "../types/task";

export default function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge className={`status-${status}`}>{STATUS_LABELS[status]}</Badge>;
}
