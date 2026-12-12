"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { checkItemName } from "@/lib/item-name";
import { createClient } from "@/lib/supabase/server";

export async function addItem(
  input: string,
): Promise<{ error: string | null }> {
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
  revalidatePath("/list");
  return { error: null };
}
