import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./env";

// 서버(화면 그리기, 서버 액션)에서 쓰는 Supabase 연결.
// 요청마다 새로 만들어야 한다.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl(), supabaseKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // 화면을 그리는 중에는 쿠키를 쓸 수 없다.
          // 로그인 유지(토큰 새로 받기)는 proxy.ts가 맡는다.
        }
      },
    },
  });
}
