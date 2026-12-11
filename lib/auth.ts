import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
};

// 지금 로그인한 사람을 서버에서 확인한다.
// proxy.ts가 먼저 막아 주지만, 데이터 가까이에서 한 번 더 확인한다.
// 로그인하지 않았으면 /login으로 보낸다.
export async function getCurrentUser(): Promise<CurrentUser> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  return { id: data.user.id, email: data.user.email ?? "" };
}
