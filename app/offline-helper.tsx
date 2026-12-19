"use client";

import { useEffect } from "react";

// 인터넷이 없을 때 보여 줄 안내 화면(/offline)을 휴대폰에 미리 담아 둔다 (public/sw.js).
export function OfflineHelper() {
  useEffect(() => {
    navigator.serviceWorker
      ?.register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.error("[offline] 준비 실패:", error));
  }, []);
  return null;
}
