"use client";

import { useEffect, useState, useTransition } from "react";
import { saveSubscription, sendTestNotification } from "./push-actions";

type Status =
  | "checking"
  | "needs-install" // 아이폰인데 홈 화면에 추가하지 않고 열었다
  | "unsupported"
  | "off"
  | "on"
  | "denied";

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export function PushSection() {
  const [status, setStatus] = useState<Status>("checking");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let ignore = false;
    readStatus()
      .catch((error): Status => {
        console.error("[push] 상태 확인 실패:", error);
        return "off";
      })
      .then((next) => {
        if (!ignore) setStatus(next);
      });
    return () => {
      ignore = true;
    };
  }, []);

  function turnOn() {
    setMessage(null);
    // 아이폰은 버튼을 누른 바로 그 순간에 물어봐야 허용 창이 뜬다.
    const asked = Notification.requestPermission();
    startTransition(async () => {
      try {
        const permission = await asked;
        if (permission === "denied") {
          setStatus("denied");
          return;
        }
        if (permission !== "granted") {
          setMessage("알림을 허용해야 받을 수 있어요. 다시 눌러 주세요.");
          return;
        }
        if (await subscribe()) {
          setStatus("on");
          return;
        }
      } catch (error) {
        console.error("[push] 켜기 실패:", error);
      }
      setMessage("알림을 켜지 못했어요. 잠시 뒤 다시 눌러 주세요.");
    });
  }

  function sendTest() {
    setMessage(null);
    startTransition(async () => {
      try {
        const subscription = await currentSubscription();
        const result = subscription
          ? await sendTestNotification(subscription.endpoint)
          : "gone";
        if (result === "sent") {
          setMessage("보냈어요. 몇 초 안에 알림이 와요.");
          return;
        }
        if (result === "gone") {
          await subscription?.unsubscribe();
          setStatus("off");
          setMessage("알림이 꺼져 있었어요. 다시 켜 주세요.");
          return;
        }
      } catch (error) {
        console.error("[push] 테스트 실패:", error);
      }
      setMessage("보내지 못했어요. 잠시 뒤 다시 눌러 주세요.");
    });
  }

  return (
    <section className="flex flex-col gap-3 border-t border-gray-200 pt-6">
      <h2 className="text-base font-semibold">알림</h2>

      {status === "checking" ? (
        <p className="text-sm text-gray-500">확인 중…</p>
      ) : null}

      {status === "needs-install" ? (
        <div className="flex flex-col gap-2 text-sm text-gray-700">
          <p>아이폰은 홈 화면에 추가해야 알림을 받을 수 있어요.</p>
          <ol className="list-decimal pl-5">
            <li>Safari에서 공유 버튼을 눌러요.</li>
            <li>“홈 화면에 추가”를 눌러요.</li>
            <li>홈 화면에 생긴 아이콘으로 다시 열어 주세요.</li>
          </ol>
        </div>
      ) : null}

      {status === "unsupported" ? (
        <p className="text-sm text-gray-700">
          이 브라우저에서는 알림을 받을 수 없어요. 크롬이나 Safari로 열어 주세요.
        </p>
      ) : null}

      {status === "denied" ? (
        <p className="text-sm text-gray-700">
          알림이 막혀 있어요. 휴대폰 설정에서 알림을 허용해 주세요.
        </p>
      ) : null}

      {status === "off" ? (
        <button
          type="button"
          onClick={turnOn}
          disabled={pending}
          className="w-full rounded border border-black px-3 py-2 disabled:opacity-50"
        >
          {pending ? "켜는 중…" : "알림 켜기"}
        </button>
      ) : null}

      {status === "on" ? (
        <>
          <p className="text-sm text-gray-700">알림이 켜져 있어요.</p>
          <button
            type="button"
            onClick={sendTest}
            disabled={pending}
            className="w-full rounded border border-black px-3 py-2 disabled:opacity-50"
          >
            {pending ? "보내는 중…" : "테스트 알림 보내기"}
          </button>
        </>
      ) : null}

      {message ? (
        <p role="status" className="text-sm text-gray-700">
          {message}
        </p>
      ) : null}
    </section>
  );
}

async function readStatus(): Promise<Status> {
  const supported =
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;

  if (!supported) {
    // 아이패드는 자기를 맥이라고 소개해서 터치 여부도 본다.
    const isApplePhone =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Macintosh") &&
        navigator.maxTouchPoints > 1);
    const installed = window.matchMedia("(display-mode: standalone)").matches;
    return isApplePhone && !installed ? "needs-install" : "unsupported";
  }

  if (Notification.permission === "denied") return "denied";
  if (Notification.permission !== "granted") return "off";

  // 휴대폰에는 켜져 있어도 지금 게스트 것으로 저장돼 있어야 "켜짐"이다.
  const subscription = await currentSubscription();
  if (!subscription) return "off";
  return (await save(subscription)) === "saved" ? "on" : "off";
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

async function subscribe(): Promise<boolean> {
  if (!PUBLIC_KEY) {
    console.error("[push] NEXT_PUBLIC_VAPID_PUBLIC_KEY가 없어요.");
    return false;
  }
  await navigator.serviceWorker.register("/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });
  const registration = await navigator.serviceWorker.ready;

  // 남아 있던 주소는 버리고 새로 받는다 (예전 게스트의 주소일 수 있다).
  const old = await registration.pushManager.getSubscription();
  if (old) {
    if ((await save(old)) === "saved") return true;
    await old.unsubscribe();
  }

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: toBytes(PUBLIC_KEY),
  });
  return (await save(subscription)) === "saved";
}

function save(subscription: PushSubscription) {
  const { endpoint, keys } = subscription.toJSON();
  return saveSubscription({
    endpoint: endpoint ?? "",
    p256dh: keys?.p256dh ?? "",
    auth: keys?.auth ?? "",
  });
}

function toBytes(base64Url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}
