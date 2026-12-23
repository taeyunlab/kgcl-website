import "server-only";
import { text } from "./request";

export const TURNSTILE_ERROR =
  "자동등록방지 확인에 실패했습니다. 다시 시도해 주세요. 계속 안 되면 대표전화로 연락해 주세요.";

/** 자동등록방지(Cloudflare Turnstile) 토큰 확인. 확인할 수 없으면 거절합니다. */
export async function verifyTurnstile(tokenInput: unknown): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // 키 없이 npm run dev로 개발할 때만 건너뜁니다.
    if (process.env.NODE_ENV !== "production") return true;
    console.error("TURNSTILE_SECRET_KEY가 설정되지 않았습니다.");
    return false;
  }
  const token = text(tokenInput, 2048);
  if (!token) return false;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const result: {
      success?: boolean;
      "error-codes"?: string[];
      metadata?: { result_with_testing_key?: boolean };
    } = await response.json();
    if (result.metadata?.result_with_testing_key) {
      console.warn("Turnstile 시험용 키를 쓰고 있어 봇을 막지 못합니다. 실제 서버라면 .env의 키를 바꾸세요.");
    }
    // 방문자 탓이 아니라 키 설정이 잘못된 경우는 로그에 남깁니다.
    if (result["error-codes"]?.some((code) => code.includes("secret"))) {
      console.error("Turnstile 비밀 키를 확인하세요:", result["error-codes"]);
    }
    return result.success === true;
  } catch (error) {
    console.error("Turnstile 확인 실패:", error);
    return false;
  }
}
