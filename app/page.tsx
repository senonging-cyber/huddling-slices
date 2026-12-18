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
      <Suspense fallback={<p className="text-sm text-muted">확인 중…</p>}>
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
    <div className="flex flex-col">
      <Link href="/list" className="btn-text self-start font-bold">
        남은 살 것 {count}개
      </Link>
      <p>
        귀가 시간 {formatReturnTime(profile.returnTime)}{" "}
        <Link href="/settings" className="btn-text px-2">
          설정
        </Link>
      </p>
    </div>
  );
}
