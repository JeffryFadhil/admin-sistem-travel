import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/ui/PageHeader";
import Link from "next/link";
import { Plus, Star, Wifi, Waves, BedDouble } from "lucide-react";
import DeleteDestinationButton from "./DeleteDestinationButton";

export default async function DestinationsPage() {
  const supabase = await createClient();

  const { data: destinations } = await supabase
    .from("destinations")
    .select("*, categories(name, icon)")
    .order("created_at", { ascending: false });

  return (
    <div className="p-8">
      <PageHeader
        title="Destinations"
        description={`${destinations?.length ?? 0} destinasi terdaftar`}
        action={
          <Link href="/admin/destinations/new" className="btn-primary">
            <Plus className="w-4 h-4" />
            Tambah Destinasi
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {destinations?.map((dest) => (
          <div
            key={dest.id}
            className="card border-white/5 hover:border-white/10 transition-all group overflow-hidden p-0"
          >
            {/* Cover image */}
            <div className="relative h-44 overflow-hidden">
              {dest.cover_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={dest.cover_image_url}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full bg-surface-800 flex items-center justify-center text-surface-200/20 text-xs">
                  No Image
                </div>
              )}
              {/* Featured badge */}
              {dest.is_featured && (
                <span className="absolute top-3 left-3 badge bg-brand-600/90 text-white text-[10px] border-0 backdrop-blur-sm">
                  ✦ Featured
                </span>
              )}
              {/* Rating */}
              <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded-lg px-2 py-1">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span className="text-white text-xs font-medium">
                  {dest.rating}
                </span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-display font-semibold text-white text-base leading-tight">
                  {dest.name}
                </h3>
              </div>
              <p className="text-xs text-surface-200/50 mb-3">
                {dest.city ? `${dest.city}, ` : ""}
                {dest.country}
              </p>

              {/* Amenities */}
              <div className="flex items-center gap-3 text-xs text-surface-200/40 mb-4">
                <span className="flex items-center gap-1">
                  <BedDouble className="w-3 h-3" />
                  {dest.beds} bed
                </span>
                {dest.has_pool && (
                  <span className="flex items-center gap-1">
                    <Waves className="w-3 h-3" />
                    Pool
                  </span>
                )}
                {dest.has_wifi && (
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3" />
                    WiFi
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <p className="font-display font-bold text-white">
                  {dest.price_per_night.toLocaleString("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    maximumFractionDigits: 0,
                  })}
                  <span className="text-xs font-body font-normal text-surface-200/40">
                    {" "}
                    /malam
                  </span>
                </p>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/destinations/${dest.id}/edit`}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Edit
                  </Link>
                  <DeleteDestinationButton id={dest.id} name={dest.name} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {destinations?.length === 0 && (
        <div className="card text-center py-16 border-dashed border-white/10">
          <p className="text-surface-200/30 text-sm">Belum ada destinasi.</p>
          <Link
            href="/admin/destinations/new"
            className="btn-primary mt-4 inline-flex"
          >
            <Plus className="w-4 h-4" />
            Tambah Destinasi Pertama
          </Link>
        </div>
      )}
    </div>
  );
}
