import { BookingStatus } from "@/types";

interface BadgeProps {
  status: BookingStatus;
}

const statusConfig: Record<BookingStatus, { label: string; className: string }> = {
  pending:   { label: "Pending",    className: "bg-amber-500/15 text-amber-400 border border-amber-500/20" },
  confirmed: { label: "Confirmed",  className: "bg-green-500/15 text-green-400 border border-green-500/20" },
  cancelled: { label: "Cancelled",  className: "bg-red-500/15 text-red-400 border border-red-500/20" },
  completed: { label: "Completed",  className: "bg-brand-500/15 text-brand-400 border border-brand-500/20" },
};

export default function StatusBadge({ status }: BadgeProps) {
  const config = statusConfig[status];
  return (
    <span className={`badge ${config.className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {config.label}
    </span>
  );
}
