"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Destination, Category } from "@/types";
import { Save, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Props {
  destination?: Destination;
  categories: Category[];
}

export default function DestinationForm({ destination, categories }: Props) {
  const router = useRouter();
  const isEditing = !!destination;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: destination?.name ?? "",
    country: destination?.country ?? "",
    city: destination?.city ?? "",
    description: destination?.description ?? "",
    price_per_night: destination?.price_per_night?.toString() ?? "",
    cover_image_url: destination?.cover_image_url ?? "",
    beds: destination?.beds?.toString() ?? "1",
    baths: destination?.baths?.toString() ?? "1",
    has_pool: destination?.has_pool ?? false,
    has_wifi: destination?.has_wifi ?? true,
    is_featured: destination?.is_featured ?? false,
    category_id: destination?.category_id?.toString() ?? "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const payload = {
      name: form.name,
      country: form.country,
      city: form.city || null,
      description: form.description || null,
      price_per_night: parseFloat(form.price_per_night),
      cover_image_url: form.cover_image_url || null,
      beds: parseInt(form.beds),
      baths: parseInt(form.baths),
      has_pool: form.has_pool,
      has_wifi: form.has_wifi,
      is_featured: form.is_featured,
      category_id: form.category_id ? parseInt(form.category_id) : null,
    };

    const { error: dbError } = isEditing
      ? await supabase.from("destinations").update(payload).eq("id", destination!.id)
      : await supabase.from("destinations").insert(payload);

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
      return;
    }

    router.push("/admin/destinations");
    router.refresh();
  };

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/destinations" className="btn-secondary !py-2 !px-3">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            {isEditing ? "Edit Destinasi" : "Tambah Destinasi"}
          </h1>
          <p className="text-surface-200/50 text-sm mt-0.5">
            {isEditing ? `Mengedit ${destination!.name}` : "Isi form untuk menambah destinasi baru"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="card space-y-5">
          <p className="text-xs font-medium text-surface-200/40 uppercase tracking-wider border-b border-white/5 pb-3">
            Informasi Dasar
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Nama Destinasi *</label>
              <input name="name" className="input" value={form.name} onChange={handleChange} required placeholder="Contoh: Bali Beach Resort" />
            </div>
            <div>
              <label className="label">Negara *</label>
              <input name="country" className="input" value={form.country} onChange={handleChange} required placeholder="Indonesia" />
            </div>
            <div>
              <label className="label">Kota</label>
              <input name="city" className="input" value={form.city} onChange={handleChange} placeholder="Ubud" />
            </div>
            <div className="col-span-2">
              <label className="label">Deskripsi</label>
              <textarea name="description" className="input min-h-28 resize-none" value={form.description} onChange={handleChange} placeholder="Deskripsi singkat tentang destinasi..." />
            </div>
            <div>
              <label className="label">Kategori</label>
              <select name="category_id" className="input" value={form.category_id} onChange={handleChange}>
                <option value="">Pilih kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Harga Per Malam (USD) *</label>
              <input name="price_per_night" type="number" min="0" step="0.01" className="input" value={form.price_per_night} onChange={handleChange} required placeholder="250" />
            </div>
          </div>
        </div>

        <div className="card space-y-5">
          <p className="text-xs font-medium text-surface-200/40 uppercase tracking-wider border-b border-white/5 pb-3">
            Fasilitas
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Jumlah Kamar</label>
              <input name="beds" type="number" min="1" className="input" value={form.beds} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Jumlah Kamar Mandi</label>
              <input name="baths" type="number" min="1" className="input" value={form.baths} onChange={handleChange} />
            </div>
          </div>
          <div className="flex items-center gap-6">
            {[
              { name: "has_pool",    label: "Kolam Renang" },
              { name: "has_wifi",    label: "WiFi" },
              { name: "is_featured", label: "Featured" },
            ].map((opt) => (
              <label key={opt.name} className="flex items-center gap-2 cursor-pointer select-none">
                <div className="relative">
                  <input
                    type="checkbox"
                    name={opt.name}
                    checked={form[opt.name as keyof typeof form] as boolean}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-surface-800 rounded-full peer-checked:bg-brand-600 transition-colors border border-white/10 peer-checked:border-brand-500" />
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4 shadow-sm" />
                </div>
                <span className="text-sm text-surface-200/70">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="card space-y-4">
          <p className="text-xs font-medium text-surface-200/40 uppercase tracking-wider border-b border-white/5 pb-3">
            Media
          </p>
          <div>
            <label className="label">Cover Image URL</label>
            <input name="cover_image_url" className="input font-mono text-xs" value={form.cover_image_url} onChange={handleChange} placeholder="https://images.unsplash.com/..." />
          </div>
          {form.cover_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.cover_image_url} alt="Preview" className="w-full h-48 object-cover rounded-xl border border-white/10" />
          )}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isEditing ? "Simpan Perubahan" : "Tambah Destinasi"}
          </button>
          <Link href="/admin/destinations" className="btn-secondary">
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}
