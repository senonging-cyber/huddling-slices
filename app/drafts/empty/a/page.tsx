import { ReceiptScreen } from "../../lab/receipt-screen";

// 살 것이 하나도 없을 때의 시안 A: 빈 줄이 그어진 영수증. 저장하지 않는다.
export default function EmptyAPage() {
  return <ReceiptScreen empty="lines" />;
}
