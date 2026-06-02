"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/context/UserContext";
import Image from "next/image";
import {
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  Users,
  Star,
  Tag,
  LogOut,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/destinations", label: "Destinations", icon: MapPin },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/categories", label: "Categories", icon: Tag },
];

interface SidebarProps {
  userEmail?: string;
}

export default function Sidebar({ userEmail }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { userName, avatarUrl } = useUser();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const isProfileActive = pathname === "/admin/profile";

  return (
    <aside
      className="fixed top-0 left-0 h-screen flex flex-col z-30"
      style={{ width: "var(--sidebar-width)" }}
    >
      {/* Sidebar bg */}
      <div className="absolute inset-0 bg-surface-900 border-r border-white/5" />

      <div className="relative flex flex-col h-full px-3 py-5">
        {/* Logo */}
        <div className="flex items-center gap-3 px-3 mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl shrink-0 bg-white/60">
            <Image
              src="/images/logo.png"
              alt="Lumina Travel"
              width={70}
              height={70}
              className="object-contain"
            />
          </div>
          <div>
            <p className="font-display font-bold text-white text-base leading-none">
              Lumina Travel
            </p>
            <p className="text-[10px] text-surface-200/40 font-mono uppercase tracking-wider mt-0.5">
              Admin Panel
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          <p className="px-3 text-[10px] font-medium text-surface-200/30 uppercase tracking-widest mb-3">
            Menu
          </p>
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={active ? "sidebar-link-active" : "sidebar-link"}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight className="w-3 h-3 opacity-40" />}
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div className="border-t border-white/5 pt-4 mt-4">
          <Link
            href="/admin/profile"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl mb-1 transition-all group ${
              isProfileActive
                ? "bg-brand-600/15 border border-brand-500/20"
                : "hover:bg-white/5 border border-transparent"
            }`}
          >
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-brand-600/30 border border-brand-500/30 flex items-center justify-center text-brand-300 font-medium text-sm shrink-0 overflow-hidden">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                userName?.charAt(0)?.toUpperCase() ?? "A"
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-100 truncate">
                {userName ?? "Admin"}
              </p>
              <p className="text-[11px] text-surface-200/40 truncate">
                {userEmail}
              </p>
            </div>
            <ChevronRight
              className={`w-3 h-3 shrink-0 transition-colors ${
                isProfileActive
                  ? "text-brand-400"
                  : "text-surface-200/20 group-hover:text-surface-200/40"
              }`}
            />
          </Link>

          <button
            onClick={handleLogout}
            className="sidebar-link w-full text-red-400/70 hover:text-red-400 hover:bg-red-500/5"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}