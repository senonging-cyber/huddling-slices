import { sendNotification, WebPushError } from "web-push";

// 알림용 키는 .env.local(내 컴퓨터)과 Vercel 환경 변수에서만 읽는다.
// VAPID_PRIVATE_KEY는 비밀 키라서 화면 쪽 코드에 넘기지 않는다.

const SITE_URL = "https://huddling-slices-tau.vercel.app";

// 서버가 아무 주소로나 요청을 보내지 않도록, 실제 알림 회사 주소만 받는다.
const PUSH_HOSTS = [
  "fcm.googleapis.com", // 안드로이드, 크롬
  "push.apple.com", // 아이폰, 사파리
  "push.services.mozilla.com", // 파이어폭스
  "notify.windows.com", // 엣지
];

export type PushTarget = { endpoint: string; p256dh: string; auth: string };
export type PushMessage = { title: string; body: string; url?: string };
export type PushResult = "sent" | "gone" | "failed";

export function isPushEndpoint(endpoint: string): boolean {
  if (!URL.canParse(endpoint)) return false;
  const url = new URL(endpoint);
  return (
    url.protocol === "https:" &&
    url.port === "" &&
    PUSH_HOSTS.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    )
  );
}

// gone: 휴대폰에서 알림을 껐거나 앱을 지워서 더는 쓸 수 없는 주소.
export async function sendPush(
  target: PushTarget,
  message: PushMessage,
): Promise<PushResult> {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    console.error("[push] 알림용 키(VAPID)가 환경 변수에 없어요.");
    return "failed";
  }
  if (!isPushEndpoint(target.endpoint)) {
    return "failed";
  }

  try {
    await sendNotification(
      {
        endpoint: target.endpoint,
        keys: { p256dh: target.p256dh, auth: target.auth },
      },
      JSON.stringify(message),
      {
        vapidDetails: { subject: SITE_URL, publicKey, privateKey },
        TTL: 60 * 60,
        urgency: "high",
        timeout: 10_000,
      },
    );
    return "sent";
  } catch (error) {
    const status =
      error instanceof WebPushError ? error.statusCode : null;
    if (status === 404 || status === 410) return "gone";
    console.error("[push] 보내기 실패:", status, error);
    return "failed";
  }
}
