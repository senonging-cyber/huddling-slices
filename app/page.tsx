import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";

// S1에서는 게스트로 시작됐는지만 보여 준다. 입력칸은 S4에서 만든다.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
      <h1 className="text-center text-3xl font-semibold tracking-tight">
        나만의 MVP, 여기서 시작해요
      </h1>
      <Suspense fallback={<p className="text-sm text-gray-500">확인 중…</p>}>
        <GuestBadge />
      </Suspense>
    </main>
  );
}

async function GuestBadge() {
  const user = await getCurrentUser();
  return (
    <p className="text-sm text-gray-600">게스트 {user.id.slice(0, 8)}</p>
  );
}
