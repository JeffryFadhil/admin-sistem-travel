"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BookingStatus } from "@/types";
import { ChevronDown } from "lucide-react";

const statusOptions: BookingStatus[] = ["pending", "confirmed", "cancelled", "completed"];

export default function UpdateBookingStatus({
  id,
  currentStatus,
}: {
  id: string;
  currentStatus: BookingStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLoading(true);
    const supabase = createClient();
    await supabase.from("bookings").update({ status: e.target.value }).eq("id", id);
    router.refresh();
    setLoading(false);
  };

  return (
    <div className="relative">
      <select
        value={currentStatus}
        onChange={handleChange}
        disabled={loading}
        className="appearance-none bg-surface-800 border border-white/10 rounded-lg px-3 py-1.5 pr-7 text-xs text-surface-100 cursor-pointer focus:outline-none focus:border-brand-500 disabled:opacity-50 transition-colors hover:border-white/20"
      >
        {statusOptions.map((s) => (
          <option key={s} value={s}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-surface-200/40 pointer-events-none" />
    </div>
  );
}
