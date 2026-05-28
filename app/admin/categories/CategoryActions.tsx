"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Category } from "@/types";
import { Plus, Pencil, Trash2, X, Save } from "lucide-react";

interface Props {
  mode: "add" | "edit";
  category?: Category;
}

export default function CategoryActions({ mode, category }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    if (mode === "add") {
      await supabase.from("categories").insert({ name, icon: icon || null });
    } else {
      await supabase.from("categories").update({ name, icon: icon || null }).eq("id", category!.id);
    }

    setOpen(false);
    setLoading(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!confirm(`Hapus kategori "${category?.name}"?`)) return;
    const supabase = createClient();
    await supabase.from("categories").delete().eq("id", category!.id);
    router.refresh();
  };

  if (mode === "add") {
    return (
      <>
        <button onClick={() => setOpen(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Tambah Kategori
        </button>

        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <div className="relative card w-full max-w-md border-white/10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-bold text-white text-xl">Tambah Kategori</h2>
                <button onClick={() => setOpen(false)} className="text-surface-200/40 hover:text-surface-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Nama Kategori *</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Beaches" />
                </div>
                <div>
                  <label className="label">Icon (Material Icons name)</label>
                  <input className="input font-mono" value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="beach_access" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                    <Save className="w-4 h-4" />
                    Simpan
                  </button>
                  <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  // Edit mode
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => setOpen(true)} className="btn-secondary !py-1.5 !px-3">
        <Pencil className="w-3.5 h-3.5" />
      </button>
      <button onClick={handleDelete} className="btn-danger !py-1.5 !px-3">
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative card w-full max-w-md border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-white text-xl">Edit Kategori</h2>
              <button onClick={() => setOpen(false)} className="text-surface-200/40 hover:text-surface-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Nama Kategori *</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="label">Icon</label>
                <input className="input font-mono" value={icon} onChange={(e) => setIcon(e.target.value)} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" />
                  Simpan
                </button>
                <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
