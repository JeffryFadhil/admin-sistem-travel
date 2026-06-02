import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import UpdateBookingStatus from "./UpdateBookingStatus";
import { BookingStatus } from "@/types";
import { CalendarRange, Users } from "lucide-react";

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();
  
  let query = supabase
    .from("bookings")
    .select("*, profiles(full_name, email), destinations(name, country, cover_image_url)")
    .order("created_at", { ascending: false });

  if (status && ["pending", "confirmed", "cancelled", "completed"].includes(status)) {
    query = query.eq("status", status);
  }

  const { data: bookings } = await query;

  const statusOptions: (BookingStatus | "all")[] = ["all", "pending", "confirmed", "cancelled", "completed"];

  return (
    <div className="p-8">
      <PageHeader
        title="Bookings"
        description={`${bookings?.length ?? 0} booking ditemukan`}
      />

      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {statusOptions.map((s) => {
          const active = (s === "all" && !status) || s === status;
          const href = s === "all" ? "/admin/bookings" : `/admin/bookings?status=${s}`;
          return (
            <a
              key={s}
              href={href}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-brand-600/20 text-brand-300 border border-brand-500/30"
                  : "bg-white/5 text-surface-200/50 hover:text-surface-100 hover:bg-white/8 border border-transparent"
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </a>
          );
        })}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-4 text-xs font-medium text-surface-200/40 uppercase tracking-wider">Pelanggan</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-surface-200/40 uppercase tracking-wider">Destinasi</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-surface-200/40 uppercase tracking-wider">Tanggal</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-surface-200/40 uppercase tracking-wider">Tamu</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-surface-200/40 uppercase tracking-wider">Total</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-surface-200/40 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {bookings?.map((b) => (
                <tr key={b.id} className="table-row-hover">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-surface-100">
                        {b.profiles?.full_name ?? "—"}
                      </p>
                      <p className="text-xs text-surface-200/40">{b.profiles?.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-surface-100">{b.destinations?.name ?? "—"}</p>
                      <p className="text-xs text-surface-200/40">{b.destinations?.country}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-surface-200/60">
                      <CalendarRange className="w-3.5 h-3.5 shrink-0" />
                      <div>
                        <p className="text-xs">{new Date(b.check_in).toLocaleDateString("id-ID")}</p>
                        <p className="text-xs">→ {new Date(b.check_out).toLocaleDateString("id-ID")}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-surface-200/60">
                      <Users className="w-3.5 h-3.5" />
                      <span>{b.guests}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-display font-semibold text-white">
                      {b.total_price.toLocaleString("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    maximumFractionDigits: 0,
                  })}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={b.status as BookingStatus} />
                  </td>
                  <td className="px-6 py-4">
                    <UpdateBookingStatus id={b.id} currentStatus={b.status as BookingStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {bookings?.length === 0 && (
            <div className="text-center py-16 text-surface-200/30 text-sm">
              Tidak ada booking ditemukan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
  
}
