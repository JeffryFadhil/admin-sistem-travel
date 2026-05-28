import { createClient } from "@/lib/supabase/server";
import DestinationForm from "../DestinationForm";

export default async function NewDestinationPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return <DestinationForm categories={categories ?? []} />;
}
