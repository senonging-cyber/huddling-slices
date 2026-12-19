import type { MetadataRoute } from "next";

// 홈 화면에 추가했을 때의 이름과 아이콘.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "올 때 살 것 메모",
    short_name: "살 것 메모",
    description: "떨어진 걸 본 자리에서 남기면, 돌아오는 길에 알려 드려요.",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f8f8f8",
    theme_color: "#f8f8f8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
