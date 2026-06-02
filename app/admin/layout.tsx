import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/layout/Sidebar";
import { UserProvider } from "@/context/UserContext";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email, avatar_url")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "pegawai") {
    redirect("/login?error=unauthorized");
  }

  return (
    <UserProvider
      initialName={profile.full_name}
      initialAvatar={profile.avatar_url}
    >
      <div className="min-h-screen flex">
        <Sidebar
          userEmail={profile.email ?? user.email}
        />

        {/* Main content */}
        <main
          className="flex-1 min-h-screen"
          style={{ marginLeft: "var(--sidebar-width)" }}
        >
          <div className="min-h-screen bg-surface-950 bg-grid-pattern bg-grid">
            {children}
          </div>
        </main>
      </div>
    </UserProvider>
  );
}