// 살 것 이름은 앞뒤 빈칸을 뺀 1~50자 (decisions.md D7). 화면과 서버가 같이 쓴다.

export const MAX_NAME_LENGTH = 50;

export function checkItemName(
  input: string,
): { name: string; error: null } | { name: null; error: string } {
  const name = input.trim();
  const length = [...name].length;
  if (length === 0) return { name: null, error: "살 것을 적어 주세요." };
  if (length > MAX_NAME_LENGTH) {
    return {
      name: null,
      error: `${MAX_NAME_LENGTH}자까지만 남길 수 있어요. ${length - MAX_NAME_LENGTH}자 줄여 주세요.`,
    };
  }
  return { name, error: null };
}
