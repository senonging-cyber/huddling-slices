import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

// 모든 사람의 데이터를 읽을 수 있는 관리자 연결.
// 알림을 보내는 예약 작업(app/api/cron/notify)에서만 쓴다.
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) {
    throw new Error("환경 변수 SUPABASE_SECRET_KEY가 비어 있어요.");
  }
  return createClient(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
