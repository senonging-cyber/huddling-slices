import type { MetadataRoute } from "next";

// 홈 화면에 추가했을 때의 이름과 아이콘.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "나만의 MVP",
    short_name: "나만의 MVP",
    description: "떨어진 걸 본 자리에서 남기면, 돌아오는 길에 알려 드려요.",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
