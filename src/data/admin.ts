import "server-only";
import { query } from "@/lib/db";
import { toPlainText } from "@/lib/content";
import { requireAdmin } from "@/lib/session";

// 이 파일의 모든 함수는 개인정보를 돌려주므로 맨 처음에 requireAdmin()을 호출합니다.

export const ADMIN_PAGE_SIZE = 20;
const KST = (column: string, format = "YYYY-MM-DD HH24:MI") =>
  `to_char(${column} AT TIME ZONE 'Asia/Seoul', '${format}')`;
const like = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;
const pageCount = (total: number) => Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));

export type InquiryFilter = "all" | "waiting" | "answered";

export interface AdminInquiry {
  id: number;
  title: string;
  author_name: string;
  is_secret: boolean;
  answered: boolean;
  date: string;
}

export async function getAdminInquiries(filter: InquiryFilter, q: string, page: number) {
  await requireAdmin();
  const answered = "EXISTS (SELECT 1 FROM inquiries a WHERE a.parent_id = q.id)";
  const status = filter === "waiting" ? `AND NOT ${answered}` : filter === "answered" ? `AND ${answered}` : "";
  const where = `q.parent_id IS NULL ${status} AND
    ($1 = '%%' OR q.title ILIKE $1 OR q.content ILIKE $1 OR q.author_name ILIKE $1
     OR q.phone ILIKE $1 OR q.email ILIKE $1)`;
  const items = await query<AdminInquiry>(
    `SELECT q.id, q.title, q.author_name, q.is_secret, ${answered} AS answered,
            ${KST("q.created_at")} AS date
     FROM inquiries q WHERE ${where} ORDER BY q.created_at DESC, q.id DESC LIMIT $2 OFFSET $3`,
    [like(q), ADMIN_PAGE_SIZE, (page - 1) * ADMIN_PAGE_SIZE]
  );
  const [{ total }] = await query<{ total: number }>(
    `SELECT count(*)::int AS total FROM inquiries q WHERE ${where}`,
    [like(q)]
  );
  return { items, total, pages: pageCount(total) };
}

interface AdminInquiryRow {
  id: number;
  parent_id: number | null;
  title: string;
  content: string;
  content_format: "text" | "html";
  is_secret: boolean;
  author_name: string;
  phone: string;
  email: string;
  ip: string;
  username: string | null;
  date: string;
}

export async function getAdminInquiry(id: number) {
  await requireAdmin();
  const rows = await query<AdminInquiryRow>(
    `SELECT q.id, q.parent_id, q.title, q.content, q.content_format, q.is_secret,
            q.author_name, q.phone, q.email, q.ip, m.username, ${KST("q.created_at")} AS date
     FROM inquiries q LEFT JOIN members m ON m.id = q.member_id
     WHERE q.id = $1 OR q.parent_id = $1 ORDER BY q.parent_id NULLS FIRST, q.id`,
    [id]
  );
  if (rows[0]?.parent_id !== null) return null;
  const [inquiry, ...replies] = rows.map((row) => ({
    ...row,
    content: toPlainText(row.content, row.content_format),
  }));
  return { inquiry, reply: replies[0] ?? null };
}

export interface AdminMember {
  id: number;
  username: string;
  name: string;
  nickname: string;
  phone: string;
  email: string;
  mailing: boolean;
  profile_open: boolean;
  role: "member" | "admin";
  status: "active" | "suspended" | "withdrawn";
  joined: string;
  last_login: string | null;
  posts: number;
}

const MEMBER_COLUMNS = `m.id, m.username, m.name, m.nickname, m.phone, m.email, m.mailing, m.profile_open, m.role, m.status,
  ${KST("m.created_at")} AS joined, ${KST("m.last_login_at")} AS last_login,
  (SELECT count(*)::int FROM inquiries q WHERE q.member_id = m.id AND q.parent_id IS NULL) AS posts`;

export async function getAdminMembers(q: string, page: number) {
  await requireAdmin();
  const where = `($1 = '%%' OR m.username ILIKE $1 OR m.name ILIKE $1 OR m.nickname ILIKE $1
                  OR m.phone ILIKE $1 OR m.email ILIKE $1)`;
  const items = await query<AdminMember>(
    `SELECT ${MEMBER_COLUMNS} FROM members m WHERE ${where}
     ORDER BY m.created_at DESC LIMIT $2 OFFSET $3`,
    [like(q), ADMIN_PAGE_SIZE, (page - 1) * ADMIN_PAGE_SIZE]
  );
  const [{ total }] = await query<{ total: number }>(
    `SELECT count(*)::int AS total FROM members m WHERE ${where}`,
    [like(q)]
  );
  return { items, total, pages: pageCount(total) };
}

export async function getAdminMember(id: number): Promise<AdminMember | null> {
  await requireAdmin();
  const [member] = await query<AdminMember>(`SELECT ${MEMBER_COLUMNS} FROM members m WHERE m.id = $1`, [id]);
  return member ?? null;
}

export interface CountRow {
  label: string;
  count: number;
}

export async function getVisitStats(from: string, to: string, unit: "day" | "month", hideBots: boolean) {
  await requireAdmin();
  const range = `visited_at >= ($1::date)::timestamp AT TIME ZONE 'Asia/Seoul'
    AND visited_at < ($2::date + 1)::timestamp AT TIME ZONE 'Asia/Seoul' ${hideBots ? "AND NOT is_bot" : ""}`;
  const format = unit === "day" ? "YYYY-MM-DD" : "YYYY-MM";
  const top = (expression: string, limit: number, order = "count DESC, label") =>
    query<CountRow>(
      `SELECT ${expression} AS label, count(*)::int AS count FROM visits
       WHERE ${range} GROUP BY 1 ORDER BY ${order} LIMIT ${limit}`,
      [from, to]
    );

  const [byDate, referers, browsers, hours] = await Promise.all([
    hideBots
      ? top(KST("visited_at", format), 400, "label DESC")
      : query<CountRow>(
          `SELECT to_char(visit_date, '${format}') AS label, sum(visit_count)::int AS count
           FROM visit_daily WHERE visit_date BETWEEN $1 AND $2 GROUP BY 1 ORDER BY 1 DESC LIMIT 400`,
          [from, to]
        ),
    top(`COALESCE(NULLIF(substring(lower(referer) FROM '^https?://(?:www\\.)?([^/:?#]+)'), ''), '직접 접속')`, 10),
    top(
      `CASE WHEN is_bot THEN '봇'
            WHEN user_agent ~* 'kakaotalk' THEN '카카오톡'
            WHEN user_agent ~* 'naver' THEN '네이버 앱'
            WHEN user_agent ~* 'edg' THEN 'Edge'
            WHEN user_agent ~* 'whale' THEN '웨일'
            WHEN user_agent ~* 'samsungbrowser' THEN '삼성 인터넷'
            WHEN user_agent ~* 'firefox' THEN 'Firefox'
            WHEN user_agent ~* 'chrome|crios' THEN 'Chrome'
            WHEN user_agent ~* 'safari' THEN 'Safari'
            WHEN user_agent ~* 'msie|trident' THEN 'Internet Explorer'
            ELSE '기타' END`,
      12
    ),
    top(KST("visited_at", 'HH24"시"'), 24, "label"),
  ]);
  return { byDate, referers, browsers, hours, total: byDate.reduce((sum, row) => sum + row.count, 0) };
}

export async function getLoginLogs() {
  await requireAdmin();
  return query<{ id: number; username: string; success: boolean; ip: string; date: string }>(
    `SELECT l.id, m.username, l.success, l.ip, ${KST("l.created_at", "YYYY-MM-DD HH24:MI:SS")} AS date
     FROM admin_login_logs l JOIN members m ON m.id = l.member_id ORDER BY l.id DESC LIMIT 30`
  );
}
