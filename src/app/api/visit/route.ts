import { cookies, headers } from "next/headers";
import { query } from "@/lib/db";
import { clientIp, text } from "@/lib/request";

const COOKIE = "kgcl_visit";

/** 기존 사이트처럼 한 방문자를 하루에 한 번만 셉니다. */
export async function POST(request: Request) {
  const store = await cookies();
  if (store.has(COOKIE)) return new Response(null, { status: 204 });

  const body: unknown = await request.json().catch(() => null);
  const referer = text((body as { referrer?: unknown } | null)?.referrer, 500);
  const userAgent = text((await headers()).get("user-agent"), 500);
  const ip = await clientIp();

  // 쿠키를 저장하지 않는 접속도 같은 날에는 한 번만 셉니다.
  await query(
    `WITH added AS (
       INSERT INTO visits (ip, referer, user_agent)
       SELECT $1, $2, $3 WHERE NOT EXISTS (
         SELECT 1 FROM visits WHERE ip = $1 AND user_agent = $3
           AND visited_at >= date_trunc('day', now(), 'Asia/Seoul')
       ) RETURNING 1
     )
     INSERT INTO visit_daily (visit_date, visit_count)
     SELECT (now() AT TIME ZONE 'Asia/Seoul')::date, 1 FROM added
     ON CONFLICT (visit_date) DO UPDATE SET visit_count = visit_daily.visit_count + 1`,
    [ip, referer, userAgent]
  );
  store.set(COOKIE, "1", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 86400 });
  return new Response(null, { status: 204 });
}
