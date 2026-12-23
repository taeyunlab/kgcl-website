import "server-only";
import { headers } from "next/headers";
import { query } from "./db";

/**
 * 실제 접속 IP. 앞단이 항상 덮어쓰는 헤더만 믿어야 방문자가 IP를 속일 수 없습니다.
 * Nginx는 x-real-ip, Cloudflare Tunnel은 cf-connecting-ip (.env의 CLIENT_IP_HEADER)
 */
export async function clientIp(): Promise<string> {
  return (await headers()).get(process.env.CLIENT_IP_HEADER || "x-real-ip") ?? "";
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
