"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Destination, Category } from "@/types";
import { Save, ArrowLeft, UploadCloud, X, ImageIcon } from "lucide-react";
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

  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    destination?.cover_image_url ?? null
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar (JPG, PNG, WebP, dll).");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5MB.");
      return;
    }

    setError(null);
    setImageFile(file);

    // Show local preview immediately
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setForm((prev) => ({ ...prev, cover_image_url: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  /**
   * Upload image to Supabase Storage and return the public URL.
   * Bucket name: "destination-images" — pastikan sudah dibuat di Supabase
   * dengan policy public read.
   */
  const uploadImage = async (file: File): Promise<string> => {
    setUploadingImage(true);
    const supabase = createClient();

    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filePath = `covers/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("destination-images")
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      setUploadingImage(false);
      throw new Error(`Upload gagal: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from("destination-images")
      .getPublicUrl(filePath);

    setUploadingImage(false);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let coverImageUrl = form.cover_image_url;

    // If a new file was chosen, upload it first
    if (imageFile) {
      try {
        coverImageUrl = await uploadImage(imageFile);
      } catch (uploadErr: unknown) {
        setError(uploadErr instanceof Error ? uploadErr.message : "Upload gagal.");
        setLoading(false);
        return;
      }
    }

    const supabase = createClient();
    const payload = {
      name: form.name,
      country: form.country,
      city: form.city || null,
      description: form.description || null,
      price_per_night: parseFloat(form.price_per_night),
      cover_image_url: coverImageUrl || null,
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
        <Link href="/admin/destinations" className="btn-secondary py-2! px-3!">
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

        {/* Informasi Dasar */}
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

        {/* Fasilitas */}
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

        {/* Media — Upload */}
        <div className="card space-y-4">
          <p className="text-xs font-medium text-surface-200/40 uppercase tracking-wider border-b border-white/5 pb-3">
            Media
          </p>

          <label className="label">Cover Image</label>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="sr-only"
            id="cover-image-input"
          />

          {imagePreview ? (
            /* Preview with remove button */
            <div className="relative w-full h-48 rounded-xl overflow-hidden border border-white/10 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <label
                  htmlFor="cover-image-input"
                  className="btn-secondary text-xs py-1.5 px-3 cursor-pointer"
                >
                  Ganti Gambar
                </label>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="btn-danger text-xs py-1.5 px-3"
                >
                  <X className="w-3 h-3" />
                  Hapus
                </button>
              </div>
              {/* File name badge */}
              {imageFile && (
                <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1.5">
                  <ImageIcon className="w-3 h-3 text-white/60" />
                  <span className="text-white/80 text-[10px] font-mono truncate max-w-50">
                    {imageFile.name}
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* Upload dropzone */
            <label
              htmlFor="cover-image-input"
              className="flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed border-white/10 hover:border-brand-500/50 hover:bg-brand-600/5 transition-all cursor-pointer group"
            >
              <div className="flex flex-col items-center gap-3 text-center px-4">
                <div className="w-10 h-10 rounded-full bg-surface-800 flex items-center justify-center group-hover:bg-brand-600/20 transition-colors">
                  <UploadCloud className="w-5 h-5 text-surface-200/40 group-hover:text-brand-400 transition-colors" />
                </div>
                <div>
                  <p className="text-sm text-surface-200/60 group-hover:text-surface-200/80 transition-colors">
                    Klik untuk upload gambar
                  </p>
                  <p className="text-xs text-surface-200/30 mt-0.5">
                    JPG, PNG, WebP — maks. 5MB
                  </p>
                </div>
              </div>
            </label>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={loading || uploadingImage} className="btn-primary">
            {loading || uploadingImage ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {uploadingImage
              ? "Mengupload gambar..."
              : loading
              ? "Menyimpan..."
              : isEditing
              ? "Simpan Perubahan"
              : "Tambah Destinasi"}
          </button>
          <Link href="/admin/destinations" className="btn-secondary">
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}