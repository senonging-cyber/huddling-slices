import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const OUTING_RESULTS = {
  all_bought: "다 샀어요",
  missed: "빠뜨렸어요",
  went_back: "빠뜨려서 다시 나갔어요",
} as const;

export type OutingResult = keyof typeof OUTING_RESULTS;

// 한국 날짜 "2026-12-13" (decisions.md D15)
export function todayInKorea(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(
    new Date(),
  );
}

// 오늘 알림을 받았는지, 이미 기록했는지.
export async function getTodayOuting(): Promise<{
  notified: boolean;
  result: OutingResult | null;
}> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const today = todayInKorea();
  const [notification, log] = await Promise.all([
    supabase
      .from("notifications")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", today)
      .maybeSingle(),
    supabase
      .from("outing_logs")
      .select("result")
      .eq("user_id", user.id)
      .eq("date", today)
      .maybeSingle(),
  ]);
  const error = notification.error ?? log.error;
  if (error) {
    throw new Error(`오늘 외출 기록을 불러오지 못했어요: ${error.message}`);
  }
  return {
    notified: Boolean(notification.data),
    result: (log.data?.result as OutingResult | undefined) ?? null,
  };
}
