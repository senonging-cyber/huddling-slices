import Link from "next/link";
import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { DEFAULT_RETURN_TIME } from "@/lib/return-time";
import { LogoutSection } from "./logout-section";
import { NotifyToggle } from "./notify-toggle";
import { PushSection } from "./push-section";
import { ReturnTimeForm } from "./return-time-form";

export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <Suspense fallback={<p className="text-sm text-gray-500">불러오는 중…</p>}>
        <Settings />
      </Suspense>
      <LogoutSection />
    </main>
  );
}

async function Settings() {
  const profile = await getProfile();
  return (
    <>
      {profile ? (
        <Link href="/" className="text-sm underline">
          ← 살 것 남기기
        </Link>
      ) : null}
      <h1 className="text-xl font-semibold">귀가 시간</h1>
      <p className="text-sm text-gray-600">
        집에 돌아오는 시간을 골라 주세요. 그때 살 것을 알려 드려서, 들어오는
        길에 살 수 있어요.
      </p>
      <ReturnTimeForm
        initialTime={profile?.returnTime ?? DEFAULT_RETURN_TIME}
      />
      <PushSection />
      {profile ? <NotifyToggle enabled={profile.notifyEnabled} /> : null}
    </>
  );
}
