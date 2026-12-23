import "server-only";
import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";

export type PasswordScheme = "bcrypt" | "mysql_bcrypt";

const COST = 12;
// 없는 아이디도 같은 시간이 걸리게 해서 아이디 존재 여부를 알 수 없게 합니다.
const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7ZBpQ8yGm1Jc1b1r1V6b8r6c3m3m3mW";

const sha1 = (data: string | Buffer) => createHash("sha1").update(data).digest();

/** 기존 그누보드가 쓰던 MySQL PASSWORD()와 같은 값 */
const mysqlPassword = (raw: string) => `*${sha1(sha1(raw)).toString("hex").toUpperCase()}`;

export const hashPassword = (raw: string) => bcrypt.hash(raw, COST);

export async function verifyPassword(
  raw: string,
  hash: string | null,
  scheme: PasswordScheme
): Promise<boolean> {
  const candidate = scheme === "mysql_bcrypt" ? mysqlPassword(raw) : raw;
  const matched = await bcrypt.compare(candidate, hash ?? DUMMY_HASH);
  return hash !== null && matched;
}

/** bcrypt는 72바이트까지만 비교하므로 그보다 긴 비밀번호는 받지 않습니다. */
export function passwordError(raw: string): string | null {
  if (raw.length < 8) return "비밀번호는 8자 이상 입력해 주세요.";
  if (Buffer.byteLength(raw) > 72) return "비밀번호가 너무 깁니다.";
  return null;
}
