"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  step: "email" | "code";
  email: string;
  error: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Supabase 설정에 따라 코드 길이가 6~8자리일 수 있어 모두 받는다.
const CODE_PATTERN = /^\d{6,8}$/;

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const intent = String(formData.get("intent") ?? "");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (intent === "reset") {
    return { step: "email", email, error: "" };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { step: "email", email, error: "이메일 형식이 맞지 않아요." };
  }

  const supabase = await createClient();

  if (intent === "send") {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) {
      console.error("[login] 코드 보내기 실패:", error.status, error.message);
      const message =
        error.status === 429
          ? "너무 자주 요청했어요. 잠시 뒤 다시 해 주세요."
          : "코드를 보내지 못했어요. 잠시 뒤 다시 해 주세요.";
      return { step: "email", email, error: message };
    }
    return { step: "code", email, error: "" };
  }

  if (intent === "verify") {
    const token = String(formData.get("token") ?? "").replace(/\s/g, "");
    if (!CODE_PATTERN.test(token)) {
      return { step: "code", email, error: "메일로 온 숫자 코드를 넣어 주세요." };
    }
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    });
    if (error) {
      console.error("[login] 코드 확인 실패:", error.status, error.message);
      return {
        step: "code",
        email,
        error: "코드가 틀렸거나 시간이 지났어요. 다시 확인해 주세요.",
      };
    }
    redirect("/");
  }

  return { step: "email", email, error: "다시 시도해 주세요." };
}
