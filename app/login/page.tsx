import { ReceiptLanding } from "./receipt-landing";

// 처음 온 사람이 보는 랜딩.
// 이미 시작한 사람인지 확인하고 이동시키는 일은 proxy.ts가 맡는다.
export default function LoginPage() {
  return <ReceiptLanding />;
}
