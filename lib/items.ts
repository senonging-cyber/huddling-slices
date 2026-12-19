import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { todayInKorea } from "@/lib/today";

export type Item = { id: string; name: string; bought: boolean };

// 아직 사지 않은 것과 오늘 산 것을 남긴 순서대로 (decisions.md D12).
export async function getItems(): Promise<Item[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .select("id, name, bought_at")
    .eq("user_id", user.id)
    .or(`bought_at.is.null,bought_at.gte.${todayInKorea()}T00:00:00+09:00`)
    .order("created_at");
  if (error) {
    throw new Error(`살 것을 불러오지 못했어요: ${error.message}`);
  }
  return data.map(({ id, name, bought_at }) => ({
    id,
    name,
    bought: bought_at !== null,
  }));
}
