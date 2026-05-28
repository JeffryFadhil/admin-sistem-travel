"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useMemo } from "react";

interface Booking {
  total_price: number;
  created_at: string;
}

function aggregateByMonth(bookings: Booking[]) {
  const map: Record<string, number> = {};
  bookings.forEach((b) => {
    const date = new Date(b.created_at);
    const key = date.toLocaleString("id-ID", { month: "short", year: "2-digit" });
    map[key] = (map[key] ?? 0) + b.total_price;
  });
  return Object.entries(map)
    .slice(-7)
    .map(([month, revenue]) => ({ month, revenue }));
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-900 border border-white/10 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-xs text-surface-200/50 mb-1">{label}</p>
        <p className="font-display font-bold text-white text-base">
          ${payload[0].value.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

export default function RevenueChart({ bookings }: { bookings: Booking[] }) {
  const data = useMemo(() => aggregateByMonth(bookings), [bookings]);

  return (
    <div className="card h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-medium text-surface-200/50 uppercase tracking-wider mb-1">Revenue</p>
          <p className="font-display text-xl font-bold text-white">Tren Pendapatan</p>
        </div>
        <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20">
          7 bulan terakhir
        </span>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-surface-200/30 text-sm">
          Belum ada data revenue
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="month"
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#6366f1"
              strokeWidth={2}
              fill="url(#colorRevenue)"
              dot={{ fill: "#6366f1", strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, fill: "#818cf8" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
