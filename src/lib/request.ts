import "server-only";
import { headers } from "next/headers";
import { query } from "./db";

/** Nginx가 넣어 주는 실제 접속 IP */
export async function clientIp(): Promise<string> {
  return (await headers()).get("x-real-ip") ?? "";
}

/** 최근 minutes분 동안의 횟수가 max 이상이면 true */
export async function isLimited(kind: string, key: string, max: number, minutes: number) {
  const rows = await query<{ n: number }>(
    `SELECT count(*)::int AS n FROM rate_events
     WHERE kind = $1 AND key = $2 AND created_at > now() - make_interval(mins => $3)`,
    [kind, key, minutes]
  );
  return rows[0].n >= max;
}

export async function recordEvent(kind: string, key: string) {
  await query("DELETE FROM rate_events WHERE created_at < now() - interval '1 day'");
  await query("INSERT INTO rate_events (kind, key) VALUES ($1, $2)", [kind, key]);
}

/** 서버 액션 인자는 누구나 조작할 수 있으므로 문자열만 받고 길이를 자릅니다. */
export function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.replaceAll("\0", "").trim().slice(0, max) : "";
}

export function id(value: unknown): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? n : 0;
}
