"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type StartState = { error: string };

// 게스트 번호(Supabase 익명 로그인)를 만들고 쿠키에 저장한다.
export async function startAsGuest(): Promise<StartState> {
  const supabase = await createClient();

  // 이미 시작한 사람이 다시 눌러도 새 게스트를 만들지 않는다.
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.error(
        "[guest] 시작 실패:",
        error.status,
        error.code,
        error.message,
      );
      return { error: messageFor(error.status, error.code) };
    }
  }

  redirect("/");
}

function messageFor(status: number | undefined, code: string | undefined) {
  if (code === "anonymous_provider_disabled") {
    return "Supabase에서 게스트(익명) 로그인이 꺼져 있어요.";
  }
  if (status === 429) {
    return "지금 시작하는 사람이 많아요. 잠시 뒤 다시 눌러 주세요.";
  }
  return "시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.";
}
