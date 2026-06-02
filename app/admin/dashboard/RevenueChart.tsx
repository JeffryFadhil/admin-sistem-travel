"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { useMemo, useState } from "react";
import { TrendingUp, TrendingDown, BarChart2, Activity } from "lucide-react";

interface Booking {
  total_price: number;
  created_at: string;
}

function aggregateByMonth(bookings: Booking[]) {
  const map: Record<string, number> = {};
  bookings.forEach((b) => {
    const date = new Date(b.created_at);
    const key = date.toLocaleString("id-ID", {
      month: "short",
      year: "2-digit",
    });
    map[key] = (map[key] ?? 0) + b.total_price;
  });
  return Object.entries(map)
    .slice(-7)
    .map(([month, revenue]) => ({ month, revenue }));
}

function formatRupiah(value: number) {
  if (value >= 1_000_000_000)
    return `Rp ${(value / 1_000_000_000).toFixed(1)}M`;
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1)}jt`;
  if (value >= 1_000) return `Rp ${(value / 1_000).toFixed(0)}rb`;
  return `Rp ${value}`;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-900 border border-white/10 rounded-xl px-4 py-3 shadow-2xl backdrop-blur-sm">
        <p className="text-xs text-surface-200/50 mb-1.5 uppercase tracking-wider">
          {label}
        </p>
        <p className="font-display font-bold text-white text-lg">
          {payload[0].value.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
          })}
        </p>
      </div>
    );
  }
  return null;
};

export default function RevenueChart({ bookings }: { bookings: Booking[] }) {
  const data = useMemo(() => aggregateByMonth(bookings), [bookings]);
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const totalRevenue = useMemo(
    () => data.reduce((sum, d) => sum + d.revenue, 0),
    [data]
  );

  const avgRevenue = data.length > 0 ? totalRevenue / data.length : 0;

  const trend = useMemo(() => {
    if (data.length < 2) return null;
    const last = data[data.length - 1].revenue;
    const prev = data[data.length - 2].revenue;
    if (prev === 0) return null;
    return ((last - prev) / prev) * 100;
  }, [data]);

  const peakMonth = useMemo(() => {
    if (data.length === 0) return null;
    return data.reduce((a, b) => (a.revenue > b.revenue ? a : b));
  }, [data]);

  return (
    <div className="card h-full flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-surface-200/50 uppercase tracking-wider mb-1">
            Revenue
          </p>
          <p className="font-display text-xl font-bold text-white">
            Tren Pendapatan
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Chart type toggle */}
          <div className="flex items-center gap-1 bg-surface-800 rounded-lg p-1">
            <button
              onClick={() => setChartType("area")}
              className={`p-1.5 rounded-md transition-all ${
                chartType === "area"
                  ? "bg-brand-600 text-white"
                  : "text-surface-200/40 hover:text-surface-200/70"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setChartType("bar")}
              className={`p-1.5 rounded-md transition-all ${
                chartType === "bar"
                  ? "bg-brand-600 text-white"
                  : "text-surface-200/40 hover:text-surface-200/70"
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20">
            7 bulan terakhir
          </span>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3">
        {/* Total */}
        <div className="bg-surface-800/60 rounded-xl p-3 border border-white/5">
          <p className="text-[10px] text-surface-200/40 uppercase tracking-wider mb-1">
            Total
          </p>
          <p className="font-display font-bold text-white text-sm">
            {formatRupiah(totalRevenue)}
          </p>
        </div>

        {/* Rata-rata */}
        <div className="bg-surface-800/60 rounded-xl p-3 border border-white/5">
          <p className="text-[10px] text-surface-200/40 uppercase tracking-wider mb-1">
            Rata-rata
          </p>
          <p className="font-display font-bold text-white text-sm">
            {formatRupiah(avgRevenue)}
          </p>
        </div>

        {/* Trend */}
        <div className="bg-surface-800/60 rounded-xl p-3 border border-white/5">
          <p className="text-[10px] text-surface-200/40 uppercase tracking-wider mb-1">
            Tren
          </p>
          {trend !== null ? (
            <p
              className={`font-display font-bold text-sm flex items-center gap-1 ${
                trend >= 0 ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {trend >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {Math.abs(trend).toFixed(1)}%
            </p>
          ) : (
            <p className="font-display font-bold text-white/30 text-sm">—</p>
          )}
        </div>
      </div>

      {/* Chart */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 gap-2">
          <div className="w-10 h-10 rounded-full bg-surface-800 flex items-center justify-center">
            <BarChart2 className="w-5 h-5 text-surface-200/20" />
          </div>
          <p className="text-surface-200/30 text-sm">Belum ada data revenue</p>
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={200}>
            {chartType === "area" ? (
              <AreaChart
                data={data}
                margin={{ top: 5, right: 5, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="colorRevenue"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.04)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatRupiah(v)}
                  width={60}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#colorRevenue)"
                  dot={{ fill: "#6366f1", strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 6, fill: "#818cf8", strokeWidth: 0 }}
                />
              </AreaChart>
            ) : (
              <BarChart
                data={data}
                margin={{ top: 5, right: 5, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="colorBar"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={1} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.7} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.04)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatRupiah(v)}
                  width={60}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="revenue"
                  fill="url(#colorBar)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            )}
          </ResponsiveContainer>

          {/* Peak month info */}
          {peakMonth && (
            <div className="flex items-center gap-2 pt-1 border-t border-white/5">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-400" />
              <p className="text-xs text-surface-200/40">
                Pendapatan tertinggi:{" "}
                <span className="text-surface-200/70 font-medium">
                  {peakMonth.month}
                </span>{" "}
                —{" "}
                <span className="text-brand-400 font-medium">
                  {formatRupiah(peakMonth.revenue)}
                </span>
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}