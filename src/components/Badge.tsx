import type { ReactNode } from "react";

interface BadgeProps {
  className?: string;
  dot?: boolean;
  children: ReactNode;
}

export default function Badge({
  className = "",
  dot = false,
  children,
}: BadgeProps) {
  return (
    <span className={`badge ${className}`}>
      {dot && <span className="badge-dot" />}
      {children}
    </span>
  );
}
