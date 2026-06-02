import { createClient } from "@/lib/supabase/server";
import {
  MapPin,
  CalendarCheck,
  Users,
  Banknote,
  Clock,
  Star,
} from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import RecentBookingsTable from "./RecentBookingsTable";
import RevenueChart from "./RevenueChart";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    { count: totalDestinations },
    { count: totalBookings },
    { count: pendingBookings },
    { count: totalUsers },
    { data: revenueData },
    { data: recentBookings },
  ] = await Promise.all([
    supabase.from("destinations").select("*", { count: "exact", head: true }),
    supabase.from("bookings").select("*", { count: "exact", head: true }),
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "customer"),
    supabase
      .from("bookings")
      .select("total_price, created_at")
      .eq("status", "completed"), // ✅ Hanya hitung status completed
    supabase
      .from("bookings")
      .select(
        "id, created_at, status, total_price, guests, check_in, check_out, profiles(full_name, email), destinations(name, country)",
      )
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const totalRevenue =
    revenueData?.reduce((sum, b) => sum + (b.total_price ?? 0), 0) ?? 0;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-white tracking-tight">
          Dashboard
        </h1>
        <p className="text-surface-200/50 text-sm mt-1">
          Selamat datang kembali! Berikut ringkasan aktivitas Lumina Travel.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Total Destinations"
          value={totalDestinations ?? 0}
          icon={MapPin}
          accent="brand"
        />
        <StatCard
          label="Total Bookings"
          value={totalBookings ?? 0}
          icon={CalendarCheck}
          accent="green"
        />
        <StatCard
          label="Pending Bookings"
          value={pendingBookings ?? 0}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Total Customers"
          value={totalUsers ?? 0}
          icon={Users}
          accent="purple"
        />
        <StatCard
          label="Total Revenue"
          value={`Rp ${(totalRevenue / 1000000).toFixed(1)}jt`}
          icon={Banknote} // ✅ Icon lebih relevan
          accent="green"
        />
        <StatCard label="Avg Rating" value="4.8" icon={Star} accent="amber" />
      </div>

      {/* Charts + Recent */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3">
          <RevenueChart bookings={revenueData ?? []} />
        </div>
        <div className="xl:col-span-2">
          <RecentBookingsTable bookings={recentBookings ?? []} />
        </div>
      </div>
    </div>
  );
}