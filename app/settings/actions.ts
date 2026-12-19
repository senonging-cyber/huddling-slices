"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { RETURN_TIMES } from "@/lib/return-time";
import { createClient } from "@/lib/supabase/server";

export type SaveResult = { error: string | null };

export async function saveReturnTime(returnTime: string): Promise<SaveResult> {
  const user = await getCurrentUser();

  if (!RETURN_TIMES.includes(returnTime)) {
    return { error: "저장하지 못했어요. 시간을 목록에서 골라 주세요." };
  }

  // 있으면 바꾸고, 없으면 새로 만든다.
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").upsert({
    user_id: user.id,
    return_time: returnTime,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("[settings] 저장 실패:", error.code, error.message);
    return { error: "저장하지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }

  revalidatePath("/");
  revalidatePath("/settings");
  return { error: null };
}
