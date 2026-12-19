import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";

// 모든 화면 요청 전에 돈다.
// 1) 로그인 정보(쿠키)를 새로 받아 계속 유지한다.
// 2) 시작 안 한 사람에게는 /에서 랜딩을 보여 주고, 다른 주소면 /login으로 보낸다.
//    이미 시작한 게스트가 /login에 오면 /로 보낸다.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl(), supabaseKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  // 연결이 안 돼서 모르는 것이면 보내지 않는다. 화면이 한 번 더 확인하고 안내한다.
  if (isAuthRetryableFetchError(error)) return response;
  const loggedIn = Boolean(data?.claims);
  const onLoginPage = request.nextUrl.pathname === "/login";

  if (!loggedIn && request.nextUrl.pathname === "/") {
    // 주소는 /인 채로 랜딩(app/login)을 보여 준다.
    const landing = NextResponse.rewrite(new URL("/login", request.url), {
      request,
    });
    response.cookies.getAll().forEach((cookie) => landing.cookies.set(cookie));
    return landing;
  }
  if (!loggedIn && !onLoginPage) {
    return redirectKeepingCookies(request, response, "/login");
  }
  if (loggedIn && onLoginPage) {
    // 게스트 번호가 지워졌으면 쿠키만 남아 있다. 쿠키를 지우고 새로 시작하게 한다.
    const { error: gone } = await supabase.auth.getUser();
    if (gone && !isAuthRetryableFetchError(gone)) {
      await supabase.auth.signOut({ scope: "local" });
      return response;
    }
    return redirectKeepingCookies(request, response, "/");
  }
  return response;
}

function redirectKeepingCookies(
  request: NextRequest,
  from: NextResponse,
  path: string,
) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: [
    // 이미지·글꼴 같은 파일과 Next.js 내부 파일은 건너뛴다.
    // 앱 정보(manifest), 알림 프로그램(sw.js), 인터넷이 없을 때의 안내(offline)는
    // 시작 전에도 열려야 한다.
    // 예약 작업이 부르는 주소(api/cron)는 게스트가 아니라 비밀 값으로 확인한다.
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|offline$|api/cron/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
