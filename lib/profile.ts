import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// 내 귀가 시간("HH:MM")을 불러온다. 아직 정하지 않았으면 null.
export async function getReturnTime(): Promise<string | null> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("return_time")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`귀가 시간을 불러오지 못했어요: ${error.message}`);
  }
  // DB는 "07:40:00"으로 돌려준다.
  return data ? String(data.return_time).slice(0, 5) : null;
}
