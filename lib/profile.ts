import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type Profile = { returnTime: string; notifyEnabled: boolean };

// 내 설정을 불러온다. 귀가 시간을 아직 정하지 않았으면 null.
export async function getProfile(): Promise<Profile | null> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("return_time, notify_enabled")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`설정을 불러오지 못했어요: ${error.message}`);
  }
  if (!data) return null;
  return {
    // DB는 "07:40:00"으로 돌려준다.
    returnTime: String(data.return_time).slice(0, 5),
    notifyEnabled: data.notify_enabled,
  };
}
