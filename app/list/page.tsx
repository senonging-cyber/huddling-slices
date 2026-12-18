import Link from "next/link";
import { Suspense } from "react";
import { getItems } from "@/lib/items";
import {
  getTodayOuting,
  OUTING_RESULTS,
  type OutingResult,
} from "@/lib/outing";
import { ItemList } from "./item-list";
import { OutingButtons } from "./outing-buttons";

export default function ListPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <Link href="/" className="btn-text self-start">
        ← 살 것 남기기
      </Link>
      <Suspense fallback={<h1 className="title">살 것</h1>}>
        <Items />
      </Suspense>
      <Suspense fallback={null}>
        <TodayOuting />
      </Suspense>
    </main>
  );
}

async function Items() {
  return <ItemList items={await getItems()} />;
}

// 오늘 알림이 간 날에만 보인다 (decisions.md D14).
async function TodayOuting() {
  const { notified, result } = await getTodayOuting();
  if (!notified) return null;
  return (
    <section className="flex flex-col gap-3 border-t-2 border-foreground pt-6">
      <h2 className="text-lg font-bold">오늘 외출</h2>
      {result ? (
        <p>
          오늘 기록했어요: {OUTING_RESULTS[result]}
        </p>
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
