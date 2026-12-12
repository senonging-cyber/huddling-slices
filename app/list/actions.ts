"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import {
  OUTING_RESULTS,
  todayInKorea,
  type OutingResult,
} from "@/lib/outing";
import { createClient } from "@/lib/supabase/server";

type Result = { error: string | null };

export async function markBought(id: string): Promise<Result> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("items")
    .update({ bought_at: new Date().toISOString() })
    .eq("id", String(id))
    .eq("user_id", user.id)
    .is("bought_at", null);
  return finish("체크", error);
}

export async function deleteItem(id: string): Promise<Result> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("items")
    .delete()
    .eq("id", String(id))
    .eq("user_id", user.id);
  return finish("지우기", error);
}

export async function recordOuting(result: OutingResult): Promise<Result> {
  const user = await getCurrentUser();
  if (!Object.hasOwn(OUTING_RESULTS, result)) {
    return { error: "버튼을 다시 눌러 주세요." };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("outing_logs")
    .insert({ user_id: user.id, date: todayInKorea(), result });
  // 23505: 오늘 이미 기록했다. 새로 불러오면 기록한 것이 보인다.
  return finish("기록", error?.code === "23505" ? null : error);
}

function finish(
  what: string,
  error: { code: string; message: string } | null,
): Result {
  if (error) {
    console.error(`[list] ${what} 실패:`, error.code, error.message);
    return { error: "저장하지 못했어요. 다시 눌러 주세요." };
  }
  revalidatePath("/");
  revalidatePath("/list");
  return { error: null };
}
