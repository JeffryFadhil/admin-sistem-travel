import StatusBadge from "@/components/ui/StatusBadge";
import { BookingStatus } from "@/types";

interface BookingRow {
  id: string;
  status: BookingStatus;
  total_price: number;
  check_in: string;
  profiles: { full_name: string | null; email: string | null } | null;
  destinations: { name: string; country: string } | null;
}

export default function RecentBookingsTable({ bookings }: { bookings: BookingRow[] }) {
  return (
    <div className="card h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-medium text-surface-200/50 uppercase tracking-wider mb-1">Bookings</p>
          <p className="font-display text-xl font-bold text-white">Terbaru</p>
        </div>
      </div>

      <div className="space-y-3">
        {bookings.length === 0 ? (
          <p className="text-surface-200/30 text-sm text-center py-8">Belum ada booking</p>
        ) : (
          bookings.map((b) => (
            <div
              key={b.id}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-brand-600/20 flex items-center justify-center text-brand-300 text-xs font-medium shrink-0">
                {(b.profiles?.full_name ?? b.profiles?.email ?? "?")
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-100 truncate">
                  {b.profiles?.full_name ?? b.profiles?.email ?? "Unknown"}
                </p>
                <p className="text-xs text-surface-200/40 truncate">
                  {b.destinations?.name ?? "—"}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-medium text-white">
                  {b.total_price.toLocaleString("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    maximumFractionDigits: 0,
                  })}
                </p>
                <StatusBadge status={b.status} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
