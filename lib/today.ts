// 하루의 기준은 한국 시간 0시~24시 (decisions.md D15). 화면과 서버가 같이 쓴다.

// 한국 날짜 "2026-12-13"
export function todayInKorea(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(
    new Date(),
  );
}

// "2026-12-13" → "12월 13일 일"
export function formatDay(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  const weekday = "일월화수목금토"[new Date(`${date}T00:00:00Z`).getUTCDay()];
  return `${month}월 ${day}일 ${weekday}`;
}
