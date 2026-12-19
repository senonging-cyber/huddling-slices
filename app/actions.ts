"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { checkItemName } from "@/lib/item-name";
import { OUTING_RESULTS, type OutingResult } from "@/lib/outing";
import { createClient } from "@/lib/supabase/server";
import { todayInKorea } from "@/lib/today";

type Result = { error: string | null };

export async function addItem(input: string): Promise<Result> {
  const user = await getCurrentUser();
  const checked = checkItemName(String(input));
  if (checked.error !== null) return { error: checked.error };

  const supabase = await createClient();
  const { error } = await supabase
    .from("items")
    .insert({ user_id: user.id, name: checked.name });
  if (error) {
    console.error("[items] 저장 실패:", error.code, error.message);
    return { error: "남기지 못했어요. 다시 눌러 주세요." };
  }

  revalidatePath("/");
  return { error: null };
}

// 샀으면 산 시각을 적고, 되돌리면 비운다.
export async function setBought(id: string, bought: boolean): Promise<Result> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("items")
    .update({ bought_at: bought === true ? new Date().toISOString() : null })
    .eq("id", String(id))
    .eq("user_id", user.id);
  return finish("체크하지", error);
}

export async function deleteItem(id: string): Promise<Result> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("items")
    .delete()
    .eq("id", String(id))
    .eq("user_id", user.id);
  return finish("지우지", error);
}

export async function recordOuting(result: OutingResult): Promise<Result> {
  const user = await getCurrentUser();
  if (!Object.hasOwn(OUTING_RESULTS, result)) {
    return { error: "기록하지 못했어요. 버튼을 다시 눌러 주세요." };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("outing_logs")
    .insert({ user_id: user.id, date: todayInKorea(), result });
  // 23505: 오늘 이미 기록했다. 새로 불러오면 기록한 것이 보인다.
  return finish("기록하지", error?.code === "23505" ? null : error);
}

function finish(
  what: string,
  error: { code: string; message: string } | null,
): Result {
  if (error) {
    console.error(`[items] ${what} 못함:`, error.code, error.message);
    return { error: `${what} 못했어요. 다시 눌러 주세요.` };
  }
  revalidatePath("/");
  return { error: null };
}
