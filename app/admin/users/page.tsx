import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/ui/PageHeader";
import { User, Briefcase, Phone, MapPin, Calendar } from "lucide-react";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("*, customers(phone, address, total_bookings, date_of_birth), pegawai(employee_code, department, position, phone)")
    .order("created_at", { ascending: false });

  if (role === "customer" || role === "pegawai") {
    query = query.eq("role", role);
  }

  const { data: users } = await query;

  return (
    <div className="p-8">
      <PageHeader
        title="Users"
        description={`${users?.length ?? 0} pengguna terdaftar`}
      />

      {/* Filter */}
      <div className="flex items-center gap-2 mb-6">
        {[
          { value: "", label: "Semua" },
          { value: "customer", label: "Customer" },
          { value: "pegawai", label: "Pegawai" },
        ].map(({ value, label }) => {
          const active = (value === "" && !role) || value === role;
          const href = value ? `/admin/users?role=${value}` : "/admin/users";
          return (
            <a
              key={value}
              href={href}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-brand-600/20 text-brand-300 border border-brand-500/30"
                  : "bg-white/5 text-surface-200/50 hover:text-surface-100 border border-transparent"
              }`}
            >
              {label}
            </a>
          );
        })}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {users?.map((u) => {
          const isCustomer = u.role === "customer";
          const customer = u.customers as any;
          const pegawai = u.pegawai as any;

          return (
            <div key={u.id} className="card border-white/5 hover:border-white/10 transition-all">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-display font-bold shrink-0 ${isCustomer ? "bg-purple-500/20 text-purple-300" : "bg-brand-600/20 text-brand-300"}`}>
                  {(u.full_name ?? u.email ?? "?").charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-medium text-surface-100 truncate">
                      {u.full_name ?? "—"}
                    </p>
                    <span className={`badge text-[10px] ${isCustomer ? "bg-purple-500/15 text-purple-400 border border-purple-500/20" : "bg-brand-500/15 text-brand-400 border border-brand-500/20"}`}>
                      {isCustomer ? <User className="w-2.5 h-2.5" /> : <Briefcase className="w-2.5 h-2.5" />}
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-surface-200/40 truncate">{u.email}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
                {isCustomer && customer && (
                  <>
                    {customer.phone && (
                      <div className="flex items-center gap-2 text-xs text-surface-200/50">
                        <Phone className="w-3 h-3" />
                        {customer.phone}
                      </div>
                    )}
                    {customer.address && (
                      <div className="flex items-center gap-2 text-xs text-surface-200/50">
                        <MapPin className="w-3 h-3" />
                        {customer.address}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-surface-200/50">
                      <Calendar className="w-3 h-3" />
                      {customer.total_bookings ?? 0} booking
                    </div>
                  </>
                )}

                {!isCustomer && pegawai && (
                  <>
                    {pegawai.employee_code && (
                      <div className="flex items-center gap-2 text-xs text-surface-200/50">
                        <span className="font-mono text-brand-400">{pegawai.employee_code}</span>
                      </div>
                    )}
                    {pegawai.department && (
                      <div className="flex items-center gap-2 text-xs text-surface-200/50">
                        <Briefcase className="w-3 h-3" />
                        {pegawai.department} — {pegawai.position ?? "—"}
                      </div>
                    )}
                    {pegawai.phone && (
                      <div className="flex items-center gap-2 text-xs text-surface-200/50">
                        <Phone className="w-3 h-3" />
                        {pegawai.phone}
                      </div>
                    )}
                  </>
                )}

                <p className="text-xs text-surface-200/30">
                  Bergabung {new Date(u.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {users?.length === 0 && (
        <div className="card text-center py-16 border-dashed border-white/10">
          <p className="text-surface-200/30 text-sm">Tidak ada pengguna ditemukan.</p>
        </div>
      )}
    </div>
  );
}
