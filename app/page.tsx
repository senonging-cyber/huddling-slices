import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { countItems } from "@/lib/items";
import { getProfile } from "@/lib/profile";
import { formatReturnTime } from "@/lib/return-time";
import { AddItemForm } from "./add-item-form";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <AddItemForm />
      <Suspense fallback={<p className="text-sm text-gray-500">확인 중…</p>}>
        <Summary />
      </Suspense>
    </main>
  );
}

async function Summary() {
  const [profile, count] = await Promise.all([getProfile(), countItems()]);
  if (!profile) {
    redirect("/settings");
  }
  return (
    <div className="flex flex-col gap-2 text-sm text-gray-700">
      <Link href="/list" className="underline">
        남은 살 것 {count}개
      </Link>
      <p>
        귀가 시간 {formatReturnTime(profile.returnTime)}{" "}
        <Link href="/settings" className="underline">
          설정
        </Link>
      </p>
    </div>
  );
}
