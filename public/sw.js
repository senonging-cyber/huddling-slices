// 앱이 닫혀 있어도 휴대폰에서 알림을 받아 보여 준다.

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    // 내용을 못 읽어도 알림은 보여 준다.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "나만의 MVP", {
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
