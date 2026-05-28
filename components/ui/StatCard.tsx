import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; positive?: boolean };
  accent?: "brand" | "green" | "amber" | "red" | "purple";
}

const accentMap = {
  brand:  { bg: "bg-brand-600/15",  border: "border-brand-500/20",  text: "text-brand-400",  icon: "bg-brand-600/20" },
  green:  { bg: "bg-green-500/10",  border: "border-green-500/20",  text: "text-green-400",  icon: "bg-green-500/20" },
  amber:  { bg: "bg-amber-500/10",  border: "border-amber-500/20",  text: "text-amber-400",  icon: "bg-amber-500/20" },
  red:    { bg: "bg-red-500/10",    border: "border-red-500/20",    text: "text-red-400",    icon: "bg-red-500/20"   },
  purple: { bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-400", icon: "bg-purple-500/20" },
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = "brand",
}: StatCardProps) {
  const a = accentMap[accent];

  return (
    <div className={`card border ${a.border} relative overflow-hidden group hover:border-opacity-40 transition-all duration-300`}>
      {/* Subtle glow on hover */}
      <div className={`absolute inset-0 ${a.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl`} />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-xs font-medium text-surface-200/50 uppercase tracking-wider mb-3">{label}</p>
          <p className="font-display text-3xl font-bold text-white tracking-tight">{value}</p>
          {trend && (
            <p className={`text-xs mt-2 font-medium ${trend.positive !== false ? "text-green-400" : "text-red-400"}`}>
              {trend.value}
            </p>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl ${a.icon} flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${a.text}`} />
        </div>
      </div>
    </div>
  );
}
