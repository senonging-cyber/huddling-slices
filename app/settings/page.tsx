import Link from "next/link";
import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { DEFAULT_RETURN_TIME } from "@/lib/return-time";
import { CHUBBY } from "../receipt/parts";
import { LogoutSection } from "./logout-section";
import { NotifyToggle } from "./notify-toggle";
import { PushSection } from "./push-section";
import { ReturnTimeForm } from "./return-time-form";

export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 px-7 pt-6 pb-10">
      <Suspense fallback={<SettingsLoading />}>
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
        <Link href="/" className="btn-text self-start">
          ← 살 것 남기기
        </Link>
      ) : null}
      <h1 style={CHUBBY} className="title">
        귀가 시간
      </h1>
      <p className="text-muted">
        집에 돌아오는 시간을 골라 주세요. 그때 살 것을 알려 드려서, 들어오는
        길에 살 수 있어요.
      </p>
      <ReturnTimeForm
        initialTime={profile?.returnTime ?? DEFAULT_RETURN_TIME}
        isFirst={profile === null}
      />
      <PushSection />
      {profile ? <NotifyToggle enabled={profile.notifyEnabled} /> : null}
    </>
  );
}

function SettingsLoading() {
  return (
    <div className="flex flex-col gap-6">
      <p role="status" className="sr-only">
        불러오는 중…
      </p>
      <div className="mt-17 h-13 w-44 rounded-full bg-[#ebebeb]" />
      <div className="h-12" />
      <div className="mt-10 field" />
      <div className="mb-40 h-14 rounded-full bg-[#ebebeb]" />
    </div>
  );
}
