import { Suspense } from "react";
import { getReturnTime } from "@/lib/profile";
import { DEFAULT_RETURN_TIME } from "@/lib/return-time";
import { ReturnTimeForm } from "./return-time-form";

export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-xl font-semibold">귀가 시간</h1>
      <p className="text-sm text-gray-600">
        매일 이 시간에 살 것을 한 번 알려 드려요. 언제든 바꿀 수 있어요.
      </p>
      <Suspense fallback={<p className="text-sm text-gray-500">불러오는 중…</p>}>
        <ReturnTimeSection />
      </Suspense>
    </main>
  );
}

async function ReturnTimeSection() {
  const returnTime = await getReturnTime();
  return <ReturnTimeForm initialTime={returnTime ?? DEFAULT_RETURN_TIME} />;
}
