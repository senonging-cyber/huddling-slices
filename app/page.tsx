import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getItems } from "@/lib/items";
import {
  getTodayOuting,
  OUTING_RESULTS,
  type OutingResult,
} from "@/lib/outing";
import { getProfile } from "@/lib/profile";
import { formatReturnTime } from "@/lib/return-time";
import { todayInKorea } from "@/lib/today";
import { OutingButtons } from "./receipt/outing-buttons";
import { ReceiptLoading } from "./receipt/receipt-loading";
import { ReceiptScreen } from "./receipt/receipt-screen";

export default function Home() {
  return (
    <Suspense fallback={<ReceiptLoading />}>
      <Receipt />
    </Suspense>
  );
}

async function Receipt() {
  const [profile, items] = await Promise.all([getProfile(), getItems()]);
  if (!profile) {
    redirect("/settings");
  }
  return (
    <ReceiptScreen
      saved={items}
      today={todayInKorea()}
      alarm={
        profile.notifyEnabled
          ? `${formatReturnTime(profile.returnTime)} 알림`
          : "알림 꺼짐"
      }
    >
      <Suspense fallback={null}>
        <TodayOuting />
      </Suspense>
    </ReceiptScreen>
  );
}

// 오늘 알림이 간 날에만 보인다 (decisions.md D14).
async function TodayOuting() {
  const { notified, result } = await getTodayOuting();
  if (!notified) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-extrabold">오늘 외출</h2>
      {result ? (
        <p>오늘 기록했어요: {OUTING_RESULTS[result]}</p>
      ) : (
        <OutingButtons
          choices={Object.entries(OUTING_RESULTS).map(([value, label]) => ({
            value: value as OutingResult,
            label,
          }))}
        />
      )}
    </section>
  );
}
