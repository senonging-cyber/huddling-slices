import { createClient } from "@supabase/supabase-js";
import { sendPush, type PushTarget } from "@/lib/push";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";

// Supabase 예약 작업(pg_cron)이 10분마다 부른다.
// 지금이 귀가 시간인 사람에게 오늘 살 것을 한 번 보낸다.
// 비밀 값은 DB 함수가 확인한다. 틀리면 아무것도 읽을 수 없다.

type Due = {
  id: string;
  total: number;
  names: string[];
  targets: PushTarget[];
};

export async function POST(request: Request) {
  const secret = request.headers
    .get("authorization")
    ?.match(/^Bearer (.+)$/)?.[1];
  if (!secret) return unauthorized();

  const supabase = createClient(supabaseUrl(), supabaseKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const claim = await supabase.rpc("claim_due_notifications", { secret });
  if (claim.error?.code === "42501") return unauthorized();
  if (claim.error) {
    console.error("[cron] 보낼 사람 찾기 실패:", claim.error.message);
    return Response.json({ error: "claim failed" }, { status: 500 });
  }

  const due = claim.data as Due[];
  const results = await Promise.all(
    due.map(async (person) => {
      const message = createMessage(person);
      const sends = await Promise.all(
        person.targets.map((target) => sendPush(target, message)),
      );
      const delivered = sends.includes("sent");
      const { error } = await supabase.rpc("finish_notification", {
        secret,
        notification: person.id,
        delivered,
        gone_endpoints: person.targets
          .filter((_, index) => sends[index] === "gone")
          .map((target) => target.endpoint),
      });
      if (error) console.error("[cron] 정리 실패:", error.message);
      return delivered;
    }),
  );
  return Response.json({
    due: due.length,
    sent: results.filter(Boolean).length,
  });
}

// "오늘 살 것 3개: 토마토, 바디로션 외 1개" (decisions.md D11)
function createMessage({ total, names }: Due) {
  const rest = total - names.length;
  return {
    title: "돌아오는 길에 사세요",
    body:
      `오늘 살 것 ${total}개: ${names.join(", ")}` +
      (rest > 0 ? ` 외 ${rest}개` : ""),
    url: "/list",
  };
}

function unauthorized() {
  return Response.json({ error: "unauthorized" }, { status: 401 });
}
