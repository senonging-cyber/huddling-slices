"use server";

import { getCurrentUser } from "@/lib/auth";
import { isPushEndpoint, sendPush } from "@/lib/push";
import { createClient } from "@/lib/supabase/server";

// taken: 이 휴대폰의 알림 주소를 예전 게스트가 쓰고 있다. 새 주소를 받아야 한다.
export type SaveSubscriptionResult = "saved" | "taken" | "failed";
export type TestResult = "sent" | "gone" | "failed";

export async function saveSubscription(input: {
  endpoint: string;
  p256dh: string;
  auth: string;
}): Promise<SaveSubscriptionResult> {
  const user = await getCurrentUser();
  const { endpoint, p256dh, auth } = input ?? {};

  if (
    typeof endpoint !== "string" ||
    typeof p256dh !== "string" ||
    typeof auth !== "string" ||
    !isPushEndpoint(endpoint)
  ) {
    return "failed";
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("push_subscriptions")
    .insert({ user_id: user.id, endpoint, p256dh, auth });

  if (!error) return "saved";
  if (error.code !== "23505") {
    console.error("[push] 저장 실패:", error.code, error.message);
    return "failed";
  }

  // 같은 주소가 이미 있다. 내 것이면 그대로 쓴다.
  const { data } = await supabase
    .from("push_subscriptions")
    .select("id")
    .eq("endpoint", endpoint)
    .maybeSingle();
  return data ? "saved" : "taken";
}

// 버튼을 누른 이 휴대폰으로만 테스트 알림 1개를 보낸다.
export async function sendTestNotification(
  endpoint: string,
): Promise<TestResult> {
  await getCurrentUser();
  if (typeof endpoint !== "string") return "failed";

  // RLS 때문에 본인의 주소만 찾아진다.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("endpoint", endpoint)
    .maybeSingle();

  if (error) {
    console.error("[push] 조회 실패:", error.code, error.message);
    return "failed";
  }
  if (!data) return "gone";

  const result = await sendPush(data, {
    title: "테스트 알림이에요",
    body: "알림이 잘 와요. 귀가 시간에 살 것을 알려 드릴게요.",
  });
  if (result === "gone") {
    await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
  }
  return result;
}
