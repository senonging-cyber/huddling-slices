import { ReceiptScreen } from "../../lab/receipt-screen";

// 살 것이 하나도 없을 때의 시안 B: 질문 하나만 있다가, 첫 물건을 남기면 영수증이 나온다. 저장하지 않는다.
export default function EmptyBPage() {
  return <ReceiptScreen empty="question" />;
}
