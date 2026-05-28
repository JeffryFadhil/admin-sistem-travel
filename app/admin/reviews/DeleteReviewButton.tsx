"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

export default function DeleteReviewButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Hapus ulasan ini?")) return;
    setLoading(true);
    const supabase = createClient();
    await supabase.from("reviews").delete().eq("id", id);
    router.refresh();
    setLoading(false);
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="btn-danger !py-2 !px-3 shrink-0"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  );
}
