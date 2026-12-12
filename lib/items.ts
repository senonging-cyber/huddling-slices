import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type Item = { id: string; name: string };

// 아직 사지 않은 것의 개수.
export async function countItems(): Promise<number> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("items")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .is("bought_at", null);
  if (error) {
    throw new Error(`살 것 개수를 세지 못했어요: ${error.message}`);
  }
  return count ?? 0;
}

// 아직 사지 않은 것을 남긴 순서대로.
export async function getItems(): Promise<Item[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .select("id, name")
    .eq("user_id", user.id)
    .is("bought_at", null)
    .order("created_at");
  if (error) {
    throw new Error(`살 것을 불러오지 못했어요: ${error.message}`);
  }
  return data;
}
