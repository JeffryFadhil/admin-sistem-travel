import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import DestinationForm from "../../DestinationForm";

export default async function EditDestinationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: destination }, { data: categories }] = await Promise.all([
    supabase.from("destinations").select("*").eq("id", id).single(),
    supabase.from("categories").select("*").order("name"),
  ]);

  if (!destination) notFound();

  return <DestinationForm destination={destination} categories={categories ?? []} />;
}
