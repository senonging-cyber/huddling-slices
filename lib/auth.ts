import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string };

// 지금 쓰는 사람(게스트)을 서버에서 확인한다.
// proxy.ts가 먼저 막아 주지만, 데이터 가까이에서 한 번 더 확인한다.
// 시작하지 않았으면 /login으로 보낸다.
export async function getCurrentUser(): Promise<CurrentUser> {
  // Supabase가 만료 시간을 확인하려고 현재 시각을 읽으므로,
  // 미리 그려 두지 않고 접속할 때마다 확인하게 한다.
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  // 연결이 안 된 것은 시작하지 않은 것과 다르다. 안내 화면(app/error.tsx)을 보여 준다.
  if (isAuthRetryableFetchError(error)) {
    throw new Error(`로그인 정보를 확인하지 못했어요: ${error.message}`);
  }
  if (error || !data.user) {
    redirect("/login");
  }

  return { id: data.user.id };
}
