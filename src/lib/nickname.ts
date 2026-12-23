export const NICKNAME_RULE =
  "닉네임은 공백 없이 한글, 영문, 숫자만 사용할 수 있습니다. (한글 2자, 영문 4자 이상)";

/** 기존 사이트와 같은 규칙. 한글은 2, 영문·숫자는 1로 세어 4 이상이어야 합니다. */
export function isValidNickname(nickname: string): boolean {
  if (!/^[가-힣a-zA-Z0-9]{2,20}$/.test(nickname)) return false;
  return nickname.length + nickname.replace(/[^가-힣]/g, "").length >= 4;
}
