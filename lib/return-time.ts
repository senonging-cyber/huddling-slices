// 귀가 시간은 "HH:MM" 글자로 다룬다. 한국 시간 기준, 10분 단위 (decisions.md D9, D15).

export const DEFAULT_RETURN_TIME = "08:00";

export const RETURN_TIMES: string[] = Array.from({ length: 24 * 6 }, (_, i) => {
  const hour = String(Math.floor(i / 6)).padStart(2, "0");
  const minute = String((i % 6) * 10).padStart(2, "0");
  return `${hour}:${minute}`;
});

// "07:40" → "오전 7:40"
export function formatReturnTime(time: string): string {
  const [hour, minute] = time.split(":");
  const h = Number(hour);
  return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${minute}`;
}
