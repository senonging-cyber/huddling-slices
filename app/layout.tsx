import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { OfflineHelper } from "./offline-helper";

const nanumSquareRound = localFont({
  variable: "--font-nanum-square-round",
  src: [
    { path: "./fonts/NanumSquareRoundR.woff2", weight: "400" },
    { path: "./fonts/NanumSquareRoundB.woff2", weight: "700" },
    { path: "./fonts/NanumSquareRoundEB.woff2", weight: "800" },
  ],
});

const title = "올 때 살 것 메모";
const description = "떨어진 걸 본 자리에서 남기면, 돌아오는 길에 알려 드려요.";

// 미리보기 그림은 app/opengraph-image.png
export const metadata: Metadata = {
  metadataBase: new URL("https://huddling-slices-tau.vercel.app"),
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: title,
    url: "/",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${nanumSquareRound.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <OfflineHelper />
      </body>
    </html>
  );
}
