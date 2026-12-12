import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getReturnTime } from "@/lib/profile";
import { formatReturnTime } from "@/lib/return-time";

// 살 것 입력칸은 S4에서 만든다. 지금은 정해 둔 귀가 시간만 보여 준다.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
      <h1 className="text-center text-3xl font-semibold tracking-tight">
        나만의 MVP, 여기서 시작해요
      </h1>
      <Suspense fallback={<p className="text-sm text-gray-500">확인 중…</p>}>
        <ReturnTime />
      </Suspense>
    </main>
  );
}

async function ReturnTime() {
  const returnTime = await getReturnTime();
  if (!returnTime) {
    redirect("/settings");
  }
  return (
    <p className="text-sm text-gray-600">
      귀가 시간 {formatReturnTime(returnTime)}{" "}
      <Link href="/settings" className="underline">
        바꾸기
      </Link>
    </p>
  );
}
