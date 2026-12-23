import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "./db";

const COOKIE = "kgcl_session";
const HOURS = { member: 24 * 7, admin: 12 };

export interface SessionMember {
  id: number;
  username: string;
  name: string;
  nickname: string;
  phone: string;
  email: string;
  role: "member" | "admin";
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const getSessionMember = cache(async (): Promise<SessionMember | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = await query<SessionMember>(
    `SELECT m.id, m.username, m.name, m.nickname, m.phone, m.email, m.role
     FROM sessions s JOIN members m ON m.id = s.member_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND m.status = 'active'`,
    [hashToken(token)]
  );
  return rows[0] ?? null;
});

/** 관리자 화면과 관리자 액션은 모두 맨 처음에 이 함수를 호출해야 합니다. */
export async function requireAdmin(): Promise<SessionMember> {
  const member = await getSessionMember();
  if (member?.role !== "admin") redirect("/login");
  return member;
}

export async function createSession(memberId: number, role: SessionMember["role"]) {
  const token = randomBytes(32).toString("base64url");
  const maxAge = HOURS[role] * 3600;
  await query("DELETE FROM sessions WHERE expires_at < now()");
  await query(
    `INSERT INTO sessions (token_hash, member_id, expires_at)
     VALUES ($1, $2, now() + make_interval(secs => $3))`,
    [hashToken(token), memberId, maxAge]
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: (await headers()).get("x-forwarded-proto") === "https",
    path: "/",
    maxAge,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  store.delete(COOKIE);
}
