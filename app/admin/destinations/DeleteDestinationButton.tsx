"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

export default function DeleteDestinationButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Hapus destinasi "${name}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setLoading(true);
    const supabase = createClient();
    await supabase.from("destinations").delete().eq("id", id);
    router.refresh();
    setLoading(false);
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="btn-danger text-xs py-1.5 px-3"
    >
      <Trash2 className="w-3 h-3" />
    </button>
  );
}
