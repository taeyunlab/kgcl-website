"use server";

import { query } from "@/lib/db";
import { isValidNickname, NICKNAME_RULE } from "@/lib/nickname";
import { hashPassword, passwordError, verifyPassword, type PasswordScheme } from "@/lib/password";
import { clientIp, isLimited, recordEvent, text } from "@/lib/request";
import { createSession, destroySession } from "@/lib/session";
import { TURNSTILE_ERROR, verifyTurnstile } from "@/lib/turnstile";

export type ActionResult = { ok: true } | { ok: false; error: string };

// 기존 사이트에서 막던 아이디·닉네임과 회사 이름
const RESERVED = new Set([
  "admin", "administrator", "관리자", "최고관리자", "운영자", "어드민", "주인장", "webmaster",
  "웹마스터", "sysop", "시삽", "시샵", "manager", "매니저", "메니저", "root", "루트", "su",
  "guest", "방문객", "kgcl", "경기화학", "경기화학물류",
]);

const fail = (error: string): ActionResult => ({ ok: false, error });

export async function loginAction(usernameInput: string, passwordInput: string): Promise<ActionResult> {
  const username = text(usernameInput, 50).toLowerCase();
  const password = typeof passwordInput === "string" ? passwordInput.slice(0, 200) : "";
  const ip = await clientIp();
  if (
    (await isLimited("login", `${ip}|${username}`, 5, 15)) ||
    (await isLimited("login-ip", ip, 30, 15))
  ) {
    return fail("로그인 시도가 너무 많습니다. 15분 뒤에 다시 시도해 주세요.");
  }

  const [member] = await query<{
    id: number;
    role: "member" | "admin";
    status: string;
    password_hash: string | null;
    password_scheme: PasswordScheme;
  }>(
    `SELECT id, role, status, password_hash, password_scheme FROM members WHERE lower(username) = $1`,
    [username]
  );
  const matched = await verifyPassword(
    password,
    member?.password_hash ?? null,
    member?.password_scheme ?? "bcrypt"
  );

  if (member?.role === "admin") {
    await query("INSERT INTO admin_login_logs (member_id, success, ip) VALUES ($1, $2, $3)", [
      member.id, matched, ip,
    ]);
  }
  if (!member || !matched || member.status === "withdrawn") {
    await recordEvent("login", `${ip}|${username}`);
    await recordEvent("login-ip", ip);
    return fail("아이디 또는 비밀번호가 올바르지 않습니다.");
  }
  if (member.status !== "active") return fail("이용이 정지된 계정입니다. 회사로 문의해 주세요.");

  // 예전 방식 비밀번호는 로그인에 성공했을 때 새 방식으로 바꿉니다.
  if (member.password_scheme !== "bcrypt" && Buffer.byteLength(password) <= 72) {
    await query("UPDATE members SET password_hash = $2, password_scheme = 'bcrypt' WHERE id = $1", [
      member.id, await hashPassword(password),
    ]);
  }
  await query("UPDATE members SET last_login_at = now() WHERE id = $1", [member.id]);
  await createSession(member.id, member.role);
  return { ok: true };
}

export async function registerAction(input: {
  username: string;
  password: string;
  name: string;
  nickname: string;
  email: string;
  mailing: boolean;
  profileOpen: boolean;
  consent: boolean;
  turnstileToken: string;
}): Promise<ActionResult> {
  const username = text(input?.username, 50).toLowerCase();
  const password = typeof input?.password === "string" ? input.password : "";
  const name = text(input?.name, 50);
  const nickname = text(input?.nickname, 50);
  const email = text(input?.email, 200);

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return fail("아이디는 3~20자의 영문, 숫자, 밑줄(_)만 사용할 수 있습니다.");
  }
  if (RESERVED.has(username)) return fail("사용할 수 없는 아이디입니다.");
  const invalid = passwordError(password);
  if (invalid) return fail(invalid);
  if (!name) return fail("이름을 입력해 주세요.");
  if (!isValidNickname(nickname)) return fail(NICKNAME_RULE);
  if (RESERVED.has(nickname.toLowerCase())) return fail("사용할 수 없는 닉네임입니다.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("올바른 이메일 주소를 입력해 주세요.");
  if (input?.consent !== true) return fail("개인정보처리방침안내의 내용에 동의해 주세요.");

  const ip = await clientIp();
  if (await isLimited("register", ip, 5, 60)) {
    return fail("가입 시도가 너무 많습니다. 잠시 뒤에 다시 시도해 주세요.");
  }
  if (!(await verifyTurnstile(input.turnstileToken))) return fail(TURNSTILE_ERROR);
  await recordEvent("register", ip);

  const [taken] = await query<{ username: boolean | null; nickname: boolean | null; email: boolean | null }>(
    `SELECT bool_or(lower(username) = $1) AS username, bool_or(lower(nickname) = lower($2)) AS nickname,
            bool_or(lower(email) = lower($3)) AS email FROM members`,
    [username, nickname, email]
  );
  if (taken.username) return fail("이미 사용 중인 아이디입니다.");
  if (taken.nickname) return fail("이미 사용 중인 닉네임입니다.");
  if (taken.email) return fail("이미 가입된 이메일입니다.");

  const [created] = await query<{ id: number }>(
    `INSERT INTO members (username, password_hash, name, nickname, email, mailing, profile_open, last_login_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, now())
     ON CONFLICT DO NOTHING RETURNING id`,
    [
      username, await hashPassword(password), name, nickname, email,
      input.mailing === true, input.profileOpen === true,
    ]
  );
  if (!created) return fail("이미 사용 중인 아이디, 닉네임 또는 이메일입니다.");
  await createSession(created.id, "member");
  return { ok: true };
}

export async function logoutAction() {
  await destroySession();
}
