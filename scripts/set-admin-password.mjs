// 관리자 비밀번호를 모를 때 새로 만듭니다. 계정이 없으면 관리자로 새로 추가합니다.
// 사용법: docker compose run --rm kgcl-migrate node scripts/set-admin-password.mjs [아이디]
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import pg from "pg";

const username = (process.argv[2] ?? "admin").toLowerCase();
const password = randomBytes(9).toString("base64url");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await client.query("SELECT id, role FROM members WHERE lower(username) = $1", [username]);
  if (rows[0] && rows[0].role !== "admin") throw new Error("일반 회원 아이디입니다. 다른 아이디를 쓰세요.");
  if (rows[0]) {
    await client.query(
      "UPDATE members SET password_hash = $2, password_scheme = 'bcrypt', status = 'active' WHERE id = $1",
      [rows[0].id, hash],
    );
    await client.query("DELETE FROM sessions WHERE member_id = $1", [rows[0].id]);
  } else {
    await client.query(
      "INSERT INTO members (username, password_hash, name, nickname, role) VALUES ($1, $2, '관리자', $1, 'admin')",
      [username, hash],
    );
  }
  console.log(`아이디: ${username}\n새 비밀번호: ${password}\n로그인한 뒤 관리자 계정 메뉴에서 바꾸세요.`);
} finally {
  await client.end();
}
