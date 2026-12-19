// 인터넷이 없을 때의 안내 화면을 미리 담아 둔다.
// 안내 화면(app/offline)을 고치면 이 이름의 숫자를 올린다.
const OFFLINE_CACHE = "offline-v1";

self.addEventListener("install", (event) => {
  // 담지 못해도 알림은 받을 수 있어야 하므로 설치는 계속한다.
  event.waitUntil(
    saveOfflinePage().catch((error) =>
      console.error("[offline] 담기 실패:", error),
    ),
  );
});

async function saveOfflinePage() {
  const page = await fetch("/offline", { cache: "reload" });
  if (!page.ok) throw new Error(`안내 화면 ${page.status}`);
  // 글자와 모양만 있으면 되므로 자바스크립트는 뺀다.
  const html = (await page.text()).replace(
    /<script\b[^>]*>[\s\S]*?<\/script>/g,
    "",
  );
  const cache = await caches.open(OFFLINE_CACHE);
  const styles = html.match(/\/_next\/static\/[^"'\\ ]+\.css/g) ?? [];
  for (const path of new Set(styles)) {
    const style = await fetch(path);
    if (!style.ok) throw new Error(`모양 파일 ${style.status}`);
    const css = await style.clone().text();
    await cache.put(path, style);
    // 글꼴은 모양 파일 안에 적혀 있다.
    const fonts = css.match(/[^("']+\.woff2/g) ?? [];
    await cache.addAll(
      [...new Set(fonts)].map((font) => new URL(font, style.url).href),
    );
  }
  await cache.put(
    "/offline",
    new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }),
  );
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith("offline-") && name !== OFFLINE_CACHE) {
          await caches.delete(name);
        }
      }
    })(),
  );
});

// 늘 인터넷에서 먼저 받고, 안 될 때만 담아 둔 것을 쓴다.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const isPage = request.mode === "navigate";
  if (!isPage && !["style", "font"].includes(request.destination)) return;
  event.respondWith(
    fetch(request).catch(
      async () =>
        (await caches.match(isPage ? "/offline" : request)) ?? Response.error(),
    ),
  );
});

// 앱이 닫혀 있어도 휴대폰에서 알림을 받아 보여 준다.

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    // 내용을 못 읽어도 알림은 보여 준다.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "올 때 살 것 메모", {
      body: message.body || "",
      icon: "/icon-192.png",
      data: { url: message.url || "/" },
    }),
  );
});

// 알림을 누르면 열려 있는 앱으로 가고, 없으면 새로 연다.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const url = event.notification.data?.url || "/";
      const [open] = await self.clients.matchAll({ type: "window" });
      if (open) {
        try {
          const focused = await open.focus();
          await focused.navigate(url);
          return;
        } catch {
          // 열려 있는 창을 옮길 수 없으면 새로 연다.
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});
