import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/ui/PageHeader";
import CategoryActions from "./CategoryActions";

const iconMap: Record<string, string> = {
  beach_access: "🏖️",
  terrain: "⛰️",
  location_city: "🏙️",
  forest: "🌳",
  water: "🏝️",
  wb_sunny: "🌵",
};

export default async function CategoriesPage() {
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("id");

  // Count destinations per category
  const { data: destCounts } = await supabase
    .from("destinations")
    .select("category_id");

  const countMap = (destCounts ?? []).reduce<Record<number, number>>((acc, d) => {
    if (d.category_id) acc[d.category_id] = (acc[d.category_id] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-8">
      <PageHeader
        title="Categories"
        description="Kelola kategori destinasi"
        action={<CategoryActions mode="add" />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories?.map((cat) => (
          <div key={cat.id} className="card border-white/5 hover:border-white/10 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-brand-600/15 border border-brand-500/20 flex items-center justify-center text-2xl">
                {iconMap[cat.icon ?? ""] ?? "📍"}
              </div>
              <CategoryActions mode="edit" category={cat} />
            </div>

            <h3 className="font-display font-semibold text-white text-lg mb-1">{cat.name}</h3>
            <p className="text-xs text-surface-200/40 font-mono">{cat.icon ?? "no icon"}</p>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
              <span className="text-xs text-surface-200/40">
                {countMap[cat.id] ?? 0} destinasi
              </span>
              <div
                className="h-1.5 rounded-full bg-brand-600/20 flex-1 ml-3"
                title={`${countMap[cat.id] ?? 0} destinasi`}
              >
                <div
                  className="h-full rounded-full bg-brand-500 transition-all"
                  style={{
                    width: `${Math.min(100, ((countMap[cat.id] ?? 0) / Math.max(1, Math.max(...Object.values(countMap)))) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
