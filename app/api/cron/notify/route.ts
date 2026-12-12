import { sendPush, type PushTarget } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase/admin";

// Supabase 예약 작업(pg_cron)이 10분마다 부른다.
// 지금이 귀가 시간인 사람에게 오늘 살 것을 한 번 보낸다.

type Due = {
  notification_id: string;
  owner_id: string;
  total: number;
  first_names: string[];
};

export async function POST(request: Request) {
  const secret = request.headers.get("authorization")?.match(/^Bearer (.+)$/);
  if (!secret) return Response.json({ error: "unauthorized" }, { status: 401 });

  const supabase = createAdminClient();
  const check = await supabase.rpc("is_cron_secret", { candidate: secret[1] });
  if (check.error) {
    console.error("[cron] 비밀 값 확인 실패:", check.error.message);
    return Response.json({ error: "check failed" }, { status: 500 });
  }
  if (check.data !== true) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const claim = await supabase.rpc("claim_due_notifications");
  if (claim.error) {
    console.error("[cron] 보낼 사람 찾기 실패:", claim.error.message);
    return Response.json({ error: "claim failed" }, { status: 500 });
  }

  const due = claim.data as Due[];
  const results = await Promise.all(
    due.map(async (person) => {
      const sent = await notify(supabase, person).catch((error) => {
        console.error("[cron] 보내기 실패:", error);
        return false;
      });
      if (!sent) {
        // 한 대도 못 받았으면 "오늘 보냄" 기록을 지운다.
        const { error } = await supabase
          .from("notifications")
          .delete()
          .eq("id", person.notification_id);
        if (error) console.error("[cron] 기록 지우기 실패:", error.message);
      }
      return sent;
    }),
  );
  return Response.json({
    due: due.length,
    sent: results.filter(Boolean).length,
  });
}

// 이 사람의 휴대폰 모두에 보내고, 한 대라도 받았으면 true.
async function notify(
  supabase: ReturnType<typeof createAdminClient>,
  person: Due,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("user_id", person.owner_id);
  if (error) throw new Error(error.message);

  const rest = person.total - person.first_names.length;
  const message = {
    title: "돌아오는 길에 사세요",
    body:
      `오늘 살 것 ${person.total}개: ${person.first_names.join(", ")}` +
      (rest > 0 ? ` 외 ${rest}개` : ""),
    url: "/list",
  };

  const results = await Promise.all(
    (data as PushTarget[]).map(async (target) => {
      const result = await sendPush(target, message);
      if (result === "gone") {
        await supabase
          .from("push_subscriptions")
          .delete()
          .eq("endpoint", target.endpoint);
      }
      return result;
    }),
  );
  return results.includes("sent");
}
