import { createAdminClient } from "@/lib/supabase/admin";
import PageHeader from "@/components/ui/PageHeader";
import DeleteReviewButton from "./DeleteReviewButton";
import { Star } from "lucide-react";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            i <= rating
              ? "text-amber-400 fill-amber-400"
              : "text-surface-200/20"
          }`}
        />
      ))}
    </div>
  );
}

export default async function ReviewsPage() {
  const supabase = createAdminClient();

  const { data: reviews, error } = await supabase
    .from("reviews")
    .select("*, profiles(full_name, email), destinations(name, country)")
    .order("created_at", { ascending: false });

  console.log("REVIEWS:", reviews);
  console.log("ERROR:", error);

  const avgRating =
    reviews && reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  return (
    <div className="p-8">
      <PageHeader
        title="Reviews"
        description={`${reviews?.length ?? 0} ulasan · Rata-rata ${avgRating} ⭐`}
      />

      <div className="space-y-4">
        {reviews?.map((r) => (
          <div
            key={r.id}
            className="card border-white/5 hover:border-white/8 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-medium text-sm shrink-0">
                  {(r.profiles?.full_name ?? r.profiles?.email ?? "?")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mb-1">
                    <p className="font-medium text-surface-100 text-sm">
                      {r.profiles?.full_name ?? r.profiles?.email ?? "Unknown"}
                    </p>
                    <StarRating rating={r.rating} />
                    <span className="text-xs text-surface-200/30">
                      {new Date(r.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <span className="badge bg-surface-800 text-surface-200/60 text-[10px]">
                      {r.destinations?.name ?? "—"}, {r.destinations?.country}
                    </span>
                  </div>

                  {r.comment && (
                    <p className="text-sm text-surface-200/70 leading-relaxed line-clamp-3">
                      {r.comment}
                    </p>
                  )}
                </div>
              </div>

              <DeleteReviewButton id={r.id} />
            </div>
          </div>
        ))}
      </div>

      {reviews?.length === 0 && (
        <div className="card text-center py-16 border-dashed border-white/10">
          <p className="text-surface-200/30 text-sm">Belum ada ulasan.</p>
        </div>
      )}
    </div>
  );
}
