"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function setNotifyEnabled(
  enabled: boolean,
): Promise<{ error: string | null }> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      notify_enabled: enabled === true,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id);
  if (error) {
    console.error("[settings] 알림 켜고 끄기 실패:", error.code, error.message);
    return { error: "바꾸지 못했어요. 다시 눌러 주세요." };
  }
  revalidatePath("/settings");
  return { error: null };
}

// 이 휴대폰의 알림 주소를 지우고 로그아웃한다.
// 주소를 남겨 두면 로그아웃한 뒤에도 예전 목록 알림이 온다.
export async function logOut(
  endpoint: string | null,
): Promise<{ error: string | null }> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  if (endpoint) {
    const { error } = await supabase
      .from("push_subscriptions")
      .delete()
      .eq("user_id", user.id)
      .eq("endpoint", String(endpoint));
    if (error) {
      console.error("[settings] 알림 주소 지우기 실패:", error.message);
      return { error: "로그아웃하지 못했어요. 다시 눌러 주세요." };
    }
  }
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    console.error("[settings] 로그아웃 실패:", error.message);
    return { error: "로그아웃하지 못했어요. 다시 눌러 주세요." };
  }
  return { error: null };
}
